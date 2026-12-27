{
const $ = id => document.getElementById(id);
const money = n => '$' + n.toFixed(2);
const day = s => new Date(s + 'T12:00:00');
const nice = s => day(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const LABEL = { want: 'Want', ordered: 'Pre-ordered', have: 'Have' };

function url(link) {
  if (!link) return '';
  const s = SHOPS[link[0]];
  return link[1] === ':' && s ? s[1] + link.slice(2) : link;
}
const shopOf = link => (link[1] === ':' && SHOPS[link[0]] ? SHOPS[link[0]][0] : '');
const span = text => text.split(',').flatMap(p => { const m = p.match(/^(\d+)-(\d+)$/); return m ? Array.from({ length: m[2] - m[1] + 1 }, (_, i) => String(+m[1] + i)) : [p]; });
const label = n => (/^\d/.test(n) ? '#' + n : n);

/* ---------- Turn the data into one catalog of items ----------
   A run is a set of series with every issue listed. In these public files it is only there locked,
   in run.txt. The key is saved in the account it belongs to, as saved.catalog = { unlock: key }, so only that account sees it.
   Unlocked it is { checked, tab, title, runs, covers }. tools/run.mjs locks a new version.
   Each run: { id, name, by, c: [color, color], issues, books, keys, titles }
     keys (optional) = { issue: key } for an issue that was already saved in lists under another key
     titles (optional) = { issue: full title } where the series name plus the issue would read wrong
   Each issue: [issue, price, state, link, note, date]
     state: in = in stock when checked, pre = pre-order, ask = listed at this price but stock was not confirmed,
            book = no single copy found at $10 or less, read it in a book
   Each book: [volume, name, price, link, issues inside, date] */
const items = new Map(), PUBLIC_COVERS = COVERS;
let RUNS = [], allIssues = [], runKey = '';
const okRun = r => /^[\w-]+$/.test(r.id) && r.c.every(c => /^#[0-9a-f]{3,6}$/i.test(c)) &&
  [...r.issues.map(x => [x[1], x[3]]), ...r.books.map(x => [x[2], x[3]])].every(([price, link]) => typeof price === 'number' && /^([A-Z]:|https:\/\/|$)/.test(link)) &&
  r.books.every(b => /^\w+$/.test(b[0]) && typeof b[4] === 'string');
function okCatalog(c) { try { return c.runs.length > 0 && c.runs.every(okRun); } catch { return false; } }

function build(catalog) {
  RUNS = okCatalog(catalog) ? catalog.runs : [];
  COVERS = { ...PUBLIC_COVERS, ...(RUNS.length ? catalog.covers : {}) };
  items.clear();
  for (const r of RUNS) {
    r.list = r.issues.map(([n, price, state, link, note, date]) => ({ key: r.keys?.[n] || r.id + ':' + n, run: r, n, price, state, link, note, date, title: r.titles?.[n] || r.name + ' ' + label(n) }));
    r.vols = r.books.map(([n, name, price, link, holds, date]) => ({ key: r.id + ':v' + n, run: r, vol: n, name, price, link, date, holds: span(holds), title: r.name + ' Vol. ' + n + ': ' + name }));
    for (const i of r.list) { i.book = r.vols.find(v => v.holds.includes(i.n)); items.set(i.key, i); }
    for (const v of r.vols) items.set(v.key, v);
  }
  /* PAST comics are no longer shown as new, but stay here so lists that hold them keep working */
  for (const c of [...NEW, ...PAST]) {
    c.key ||= c.id;
    if (!items.has(c.key)) items.set(c.key, { key: c.key, title: c.title + ' ' + c.no, price: c.price, link: c.link, date: c.date });
  }
  allIssues = RUNS.flatMap(r => r.list);
  items.set('absolute-run', { key: 'absolute-run', title: 'The whole run', hidden: true });
  document.querySelector('[data-view=absolute]').hidden = !RUNS.length;
  document.querySelector('[data-view=absolute]').textContent = RUNS.length ? catalog.tab : '';
  $('run-title').textContent = RUNS.length ? catalog.title : '';
  if (RUNS.length) $('run-checked').textContent = nice(catalog.checked);
}
build(null);

const okKey = k => typeof k === 'string' && /^[\w-]{43}$/.test(k);
const bytes = b64 => Uint8Array.from(atob(b64.trim().replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
/* Match the run on screen to the key in this account's list */
async function useKey(key) {
  runKey = key;
  if (RUNS.length) { build(null); show(); }
  if (!okKey(key)) return;
  try {
    const file = await fetch('run.txt', { cache: 'no-cache' });
    if (!file.ok) throw 0;
    const all = bytes(await file.text()), k = await crypto.subtle.importKey('raw', bytes(key), 'AES-GCM', false, ['decrypt']);
    const text = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, k, all.slice(12)));
    if (runKey !== key) return;
    build(JSON.parse(text)); show(); render();
  } catch { if (runKey === key) toast('Your private run could not load. Reload the page to try again.'); }
}

/* ---------- Saved choices ----------
   Every list belongs to one account and starts empty. Nothing about a list is kept in this file or in data.js.
   saved[key] = { s: status } or, for comics added by hand, { s, title, price, link }.
   saved[RUN] = { s: 'want' } means "I want the whole run", so every issue counts as wanted, and so does Absolute Justice #1. */
const RUN = 'absolute-run', MODE = 'pull-list-mode';
let saved = {}, mode = 'singles', pub = 'all', filter = 'all';
let store = null;        /* where this account's list is kept: { put(key, value) } */
let account = 'loading'; /* loading, out (nobody signed in), in, setup (table missing), off (no saving possible) */
let who = '', signIn = null, signOut = null;
try { localStorage.removeItem('pull-list-v1'); mode = localStorage.getItem(MODE) || mode; } catch {}

const OFF = window.claude?.use ? 'Lists can’t be saved here right now. Sign in to Claude and reopen this page.' : 'Sign-in could not load. Check your connection and reload the page.';

const wantsRun = () => saved[RUN]?.s === 'want';
const base = key => (wantsRun() && (items.get(key)?.n || key === 'absolute-justice-1') ? 'want' : '');
const status = key => (saved[key] ? saved[key].s : base(key)) || '';
const inBook = i => i.book && status(i.book.key) === 'have';
const have = i => status(i.key) === 'have' || inBook(i);
/* An issue inside a book you own counts as owned */
const counted = o => (o.n && status(o.key) && inBook(o) ? 'have' : status(o.key));

/* True when a change can be saved. Otherwise says why, and opens sign in where there is one. */
function ready() {
  if (account === 'in') return true;
  if (account === 'loading') toast('Your list is still loading. Try again in a moment.');
  else if (account === 'setup') toast('Lists are not set up on this site yet.');
  else if (signIn) signIn('in');
  else toast(OFF);
  return false;
}
const queue = {}, busy = {};
function keep(key, value) {
  saved[key] = value;
  const to = store;
  busy[key] = (busy[key] || 0) + 1;
  queue[key] = (queue[key] || Promise.resolve()).then(() => to.put(key, value))
    .catch(() => { if (to === store) toast('That change did not save. Check your connection and try again.'); })
    .finally(() => { if (!--busy[key]) delete busy[key]; });
}
/* Take a fresh copy of the list, without losing changes still on their way out */
function receive(rows) {
  const next = {};
  for (const [key, v] of rows) if (typeof key === 'string' && v && typeof v === 'object') next[key] = v;
  for (const k in busy) if (saved[k]) next[k] = saved[k];
  saved = next;
  account = 'in';
  render();
}
/* Forget the last account completely before anyone else's list is shown */
function clear(state) {
  saved = {}; store = null; account = state; who = '';
  for (const k in busy) delete busy[k];
  for (const k in queue) delete queue[k];
  $('toast').textContent = '';
  render();
}
function setStatus(key, s) {
  if (!ready()) return;
  const before = saved[key], old = status(key), name = (items.get(key) || before).title, mine = store;
  keep(key, { ...before, s });
  render();
  toast(s ? `${name}: ${LABEL[s]}` : `${name} removed`, () => { if (store !== mine) return; keep(key, { ...(before || {}), s: old }); render(); });
}

/* On claude.ai, the list belongs to the Claude account that opened the page */
async function connectClaude() {
  const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
  const me = db && user && await user.id();
  if (!me) return clear('off');
  const mine = db.collection('data/users/' + me);
  who = 'your Claude account';
  store = { put: (key, v) => mine.doc(key.toLowerCase().replace(/[^a-z0-9]+/g, '-')).set({ key, ...v }) };
  mine.onSnapshot(snap => {
    if (snap.metadata?.fromCache) return;
    receive(snap.docs.map(d => { const { key, ...rest } = d.data(); return [key, rest]; }));
  }, () => clear('off'));
}

/* Everywhere else, use the sign-in shared by the other thatonedrawer.com pages */
const TABLE = 'comic_list';
async function connectSite() {
  const cfg = window.COMICS_CONFIG;
  await new Promise(done => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
    s.onload = s.onerror = done;
    document.head.append(s);
  });
  if (!window.supabase || !cfg) return clear('off');
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  let user = null, visit = 0;
  async function load() {
    if (!user) return;
    const n = visit;
    const { data, error } = await sb.from(TABLE).select('key,data').eq('user_id', user.id);
    if (n !== visit) return;
    if (!error) return receive(data.map(r => [r.key, r.data]));
    if (/42P01|PGRST205|does not exist|could not find the table|schema cache/i.test(error.code + ' ' + error.message)) { account = 'setup'; render(); }
    else toast('Your list could not load. Check your connection.');
  }
  function enter(session) {
    const next = session?.user || null;
    if (next && user && next.id === user.id) return;
    visit++; user = next;
    clear(next ? 'loading' : 'out');
    if (!next) return;
    const id = next.id;
    who = next.email.endsWith(cfg.usernameDomain) ? next.email.slice(0, -cfg.usernameDomain.length) : next.email;
    store = { put: async (key, data) => { const { error } = await sb.from(TABLE).upsert({ user_id: id, key, data, updated_at: new Date().toISOString() }, { onConflict: 'user_id,key' }); if (error) throw error; } };
    render();
    load();
  }
  signOut = async () => { await Promise.race([sb.auth.signOut({ scope: 'local' }).catch(() => {}), new Promise(r => setTimeout(r, 4000))]); enter(null); };
  signIn = open => {
    const up = open === 'up';
    $('auth-title').textContent = up ? 'Create an account' : 'Sign in';
    $('auth-hint').textContent = up ? 'Your list is private to your account.' : 'Use the same sign-in as the rest of That One Drawer. A Study username works too.';
    $('auth-name').textContent = up ? 'Email' : 'Email or username';
    $('auth-pass').autocomplete = up ? 'new-password' : 'current-password';
    $('auth-go').textContent = up ? 'Create account' : 'Sign in';
    $('auth-swap').textContent = up ? 'I have an account' : 'Create an account';
    $('auth-swap').onclick = () => signIn(up ? 'in' : 'up');
    $('auth-err').textContent = '';
    $('auth-form').onsubmit = async e => {
      e.preventDefault();
      const raw = $('auth-user').value.trim(), password = $('auth-pass').value;
      if (!raw || password.length < 6) { $('auth-err').textContent = `Enter your ${up ? 'email' : 'email or username'} and a password of at least 6 characters.`; return; }
      const email = up || raw.includes('@') ? raw : raw.toLowerCase() + cfg.usernameDomain;
      $('auth-go').disabled = true;
      try {
        const { data, error } = up ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (!data.session) { $('auth-err').textContent = 'Account created. Open the link in the email you were sent, then sign in.'; return; }
        $('auth').close();
        enter(data.session);
      } catch (x) {
        const m = String(x.message || '');
        $('auth-err').textContent = /invalid login/i.test(m) ? 'That sign-in and password don’t match.' : /already registered/i.test(m) ? 'That email already has an account. Sign in instead.' : m || 'Couldn’t sign in. Check your connection.';
      } finally { $('auth-go').disabled = false; }
    };
    if (!$('auth').open) $('auth').showModal();
    $('auth-user').focus();
  };
  let first = null;
  try { first = (await sb.auth.getSession()).data.session; } catch {}
  enter(first);
  sb.auth.onAuthStateChange((event, session) => { if (event !== 'INITIAL_SESSION') setTimeout(() => enter(session), 0); });
  addEventListener('focus', load);
}
$('auth-close').addEventListener('click', () => $('auth').close());
$('auth').addEventListener('close', () => $('auth-form').reset());

function drawAccount() {
  const site = !!signIn, inn = account === 'in' || (account === 'loading' && who) || (account === 'setup' && who);
  $('user').hidden = !site;
  $('user').textContent = inn ? 'Sign out' : 'Sign in';
  $('gate').hidden = account === 'in';
  $('mine').hidden = account !== 'in';
  $('gate-text').textContent = {
    loading: 'Loading your list.',
    out: 'Sign in to keep a list of what you want, pre-ordered and own. Only you can see it.',
    setup: 'Lists are not switched on yet. The site owner needs to run comics-setup.sql once in Supabase.',
    off: OFF }[account] || '';
  $('gate-in').hidden = $('gate-up').hidden = !(site && account === 'out');
  $('where').textContent = account === 'in' ? `This list is private to ${who}. Nobody else who opens this page can see it.` : '';
  $('run-add').hidden = account === 'loading';
  $('run-add').textContent = wantsRun() ? 'Take the run off my list' : 'Add the whole run to my list';
}
$('user').addEventListener('click', () => (who ? signOut() : signIn('in')));
$('gate-in').addEventListener('click', () => signIn('in'));
$('gate-up').addEventListener('click', () => signIn('up'));
$('run-add').addEventListener('click', () => { if (ready()) setStatus(RUN, wantsRun() ? '' : 'want'); });

let timer;
function toast(text, undo) {
  clearTimeout(timer);
  const t = $('toast');
  t.textContent = text;
  if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { t.textContent = ''; undo(); }; t.append(b); }
  timer = setTimeout(() => { t.textContent = ''; }, 6000);
}

/* ---------- New comics ---------- */
function pick(key) {
  const now = status(key);
  return `<div class="pick" role="group" aria-label="My list">${Object.keys(LABEL).map(s => `<button data-set="${esc(key)}" data-s="${s}" aria-pressed="${now === s}">${LABEL[s]}</button>`).join('')}</div>`;
}
function card(c) {
  const shop = c.shop || shopOf(c.link), off = c.cover > c.price;
  return `<article class="card"><div class="pic">${cover(items.get(c.key))}</div><div class="body">
    <div><h2>${esc(c.title)} ${esc(c.no)}</h2><p class="meta">${nice(c.date)} · ${esc(c.by)}</p></div>
    <div class="rate"><span class="stars" aria-hidden="true">★★★★★<i style="width:${c.rating * 20}%">★★★★★</i></span>${c.rating.toFixed(1)} out of 5 projected</div>
    <p>${esc(c.text)}</p><p class="why"><b>Why that score:</b> ${esc(c.why)}</p>${c.note && day(c.date) > new Date() ? `<p class="tip">${esc(c.note)}</p>` : ''}
    <div class="buy"><span class="price">${money(c.price)} ${off ? `<s>${money(c.cover)}</s>` : ''}</span><a class="btn yellow" href="${esc(url(c.link))}" target="_blank" rel="noopener">${esc(shop)}</a>${c.shopNote ? `<span class="meta">${esc(c.shopNote)}</span>` : ''}</div>
    ${pick(c.key)}</div></article>`;
}
function drawNew() {
  const by = { rating: (a, b) => b.rating - a.rating, date: (a, b) => a.date.localeCompare(b.date), price: (a, b) => a.price - b.price }[$('sort').value];
  $('cards').innerHTML = NEW.filter(c => pub === 'all' || c.pub === pub).sort(by).map(card).join('');
}
function drawHero() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const next = NEW.filter(c => day(c.date) >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (next) {
    const days = Math.round((day(next.date).setHours(0, 0, 0, 0) - today) / 864e5);
    $('next').textContent = `Next up: ${next.title} ${next.no}, ${days ? `in ${days} day${days > 1 ? 's' : ''}` : 'out today'}. ${money(next.price)} at ${next.shop || shopOf(next.link)}.`;
    $('next-link').href = url(next.link);
  } else { $('next').textContent = 'Everything here is out now.'; $('next-link').hidden = true; }
  const show = [...NEW].sort((a, b) => b.rating - a.rating).slice(0, 5).reverse();
  const at = [[-88, 12, -15], [88, 12, 15], [-47, 4, -7], [47, 4, 7], [0, 0, 0]];
  $('fan').innerHTML = show.map((c, i) => cover(items.get(c.key), `--x:${at[i][0]}%;--y:${at[i][1]}%;--r:${at[i][2]}deg`)).join('');
}

/* ---------- The Absolute run ----------
   A plan says how to get each issue still needed: as a single or inside a book. */
function plan(how, mineOnly) {
  const p = { singles: [], books: new Set(), unpriced: new Set() };
  for (const i of allIssues) {
    if (have(i) || status(i.key) === 'ordered' || (mineOnly ? !status(i.key) : saved[i.key]?.s === '')) continue;
    const viaBook = i.state === 'book' || (how === 'books' && i.book?.price);
    if (!viaBook) p.singles.push(i);
    else if (status(i.book.key) !== 'ordered') (i.book.price ? p.books : p.unpriced).add(i.book);
  }
  p.cost = p.singles.reduce((t, i) => t + i.price, 0) + [...p.books].reduce((t, b) => t + b.price, 0);
  return p;
}
function tile(i) {
  const got = have(i), ordered = status(i.key) === 'ordered', pre = i.state === 'pre';
  const viaBook = i.state === 'book' || (mode === 'books' && i.book?.price);
  const link = url(viaBook ? i.book.link : i.link);
  const line = viaBook ? `<span class="cost">In Vol. ${i.book.vol}</span><small>${i.state === 'book' ? 'No single found at $10 or less' : 'Covered by the book'}</small>`
    : `<span class="cost">${money(i.price)}</span><small>${[pre && nice(i.date), i.note, shopOf(i.link), i.state === 'ask' && 'Check stock'].filter(Boolean).map(esc).join(' · ')}</small>`;
  const next = pre && !got ? 'ordered' : 'have', on = next === 'ordered' ? ordered : got;
  const text = got ? 'Got it' : ordered ? 'Ordered' : pre ? 'Mark pre-ordered' : 'Mark as got';
  return `<div class="tile ${got || ordered ? 'got' : ''} ${viaBook ? 'off' : ''}"><a href="${esc(link)}" target="_blank" rel="noopener">${cover(i)}<strong>${esc(label(i.n))}</strong>${line}</a><button data-tick="${esc(i.key)}" data-to="${next}" aria-pressed="${on}" aria-label="${esc(i.title)}: ${text}">${inBook(i) ? 'In your Vol. ' + i.book.vol : text}</button></div>`;
}
function bookTile(v) {
  const got = status(v.key) === 'have', first = v.holds[0], nums = v.holds.filter(h => /^\d/.test(h)), rest = v.holds.filter(h => !/^\d/.test(h));
  const holds = `#${nums[0]} to #${nums[nums.length - 1]}${rest.length ? ' plus ' + rest.join(' and ') : ''}`;
  return `<div class="tile ${got ? 'got' : ''}"><a href="${esc(url(v.link))}" target="_blank" rel="noopener">${cover(v)}<strong>Vol. ${v.vol}: ${esc(v.name)}</strong><span class="cost">${v.price ? money(v.price) : 'Out ' + nice(v.date)}</span><small>Holds ${esc(holds)}${v.price ? `, ${money(v.price / v.holds.length)} an issue` : ', price not posted yet'}</small></a><button data-tick="${esc(v.key)}" data-to="have" aria-pressed="${got}">${got ? 'Got it' : 'Mark as got'}</button></div>`;
}
function drawRun() {
  if (!RUNS.length) { for (const id of ['runs', 'routes', 'run-sum', 'run-pct']) $(id).textContent = ''; return; }
  const got = allIssues.filter(have).length, total = allIssues.length;
  const singles = allIssues.filter(i => i.state !== 'book').length;
  $('run-sum').textContent = `${total} comics across ${RUNS.length} series, including upcoming pre-orders. ${singles} of them can be had as singles for $10 or less. The other ${total - singles} are in the collected books.`;
  $('run-pct').textContent = `${got} of ${total} collected`;
  $('run-bar').style.width = got / total * 100 + '%';
  $('routes').innerHTML = [['singles', 'Single issues first', 'Real comics for everything at $10 or less, books only where the single costs too much.'], ['books', 'Collected books first', 'The cheapest way to read it all. Books for the back issues, then singles from there.']].map(([id, name, text]) => {
    const p = plan(id), n = p.unpriced.size;
    return `<button data-mode="${id}" aria-pressed="${mode === id}"><span>${name}</span><span class="big">${money(p.cost)}</span><span>${p.singles.length} singles and ${p.books.size} books left to buy${n ? `, plus ${n} upcoming book${n > 1 ? 's' : ''} with no price yet` : ''}.</span><span>${text}</span></button>`;
  }).join('');
  const justice = NEW.find(c => c.id === 'absolute-justice-1' && !items.get(c.key).run);
  $('runs').innerHTML = (justice ? `<div class="solo">${card(justice)}</div>` : '') + RUNS.map(r => `<section class="run" style="--a:${r.c[0]};--t:${readable(r.c[0])}"><header><h2>${esc(r.name)}</h2><span>${esc(r.by)}${r.done ? ' · Finished' : ''} · ${r.list.filter(have).length} of ${r.list.length} collected</span></header>
    <div class="books">${r.vols.map(bookTile).join('')}</div><div class="tiles">${r.list.map(tile).join('')}</div></section>`).join('');
}

/* ---------- My list ---------- */
function row(o) {
  const s = counted(o), link = url(o.link), safe = /^https:\/\//.test(link);
  const sub = [o.date && nice(o.date), o.note, o.state === 'book' && `Read it in Vol. ${o.book.vol}`].filter(Boolean).join(' · ');
  const name = safe ? `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(o.title)}</a>` : esc(o.title);
  return `<div class="row"><div class="thumb">${items.has(o.key) ? cover(o) : ''}</div><div class="t">${name}${sub ? `<small>${esc(sub)}</small>` : ''}</div><span class="cost">${o.price ? money(o.price) : ''}</span>
    <select data-row="${esc(o.key)}" aria-label="Status of ${esc(o.title)}">${Object.entries(LABEL).map(([v, t]) => `<option value="${v}" ${v === s ? 'selected' : ''}>${t}</option>`).join('')}<option value="">Remove</option></select></div>`;
}
const open = new Set();
function drawList() {
  const extra = Object.entries(saved).filter(([k, v]) => !items.has(k) && v.title).map(([key, v]) => ({ key, title: String(v.title), price: Number(v.price) || 0, link: String(v.link || '') }));
  const every = [...extra, ...items.values()].filter(o => !o.hidden && status(o.key));
  const q = $('q').value.trim().toLowerCase();
  const show = every.filter(o => (filter === 'all' || counted(o) === filter) && o.title.toLowerCase().includes(q));
  const n = s => every.filter(o => counted(o) === s).length;
  const p = plan(mode, true), other = every.filter(o => status(o.key) === 'want' && !(o.run && o.n)).reduce((t, o) => t + (o.price || 0), 0);
  $('count').textContent = every.length || '';
  $('count').hidden = !every.length;
  $('stats').innerHTML = [[n('want'), 'I want'], [n('ordered'), 'pre-ordered'], [n('have'), 'I have'], [money(p.cost + other), 'to get the rest, before shipping']].map(([a, b]) => `<div><span class="big">${a}</span><br>${b}</div>`).join('');
  const loose = show.filter(o => !o.run);
  $('list').innerHTML = (loose.length ? `<div class="group"><h2>Comics</h2>${loose.map(row).join('')}</div>` : '') + RUNS.map(r => {
    const mine = show.filter(o => o.run === r);
    return mine.length ? `<details class="group" data-g="${r.id}" ${open.has(r.id) || q ? 'open' : ''}><summary>${esc(r.name)}<span>${mine.length} on this list</span></summary>${mine.map(row).join('')}</details>` : '';
  }).join('') || '<p class="empty">Nothing here yet. Add a comic above, or mark one on the other pages.</p>';
  $('backup').value = JSON.stringify(saved);
}

function render() {
  const f = document.activeElement?.dataset || {}, y = scrollY;
  const key = saved.catalog?.unlock || '';
  if (key !== runKey) useKey(key);
  drawNew(); drawRun(); drawList(); drawAccount();
  $('covers-note').hidden = !window.claude?.use;
  scrollTo(0, y);
  /* Keep keyboard focus on the control that was just used */
  const same = f.set ? `[data-set="${CSS.escape(f.set)}"][data-s="${f.s}"]` : f.tick ? `[data-tick="${CSS.escape(f.tick)}"]` : f.mode ? `[data-mode="${f.mode}"]` : f.row ? `[data-row="${CSS.escape(f.row)}"]` : '';
  if (same) [...document.querySelectorAll(same)].find(e => e.offsetParent)?.focus({ preventScroll: true });
}

function show() {
  const v = (RUNS.length ? ['new', 'absolute', 'mylist'] : ['new', 'mylist']).includes(location.hash.slice(1)) ? location.hash.slice(1) : 'new';
  for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'view-' + v;
  for (const a of document.querySelectorAll('[data-view]')) a.dataset.view === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
}

function press(group, el) { for (const b of $(group).querySelectorAll('button')) b.setAttribute('aria-pressed', b === el); }
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.set) setStatus(d.set, status(d.set) === d.s ? '' : d.s);
  else if (d.tick) {
    const i = items.get(d.tick);
    if (i.n && inBook(i) && status(d.tick) !== 'have') return toast(`You have this in Vol. ${i.book.vol}.`);
    setStatus(d.tick, status(d.tick) === d.to ? base(d.tick) : d.to);
  }
  else if (d.mode) { mode = d.mode; try { localStorage.setItem(MODE, mode); } catch {} render(); }
  else if (d.pub) { pub = d.pub; press('pubs', b); drawNew(); }
  else if (d.f) { filter = d.f; press('filters', b); drawList(); }
});
$('sort').addEventListener('change', drawNew);
$('q').addEventListener('input', drawList);
$('list').addEventListener('change', e => { if (e.target.dataset.row) setStatus(e.target.dataset.row, e.target.value); });
$('list').addEventListener('toggle', e => { const g = e.target.dataset.g; if (g) e.target.open ? open.add(g) : open.delete(g); }, true);
$('add').addEventListener('submit', e => {
  e.preventDefault();
  const title = $('f-title').value.trim(), link = $('f-link').value.trim();
  if (!title || !ready()) return;
  if (link && !/^https:\/\//.test(link)) return toast('Links need to start with https://');
  const key = 'mine-' + Date.now().toString(36);
  keep(key, { s: $('f-status').value, title, price: Number($('f-price').value) || 0, link });
  e.target.reset();
  render();
  toast(title + ' added');
});
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('backup').value); toast('Backup copied'); } catch { $('backup').select(); toast('Press copy on your keyboard'); }
});
$('restore').addEventListener('click', () => {
  if (!ready()) return;
  try {
    const got = JSON.parse($('backup').value);
    if (!got || typeof got !== 'object' || Array.isArray(got)) throw 0;
    for (const [k, v] of Object.entries(got)) if (v && typeof v === 'object' && (k === 'catalog' ? okKey(v.unlock) : v.s === '' || LABEL[v.s])) keep(k, v);
    render(); toast('List restored');
  } catch { toast('That text is not a backup from this site.'); }
});
addEventListener('hashchange', () => { show(); scrollTo(0, 0); });

for (const s of document.querySelectorAll('.checked')) s.textContent = nice(CHECKED);
/* On thatonedrawer.com, add the bar that every page there shares */
if (/(^|\.)thatonedrawer\.com$/.test(location.hostname)) { const n = document.createElement('script'); n.src = '/nav.js'; document.head.append(n); }
drawHero(); render(); show();
window.claude?.use ? connectClaude().catch(() => clear('off')) : connectSite();
}
