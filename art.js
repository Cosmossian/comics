/* Drawn covers: original art made from simple shapes, so no publisher artwork is copied.
   Each picture is 200 x 300 and gets a background color (a) and a second color (b). */
const INK = '#111114';
const poly = (n, r1, r2, cx, cy) => Array.from({ length: n * 2 }, (_, i) => {
  const r = i % 2 ? r2 : r1, t = Math.PI * i / n - Math.PI / 2;
  return (cx + r * Math.cos(t)).toFixed(1) + ',' + (cy + r * Math.sin(t)).toFixed(1);
}).join(' ');

const ART = {
  burst: (a, b) => `<polygon points="${poly(14, 150, 82, 100, 200)}" fill="${b}"/><polygon points="${poly(14, 100, 58, 100, 200)}" fill="#fff"/><path d="M100 128 122 176 172 180 134 212 146 262 100 235 54 262 66 212 28 180 78 176Z" fill="${INK}"/>`,
  moon: (a, b) => `<circle cx="118" cy="180" r="74" fill="${a === '#ff5a1f' ? '#ffd9a0' : b}"/><path d="M0 300V232l24-10v-34l22 0v26l18 4v-60l14-18 14 18v78l22-8v-42h24v36l20 6v-28l18-8 24 12v96Z" fill="${b}"/><path d="M78 140q10-8 0-22 14 4 16 12h12q2-8 16-12-10 14 0 22-12-2-22 10-10-12-22-10Z" fill="${b}"/>`,
  ring: (a, b) => `<circle cx="100" cy="205" r="66" fill="none" stroke="${b}" stroke-width="22"/><circle cx="100" cy="205" r="66" fill="none" stroke="#fff" stroke-width="5"/><path d="M58 104h84l18 30-60 44-60-44Z" fill="${INK}"/><path d="M68 112h64l12 20-44 32-44-32Z" fill="${b}"/>`,
  leaf: (a, b) => `<path d="M0 300V250q50-30 100-14t100-10v74Z" fill="#06301f"/><path d="M100 292C20 240 30 150 100 96c70 54 80 144 0 196Z" fill="#7ed957"/><path d="M100 96c70 54 80 144 0 196Z" fill="#3fa34d"/><path d="M100 110v182M100 150l34-22M100 150 66 128M100 190l44-26M100 190l-44-26M100 230l38-24M100 230l-38-24" stroke="#06301f" stroke-width="5" fill="none"/><circle cx="80" cy="186" r="8" fill="${b}"/><circle cx="120" cy="186" r="8" fill="${b}"/>`,
  bolt: (a, b) => `<path d="M0 130 200 96v204H0Z" fill="#0b1a8c"/><path d="M128 92 40 212h50L62 296l104-124h-54l40-80Z" fill="${b}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
  city: (a, b) => `<path d="M100 300 20 90h160Z" fill="${b}" opacity=".9"/><path d="M0 300v-86h26v-30h28v52h20v-74h34v60h20v-34h30v48h18v-22h24v86Z" fill="${INK}"/><path d="M82 176h8v8h-8zM94 192h8v8h-8zM36 200h8v8h-8zM138 206h8v8h-8zM82 214h8v8h-8zM176 230h8v8h-8z" fill="${b}"/>`,
  sound: (a, b) => `<g fill="none" stroke="${b}" stroke-width="13"><path d="M66 150a70 70 0 0 1 0 100M96 126a104 104 0 0 1 0 148M126 102a138 138 0 0 1 0 196M156 78a172 172 0 0 1 0 244"/></g><path d="M0 164l46 18v36L0 236Z" fill="#ff2f92"/>`,
  claw: (a, b) => `<path d="M0 300V250l36-34 22 24 30-60 26 50 24-30 30 44 32-26v82Z" fill="${INK}"/><g fill="${b}"><path d="M48 96q34 70 14 170-40-86-14-170ZM98 90q34 74 12 184-42-94-12-184ZM150 96q32 72 8 164-36-82-8-164Z"/></g>`,
  magnet: (a, b) => `<path d="M34 100v92a66 66 0 0 0 132 0v-92h-44v92a22 22 0 0 1-44 0v-92Z" fill="${INK}"/><path d="M34 100h44v34H34zM122 100h44v34h-44z" fill="#fff"/><g stroke="${b}" stroke-width="6" fill="none"><path d="M100 150v-46M88 114l12-14 12 14"/><path d="M14 280q86 30 172 0"/></g>`,
  horns: (a, b) => `<path d="M46 86q-8 60 26 84-18 30-12 66 6 40 40 60 34-20 40-60 6-36-12-66 34-24 26-84-16 48-54 54-38-6-54-54Z" fill="#7a0616"/><path d="M100 140q38-6 54-54 8 60-26 84 18 30 12 66-6 40-40 60Z" fill="#4d020d"/><path d="M70 204l24 10-22 8ZM130 204l-24 10 22 8Z" fill="${b}"/>`,
  star: (a, b) => `<g fill="#fff"><circle cx="30" cy="110" r="2"/><circle cx="170" cy="124" r="3"/><circle cx="52" cy="160" r="2"/><circle cx="182" cy="210" r="2"/><circle cx="20" cy="230" r="3"/></g><circle cx="100" cy="200" r="70" fill="#8a8fa8"/><path d="M100 130a70 70 0 0 1 0 140 94 94 0 0 0 0-140Z" fill="#5a5f7a"/><path d="M31 206h138" stroke="${INK}" stroke-width="6"/><circle cx="76" cy="172" r="16" fill="#5a5f7a"/><path d="M8 290 192 110" stroke="${b}" stroke-width="9"/><path d="M8 110 192 290" stroke="#ff3b30" stroke-width="9"/>`,
  crack: (a, b) => `<path d="M0 250 200 226v74H0Z" fill="${b}"/><path d="M58 246v-86q0-14 13-14t13 14v-14q0-14 13-14t13 14v14q0-14 13-14t13 14v14q0-12 12-12t12 12v44q0 48-46 52Z" fill="#9be33c" stroke="${INK}" stroke-width="6"/><path d="M84 160v36M110 160v36M136 174v26" stroke="${INK}" stroke-width="5"/><path d="M96 246 80 274l24 6-14 20M130 240l20 30-16 30M60 250 34 284" stroke="#ffe100" stroke-width="5" fill="none"/>`,
  web: (a, b) => { let s = ''; for (let i = 0; i < 12; i++) { const t = Math.PI * i / 6; s += `M100 196L${(100 + 240 * Math.cos(t)).toFixed(0)} ${(196 + 240 * Math.sin(t)).toFixed(0)}`; } for (const r of [28, 58, 92, 130]) s += 'M' + poly(6, r, r, 100, 196) .split(' ').join('L') + 'Z'; return `<path d="${s}" stroke="#fff" stroke-width="3" fill="none"/><path d="M50 178q34 2 42 34-40 6-42-34ZM150 178q-34 2-42 34 40 6 42-34Z" fill="${b}" stroke="${INK}" stroke-width="6"/>`; },
  fedora: (a, b) => `<path d="M0 90h200L60 300H0Z" fill="#fff" opacity=".55"/><path d="M44 300q-6-52 26-66h60q32 14 26 66Z" fill="${b}"/><path d="M68 178h64v40q-10 32-32 32t-32-32Z" fill="#5c5a55"/><path d="M14 180q86 26 172 0-20-14-46-16l-8-46q-32-18-64 0l-8 46q-26 2-46 16Z" fill="${b}"/><path d="M61 156q39 12 78 0l2 12q-41 12-82 0Z" fill="#8c1c1c"/><path d="M76 200l18 6-16 7ZM124 200l-18 6 16 7Z" fill="#fff"/>`,
  fang: (a, b) => `<circle cx="100" cy="170" r="66" fill="${b}"/><path d="M0 300v-46l60-20 14-46h10v-20h32v20h10l14 46 60 20v46Z" fill="${INK}"/><path d="M178 92 34 292" stroke="#7a4a1e" stroke-width="9"/><path d="M190 76l-2 40-26-18Z" fill="#fff"/><path d="M92 214h16v24q-2 14-8 22-6-8-8-22Z" fill="#e3122d"/>`,
  spikes: (a, b) => `<path d="M100 84l12 44 26-34-2 46 40-20-20 42 42 0-36 24H38L2 162l42 0-20-42 40 20-2-46 26 34Z" fill="${b}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M44 186h112v48q-18 50-56 58-38-8-56-58Z" fill="${INK}"/><path d="M58 202q30 2 34 30-34 4-34-30ZM142 202q-30 2-34 30 34 4 34-30Z" fill="#fff"/>`
};

function esc(s) { return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }

function readable(hex) {
  const v = hex.length === 4 ? [...hex.slice(1)].map(x => x + x) : hex.slice(1).match(/../g);
  const [r, g, b] = v.map(x => parseInt(x, 16));
  return r * .3 + g * .59 + b * .11 > 140 ? INK : '#fff';
}

/* Fit a title into up to three lines across the top of the cover */
function cover(item) {
  const words = item.title.replace(' | ', ' ').split(' '), lines = [''];
  const max = item.title.length > 30 ? 16 : 11;
  for (const w of words) { const l = lines.length - 1; if ((lines[l] + ' ' + w).trim().length > max && lines[l]) lines.push(w); else lines[l] = (lines[l] + ' ' + w).trim(); }
  const long = Math.max(...lines.map(l => l.length)), size = Math.min(32, 176 / (long * .68), 74 / lines.length), t = readable(item.c[0]);
  return `<svg class="cover" viewBox="0 0 200 300" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Drawn cover for ${esc(item.title)}"><rect width="200" height="300" fill="${item.c[0]}"/>${ART[item.art](...item.c)}<g font-family="Anybody,Arial Black,sans-serif" font-style="italic" font-weight="900" fill="${t}">${lines.map((l, i) => `<text x="12" y="${12 + size * (i + .82)}" font-size="${size.toFixed(1)}">${esc(l)}</text>`).join('')}</g><rect x="0" y="276" width="${item.pub === 'DC' ? 40 : 66}" height="24" fill="#fff"/><text x="8" y="293" font-family="Onest,sans-serif" font-weight="800" font-size="14" fill="${INK}">${item.pub}</text></svg>`;
}
