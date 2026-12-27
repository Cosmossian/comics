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

/* ---------- Can it be ordered? ----------
   A shop only counts as open when it had a working order button on the CHECKED date.
   Midtown stops taking orders after orderBy, so its offers close by themselves on that day, without waiting for a refresh. */
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const daysTo = s => Math.round((day(s) - day(today())) / 864e5);
const short = s => day(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
function market(c) {
  const all = c.offers.map(([link, price, state]) => ({ link, price, shop: shopOf(link), open: state !== 'closed' && !(link[0] === 'M' && c.orderBy && today() > c.orderBy) }));
  const open = all.filter(o => o.open).sort((a, b) => a.price - b.price);
  return { best: open[0], more: open.slice(1), closed: all.filter(o => !o.open), any: open[0] || all[0] };
}

/* ---------- Every comic by its key ----------
   PAST comics are no longer shown as new, but stay here so lists that hold them keep working */
const items = new Map();
for (const c of [...NEW, ...PAST]) {
  c.key ||= c.id;
  items.set(c.key, { key: c.key, title: c.title + ' ' + c.no, price: market(c).any.price, link: market(c).any.link, open: !!market(c).best, pic: c.offers[0][0], date: c.date });
}

/* ---------- Saved choices ----------
   Every list belongs to one account and starts empty. Nothing about a list is kept in this file or in data.js.
   saved[key] = { s: status } or, for comics added by hand, { s, title, price, link }. */
let saved = {}, pub = 'all', filter = 'all';
let store = null;        /* where this account's list is kept: { put(key, value) } */
let account = 'loading'; /* loading, out (nobody signed in), in, setup (table missing), off (no saving possible) */
let who = '', signIn = null, signOut = null;
try { localStorage.removeItem('pull-list-v1'); localStorage.removeItem('pull-list-mode'); } catch {}

const OFF = window.claude?.use ? 'Lists can’t be saved here right now. Sign in to Claude and reopen this page.' : 'Sign-in could not load. Check your connection and reload the page.';

const status = key => saved[key]?.s || '';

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
}
$('user').addEventListener('click', () => (who ? signOut() : signIn('in')));
$('gate-in').addEventListener('click', () => signIn('in'));
$('gate-up').addEventListener('click', () => signIn('up'));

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
function buy(c) {
  const { best, more, closed } = market(c), left = c.orderBy ? daysTo(c.orderBy) : -1;
  const see = o => `<a href="${esc(url(o.link))}" target="_blank" rel="noopener">${esc(o.shop)}</a>`;
  const when = !c.orderBy || c.date <= today() ? '' : left > 0 ? `Order by ${short(c.orderBy)}, ${left} day${left > 1 ? 's' : ''} left.` : left === 0 ? 'Today is the last day to order.' : best ? `The main order date was ${short(c.orderBy)}, so it could sell out.` : '';
  return `${when ? `<p class="tip">${when}</p>` : ''}<div class="buy">${best
    ? `<span class="price">${money(best.price)} ${c.cover > best.price ? `<s>${money(c.cover)}</s>` : ''}</span><a class="btn yellow" href="${esc(url(best.link))}" target="_blank" rel="noopener">${c.date > today() ? 'Pre-order' : 'Buy'} at ${esc(best.shop)}</a>`
    : '<b class="shut">Can’t be ordered right now</b>'}
    ${more.length ? `<span class="meta">Also ${more.map(o => `${money(o.price)} at ${see(o)}`).join(', ')}</span>` : ''}
    ${closed.length ? `<span class="meta">Listed but not taking orders: ${closed.map(see).join(', ')}</span>` : ''}</div>`;
}
function card(c) {
  return `<article class="card"><div class="pic">${cover(items.get(c.key))}</div><div class="body">
    <div><h2>${esc(c.title)} ${esc(c.no)}</h2><p class="meta">${nice(c.date)} · ${esc(c.by)}</p></div>
    <div class="rate"><span class="stars" aria-hidden="true">★★★★★<i style="width:${c.rating * 20}%">★★★★★</i></span>${c.rating.toFixed(1)} out of 5 projected</div>
    <p>${esc(c.text)}</p><p class="why"><b>Why that score:</b> ${esc(c.why)}</p>${buy(c)}
    ${pick(c.key)}</div></article>`;
}
function drawNew() {
  const by = { rating: (a, b) => b.rating - a.rating, date: (a, b) => a.date.localeCompare(b.date), price: (a, b) => (market(a).best?.price ?? 1e9) - (market(b).best?.price ?? 1e9) }[$('sort').value];
  $('cards').innerHTML = NEW.filter(c => pub === 'all' || c.pub === pub).sort(by).map(card).join('');
}
function drawHero() {
  const next = NEW.filter(c => c.date >= today() && market(c).best).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (next) {
    const days = daysTo(next.date), { best } = market(next);
    $('next').textContent = `Next up: ${next.title} ${next.no}, ${days ? `in ${days} day${days > 1 ? 's' : ''}` : 'out today'}. ${money(best.price)} at ${best.shop}.`;
    $('next-link').textContent = `Pre-order at ${best.shop}`;
    $('next-link').href = url(best.link);
  } else { $('next').textContent = 'Nothing here can be ordered right now.'; $('next-link').hidden = true; }
  const show = [...NEW].sort((a, b) => b.rating - a.rating).slice(0, 5).reverse();
  const at = [[-88, 12, -15], [88, 12, 15], [-47, 4, -7], [47, 4, 7], [0, 0, 0]];
  $('fan').innerHTML = show.map((c, i) => cover(items.get(c.key), `--x:${at[i][0]}%;--y:${at[i][1]}%;--r:${at[i][2]}deg`)).join('');
}

/* ---------- My list ---------- */
function row(o) {
  const s = status(o.key), link = url(o.link), safe = /^https:\/\//.test(link);
  const sub = o.date ? nice(o.date) + (o.open ? '' : ' · can’t be ordered right now') : '';
  const name = safe ? `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(o.title)}</a>` : esc(o.title);
  return `<div class="row"><div class="thumb">${items.has(o.key) ? cover(o) : ''}</div><div class="t">${name}${sub ? `<small>${esc(sub)}</small>` : ''}</div><span class="cost">${o.price ? money(o.price) : ''}</span>
    <select data-row="${esc(o.key)}" aria-label="Status of ${esc(o.title)}">${Object.entries(LABEL).map(([v, t]) => `<option value="${v}" ${v === s ? 'selected' : ''}>${t}</option>`).join('')}<option value="">Remove</option></select></div>`;
}
function drawList() {
  const extra = Object.entries(saved).filter(([k, v]) => !items.has(k) && v.title).map(([key, v]) => ({ key, title: String(v.title), price: Number(v.price) || 0, link: String(v.link || '') }));
  const every = [...extra, ...items.values()].filter(o => status(o.key));
  const q = $('q').value.trim().toLowerCase();
  const show = every.filter(o => (filter === 'all' || status(o.key) === filter) && o.title.toLowerCase().includes(q));
  const n = s => every.filter(o => status(o.key) === s).length;
  const cost = every.filter(o => status(o.key) === 'want').reduce((t, o) => t + (o.price || 0), 0);
  $('count').textContent = every.length || '';
  $('count').hidden = !every.length;
  $('stats').innerHTML = [[n('want'), 'I want'], [n('ordered'), 'pre-ordered'], [n('have'), 'I have'], [money(cost), 'to get the rest, before shipping']].map(([a, b]) => `<div><span class="big">${a}</span><br>${b}</div>`).join('');
  $('list').innerHTML = show.map(row).join('') || '<p class="empty">Nothing here yet. Add a comic above, or mark one on the New comics page.</p>';
  $('backup').value = JSON.stringify(saved);
}

function render() {
  const f = document.activeElement?.dataset || {}, y = scrollY;
  drawNew(); drawList(); drawAccount();
  $('covers-note').hidden = !window.claude?.use;
  scrollTo(0, y);
  /* Keep keyboard focus on the control that was just used */
  const same = f.set ? `[data-set="${CSS.escape(f.set)}"][data-s="${f.s}"]` : f.row ? `[data-row="${CSS.escape(f.row)}"]` : '';
  if (same) [...document.querySelectorAll(same)].find(e => e.offsetParent)?.focus({ preventScroll: true });
}

function show() {
  const v = location.hash === '#mylist' ? 'mylist' : 'new';
  for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'view-' + v;
  for (const a of document.querySelectorAll('[data-view]')) a.dataset.view === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
}

function press(group, el) { for (const b of $(group).querySelectorAll('button')) b.setAttribute('aria-pressed', b === el); }
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.set) setStatus(d.set, status(d.set) === d.s ? '' : d.s);
  else if (d.pub) { pub = d.pub; press('pubs', b); drawNew(); }
  else if (d.f) { filter = d.f; press('filters', b); drawList(); }
});
$('sort').addEventListener('change', drawNew);
$('q').addEventListener('input', drawList);
$('list').addEventListener('change', e => { if (e.target.dataset.row) setStatus(e.target.dataset.row, e.target.value); });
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
    for (const [k, v] of Object.entries(got)) if (v && typeof v === 'object' && (v.s === '' || LABEL[v.s])) keep(k, v);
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
