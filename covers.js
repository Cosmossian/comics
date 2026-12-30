/* Real covers, loaded straight from the shops' own image servers.
   Midtown and InStockTrades links already hold the product number, so their covers are worked out from the link.
   Everything else is listed here by its id in data.js. To add one, copy the picture's file name from Third Eye Comics,
   or put a Midtown product number. */
const COVERS = {
  'new-gods-saga-1': 'dc-comics-comic-books-dc-all-in-saga-the-new-gods-1-one-shot-cvr-a-nimit-malavia-release-date-01-13-2027-76194139785600111-1126dc0001-1270266284.jpg',
  'immortal-soldiers-1': 'marvel-comic-books-immortal-soldiers-1-cover-a-release-date-01-13-2027-75960621742700111-prh-75960621742700111-1264230332.jpg',
  'ahsoka-escape-from-thrawn-1': 'marvel-comic-books-star-wars-ahsoka-escape-from-thrawn-1-cover-a-release-date-01-20-2027-75960621174600111-prh-75960621174600111-1264230187.jpg',
  'avengers-incursions-1': 'marvel-comic-books-avengers-incursions-1-cover-a-by-francesco-mobili-release-date-01-20-2027-75960621767000111-prh-75960621767000111-1264230319.jpg',
  'marvel-sfx-thwip-1': 'marvel-comic-books-marvel-sfx-thwip-1-cover-a-release-date-01-27-2027-75960621725000111-prh-75960621725000111-1264230213.jpg',
  'marvel-universe-kills-deadpool-1': 'marvel-comic-books-the-marvel-universe-kills-deadpool-1-cover-a-release-date-03-17-2027-75960621755700111-prh-75960621755700111-1274229966.jpg',
  'she-hulk-forever-green-1': 'marvel-comic-books-she-hulk-forevergreen-1-cover-a-release-date-03-03-2027-75960621824000111-prh-75960621824000111-1274229898.jpg',
  'deadpool-days-of-future-pest-1': 'marvel-comic-books-deadpool-days-of-future-pest-1-release-date-03-31-2027-75960621836300111-prh-75960621836300111-1274230126.jpg',
  'jl-godzilla-kong-3-1': 'dc-comics-comic-books-justice-league-vs-godzilla-vs-kong-iii-1-of-6-cvr-a-christian-duce-release-date-02-10-2027-76194139752800111-1226dc0195-1268803865.jpg',
  'daredevil-700': 'marvel-comic-books-daredevil-700-cover-a-release-date-03-17-2027-75960621282870011-prh-75960621282870011-1274230160.jpg',
  'edge-of-spider-verse-1': 'marvel-comic-books-edge-of-spider-verse-1-cover-a-release-date-03-10-2027-75960621727400111-prh-75960621727400111-1274230019.jpg',
  'indiana-jones-1': 'marvel-comic-books-indiana-jones-and-the-cult-of-the-impaler-1-cover-a-release-date-03-03-2027-75960621778600111-prh-75960621778600111-1274230159.jpg',
  'spider-punk-1': 'marvel-comic-books-spider-punk-1-cover-a-release-date-01-20-2027-75960621724300111-prh-75960621724300111-1264230188.jpg',
};

function coverUrl(o) {
  /* Comics found by search bring their own picture, taken only from the two databases the search uses */
  if ('img' in o) return /^https:\/\/([\w-]+\.)*(comicvine\.gamespot\.com|cbsistatic\.com|covers\.openlibrary\.org)\//.test(o.img) ? o.img : '';
  if (o.isbn) return 'https://images.penguinrandomhouse.com/cover/' + o.isbn; /* the book distributor's own cover */
  if (COVERS[o.key] === '') return ''; /* no cover published yet */
  const own = COVERS[o.key], [shop, rest = ''] = own ? [] : (o.pic || o.link).split(/:(.*)/);
  const midtown = typeof own === 'number' ? own : shop === 'M' && parseInt(rest, 10);
  if (midtown) return `https://www.midtowncomics.com/images/PRODUCT/FUL/${midtown}_ful.jpg`;
  if (own) return 'https://shop.thirdeyecomics.com/cdn/shop/files/' + own.replace(/\.(\w+)$/, '_450x.$1');
  const id = rest.split('/')[0].toUpperCase();
  if (shop === 'I') return `https://media.instocktrades.com/large/${id}.jpg`;
  if (shop === 'S') return `https://media.dcbservice.com/xlarge/${id}.jpg`;
  return '';
}

function esc(s) { return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }

/* The Daredevil picture is a wraparound with the front on its right side.
   A cover, with the title in plain text behind it in case the picture can't load */
function cover(o, big) {
  let src = coverUrl(o);
  if (big) src = src.replace('/FUL/', '/XL/').replace('_ful.', '_xl.').replace('_450x.', '_1000x.');
  return `<span class="cover"><span>${esc(o.title)}</span>${src ? `<img src="${esc(src)}" alt="Cover of ${esc(o.title)}" loading="lazy" referrerpolicy="no-referrer"${o.key === 'daredevil-700' ? ' style="object-position:right"' : ''}>` : ''}</span>`;
}
/* If a large picture fails, try the small one. Take out any that still fails, so the title shows instead of a broken image */
addEventListener('error', e => {
  const t = e.target;
  if (!t.matches?.('.cover img, #spot-wall img')) return;
  if (t.src.includes('/XL/')) t.src = t.src.replace('/XL/', '/FUL/').replace('_xl.', '_ful.');
  else t.remove();
}, true);
