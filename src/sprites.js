/* Sprite pixel-art: griglie a mezza larghezza, specchiate. Ultimo carattere = colonna centrale. */
(function (root) {
'use strict';
const PAL = { w: '#ffffff', W: '#cfe4ff', c: '#43d4f5', C: '#1c8fb8', b: '#3b6cff', n: '#22308f', r: '#ff4a5e', R: '#a01f35', o: '#ff9a2e', y: '#f7d44a', Y: '#b8911a', g: '#52e07e', G: '#23904f', p: '#e45bd2', P: '#8a2c7c', v: '#8a4dff', V: '#4b2c9a', s: '#9aa3b8', t: '#4a5270', k: '#12132e', e: '#8a5a33', E: '#55341c' };
const HALF = {
  /* navi */
  n_sp: ['...w', '...w', '..cw', '.bcW', '.bbc', '..bc', '..sy', '...y'],
  n_cl: ['.....s', '..ssss', '.sWWWs', '.sWccs', 'sttttt', 'sbbbbb', 'sbnnnn', '..t.yy', '..t.yy'],
  n_cp: ['....ss', '..sssW', '.sWWWW', 'sWccWc', 'sssssW', 'tbbbbb', 'tbnnnn', 'tbbbbb', 'sbnnnn', '.t.t.y', '.t.t.y'],
  n_fl: ['....w', '....w', '...cw', '...cw', 'w..cW', 'wc.bW', 'wcbbc', 'wcbbc', '.b.oy', '....y'],
  n_fp: ['....w', '...cw', '...cw', 'c..cW', 'cb.bW', 'cbbbc', 'cbbyc', 'wbbbW', 'w.bnn', '..roy', '...oy'],
  n_cr: ['.....w', '....cw', '....cW', '...bcW', 'c..bbc', 'cc.bbc', 'cbbbyc', 'cbbbyb', 'wbnbbb', 'w.nnbb', '..roob', '...roy'],
  n_bs: ['.....w', '....sw', '...ssW', 'r..stc', 'rr.sbc', 'rsssbc', 'rsttbb', 'tssbbb', 'tsbbyb', 'tsnbbb', 'tt.nnb', '..roob', '...roy'],
  n_col: ['....s', '...sW', '..sWW', '.sWcW', 'sWccc', 'sGGGg', 'sgggG', 'sGGGg', '.sgGG', '..tsn', '..t.y'],
  /* pirati */
  p_ship: ['..r..r', '.rrR.r', 'rRRrRr', 'rRyrRy', 'rRRrRr', '.rRrRr', '..Rr.r', '..R..r'],
  p_big: ['.r....r', 'rR..rrr', 'rrRrRRr', 'rRyRRyr', 'RrrrrRr', '.RrPPrR', '..RrrRR', '..R.RR.'],
  p_base: ['.......y', '......yY', '......tt', '....sstt', '..sssRRt', '.sRRRrRt', 'ssRyyyRR', 'tsRyrrRr', 'tsRRRrRR', '.ttsttss', '..tt.ttt'],
  /* difese */
  d_rl: ['....s', '....s', '...rs', '...rs', '..sst', '.ssst', 'ttttt'],
  d_ll: ['....c', '....w', '...sc', '..ssc', '..ssW', '.sttt', 'ttttt'],
  d_hl: ['..c.c', '..c.c', '..s.s', '.ssss', '.sbbs', 'ssbbs', 'ttttt'],
  d_gc: ['..v.v', '..v.v', '..vVv', '.vVVV', '.sVVs', 'ssssV', 'ttttt'],
  d_cu: ['.cccc', 'cCCCC', 'cC...', 'c....', 'c..bb', 'cC.bW', '.ccss'],
  /* edifici */
  bm: ['....s', '...ss', '..sys', '..sss', '.sssy', 'ssssy', 'tsttt', 'ttttt', 'kkkkk'],
  bc: ['....w', '...cw', '..ccW', '.cccW', 'cccCW', '.ccCC', '..cCC', '...CC', '....C'],
  bd: ['..sss', '.sGGG', 'sGggg', 'sGgwg', 'sGggg', 'sGggg', '.sGGG', '..sss', '..ttt'],
  bs: ['bWbWb', 'bnbnb', 'bWbWb', 'bnbnb', 'bWbWb', '....s', '....s', '..sss', '..ttt'],
  bf: ['..rrr', '.rooo', 'roooy', 'royyw', 'roooy', '.rooo', '..rrr', '..sss', '..ttt'],
  br: ['....y', '....s', '.ssss', 'sssss', 'sccss', 'sccss', 'sssss', '.stst', 'ttttt'],
  by: ['....w', '...cw', '...cw', '..bcW', '.bbbc', '..bnn', 'tssst', 'ttttt', 'kkkkk'],
  bl: ['...ss', '...ss', '..sgg', '.sggg', 'sgggg', 'sGGGG', 'sssss', '.....'],
  sm: ['sssss', 'sYYYY', 'sYyYY', 'sYYyY', 'sYYYy', 'sYyYY', 'sssss', 'ttttt'],
  sc: ['sssss', 'sCCCC', 'sCcCC', 'sCCcC', 'sCCCc', 'sCcCC', 'sssss', 'ttttt'],
  sd: ['sssss', 'sGGGG', 'sGgGG', 'sGGgG', 'sGGGg', 'sGgGG', 'sssss', 'ttttt'],
  /* ricerche */
  ten: ['...ss', 'ttttt', 'tyyyy', 'tyyyy', 'tywyy', 'tyyyy', 'ttttt'],
  tla: ['....w', '....r', '....r', '....r', '....r', '...ss', '.sstt', 'ttttt'],
  twe: ['....r', '....r', '.rrr.', '.r.w.', 'rrwww', '.r.w.', '.rrr.', '....r', '....r'],
  tsh: ['bbbbb', 'bWWcc', 'bWccc', 'bcccc', '.bccc', '.bbcc', '..bbc', '...bb', '....b'],
  tar: ['sssss', 'sWWWW', 'sWttt', 'sWtss', 'sWtss', 'sWttt', 'sWWWW', 'sssss'],
  tco: ['....o', '...oo', '..oyo', '..oyy', '.oyyw', '.oyyw', '.oyyy', '..ooo', '...rr'],
  tim: ['..c.c', '.cc.c', '.cwcc', 'ccwbc', 'cbwbb', 'cbbbb', '.bnbn', '..bnn', '...bn'],
  tsp: ['.....', '..ccc', '.cwwc', 'cwbbw', 'cwbkw', 'cwbbw', '.cwwc', '..ccc', '.....'],
  tcm: ['t.t.t', 'sssss', 'tcccc', 'sccgc', 'tcgcc', 'sccgc', 'tcccc', 'sssss', 't.t.t'],
  tas: ['...vv', '.vvpp', 'vpppp', 'vpyyp', 'pyyyp', 'vpyyp', 'vpppp', '.vvpp', '...vv'],
  /* aggiunte: navi */
  n_ss: ['.....y', '.....s', 'bWbWbs', 'bnbnbc', 'bWbWbs', 'bnbnbs', '.....s', '....ty'],
  n_bc: ['......w', '.....cw', '.....cW', '....bcW', 'c...bbc', 'cc..bbc', 'cbb.byb', 'cbbbbyb', 'wbnbbbb', 'wbnnbbb', '.rnnobb', '..roooy', '...rroy'],
  n_bm: ['.....w', '....sw', '...ssW', '..sssb', '.ssttb', 'ssrrtb', 'sssrrb', 'tssssb', '.t.ooy', '...ooy'],
  n_ds: ['.......w', '......sw', '.....ssW', '....sssW', '...sGGgW', '..ssGGgs', 'ssssssgs', 'sttttsss', 'tsssbbbs', 'tsssbyys', '.tt.rooy', '...rrooy', '....rroy'],
  n_dst: ['.....sss', '...sWWss', '..sWWsss', '.sWsssss', '.ssssttk', 'ssssttkk', 'ssssssss', 'tttttttt', 'ssssssss', 'ssssssss', '.tssssss', '.ttsssss', '..ttssss', '...tttss', '.....ttt'],
  n_rc: ['.....s', '..ssss', '.sYyyy', 'sYyyyy', 'sYyssy', 'tYyyyy', 'tsssss', '..t.oy', '....oy'],
  /* difese */
  d_ic: ['....c', '...cW', '..ccW', '..sbb', '.sbbb', 'ssttt', 'ttttt'],
  d_pl: ['..G.gw', '..G.gw', '..Gpgg', '.sGppG', '.ssGGG', 'ssssss', 'tttttt'],
  d_cg: ['...cccc', '.ccCCCC', 'ccC....', 'cC....b', 'cC...bb', 'cC..bbW', 'cCC.bWW', '.ccssss', '..ttttt'],
  /* edifici e ricerche */
  bn: ['..ccc', '.cWWW', 'cWbbb', 'cWbyb', 'cWbbb', '.cnnn', '..ccc', '..k.k'],
  lb: ['..sss', '.sWcc', 'sWccc', 'sWccc', 'sssss', 'ttttt', 'stsst', 'tttst'],
  ph: ['....r', '....s', 's...s', 'ss..s', 'sWsss', '.sWWW', '..sss', '...ss', '..ttt'],
  jg: ['..vvvv', '.vVVVV', 'vV....', 'vV...c', 'vV..cW', 'vV.cWw', 'vV..cW', 'vV...c', 'vV....', '.vVVVV', '..vvvv'],
  thy: ['..vvv', '.vVpp', 'vVp..', 'vp.pp', 'vp.pw', 'vp.pp', 'vVp..', '.vVpp', '..vvv'],
  tio: ['c...c', '.c.c.', '..cWc', '.cWwW', 'ccwww', '.cWwW', '..cWc', '.c.c.', 'c...c'],
  tpl: ['..ggg', '.gGGG', 'gGppp', 'gGpyp', 'gGppp', '.gGGG', '..ggg'],
  tri: ['y.c.c', '.c.c.', 'c.ccc', '.cyyy', 'cccyy', '.cyyy', 'c.ccc', '.c.c.', 'y.c.c'],
  thd: ['....c', '...cc', '..cWc', '.cWwW', 'cWwww', '.cWwW', '..ccc', '...bb', '....b'],
  moon: ['..sss', '.sWWW', 'sWWWt', 'sWWtt', 'sWtss', 'ssssW', '.sstt', '..ttt'],
  /* varie */
  alert: ['....r', '....r', '...rw', '...rw', '....r', '.....', '....r'],
  skull: ['.wwww', 'wwwww', 'wkkww', 'wkkww', '.wwww', '..w.w', '..www'],
  coin: ['..yyy', '.yYYY', 'yYyyy', 'yYyyy', 'yYyyy', '.yyyy', '..yyy'],
  star: ['....y', '....y', '..yyy', 'yyyyy', '..yyy', '...y.', '..y..'],
};
function mirror(rows) { return rows.map(r => r + r.slice(0, -1).split('').reverse().join('')); }
const SPR = {};
for (const k in HALF) SPR[k] = mirror(HALF[k]);
const cache = {};
/* Resa in stile anni 90: ingrandimento x2 con smussatura dei bordi (Scale2x), sfumatura verticale,
   luce da in alto a sinistra sui bordi, contorno scuro e ombra proiettata. */
const OUT = [8, 12, 34];
function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function render90(g) {
  const h = g.length, w = Math.max(...g.map(r => r.length)), W = w * 2, H = h * 2;
  const src = []; for (let j = 0; j < h; j++) { src.push([]); for (let i = 0; i < w; i++) { const ch = g[j][i]; src[j].push(ch && ch !== '.' && PAL[ch] ? ch : null); } }
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h) ? null : src[j][i];
  const big = []; // Scale2x
  for (let j = 0; j < H; j++) big.push(new Array(W).fill(null));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const P = at(i, j), A = at(i, j - 1), B = at(i + 1, j), C = at(i - 1, j), D = at(i, j + 1);
    let e0 = P, e1 = P, e2 = P, e3 = P;
    if (C === A && C !== D && A !== B) e0 = A;
    if (A === B && A !== C && B !== D) e1 = B;
    if (D === C && D !== B && C !== A) e2 = C;
    if (B === D && B !== A && D !== C) e3 = D;
    if (P) { if (!e0) e0 = P; if (!e1) e1 = P; if (!e2) e2 = P; if (!e3) e3 = P; }
    big[2 * j][2 * i] = e0; big[2 * j][2 * i + 1] = e1; big[2 * j + 1][2 * i] = e2; big[2 * j + 1][2 * i + 1] = e3;
  }
  const pad = 2, CW = W + pad * 2 + 2, CH = H + pad * 2 + 2, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const x = cv.getContext('2d'), img = x.createImageData(CW, CH), d = img.data;
  const solid = (i, j) => i >= 0 && j >= 0 && i < W && j < H && !!big[j][i];
  const put = (i, j, r, gg, b, a) => { const k = ((j + pad) * CW + i + pad) * 4; d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = a; };
  let top = H, bot = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (big[j][i]) { top = Math.min(top, j); bot = Math.max(bot, j); }
  const span = Math.max(1, bot - top);
  for (let j = -1; j <= H; j++) for (let i = -1; i <= W + 1; i++) {
    if (solid(i, j)) {
      const c = hex(PAL[big[j][i]]); let f = 1.16 - 0.34 * ((j - top) / span);
      if (!solid(i - 1, j) || !solid(i, j - 1)) f *= 1.22; else if (!solid(i + 1, j) || !solid(i, j + 1)) f *= 0.74;
      put(i, j, Math.min(255, c[0] * f), Math.min(255, c[1] * f), Math.min(255, c[2] * f), 255);
    } else if (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1)) put(i, j, OUT[0], OUT[1], OUT[2], 255);
    else if (solid(i - 1, j - 1) || solid(i - 2, j - 1) || solid(i - 1, j - 2)) put(i, j, 0, 0, 0, 80);
  }
  x.putImageData(img, 0, 0);
  return { w: CW / 2, h: CH / 2, url: cv.toDataURL(), cv };
}
function sheet(name) {
  if (cache[name]) return cache[name];
  const g = SPR[name]; if (!g) return null;
  return cache[name] = render90(g);
}
function css(names) {
  let out = '.sp{display:inline-block;flex:none;background-size:100% 100%;image-rendering:auto;width:calc(var(--w)*var(--z,3)*1px);height:calc(var(--h)*var(--z,3)*1px)}';
  for (const n of names) { const s = sheet(n); out += `.s-${n}{--w:${s.w};--h:${s.h};background-image:url(${s.url})}`; }
  return out;
}
/* pianeti procedurali 32x32 */
const PLAN = {
  terra: ['#0b1d52', '#1e4fbf', '#3f8f3a', '#9be27a'], ocean: ['#0a2a63', '#1666d6', '#3cb0ff', '#e8f6ff'], desert: ['#5b2a10', '#b4531c', '#e49a3a', '#ffe08a'],
  lava: ['#1a0a10', '#5a1020', '#c93a1a', '#ffb02e'], ice: ['#2a4a7a', '#7fb3e6', '#cfeeff', '#ffffff'], gas: ['#3a1670', '#8a3fc7', '#ff6fb5', '#ffd27a'], moon: ['#1f222d', '#555b6e', '#9097ad', '#d6dae8'],
};
function vnoise(seed) {
  const g = []; let s = seed | 0 || 1; const r = () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 1013904223 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; };
  for (let i = 0; i < 17 * 17; i++) g.push(r());
  return (x, y) => { x = ((x % 16) + 16) % 16; const xi = Math.floor(x), yi = Math.max(0, Math.min(15, Math.floor(y))); const fx = x - xi, fy = y - yi; const a = g[yi * 17 + xi], b = g[yi * 17 + xi + 1], c = g[(yi + 1) * 17 + xi], d = g[(yi + 1) * 17 + xi + 1]; return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
}
function vnoise2(seed) {
  const hs = (i, j) => { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(seed | 0, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi); return (hs(xi, yi) * (1 - fx) + hs(xi + 1, yi) * fx) * (1 - fy) + (hs(xi, yi + 1) * (1 - fx) + hs(xi + 1, yi + 1) * fx) * fy; };
  return (x, y) => (n(x * 0.5, y * 0.5) * 0.55 + n(x, y) * 0.3 + n(x * 2, y * 2) * 0.15);
}
const BAYER = [[0, 2], [3, 1]], planCache = {};
function planetURL(kind, v, size) {
  size = size || 32; const k = kind + v + size; if (planCache[k]) return planCache[k];
  const S = 2, N2 = size * S, cv = document.createElement('canvas'); cv.width = cv.height = N2;
  const x = cv.getContext('2d'), img = x.createImageData(N2, N2), dd = img.data, pal = (PLAN[kind] || PLAN.terra).map(hex), N = vnoise2(v * 7919 + 13), R = N2 / 2 - 2;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  for (let j = 0; j < N2; j++) for (let i = 0; i < N2; i++) {
    const dx = i + 0.5 - N2 / 2, dy = j + 0.5 - N2 / 2, d = Math.hypot(dx, dy); if (d > R + 1) continue;
    const k4 = (j * N2 + i) * 4;
    if (d > R) { dd[k4] = 8; dd[k4 + 1] = 12; dd[k4 + 2] = 34; dd[k4 + 3] = 255; continue; }
    const nx = dx / R, ny = dy / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const lon = 8 + nx * 4.2 + (v % 7), lat = 7.5 + ny * 4.2;
    let h = N(lon, lat);
    if (kind === 'gas') h = (Math.sin(ny * 7 + N(lon * 0.5, lat * 0.5) * 3) + 1) / 2;
    const f = kind === 'ocean' ? (h - 0.5) * 3.2 + 0.5 : kind === 'terra' ? (h - 0.5) * 3.2 + 0.45 : kind === 'ice' ? (h - 0.25) / 0.5 : kind === 'lava' ? (h - 0.3) / 0.5 : kind === 'gas' ? h : (h - 0.2) / 0.55;
    const t = Math.max(0, Math.min(1, f)) * 2 + 1, i0 = Math.min(2, Math.floor(t)), col = mix(pal[i0], pal[i0 + 1], Math.min(1, t - i0));
    const light = -nx * 0.55 - ny * 0.55 + nz * 0.62;
    let m = kind === 'lava' ? 0.55 + 0.5 * Math.max(0, light) : 0.32 + 0.82 * Math.max(0, light) + 0.18 * nz;
    let r = col[0] * m, g = col[1] * m, b = col[2] * m;
    if (kind !== 'lava' && kind !== 'moon') { const rim = Math.pow(1 - nz, 3) * 0.9; r += 40 * rim; g += 90 * rim; b += 160 * rim; }
    const spec = Math.pow(Math.max(0, light - 0.35) / 0.65, 6) * (kind === 'ocean' || kind === 'ice' ? 120 : 45); r += spec; g += spec; b += spec;
    if (kind === 'moon') { const cr = N(lon * 2 + 9, lat * 2) > 0.74 ? 0.78 : 1; r *= cr; g *= cr; b *= cr; }
    dd[k4] = Math.min(255, r); dd[k4 + 1] = Math.min(255, g); dd[k4 + 2] = Math.min(255, b); dd[k4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return planCache[k] = cv.toDataURL();
}
const api = { PAL, SPR, sheet, css, planetURL, names: () => Object.keys(SPR) };
if (typeof module !== 'undefined') module.exports = api; else root.Sprites = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
