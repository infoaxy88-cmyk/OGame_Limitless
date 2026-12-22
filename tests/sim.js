/* Simulazione di una partita completa con un giocatore-bot "ragionevole".
   Uso: node tests/sim.js [seed] [ore] [colonie] [-v]
   Serve a controllare il bilanciamento: tempi di espansione, raid subiti, durata della campagna. */
const fs = require('fs'), path = require('path');
const E = require(fs.existsSync(path.join(__dirname, '../src/engine.js')) ? '../src/engine.js' : '../engine.js');
const seed = +process.argv[2] || 7, HOURS = +process.argv[3] || 6000, MAXCOL = +process.argv[4] || 14, VERB = process.argv.includes('-v');
if (process.env.TUNE) Object.assign(E.TUNE, JSON.parse(process.env.TUNE));
const st = E.newGame(seed);
const rng = (a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(seed * 31 + 5);
const home = () => st.planets[0];
const lvl = (pl, id) => (pl.b[id] || 0) + pl.bq.filter(q => q.id === id).length;
const colonies = () => st.planets.filter(p => !p.moon);

/* ---------- edifici ---------- */
function chooseBuild(pl, isHome) {
  const ok = id => E.buildInfo(st, pl, id).ok, can = id => ok(id) ? id : null;
  const r = E.rates(st, pl), L = id => lvl(pl, id);
  const full = id => pl.res[id === 'sm' ? 'm' : id === 'sc' ? 'c' : 'd'] > E.capOf(pl, id === 'sm' ? 'm' : id === 'sc' ? 'c' : 'd') * 0.85;
  for (const id of ['sm', 'sc', 'sd']) if (full(id) && L(id) < 14 && ok(id)) return id;
  const infra = isHome ? [['br', 6], ['by', 8], ['bl', 10], ['br', 10], ['bl', 12], ['by', 10], ['bn', 4]] : [['br', 3], ['by', 5]];
  const needE = r.f < 0.999 || r.genE - r.useE < 40 + 4 * L('bm');
  const mines = [['bm', L('bm') / 1.0], ['bc', L('bc') / 0.8], ['bd', L('bd') / 0.45]].sort((a, b) => a[1] - b[1]);
  const mineLv = L('bm') + L('bc') + L('bd');
  if (needE) { if (ok('bf') && L('bs') >= 14 && pl.res.d > 20000) return 'bf'; if (ok('bs')) return 'bs'; }
  for (const [id, t] of infra) { if (L(id) >= t) continue; if (id === 'br' && mineLv < 10 + t * 2) continue; if (id === 'by' && mineLv < 14) continue; if (id === 'bl' && mineLv < 18) continue; const bi = E.buildInfo(st, pl, id); if (bi.ok) return id; if (bi.why === 'Risorse insufficienti') { const lack = ['m', 'c', 'd'].map((k, i) => [k, bi.cost[i] - pl.res[k]]).sort((x, y) => y[1] - x[1])[0][0]; const mid = lack === 'm' ? 'bm' : lack === 'c' ? 'bc' : 'bd'; return ok(mid) ? mid : null; } }
  if (E.fieldsOf(pl) - E.usedFields(pl) <= 1 && ok('bt')) return 'bt';
  for (const [id] of mines) if (ok(id)) return id;
  return null;
}
const RCAP = { ten: 12, tcm: 10, tco: 8, tsp: 6, tar: 10, twe: 10, tsh: 10, tim: 8, tla: 12, tas: 8, tio: 5, thy: 7, thd: 7, tpl: 7, tds: 1, tri: 4 };
const EARLY = [['ten', 1], ['tco', 3], ['tsp', 2], ['twe', 3], ['tar', 3], ['tim', 3]];
function chooseResearch() {
  for (const [id, l] of EARLY) { const i = E.researchInfo(st, id, home()); if (i.lvl < l) { if (i.ok) return id; if (i.why === 'Risorse insufficienti') return null; } }
  let best = null, bc = Infinity;
  for (const id in RCAP) { if (!E.TECH[id]) continue; const i = E.researchInfo(st, id, home()); if (!i.ok || i.lvl >= RCAP[id]) continue; const c = i.cost[0] + i.cost[1] + i.cost[2]; if (c < bc) { bc = c; best = id; } }
  return best;
}

/* ---------- flotta / difese ---------- */
const WAR = ['n_ds', 'n_bm', 'n_bs', 'n_cr', 'n_fp', 'n_fl'];
const DEFS = ['d_pl', 'd_gc', 'd_hl', 'd_ll', 'd_rl'];
const pw = (o, mulv) => E.valueOf(o) * (mulv || 1);
function buildMilitary(pl, share) {
  if (!(pl.b.by > 0) || pl.sq.length >= 3) return;
  const threats = E.threats(st, pl);
  const worst = Math.max(0, ...threats.map(o => E.valueOf(E.pirateBase(o.level).fleet) + E.valueOf(E.pirateBase(o.level).def || {})));
  const wantDef = worst * 1.1 * E.defenseMul(st, pl) ** -1;
  if (threats.length && E.valueOf(pl.def) + E.valueOf(warFleet(pl)) < wantDef * (process.env.DEFW !== undefined ? +process.env.DEFW : 0.5)) for (const id of DEFS) { if (!E.unitInfo(st, pl, id, 1).ok) continue; const n = Math.min(Math.max(1, E.maxAffordable(st, pl, id)), 40); if (n > 0) { E.enqueueUnit(st, pl.id, id, Math.ceil(n * share)); return; } }
  if (T < 900 && pl === home() && (pl.fleet.n_sp || 0) < 2 && E.unitInfo(st, pl, 'n_sp', 1).ok) { E.enqueueUnit(st, pl.id, 'n_sp', 2); return; }
  for (const id of WAR) { if (!E.unitInfo(st, pl, id, 1).ok) continue; const n = E.maxAffordable(st, pl, id); if (n > 0) { E.enqueueUnit(st, pl.id, id, Math.max(1, Math.ceil(n * 0.5))); return; } }
}
function warFleet(pl) { const f = {}; for (const id of WAR) if (pl.fleet[id]) f[id] = pl.fleet[id]; return f; }
function simWin(A, o, it, mulv) {
  const base = E.pirateBase(o.level); const D = Object.assign({}, it && it.fleet || base.fleet, it && it.def || base.def || {});
  let wins = 0, lossSum = 0; const tech = { w: st.tech.twe || 0, s: st.tech.tsh || 0, a: st.tech.tar || 0 };
  for (let i = 0; i < 4; i++) { const r = E.battle({ units: A, tech, mul: mulv }, { units: D, tech: base.tech }, rng); if (r.winner === 'a') { wins++; lossSum += E.valueOf(A) - E.valueOf(r.aL); } }
  return wins >= 3 && lossSum / Math.max(1, wins) < 0.6 * E.valueOf(A);
}
function attackPhase() {
  for (const pl of colonies()) {
    const f = warFleet(pl); if (!Object.keys(f).length || E.usedSlots(st) >= E.maxSlots(st)) continue;
    const targets = Object.values(st.outposts).filter(o => !st.missions.some(m => m.side === 'p' && m.to.g === o.g && m.to.s === o.s && m.to.p === o.p)).sort((a, b) => E.dist(pl, a) - E.dist(pl, b)).slice(0, 10);
    for (const o of targets) {
      if (E.usedSlots(st) >= E.maxSlots(st)) break;
      const it = st.intel[o.key];
      if (!it || st.t - it.t > 48 * 3600) { if ((pl.fleet.n_sp || 0) > 0) E.sendFleet(st, pl.id, { n_sp: Math.min(pl.fleet.n_sp, 2) }, o, 'spy', 100); continue; }
      if (simWin(f, o, it, E.defenseMul ? 1 : 1)) { const r = E.sendFleet(st, pl.id, f, o, 'attack', 100); if (r.ok) { stats.attacks++; break; } }
    }
  }
}
const stats = { attacks: 0, colonies: 0 };
function colonize() {
  if (colonies().length >= MAXCOL || E.usedSlots(st) >= E.maxSlots(st)) return;
  if (st.missions.some(m => m.type === 'colonize')) return;
  for (const pl of colonies()) {
    if ((pl.fleet.n_col || 0) < 1) continue;
    for (let ds = 0; ds < 12; ds++) for (const sg of [1, -1]) for (let p = 1; p <= 15; p++) {
      const s = pl.s + ds * sg; if (s < 1 || s > E.NS) continue;
      if (E.tileState(st, pl.g, s, p) !== 'free') continue;
      if (E.threats(st, { g: pl.g, s }).some(o => o.level > 6 + st.tech.twe)) continue;
      const r = E.sendFleet(st, pl.id, { n_col: 1 }, { g: pl.g, s, p }, 'colonize', 100); if (r.ok) { stats.colonies++; return; }
    }
  }
}

/* ---------- ciclo ---------- */
const t0 = Date.now(); const events = {}, firstAt = {};
let T = 0;
while (T < HOURS && st.camp.won == null) {
  T += 1; E.advance(st, T * 3600);
  for (const pl of colonies()) {
    let saving = false;
    if (pl.bq.length < 2) { const id = chooseBuild(pl, pl === home()); if (id) E.enqueueBuild(st, pl.id, id); else saving = true; }
    const incoming = st.missions.some(m => m.side === 'e' && m.target === pl.id);
    if (T % 2 === 0 && (!saving || incoming)) buildMilitary(pl, pl === home() ? 1 : 0.6);
    if ((pl.b.by || 0) >= 3 && !pl.sq.some(q => q.id === 'n_sp') && (pl.fleet.n_sp || 0) < 4 && E.unitInfo(st, pl, 'n_sp', 1).ok) E.enqueueUnit(st, pl.id, 'n_sp', 2);
  }
  const h = home();
  if (colonies().length < MAXCOL && T > 150 && !h.sq.some(q => q.id === 'n_col') && (h.fleet.n_col || 0) < 1 && E.unitInfo(st, h, 'n_col', 1).ok) E.enqueueUnit(st, h.id, 'n_col', 1);
  if (st.rq.length < 1) { const id = chooseResearch(); if (id) E.enqueueResearch(st, h.id, id); }
  if (T % 3 === 0) { attackPhase(); colonize(); }
  if (T % 6 === 0) for (const pl of colonies()) { if (pl === h) continue; const f = warFleet(pl); if (E.valueOf(f) > 30000 && E.usedSlots(st) < E.maxSlots(st) && !st.missions.some(m => m.side === 'e' && m.target === pl.id)) E.sendFleet(st, pl.id, f, h, 'deploy', 100); }
  if (T % 12 === 0) { /* comandanti e mercante */
    if (E.cmdCount(st) < E.cmdSlots(st)) { const pl = colonies().sort((a, b) => b._r.ph.m - a._r.ph.m).find(p => !p.cmd); if (pl) E.cmdHire(st, pl.id, E.cmdCount(st) % 3 === 2 ? 'adm' : 'eng'); }
    for (const pl of colonies()) if (pl.cmd && pl.cmd.lv < 3 && E.cmdPromote) E.cmdPromote(st, pl.id);
    for (const pl of colonies()) { const cap = E.capOf(pl, 'm'); if (pl.res.m > cap * 0.9 && pl.res.d < 2e4) E.trade(st, pl.id, 'm', 'd', pl.res.m * 0.25); }
  }
  if (E.campInfo) for (const x of E.campInfo(st).gs) if (x.lib && !firstAt['g' + x.g]) { firstAt['g' + x.g] = T; }
  if (T % 500 === 0 || VERB && T % 100 === 0) {
    const tot = E.empireTotals(st), ci = E.campInfo(st);
    console.log(`h${T} (${(T / 24).toFixed(0)}g) col ${colonies().length} score ${E.score(st)} fl ${Math.round(E.valueOf(tot.fleet) / 1e3)}k def ${Math.round(E.valueOf(tot.def) / 1e3)}k m/h ${Math.round(tot.rate.m)} kills ${st.stats.kills} raid ok/ko ${st.stats.raidsRepelled}/${st.stats.raidsLost} out ${Object.keys(st.outposts).length} lib ${ci.gs.map(x => x.lib ? 'Y' : x.left).join('/')} tech ${Object.values(st.tech).reduce((a, b) => a + b, 0)} evts ${st.stats.events}`);
  }
}
const ci = E.campInfo(st);
console.log(`FINE h${T} (${(T / 24).toFixed(0)} giorni) vittoria: ${st.camp.won != null ? 'sì, punteggio ' + st.camp.final : 'no'} · liberate: ${JSON.stringify(firstAt)} · colonie ${colonies().length} · kills ${st.stats.kills} · raid ok/ko ${st.stats.raidsRepelled}/${st.stats.raidsLost} · lootIn ${Math.round((st.stats.lootIn || 0) / 1e6)}M lootOut ${Math.round((st.stats.lootOut || 0) / 1e6)}M · ms ${Date.now() - t0}`);
console.log("home", JSON.stringify(home().b), JSON.stringify(home().res), JSON.stringify(E.rates(st,home()).f));
console.log("tech", JSON.stringify(st.tech), 'cmd', st.planets.filter(p => p.cmd).map(p => p.cmd.t + p.cmd.lv).join(','), 'trades', st.stats.trades || 0, 'events', st.stats.events || 0);
if (VERB) { const pl = home(); console.log(JSON.stringify(pl.bq), chooseBuild(pl, true), JSON.stringify(E.rates(st, pl).ph), E.fieldsOf(pl), E.usedFields(pl)); }
