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

/* ---------- Turn the data into one catalog of items ---------- */
const items = new Map();
for (const r of RUNS) {
  r.list = r.issues.map(([n, price, state, link, note, date]) => ({ key: r.id + ':' + n, run: r, n, price, state, link, note, date, title: r.name + ' ' + label(n), start: 'want' }));
  r.vols = r.books.map(([n, name, price, link, holds, date]) => ({ key: r.id + ':v' + n, run: r, vol: n, name, price, link, date, holds: span(holds), title: r.name + ' Vol. ' + n + ': ' + name, start: '' }));
  for (const i of r.list) { i.book = r.vols.find(v => v.holds.includes(i.n)); items.set(i.key, i); }
  for (const v of r.vols) items.set(v.key, v);
}
for (const c of NEW) {
  /* Black Canary is in both places, so both places share one entry */
  c.key = c.id === 'absolute-black-canary-1' ? 'green-arrow:Black Canary' : c.id;
  if (!items.has(c.key)) items.set(c.key, { key: c.key, title: c.title + ' ' + c.no, price: c.price, link: c.link, date: c.date, start: c.id === 'absolute-justice-1' ? 'want' : '' });
}
const allIssues = RUNS.flatMap(r => r.list);

/* ---------- Saved choices ----------
   saved[key] = { s: status } or, for comics added by hand, { s, title, price, link }.
   Everything not in here still has its starting status. */
const STORE = 'pull-list-v1';
let saved = {}, cloud = null, waiting = {}, mode = 'singles', pub = 'all', filter = 'all';
try { saved = JSON.parse(localStorage.getItem(STORE)) || {}; mode = localStorage.getItem(STORE + '-mode') || mode; } catch {}

const status = key => (saved[key] ? saved[key].s : items.get(key)?.start) || '';
const inBook = i => i.book && status(i.book.key) === 'have';
const have = i => status(i.key) === 'have' || inBook(i);
/* An issue inside a book you own counts as owned */
const counted = o => (o.n && status(o.key) && inBook(o) ? 'have' : status(o.key));

function keep(key, value) {
  saved[key] = value;
  try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch {}
  if (cloud) send(key); else waiting[key] = 1;
}
const queue = {};
function send(key) {
  const id = key.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  queue[key] = (queue[key] || Promise.resolve()).then(() => cloud.doc(id).set({ key, ...saved[key] }))
    .catch(() => toast('That change did not save. Check your connection and try again.'));
}
function setStatus(key, s, quiet) {
  const before = saved[key], old = status(key), name = (items.get(key) || before).title;
  keep(key, { ...before, s });
  render();
  if (!quiet) toast(s ? `${name}: ${LABEL[s]}` : `${name} removed`, () => { keep(key, { ...(before || {}), s: old }); render(); });
}

async function connect() {
  const claude = window.claude;
  if (!claude?.use) { $('where').textContent = 'Your list is saved in this browser. Use the backup above to move it to another device.'; return; }
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  const me = db && user && await user.id();
  if (!me) { $('where').textContent = 'Your list is saved in this browser only.'; return; }
  const mine = db.collection('data/users/' + me);
  const slow = setTimeout(() => { $('where').textContent = 'Your saved list is taking a while to load. What you see may be out of date.'; }, 10000);
  mine.onSnapshot(snap => {
    if (!cloud && snap.metadata?.fromCache) return;
    clearTimeout(slow);
    const next = {};
    for (const d of snap.docs) { const { key, ...rest } = d.data(); if (typeof key === 'string') next[key] = rest; }
    for (const k in waiting) next[k] = saved[k];
    if (!cloud) {
      /* First load: bring over choices made earlier in this browser that never reached the account */
      for (const k in saved) if (!next[k]) { next[k] = saved[k]; waiting[k] = 1; }
      saved = next; cloud = mine; Object.keys(waiting).forEach(send); waiting = {};
    } else if (snap.metadata?.fromCache) return;
    else saved = next;
    try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch {}
    $('where').textContent = 'Your list is saved to your account and follows you to any device where you open this page.';
    render();
  }, () => { clearTimeout(slow); cloud = null; $('where').textContent = 'Your saved list could not load. Changes are kept in this browser for now.'; });
}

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
  return `<article class="card"><div class="pic">${cover(c)}</div><div class="body">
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
  const show = ['static-1', 'hulk-war-1', 'magneto-end-of-days-1', 'shadow-of-the-bat-1', 'absolute-justice-1'].map(id => NEW.find(c => c.id === id));
  const at = [[-88, 12, -15], [88, 12, 15], [-47, 4, -7], [47, 4, 7], [0, 0, 0]];
  $('fan').innerHTML = show.map((c, i) => cover(c).replace('<svg ', `<svg style="--x:${at[i][0]}%;--y:${at[i][1]}%;--r:${at[i][2]}deg" `)).join('');
}

/* ---------- The Absolute run ----------
   A plan says how to get each issue still needed: as a single or inside a book. */
function plan(how) {
  const p = { singles: [], books: new Set(), unpriced: new Set() };
  for (const i of allIssues) {
    if (have(i) || status(i.key) === 'ordered' || !status(i.key)) continue;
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
  return `<div class="tile ${got || ordered ? 'got' : ''} ${viaBook ? 'off' : ''}"><a href="${esc(link)}" target="_blank" rel="noopener"><strong>${esc(label(i.n))}</strong>${line}</a><button data-tick="${esc(i.key)}" data-to="${next}" aria-pressed="${on}" aria-label="${esc(i.title)}: ${text}">${inBook(i) ? 'In your Vol. ' + i.book.vol : text}</button></div>`;
}
function bookTile(v) {
  const got = status(v.key) === 'have', first = v.holds[0], nums = v.holds.filter(h => /^\d/.test(h)), rest = v.holds.filter(h => !/^\d/.test(h));
  const holds = `#${nums[0]} to #${nums[nums.length - 1]}${rest.length ? ' plus ' + rest.join(' and ') : ''}`;
  return `<div class="tile ${got ? 'got' : ''}"><a href="${esc(url(v.link))}" target="_blank" rel="noopener"><strong>Vol. ${v.vol}: ${esc(v.name)}</strong><span class="cost">${v.price ? money(v.price) : 'Out ' + nice(v.date)}</span><small>Holds ${esc(holds)}${v.price ? `, ${money(v.price / v.holds.length)} an issue` : ', price not posted yet'}</small></a><button data-tick="${esc(v.key)}" data-to="have" aria-pressed="${got}">${got ? 'Got it' : 'Mark as got'}</button></div>`;
}
function drawRun() {
  const got = allIssues.filter(have).length, total = allIssues.length;
  const singles = allIssues.filter(i => i.state !== 'book').length;
  $('run-sum').textContent = `${total} comics across ${RUNS.length} series, including upcoming pre-orders. ${singles} of them can be had as singles for $10 or less. The other ${total - singles} are in the collected books.`;
  $('run-pct').textContent = `${got} of ${total} collected`;
  $('run-bar').style.width = got / total * 100 + '%';
  $('routes').innerHTML = [['singles', 'Single issues first', 'Real comics for everything in your price range, books only where the single costs too much.'], ['books', 'Collected books first', 'The cheapest way to read it all. Books for the back issues, then singles from there.']].map(([id, name, text]) => {
    const p = plan(id), n = p.unpriced.size;
    return `<button data-mode="${id}" aria-pressed="${mode === id}"><span>${name}</span><span class="big">${money(p.cost)}</span><span>${p.singles.length} singles and ${p.books.size} books left to buy${n ? `, plus ${n} upcoming book${n > 1 ? 's' : ''} with no price yet` : ''}.</span><span>${text}</span></button>`;
  }).join('');
  const justice = NEW.find(c => c.id === 'absolute-justice-1');
  $('runs').innerHTML = `<div class="solo">${card(justice)}</div>` + RUNS.map(r => `<section class="run" style="--a:${r.c[0]};--t:${readable(r.c[0])}"><header><h2>${esc(r.name)}</h2><span>${esc(r.by)}${r.done ? ' · Finished' : ''} · ${r.list.filter(have).length} of ${r.list.length} collected</span></header>
    <div class="books">${r.vols.map(bookTile).join('')}</div><div class="tiles">${r.list.map(tile).join('')}</div></section>`).join('');
}

/* ---------- My list ---------- */
function row(o) {
  const s = counted(o), link = url(o.link), safe = /^https:\/\//.test(link);
  const sub = [o.date && nice(o.date), o.note, o.state === 'book' && `Read it in Vol. ${o.book.vol}`].filter(Boolean).join(' · ');
  const name = safe ? `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(o.title)}</a>` : esc(o.title);
  return `<div class="row"><div class="t">${name}${sub ? `<small>${esc(sub)}</small>` : ''}</div><span class="cost">${o.price ? money(o.price) : ''}</span>
    <select data-row="${esc(o.key)}" aria-label="Status of ${esc(o.title)}">${Object.entries(LABEL).map(([v, t]) => `<option value="${v}" ${v === s ? 'selected' : ''}>${t}</option>`).join('')}<option value="">Remove</option></select></div>`;
}
const open = new Set();
function drawList() {
  const extra = Object.entries(saved).filter(([k, v]) => !items.has(k) && v.title).map(([key, v]) => ({ key, title: String(v.title), price: Number(v.price) || 0, link: String(v.link || '') }));
  const every = [...extra, ...items.values()].filter(o => status(o.key));
  const q = $('q').value.trim().toLowerCase();
  const show = every.filter(o => (filter === 'all' || counted(o) === filter) && o.title.toLowerCase().includes(q));
  const n = s => every.filter(o => counted(o) === s).length;
  const p = plan(mode), other = every.filter(o => status(o.key) === 'want' && !(o.run && o.n)).reduce((t, o) => t + (o.price || 0), 0);
  $('count').textContent = every.length;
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
  drawNew(); drawRun(); drawList();
  scrollTo(0, y);
  /* Keep keyboard focus on the control that was just used */
  const same = f.set ? `[data-set="${CSS.escape(f.set)}"][data-s="${f.s}"]` : f.tick ? `[data-tick="${CSS.escape(f.tick)}"]` : f.mode ? `[data-mode="${f.mode}"]` : f.row ? `[data-row="${CSS.escape(f.row)}"]` : '';
  if (same) [...document.querySelectorAll(same)].find(e => e.offsetParent)?.focus({ preventScroll: true });
}

function route() {
  const v = ['new', 'absolute', 'mylist'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'new';
  for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'view-' + v;
  for (const a of document.querySelectorAll('[data-view]')) a.dataset.view === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  scrollTo(0, 0);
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
    setStatus(d.tick, status(d.tick) === d.to ? i.start : d.to);
  }
  else if (d.mode) { mode = d.mode; try { localStorage.setItem(STORE + '-mode', mode); } catch {} render(); }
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
  if (!title) return;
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
  try {
    const got = JSON.parse($('backup').value);
    if (!got || typeof got !== 'object' || Array.isArray(got)) throw 0;
    for (const [k, v] of Object.entries(got)) if (v && typeof v === 'object' && (v.s === '' || LABEL[v.s])) keep(k, v);
    render(); toast('List restored');
  } catch { toast('That text is not a backup from this site.'); }
});
addEventListener('hashchange', route);

for (const s of document.querySelectorAll('.checked')) s.textContent = nice(CHECKED);
/* On thatonedrawer.com, add the bar that every page there shares */
if (/(^|\.)thatonedrawer\.com$/.test(location.hostname)) { const n = document.createElement('script'); n.src = '/nav.js'; document.head.append(n); }
drawHero(); render(); route();
connect();
}
