/* Real covers, loaded straight from the shops' own image servers.
   Midtown and InStockTrades links already hold the product number, so their covers are worked out from the link.
   Everything else is listed here by the key used in app.js. To add one, copy the picture's file name from Third Eye Comics,
   or put a Midtown product number. */
const COVERS = {
  'batman:v2': 'dc-comics-graphic-novel-absolute-batman-tp-vol-02-abomination-9781799507512-0925dc0220-1202620910.jpg',
  'batman:v4': 'dc-comics-graphic-novel-absolute-batman-tp-vol-04-the-straw-man-release-date-03-02-2027-9781799516194-1026dc0197-1259805359.jpg',
  'wonder-woman:v2': 'dc-comics-graphic-novel-absolute-wonder-woman-tp-vol-02-as-my-mothers-made-me-9781799507543-1025dc0197-1266147440.jpg',
  'superman:v2': 'dc-comics-graphic-novel-absolute-superman-tp-vol-02-son-of-the-demon-9781799507529-1025dc0195-1194877279.jpg',
  'green-arrow:v1': 'dc-comics-graphic-novel-absolute-green-arrow-tp-vol-01-the-longbow-killer-release-date-02-23-2027-9781799517214-1026dc0199-1259336006.jpg',
  'batman:1': 'dc-comics-comic-books-absolute-batman-1-cvr-a-nick-dragotta-76194138584600111-0824dc016-42524975005948.jpg',
  'batman:2': 'dc-comics-comic-books-absolute-batman-2-cvr-a-nick-dragotta-76194138584600211-0924dc012-42847321719036.jpg',
  'batman:4': 'dc-comics-comic-books-absolute-batman-4-cvr-a-nick-dragotta-76194138584600411-1124dc017-42855142654204.jpg',
  'batman:5': 'dc-comics-comic-books-absolute-batman-5-cvr-a-nick-dragotta-76194138584600511-1224dc008-43086809956604.jpg',
  'batman:6': 'dc-comics-comic-books-absolute-batman-6-cvr-a-nick-dragotta-76194138584600611-0125dc020-1130659154.jpg',
  'batman:7': 'dc-comics-comic-books-absolute-batman-7-cvr-a-nick-dragotta-76194138584600711-0225dc044-43721518809340.jpg',
  'batman:9': 'dc-comics-comic-books-absolute-batman-9-cvr-a-nick-dragotta-76194138584600911-0425dc048-1150745224.jpg',
  'batman:10': 'dc-comics-comic-books-absolute-batman-10-cvr-a-nick-dragotta-76194138584601011-0525dc038-1156846761.jpg',
  'batman:11': 'dc-comics-comic-books-absolute-batman-11-cvr-a-nick-dragotta-76194138584601111-0625dc017-1167434093.jpg',
  'batman:13': 'dc-comics-comic-books-absolute-batman-13-cvr-a-nick-dragotta-76194138584601311-0825dc0047-1179664345.jpg',
  'batman:21': 'dc-comics-comic-books-absolute-batman-21-cvr-a-nick-dragotta-76194138584602111-0426dc0063-1228258885.jpg',
  'batman:22': 'dc-comics-comic-books-absolute-batman-22-cvr-a-nick-dragotta-76194138584602211-0526dc0016-1232766092.jpg',
  'wonder-woman:1': 'dc-comics-comic-books-absolute-wonder-woman-1-cvr-a-hayden-sherman-76194138586000111-0824dc032-41914926596348.jpg',
  'wonder-woman:3': 'dc-comics-comic-books-absolute-wonder-woman-3-cvr-a-hayden-sherman-76194138586000311-1024dc038-42616590041340.jpg',
  'wonder-woman:4': 'dc-comics-comic-books-absolute-wonder-woman-4-cvr-a-hayden-sherman-76194138586000411-1124dc027-42855140491516.jpg',
  'wonder-woman:5': 'dc-comics-comic-books-absolute-wonder-woman-5-cvr-a-hayden-sherman-76194138586000511-1224dc029-43086816084220.jpg',
  'wonder-woman:6': 'dc-comics-comic-books-absolute-wonder-woman-6-cvr-a-hayden-sherman-76194138586000611-0125dc030-43394585067772.jpg',
  'wonder-woman:8': 'dc-comics-comic-books-absolute-wonder-woman-8-cvr-a-hayden-sherman-76194138586000811-0325dc033-1133422960.jpg',
  'wonder-woman:9': 'dc-comics-comic-books-absolute-wonder-woman-9-cvr-a-hayden-sherman-76194138586000911-0425dc058-1150745231.jpg',
  'wonder-woman:10': 'dc-comics-comic-books-absolute-wonder-woman-10-cvr-a-hayden-sherman-76194138586001011-0525dc048-1156846776.jpg',
  'wonder-woman:11': 'dc-comics-comic-books-absolute-wonder-woman-11-cvr-a-hayden-sherman-76194138586001111-0625dc027-1167434088.jpg',
  'wonder-woman:12': 'dc-comics-comic-books-absolute-wonder-woman-12-cvr-a-hayden-sherman-76194138586001211-0725dc037-1174354739.jpg',
  'wonder-woman:13': 'dc-comics-comic-books-absolute-wonder-woman-13-cvr-a-hayden-sherman-76194138586001311-0825dc0056-1179664388.jpg',
  'wonder-woman:14': 'dc-comics-comic-books-absolute-wonder-woman-14-cvr-a-hayden-sherman-76194138586001411-0925dc0062-1202620908.jpg',
  'wonder-woman:18': 'dc-comics-comic-books-absolute-wonder-woman-18-cvr-a-hayden-sherman-76194138586001811-0126dc0064-1225039485.jpg',
  'wonder-woman:19': 'dc-comics-comic-books-absolute-wonder-woman-19-cvr-a-hayden-sherman-76194138586001911-0226dc0045-1232393161.jpg',
  'wonder-woman:25': 'dc-comics-comic-books-absolute-wonder-woman-25-cvr-a-hayden-sherman-gatefold-triptych-release-date-10-28-2026-76194138586002511-0826dc0056-1260016385.jpg',
  'wonder-woman:28': 'dc-comics-comic-books-absolute-wonder-woman-28-cvr-a-hayden-sherman-release-date-01-27-2027-76194138586002811-1126dc0063-1264238575.jpg',
  'wonder-woman:30': 'dc-comics-comic-books-absolute-wonder-woman-30-cvr-a-hayden-sherman-release-date-03-24-2027-76194138586003011-0127dc0011-1273263643.jpg',
  'superman:2': 'dc-comics-comic-books-absolute-superman-2-cvr-a-rafa-sandoval-76194138585300211-1024dc027-42616584274172.jpg',
  'superman:3': 'dc-comics-comic-books-absolute-superman-3-cvr-a-rafa-sandoval-76194138585300311-1124dc022-42855146914044.jpg',
  'superman:4': 'dc-comics-comic-books-absolute-superman-4-cvr-a-rafa-sandoval-76194138585300411-1224dc019-43086816018684.jpg',
  'superman:5': 'dc-comics-comic-books-absolute-superman-5-cvr-a-rafa-sandoval-76194138585300511-0125dc025-43394595553532.jpg',
  'superman:6': 'dc-comics-comic-books-absolute-superman-6-cvr-a-rafa-sandoval-76194138585300611-0225dc024-1145499981.jpg',
  'superman:7': 'dc-comics-comic-books-absolute-superman-7-cvr-a-rafa-sandoval-76194138585300711-0325dc028-1133422928.jpg',
  'superman:8': 'dc-comics-comic-books-absolute-superman-8-cvr-a-rafa-sandoval-76194138585300811-0425dc053-1150745253.jpg',
  'superman:9': 'dc-comics-comic-books-absolute-superman-9-cvr-a-rafa-sandoval-76194138585300911-0525dc043-1156846803.jpg',
  'superman:10': 'dc-comics-comic-books-absolute-superman-10-cvr-a-rafa-sandoval-76194138585301011-0625dc022-1167434098.jpg',
  'superman:15': 'dc-comics-comic-books-absolute-superman-15-cvr-a-rafa-sandoval-76194138585301511-1125dc0055-1209301630.jpg',
  'superman:18': 'dc-comics-comic-books-absolute-superman-18-cvr-a-rafa-sandoval-76194138585301811-0226dc0037-1226800141.jpg',
  'superman:21': 'dc-comics-comic-books-absolute-superman-21-cvr-a-rafa-sandoval-76194138585302111-0526dc0026-1232766029.jpg',
  'superman:28': 'dc-comics-comic-books-absolute-superman-28-cvr-a-rafa-sandoval-release-date-02-03-2027-76194138585302811-1226dc0022-1268804891.jpg',
  'superman:29': 'dc-comics-comic-books-absolute-superman-29-cvr-a-rafa-sandoval-release-date-03-03-2027-76194138585302911-0127dc0007-1273263657.jpg',
  'flash:2': 'dc-comics-comic-books-absolute-flash-2-cvr-a-nick-robles-76194138792500211-0225dc054-43721531883772.jpg',
  'flash:3': 'dc-comics-comic-books-absolute-flash-3-cvr-a-nick-robles-76194138792500311-0325dc043-1133422950.jpg',
  'flash:4': 'dc-comics-comic-books-absolute-flash-4-cvr-a-nick-robles-76194138792500411-0425dc063-1168583923.jpg',
  'flash:5': 'dc-comics-comic-books-absolute-flash-5-cvr-a-nick-robles-76194138792500511-0525dc063-1156846774.jpg',
  'flash:6': 'dc-comics-comic-books-absolute-flash-6-cvr-a-nick-robles-76194138792500611-0625dc037-1167434092.jpg',
  'flash:7': 'dc-comics-comic-books-absolute-flash-7-cvr-a-nick-robles-76194138792500711-0725dc046-1174354721.jpg',
  'flash:8': 'dc-comics-comic-books-absolute-flash-8-cvr-a-nick-robles-76194138792500811-0825dc0064-1179664353.jpg',
  'flash:9': 'dc-comics-comic-books-absolute-flash-9-cvr-a-nick-robles-76194138792500911-0925dc0066-1199976489.jpg',
  'flash:17': 2555997,
  'flash:23': 'dc-comics-comic-books-absolute-flash-23-cvr-a-nick-robles-release-date-01-20-2027-76194138792502311-1126dc0067-1272158727.jpg',
  'flash:24': 'dc-comics-comic-books-absolute-flash-24-cvr-a-nick-robles-release-date-02-17-2027-76194138792502411-1226dc0031-1268804875.jpg',
  'flash:25': 'dc-comics-comic-books-absolute-flash-25-cvr-a-nick-robles-release-date-03-17-2027-76194138792502511-0127dc0024-1273263750.jpg',
  'green-lantern:3': 'dc-comics-comic-books-absolute-green-lantern-3-cvr-a-jahnoy-lindsay-76194138648500311-0425dc073-1150745247.jpg',
  'green-lantern:4': 'dc-comics-comic-books-absolute-green-lantern-4-cvr-a-jahnoy-lindsay-76194138648500411-0525dc053-1175156809.jpg',
  'green-lantern:5': 'dc-comics-comic-books-absolute-green-lantern-5-cvr-a-jahnoy-lindsay-76194138648500511-0625dc032-1167434094.jpg',
  'green-lantern:6': 'dc-comics-comic-books-absolute-green-lantern-6-cvr-a-jahnoy-lindsay-76194138648500611-0725dc041-1191474247.webp',
  'green-lantern:7': 'dc-comics-comic-books-absolute-green-lantern-7-cvr-a-jahnoy-lindsay-76194138648500711-0825dc0068-1179664376.jpg',
  'green-lantern:8': 'dc-comics-comic-books-absolute-green-lantern-8-cvr-a-jahnoy-lindsay-76194138648500811-0925dc0070-1200473290.jpg',
  'green-lantern:10': 'dc-comics-comic-books-absolute-green-lantern-10-cvr-a-jahnoy-lindsay-76194138648501011-1125dc0063-1209301612.jpg',
  'green-lantern:12': 'dc-comics-comic-books-absolute-green-lantern-12-cvr-a-jahnoy-lindsay-76194138648501211-0126dc0080-1212123184.jpg',
  'green-lantern:19': 'dc-comics-comic-books-absolute-green-lantern-19-cvr-a-jahnoy-lindsay-release-date-10-07-2026-76194138648501911-0826dc0085-1258468968.jpg',
  'green-lantern:21': 'dc-comics-comic-books-absolute-green-lantern-21-cvr-a-jahnoy-lindsay-release-date-12-16-2026-76194138648502111-1026dc0059-1266925711.jpg',
  'green-lantern:22': 2617146,
  'green-lantern:23': 'dc-comics-comic-books-absolute-green-lantern-23-cvr-a-jahnoy-lindsay-release-date-02-03-2027-76194138648502311-1226dc0035-1268804938.jpg',
  'green-lantern:24': '',
  'martian-manhunter:1': 'dc-comics-comic-books-absolute-martian-manhunter-1-of-6-cvr-a-javier-rodriguez-76194138788800111-0125dc047-43394585264380.jpg',
  'martian-manhunter:2': 'dc-comics-comic-books-absolute-martian-manhunter-2-of-6-cvr-a-javier-rodriguez-76194138788800211-0225dc060-43721515172092.jpg',
  'martian-manhunter:3': 'dc-comics-comic-books-absolute-martian-manhunter-3-of-6-cvr-a-javier-rodriguez-76194138788800311-0325dc038-1133422937.jpg',
  'martian-manhunter:4': 'dc-comics-comic-books-absolute-martian-manhunter-4-of-6-cvr-a-javier-rodriguez-76194138788800411-0425dc068-1150745255.jpg',
  'martian-manhunter:5': 'dc-comics-comic-books-absolute-martian-manhunter-5-of-6-cvr-a-javier-rodriguez-76194138788800511-0525dc058-1156846798.jpg',
  'martian-manhunter:6': 'dc-comics-comic-books-absolute-martian-manhunter-6-of-12-cvr-a-javier-rodriguez-76194138788800611-0625dc042-1167434089.jpg',
  'martian-manhunter:7': 'dc-comics-comic-books-absolute-martian-manhunter-7-cvr-a-javier-rodriguez-76194138788800711-1025dc0076-1193798286.jpg',
  'martian-manhunter:8': 'dc-comics-comic-books-absolute-martian-manhunter-8-cvr-a-javier-rodriguez-76194138788800811-1125dc0067-1199513062.jpg',
  'martian-manhunter:9': 'dc-comics-comic-books-absolute-martian-manhunter-9-cvr-a-javier-rodriguez-76194138788800911-1225dc0090-1207918218.jpg',
  'green-arrow:7': 'dc-comics-comic-books-absolute-green-arrow-7-of-12-cvr-a-rafael-albuquerque-release-date-02-17-2027-76194139422000711-1226dc0026-1268804833.jpg',
  'green-arrow:8': 'dc-comics-comic-books-absolute-green-arrow-8-of-12-cvr-a-rafael-albuquerque-release-date-03-17-2027-76194139422000811-0127dc0019-1273263696.jpg',
  'catwoman:5': 'dc-comics-comic-books-absolute-catwoman-5-of-6-cvr-a-bengal-release-date-12-23-2026-76194139423700511-0926dc0066-1268777969.jpg',
  'catwoman:6': 'dc-comics-comic-books-absolute-catwoman-6-of-6-cvr-a-bengal-release-date-12-23-2026-76194139423700611-1026dc0050-1259335870.jpg',
  'batman:3': 'dc-comics-comic-books-absolute-batman-3-third-printing-cvr-a-nick-dragotta-76194138584600313-0125dc885-1149881956.jpg',
  'wonder-woman:7': 'dc-comics-comic-books-absolute-wonder-woman-7-third-printing-76194138586000713-0126dc8174-1219641640.jpg',
  'wonder-woman:23': 'dc-comics-comic-books-absolute-wonder-woman-23-cvr-b-terry-dodson-card-stock-var-release-date-08-26-2026-76194138586002321-0626dc0033-1251804106.jpg',
  'superman:16': 'dc-comics-comic-books-absolute-superman-16-second-printing-cvr-b-gerald-parel-card-stock-var-76194138585301652-0226dc8043-1227169578.jpg',
  'superman:27': 'dc-comics-comic-books-absolute-superman-27-cvr-b-homare-card-stock-var-release-date-01-06-2027-76194138585302721-1126dc0060-1270266308.jpg',
  'flash:16': 'dc-comics-comic-books-absolute-flash-16-cvr-b-taurin-clarke-card-stock-var-76194138792501621-0426dc0086-1243364039.jpg',
  'flash:18': 'dc-comics-comic-books-absolute-flash-18-cvr-b-ejikure-card-stock-var-release-date-08-19-2026-76194138792501821-0626dc0037-1251345753.jpg',
  'green-arrow:Absolute Evil': 'dc-comics-comic-books-absolute-evil-1-one-shot-cvr-a-giussepe-camuncoli-stefano-nesi-76194139222600111-0825dc0035-1179664380.jpg',
  'catwoman:1': 'dc-comics-comic-books-absolute-catwoman-1-of-6-second-printing-cvr-a-bengal-76194139423700112-0526dc8376-1243514704.jpg',
  'jl-godzilla-kong-3-1': 'dc-comics-comic-books-justice-league-vs-godzilla-vs-kong-iii-1-of-6-cvr-a-christian-duce-release-date-02-10-2027-76194139752800111-1226dc0195-1268803865.jpg',
  'daredevil-700': 'marvel-comic-books-daredevil-700-cover-a-release-date-03-17-2027-75960621282870011-prh-75960621282870011-1274230160.jpg',
  'edge-of-spider-verse-1': 'marvel-comic-books-edge-of-spider-verse-1-cover-a-release-date-03-10-2027-75960621727400111-prh-75960621727400111-1274230019.jpg',
  'indiana-jones-1': 'marvel-comic-books-indiana-jones-and-the-cult-of-the-impaler-1-cover-a-release-date-03-03-2027-75960621778600111-prh-75960621778600111-1274230159.jpg',
  'spider-punk-1': 'marvel-comic-books-spider-punk-1-cover-a-release-date-01-20-2027-75960621724300111-prh-75960621724300111-1264230188.jpg',
  'superman:14': 2491531,
  'wonder-woman:29': 2626348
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
