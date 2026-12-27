/* Real covers, loaded straight from the shops' own image servers.
   Midtown and InStockTrades links already hold the product number, so their covers are worked out from the link.
   Everything else is listed here by the key used in app.js. To add one, copy the picture's file name from Third Eye Comics,
   or put a Midtown product number. */
let COVERS = {
  'jl-godzilla-kong-3-1': 'dc-comics-comic-books-justice-league-vs-godzilla-vs-kong-iii-1-of-6-cvr-a-christian-duce-release-date-02-10-2027-76194139752800111-1226dc0195-1268803865.jpg',
  'daredevil-700': 'marvel-comic-books-daredevil-700-cover-a-release-date-03-17-2027-75960621282870011-prh-75960621282870011-1274230160.jpg',
  'edge-of-spider-verse-1': 'marvel-comic-books-edge-of-spider-verse-1-cover-a-release-date-03-10-2027-75960621727400111-prh-75960621727400111-1274230019.jpg',
  'indiana-jones-1': 'marvel-comic-books-indiana-jones-and-the-cult-of-the-impaler-1-cover-a-release-date-03-03-2027-75960621778600111-prh-75960621778600111-1274230159.jpg',
  'spider-punk-1': 'marvel-comic-books-spider-punk-1-cover-a-release-date-01-20-2027-75960621724300111-prh-75960621724300111-1264230188.jpg',
};

function coverUrl(o) {
  if (COVERS[o.key] === '') return ''; /* no cover published yet */
  const own = COVERS[o.key], [shop, rest = ''] = own ? [] : o.link.split(/:(.*)/);
  const midtown = typeof own === 'number' ? own : shop === 'M' && parseInt(rest, 10);
  if (midtown) return `https://www.midtowncomics.com/images/PRODUCT/FUL/${midtown}_ful.jpg`;
  if (own) return 'https://shop.thirdeyecomics.com/cdn/shop/files/' + own.replace(/\.(\w+)$/, '_450x.$1');
  const id = rest.split('/')[0].toUpperCase();
  if (shop === 'I') return `https://media.instocktrades.com/large/${id}.jpg`;
  if (shop === 'S') return `https://media.dcbservice.com/xlarge/${id}.jpg`;
  return '';
}

function esc(s) { return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }

function readable(hex) {
  const v = hex.length === 4 ? [...hex.slice(1)].map(x => x + x) : hex.slice(1).match(/../g);
  const [r, g, b] = v.map(x => parseInt(x, 16));
  return r * .3 + g * .59 + b * .11 > 140 ? '#111114' : '#fff';
}

/* The Daredevil picture is a wraparound with the front on its right side.
   A cover, with the title in plain text behind it in case the picture can't load */
function cover(o, style = '') {
  const src = coverUrl(o);
  return `<span class="cover" ${style && `style="${style}"`}><span>${esc(o.title)}${src ? '' : '<br><br>Cover not out yet'}</span>${src ? `<img src="${esc(src)}" alt="Cover of ${esc(o.title)}" loading="lazy" referrerpolicy="no-referrer"${o.key === 'daredevil-700' ? ' style="object-position:right"' : ''}>` : ''}</span>`;
}
/* Take out any picture that fails, so the title shows instead of a broken image */
addEventListener('error', e => { if (e.target.matches?.('.cover img')) e.target.remove(); }, true);
