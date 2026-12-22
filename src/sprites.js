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
/* ===== Icone vettoriali in stile fantascienza classica (disegnate su canvas, 64x64 logici) ===== */
const INK = '#070b20';
const COL = {
  st: ['#f4f7fd', '#a9b5cf', '#4d5a7c'], bl: ['#a8c8ff', '#3f76e8', '#1a2e88'], cy: ['#c2f6ff', '#3fc8ee', '#14688e'], rd: ['#ffb4ac', '#e6453d', '#7a1520'],
  or: ['#ffdca0', '#f28c24', '#8a4310'], yl: ['#fff6ae', '#f4ca30', '#946b08'], gr: ['#c4ffd0', '#40d06a', '#176a30'], pu: ['#e4c8ff', '#8c58e8', '#41207e'],
  dk: ['#8e98b0', '#47506b', '#1a1f38'], br: ['#ecc590', '#a9753c', '#563414'], wh: ['#ffffff', '#e0e8f6', '#8f9cba'], rk: ['#b9b3a6', '#78725f', '#38342a'],
};
function lgrad(x, x0, y0, x1, y1, st) { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c)); return g; }
function path(x, pts, close) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close !== false) x.closePath(); }
function bbox(pts) { let a = 99, b = 99, c = -99, d = -99; for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } return [a, b, c, d]; }
/* poligono metallico: sfumatura diagonale, riflesso, contorno scuro */
function sh(x, pts, c, o) {
  o = o || {}; const [a, b, cc, d] = bbox(pts); path(x, pts);
  x.fillStyle = lgrad(x, a, b, cc, d, c); x.fill();
  x.save(); x.clip(); x.fillStyle = lgrad(x, a, b, a + (cc - a) * 0.7, b + (d - b) * 0.7, ['rgba(255,255,255,.42)', 'rgba(255,255,255,0)']); x.fillRect(a, b, cc - a, d - b); x.restore();
  if (o.ln !== false) { x.lineWidth = o.lw || 1.6; x.strokeStyle = INK; x.lineJoin = 'round'; path(x, pts); x.stroke(); }
}
const mir = pts => pts.concat(pts.slice().reverse().map(p => [64 - p[0], p[1]]));
function rr(x, x0, y0, w, h, c, o) { sh(x, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], c, o); }
function circ(x, cx, cy, r, c, o) {
  o = o || {}; const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.05); g.addColorStop(0, c[0]); g.addColorStop(0.55, c[1]); g.addColorStop(1, c[2]);
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = g; x.fill(); if (o.ln !== false) { x.lineWidth = o.lw || 1.6; x.strokeStyle = INK; x.stroke(); }
}
function ell(x, cx, cy, rx, ry, c, o) {
  o = o || {}; x.save(); x.translate(cx, cy); x.scale(1, ry / rx); circ(x, 0, 0, rx, c, { ln: false }); x.restore();
  if (o.ln !== false) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.lineWidth = o.lw || 1.6; x.strokeStyle = INK; x.stroke(); }
}
function glow(x, cx, cy, r, col, a) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col.replace('A', a == null ? 0.9 : a)); g.addColorStop(1, col.replace('A', 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
function flame(x, cx, cy, w, len, big) { glow(x, cx, cy + len * 0.4, w * 1.8, 'rgba(255,170,60,A)', 0.8); path(x, [[cx - w, cy], [cx + w, cy], [cx, cy + len]]); x.fillStyle = lgrad(x, 0, cy, 0, cy + len, ['#fff6b0', '#ff9a2a', 'rgba(255,60,20,.2)']); x.fill(); }
function win(x, cx, cy, r, col) { circ(x, cx, cy, r, col || ['#e6fbff', '#46c8f0', '#0f4f78']); x.beginPath(); x.arc(cx - r * 0.3, cy - r * 0.35, r * 0.28, 0, 7); x.fillStyle = 'rgba(255,255,255,.85)'; x.fill(); }
function ln(x, pts, col, w) { path(x, pts, false); x.strokeStyle = col || INK; x.lineWidth = w || 1.2; x.lineCap = 'round'; x.stroke(); }
function dots(x, list, col, r) { x.fillStyle = col; for (const p of list) { x.beginPath(); x.arc(p[0], p[1], r || 1, 0, 7); x.fill(); } }
const panelLines = (x, pts, n) => { for (const p of pts) ln(x, p, 'rgba(10,16,48,.55)', 0.9); };

const DRAW = {
  /* ---- navi ---- */
  n_sp(x) { rr(x, 6, 27, 16, 11, COL.bl); rr(x, 42, 27, 16, 11, COL.bl); ln(x, [[14, 27], [14, 38]], 'rgba(10,16,48,.6)', .9); ln(x, [[50, 27], [50, 38]], 'rgba(10,16,48,.6)', .9); ln(x, [[22, 32], [26, 32]]); ln(x, [[38, 32], [42, 32]]); ln(x, [[32, 20], [32, 8]], INK, 1.6); circ(x, 32, 7, 2.4, COL.yl); circ(x, 32, 33, 10, COL.st); ell(x, 32, 34, 10, 3.2, COL.dk, { lw: 1 }); sh(x, [[23, 20], [41, 20], [37, 26], [27, 26]], COL.cy); win(x, 32, 33, 3.4, ['#ffd0d0', '#ff4545', '#7a0f0f']); flame(x, 32, 43, 3, 9); },
  n_cl(x) { sh(x, mir([[32, 6], [27, 10], [25, 20], [19, 24], [16, 44], [21, 52], [32, 54]]), COL.st); rr(x, 8, 27, 9, 18, COL.dk); rr(x, 47, 27, 9, 18, COL.dk); ln(x, [[12, 30], [12, 42]], COL.or[1], 1.4); ln(x, [[52, 30], [52, 42]], COL.or[1], 1.4); rr(x, 24, 26, 16, 16, COL.bl); ln(x, [[32, 26], [32, 42]], 'rgba(10,16,48,.6)', .9); ln(x, [[24, 34], [40, 34]], 'rgba(10,16,48,.6)', .9); sh(x, [[28, 11], [36, 11], [38, 19], [26, 19]], COL.cy); flame(x, 25, 54, 3, 8); flame(x, 39, 54, 3, 8); },
  n_cp(x) { sh(x, mir([[32, 3], [28, 7], [27, 52], [30, 56], [32, 56]]), COL.st); const cs = [COL.or, COL.bl, COL.gr, COL.rd]; for (let r = 0; r < 4; r++) { rr(x, 10, 12 + r * 10, 15, 8, cs[r]); rr(x, 39, 12 + r * 10, 15, 8, cs[(r + 2) % 4]); ln(x, [[25, 16 + r * 10], [28, 16 + r * 10]]); ln(x, [[36, 16 + r * 10], [39, 16 + r * 10]]); } sh(x, [[29, 9], [35, 9], [35, 15], [29, 15]], COL.cy); flame(x, 28, 57, 2.6, 6); flame(x, 36, 57, 2.6, 6); },
  n_fl(x) { sh(x, [[36, 28], [60, 46], [60, 53], [36, 46]], COL.st); sh(x, [[28, 28], [4, 46], [4, 53], [28, 46]], COL.st); rr(x, 3, 44, 4, 11, COL.rd); rr(x, 57, 44, 4, 11, COL.rd); sh(x, mir([[32, 3], [37, 16], [38, 44], [34, 52], [32, 52]]), COL.bl); win(x, 32, 22, 4.2); ln(x, [[32, 30], [32, 46]], 'rgba(255,255,255,.6)', 1.4); flame(x, 32, 52, 3.4, 9); },
  n_fp(x) { sh(x, mir([[32, 4], [37, 12], [40, 30], [58, 38], [58, 50], [42, 48], [38, 54], [32, 54]]), COL.cy); rr(x, 3, 34, 4, 20, COL.dk); rr(x, 57, 34, 4, 20, COL.dk); ln(x, [[5, 20], [5, 34]], '#ff6a6a', 2); ln(x, [[59, 20], [59, 34]], '#ff6a6a', 2); sh(x, mir([[32, 10], [35, 18], [35, 26], [32, 26]]), COL.st); win(x, 32, 22, 3.4); ln(x, [[16, 42], [30, 42]], 'rgba(10,16,48,.5)', .9); ln(x, [[34, 42], [48, 42]], 'rgba(10,16,48,.5)', .9); flame(x, 28, 54, 3, 8); flame(x, 36, 54, 3, 8); flame(x, 5, 54, 2, 6); flame(x, 59, 54, 2, 6); },
  n_cr(x) { sh(x, [[27, 28], [37, 28], [36, 40], [28, 40]], COL.dk); sh(x, mir([[32, 38], [38, 42], [39, 52], [32, 56]]), COL.st); rr(x, 9, 30, 8, 24, COL.bl); rr(x, 47, 30, 8, 24, COL.bl); ell(x, 13, 30, 4, 2.4, COL.cy); ell(x, 51, 30, 4, 2.4, COL.cy); ln(x, [[17, 40], [27, 36]], INK, 1.6); ln(x, [[47, 40], [37, 36]], INK, 1.6); ell(x, 32, 19, 20, 11, COL.st); ell(x, 32, 19, 12, 6, COL.wh, { lw: 1 }); circ(x, 32, 18, 3.6, COL.cy); dots(x, [[18, 20], [22, 24], [42, 24], [46, 20], [26, 26], [38, 26]], '#ffe27a', .9); flame(x, 13, 54, 2.2, 6); flame(x, 51, 54, 2.2, 6); },
  n_bs(x) { sh(x, [[32, 3], [60, 56], [4, 56]], COL.st); sh(x, [[32, 14], [51, 52], [13, 52]], COL.dk, { ln: false }); ln(x, [[32, 10], [32, 52]], 'rgba(10,16,48,.7)', 1); ln(x, [[22, 38], [42, 38]], 'rgba(10,16,48,.5)', 1); ln(x, [[26, 26], [38, 26]], 'rgba(10,16,48,.5)', 1); sh(x, [[24, 42], [40, 42], [40, 52], [24, 52]], COL.st); sh(x, [[28, 36], [36, 36], [36, 42], [28, 42]], COL.cy); circ(x, 25, 45, 2, COL.dk, { lw: 1 }); circ(x, 39, 45, 2, COL.dk, { lw: 1 }); dots(x, [[22, 48], [42, 48], [32, 24]], '#ffe27a', 1); glow(x, 18, 57, 6, 'rgba(90,170,255,A)'); glow(x, 32, 57, 7, 'rgba(90,170,255,A)'); glow(x, 46, 57, 6, 'rgba(90,170,255,A)'); },
  n_bc(x) { sh(x, mir([[32, 4], [39, 13], [42, 33], [58, 43], [58, 54], [42, 49], [37, 57], [32, 57]]), COL.dk); sh(x, mir([[32, 9], [36, 16], [37, 36], [32, 52]]), COL.rd); circ(x, 32, 24, 4, COL.st); ln(x, [[32, 24], [32, 14]], INK, 2); circ(x, 32, 38, 4, COL.st); ln(x, [[32, 38], [32, 30]], INK, 2); circ(x, 49, 46, 3, COL.st, { lw: 1.2 }); circ(x, 15, 46, 3, COL.st, { lw: 1.2 }); ln(x, [[49, 46], [49, 38]], INK, 1.6); ln(x, [[15, 46], [15, 38]], INK, 1.6); win(x, 32, 47, 2.6, COL.or); flame(x, 28, 57, 2.6, 6); flame(x, 36, 57, 2.6, 6); },
  n_bm(x) { sh(x, mir([[32, 6], [60, 42], [58, 52], [46, 46], [40, 54], [32, 46]]), COL.dk); sh(x, mir([[32, 12], [43, 34], [32, 40]]), COL.st); win(x, 32, 24, 3.6); for (const dx of [-12, -6, 6, 12]) { circ(x, 32 + dx, 44, 2.2, COL.or, { lw: 1 }); } ln(x, [[16, 40], [24, 34]], 'rgba(255,255,255,.35)', 1.2); ln(x, [[48, 40], [40, 34]], 'rgba(255,255,255,.35)', 1.2); flame(x, 36, 52, 2, 6); flame(x, 28, 52, 2, 6); },
  n_ds(x) { sh(x, mir([[28, 3], [24, 14], [20, 22], [18, 50], [22, 58], [32, 58]]), COL.st); sh(x, mir([[32, 8], [29, 22], [28, 50], [32, 54]]), COL.dk); for (const y of [16, 30, 44]) { circ(x, 32, y, 5, COL.st); circ(x, 32, y, 2.2, COL.rd, { lw: 1 }); } rr(x, 11, 22, 7, 24, COL.rd); rr(x, 46, 22, 7, 24, COL.rd); ln(x, [[14, 24], [14, 44]], 'rgba(255,255,255,.4)', 1); ln(x, [[50, 24], [50, 44]], 'rgba(255,255,255,.4)', 1); dots(x, [[22, 28], [42, 28], [22, 38], [42, 38]], '#ffe27a', 1); flame(x, 26, 58, 2.6, 5); flame(x, 38, 58, 2.6, 5); },
  n_dst(x) { circ(x, 32, 32, 26, COL.st); x.save(); x.beginPath(); x.arc(32, 32, 26, 0, 7); x.clip(); ln(x, [[4, 34], [60, 34]], INK, 3); ln(x, [[4, 36], [60, 36]], 'rgba(255,255,255,.3)', 1); for (let i = 0; i < 6; i++) ln(x, [[8 + i * 10, 33], [8 + i * 10, 37]], INK, 1.2); ln(x, [[10, 24], [54, 24]], 'rgba(10,16,48,.35)', 1); ln(x, [[10, 46], [54, 46]], 'rgba(10,16,48,.35)', 1); x.restore(); circ(x, 43, 21, 8, COL.dk); circ(x, 43, 21, 5, COL.st, { lw: 1 }); circ(x, 43, 21, 2, ['#fff', '#7dff9a', '#1f9d4c'], { lw: 1 }); dots(x, [[18, 18], [22, 44], [36, 50], [14, 30]], 'rgba(10,16,48,.5)', 1.3); },
  n_rc(x) { sh(x, [[18, 18], [8, 12], [6, 28], [14, 38], [20, 34]], COL.yl); sh(x, [[46, 18], [56, 12], [58, 28], [50, 38], [44, 34]], COL.yl); ln(x, [[10, 16], [9, 26]], INK, 1); ln(x, [[54, 16], [55, 26]], INK, 1); sh(x, mir([[32, 10], [40, 14], [44, 32], [40, 52], [32, 56]]), COL.gr); rr(x, 24, 6, 16, 8, COL.or); for (let i = 0; i < 4; i++) sh(x, [[24 + i * 4, 6], [26 + i * 4, 6], [28 + i * 4, 14], [26 + i * 4, 14]], COL.dk, { ln: false }); win(x, 32, 28, 5, COL.cy); ln(x, [[26, 40], [38, 40]], 'rgba(10,16,48,.5)', 1); flame(x, 27, 56, 2.6, 6); flame(x, 37, 56, 2.6, 6); },
  n_col(x) { sh(x, mir([[32, 12], [40, 16], [44, 36], [40, 54], [32, 58]]), COL.st); x.save(); path(x, [[32, 6], [32, 6]]); x.restore(); x.beginPath(); x.ellipse(32, 18, 14, 11, 0, Math.PI, 0); x.closePath(); x.fillStyle = lgrad(x, 18, 8, 46, 20, ['rgba(190,250,255,.95)', 'rgba(60,200,240,.7)']); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); ln(x, [[32, 22], [32, 14]], '#2f8a3d', 2); circ(x, 32, 12, 4.4, COL.gr, { lw: 1 }); circ(x, 27, 15, 3, COL.gr, { lw: 1 }); circ(x, 37, 15, 3, COL.gr, { lw: 1 }); ell(x, 32, 34, 22, 5, COL.dk); ell(x, 32, 34, 22, 5, COL.dk); dots(x, [[16, 34], [24, 36], [40, 36], [48, 34]], '#ffe27a', 1.2); rr(x, 27, 40, 10, 8, COL.bl); flame(x, 28, 57, 2.4, 5); flame(x, 36, 57, 2.4, 5); },
  n_ss(x) { rr(x, 3, 22, 21, 20, COL.bl); rr(x, 40, 22, 21, 20, COL.bl); for (let i = 1; i < 4; i++) { ln(x, [[3 + i * 5.25, 22], [3 + i * 5.25, 42]], 'rgba(160,210,255,.7)', .8); ln(x, [[40 + i * 5.25, 22], [40 + i * 5.25, 42]], 'rgba(160,210,255,.7)', .8); } ln(x, [[3, 32], [24, 32]], 'rgba(160,210,255,.7)', .8); ln(x, [[40, 32], [61, 32]], 'rgba(160,210,255,.7)', .8); ln(x, [[24, 32], [40, 32]], INK, 2); circ(x, 32, 32, 8, COL.st); ell(x, 32, 33, 8, 2.6, COL.dk, { lw: 1 }); circ(x, 32, 31, 3, COL.yl, { lw: 1 }); ln(x, [[32, 24], [32, 14]], INK, 1.6); sh(x, [[27, 14], [37, 14], [34, 18], [30, 18]], COL.cy, { lw: 1.2 }); },
  p_ship(x) { sh(x, mir([[32, 4], [38, 18], [46, 24], [60, 20], [52, 38], [42, 36], [38, 56], [32, 50]]), COL.rd); sh(x, mir([[32, 10], [36, 22], [34, 44], [32, 44]]), COL.dk); circ(x, 32, 28, 6, COL.wh, { lw: 1.2 }); dots(x, [[30, 27], [34, 27]], INK, 1.5); ln(x, [[30, 31], [34, 31]], INK, 1); ln(x, [[8, 20], [14, 32]], INK, 1.4); ln(x, [[56, 20], [50, 32]], INK, 1.4); glow(x, 32, 52, 7, 'rgba(255,80,40,A)'); },
  p_big(x) { sh(x, mir([[32, 3], [40, 14], [44, 26], [62, 14], [58, 40], [46, 42], [42, 58], [32, 52]]), COL.rd); sh(x, mir([[32, 9], [38, 22], [36, 46], [32, 46]]), COL.dk); circ(x, 32, 28, 7.5, COL.wh, { lw: 1.4 }); dots(x, [[29, 27], [35, 27]], INK, 1.9); ln(x, [[29, 33], [35, 33]], INK, 1.2); ln(x, [[31, 31], [31, 34]], INK, .9); ln(x, [[33, 31], [33, 34]], INK, .9); for (const p of [[8, 18], [4, 30], [10, 38]]) sh(x, [[p[0], p[1]], [p[0] + 6, p[1] + 2], [p[0] + 1, p[1] + 6]], COL.st, { lw: 1 }); for (const p of [[56, 18], [60, 30], [54, 38]]) sh(x, [[p[0], p[1]], [p[0] - 6, p[1] + 2], [p[0] - 1, p[1] + 6]], COL.st, { lw: 1 }); glow(x, 26, 56, 6, 'rgba(255,80,40,A)'); glow(x, 38, 56, 6, 'rgba(255,80,40,A)'); },
  p_base(x) { sh(x, [[6, 44], [10, 26], [22, 16], [40, 14], [54, 24], [58, 42], [46, 54], [18, 54]], COL.rk); dots(x, [[16, 30], [46, 24], [50, 44], [24, 46]], 'rgba(10,10,10,.35)', 3); rr(x, 24, 22, 16, 16, COL.dk); sh(x, [[22, 22], [32, 14], [42, 22]], COL.rd); circ(x, 32, 30, 4.6, COL.wh, { lw: 1.2 }); dots(x, [[30.4, 29.4], [33.6, 29.4]], INK, 1.2); ln(x, [[32, 14], [32, 4]], INK, 1.6); sh(x, [[32, 4], [44, 7], [32, 10]], COL.rd, { lw: 1.2 }); dots(x, [[14, 40], [50, 36], [22, 50]], '#ff4b3a', 1.6); glow(x, 14, 40, 5, 'rgba(255,60,40,A)', .7); glow(x, 50, 36, 5, 'rgba(255,60,40,A)', .7); },
  /* ---- difese ---- */
  d_rl(x) { sh(x, [[6, 50], [58, 50], [52, 58], [12, 58]], COL.dk); rr(x, 14, 44, 36, 8, COL.st); for (const dx of [-12, 0, 12]) { x.save(); x.translate(32 + dx, 44); x.rotate(dx * 0.012); sh(x, [[-3, 0], [3, 0], [3, -22], [0, -28], [-3, -22]], COL.wh, { lw: 1.4 }); sh(x, [[-3, -22], [0, -28], [3, -22]], COL.rd, { lw: 1.2 }); rr(x, -3, -12, 6, 3, COL.rd, { lw: 1 }); x.restore(); } ln(x, [[16, 48], [48, 48]], 'rgba(10,16,48,.5)', 1); },
  d_ll(x) { sh(x, [[10, 54], [54, 54], [48, 60], [16, 60]], COL.dk); sh(x, [[18, 54], [46, 54], [42, 42], [22, 42]], COL.st); x.beginPath(); x.ellipse(32, 42, 14, 11, 0, Math.PI, 0); x.closePath(); x.fillStyle = lgrad(x, 18, 30, 46, 42, COL.st); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); rr(x, 30, 8, 4, 26, COL.dk, { lw: 1.4 }); circ(x, 32, 7, 3, ['#ffffff', '#7defff', '#1b8ab0'], { lw: 1.2 }); glow(x, 32, 7, 10, 'rgba(100,230,255,A)', .8); circ(x, 32, 40, 4, COL.cy, { lw: 1.2 }); },
  d_hl(x) { sh(x, [[6, 54], [58, 54], [52, 60], [12, 60]], COL.dk); sh(x, [[14, 54], [50, 54], [46, 40], [18, 40]], COL.st); x.beginPath(); x.ellipse(32, 40, 17, 12, 0, Math.PI, 0); x.closePath(); x.fillStyle = lgrad(x, 15, 28, 49, 40, COL.st); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); rr(x, 24, 6, 4.5, 28, COL.dk, { lw: 1.4 }); rr(x, 35.5, 6, 4.5, 28, COL.dk, { lw: 1.4 }); circ(x, 26.2, 5, 3, ['#ffffff', '#ff9d9d', '#c02b2b'], { lw: 1.2 }); circ(x, 37.8, 5, 3, ['#ffffff', '#ff9d9d', '#c02b2b'], { lw: 1.2 }); glow(x, 26, 5, 9, 'rgba(255,90,90,A)', .8); glow(x, 38, 5, 9, 'rgba(255,90,90,A)', .8); circ(x, 32, 40, 4.5, COL.rd, { lw: 1.2 }); },
  d_gc(x) { sh(x, [[4, 54], [60, 54], [54, 60], [10, 60]], COL.dk); sh(x, [[10, 54], [54, 54], [50, 46], [14, 46]], COL.st); x.save(); x.translate(32, 46); x.rotate(-0.55); rr(x, -4, -38, 8, 38, COL.dk, { lw: 1.4 }); for (let i = 0; i < 4; i++) rr(x, -6, -34 + i * 8, 12, 4, COL.pu, { lw: 1.2 }); circ(x, 0, -40, 2.8, ['#fff', '#d6b8ff', '#6a35c8'], { lw: 1 }); glow(x, 0, -40, 8, 'rgba(190,130,255,A)', .8); x.restore(); circ(x, 32, 46, 6, COL.st); circ(x, 32, 46, 2.6, COL.pu, { lw: 1 }); },
  d_ic(x) { sh(x, [[8, 54], [56, 54], [50, 60], [14, 60]], COL.dk); sh(x, [[24, 54], [40, 54], [37, 36], [27, 36]], COL.st); rr(x, 28, 28, 8, 12, COL.dk, { lw: 1.4 }); x.beginPath(); x.ellipse(32, 20, 17, 8, 0, 0, 7); x.fillStyle = lgrad(x, 15, 12, 49, 28, COL.cy); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.ellipse(32, 20, 9, 4, 0, 0, 7); x.fillStyle = COL.bl[2]; x.fill(); glow(x, 32, 18, 16, 'rgba(90,170,255,A)', .9); circ(x, 32, 18, 3.4, ['#fff', '#9fe8ff', '#2a8fd0'], { lw: 1 }); ln(x, [[26, 14], [30, 8], [27, 4]], '#9fe8ff', 1.4); ln(x, [[38, 14], [34, 8], [37, 4]], '#9fe8ff', 1.4); },
  d_pl(x) { sh(x, [[6, 54], [58, 54], [52, 60], [12, 60]], COL.dk); sh(x, [[16, 54], [48, 54], [44, 42], [20, 42]], COL.st); rr(x, 27, 26, 10, 18, COL.dk, { lw: 1.4 }); x.beginPath(); x.arc(32, 26, 6, 0, 7); x.fillStyle = COL.dk[1]; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.6; x.stroke(); glow(x, 32, 14, 20, 'rgba(80,255,130,A)', .9); circ(x, 32, 14, 9, ['#f2fff2', '#58e878', '#0f7a33'], { lw: 1.4 }); x.beginPath(); x.arc(29, 11, 2.6, 0, 7); x.fillStyle = 'rgba(255,255,255,.9)'; x.fill(); ln(x, [[22, 20], [26, 24]], '#7dffa0', 1.2); ln(x, [[42, 20], [38, 24]], '#7dffa0', 1.2); },
  d_cu(x) { sh(x, [[10, 56], [54, 56], [48, 62], [16, 62]], COL.dk); sh(x, [[24, 56], [40, 56], [38, 46], [26, 46]], COL.st); circ(x, 32, 44, 4, COL.cy, { lw: 1.2 }); x.beginPath(); x.arc(32, 46, 26, Math.PI, 0); x.closePath(); x.fillStyle = lgrad(x, 10, 20, 54, 46, ['rgba(210,250,255,.55)', 'rgba(70,200,255,.32)', 'rgba(40,120,220,.28)']); x.fill(); x.lineWidth = 2; x.strokeStyle = '#8fe8ff'; x.stroke(); x.beginPath(); x.arc(32, 46, 20, Math.PI * 1.15, Math.PI * 1.55); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 2; x.stroke(); },
  d_cg(x) { sh(x, [[4, 56], [60, 56], [54, 62], [10, 62]], COL.dk); sh(x, [[22, 56], [42, 56], [39, 46], [25, 46]], COL.st); for (const dx of [-14, 14]) { circ(x, 32 + dx, 50, 3.4, COL.cy, { lw: 1.2 }); } for (const [r, a] of [[29, .3], [21, .35]]) { x.beginPath(); x.arc(32, 48, r, Math.PI, 0); x.closePath(); x.fillStyle = lgrad(x, 3, 20, 61, 48, ['rgba(210,250,255,' + (a + .25) + ')', 'rgba(70,200,255,' + a + ')', 'rgba(40,120,220,' + a + ')']); x.fill(); x.lineWidth = 2; x.strokeStyle = r > 25 ? '#8fe8ff' : '#c0f4ff'; x.stroke(); } x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1; for (let a = 1; a < 6; a++) { const t = Math.PI + a * Math.PI / 6; ln(x, [[32 + Math.cos(t) * 21, 48 + Math.sin(t) * 21], [32 + Math.cos(t) * 29, 48 + Math.sin(t) * 29]], 'rgba(255,255,255,.4)', 1); } x.beginPath(); x.arc(32, 48, 24, Math.PI * 1.1, Math.PI * 1.45); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; x.stroke(); },
};

Object.assign(DRAW, {
  /* ---- edifici ---- */
  bm(x) { sh(x, [[2, 58], [8, 40], [22, 34], [36, 38], [50, 32], [62, 44], [62, 58]], COL.rk); rr(x, 30, 12, 4, 30, COL.dk, { lw: 1.2 }); sh(x, [[18, 44], [32, 8], [46, 44]], COL.or, { lw: 1.6 }); ln(x, [[22, 36], [42, 36]], INK, 1.2); ln(x, [[26, 26], [38, 26]], INK, 1.2); ln(x, [[22, 44], [38, 22]], INK, 1); ln(x, [[42, 44], [26, 22]], INK, 1); circ(x, 32, 8, 4, COL.st); sh(x, [[8, 50], [24, 50], [22, 56], [10, 56]], COL.dk); circ(x, 12, 57, 2.6, COL.st, { lw: 1 }); circ(x, 22, 57, 2.6, COL.st, { lw: 1 }); dots(x, [[12, 48], [16, 47], [20, 48]], '#d0d8e8', 2); sh(x, [[42, 54], [60, 54], [58, 44], [44, 44]], COL.st); dots(x, [[48, 50], [54, 50]], '#8ea0c0', 1.6); },
  bc(x) { sh(x, [[2, 58], [62, 58], [62, 50], [2, 50]], COL.rk); sh(x, [[8, 52], [18, 14], [28, 52]], COL.cy); sh(x, [[24, 54], [34, 4], [44, 54]], COL.bl); sh(x, [[38, 54], [48, 20], [58, 54]], COL.cy); sh(x, [[16, 54], [22, 30], [26, 54]], COL.pu); ln(x, [[34, 4], [34, 54]], 'rgba(255,255,255,.5)', 1.2); ln(x, [[18, 14], [18, 52]], 'rgba(255,255,255,.4)', 1); ln(x, [[48, 20], [48, 54]], 'rgba(255,255,255,.4)', 1); dots(x, [[34, 8], [18, 17]], '#fff', 1.3); },
  bd(x) { rr(x, 22, 42, 20, 14, COL.dk); circ(x, 32, 26, 20, COL.gr); x.beginPath(); x.ellipse(32, 26, 20, 5, 0, 0, 7); x.strokeStyle = 'rgba(10,16,48,.55)'; x.lineWidth = 1.2; x.stroke(); path(x, [[32, 12], [38, 22], [32, 30], [26, 22]]); x.fillStyle = 'rgba(210,255,225,.85)'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); ln(x, [[12, 50], [22, 50]], INK, 3); ln(x, [[42, 50], [54, 50]], INK, 3); ln(x, [[12, 50], [12, 56]], INK, 3); ln(x, [[54, 50], [54, 56]], INK, 3); circ(x, 12, 56, 2.4, COL.st, { lw: 1 }); circ(x, 54, 56, 2.4, COL.st, { lw: 1 }); dots(x, [[28, 49], [36, 49]], '#ffe27a', 1.2); },
  bs(x) { circ(x, 50, 12, 8, COL.yl); glow(x, 50, 12, 13, 'rgba(255,220,90,A)', .6); sh(x, [[4, 44], [18, 20], [58, 20], [46, 44]], COL.bl); for (let i = 1; i < 5; i++) ln(x, [[4 + i * 10.5 - i * 1.2, 44 - 0], [18 + i * 10 - i * .5, 20]], 'rgba(170,215,255,.65)', .9); for (let j = 1; j < 3; j++) ln(x, [[4 + j * 4.6, 44 - j * 8], [46 + j * 4.2 + 0, 44 - j * 8]], 'rgba(170,215,255,.65)', .9); ln(x, [[28, 44], [28, 54]], INK, 3); ln(x, [[22, 56], [34, 56]], INK, 3); },
  bf(x) { x.beginPath(); x.ellipse(32, 32, 26, 26, 0, 0, 7); x.fillStyle = COL.dk[2]; x.fill(); glow(x, 32, 32, 28, 'rgba(255,150,60,A)', .65); ell(x, 32, 32, 25, 25, COL.st); circ(x, 32, 32, 16, COL.dk); circ(x, 32, 32, 13, ['#ffffff', '#ffc24a', '#e5521a'], { lw: 1.2 }); glow(x, 32, 32, 14, 'rgba(255,230,140,A)', .9); for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; ln(x, [[32 + Math.cos(t) * 17, 32 + Math.sin(t) * 17], [32 + Math.cos(t) * 24, 32 + Math.sin(t) * 24]], INK, 2.4); } },
  br(x) { rr(x, 6, 54, 52, 6, COL.dk); sh(x, [[14, 54], [18, 38], [30, 38], [34, 54]], COL.st); circ(x, 24, 20, 12, COL.st); rr(x, 14, 14, 20, 12, COL.dk, { lw: 1.4 }); dots(x, [[20, 20], [28, 20]], '#6fe6ff', 2.4); glow(x, 20, 20, 6, 'rgba(100,230,255,A)', .7); glow(x, 28, 20, 6, 'rgba(100,230,255,A)', .7); ln(x, [[24, 8], [24, 2]], INK, 1.6); circ(x, 24, 3, 2, COL.rd, { lw: 1 }); ln(x, [[34, 42], [46, 32], [54, 40]], INK, 6); ln(x, [[34, 42], [46, 32], [54, 40]], COL.or[1], 3.6); circ(x, 46, 32, 4, COL.or); sh(x, [[54, 40], [60, 36], [62, 44], [56, 46]], COL.st, { lw: 1.2 }); },
  by(x) { rr(x, 2, 56, 60, 6, COL.dk); rr(x, 6, 8, 6, 48, COL.st); rr(x, 52, 8, 6, 48, COL.st); rr(x, 6, 6, 52, 6, COL.dk); for (let y = 16; y < 54; y += 8) { ln(x, [[12, y], [6, y + 8]], INK, 1); ln(x, [[52, y], [58, y + 8]], INK, 1); } sh(x, mir([[32, 20], [37, 30], [38, 46], [34, 52], [32, 52]]), COL.bl); sh(x, [[38, 38], [50, 48], [50, 52], [38, 48]], COL.st); sh(x, [[26, 38], [14, 48], [14, 52], [26, 48]], COL.st); win(x, 32, 32, 3); flame(x, 32, 52, 2.6, 5); ln(x, [[12, 20], [52, 20]], '#ffcf4a', 2); dots(x, [[20, 20], [32, 20], [44, 20]], '#ff6a3a', 1.6); },
  bl(x) { sh(x, [[6, 58], [58, 58], [54, 42], [10, 42]], COL.st); x.beginPath(); x.ellipse(32, 42, 22, 20, 0, Math.PI, 0); x.closePath(); x.fillStyle = lgrad(x, 10, 22, 54, 42, ['rgba(215,250,255,.95)', 'rgba(70,195,240,.75)', 'rgba(30,110,190,.7)']); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); ln(x, [[32, 22], [32, 42]], 'rgba(255,255,255,.55)', 1); x.beginPath(); x.moveTo(26, 40); x.lineTo(28, 30); x.lineTo(36, 30); x.lineTo(38, 40); x.closePath(); x.fillStyle = COL.gr[1]; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.2; x.stroke(); rr(x, 28, 24, 8, 6, COL.st, { lw: 1.2 }); ln(x, [[46, 20], [54, 6]], INK, 1.6); circ(x, 55, 5, 2.2, COL.rd, { lw: 1 }); rr(x, 24, 48, 16, 8, COL.dk); dots(x, [[28, 52], [32, 52], [36, 52]], '#7dff9a', 1.3); },
  sm(x) { rr(x, 6, 56, 52, 6, COL.dk); for (const [cx, w] of [[18, 20], [46, 20]]) { rr(x, cx - w / 2, 22, w, 34, COL.st); x.beginPath(); x.ellipse(cx, 22, w / 2, 5, 0, 0, 7); x.fillStyle = lgrad(x, cx - 10, 17, cx + 10, 27, COL.wh); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); ln(x, [[cx - w / 2, 36], [cx + w / 2, 36]], 'rgba(10,16,48,.5)', 1); ln(x, [[cx - w / 2, 46], [cx + w / 2, 46]], 'rgba(10,16,48,.5)', 1); } rr(x, 14, 38, 8, 6, COL.or, { lw: 1 }); rr(x, 42, 28, 8, 6, COL.or, { lw: 1 }); for (const cx of [18, 46]) dots(x, [[cx, 14]], '#c9d4e8', 4); dots(x, [[20, 12], [44, 12], [16, 15], [48, 15]], '#9fb0cc', 3); },
  sc(x) { rr(x, 6, 56, 52, 6, COL.dk); for (const cx of [18, 46]) { rr(x, cx - 10, 24, 20, 32, COL.cy); x.beginPath(); x.ellipse(cx, 24, 10, 5, 0, 0, 7); x.fillStyle = lgrad(x, cx - 10, 19, cx + 10, 29, COL.wh); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); ln(x, [[cx - 10, 38], [cx + 10, 38]], 'rgba(10,16,48,.5)', 1); } sh(x, [[14, 22], [18, 6], [22, 22]], COL.bl, { lw: 1.2 }); sh(x, [[42, 22], [46, 8], [50, 22]], COL.bl, { lw: 1.2 }); sh(x, [[30, 56], [32, 42], [34, 56]], COL.pu, { lw: 1 }); },
  sd(x) { rr(x, 6, 58, 52, 4, COL.dk); circ(x, 20, 38, 15, COL.gr); circ(x, 46, 42, 12, COL.gr); x.beginPath(); x.ellipse(20, 38, 15, 4, 0, 0, 7); x.strokeStyle = 'rgba(10,16,48,.5)'; x.lineWidth = 1; x.stroke(); x.beginPath(); x.ellipse(46, 42, 12, 3.4, 0, 0, 7); x.stroke(); ln(x, [[20, 23], [20, 14], [34, 14]], INK, 3); ln(x, [[20, 23], [20, 14], [34, 14]], COL.st[1], 1.6); ln(x, [[34, 14], [34, 30]], INK, 3); ln(x, [[34, 14], [34, 30]], COL.st[1], 1.6); path(x, [[46, 20], [50, 27], [46, 31], [42, 27]]); x.fillStyle = 'rgba(210,255,225,.9)'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); rr(x, 14, 50, 12, 8, COL.dk, { lw: 1.2 }); },
  bt(x) { glow(x, 32, 34, 30, 'rgba(90,255,160,A)', .35); circ(x, 32, 34, 18, ['#9ad8ff', '#2f7fc8', '#0c2a55'], { lw: 1.4 }); x.save(); x.beginPath(); x.arc(32, 34, 17, 0, 7); x.clip(); ell(x, 26, 30, 9, 6, ['#9cf08a', '#3fae4a', '#1c6a2c'], { lw: 0 }); ell(x, 40, 40, 8, 5, ['#9cf08a', '#3fae4a', '#1c6a2c'], { lw: 0 }); x.restore(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1; for (const r of [22, 26]) { x.beginPath(); x.ellipse(32, 34, r, r * .32, -.5, 0, 7); x.stroke(); } for (const [a, b] of [[10, 12], [54, 14], [8, 52], [56, 54]]) { ln(x, [[a, b], [a < 32 ? a + 9 : a - 9, b < 32 ? b + 9 : b - 9]], '#ffd24a', 1.6); } dots(x, [[10, 12], [54, 14], [8, 52], [56, 54]], '#fff2a0', 2); },
  bn(x) { for (let i = 0; i < 12; i++) { const a = i * 0.9, r = 6 + (i % 4) * 5, cx = 32 + Math.cos(a) * r * 1.6, cy = 32 + Math.sin(a) * r * 1.6; if (cx < 6 || cx > 58 || cy < 6 || cy > 58) continue; glow(x, cx, cy, 9, 'rgba(90,255,200,A)', .35); } const hex = (cx, cy, r, c) => { path(x, [0, 1, 2, 3, 4, 5].map(k => [cx + Math.cos(k * Math.PI / 3 + Math.PI / 6) * r, cy + Math.sin(k * Math.PI / 3 + Math.PI / 6) * r])); x.fillStyle = lgrad(x, cx - r, cy - r, cx + r, cy + r, c); x.fill(); x.lineWidth = 1.4; x.strokeStyle = INK; x.stroke(); }; hex(32, 32, 13, COL.gr); hex(32, 32, 7, ['#ffffff', '#9affd0', '#1fa070']); hex(15, 22, 7, COL.cy); hex(49, 22, 7, COL.cy); hex(15, 44, 7, COL.cy); hex(49, 44, 7, COL.cy); hex(32, 10, 5, COL.bl); hex(32, 54, 5, COL.bl); dots(x, [[8, 10], [56, 12], [6, 32], [58, 34], [10, 56], [54, 56]], '#7dffd0', 1.6); },
  lb(x) { x.beginPath(); x.ellipse(32, 64, 44, 18, 0, 0, 7); x.fillStyle = lgrad(x, 0, 46, 64, 64, COL.rk); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); dots(x, [[10, 56], [54, 54]], 'rgba(10,10,10,.35)', 3.4); rr(x, 14, 34, 36, 18, COL.st); x.beginPath(); x.ellipse(32, 34, 16, 14, 0, Math.PI, 0); x.closePath(); x.fillStyle = lgrad(x, 16, 20, 48, 34, ['rgba(215,250,255,.95)', 'rgba(70,195,240,.75)', 'rgba(30,110,190,.7)']); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); rr(x, 28, 40, 8, 12, COL.dk, { lw: 1.2 }); dots(x, [[20, 42], [44, 42]], '#ffe27a', 2); ln(x, [[54, 46], [54, 30]], INK, 1.6); sh(x, [[54, 30], [62, 28], [58, 36]], COL.rd, { lw: 1 }); ln(x, [[10, 46], [10, 36]], INK, 1.4); circ(x, 10, 35, 2.4, COL.yl, { lw: 1 }); },
  ph(x) { rr(x, 6, 56, 52, 6, COL.dk); sh(x, [[26, 56], [38, 56], [35, 36], [29, 36]], COL.st); x.save(); x.translate(32, 30); x.rotate(-0.5); x.beginPath(); x.ellipse(0, 0, 24, 9, 0, 0, 7); x.fillStyle = lgrad(x, -24, -9, 24, 9, COL.st); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.ellipse(0, 0, 15, 5, 0, 0, 7); x.fillStyle = COL.dk[1]; x.fill(); ln(x, [[0, 0], [0, -22]], INK, 2); circ(x, 0, -23, 2.6, COL.rd, { lw: 1 }); x.restore(); for (const r of [8, 13, 18]) { x.beginPath(); x.arc(50, 10, r, Math.PI * 0.5, Math.PI * 1.0); x.strokeStyle = 'rgba(110,235,255,' + (0.95 - r * 0.03) + ')'; x.lineWidth = 2; x.stroke(); } },
  jg(x) { glow(x, 32, 32, 30, 'rgba(150,110,255,A)', .5); x.beginPath(); x.arc(32, 32, 26, 0, 7); x.arc(32, 32, 17, 0, 7, true); x.fillStyle = lgrad(x, 6, 6, 58, 58, COL.st); x.fill('evenodd'); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(32, 32, 17, 0, 7); x.stroke(); for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4 + 0.4; circ(x, 32 + Math.cos(t) * 21.5, 32 + Math.sin(t) * 21.5, 2.4, a % 2 ? COL.pu : COL.cy, { lw: 1 }); } const g = x.createRadialGradient(32, 32, 0, 32, 32, 16); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#b99cff'); g.addColorStop(0.8, '#5a2cc8'); g.addColorStop(1, '#2a1070'); x.beginPath(); x.arc(32, 32, 16, 0, 7); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.4; for (const r of [5, 9, 13]) { x.beginPath(); x.arc(32, 32, r, r, r + 3.2); x.stroke(); } },
  /* ---- ricerche ---- */
  ten(x) { circ(x, 32, 32, 26, COL.dk); glow(x, 32, 32, 28, 'rgba(255,230,90,A)', .5); path(x, [[36, 6], [18, 34], [29, 34], [24, 58], [46, 26], [34, 26]]); x.fillStyle = lgrad(x, 18, 6, 46, 58, ['#fffbd0', '#ffd23a', '#e58a10']); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); },
  tla(x) { rr(x, 4, 24, 12, 16, COL.dk); rr(x, 8, 20, 8, 24, COL.st); path(x, [[30, 14], [30, 50], [46, 32]]); x.fillStyle = 'rgba(210,250,255,.55)'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.6; x.stroke(); ln(x, [[16, 32], [30, 32]], '#ff5a5a', 3); glow(x, 22, 32, 10, 'rgba(255,60,60,A)', .8); ln(x, [[44, 30], [62, 18]], '#ff5a5a', 2.4); ln(x, [[44, 32], [62, 32]], '#ffa24a', 2.4); ln(x, [[44, 34], [62, 46]], '#ffe24a', 2.4); },
  twe(x) { sh(x, [[8, 56], [16, 56], [34, 14], [28, 8]], COL.st); sh(x, [[56, 56], [48, 56], [30, 14], [36, 8]], COL.st); rr(x, 24, 44, 16, 6, COL.dk, { lw: 1.4 }); circ(x, 32, 34, 6, COL.rd); circ(x, 32, 34, 2.4, COL.yl, { lw: 1 }); ln(x, [[32, 6], [32, 28]], '#ff7a5a', 3); path(x, [[28, 10], [32, 2], [36, 10]]); x.fillStyle = COL.rd[1]; x.fill(); x.lineWidth = 1.4; x.strokeStyle = INK; x.stroke(); },
  tsh(x) { sh(x, [[32, 4], [56, 12], [54, 36], [32, 60], [10, 36], [8, 12]], COL.bl); sh(x, [[32, 10], [50, 16], [48, 34], [32, 52], [16, 34], [14, 16]], COL.cy, { lw: 1.2 }); path(x, [[32, 16], [44, 20], [43, 32], [32, 45]]); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill(); ln(x, [[32, 16], [32, 46]], 'rgba(10,16,48,.45)', 1); ln(x, [[15, 26], [49, 26]], 'rgba(10,16,48,.35)', 1); circ(x, 32, 28, 4.4, COL.yl, { lw: 1.2 }); },
  tar(x) { rr(x, 6, 10, 52, 44, COL.st); rr(x, 12, 16, 40, 32, COL.dk, { lw: 1.2 }); for (const [a, b] of [[10, 14], [50, 14], [10, 50], [50, 50]]) circ(x, a, b, 2.6, COL.st, { lw: 1 }); sh(x, [[18, 22], [46, 22], [46, 42], [32, 46], [18, 42]], COL.st); ln(x, [[32, 22], [32, 46]], 'rgba(10,16,48,.5)', 1.2); ln(x, [[18, 32], [46, 32]], 'rgba(10,16,48,.5)', 1.2); },
  tco(x) { rr(x, 20, 6, 24, 24, COL.st); rr(x, 24, 28, 16, 8, COL.dk); path(x, [[22, 36], [42, 36], [38, 46], [32, 60], [26, 46]]); x.fillStyle = lgrad(x, 0, 36, 0, 60, ['#fff6b0', '#ff9a2a', '#e5321a']); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); glow(x, 32, 44, 16, 'rgba(255,170,60,A)', .5); path(x, [[28, 38], [36, 38], [32, 50]]); x.fillStyle = '#fffbd0'; x.fill(); ln(x, [[24, 12], [24, 26]], 'rgba(255,255,255,.55)', 1.4); ln(x, [[20, 18], [44, 18]], 'rgba(10,16,48,.4)', 1); },
  tim(x) { rr(x, 18, 4, 28, 30, COL.st); rr(x, 22, 32, 20, 8, COL.dk); glow(x, 32, 46, 20, 'rgba(100,170,255,A)', .8); path(x, [[24, 40], [40, 40], [36, 50], [32, 60], [28, 50]]); x.fillStyle = lgrad(x, 0, 40, 0, 60, ['#ffffff', '#6ab4ff', '#2848d8']); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); ell(x, 32, 14, 8, 8, COL.bl); circ(x, 32, 14, 3.4, ['#fff', '#9fe8ff', '#2a8fd0'], { lw: 1 }); ln(x, [[18, 24], [46, 24]], 'rgba(10,16,48,.45)', 1); },
  tsp(x) { x.beginPath(); x.moveTo(2, 32); x.quadraticCurveTo(32, 4, 62, 32); x.quadraticCurveTo(32, 60, 2, 32); x.closePath(); x.fillStyle = lgrad(x, 0, 10, 0, 54, COL.wh); x.fill(); x.lineWidth = 1.8; x.strokeStyle = INK; x.stroke(); circ(x, 32, 32, 13, COL.cy); circ(x, 32, 32, 6.4, ['#4b4b60', '#10101c', '#000'], { lw: 1.4 }); x.beginPath(); x.arc(28, 28, 2.6, 0, 7); x.fillStyle = 'rgba(255,255,255,.9)'; x.fill(); ln(x, [[32, 4], [32, 10]], INK, 1.6); ln(x, [[14, 10], [17, 14]], INK, 1.6); ln(x, [[50, 10], [47, 14]], INK, 1.6); },
  tcm(x) { rr(x, 6, 8, 52, 34, COL.dk); rr(x, 10, 12, 44, 26, ['#0a2a3a', '#0d4a5a', '#06202c'], { lw: 1 }); for (let i = 0; i < 4; i++) ln(x, [[14, 18 + i * 6], [14 + 10 + (i * 9) % 24, 18 + i * 6]], '#6ff0a0', 1.6); ln(x, [[40, 18], [48, 18]], '#ffd24a', 1.6); rr(x, 28, 42, 8, 6, COL.st, { lw: 1.2 }); rr(x, 16, 48, 32, 8, COL.st); for (let i = 0; i < 6; i++) ln(x, [[20 + i * 5, 51], [20 + i * 5, 54]], INK, 1.4); dots(x, [[52, 36]], '#7dff9a', 1.6); },
  tas(x) { circ(x, 32, 32, 28, ['#3a2a7a', '#150f3a', '#05040f']); glow(x, 32, 32, 22, 'rgba(255,215,140,A)', .7); for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 28; i++) { const t = i * 0.28, r = 2 + t * 3.8, a = t + arm * Math.PI; const px = 32 + Math.cos(a) * r, py = 32 + Math.sin(a) * r * 0.65; x.beginPath(); x.arc(px, py, 1.5 + (28 - i) * 0.05, 0, 7); x.fillStyle = i % 3 ? 'rgba(210,190,255,.95)' : 'rgba(255,255,255,.95)'; x.fill(); } circ(x, 32, 32, 3.6, ['#fff', '#ffe49a', '#e08a20'], { lw: 0 }); x.beginPath(); x.arc(32, 32, 28, 0, 7); x.lineWidth = 1.8; x.strokeStyle = INK; x.stroke(); },
  tio(x) { glow(x, 32, 32, 30, 'rgba(110,190,255,A)', .5); circ(x, 32, 32, 9, ['#ffffff', '#7ad0ff', '#2a60d0']); for (let i = 0; i < 3; i++) { x.save(); x.translate(32, 32); x.rotate(i * Math.PI / 3); x.beginPath(); x.ellipse(0, 0, 25, 9, 0, 0, 7); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); x.strokeStyle = COL.cy[1]; x.lineWidth = 1.6; x.stroke(); circ(x, 25, 0, 3, COL.yl, { lw: 1 }); x.restore(); } circ(x, 32, 32, 7, ['#ffffff', '#9fe0ff', '#3a78e0'], { lw: 1.4 }); },
  thy(x) { circ(x, 32, 32, 27, ['#2a1a66', '#140a3a', '#04030f']); x.lineWidth = 2.4; for (let i = 0; i < 4; i++) { x.beginPath(); for (let t = 0; t < 12; t += 0.2) { const r = 2 + t * 2.1, a = t + i * Math.PI / 2; x[t ? 'lineTo' : 'moveTo'](32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.strokeStyle = ['#b79aff', '#6fd8ff', '#ff8fe0', '#7dffd0'][i]; x.stroke(); } circ(x, 32, 32, 4, ['#fff', '#cbb4ff', '#5a2cc8'], { lw: 0 }); x.beginPath(); x.arc(32, 32, 27, 0, 7); x.lineWidth = 1.8; x.strokeStyle = INK; x.stroke(); },
  tpl(x) { glow(x, 32, 32, 28, 'rgba(80,255,130,A)', .6); circ(x, 32, 32, 20, ['#f4fff4', '#5ae87c', '#0f7a33']); path(x, [[26, 24], [34, 18], [42, 26], [36, 34], [40, 42], [30, 44], [24, 36]]); x.fillStyle = 'rgba(230,255,235,.5)'; x.fill(); for (let a = 0; a < 6; a++) { const t = a * Math.PI / 3 + .3; path(x, [[32 + Math.cos(t) * 20, 32 + Math.sin(t) * 20], [32 + Math.cos(t + .2) * 30, 32 + Math.sin(t + .2) * 30], [32 + Math.cos(t + .4) * 20, 32 + Math.sin(t + .4) * 20]], false); x.strokeStyle = '#7dffa0'; x.lineWidth = 2; x.stroke(); } x.beginPath(); x.arc(32, 32, 20, 0, 7); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(25, 25, 4, 0, 7); x.fillStyle = 'rgba(255,255,255,.85)'; x.fill(); },
  tri(x) { const nodes = [[32, 10], [10, 24], [54, 24], [16, 50], [48, 50], [32, 32]]; for (const [i, j] of [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4]]) { ln(x, [nodes[i], nodes[j]], INK, 3); ln(x, [nodes[i], nodes[j]], '#6fe0ff', 1.4); } nodes.forEach((n, i) => { glow(x, n[0], n[1], 12, 'rgba(100,220,255,A)', .5); circ(x, n[0], n[1], i === 5 ? 7 : 5, i === 5 ? COL.yl : COL.cy, { lw: 1.4 }); }); },
  thd(x) { rr(x, 24, 4, 16, 14, COL.st); for (const y of [20, 32, 44]) { x.beginPath(); x.ellipse(32, y, 18, 5, 0, 0, 7); x.fillStyle = lgrad(x, 14, y - 5, 50, y + 5, COL.pu); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); glow(x, 32, y, 18, 'rgba(180,140,255,A)', .25); } rr(x, 27, 16, 10, 36, COL.dk, { lw: 1.2 }); for (const y of [20, 32, 44]) { x.beginPath(); x.ellipse(32, y, 18, 5, 0, 0, 7); x.strokeStyle = INK; x.lineWidth = 1.6; x.stroke(); x.beginPath(); x.ellipse(32, y, 14, 3.6, 0, Math.PI, 0); x.strokeStyle = '#d6b8ff'; x.lineWidth = 1.2; x.stroke(); } glow(x, 32, 56, 12, 'rgba(160,120,255,A)', .9); path(x, [[26, 52], [38, 52], [32, 62]]); x.fillStyle = '#e8d8ff'; x.fill(); },
  tds(x) { sh(x, [[32, 3], [58, 11], [56, 36], [32, 61], [8, 36], [6, 11]], COL.bl); sh(x, [[32, 9], [51, 15], [49, 34], [32, 53], [15, 34], [13, 15]], ['#0d1840', '#18286a', '#070d28'], { lw: 1.2 }); x.strokeStyle = 'rgba(140,200,255,.55)'; x.lineWidth = 1; for (const r of [8, 14]) { x.beginPath(); x.ellipse(32, 31, r * 1.25, r * 0.8, 0, 0, 7); x.stroke(); } glow(x, 32, 31, 12, 'rgba(255,220,120,A)', .8); circ(x, 32, 31, 4.2, ['#fff7c0', '#ffc94a', '#e5811a'], { lw: 1 }); circ(x, 22, 36, 2.4, COL.cy, { lw: 1 }); circ(x, 42, 26, 2.4, COL.gr, { lw: 1 }); circ(x, 44, 40, 2, COL.or, { lw: 1 }); circ(x, 20, 25, 1.8, COL.pu, { lw: 1 }); },
  /* ---- varie ---- */
  moon(x) { circ(x, 32, 32, 28, ['#f2f4fa', '#9aa1b8', '#3c4156']); for (const [a, b, r] of [[22, 24, 6], [42, 20, 4], [40, 42, 7], [20, 44, 4], [32, 34, 3]]) { circ(x, a, b, r, ['#656b82', '#8a91a8', '#c4c9da'], { lw: 0 }); x.beginPath(); x.arc(a, b, r, 0, 7); x.strokeStyle = 'rgba(30,34,52,.6)'; x.lineWidth = 1; x.stroke(); } },
  alert(x) { glow(x, 32, 34, 28, 'rgba(255,70,50,A)', .5); sh(x, [[32, 4], [60, 54], [4, 54]], COL.rd, { lw: 2 }); sh(x, [[32, 12], [52, 48], [12, 48]], ['#fff2a8', '#ffd02e', '#d89a00'], { ln: false }); ln(x, [[32, 22], [32, 38]], INK, 4.4); circ(x, 32, 44, 3, ['#333', '#111', '#000'], { lw: 0 }); },
  skull(x) { x.beginPath(); x.arc(32, 28, 22, 0, 7); x.fillStyle = lgrad(x, 10, 6, 54, 50, COL.wh); x.fill(); x.lineWidth = 1.8; x.strokeStyle = INK; x.stroke(); rr(x, 20, 40, 24, 16, COL.wh); for (const dx of [-6, 0, 6]) ln(x, [[32 + dx, 44], [32 + dx, 56]], INK, 1.4); circ(x, 22, 28, 6.4, ['#222', '#0a0a10', '#000'], { lw: 1.4 }); circ(x, 42, 28, 6.4, ['#222', '#0a0a10', '#000'], { lw: 1.4 }); dots(x, [[22, 28], [42, 28]], '#ff4040', 2.4); path(x, [[32, 34], [28, 40], [36, 40]]); x.fillStyle = INK; x.fill(); },
  coin(x) { ell(x, 32, 32, 26, 26, COL.yl); circ(x, 32, 32, 19, ['#fff1a0', '#e6b420', '#9a6e08'], { lw: 1.4 }); ln(x, [[32, 20], [32, 44]], '#7a5400', 3); ln(x, [[26, 26], [38, 26]], '#7a5400', 2.4); ln(x, [[26, 38], [38, 38]], '#7a5400', 2.4); },
  star(x) { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 28, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([32 + Math.cos(a) * r, 33 + Math.sin(a) * r]); } glow(x, 32, 33, 24, 'rgba(255,225,90,A)', .5); sh(x, pts, COL.yl, { lw: 1.8 }); },
});

function sheet(name) {
  if (cache[name]) return cache[name];
  if (DRAW[name]) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.scale(2, 2); x.lineCap = 'round'; x.lineJoin = 'round';
    DRAW[name](x); return cache[name] = { w: 16, h: 16, url: cv.toDataURL(), cv };
  }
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
/* Pianeti: sfera con rumore 3D, rilievo, nuvole, atmosfera e crateri; 128 px di risoluzione interna. */
function noise3(seed) {
  const hs = (i, j, k) => { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(k | 0, 2147483647) ^ Math.imul(seed | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t), l = (a, b, t) => a + (b - a) * t;
  const n = (x, y, z) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = sm(x - xi), fy = sm(y - yi), fz = sm(z - zi); return l(l(l(hs(xi, yi, zi), hs(xi + 1, yi, zi), fx), l(hs(xi, yi + 1, zi), hs(xi + 1, yi + 1, zi), fx), fy), l(l(hs(xi, yi, zi + 1), hs(xi + 1, yi, zi + 1), fx), l(hs(xi, yi + 1, zi + 1), hs(xi + 1, yi + 1, zi + 1), fx), fy), fz); };
  return (x, y, z, oct) => { let a = 0, amp = 0.5, f = 1, t = 0; for (let i = 0; i < oct; i++) { a += amp * n(x * f, y * f, z * f); t += amp; amp *= 0.5; f *= 2.03; } return a / t; };
}
const mixc = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hx = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const ATM = { terra: [90, 160, 255], ocean: [80, 170, 255], desert: [255, 170, 90], lava: [255, 90, 40], ice: [170, 225, 255], gas: [200, 140, 255], moon: null };
function planetURL(kind, v, size) {
  const key = kind + v; if (planCache[key]) return planCache[key];
  const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), img = x.createImageData(N, N), D = img.data;
  const nz3 = noise3(v * 7919 + 13), ox = (v % 97) * 1.7 + 3, oy = (v * 7 % 89) * 1.3 + 5, oz = (v * 13 % 83) * 1.1 + 7, R = N / 2 - 6;
  const H = (px, py, pz, o) => nz3(px * 2.1 + ox, py * 2.1 + oy, pz * 2.1 + oz, o || 5);
  const Ln = Math.hypot(0.5, 0.55, 0.68), L = [-0.5 / Ln, -0.55 / Ln, 0.68 / Ln];
  const craters = []; { let q = v * 31 + 5; const r = () => { q = Math.imul(q ^ q >>> 15, 2246822519) + 1013904223 | 0; return ((q ^ q >>> 13) >>> 0) / 4294967296; }; for (let i = 0; i < 16; i++) { const a = r() * 6.28, b = Math.acos(2 * r() - 1); craters.push([Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a), 0.07 + r() * 0.17]); } }
  const P = (PLAN[kind] || PLAN.terra).map(hx);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dx = (i + 0.5 - N / 2) / R, dy = (j + 0.5 - N / 2) / R, d = Math.hypot(dx, dy), k4 = (j * N + i) * 4;
    const atm = ATM[kind];
    if (d > 1) {
      if (atm && d < 1.09) { const a = Math.pow(1 - (d - 1) / 0.09, 2.2) * 0.55 * (0.35 + 0.65 * Math.max(0, -dx * L[0] * -1 * 0.5 + 0.5)); D[k4] = atm[0]; D[k4 + 1] = atm[1]; D[k4 + 2] = atm[2]; D[k4 + 3] = a * 255; }
      continue;
    }
    const nx = dx, ny = dy, nz = Math.sqrt(Math.max(0, 1 - d * d)), edge = Math.min(1, (1 - d) * R + 0.5);
    const h = H(nx, ny, nz, 5); let col, spec = 0, rough = 1, emit = 0, cloud = 0, sea = false;
    if (kind === 'terra' || kind === 'ocean') {
      const lvl = kind === 'terra' ? 0.52 : 0.64, lat = Math.abs(ny);
      if (h < lvl) { sea = true; const dep = ss(lvl - 0.22, lvl, h); col = mixc([8, 28, 90], [40, 130, 205], dep); col = mixc(col, [120, 215, 225], ss(lvl - 0.04, lvl, h) * 0.8); spec = 1; }
      else { const e = (h - lvl) / (1 - lvl); col = e < 0.06 ? [226, 210, 150] : mixc(mixc([62, 150, 62], [30, 100, 48], ss(0.06, 0.3, e)), mixc([120, 100, 70], [235, 235, 240], ss(0.62, 0.85, e)), ss(0.38, 0.62, e)); const dry = H(nx * 0.7, ny * 0.7, nz * 0.7, 3); col = mixc(col, [190, 165, 95], ss(0.55, 0.72, dry) * (1 - ss(0.3, 0.5, e)) * (kind === 'terra' ? 0.8 : 0.3)); }
      if (lat + (h - 0.5) * 0.25 > 0.84) { col = mixc(col, [244, 248, 255], ss(0.84, 0.9, lat + (h - 0.5) * 0.25)); sea = false; spec = 0.25; }
      cloud = ss(0.54, 0.74, H(nx * 1.4 + 9, ny * 1.4 - 4, nz * 1.4 + 2, 5)) * (kind === 'ocean' ? 0.9 : 0.78);
    } else if (kind === 'desert') {
      const band = Math.sin((h * 11 + ny * 4) * 3.14), dun = H(nx * 3, ny * 9, nz * 3, 3);
      col = mixc(mixc([120, 56, 20], [196, 112, 48], ss(0.3, 0.7, h)), mixc([232, 172, 82], [255, 224, 150], ss(0.5, 0.9, dun)), 0.5 + 0.5 * band * 0.8); col = mixc(col, [70, 30, 14], ss(0.7, 0.86, H(nx * 4 + 1, ny * 4, nz * 4, 4)) * 0.7);
    } else if (kind === 'lava') {
      const r1 = 1 - Math.abs(H(nx * 1.6, ny * 1.6, nz * 1.6, 4) * 2 - 1), r2 = 1 - Math.abs(H(nx * 3.4 + 4, ny * 3.4, nz * 3.4, 4) * 2 - 1), crack = Math.max(ss(0.94, 0.985, r1), ss(0.955, 0.99, r2) * 0.8);
      col = mixc([24, 12, 14], [78, 34, 28], ss(0.3, 0.8, h)); emit = crack; col = mixc(col, [255, 170, 40], crack); const pools = ss(0.8, 0.88, h); col = mixc(col, [255, 120, 30], pools * 0.9); emit = Math.max(emit, pools * 0.8);
    } else if (kind === 'ice') {
      col = mixc([150, 190, 235], [244, 250, 255], ss(0.3, 0.8, h)); const c1 = 1 - Math.abs(H(nx * 2.4 + 6, ny * 2.4, nz * 2.4, 4) * 2 - 1); col = mixc(col, [55, 110, 180], ss(0.93, 0.99, c1) * 0.85); spec = 0.6;
    } else if (kind === 'gas') {
      const w = H(nx * 0.6, ny * 2.5, nz * 0.6, 4) * 0.9, t = ny * 7.5 + w * 3.2 + Math.sin(ny * 3 + h * 2) * 0.4, f = (Math.sin(t) * 0.5 + 0.5) * 0.7 + H(nx * 1.5, ny * 6, nz * 1.5, 3) * 0.3; col = mixc(mixc(P[0], P[1], ss(0.1, 0.4, f)), mixc(P[2], P[3], ss(0.55, 0.9, f)), ss(0.35, 0.65, f));
      const sx = nx + 0.5 - (v % 10) * 0.1, sy = ny - 0.35 + (v % 7) * 0.1, spot = Math.exp(-((sx * sx) / 0.03 + (sy * sy) / 0.008)); col = mixc(col, [255, 120, 80], spot * 0.85); col = mixc(col, [255, 220, 200], spot * ss(0.8, 1, spot) * 0.5);
    } else { /* moon */
      col = mixc([96, 98, 108], [168, 170, 182], ss(0.25, 0.8, h)); col = mixc(col, [70, 72, 82], ss(0.62, 0.78, H(nx * 1.2 + 3, ny * 1.2, nz * 1.2, 3)) * 0.6);
      for (const c of craters) { const dd = Math.acos(Math.max(-1, Math.min(1, nx * c[0] + ny * c[1] + nz * c[2]))); if (dd < c[3] * 1.35) { const u = dd / c[3]; if (u < 1) col = mixc(col, [52, 54, 64], 0.55 * (1 - u * u)); else col = mixc(col, [215, 218, 228], 0.4 * (1 - (u - 1) / 0.35)); } }
    }
    /* rilievo: pendenza lungo la direzione della luce */
    const e = 0.035, sl = H(nx + L[0] * e, ny + L[1] * e, nz + L[2] * e, 5) - h, bump = sea ? 0 : (kind === 'gas' ? 0 : -sl * 6.5);
    let diff = nx * L[0] + ny * L[1] + nz * L[2]; const lit = Math.max(0, diff), lum = 0.1 + 0.95 * Math.pow(lit, 0.85) + bump * lit;
    let r = col[0] * lum, g = col[1] * lum, b = col[2] * lum;
    if (kind === 'lava' || emit) { const em = emit * (1 - lit * 0.4); r = r * (1 - emit) + 255 * em; g = g * (1 - emit) + 150 * em; b = b * (1 - emit) + 50 * em; }
    if (cloud > 0) { const cl = 0.15 + 0.95 * Math.pow(lit, 0.8), a = cloud * (0.35 + 0.65 * lit); r = r * (1 - a) + 255 * cl * a; g = g * (1 - a) + 255 * cl * a; b = b * (1 - a) + 255 * cl * a; spec *= 1 - cloud; }
    if (spec) { const hv = [L[0], L[1], L[2] + 1], hl = Math.hypot(...hv), sp = Math.pow(Math.max(0, (nx * hv[0] + ny * hv[1] + nz * hv[2]) / hl), 38) * spec * 190; r += sp; g += sp; b += sp; }
    if (atm) { const rim = Math.pow(1 - nz, 2.6) * (0.25 + 0.75 * Math.max(0, lit + 0.25)); r += atm[0] * rim * 0.75; g += atm[1] * rim * 0.75; b += atm[2] * rim * 0.75; }
    D[k4] = Math.min(255, r); D[k4 + 1] = Math.min(255, g); D[k4 + 2] = Math.min(255, b); D[k4 + 3] = 255 * edge;
  }
  x.putImageData(img, 0, 0);
  return planCache[key] = cv.toDataURL();
}
const api = { PAL, SPR, sheet, css, planetURL, names: () => [...new Set([...Object.keys(SPR), ...Object.keys(DRAW)])] };
if (typeof module !== 'undefined') module.exports = api; else root.Sprites = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
