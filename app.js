{
const $ = id => document.getElementById(id);
const money = n => '$' + n.toFixed(2);
const day = s => new Date(s + 'T12:00:00');
const nice = s => day(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const LABEL = { want: 'Want', watch: 'Watching', ordered: 'Pre-ordered', have: 'Have' };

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
  const all = c.offers.map(([link, price, state]) => ({ link, price, shop: shopOf(link), open: state === 'open' || state !== 'closed' && !(link[0] === 'M' && c.orderBy && today() > c.orderBy) }));
  const open = all.filter(o => o.open).sort((a, b) => a.price - b.price);
  return { best: open[0], more: open.slice(1), closed: all.filter(o => !o.open), any: open[0] || all[0] };
}

/* ---------- Every comic by its key ----------
   PAST comics are no longer shown as new, but stay here so lists that hold them keep working */
const items = new Map();
for (const c of [...NEW, ...PAST]) {
  c.key ||= c.id;
  const m = market(c);
  items.set(c.key, { c, key: c.key, title: c.title + ' ' + c.no, price: m.any.price, link: m.any.link, shop: m.best?.shop || '', open: !!m.best, pic: c.offers[0][0], date: c.date, series: c.title, pub: c.pub });
}
/* A comic from the list, whether it is one of ours, found by search or typed in by hand */
function item(key) {
  const v = saved[key] || {};
  if (items.has(key)) return { ...items.get(key), must: !!v.must };
  return { key, own: true, title: String(v.title || ''), price: Number(v.price) || 0, link: String(v.link || ''), img: String(v.img || ''), date: /^\d{4}-\d\d-\d\d$/.test(v.date) ? v.date : '', series: String(v.series || ''), of: Number(v.of) || 0, must: !!v.must };
}

/* ---------- Saved choices ----------
   Every list belongs to one account and starts empty. Nothing about a list is kept in this file or in data.js.
   saved[key] = { s: status } or, for comics added by hand or by search, { s, title, price, link, img, date, series, of }.
   must = true marks a must-have. Keys that start with setting: hold the budget and the Comic Vine key. */
let saved = {};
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
/* extra = the details of a comic that is not in data.js, saved with it so the list can show it */
function setStatus(key, s, extra) {
  if (!ready()) return render();
  const before = saved[key], old = status(key), name = (items.get(key) || extra || before).title, mine = store;
  keep(key, { ...before, ...extra, s });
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
  for (const e of document.querySelectorAll('.signed-in')) e.hidden = account !== 'in';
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

/* ---------- Pieces used in more than one place ---------- */
const go = (o, text, cls = '') => `<a ${cls && `class="${cls}"`} href="${esc(o)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function choose(key, title, none = 'Add to my list') {
  const now = status(key);
  return `<select class="choose" data-row="${esc(key)}" data-now="${now}" aria-label="List status of ${esc(title)}"><option value="">${now ? 'Remove' : none}</option>${Object.entries(LABEL).map(([v, t]) => `<option value="${v}" ${v === now ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
}
function orderBy(c) {
  if (!c.orderBy || c.date <= today()) return { text: '' };
  const left = daysTo(c.orderBy);
  if (left > 0) return { left, text: `Order by ${short(c.orderBy)}`, long: `Order by ${short(c.orderBy)}, ${plural(left, 'day')} left` };
  if (!left) return { left, text: 'Last day to order', long: 'Today is the last day to order' };
  return market(c).best ? { text: 'Could sell out', long: `The main order date was ${short(c.orderBy)}, so it could sell out` } : { text: '' };
}
function details(c) {
  const { best, more, closed } = market(c), when = orderBy(c), now = status(c.key), see = o => go(url(o.link), o.shop);
  return `<h2>${esc(c.title)} <span class="no">${esc(c.no)}</span></h2>
    <p class="meta">${esc(c.pub)}, in stores ${nice(c.date)}. By ${esc(c.by)}.</p>
    <div class="rate"><span class="stars" aria-hidden="true">★★★★★<i style="width:${c.rating * 20}%">★★★★★</i></span>${c.rating.toFixed(1)} out of 5 projected</div>
    <p class="story">${esc(c.text)}</p>
    <p class="why">${esc(c.why)}</p>
    <div class="buy">${best ? `<span class="price">${money(best.price)}${c.cover > best.price ? ` <s>${money(c.cover)}</s>` : ''}</span>${go(url(best.link), `${c.date > today() ? 'Pre-order' : 'Buy'} at ${best.shop}`, 'btn yellow')}` : '<b class="shut">Can’t be ordered right now</b>'}</div>
    <p class="terms">${[when.long && `<b>${when.long}.</b>`, more.length && `Also ${more.map(o => `${money(o.price)} at ${see(o)}`).join(', ')}.`, closed.length && `${closed.map(see).join(', ')} lists it but is not taking orders.`].filter(Boolean).join(' ')}</p>
    <div class="pick" role="group" aria-label="My list">${Object.keys(LABEL).map(s => `<button data-set="${esc(c.key)}" data-s="${s}" aria-pressed="${now === s}">${LABEL[s]}</button>`).join('')}</div>`;
}

/* ---------- New comics ---------- */
let pub = 'all', only = false, spot = null, order = [];
function drawSpot() {
  const c = spot, i = order.indexOf(c), near = n => order[(i + n + order.length) % order.length];
  const wall = coverUrl(items.get(c.key));
  $('spot').dataset.pub = c.pub;
  $('spot-wall').innerHTML = wall ? `<img src="${esc(wall)}" alt="" referrerpolicy="no-referrer">` : '';
  $('spot-text').innerHTML = details(c);
  $('spot-pics').innerHTML = [[-1, 'prev'], [1, 'next'], [0, 'main']].map(([n, cls]) => `<div class="pic ${cls}">${cover(items.get(near(n).key), !n)}</div>`).join('');
  for (const b of $('strip').children) b.setAttribute('aria-pressed', b.dataset.spot === c.id);
}
function drawStrip() {
  $('strip').innerHTML = order.map(c => `<button data-spot="${esc(c.id)}" aria-label="${esc(c.title)}">${cover(items.get(c.key))}</button>`).join('');
}
function turn(n) {
  spot = order[(order.indexOf(spot) + n + order.length) % order.length];
  drawSpot();
  const b = $('strip').children[order.indexOf(spot)], s = $('strip');
  s.scrollTo({ left: b.offsetLeft - s.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
}
function drawSoon() {
  const soon = NEW.filter(c => c.date > today() && c.orderBy >= today() && !['ordered', 'have'].includes(status(c.key)))
    .sort((a, b) => a.orderBy.localeCompare(b.orderBy) || !!status(b.key) - !!status(a.key)).slice(0, 5);
  $('soon').hidden = !soon.length;
  $('soon-list').innerHTML = soon.map(c => `<button data-open="${esc(c.id)}"><span class="big">${daysTo(c.orderBy)}</span><span>${daysTo(c.orderBy) === 1 ? 'day' : 'days'} left for <b>${esc(c.title)}</b>${status(c.key) ? `<small>On your list: ${LABEL[status(c.key)]}</small>` : ''}</span></button>`).join('');
}
function tile(c) {
  const { best } = market(c), when = orderBy(c), off = best && Math.round((1 - best.price / c.cover) * 100);
  return `<article class="tile" data-pub="${esc(c.pub)}"><button class="open" data-open="${esc(c.id)}" aria-label="Details for ${esc(c.title)}">${cover(items.get(c.key))}${off > 0 ? `<span class="off">${off}% off</span>` : ''}</button>
    <h3>${esc(c.title)} ${esc(c.no)}</h3>
    <p class="meta">${short(c.date)} · ★ ${c.rating.toFixed(1)}</p>
    <p class="state ${best ? (when.left >= 0 && when.left < 21 ? 'hot' : '') : 'shut'}">${best ? when.text || 'Can be ordered' : 'Can’t be ordered'}</p>
    <div class="buy">${best ? `<span class="price">${money(best.price)}</span>${go(url(best.link), best.shop.replace(' Comics', ''), 'btn')}` : ''}</div>
    ${choose(c.key, c.title)}</article>`;
}
function drawNew() {
  const cost = c => market(c).best?.price ?? 1e9;
  const by = { rating: (a, b) => b.rating - a.rating, date: (a, b) => a.date.localeCompare(b.date), order: (a, b) => (a.orderBy < today()) - (b.orderBy < today()) || a.orderBy.localeCompare(b.orderBy), price: (a, b) => cost(a) - cost(b), deal: (a, b) => cost(a) / a.cover - cost(b) / b.cover }[$('sort').value];
  const show = NEW.filter(c => (pub === 'all' || c.pub === pub) && !(only && status(c.key))).sort(by);
  $('cards').innerHTML = show.map(tile).join('') || '<p class="empty">Every comic here is already on your list.</p>';
  drawSoon();
  drawSpot();
}
function openDetails(c) {
  $('detail-in').innerHTML = `<div class="pic">${cover(items.get(c.key), true)}</div><div class="body">${details(c)}</div>`;
  $('detail').dataset.id = c.id;
  if (!$('detail').open) $('detail').showModal();
}

/* ---------- Dates ---------- */
let mineOnly = false;
function events() {
  const out = [], add = o => {
    if (o.c?.orderBy >= today() && o.date > today() && !['ordered', 'have'].includes(status(o.key))) out.push({ o, on: o.c.orderBy, what: 'Order by' });
    if (o.date >= today()) out.push({ o, on: o.date, what: 'In stores' });
  };
  for (const c of NEW) if (!mineOnly || status(c.key)) add(items.get(c.key));
  for (const k in saved) if (!items.has(k) && status(k) && saved[k].title) add(item(k));
  return out.sort((a, b) => a.on.localeCompare(b.on) || a.what.localeCompare(b.what) * -1);
}
function drawDates() {
  const months = Map.groupBy ? Map.groupBy(events(), e => e.on.slice(0, 7)) : events().reduce((m, e) => m.set(e.on.slice(0, 7), [...(m.get(e.on.slice(0, 7)) || []), e]), new Map());
  $('months').innerHTML = [...months].map(([m, list]) => `<section><h2>${day(m + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>${list.map(({ o, on, what }) => {
    const mine = status(o.key), inner = `<span class="when"><b>${day(on).getDate()}</b>${day(on).toLocaleDateString('en-US', { weekday: 'short' })}</span><span class="thumb">${cover(o)}</span><span><small>${what}</small>${esc(o.title)}${mine ? `<small class="mine">${LABEL[mine]}</small>` : ''}</span>`;
    return o.c ? `<button class="date ${what === 'Order by' ? 'due' : ''}" data-open="${esc(o.c.id)}">${inner}</button>` : `<div class="date">${inner}</div>`;
  }).join('')}</section>`).join('') || '<p class="empty">Nothing on your list has a date coming up.</p>';
}
/* A calendar file with every date on show. Order dates get a reminder the day before. */
$('ics').addEventListener('click', () => {
  const list = events(), t = s => s.replace(/[\\;,]/g, '\\$&'), d = s => s.replace(/-/g, '');
  if (!list.length) return toast('There are no dates to save.');
  const next = s => { const x = day(s); x.setDate(x.getDate() + 1); return `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, 0)}${String(x.getDate()).padStart(2, 0)}`; };
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pull List//EN', ...list.flatMap(({ o, on, what }) => ['BEGIN:VEVENT', `UID:${encodeURIComponent(o.key)}-${what === 'Order by' ? 'order' : 'out'}@pull-list`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d(on)}`, `DTEND;VALUE=DATE:${next(on)}`, `SUMMARY:${t(what === 'Order by' ? `Last day to order ${o.title}` : `${o.title} in stores`)}`, ...(what === 'Order by' ? ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Order date tomorrow', 'TRIGGER:-PT15H', 'END:VALARM'] : []), 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  a.download = 'comic-dates.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
});

/* ---------- My list ---------- */
const find = o => [['Midtown', 'https://www.midtowncomics.com/search?q='], ['Third Eye', 'https://shop.thirdeyecomics.com/search?q=']].map(([n, u]) => go(u + encodeURIComponent(o.title.replace(/[#|:]/g, ' ').replace(/ +/g, ' ')), n)).join(' or ');
function row(o) {
  const link = url(o.link), name = /^https:\/\//.test(link) ? go(link, o.title) : esc(o.title), s = status(o.key), when = o.c ? orderBy(o.c) : {};
  const note = s === 'have' ? '' : !o.own ? (o.open ? (s === 'ordered' ? '' : when.text || `Can be ordered at ${o.shop}`) : s === 'ordered' ? '' : 'Can’t be ordered right now') : s === 'ordered' ? '' : `Look for it at ${find(o)}`;
  return `<div class="row"><button class="star" data-must="${esc(o.key)}" aria-pressed="${o.must}" aria-label="Must-have: ${esc(o.title)}">★</button><div class="thumb">${cover(o)}</div>
    <div class="t">${name}<small>${[o.date && nice(o.date), note].filter(Boolean).join('. ')}</small></div>
    ${o.own ? `<label class="cost">$<input data-price="${esc(o.key)}" type="number" min="0" step="0.01" inputmode="decimal" value="${o.price || ''}" placeholder="0.00" aria-label="Price of ${esc(o.title)}"></label>` : `<span class="cost">${money(o.price)}</span>`}
    ${choose(o.key, o.title)}</div>`;
}
const total = list => list.reduce((t, o) => t + (o.price || 0), 0);
function drawList() {
  const every = Object.keys(saved).filter(k => status(k) && LABEL[status(k)] && (items.has(k) || saved[k].title)).map(item)
    .sort((a, b) => b.must - a.must || a.series.localeCompare(b.series) || a.title.localeCompare(b.title, 'en', { numeric: true }));
  const q = $('q').value.trim().toLowerCase(), show = every.filter(o => o.title.toLowerCase().includes(q)), group = $('group').value;
  const is = s => every.filter(o => status(o.key) === s);
  $('count').textContent = every.length || '';
  $('count').hidden = !every.length;
  const blank = is('want').filter(o => !o.price).length;
  $('stats').innerHTML = [[is('want').length, 'to get'], [money(total(is('want'))), blank ? `before shipping, with ${blank} not priced yet` : 'to buy them, before shipping'], [is('ordered').length, 'pre-ordered'], [is('have').length, 'in the collection']].map(([a, b]) => `<div><span class="big">${a}</span> ${b}</div>`).join('');

  /* Each group is one column: [heading, line under it, comics, progress from 0 to 1] */
  let groups;
  if (group === 'shop') {
    const by = new Map();
    for (const o of show.filter(o => status(o.key) === 'want')) { const k = o.own ? 'Shop not picked yet' : o.shop || 'Can’t be ordered right now'; by.set(k, [...(by.get(k) || []), o]); }
    groups = [...by].map(([k, l]) => [k, `${plural(l.length, 'comic')}, ${money(total(l))} before shipping`, l]);
  } else if (group === 'series') {
    const by = new Map();
    for (const o of show) { const k = o.series || 'Everything else'; by.set(k, [...(by.get(k) || []), o]); }
    groups = [...by].map(([k, l]) => { const n = l.filter(o => status(o.key) === 'have').length, of = o => Math.max(l.length, ...l.map(x => x.of || 0)); return k === 'Everything else' ? [k, plural(l.length, 'comic'), l] : [k, `You have ${n} of ${of()}`, l, n / of()]; });
  } else groups = Object.entries(LABEL).map(([s, t]) => { const l = show.filter(o => status(o.key) === s); return [t, l.length ? `${plural(l.length, 'comic')}, ${money(total(l))}` : 'Nothing here yet', l]; });
  $('list').innerHTML = groups.map(([t, sub, l, done]) => `<section><h2>${esc(t)}</h2><p class="meta">${sub}</p>${done == null ? '' : `<div class="bar-line"><i style="width:${done * 100}%"></i></div>`}${l.map(row).join('')}</section>`).join('') || '<p class="empty">Nothing you want matches. Mark a comic as Want to see it here.</p>';
  drawBudget(every);
  $('backup').value = JSON.stringify(Object.fromEntries(Object.entries(saved).filter(([k]) => k !== VINE)));
}
/* What each coming month costs, from the comics marked Want or Pre-ordered */
function drawBudget(every) {
  const limit = Number(saved['setting:budget']?.n) || 0, months = new Map();
  for (const o of every) if (o.date >= today().slice(0, 7) && ['want', 'ordered'].includes(status(o.key))) { const m = o.date.slice(0, 7); months.set(m, [...(months.get(m) || []), o]); }
  const list = [...months].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 6), top = Math.max(limit, ...list.map(([, l]) => total(l)), 1);
  if (document.activeElement !== $('budget')) $('budget').value = limit || '';
  $('spend').innerHTML = list.map(([m, l]) => { const t = total(l), over = limit && t > limit; return `<div class="${over ? 'over' : ''}"><span>${day(m + '-01').toLocaleDateString('en-US', { month: 'long' })}</span><span class="bar-line"><i style="width:${t / top * 100}%"></i></span><b>${money(t)}</b><small>${over ? `${money(t - limit)} over` : limit ? `${money(limit - t)} left` : plural(l.length, 'comic')}</small></div>`; }).join('') || '<p class="meta">Mark upcoming comics as Want or Pre-ordered to see what each month will cost.</p>';
}

/* ---------- Search ----------
   Collected books come from Open Library, which needs no key.
   Single issues come from Comic Vine, which needs a free key. Each person saves their own key to their own account.
   Comic Vine only answers other sites by sending a script, so that script runs inside a sealed frame that can't see this page. */
const VINE = 'setting:comicvine', found = new Map();
let asked = 0;
function vine(path, params, code = saved[VINE]?.code) {
  return new Promise((ok, no) => {
    const f = document.createElement('iframe');
    const end = (fn, v) => { clearTimeout(t); removeEventListener('message', hear); f.remove(); fn(v); };
    const hear = e => { if (e.source !== f.contentWindow) return; const d = e.data; d && d.status_code === 1 && Array.isArray(d.results) ? end(ok, d) : end(no, d?.status_code === 100 ? 'key' : d?.status_code === 107 ? 'busy' : 'down'); };
    const t = setTimeout(() => end(no, 'down'), 20000);
    addEventListener('message', hear);
    f.setAttribute('sandbox', 'allow-scripts');
    f.hidden = true;
    f.srcdoc = `<meta name="referrer" content="no-referrer"><script>function got(d){parent.postMessage(d,'*')}</script><script src="${esc(`https://comicvine.gamespot.com/api/${path}/?` + new URLSearchParams({ ...params, api_key: code, format: 'jsonp', json_callback: 'got' }))}" onerror="got({})"></script>`;
    document.body.append(f);
  });
}
const WHY = { key: 'Comic Vine did not accept that key. Check it and save it again.', busy: 'Comic Vine limits how many searches you can make in an hour. Try again later.', down: 'Comic Vine did not answer. Try again in a minute.' };
function hit(key, o, meta) {
  found.set(key, o);
  return `<article class="tile"><div class="open">${cover({ key, ...o })}</div><h3>${esc(o.title)}</h3><p class="meta">${esc(meta)}</p>${choose(key, o.title)}</article>`;
}
async function search(q) {
  const n = ++asked, words = q.toLowerCase().split(/\s+/).filter(Boolean);
  found.clear();
  $('find-out').innerHTML = '';
  if (!words.length) return;
  const part = (id, title) => { $('find-out').insertAdjacentHTML('beforeend', `<section id="${id}"><h2>${title}</h2><div class="cards"><p class="empty">Searching.</p></div></section>`); return $(id).querySelector('.cards'); };
  const here = NEW.filter(c => words.every(w => `${c.title} ${c.no} ${c.by} ${c.pub}`.toLowerCase().includes(w)));
  if (here.length) part('hit-new', 'Coming soon').innerHTML = here.map(tile).join('');
  if (window.claude?.use) { if (!here.length) $('find-out').innerHTML = '<p class="empty">None of the new comics match.</p>'; return; }

  /* "Flash 12" looks for the series, then the issue */
  const num = q.match(/^(.+?)\s+#?(\d+)$/), name = num ? num[1] : q;
  if (saved[VINE]?.code) {
    const box = part('hit-series', 'Series. Pick one to see every issue');
    vine('search', { query: name, resources: 'volume', limit: 10, field_list: 'id,name,start_year,publisher,count_of_issues,image' }).then(d => {
      if (n !== asked) return;
      const big = v => /^(marvel|dc comics|dc)\b/i.test(v.publisher?.name || '');
      box.innerHTML = d.results.sort((a, b) => big(b) - big(a)).map(v => { const o = { key: '', title: String(v.name), img: v.image?.medium_url }; return `<article class="tile"><button class="open" data-series="${Number(v.id)}" data-name="${esc(v.name)}" data-of="${Number(v.count_of_issues) || 0}" data-no="${num ? num[2] : ''}">${cover(o)}</button><h3>${esc(v.name)}</h3><p class="meta">${esc([v.publisher?.name, v.start_year, plural(Number(v.count_of_issues) || 0, 'issue')].filter(Boolean).join(', '))}</p></article>`; }).join('') || '<p class="empty">No series by that name.</p>';
    }, why => { if (n === asked) box.innerHTML = `<p class="empty">${WHY[why]}</p>`; });
  }
  const box = part('hit-books', 'Collected books');
  try {
    const r = await fetch('https://openlibrary.org/search.json?' + new URLSearchParams({ q, limit: 100, fields: 'key,title,subtitle,author_name,first_publish_year,cover_i,publisher' }));
    if (!r.ok) throw 0;
    const docs = (await r.json()).docs;
    if (n !== asked) return;
    const books = docs.filter(b => (b.publisher || []).some(p => /marvel|\bdc\b|vertigo/i.test(p))).slice(0, 36);
    box.innerHTML = books.map(b => hit('ol-' + String(b.key).split('/').pop(), { title: String(b.title) + (b.subtitle ? ': ' + b.subtitle : ''), price: 0, link: 'https://openlibrary.org' + b.key, img: b.cover_i ? `https://covers.openlibrary.org/b/id/${Number(b.cover_i)}-L.jpg` : '' }, [b.first_publish_year, (b.author_name || []).slice(0, 2).join(', ')].filter(Boolean).join(', '))).join('') || '<p class="empty">No Marvel or DC books match. Try fewer words.</p>';
  } catch { if (n === asked) box.innerHTML = '<p class="empty">Open Library did not answer. Try again in a minute.</p>'; }
}
async function openSeries({ series, name, of, no }, from = 0) {
  const n = from ? asked : ++asked;
  if (!from) { found.clear(); $('find-out').innerHTML = `<section><h2>${esc(name)}</h2><div class="tools"><button data-back>Back to results</button><button data-all hidden>Want every issue shown</button></div><div class="cards" id="issues"><p class="empty">Loading issues.</p></div><button class="btn" id="more" hidden>Show more issues</button></section>`; $('find-out').scrollIntoView({ block: 'start' }); }
  try {
    const d = await vine('issues', { filter: 'volume:' + series + (no ? ',issue_number:' + no : ''), sort: 'cover_date:asc', limit: 100, offset: from, field_list: 'id,name,issue_number,cover_date,store_date,image,site_detail_url' });
    if (n !== asked) return;
    const html = d.results.map(v => hit('cv-' + Number(v.id), { title: `${name} #${v.issue_number}`, price: 0, link: String(v.site_detail_url || ''), img: String(v.image?.medium_url || ''), date: String(v.store_date || v.cover_date || ''), series: name, of: Number(of) || 0 }, [v.store_date || v.cover_date ? nice(v.store_date || v.cover_date) : '', v.name].filter(Boolean).join(', '))).join('');
    if (!from) $('issues').innerHTML = html || '<p class="empty">No issues match.</p>'; else $('issues').insertAdjacentHTML('beforeend', html);
    document.querySelector('[data-all]').hidden = !found.size;
    const next = from + d.results.length;
    $('more').hidden = !d.results.length || next >= d.number_of_total_results;
    $('more').onclick = () => openSeries({ series, name, of, no }, next);
  } catch (why) { if (n === asked) toast(WHY[why] || WHY.down); }
}
$('find').addEventListener('submit', e => { e.preventDefault(); location.hash = '#search'; show(); search($('find-q').value.trim()); $('find-q').blur(); });
$('vine-form').addEventListener('submit', async e => {
  e.preventDefault();
  const code = $('vine-key').value.trim();
  if (!code || !ready()) return;
  $('vine-go').disabled = true;
  try { await vine('search', { query: 'Flash', resources: 'volume', limit: 1, field_list: 'id' }, code); keep(VINE, { s: '', code }); $('vine-key').value = ''; render(); toast('Single issue search is on'); if ($('find-q').value.trim()) search($('find-q').value.trim()); }
  catch (why) { toast(WHY[why] || WHY.down); }
  finally { $('vine-go').disabled = false; }
});

/* ---------- Page ---------- */
function render() {
  const f = document.activeElement?.dataset || {}, y = scrollY;
  drawNew(); drawDates(); drawList(); drawAccount();
  for (const e of document.querySelectorAll('#find-out select')) { e.value = e.dataset.now = status(e.dataset.row); e.options[0].text = e.value ? 'Remove' : 'Add to my list'; }
  if ($('detail').open) openDetails(NEW.find(c => c.id === $('detail').dataset.id));
  const inClaude = !!window.claude?.use;
  $('covers-note').hidden = !inClaude;
  $('ics').hidden = inClaude;
  $('vine').hidden = inClaude || !!saved[VINE]?.code;
  $('vine-form').hidden = account !== 'in';
  $('vine-out').hidden = account === 'in';
  $('vine-off').hidden = !saved[VINE]?.code;
  scrollTo(0, y);
  /* Keep keyboard focus on the control that was just used */
  const same = f.set ? `[data-set="${CSS.escape(f.set)}"][data-s="${f.s}"]` : f.row ? `[data-row="${CSS.escape(f.row)}"]` : f.must ? `[data-must="${CSS.escape(f.must)}"]` : '';
  if (same) [...document.querySelectorAll(same)].reverse().find(e => e.offsetParent)?.focus({ preventScroll: true });
}
function show() {
  const v = { '#mylist': 'mylist', '#dates': 'dates', '#search': 'search' }[location.hash] || 'new';
  for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'view-' + v;
  for (const a of document.querySelectorAll('[data-view]')) a.dataset.view === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
}
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.set) setStatus(d.set, status(d.set) === d.s ? '' : d.s);
  else if (d.pub) { pub = d.pub; for (const x of $('pubs').querySelectorAll('[data-pub]')) x.setAttribute('aria-pressed', x === b); drawNew(); }
  else if (d.spot) { spot = NEW.find(c => c.id === d.spot); drawSpot(); }
  else if (d.turn) turn(+d.turn);
  else if (d.open) openDetails(NEW.find(c => c.id === d.open));
  else if (d.must) { keep(d.must, { ...saved[d.must], must: !saved[d.must].must }); render(); }
  else if (d.series) openSeries({ ...d });
  else if (d.q) { $('find-q').value = d.q; $('find').requestSubmit(); }
  else if ('back' in d) search($('find-q').value.trim());
  else if ('all' in d) {
    if (!ready()) return;
    const add = [...found].filter(([k]) => !status(k));
    for (const [k, o] of add) keep(k, { ...saved[k], ...o, s: 'want' });
    render(); toast(`${plural(add.length, 'comic')} added to Want`);
  }
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.row) setStatus(d.row, t.value, found.get(d.row));
  else if (d.price) { keep(d.price, { ...saved[d.price], price: Math.max(0, Number(t.value) || 0) }); render(); }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
  if (e.key === '/') { e.preventDefault(); $('find-q').focus(); }
  else if (!$('view-new').hidden && e.key === 'ArrowRight') turn(1);
  else if (!$('view-new').hidden && e.key === 'ArrowLeft') turn(-1);
});
$('detail').addEventListener('click', e => { if (e.target === $('detail') || e.target.closest('#detail-close')) $('detail').close(); });
$('only').addEventListener('click', () => { only = !only; $('only').setAttribute('aria-pressed', only); drawNew(); });
$('mine-only').addEventListener('click', () => { mineOnly = !mineOnly; $('mine-only').setAttribute('aria-pressed', mineOnly); drawDates(); });
$('sort').addEventListener('change', drawNew);
$('q').addEventListener('input', drawList);
$('group').addEventListener('change', drawList);
$('budget').addEventListener('change', () => { if (ready()) { keep('setting:budget', { s: '', n: Math.max(0, Number($('budget').value) || 0) }); render(); } });
$('vine-off').addEventListener('click', () => { keep(VINE, { s: '' }); render(); toast('Comic Vine key removed'); });
$('add').addEventListener('submit', e => {
  e.preventDefault();
  const title = $('f-title').value.trim(), link = $('f-link').value.trim();
  if (!title || !ready()) return;
  if (link && !/^https:\/\//.test(link)) return toast('Links need to start with https://');
  keep('mine-' + Date.now().toString(36), { s: $('f-status').value, title, price: Number($('f-price').value) || 0, link });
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
order = [...NEW].sort((a, b) => b.rating - a.rating);
spot = order[0];
drawStrip(); render(); show();
window.claude?.use ? connectClaude().catch(() => clear('off')) : connectSite();
}
