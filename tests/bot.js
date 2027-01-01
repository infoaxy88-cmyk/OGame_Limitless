/* Bot di prova: gioca una partita intera con regole semplici.
   Uso: node tests/bot.js [seme] [ore] [full|eco] [max colonie] [-q]
   Si espande anche nelle galassie 2 e 3 e attacca gli avamposti di tutte le galassie in cui ha colonie,
   così si può misurare quanto dura davvero la campagna. */
const fs = require('fs');
const E = require(fs.existsSync(__dirname + '/../src/engine.js') ? '../src/engine.js' : '../engine.js');
const seed = +process.argv[2] || 7, HOURS = +process.argv[3] || 1500, mode = process.argv[4] || 'full', MAXP = +process.argv[5] || 16, quiet = process.argv.includes('-q'), ADV = !process.argv.includes('--base');
// con --base usa solo la tecnologia di base; di default ricerca anche ionica, iperspazio, plasma e costruisce navi evolute
const st = E.newGame(seed), t0 = Date.now(), GAL = [1, 2, 3];
const stat = { colSent: 0, colOk: 0, atk: 0, atkWin: 0, spy: 0, lost: 0 };
const WARSHIPS = ADV ? ['n_dst', 'n_ds', 'n_bs', 'n_cr', 'n_fp', 'n_fl'] : ['n_bs', 'n_cr', 'n_fp', 'n_fl'], NOWAR = new Set(['n_sp', 'n_cl', 'n_cp', 'n_col', 'n_rc']);
const reserve = new Map();
const hubOf = g => st.planets.find(p => !p.moon && p.g === g), isHub = pl => hubOf(pl.g) === pl;
const cap = (pl, k) => E.capOf(pl, k);
const unitOk = (pl, id) => E.unitInfo(st, pl, id, 1).ok;

/* ---- economia di un pianeta ---- */
function waitFor(pl, cost) { // se il costo supera il magazzino, costruisce prima il magazzino
  for (const [sid, k, j] of [['sm', 'm', 0], ['sc', 'c', 1], ['sd', 'd', 2]]) if (cost[j] > 0.9 * cap(pl, k)) { const si = E.buildInfo(st, pl, sid); if (si.ok) { E.enqueueBuild(st, pl.id, sid); return; } }
  reserve.set(pl.id, cost);
}
function econ(pl, home) {
  reserve.set(pl.id, [0, 0, 0]);
  if (pl.bq.length >= 1) return;
  const r = E.rates(st, pl), M = pl.b.bm || 0, cands = [];
  const add = (id, w, want) => { if (want === false) return; const i = E.buildInfo(st, pl, id); if (i.ok || i.why === 'Risorse insufficienti') cands.push({ id, score: (i.lvl + 1) / w, i }); };
  if (r.genE < r.useE * 1.02) { const i = E.buildInfo(st, pl, 'bs'); if (i.ok) return E.enqueueBuild(st, pl.id, 'bs'); if (i.why === 'Risorse insufficienti') return waitFor(pl, i.cost); }
  add('bm', 1); add('bc', 0.75); add('bd', 0.55, M >= 3);
  add('bs', 0.9, pl.b.bs < M * 1.1 + 2);
  add('br', 0.5, M >= 4 && (pl.b.br || 0) < 10); add('by', 0.45, M >= 5 && (pl.b.by || 0) < (ADV ? 12 : 9));
  add('bl', home ? 0.55 : 0.3, M >= 3 && (pl.b.bl || 0) < (home ? (ADV ? 14 : 12) : 4));
  for (const [id, k] of [['sm', 'm'], ['sc', 'c'], ['sd', 'd']]) if (pl.res[k] > 0.85 * cap(pl, k)) add(id, 3);
  if (!cands.length) return; cands.sort((a, b) => a.score - b.score);
  for (const c of cands) { if (c.i.ok) return E.enqueueBuild(st, pl.id, c.id); if (['bm', 'bc', 'bd', 'bs'].includes(c.id)) return waitFor(pl, c.i.cost); /* aspetta le risorse per le miniere */ }
}

/* ---- ricerca ---- */
const RTARGET = [['tco', 2], ['tcm', 3], ['tim', 3], ['tsp', 4], ['tar', 3], ['twe', 3], ['tsh', 3], ['ten', 4], ['tla', 4], ['tim', 5], ['tcm', 5], ['tco', 5], ['tas', 3], ['tsp', 6], ['tar', 6], ['twe', 6], ['tsh', 6], ['tcm', 8], ['tio', 3], ['tas', 6], ['tim', 7], ['tsp', 8], ['tla', 8], ['tar', 9], ['twe', 9], ['thy', 3]];
const RADV = [['tio', 5], ['ten', 8], ['thy', 5], ['tla', 10], ['thd', 6], ['twe', 11], ['tsh', 11], ['tar', 11], ['tpl', 5], ['tla', 12], ['thd', 7], ['twe', 14], ['tsh', 14], ['tar', 14], ['tpl', 7], ['thy', 6]];
function research(home) {
  if (st.rq.length >= 1) return;
  for (const [id, lvl] of (ADV ? RTARGET.concat(RADV) : RTARGET)) {
    if ((st.tech[id] || 0) >= lvl) continue; const i = E.researchInfo(st, id, home);
    if (i.ok) return E.enqueueResearch(st, home.id, id);
    if (i.why === 'Risorse insufficienti') { const r = reserve.get(home.id) || [0, 0, 0]; reserve.set(home.id, r.map((x, k) => x + i.cost[k])); return; }
  }
}

/* ---- flotta, difese, colonizzatori ---- */
function wantCol() {
  const inflight = st.missions.filter(m => m.type === 'colonize' && m.side === 'p').length;
  return st.planets.filter(p => !p.moon).length + inflight < MAXP;
}
function yardWork(pl) {
  if (!(pl.b.by > 0) || pl.sq.length >= 2) return;
  const th = E.threats(st, pl), mx = Math.max(0, ...th.map(o => o.level)), want = Math.min(80, 5 * mx + 4);
  if (th.length && (pl.def.d_rl || 0) < want) { const n = Math.min(E.maxAffordable(st, pl, 'd_rl'), 10); if (n > 0 && unitOk(pl, 'd_rl')) return E.enqueueUnit(st, pl.id, 'd_rl', n); }
  if (th.length && mx >= 3 && (pl.def.d_hl || 0) < want / 3) { const n = Math.min(E.maxAffordable(st, pl, 'd_hl'), 5); if (n > 0 && unitOk(pl, 'd_hl')) return E.enqueueUnit(st, pl.id, 'd_hl', n); }
  const colQ = st.planets.some(p => !p.moon && (p.fleet.n_col || p.sq.some(q => q.id === 'n_col')));
  if (wantCol() && !colQ && unitOk(pl, 'n_col')) return E.enqueueUnit(st, pl.id, 'n_col', 1);
  if (!(pl.fleet.n_sp >= probesWanted()) && unitOk(pl, 'n_sp')) return E.enqueueUnit(st, pl.id, 'n_sp', 3);
  if (mode === 'full' && (pl.b.by || 0) >= 3 && (pl.b.bm || 0) >= 8) {
    const rs = reserve.get(pl.id) || [0, 0, 0];
    for (const id of WARSHIPS) { if (!unitOk(pl, id)) continue; const uc = E.unitCost(st, id); let n = 12; for (let k = 0; k < 3; k++) if (uc[k] > 0) n = Math.min(n, Math.floor((pl.res['mcd'[k]] - rs[k]) / uc[k])); if (n > 0) return E.enqueueUnit(st, pl.id, id, n); }
  }
}
// sonde necessarie per vedere flotta e difese dell'avamposto di livello più alto
const probesWanted = () => { const lv = Math.max(1, ...Object.values(st.outposts).map(o => o.level)), dd = (st.tech.tsp || 0) - Math.floor(lv / 2); return Math.max(4, Math.min(40, 4 - Math.sign(dd) * dd * dd)); };
const warFleet = pl => Object.fromEntries(Object.entries(pl.fleet).filter(([k, v]) => v > 0 && !NOWAR.has(k)));

/* ---- le colonie schierano le navi da guerra sul pianeta principale della galassia ---- */
const leftIn = g => Object.values(st.outposts).filter(o => o.g === g).length;
const front = () => GAL.filter(g => leftIn(g) > 0 && hubOf(g)).sort((a, b) => leftIn(a) - leftIn(b))[0];
function gather() {
  for (const pl of st.planets) {
    if (pl.moon || E.usedSlots(st) >= E.maxSlots(st)) continue;
    const done = leftIn(pl.g) === 0; if (isHub(pl) && !done) continue;
    const f = warFleet(pl); if (E.valueOf(f) < (done ? 50000 : 150000)) continue;
    const next = GAL.filter(g => leftIn(g) > 0 && hubOf(g)).sort((a, b) => leftIn(a) - leftIn(b))[0];
    const h = done && next ? hubOf(next) : hubOf(pl.g); if (!h || h === pl) continue;
    E.sendFleet(st, pl.id, f, { g: h.g, s: h.s, p: h.p, m: 0 }, 'deploy', 100);
  }
}

/* ---- attacchi agli avamposti ---- */
function attacks() {
  let sims = 0;
  for (const g of GAL) {
    const mine = st.planets.filter(p => !p.moon && p.g === g); if (!mine.length) continue;
    const targets = Object.values(st.outposts).filter(o => o.g === g).sort((a, b) => a.level - b.level);
    for (const o of targets) {
      if (E.usedSlots(st) >= E.maxSlots(st)) return;
      if (st.missions.some(m => m.side === 'p' && m.to && m.to.g === o.g && m.to.s === o.s && m.to.p === o.p)) continue;
      let it = st.intel[o.key];
      const fresh = it && it.fleet && it.def && st.t - (it.t || 0) < 40 * 3600;
      if (!fresh && mode === 'full' && !(spyAt[o.key] > st.t - 24 * 3600)) {
        const src = mine.filter(p => (p.fleet.n_sp || 0) > 0).sort((a, b) => Math.abs(a.s - o.s) - Math.abs(b.s - o.s))[0];
        if (src) { const dd = (st.tech.tsp || 0) - Math.floor(o.level / 2), n = Math.max(1, Math.min(src.fleet.n_sp, Math.ceil(4 - Math.sign(dd) * dd * dd))); const r = E.sendFleet(st, src.id, { n_sp: n }, o, 'spy', 100); if (r.ok) { stat.spy++; spyAt[o.key] = st.t; } }
        if (!(it && it.fleet)) continue;
      }
      if (mode !== 'full') continue;
      const est = E.pirateBase(o.level); it = st.intel[o.key] || {};
      const exact = !!(it.fleet && it.def), F = it.fleet || est.fleet, Df = it.def || est.def, D = Object.assign({}, F);
      for (const k in Df) D[k] = (D[k] || 0) + Df[k];
      const srcs = mine.map(p => ({ p, f: warFleet(p) })).filter(x => E.valueOf(x.f) > 0).sort((a, b) => E.valueOf(b.f) - E.valueOf(a.f));
      for (const x of srcs.slice(0, 1)) {
        if (E.valueOf(x.f) < 0.6 * E.valueOf(D)) break;
        if (++sims > 4) return;
        // usa le navi più pregiate per prime e solo quante ne servono: il carburante di tutta la flotta può superare il deuterio disponibile
        const types = Object.keys(x.f).sort((a, b) => E.valueOf({ [b]: 1 }) - E.valueOf({ [a]: 1 })), tech = E.pirateBase(o.level).tech;
        let sent = false;
        for (let k = 1; k <= types.length && !sent; k++) {
          let F1 = Object.fromEntries(types.slice(0, k).map(t => [t, x.f[t]])), fi = E.flightInfo(st, F1, x.p, o, 100);
          if (fi.fuel > x.p.res.d * 0.9) { // scala il gruppo per stare nel carburante disponibile
            const q = x.p.res.d * 0.9 / fi.fuel; F1 = Object.fromEntries(Object.entries(F1).map(([t, n]) => [t, Math.floor(n * q)]).filter(e => e[1] > 0)); if (!Object.keys(F1).length) break;
          }
          if (E.valueOf(F1) < 0.6 * E.valueOf(D)) continue;
          const sim = E.simulate({ units: F1, tech: E.playerTech(st), mul: 1 }, { units: D, tech }, 8, 99);
          if (sim.a / sim.runs >= (exact ? 0.9 : 0.97)) { const r = E.sendFleet(st, x.p.id, F1, o, 'attack', 100); if (r.ok) { stat.atk++; sent = true; } }
        }
      }
    }
  }
}
const spyAt = {};

/* ---- colonizzazione, anche nelle galassie 2 e 3 ---- */
function pickGalaxy() {
  const cnt = g => st.planets.filter(p => !p.moon && p.g === g).length + st.missions.filter(m => m.type === 'colonize' && m.side === 'p' && m.to.g === g).length;
  const total = GAL.reduce((s, g) => s + cnt(g), 0);
  if (total >= 3) for (const g of [2, 3]) if (cnt(g) < 2 && Object.values(st.outposts).some(o => o.g === g)) return g;
  const open = GAL.filter(g => Object.values(st.outposts).some(o => o.g === g));
  return open.sort((a, b) => cnt(a) - cnt(b))[0] || 1;
}
function pickTile(g, from) {
  const outs = Object.values(st.outposts).filter(o => o.g === g), mine = st.planets.filter(p => !p.moon && p.g === g);
  const covered = o => mine.some(p => Math.abs(o.s - p.s) <= E.reachOf(o));
  let best = null, bs = -1e9;
  for (let s = 1; s <= E.NS; s++) {
    let free = 0; for (let p = 1; p <= 15; p++) if (E.tileState(st, g, s, p) === 'free') { free = p; break; } if (!free) continue;
    if (st.missions.some(m => m.type === 'colonize' && m.to.g === g && m.to.s === s)) continue;
    const gain = outs.filter(o => !covered(o) && Math.abs(o.s - s) <= E.reachOf(o)).length;
    const score = gain * 10 - (g === from.g ? Math.abs(from.s - s) * 0.2 : Math.abs(25 - s) * 0.1) - (mine.some(p => p.s === s) ? 5 : 0);
    if (score > bs) { bs = score; best = { g, s, p: free }; }
  }
  return best;
}
function colonize() {
  if (!wantCol() || E.usedSlots(st) >= E.maxSlots(st)) return;
  const src = st.planets.filter(p => !p.moon && p.fleet.n_col > 0)[0]; if (!src) return;
  const g = pickGalaxy(), tile = pickTile(g, src); if (!tile) return;
  stat.colSent++;
  const r = E.sendFleet(st, src.id, { n_col: 1 }, tile, 'colonize', 100); if (r.ok) stat.colOk++;
  else if (/deuterio|carburante/i.test(r.err || '')) { /* attende il carburante */ } else if (!quiet) console.log('colonizzazione rifiutata:', r.err);
}

/* ---- ciclo principale ---- */
const libDay = {}; let T = 0;
while (T < HOURS && st.camp.won == null) {
  T++; E.advance(st, T * 3600);
  const planets = st.planets.filter(p => !p.moon), home = planets[0];
  for (const pl of planets) econ(pl, pl === home);
  research(home);
  for (const pl of planets) yardWork(pl);
  if (T % 4 === 0) { colonize(); gather(); attacks(); }
  for (const g of GAL) if (st.camp.lib[g] != null && libDay[g] == null) { libDay[g] = Math.round(st.camp.lib[g] / 86400); if (!quiet) console.log('>>> galassia', g, 'liberata al giorno', libDay[g]); }
  if (!quiet && T % 250 === 0) {
    const tot = E.empireTotals(st), pg = g => planets.filter(p => p.g === g).length, left = g => Object.values(st.outposts).filter(o => o.g === g).length;
    console.log('h', T, 'colonie', planets.length, `(g1:${pg(1)} g2:${pg(2)} g3:${pg(3)})`, 'avamposti', `${left(1)}/${left(2)}/${left(3)}`, 'kills', st.stats.kills || 0, 'm/h', Math.round(tot.rate.m), 'tech', Object.values(st.tech).reduce((a, b) => a + b, 0), 'score', E.score(st));
  }
}
const c = E.campaignView ? E.campaignView(st) : null;
console.log(`FINE h${T} (giorno ${Math.round(T / 24)}) · ${st.camp.won != null ? 'VITTORIA al giorno ' + Math.round(st.camp.won / 86400) : 'campagna non conclusa'} · galassie libere: ${Object.keys(st.camp.lib).length}/3 ${JSON.stringify(libDay)}`);
{ const left = GAL.map(g => { const l = Object.values(st.outposts).filter(o => o.g === g).map(o => o.level); return l.length ? `g${g}: ${l.length} (liv ${Math.min(...l)}-${Math.max(...l)})` : `g${g}: libera`; }).join(' · '); const fv = st.planets.reduce((a, p) => a + E.valueOf(warFleet(p)), 0);
  console.log('avamposti rimasti', left, '· valore flotta da guerra', Math.round(fv / 1000) + 'k · livello pirata massimo', E.pirateCap(st), '· tecnologie', JSON.stringify(st.tech)); }
console.log('colonie', st.planets.filter(p => !p.moon).length, 'per galassia', GAL.map(g => st.planets.filter(p => !p.moon && p.g === g).length).join('/'), '· kills', st.stats.kills || 0, '· colonizzazioni', JSON.stringify(stat), '· ms', Date.now() - t0);
