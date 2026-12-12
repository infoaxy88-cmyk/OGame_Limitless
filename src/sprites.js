/* Sprite pixel-art: griglie a mezza larghezza, specchiate. Ultimo carattere = colonna centrale. */
(function (root) {
'use strict';
const PAL = { w: '#ffffff', W: '#cfe4ff', c: '#3de0ff', C: '#1a9ec4', b: '#3b6cff', n: '#22308f', r: '#ff4a5e', R: '#a01f35', o: '#ff9a2e', y: '#ffe14a', Y: '#c9a21c', g: '#4dff88', G: '#1f9d55', p: '#ff4fd8', P: '#9a2b87', v: '#8a4dff', V: '#4b2c9a', s: '#9aa3b8', t: '#4a5270', k: '#12132e', e: '#8a5a33', E: '#55341c' };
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
function sheet(name) {
  if (cache[name]) return cache[name];
  const g = SPR[name]; if (!g) return null;
  const h = g.length, w = Math.max(...g.map(r => r.length));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < g[j].length; i++) { const ch = g[j][i]; if (ch !== '.' && PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, j, 1, 1); } }
  return cache[name] = { w, h, url: cv.toDataURL(), cv };
}
function css(names) {
  let out = '.sp{display:inline-block;flex:none;background-size:100% 100%;image-rendering:pixelated;width:calc(var(--w)*var(--z,3)*1px);height:calc(var(--h)*var(--z,3)*1px)}';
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
const BAYER = [[0, 2], [3, 1]], planCache = {};
function planetURL(kind, v, size) {
  size = size || 32; const k = kind + v + size; if (planCache[k]) return planCache[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d'), pal = PLAN[kind] || PLAN.terra, N = vnoise(v * 7919 + 13), R = size / 2 - 1;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const dx = i + 0.5 - size / 2, dy = j + 0.5 - size / 2, d = Math.hypot(dx, dy); if (d > R) continue;
    const nx = dx / R, ny = dy / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const lon = Math.atan2(nx, nz) / Math.PI * 8 + 8, lat = (ny + 1) * 7.5;
    let h = N(lon, lat) * 0.6 + N(lon * 2.1 + 3, lat * 2.1) * 0.3 + N(lon * 4.3, lat * 4.3) * 0.1;
    if (kind === 'gas') h = (Math.sin(lat * 1.7 + N(lon, lat) * 3) + 1) / 2;
    let base = kind === 'ocean' ? (h > 0.62 ? 3 : h > 0.5 ? 2 : 1) : kind === 'terra' ? (h > 0.7 ? 3 : h > 0.5 ? 2 : 1) : kind === 'ice' ? (h > 0.6 ? 3 : h > 0.4 ? 2 : 1) : kind === 'lava' ? (h > 0.66 ? 3 : h > 0.45 ? 1 : 0) : kind === 'gas' ? Math.min(3, Math.floor(h * 4)) : (h > 0.65 ? 3 : h > 0.4 ? 2 : 1);
    const light = (-nx * 0.55 - ny * 0.55 + nz * 0.62);
    let shade = light > 0.62 ? 0 : light > 0.3 ? -0.5 : light > 0.05 ? -1 : -2;
    if (kind === 'lava') shade = Math.max(shade, -1) * 0;
    const dith = (BAYER[j & 1][i & 1] / 4 - 0.4) * 0.9;
    let idx = Math.round(base + shade + (light > 0.05 && light < 0.62 ? dith : 0)); idx = Math.max(0, Math.min(3, idx));
    x.fillStyle = (kind === 'lava' && light < 0.05) ? pal[0] : pal[idx]; x.fillRect(i, j, 1, 1);
  }
  x.fillStyle = 'rgba(255,255,255,.0)';
  return planCache[k] = cv.toDataURL();
}
const api = { PAL, SPR, sheet, css, planetURL, names: () => Object.keys(SPR) };
if (typeof module !== 'undefined') module.exports = api; else root.Sprites = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
