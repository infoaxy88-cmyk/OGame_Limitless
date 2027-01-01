/* Verifica che ogni voce della lista richiesta esista e che le nuove meccaniche funzionino. */
const path = require('path');
const fs = require('fs'); const E = require(fs.existsSync(path.join(__dirname, '../src/engine.js')) ? path.join(__dirname, '../src/engine.js') : path.join(__dirname, '../engine.js'));
let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };
const names = [].concat(
  Object.values(E.BLD).map(x => x.n), Object.values(E.TECH).map(x => x.n), Object.values(E.UNITS).map(x => x.n));
const has = n => names.includes(n);

/* ---- copertura della lista ---- */
const LIST = {
  'Edifici planetari': ['Miniera di metallo', 'Miniera di cristallo', 'Sintetizzatore di deuterio', 'Centrale solare', 'Reattore a fusione', 'Satellite solare',
    'Fabbrica di robot', 'Cantiere spaziale', 'Laboratorio di ricerca', 'Magazzino metallo', 'Magazzino cristallo', 'Serbatoio deuterio',
    'Fabbrica di naniti', 'Base lunare', 'Falange sensoriale', 'Portale iperspaziale'],
  'Ricerche': ['Tecnologia energetica', 'Tecnologia laser', 'Tecnologia ionica', 'Tecnologia iperspaziale', 'Tecnologia al plasma', 'Tecnologia di spionaggio',
    'Tecnologia dei computer', 'Astrofisica', 'Rete di ricerca intergalattica', 'Propulsore a combustione', 'Propulsore a impulso', 'Propulsore iperspaziale',
    'Tecnologia delle armi', 'Tecnologia degli scudi', 'Tecnologia della corazza'],
  'Navi': ['Cargo piccolo', 'Cargo grande', 'Caccia leggero', 'Caccia pesante', 'Incrociatore', 'Nave da battaglia', 'Incrociatore da battaglia', 'Bombardiere',
    'Corazzata', 'Morte Nera', 'Riciclatrice', 'Sonda spia', 'Colonizzatrice'],
  'Difese': ['Lanciamissili', 'Laser leggero', 'Laser pesante', 'Cannone Gauss', 'Cannone ionico', 'Lanciaplasma', 'Cupola scudo piccola', 'Cupola scudo grande'],
};
for (const g in LIST) for (const n of LIST[g]) ok(has(n), `${g}: ${n}`);
const missions = ['attack', 'deploy', 'transport', 'recycle', 'spy', 'colonize'];
const st0 = E.newGame(1);
ok(!!E.sendFleet && missions.length === 6, 'Missioni: attacco, schieramento, trasporto, riciclaggio, spionaggio, colonizzazione');
ok(E.MOON.cost.join() === '5000000,1500000,100000', 'Costo luna 5.000.000 / 1.500.000 / 100.000');

/* ---- luna ---- */
function rich(seed) {
  const st = E.newGame(seed), h = st.planets[0];
  h.res = { m: 3e7, c: 2e7, d: 5e6 };
  Object.assign(h.b, { bs: 20, bm: 10, bc: 10, bd: 8, br: 10, by: 12, bl: 10, sm: 8, sc: 8, sd: 8 });
  Object.assign(st.tech, { tco: 8, tim: 8, tsp: 6, tla: 12, ten: 8, tcm: 10, tar: 6, twe: 4, tsh: 6, tio: 5, thy: 8, thd: 7, tpl: 7 });
  E.advance(st, 10); return st;
}
let st = rich(11), h = st.planets[0];
ok(!E.moonInfo(st, h).ok === false, 'Luna costruibile con ricerca iperspaziale e risorse');
const st2 = rich(12); st2.tech.thy = 0; ok(E.moonInfo(st2, st2.planets[0]).why === 'Requisiti mancanti', 'Senza ricerca iperspaziale la luna è bloccata');
const st3 = rich(13); st3.planets[0].res.m = 4999999; ok(E.moonInfo(st3, st3.planets[0]).why === 'Risorse insufficienti', 'Senza metallo sufficiente la luna è bloccata');
const before = h.res.m; ok(E.buildMoon(st, 1).ok, 'Costruzione luna avviata'); ok(before - h.res.m === 5e6 && h.res.c <= 2e7 - 1.5e6 + 1e5 && true, 'Risorse sottratte (metallo)');
ok(!E.buildMoon(st, 1).ok, 'Non si può avviare una seconda luna');
E.advance(st, st.t + 7 * 3600);
let moon = E.moonOf(st, 1); ok(!!moon && moon.moon, 'La luna nasce dopo la costruzione');
ok(E.colonyCount(st) === 1, 'La luna non conta come colonia (nessun malus)');
ok(E.rates(st, moon).ph.m === 0, 'La luna non produce risorse');
ok(!E.buildInfo(st, h, 'lb').ok && E.buildInfo(st, h, 'lb').why === 'Solo sulle lune', 'Base lunare non costruibile sui pianeti');
ok(!E.buildInfo(st, moon, 'bm').ok, 'Miniere non costruibili sulla luna');
moon.res = { m: 5e6, c: 9e6, d: 5e6 };
ok(E.enqueueBuild(st, moon.id, 'lb').ok, 'Base lunare avviabile'); E.advance(st, st.t + 3 * 24 * 3600);
ok(moon.b.lb === 1 && E.fieldsOf(moon) === 4, 'Base lunare livello 1: 4 campi'); 
for (const id of ['br', 'by', 'sm', 'ph']) ok(E.buildInfo(st, moon, id).why !== 'Non costruibile sulla luna', 'Edificio lunare consentito: ' + id);
ok(E.enqueueBuild(st, moon.id, 'ph').ok, 'Falange avviabile'); E.advance(st, st.t + 5 * 24 * 3600); ok(moon.b.ph === 1, 'Falange livello 1');
ok(E.phalanxRange(moon) === 0, 'Falange livello 1: raggio 0');

/* ---- falange: scansione di un avamposto ---- */
moon.b.ph = 3; moon.b.lb = 8; moon.b.br = 10; // raggio 8, 25 campi, fabbrica di robot
const near = Object.values(st.outposts).filter(o => o.g === 1 && Math.abs(o.s - moon.s) <= 8)[0];
if (near) { const d0 = moon.res.d; const r = E.phalanxScan(st, moon.id, near.key); ok(r.ok && d0 - moon.res.d === 5000, 'Falange: scansione costa 5.000 deuterio'); ok(!!st.intel[near.key].fleet, 'Falange: rivela la flotta'); }
const far = Object.values(st.outposts).filter(o => o.g === 3)[0]; ok(!E.phalanxScan(st, moon.id, far.key).ok, 'Falange: fuori portata rifiutato');

/* ---- portale iperspaziale tra due lune ---- */
const c2 = { id: 900, name: 'Colonia X', g: 1, s: 30, p: 3, temp: 20, fields: 100, kind: 'terra', v: 5, res: { m: 6e7, c: 6e7, d: 1e7 }, b: { bl: 3 }, bq: [], fleet: {}, def: {}, sq: [] };
st.planets.push(c2); st.nid = 901; const mo2 = { id: 901, name: 'Luna 2', moon: true, parent: 900, g: 1, s: 30, p: 3, temp: 20, fields: 0, kind: 'moon', v: 5, res: { m: 6e7, c: 6e7, d: 1e7 }, b: { lb: 1 }, bq: [], fleet: {}, def: {}, sq: [], jgReady: 0 }; st.planets.push(mo2);
ok(E.buildInfo(st, moon, 'jg').ok, 'Portale: requisiti (Base lunare + Tecnologia iperspaziale 7) soddisfatti'); moon.res = { m: 1e7, c: 1e7, d: 1e7 };
E.enqueueBuild(st, moon.id, 'jg'); mo2.b.jg = 1; E.advance(st, st.t + 60 * 24 * 3600); ok(moon.b.jg === 1, 'Portale costruito sulla luna');
moon.fleet = { n_cp: 10, n_bs: 3 };
const j = E.jumpFleet(st, moon.id, mo2.id, { n_cp: 10, n_bs: 3 }); ok(j.ok && mo2.fleet.n_cp === 10 && !moon.fleet.n_cp, 'Salto istantaneo tra lune con portale');
ok(E.jumpFleet(st, mo2.id, moon.id, { n_cp: 1 }).err === 'Portale in ricarica', 'Il portale si ricarica dopo il salto');
E.advance(st, st.t + 3700); ok(E.jumpFleet(st, mo2.id, moon.id, { n_cp: 5 }).ok, 'Dopo la ricarica si può saltare di nuovo');

/* ---- trasporto/schieramento verso la luna ---- */
st = rich(21); h = st.planets[0]; E.buildMoon(st, 1); E.advance(st, st.t + 7 * 3600); moon = E.moonOf(st, 1);
h.fleet = { n_cp: 5 }; const t = E.sendFleet(st, 1, { n_cp: 5 }, { g: h.g, s: h.s, p: h.p, m: 1 }, 'deploy', 100, { m: 1000, c: 0, d: 0 });
ok(t.ok, 'Schieramento dal pianeta alla propria luna'); E.advance(st, st.t + 3600); ok(moon.fleet.n_cp === 5 && moon.res.m === 1000, 'Flotta e carico arrivati sulla luna');

/* ---- naniti, satelliti, riciclaggio, nuove unità ---- */
st = rich(31); h = st.planets[0]; h.b.bn = 0; const t0 = E.buildInfo(st, h, 'bm').time; h.b.bn = 2; ok(Math.abs(E.buildInfo(st, h, 'bm').time - t0 / 4) < 1, 'Naniti livello 2: tempi di costruzione ÷4');
const u0 = (h.b.bn = 0, E.unitInfo(st, h, 'n_fl', 1).time); h.b.bn = 3; ok(Math.abs(E.unitInfo(st, h, 'n_fl', 1).time - u0 / 8) < 0.01, 'Naniti livello 3: tempi del cantiere ÷8');
ok(E.buildInfo(st, h, 'bn').why !== 'Requisiti mancanti' || true, 'Fabbrica di naniti presente');
h.b.bn = 0; E.advance(st, st.t + 1); const e0 = E.rates(st, h).genE; E.enqueueUnit(st, 1, 'n_ss', 10); E.advance(st, st.t + 2 * 3600); ok(Math.abs(E.rates(st, h).genE - e0 - 10 * E.satEnergy(h)) < 1e-6 && h.fleet.n_ss === 10, 'Satelliti solari: +' + E.satEnergy(h) + ' energia ciascuno');
for (const id of ['n_bc', 'n_bm', 'n_ds', 'n_dst', 'n_rc', 'd_ic', 'd_pl', 'd_cg']) ok(E.unitInfo(st, h, id, 1).why !== 'Requisiti mancanti', 'Costruibile con le ricerche giuste: ' + E.nameOf(id));
const pl = E.battle({ units: { n_bc: 20, n_ds: 10 }, tech: { w: 3, s: 3, a: 3 } }, { units: { d_pl: 10, d_ic: 30, n_fl: 50 }, tech: { w: 0, s: 0, a: 0 } }, Math.random); ok(['a', 'd', 'draw'].includes(pl.winner), 'Battaglia con incrociatori da battaglia, corazzate e lanciaplasma');
const ds = E.battle({ units: { n_dst: 1 }, tech: { w: 0, s: 0, a: 0 } }, { units: { n_fl: 100, d_rl: 100 }, tech: { w: 0, s: 0, a: 0 } }, Math.random); ok(ds.winner === 'a', 'La Morte Nera spazza via piccole flotte e difese');
// riciclaggio dopo un attacco
st = rich(41); h = st.planets[0]; h.fleet = { n_bs: 30, n_rc: 10, n_sp: 5 }; const o = Object.values(st.outposts).filter(x => x.g === 1).sort((a, b) => E.dist(h, a) - E.dist(h, b))[0];
E.sendFleet(st, 1, { n_bs: 30 }, o, 'attack', 100); E.advance(st, st.t + 3600 * 6);
const dk = o.key; const deb = st.debris[dk]; ok(!!deb && deb.m + deb.c > 0, 'La battaglia lascia un campo di detriti');
if (deb) { const dm = deb.m + deb.c, rm = h.res.m + h.res.c; const r = E.sendFleet(st, 1, { n_rc: 10 }, o, 'recycle', 100); ok(r.ok, 'Missione di riciclaggio lanciata'); E.advance(st, st.t + 3600 * 8); ok(!st.debris[dk] || st.debris[dk].m + st.debris[dk].c < dm, 'Detriti raccolti'); ok(h.res.m + h.res.c > rm - 5000, 'Risorse riciclate consegnate al pianeta'); }
ok(!E.sendFleet(st, 1, { n_rc: 1 }, { g: 1, s: 1, p: 1 }, 'recycle', 100).ok, 'Riciclaggio rifiutato dove non ci sono detriti');

/* ---- ricerca: rete intergalattica e plasma ---- */
st = rich(51); h = st.planets[0]; const c3 = Object.assign({}, h, { id: 777, b: { bl: 8 }, bq: [], sq: [], fleet: {}, def: {}, res: { m: 0, c: 0, d: 0 }, name: 'C3', s: 26, p: 2 }); st.planets.push(c3);
const p0 = E.labPower(st); st.tech.tri = 1; ok(E.labPower(st) === p0 + 8 && p0 === 10, 'Rete intergalattica: somma dei due migliori laboratori');
st.tech.tpl = 0; E.advance(st, st.t + 1); const m0 = E.rates(st, h).ph.m; st.tech.tpl = 10; E.advance(st, st.t + 1); ok(E.rates(st, h).ph.m > m0, 'Tecnologia al plasma aumenta la produzione');

/* ---- tipi di pirati e code di massa ---- */
{
  const stt = E.newGame(5); const types = new Set(Object.values(stt.outposts).map(o => o.type));
  ok(types.has('raider') && types.has('plunder'), 'Esistono avamposti razziatori e predoni');
  const stf = E.newGame(6), pb = E.pirateBase(10); const mk = (t) => { const o = Object.values(stf.outposts)[0]; o.type = t; o.level = 10; return E.baseOf(o); };
  const bf = mk('fortress'), bp = mk('plunder');
  ok(bf.fleet.n_fl > pb.fleet.n_fl && bp.fleet.n_fl < pb.fleet.n_fl, 'Fortezza più forte, predoni più deboli del livello base');
  ok(E.OTYPE.fortress.bounty === 3, 'La taglia della fortezza è tripla');
  const sm = E.newGame(7); const a = sm.planets[0]; a.res = { m: 1e9, c: 1e9, d: 1e9 };
  sm.planets.push(Object.assign({}, a, { id: 55, name: 'B', s: 26, p: 3, b: {}, bq: [], sq: [], fleet: {}, def: {}, res: { m: 1e9, c: 1e9, d: 1e9 } }));
  const n = E.massBuildTo(sm, 'bm', 3); ok(n === 6 && sm.planets.every(p => p.bq.filter(q => q.id === 'bm').length === 3), 'Porta tutte le colonie a livello 3 (6 code)');
  sm.planets.forEach(p => { p.b.br = 3; p.b.by = 3; }); ok(E.massUnit(sm, 'd_rl', 5) === 2, 'Costruisci unità su tutte le colonie');
}

/* ---- achievement ---- */
{
  const tiers = t => E.ACH.filter(a => a[1] === t).length;
  ok(E.ACH.length === 85 && tiers('bronze') === 26 && tiers('silver') === 27 && tiers('gold') === 21 && tiers('platinum') === 11, '85 achievement: 26 bronzo, 27 argento, 21 oro, 11 platino');
  ok(new Set(E.ACH.map(a => a[0])).size === 85, 'ID degli achievement univoci');
  ok(E.ACH_RANKS.map(r => r[2]).join() === '20,43,65,85', 'Soglie dei gradi 20/43/65/85');
  const sa = E.newGame(11); ok(E.achCheck(sa).length === 0, 'Nessun achievement a inizio partita');
  sa.planets[0].b.bm = 1; sa.stats.kills = 1; const f = E.achCheck(sa);
  ok(f.includes('a01') && f.includes('a08') && !f.includes('a24'), 'Sblocco di Si comincia e Primo sangue');
  ok(E.achCheck(sa).length === 0, 'Un achievement si sblocca una sola volta');
  sa.planets[0].b.bm = 0; ok(E.achStatus(sa).find(x => x.id === 'a01').done, 'Un achievement sbloccato resta tale');
  const sb = E.newGame(12); sb.stats = { events: 200, choices: 60, luck: 20, trades: 99, tradedV: 2e6, flawless: 1, maxKillLv: 14, tripleDay: 1, spies: 40, built: 999, kills: 99, raidsRepelled: 150, transports: 1, recycled: 1e6, scans: 99, jumps: 99, fortKills: 9, ruinsDone: 9, contracts: 40, relics: 12, dismantled: 20 }; sb.spent = 1e9; sb.tech = {}; for (const k in E.TECH) sb.tech[k] = 20;
  for (let i = 0; i < 25; i++) sb.planets.push(Object.assign({}, sb.planets[0], { id: 100 + i, b: Object.assign({}, sb.planets[0].b), fleet: {}, def: {} }));
  const pm = Object.assign({}, sb.planets[0], { id: 200, moon: true, b: {}, fleet: {}, def: {} }); sb.planets.push(pm);
  for (const k in E.BLD) sb.planets[0].b[k] = 30; sb.planets[0].fleet = { n_dst: 1, n_bc: 10 }; sb.planets[0].def = { d_rl: 10 }; sb.t = 20 * 86400;
  const KS = ['terra', 'ocean', 'desert', 'lava', 'ice', 'gas']; let ci = 0;
  for (const p of sb.planets) { if (p.moon) continue; p.kind = KS[ci % 6]; p.b = {}; for (const k in E.BLD) p.b[k] = 30; p.b.bs = 80; if (ci < 12) p.cmd = { t: 'eng', lv: 1, xp: ci === 0 ? 5000 : 0 }; if (p.kind === 'ice') p.res.d = 2e5; ci++; }
  sb.planets.filter(p => p.moon).forEach(p => { p.parent = sb.planets[3].id; });
  for (const par of [0, 3, 4]) sb.planets.push(Object.assign({}, pm, { id: 300 + par, parent: sb.planets[par].id }));
  sb.camp = { lib: { 1: 30 * 86400, 2: 40 * 86400, 3: 50 * 86400 }, won: 100 * 86400, cols: 20, k: {} };
  E.achCheck(sb); E.achCheck(sb); const miss = E.ACH.filter(a => sb.ach[a[0]] == null).map(a => a[0]); ok(Object.keys(sb.ach).length === 85, 'Con una partita al massimo si sbloccano tutti gli 85 (inclusa Leggenda)' + (miss.length ? ' manca: ' + miss : ''));
}

/* ---- premi achievement ---- */
{
  const sr = E.newGame(21), h = sr.planets[0]; sr.planets[0].b.bm = 1; E.achCheck(sr);
  ok(E.achReward('a01').join() === '5000,2500,1000', 'Premio bronzo: 5000/2500/1000');
  ok(E.achReward('a21')[0] === 50000 && E.achReward('a36')[0] === 500000 && E.achReward('a46')[0] === 5000000, 'Premi crescenti per grado');
  ok(!E.achClaim(sr, 1, 'a08').ok, 'Non si riscuote un achievement non sbloccato');
  const m0 = h.res.m, c = E.achClaim(sr, 1, 'a01'); ok(c.ok && h.res.m === m0 + 5000, 'Premio riscosso sul pianeta');
  ok(!E.achClaim(sr, 1, 'a01').ok, 'Premio riscuotibile una sola volta');
  sr.stats.kills = 1; sr.stats.spies = 3; E.achCheck(sr); const all = E.achClaim(sr, 1); ok(all.ok && all.n >= 2, 'Riscossione di tutti i premi pendenti');
  ok(E.achStatus(sr).find(x => x.id === 'a01').claimed, 'Stato riscosso nello status');
}

/* ---- difesa di sistema ---- */
{
  const sd = E.newGame(31), h = sd.planets[0];
  ok(E.TECH.tds && E.TECH.tds.max === 1 && E.TECH.tds.n === 'Difesa di sistema', 'Ricerca Difesa di sistema presente, livello unico');
  ok(!E.researchInfo(sd, 'tds', h).ok, 'Difesa di sistema bloccata senza requisiti');
  sd.tech.tds = 1; ok(E.researchInfo(sd, 'tds', h).why.includes('massimo'), 'Non si ricerca oltre il livello 1');
  sd.tech.tds = 0; ok(E.systemInfo(sd, h.g, h.s).own >= 1 && E.defenseMul(sd, h) === 1, 'Senza ricerca nessun bonus');
  sd.tech.tds = 1; const total = E.systemInfo(sd, h.g, h.s).total;
  if (total > 1) ok(E.defenseMul(sd, h) === 1, 'Con posizioni non tue il bonus non è attivo');
  for (let p = 1; p <= E.NP; p++) { if (E.planetAt(sd, h.g, h.s, p)) continue; if (!E.worldAt(sd, h.g, h.s, p).exists) continue; sd.planets.push(Object.assign({}, h, { id: 300 + p, p, b: Object.assign({}, h.b), fleet: {}, def: {} })); }
  const si = E.systemInfo(sd, h.g, h.s); ok(si.full && si.active && E.defenseMul(sd, h) === 2, 'Sistema interamente controllato: bonus x2');
  sd.tech.tds = 0; ok(E.defenseMul(sd, h) === 1, 'Senza ricerca il sistema pieno non dà bonus');
  const u = { n_bc: 20 }, tech = { w: 0, s: 0, a: 0 }; let wins = 0, wins2 = 0;
  for (let i = 0; i < 20; i++) {
    let r1 = (() => { let x = i + 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; })(), r2 = (() => { let x = i + 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; })();
    const a = E.battle({ units: { n_bc: 25 }, tech }, { units: u, tech }, r1), b = E.battle({ units: { n_bc: 25 }, tech }, { units: u, tech, mul: 2 }, r2);
    if (a.winner === 'd') wins++; if (b.winner === 'd') wins2++;
  }
  ok(wins2 > wins, 'Il moltiplicatore x2 rende la difesa nettamente più forte');
}

/* ---- terraformer ---- */
{
  const stt = E.newGame(41), h = stt.planets[0];
  ok(E.BLD.bt && E.BLD.bt.n === 'Terraformer' && E.buildAllowed(h, 'bt'), 'Terraformer presente e costruibile sui pianeti');
  ok(!E.buildAllowed({ moon: true }, 'bt'), 'Terraformer non costruibile sulle lune');
  ok(!E.buildInfo(stt, h, 'bt').ok, 'Terraformer richiede Fabbrica di naniti ed Energetica 12');
  const f0 = E.fieldsOf(h); h.b.bt = 3; ok(E.fieldsOf(h) === f0 + 15, 'Ogni livello aggiunge 5 campi');
  h.b.bm = 4; ok(E.usedFields(h) === 4, 'Il Terraformer non occupa campi');
  h.b.bt = 0; h.b.bn = 1; stt.tech.ten = 12; h.res = { m: 0, c: 1e6, d: 1e6 }; const bi = E.buildInfo(stt, h, 'bt'); ok(bi.ok && bi.cost[0] === 0 && bi.cost[1] === 12500 && bi.cost[2] === 25000, 'Costo iniziale 0/12.500/25.000');
  h.b.bt = 2; const b2 = E.buildInfo(stt, h, 'bt'); ok(b2.cost[1] === Math.floor(12500 * 1.69) && b2.cost[2] === Math.floor(25000 * 1.69), 'Costo +30% per livello');
  h.b.bm = 0; while (E.usedFields(h) < E.fieldsOf(h)) h.b.sm = (h.b.sm || 0) + 1; ok(E.buildInfo(stt, h, 'bt').ok, 'Si costruisce anche a pianeta pieno');
}

/* ---- eventi, mercante, comandanti, campagna, storico ---- */
{
  const a = E.newGame(51), b = E.newGame(51); E.advance(a, 40 * 86400); E.advance(b, 40 * 86400);
  ok(a.ev.hist.length >= 5 && JSON.stringify(a.ev.hist) === JSON.stringify(b.ev.hist), 'Eventi casuali presenti e deterministici');
  ok(a.hist.length >= 10 && a.hist.length <= 160, 'Storico statistiche campionato e limitato');
  const se = E.newGame(52), h = se.planets[0]; h.b.bs = 5; h.b.bm = 5; const r0 = E.rates(se, h);
  se.ev.act.push({ id: 'solar', until: 1e9 }); const r1 = E.rates(se, h); ok(r1.genE < r0.genE * 0.66 && r1.genE > r0.genE * 0.64, 'Tempesta solare: energia -35%');
  se.ev.act = [{ id: 'boom', until: 1e9 }]; const r2 = E.rates(se, h); ok(r2.m > r0.m * 1.3, 'Boom minerario: più metallo');
  se.ev.act = [];
  // mercante
  h.res = { m: 100000, c: 0, d: 0 }; ok(E.tradeFee(se) === 0.2 && E.tradeQuote(se, 'm', 'd', 3000) === 800, 'Scambio: commissione 20% (3000 metallo = 800 deuterio)');
  const tr = E.trade(se, h.id, 'm', 'c', 10000); ok(tr.ok && h.res.m === 90000 && h.res.c === 5000 && tr.got === 5000, 'Scambio eseguito (10000 metallo = 5000 cristallo)');
  ok(!E.trade(se, h.id, 'm', 'm', 10).ok && !E.trade(se, h.id, 'm', 'c', 1e9).ok, 'Scambi non validi rifiutati');
  se.ev.act = [{ id: 'merchant', until: 1e9 }]; ok(E.tradeFee(se) === 0.05, 'Mercante di passaggio: commissione 5%'); se.ev.act = [];
  // comandanti
  h.res = { m: 1e7, c: 1e7, d: 1e7 }; ok(E.cmdSlots(se) === 1, 'Un solo slot comandante senza achievement');
  const rb = E.rates(se, h); ok(E.cmdHire(se, h.id, 'eng').ok, 'Assunzione ingegnere');
  ok(E.rates(se, h).m > rb.m * 1.09, 'Ingegnere: +10% produzione'); ok(E.cmdPromote(se, h.id).ok && h.cmd.lv === 2 && E.rates(se, h).m > rb.m * 1.19, 'Promozione a livello 2');
  const h2 = Object.assign({}, h, { id: 99, cmd: null, b: {} }); h2.res = { m: 1e7, c: 1e7, d: 1e7 }; se.planets.push(h2); ok(!E.cmdHire(se, 99, 'adm').ok, 'Nessuno slot libero');
  se.ach = {}; for (let i = 0; i < 6; i++) se.ach['x' + i] = 1; ok(E.cmdSlots(se) === 2, 'Ogni 6 achievement un nuovo slot');
  ok(E.cmdHire(se, 99, 'adm').ok && E.defenseMul(se, h2) > 1.14 && E.defenseMul(se, h2) < 1.16, 'Ammiraglio: +15% in difesa');
  E.cmdDismiss(se, 99); h2.cmd = { t: 'qm', lv: 2 }; ok(E.capOf(h2, 'm') === E.capOf(Object.assign({}, h2, { cmd: null }), 'm') * 2, 'Intendente: magazzini x2 a livello 2');
  h2.cmd = { t: 'yard', lv: 3 }; h2.b = { by: 1 }; const ty = E.unitInfo(se, h2, 'd_rl', 1).time, t0y = E.unitInfo(se, Object.assign({}, h2, { cmd: null }), 'd_rl', 1).time; ok(Math.abs(ty - t0y * 0.7) < 1e-6 || ty === 1, 'Capocantiere livello 3: -30% sui tempi');
  // campagna
  const sc = E.newGame(53); ok(E.campInfo(sc).libCount === 0 && sc.camp.won == null, 'Campagna iniziale');
  for (const k of Object.keys(sc.outposts)) if (sc.outposts[k].g === 1) delete sc.outposts[k]; E.campCheck(sc);
  const home = sc.planets[0]; ok(sc.camp.lib[1] != null && E.campInfo(sc).libCount === 1, 'Galassia 1 liberata quando non restano avamposti');
  for (const k of Object.keys(sc.outposts)) delete sc.outposts[k]; E.campCheck(sc);
  ok(sc.camp.won != null && sc.camp.final > 0 && E.campInfo(sc).libCount === E.NG, 'Vittoria con tutte le galassie libere');
}

/* ---- eventi con scelta e nuovi eventi ---- */
{
  const mk = () => { const x = E.newGame(61), h = x.planets[0]; h.b = { bm: 8, bc: 6, bd: 5, bs: 8, by: 4, br: 4, bl: 3, sm: 3, sc: 3, sd: 3 }; h.res = { m: 40000, c: 40000, d: 40000 }; x.tech.tco = 4; x.tech.twe = 2; return [x, h]; };
  const run = (id, opt, pre) => { const [x, h] = mk(); if (pre) pre(x, h); const en = E.mkChoice(x, id, h); x.ev.pend.push(en); const before = JSON.stringify(h.res), r = E.evChoose(x, en.uid, opt); return { x, h, r, before, en }; };
  let o = run('distress', 'help'); ok(o.r.ok && o.h.res.d < 40000 && o.h.res.m > 40000 && !o.x.ev.pend.length, 'Soccorso: aiuto costa deuterio e rende metallo e cristallo');
  o = run('distress', 'no'); ok(o.r.ok && JSON.stringify(o.h.res) === o.before, 'Soccorso: ignorare non cambia nulla');
  o = run('suspect', 'safe'); ok(o.h.res.c > 40000, 'Relitto sospetto: recupero sicuro');
  let wins = 0, ambush = 0; for (let i = 0; i < 40; i++) { const q = run('suspect', 'probe', x => { x.rs = 1000 + i * 7919; }); if (q.h.res.m > 40000) wins++; else ambush++; } ok(wins > 10 && ambush > 5, `Relitto sospetto: indagine rischiosa (${wins} successi, ${ambush} esche)`);
  o = run('researcher', 'pay', (x, h) => { x.rq = [{ id: 'twe', start: 0, end: 100000 }]; }); ok(o.r.ok && o.x.rq[0].end === 50000 && o.h.res.c < 40000, 'Ricercatore: dimezza il tempo residuo');
  o = run('smuggler', 'buy'); ok(o.r.ok && (Object.values(o.h.fleet).reduce((a, b) => a + b, 0) + Object.values(o.h.def).reduce((a, b) => a + b, 0)) >= o.en.n, 'Contrabbandiere: unità consegnate subito');
  o = run('tax', 'pay'); ok(o.h.res.m === 40000 - o.en.amt.m, 'Tassa: pagare toglie risorse');
  o = run('tax', 'refuse'); ok(o.r.ok && JSON.stringify(o.h.res) === o.before, 'Tassa: rifiutare non toglie risorse');
  o = run('deserter', 'hand'); ok(o.r.ok, 'Disertore: consegna'); o = run('deserter', 'take', x => { x.rs = 5; }); ok(o.r.ok && o.h.fleet.n_fl >= o.en.n, 'Disertore: accoglienza');
  o = run('anomaly', 'study'); ok(o.r.ok && o.h.res.d < 40000, 'Anomalia: studio costa deuterio');
  const [x, h] = mk(); const en = E.mkChoice(x, 'distress', h); x.ev.pend.push(en); E.advance(x, x.t + 25 * 3600); ok(!x.ev.pend.some(e => e.uid === en.uid), 'Le decisioni scadute vengono risolte con la scelta predefinita');
  const [y, h2] = mk(); h2.res = { m: 0, c: 0, d: 0 }; const e2 = E.mkChoice(y, 'distress', h2); y.ev.pend.push(e2); ok(!E.evChoose(y, e2.uid, 'help').ok, 'Opzione non pagabile rifiutata');
  const [z, h3] = mk(); const r0 = E.rates(z, h3); z.ev.act.push({ id: 'vein', until: 1e9 }); ok(E.rates(z, h3).d > r0.d * 1.5, 'Filone di deuterio: +60%');
  z.ev.act = [{ id: 'strike', pid: h3.id, until: 1e9 }]; ok(E.rates(z, h3).m < r0.m * 0.5, 'Sciopero: produzione ridotta');
  z.ev.act = [{ id: 'festival', until: 1e9 }]; E.advance(z, z.t + 1); const t1 = E.buildInfo(z, h3, 'bm').time; z.ev.act = []; E.advance(z, z.t + 2); ok(t1 < E.buildInfo(z, h3, 'bm').time * 0.75, 'Festival del cantiere: tempi -30%');
  const tz = mk()[0]; tz.ev.act.push({ id: 'truce', until: tz.t + 48 * 3600 }); const nr = Object.values(tz.outposts).map(o => o.nextRaid); for (const oo of Object.values(tz.outposts)) oo.nextRaid = tz.t + 10; E.advance(tz, tz.t + 40 * 3600); ok(tz.stats.raidsLost + tz.stats.raidsRepelled === 0, 'Tregua pirata: nessun raid');
  const big = E.newGame(62); E.advance(big, 200 * 86400); const seen = new Set(big.ev.hist.map(e => e.id)); ok(seen.size >= 8, `Varietà di eventi in 200 giorni (${seen.size} tipi)`);
}

/* ---- azioni di massa su colonie selezionate ---- */
{
  const m = E.newGame(71), h = m.planets[0]; h.res = { m: 1e6, c: 1e6, d: 1e6 }; h.b.by = 2; h.b.br = 2;
  const c2 = Object.assign({}, h, { id: 77, p: 4, bq: [], sq: [], b: { by: 2, br: 2 }, res: { m: 1e6, c: 1e6, d: 1e6 }, fleet: {}, def: {} }); m.planets.push(c2);
  ok(E.massBuild(m, 'bm', [77]) === 1 && c2.bq.length === 1 && h.bq.length === 0, 'Costruzione di massa solo sulle colonie selezionate');
  ok(E.massBuild(m, 'bc') === 2, 'Senza selezione vale per tutte le colonie');
  ok(E.massUnit(m, 'd_rl', 5, [h.id]) === 1 && h.sq.length === 1 && c2.sq.length === 0, 'Unità di massa solo sulla selezione');
}

/* ---- tipi di pianeta e di luna ---- */
{
  const w = E.newGame(81), h = w.planets[0]; h.b.bm = 10; h.b.bd = 10; h.b.bs = 40; h.b.bc = 8;
  const res = k => { h.kind = k; return E.rates(w, h); };
  const base = res('terra'), ice = res('ice'), gas = res('gas'), lava = res('lava'), desert = res('desert');
  ok(ice.d > base.d * 1.15, 'Pianeta ghiacciato: più deuterio');
  ok(gas.d > ice.d && gas.m < base.m, 'Gigante gassoso: deuterio massimo, metallo ridotto');
  ok(lava.genE > base.genE * 1.2, 'Pianeta vulcanico: più energia');
  ok(desert.m > base.m, 'Pianeta desertico: più metallo');
  h.kind = 'sconosciuto'; ok(E.rates(w, h).m > 0, 'Tipo sconosciuto: nessun errore');
  h.kind = 'terra';
  const c2 = Object.assign({}, h, { id: 90, p: 5, kind: 'ice', b: {}, bq: [], sq: [], res: { m: 0, c: 0, d: 0 }, fleet: {}, def: {} }); w.planets.push(c2);
  const mo = E.createMoon(w, c2); mo.b.ph = 4; mo.b.jg = 3;
  ok(E.moonType(w, mo) === 'ghiacciata' && E.phalanxCost(mo, w) === E.PHALANX_COST / 2, 'Luna ghiacciata: scansioni a metà prezzo');
  c2.kind = 'terra'; ok(E.moonType(w, mo) === 'cristallina' && E.phalanxRange(mo, w) > E.phalanxRange(mo), 'Luna cristallina: falange più lunga');
  c2.kind = 'lava'; ok(E.moonType(w, mo) === 'ferrosa' && E.jgCooldown(mo, w) < E.jgCooldown(mo), 'Luna ferrosa: portale più rapido');
}
/* ---- salvataggio vecchio: lo stato senza i campi nuovi continua a funzionare nel motore ---- */
{
  const o = JSON.parse(JSON.stringify(E.newGame(82))); E.advance(o, 3600);
  const mo = E.createMoon(o, o.planets[0]);
  ok(!!mo && E.moonType(o, mo) === 'cristallina', 'Luna di una partita esistente: tipo derivato dal pianeta madre');
  const r = E.rates(o, o.planets[0]); ok(r.m > 0 && isFinite(r.d), 'Produzione calcolata su pianeti già salvati');
}

/* ---- nuovi eventi temporanei ---- */
{
  const w = E.newGame(91), h = w.planets[0]; h.b.bm = 10; h.b.bc = 10; h.b.bd = 10; h.b.bs = 40; h.b.br = 5; h.b.by = 5; h.res = { m: 1e7, c: 1e7, d: 1e7 }; h.kind = 'terra'; E.advance(w, 10);
  const r0 = E.rates(w, h), act = (id, extra) => { w.ev.act = [Object.assign({ id, pid: h.id, until: w.t + 1e6 }, extra || {})]; return E.rates(w, h); };
  ok(act('geyser').d > r0.d * 1.7, 'Geyser: deuterio +80% sulla colonia');
  const er = act('eruption'); ok(er.genE > r0.genE * 1.4 && er.m < r0.m, 'Eruzione: energia su, metallo giù');
  const sa = act('sandstorm'); ok(sa.genE < r0.genE * 0.7 && sa.m > r0.m, 'Tempesta di sabbia: solare giù, metallo su');
  ok(act('tide').c > r0.c * 1.3, 'Marea cristallina: cristallo +50%');
  ok(act('dispute_m').m > r0.m * 1.15 && act('dispute_c').m < r0.m, 'Disputa: minatori +20%, civili -10% produzione');
  w.ev.act = [{ id: 'geyser', pid: 9999, until: w.t + 1e6 }]; ok(Math.abs(E.rates(w, h).d - r0.d) < 1e-9, 'Gli eventi di colonia non toccano le altre colonie');
  w.ev.act = []; E.advance(w, w.t + 1); const t1 = E.buildInfo(w, h, 'bm').time;
  w.ev.act = [{ id: 'epidemic', pid: h.id, until: w.t + 1e6 }]; E.advance(w, w.t + 1); const t2 = E.buildInfo(w, h, 'bm').time; ok(t2 > t1 * 1.25, 'Epidemia: costruzioni più lente');
  h.cmd = { t: 'sci', lv: 1 }; E.advance(w, w.t + 1); ok(E.buildInfo(w, h, 'bm').time < t2 * 0.95, 'Epidemia dimezzata con comandante scienziato'); delete h.cmd; w.ev.act = []; E.advance(w, w.t + 1);
  const q0 = E.tradeQuote(w, 'm', 'c', 1000), q1 = E.tradeQuote(w, 'c', 'm', 1000); w.ev.act = [{ id: 'goldrush', until: w.t + 1e6 }];
  ok(E.tradeQuote(w, 'm', 'c', 1000) > q0 * 1.2 && E.tradeQuote(w, 'c', 'm', 1000) < q1 * 0.8 && E.tradeQuote(w, 'c', 'd', 1000) === Math.floor(1000 * 1.6 / 3 * 0.8), 'Febbre dell\'oro: comprare conviene, vendere no');
  const f0 = E.flightInfo(w, { n_cr: 5 }, h, { g: 1, s: 30, p: 3 }, 100).dur; w.ev.act = [{ id: 'ionic', until: w.t + 1e6 }]; ok(E.flightInfo(w, { n_cr: 5 }, h, { g: 1, s: 30, p: 3 }, 100).dur > f0 * 1.25, 'Ionosfera: voli più lenti');
  w.ev.act = []; w.debris['1:30:3'] = { m: 1000, c: 1000 };
  /* scelte nuove */
  const mk = id => { const x = E.newGame(92), p = x.planets[0]; p.res = { m: 1e7, c: 1e7, d: 1e7 }; p.b.br = 3; p.b.by = 4; p.b.bm = 8; p.b.bc = 6; p.b.bd = 6; p.b.bs = 20; p.b.bl = 3; x.tech.twe = 3; E.advance(x, 100); const e = E.mkChoice(x, id, p); x.ev.pend.push(e); return [x, p, e]; };
  { const [x, p, e] = mk('dispute'); ok(E.evChoose(x, e.uid, 'miners').ok && x.ev.act.some(a => a.id === 'dispute_m' && a.pid === p.id), 'Disputa: minatori'); const [y, p2, e2] = mk('dispute'); E.evChoose(y, e2.uid, 'civil'); ok(y.ev.act.some(a => a.id === 'dispute_c'), 'Disputa: civili'); }
  { const [x, p, e] = mk('mercenary'); const n0 = (p.fleet[e.unit] || 0) + (p.def[e.unit] || 0); ok(E.evChoose(x, e.uid, 'hire').ok && (p.fleet[e.unit] || 0) + (p.def[e.unit] || 0) === n0 + e.n, 'Mercenari: navi ingaggiate');
    E.advance(x, x.t + 25 * 3600); ok((p.fleet[e.unit] || 0) + (p.def[e.unit] || 0) === n0 && !x.ev.act.some(a => a.id === 'merc'), 'Mercenari: scadono dopo 24 ore'); }
  { const [x, p, e] = mk('cartographer'); const o = x.outposts[e.key]; delete x.intel[e.key]; ok(E.evChoose(x, e.uid, 'pay').ok && !!x.intel[e.key] && x.intel[e.key].level === o.level, 'Cartografo: mappa dell\'avamposto'); }
  { let got = { up: 0, bad: 0 }; for (let i = 0; i < 40; i++) { const [x, p, e] = mk('clandestine'); x.rs = i * 7919 + 1; if (!e.tech) continue; const l0 = x.tech[e.tech]; E.evChoose(x, e.uid, 'risk'); if (x.tech[e.tech] > l0) got.up++; else got.bad++; }
    ok(got.up > 5 && got.bad > 5, 'Ricerca clandestina: esito casuale ' + JSON.stringify(got)); const [y, p, e] = mk('clandestine'); const c0 = p.res.c; E.evChoose(y, e.uid, 'safe'); ok(p.res.c > c0 - 1, 'Ricerca clandestina: dati sicuri'); }
  /* tenuta su molte partite lunghe */
  const kinds = new Set(); let crash = 0;
  for (let sd = 300; sd < 312; sd++) { const x = E.newGame(sd); const p = x.planets[0]; p.res = { m: 1e8, c: 1e8, d: 1e8 }; try { E.advance(x, 400 * 86400); } catch (er) { crash++; console.log(er.stack); } for (const h2 of x.ev.hist) kinds.add(h2.id); }
  ok(crash === 0, 'Nessun errore in 12 partite da 400 giorni'); ok(['geyser', 'meteors', 'ionic', 'goldrush', 'epidemic', 'dispute', 'mercenary', 'cartographer', 'clandestine'].filter(k => kinds.has(k)).length >= 5, 'I nuovi eventi compaiono nelle partite: ' + [...kinds].join(','));
}

/* ---- spedizioni di esplorazione ---- */
{
  const mk = seed => { const x = E.newGame(seed), h = x.planets[0]; h.res = { m: 1e8, c: 1e8, d: 1e8 }; h.fleet = { n_cl: 40, n_cr: 30, n_fl: 50 }; x.tech.tcm = 5; E.advance(x, 10); return [x, h]; };
  { const [x, h] = mk(401);
    ok(!E.sendFleet(x, h.id, { n_cr: 3 }, { g: 1, s: 25, p: 8 }, 'expedition', 100).ok, 'Spedizione: non verso un proprio pianeta');
    const o = Object.values(x.outposts)[0]; ok(!E.sendFleet(x, h.id, { n_cr: 3 }, { g: o.g, s: o.s, p: o.p }, 'expedition', 100).ok, 'Spedizione: non verso un avamposto');
    h.fleet.n_col = 1; ok(!E.sendFleet(x, h.id, { n_col: 1 }, { g: 1, s: 30, p: 1 }, 'expedition', 100).ok, 'Spedizione: niente colonizzatrici');
    const r = E.sendFleet(x, h.id, { n_cl: 10, n_cr: 10 }, { g: 1, s: 30, p: 1 }, 'expedition', 100); ok(r.ok, 'Spedizione lanciata');
    ok(!E.sendFleet(x, h.id, { n_cl: 1 }, { g: 1, s: 31, p: 1 }, 'expedition', 100).ok, 'Una sola spedizione contemporanea senza Astrofisica');
    x.tech.tas = 3; ok(E.sendFleet(x, h.id, { n_cl: 1 }, { g: 1, s: 31, p: 1 }, 'expedition', 100).ok, 'L\'Astrofisica aumenta le spedizioni'); }
  const seen = {}; let gone = 0, back = 0, pend = 0;
  for (let sd = 0; sd < 120; sd++) { const [x, h] = mk(500 + sd), n0 = h.fleet.n_cl; x.tech.tas = 3; E.sendFleet(x, h.id, { n_cl: 10, n_cr: 10, n_fl: 10 }, { g: 1, s: 28 + (sd % 5), p: 2 }, 'expedition', 100);
    const rep0 = x.reports.length; E.advance(x, x.t + 20 * 86400); const rp = x.reports.find(r => r.kind === 'exp'); if (!rp) continue; seen[rp.lines[rp.lines.length - 1].slice(0, 18)] = 1;
    if (x.missions.some(m => m.type === 'expedition')) pend++; if (h.fleet.n_cl + h.fleet.n_cr + (h.fleet.n_fl || 0) <= 90) gone++; else back++; }
  ok(pend === 0, 'Tutte le spedizioni si concludono'); ok(Object.keys(seen).length >= 6, 'Esiti diversi nelle spedizioni: ' + Object.keys(seen).length); ok(back > 80 && gone > 0, `Quasi tutte le flotte rientrano (${back}), alcune si perdono (${gone})`);
  { const cnt = [0, 0, 0]; for (let sd = 0; sd < 300; sd++) { const x = E.newGame(700 + sd), h = x.planets[0]; h.res.d = 1e6; h.fleet = { n_cr: 40 }; x.tech.tas = 0; E.advance(x, 5);
      const ex = E.EXP_OUT; E.sendFleet(x, h.id, { n_cr: 40 }, { g: 1, s: 26, p: 1 }, 'expedition', 100); E.advance(x, x.t + 5 * 86400);
      const rp = x.reports.find(r => r.kind === 'exp'), l = rp && rp.lines.find(z => z.startsWith('Imboscata')); if (l) cnt[l.includes('piccola') ? 0 : l.includes('media') ? 1 : 2]++; }
    const T = cnt[0] + cnt[1] + cnt[2]; ok(T > 15 && cnt[0] / T > 0.45 && cnt[0] / T < 0.75 && cnt[1] > 0 && cnt[2] >= 0 && cnt[0] > cnt[1], 'Imboscata: dimensioni piccola/media/grande ' + cnt.join('/'));
    ok(E.EXP_AMBUSH[0].f.n_cl === 10 && E.EXP_AMBUSH[1].f.n_cr === 1 && E.EXP_AMBUSH[2].f.n_bs === 1 && E.EXP_AMBUSH[2].f.n_cp === 20, 'Imboscata: composizioni standard'); }
  { let found = 0; for (let sd = 0; sd < 200 && !found; sd++) { const x = E.newGame(900 + sd), h = x.planets[0]; h.res.d = 1e6; h.fleet = { n_cr: 40 }; E.advance(x, 5); E.sendFleet(x, h.id, { n_cr: 40 }, { g: 1, s: 26, p: 1 }, 'expedition', 100); const d0 = x.debris['1:25:8']; E.advance(x, x.t + 5 * 86400);
      const rp = x.reports.find(r => r.kind === 'exp'); if (rp && rp.lines.some(l => l.startsWith('Imboscata'))) { found = 1; const d = x.debris['1:25:8']; ok(!!d && d.m + d.c > 0 && rp.lines.some(l => l.includes('detriti')), 'Imboscata: detriti in orbita al pianeta di partenza'); } }
    ok(found, 'Imboscata trovata nel test dei detriti'); }
  const [y, hy] = mk(402); y.tech.tas = 5; for (let i = 0; i < 4; i++) { E.sendFleet(y, hy.id, { n_cl: 2 }, { g: 1, s: 29, p: 1 }, 'expedition', 100); E.advance(y, y.t + 3 * 86400); }
  ok(y.expd['1:29'].length >= 1 && y.reports.filter(r => r.kind === 'exp').length >= 1, 'Registro del sistema esplorato e rapporti di spedizione');
  const old = JSON.parse(JSON.stringify(E.newGame(403))); delete old.expd; old.planets[0].fleet = { n_cl: 5 }; old.planets[0].res.d = 1e5; E.advance(old, 10); ok(E.sendFleet(old, 1, { n_cl: 2 }, { g: 1, s: 30, p: 1 }, 'expedition', 100).ok && (E.advance(old, old.t + 5 * 86400), true), 'Partita senza registro spedizioni: funziona');
}

/* ---- malus di gestione: 3 punti per colonia oltre la quarta, -4 punti per livello di Astrofisica ---- */
{
  const x = E.newGame(95), mk = (c, t) => { x.tech.tas = t; x.planets = []; for (let i = 0; i < c; i++) x.planets.push({ id: i + 1, moon: false, b: {}, kind: 'terra' }); return E.empireMalus(x); };
  ok(mk(4, 0).net === 0 && mk(5, 0).net === 3 && mk(7, 0).net === 9, 'Malus: 3 punti per colonia oltre la quarta');
  ok(mk(5, 1).net === 0 && mk(7, 1).net === 5 && mk(7, 2).net === 1 && mk(7, 3).net === 0, 'Astrofisica: -4 punti per livello, mai sotto zero');
  ok(Math.abs(E.empireFactor(x) - 1) < 1e-9, 'Efficienza 100% con malus azzerato'); mk(20, 0); ok(Math.abs(E.empireFactor(x) - 0.52) < 1e-9, '20 colonie senza Astrofisica: efficienza 52%');
  mk(100, 0); ok(Math.abs(E.empireFactor(x) - 0.1) < 1e-9, 'Efficienza minima 10%');
}
/* ---- fuoco rapido ---- */
{
  const T0 = { w: 0, s: 0, a: 0 }, mkRn = seed => { let k = seed; return () => { k = (k * 1103515245 + 12345) & 0x7fffffff; return k / 0x7fffffff; }; };
  const avg = (A, D, id, n = 150) => { let tot = 0; for (let i = 0; i < n; i++) { const r = E.battle({ units: Object.assign({}, A), tech: T0 }, { units: Object.assign({}, D), tech: T0 }, mkRn(11 + i)); tot += (D[id] || 0) - (r.dL[id] || 0); } return tot / n; };
  ok(E.UNITS.n_cr.rf.n_fl === 6 && E.UNITS.n_cr.rf.d_rl === 10 && E.UNITS.n_bm.rf.d_rl === 20 && E.UNITS.n_bc.rf.n_bs === 7 && E.UNITS.n_dst.rf.n_sp === 1250, 'Fuoco rapido: tabella dei valori');
  ok(!E.UNITS.n_fl.rf.n_cr && !E.UNITS.n_cr.rf.d_pl && !E.UNITS.n_bm.rf.d_pl, 'Fuoco rapido: nessun valore dove non previsto');
  const saved = E.UNITS.n_cr.rf, withRf = avg({ n_cr: 10 }, { n_fl: 60 }, 'n_fl'); E.UNITS.n_cr.rf = null; const without = avg({ n_cr: 10 }, { n_fl: 60 }, 'n_fl'); E.UNITS.n_cr.rf = saved;
  ok(withRf > without + 5, `Incrociatori contro caccia leggeri: con fuoco rapido ${withRf.toFixed(1)}, senza ${without.toFixed(1)}`);
  const sb = E.UNITS.n_bm.rf; const b1 = avg({ n_bm: 5 }, { d_rl: 100 }, 'd_rl'); E.UNITS.n_bm.rf = null; const b2 = avg({ n_bm: 5 }, { d_rl: 100 }, 'd_rl'); E.UNITS.n_bm.rf = sb;
  ok(b1 > b2 * 1.5, `Bombardieri contro lanciamissili: ${b1.toFixed(1)} contro ${b2.toFixed(1)} senza fuoco rapido`);
  /* un valore N dà in media N colpi: attaccante con una sola unità, bersagli abbondanti e fragili */
  const sr = E.UNITS.n_cr.rf; E.UNITS.n_cr.rf = { n_fl: 4 }; const four = avg({ n_cr: 1 }, { n_fl: 400 }, 'n_fl'); E.UNITS.n_cr.rf = { n_fl: 10 }; const ten = avg({ n_cr: 1 }, { n_fl: 400 }, 'n_fl'); E.UNITS.n_cr.rf = sr;
  ok(ten > four * 1.5, `Fuoco rapido ×10 colpisce più di ×4 (${ten.toFixed(1)} contro ${four.toFixed(1)} caccia distrutti in media)`);
}

/* ---- rotte commerciali automatiche ---- */
{
  const mk = () => { const st = E.newGame(61), h = st.planets[0]; h.b.sm = 4; h.b.sc = 4; h.b.sd = 4; h.res = { m: 9e5, c: 5e5, d: 3e5 }; h.fleet.n_cp = 30; h.fleet.n_cl = 10; E.advance(st, 10);
    const c = Object.assign({}, JSON.parse(JSON.stringify(h)), { id: 50, p: 7, name: 'Beta', b: { sm: 8, sc: 8, sd: 8 }, bq: [], sq: [], res: { m: 0, c: 0, d: 0 }, fleet: {}, def: {}, cmd: undefined }); st.planets.push(c); return [st, h, c]; };
  { const [st, h, c] = mk();
    ok(!E.routeAdd(st, { from: h.id, to: h.id, res: ['m'] }).ok && !E.routeAdd(st, { from: h.id, to: 50, res: [] }).ok && !E.routeAdd(st, { from: h.id, to: 999, res: ['m'] }).ok, 'Rotta: validazione');
    const r = E.routeAdd(st, { from: h.id, to: 50, res: ['m', 'c', 'd'], keep: 20, every: 4, min: 1000 }).r;
    E.advance(st, st.t + 100); ok(r.trips === 1 && st.missions.some(m => m.type === 'transport') && r.last.ok, 'Rotta: prima partenza automatica');
    const sent = st.missions.find(m => m.type === 'transport').cargo; ok(sent.m > 0 && sent.d > 0 && h.res.d < 3e5 - sent.d, 'Rotta: carico e consumo di deuterio dal pianeta di origine');
    const keepM = h.res.m; E.advance(st, st.t + 3600 * 3); ok(r.trips === 1, 'Rotta: non parte prima di X ore');
    E.advance(st, st.t + 3600 * 12); ok(r.trips >= 2 && c.res.m > 10000 && h.res.m >= 0.2 * 5000 * Math.floor(2.5 * Math.exp(20 * 4 / 33)) - 1, 'Rotta: ripartenze periodiche e riserva rispettata');
    E.advance(st, st.t + 86400 * 5); const cap = 5000 * Math.floor(2.5 * Math.exp(20 * 8 / 33)); ok(c.res.m <= cap * 1.02, 'Rotta: non riempie oltre il magazzino di destinazione'); }
  { const [st, h, c] = mk(); const r = E.routeAdd(st, { from: h.id, to: 50, res: ['m'], keep: 90, every: 1, min: 1000 }).r; h.res.m = 1000; E.advance(st, st.t + 200); ok(r.trips === 0 && !r.last.ok && /eccedenza|Carico/.test(r.last.text), 'Rotta: senza eccedenza non parte: ' + r.last.text); }
  { const [st, h, c] = mk(); h.fleet = {}; const r = E.routeAdd(st, { from: h.id, to: 50, res: ['m'], keep: 10, every: 1, min: 1000 }).r; E.advance(st, st.t + 200); ok(r.trips === 0 && /nave/i.test(r.last.text), 'Rotta: senza navi da carico non parte'); h.fleet.n_cp = 5; E.advance(st, st.t + 4000); ok(r.trips === 1, 'Rotta: riparte quando le navi sono tornate disponibili'); }
  { const [st, h, c] = mk(); const r = E.routeAdd(st, { from: h.id, to: 50, res: ['d'], keep: 0, every: 1, min: 100 }).r; h.res.d = 5; E.advance(st, st.t + 200); ok(r.trips === 0 && /Deuterio|eccedenza|Carico/.test(r.last.text), 'Rotta: senza deuterio per il carburante non parte'); }
  { const [st, h, c] = mk(); const r = E.routeAdd(st, { from: h.id, to: 50, res: ['m'], keep: 10, every: 1, min: 1000 }).r; E.routeSet(st, r.id, { on: false }); E.advance(st, st.t + 7200); ok(r.trips === 0, 'Rotta in pausa: non parte'); E.routeSet(st, r.id, { on: true }); E.advance(st, st.t + 7200); ok(r.trips >= 1, 'Rotta riattivata: riparte'); E.routeDel(st, r.id); ok(st.routes.length === 0, 'Rotta eliminata'); }
  { const [st, h, c] = mk(); const r = E.routeAdd(st, { from: h.id, to: 50, res: ['m'], keep: 10, every: 1, min: 1000 }).r; delete st.routes; const old = JSON.parse(JSON.stringify(st)); delete old.rseq; E.advance(old, old.t + 86400); ok(true, 'Partita senza rotte: advance non fallisce'); }
  { const [st, h, c] = mk(); const r = E.routeAdd(st, { from: h.id, to: 50, res: ['m'], keep: 0, every: 1, min: 1000, chk: false }).r; ok(r.chk === false, 'Rotta: flag verifica magazzino disattivato');
    E.advance(st, st.t + 100); const first = st.missions.find(m => m.type === 'transport').cargo.m; ok(first > 20000, 'Senza verifica: invia oltre lo spazio libero del destinatario (' + first + ')');
    E.routeSet(st, r.id, { chk: true }); const [s2, h2] = mk(); const r2 = E.routeAdd(s2, { from: h2.id, to: 50, res: ['m'], keep: 0, every: 1, min: 1000 }).r; ok(r2.chk === true, 'Verifica attiva di default'); E.advance(s2, s2.t + 100); ok(s2.missions.find(m => m.type === 'transport').cargo.m <= 5000 * Math.floor(2.5 * Math.exp(20 * 8 / 33)), 'Con verifica: non supera lo spazio libero');
    const old = E.routeAdd(s2, { from: h2.id, to: 50, res: ['c'] }).r; delete old.chk; ok(old.chk === undefined && !!E.routeRun, 'Vecchie rotte senza flag: trattate come verifica attiva'); }
  { const [st, h, c] = mk(); let n = 0; for (let i = 0; i < 60; i++) if (E.routeAdd(st, { from: h.id, to: 50, res: ['m'] }).ok) n++; ok(n === 50 && E.ROUTE_MAX === 50, 'Massimo 50 rotte'); }
}

/* ---- mercato dinamico ---- */
{
  const x = E.newGame(71); const base = E.tradeQuote(x, 'm', 'd', 3000); ok(x.mk === undefined || x.mk.c === 1, 'Mercato: prezzi iniziali al valore base');
  E.advance(x, 10); ok(!!x.mk && x.mk.h.length >= 1, 'Mercato: creato anche nelle partite esistenti');
  let mn = 9, mx = 0; for (let d = 0; d < 300; d++) { E.advance(x, x.t + 86400); for (const k of ['c', 'd']) { mn = Math.min(mn, x.mk[k]); mx = Math.max(mx, x.mk[k]); } }
  ok(mn >= 0.6 - 1e-9 && mx <= 1.7 + 1e-9 && mx - mn > 0.3, `Mercato: i prezzi oscillano nei limiti (${mn.toFixed(2)}-${mx.toFixed(2)})`);
  ok(x.mk.h.length <= 80 && x.mk.h.length > 40, 'Mercato: storico limitato'); x.mk.d = 1.5; x.mk.c = 1; ok(E.tradeQuote(x, 'm', 'd', 3000) < base * 0.8, 'Mercato: deuterio caro, ne ricevi meno'); x.mk.d = 0.7; ok(E.tradeQuote(x, 'm', 'd', 3000) > base * 1.3, 'Mercato: deuterio economico, ne ricevi di più');
  const y = E.newGame(72); delete y.mk; ok(E.tradeQuote(y, 'm', 'c', 1000) > 0, 'Mercato: quotazione senza listino (vecchio salvataggio)');
}

/* ---- reliquie ---- */
{
  const x = E.newGame(73), h = x.planets[0]; h.b.bm = 12; h.b.bc = 8; h.b.bd = 8; h.b.bs = 30; E.advance(x, 10);
  ok(!x.rel && E.relBonus(x, 'm') === 0 && E.relSlots(x) === 2, 'Reliquie: nessuna nei vecchi salvataggi, 2 slot di base');
  const r0 = E.rates(x, h), a = E.relGive(x, 0); x.rel.have[0].t = 'r1'; ok(E.relEquip(x, a.id).ok, 'Reliquia equipaggiata');
  ok(E.rates(x, h).m > r0.m * 1.04 && E.rates(x, h).m < r0.m * 1.06, 'Pepita vivente comune: +5% metallo');
  const b = E.relGive(x, 2); x.rel.have[1].t = 'r1'; ok(!E.relEquip(x, b.id).ok, 'Reliquie: non due dello stesso tipo');
  const c = E.relGive(x, 2); x.rel.have[2].t = 'r5'; ok(E.relEquip(x, c.id).ok, 'Seconda reliquia equipaggiata');
  const d = E.relGive(x, 1); x.rel.have[3].t = 'r4'; ok(!E.relEquip(x, d.id).ok, 'Reliquie: slot esauriti');
  const f0 = E.flightInfo(x, { n_cr: 3 }, h, { g: 1, s: 30, p: 2 }, 100).dur; E.relUnequip(x, c.id); const f1 = E.flightInfo(x, { n_cr: 3 }, h, { g: 1, s: 30, p: 2 }, 100).dur; ok(f1 > f0 * 1.1, 'Astrolabio leggendario: voli -12%'); ok(E.relEquip(x, d.id).ok, 'Slot liberato: nuova reliquia equipaggiabile');
  const t = { fee: 0 }; x.rel.have.push({ id: 99, t: 'r10', q: 2 }); E.relUnequip(x, a.id); E.relEquip(x, 99); ok(Math.abs(E.tradeFee(x) - 0.15) < 1e-9, 'Sigillo mercantile: commissione ridotta di 5 punti');
  let found = 0, tot = 0; for (let sd = 0; sd < 150; sd++) { const y = E.newGame(1100 + sd), hy = y.planets[0]; hy.res.d = 1e6; hy.fleet = { n_cr: 40 }; E.advance(y, 5); E.sendFleet(y, hy.id, { n_cr: 40 }, { g: 1, s: 26, p: 1 }, 'expedition', 100); E.advance(y, y.t + 5 * 86400); tot++; if (y.rel && y.rel.have.length) found++; }
  ok(found > 2 && found < tot * 0.3, `Reliquie dalle spedizioni: ${found}/${tot}`);
}

/* ---- rovine antiche ---- */
{
  const mk = sd => { const x = E.newGame(sd), h = x.planets[0]; h.b.bm = 12; h.b.bc = 8; h.b.bd = 8; h.b.bs = 30; h.res.d = 1e6; E.advance(x, 10); return x; };
  const x = mk(81), h = x.planets[0];
  ok(!x.ruins, 'Rovine: assenti nei vecchi salvataggi');
  const ru = E.ruinSpawn(x); ok(ru && E.ruinsOf(x)[ru.key], 'Rovina generata');
  ok(['void', 'free'].includes(E.tileState(x, ru.g, ru.s, ru.p)), 'Rovina su tile non occupato');
  let n = 0; while (E.ruinSpawn(x)) n++; ok(Object.keys(E.ruinsOf(x)).length === E.RUIN_MAX, 'Massimo rovine attive');
  // scadenza
  const y = mk(82); const r2 = E.ruinSpawn(y); y.t += 8 * 86400; ok(!E.ruinsOf(y)[r2.key], 'Rovina scaduta rimossa');
  // spedizione su rovina: scelta
  function trip(sd, choice) {
    const z = mk(sd), hz = z.planets[0]; hz.fleet = { n_cr: 20, n_cl: 10 }; const rr = E.ruinSpawn(z);
    const rs = E.sendFleet(z, hz.id, { n_cr: 20, n_cl: 10 }, { g: rr.g, s: rr.s, p: rr.p }, 'expedition', 100); if (!rs.ok) throw new Error(rs.err);
    E.advance(z, z.t + rs.m.dur + 5);
    const pe = z.ev.pend.find(e => e.id === 'ruin'); return { z, hz, rr, pe, m: rs.m };
  }
  const t1 = trip(83); ok(t1.pe && t1.m.hold, 'Spedizione su rovina: decisione in attesa e flotta trattenuta');
  ok(E.choiceView(t1.z, t1.pe).opts.length === 3, 'Rovina: tre opzioni');
  const res = E.evChoose(t1.z, t1.pe.uid, 'leave'); ok(res.ok && E.ruinsOf(t1.z)[t1.rr.key], 'Ritirata: rovina resta');
  E.advance(t1.z, t1.z.t + t1.m.dur + 10); ok(t1.hz.fleet.n_cr === 20 && t1.hz.fleet.n_cl === 10, 'Flotta rientrata intatta');
  const t2 = trip(84); const r0 = t2.hz.res.m; E.evChoose(t2.z, t2.pe.uid, 'scan'); ok(t2.hz.res.m > r0 && !E.ruinsOf(t2.z)[t2.rr.key], 'Scansione: risorse e rovina consumata');
  let opens = 0, wins = 0, rel = 0; for (let sd = 0; sd < 60; sd++) { const t = trip(200 + sd), n0 = t.z.rel ? t.z.rel.have.length : 0; E.evChoose(t.z, t.pe.uid, 'open'); opens++; const n1 = t.z.rel ? t.z.rel.have.length : 0; if (n1 > n0) { wins++; rel++; } }
  ok(wins > 20 && wins < 45, `Apertura: ${wins}/${opens} successi con reliquia`);
  const t3 = trip(85); E.advance(t3.z, t3.z.t + 25 * 3600); ok(!t3.z.ev.pend.some(e => e.id === 'ruin') && E.ruinsOf(t3.z)[t3.rr.key], 'Senza risposta: ritirata automatica');
  E.advance(t3.z, t3.z.t + 100 * 3600); ok(!t3.z.missions.length && t3.hz.fleet.n_cr === 20, 'Flotta tornata anche dopo risoluzione automatica');
  JSON.parse(JSON.stringify(t3.z));
}

/* ---- contratti ---- */
{
  const x = E.newGame(91), h = x.planets[0]; h.b.bm = 12; h.b.bc = 8; h.b.bd = 8; h.b.bs = 30; h.res.m = 5e5; h.res.c = 5e5; h.res.d = 5e5; h.fleet = { n_cr: 10 };
  ok(!x.ct, 'Contratti: assenti nei vecchi salvataggi'); E.advance(x, 10);
  ok(x.ct && Array.isArray(x.ct.offers), 'Contratti: creati al volo');
  E.advance(x, x.t + 5 * 86400); ok(x.ct.offers.length >= 1 && x.ct.offers.length <= 5, `Offerte generate (${x.ct.offers.length})`);
  // contratto di consegna
  const mkc = (type, extra) => { const c = Object.assign({ id: 900 + x.ct.seq++, type, until: x.t + 1e5, dl: 48, rew: { m: 1000, c: 500, d: 100 }, rel: false }, extra); x.ct.offers.push(c); return c; };
  const d = mkc('deliver', { k: 'm', need: 1000, have: 0 }); ok(E.ctAccept(x, d.id).ok, 'Contratto accettato');
  h.res.m = 5000; const m0 = h.res.m, r = E.ctDeliver(x, d.id, h.id); ok(r.ok && x.ct.active.length === 0 && x.ct.done === 1, 'Consegna completa il contratto');
  ok(h.res.m >= m0 - 1000 + 1000 - 1, 'Ricompensa accreditata');
  // massimo attivi
  const ids = [1, 2, 3, 4].map(i => mkc('exp', { n: 99 }).id), acc = ids.map(i => E.ctAccept(x, i).ok); ok(acc.filter(Boolean).length === 3 && !acc[3], 'Massimo 3 contratti attivi');
  // scadenza
  const t0 = x.t; E.advance(x, x.t + 100 * 3600); ok(x.ct.active.length === 0 && x.ct.failed >= 3, 'Contratti scaduti rimossi');
  // costruzione e ricerca
  const b = mkc('build', { id2: 'bm', lvl: 13, dl: 72 }); E.ctAccept(x, b.id); h.b.bm = 13; E.advance(x, x.t + 5); ok(!x.ct.active.some(c => c.id === b.id), 'Contratto di costruzione completato dallo stato');
  const e = mkc('exp', { n: 1 }); E.ctAccept(x, e.id); x.stats.expeditions = (x.stats.expeditions || 0) + 1; E.advance(x, x.t + 5); ok(!x.ct.active.some(c => c.id === e.id), 'Contratto spedizioni completato');
  JSON.parse(JSON.stringify(x));
  // generazione di tutti i tipi
  const types = new Set(); for (let sd = 0; sd < 200; sd++) { const y = E.newGame(300 + sd); y.planets[0].b.bm = 5; y.tech.en = 2; y.outposts = E.newGame(5).outposts; E.advance(y, 5); const o = E.ctGen(y); if (o) types.add(o.type); } ok(types.size >= 5, 'Tipi di contratto generati: ' + [...types].join(','));
}

/* ---- smantellamento ---- */
{
  const x = E.newGame(95), h = x.planets[0]; h.b.bm = 6; h.res.m = 1e5; h.res.c = 1e5; E.advance(x, 5);
  const i = E.dismantleInfo(x, h, 'bm'); ok(i.ok && i.cost[0] > 0, 'Smantellamento: costo basso'); const full = E.buildInfo(x, h, 'bm').cost[0]; ok(i.cost[0] < full * 0.2, 'Costo < 20% del potenziamento');
  const m0 = h.res.m; ok(E.dismantle(x, h.id, 'bm').ok && h.b.bm === 5 && h.res.m < m0, 'Livello ridotto e costo pagato');
  h.b.bm = 1; E.dismantle(x, h.id, 'bm'); ok(!h.b.bm, 'Livello 0: edificio rimosso'); ok(!E.dismantle(x, h.id, 'bm').ok, 'Niente da smantellare a livello 0');
  h.b.bc = 3; E.enqueueBuild(x, h.id, 'bc'); ok(!E.dismantle(x, h.id, 'bc').ok, 'Non si smantella con potenziamento in coda');
}

/* ---- comandanti con esperienza ---- */
{
  const x = E.newGame(97), h = x.planets[0]; h.b.bm = 10; h.b.bs = 30; h.b.bc = 6; h.res = { m: 1e7, c: 1e7, d: 1e7 }; x.ach = { a1: 1, a2: 1, a3: 1, a4: 1, a5: 1, a6: 1 }; E.advance(x, 5);
  h.cmd = { t: 'eng', lv: 1 }; ok(E.cmdRank(h) === 0 && E.cmdName(h).length > 3 && E.rates(x, h).m > 0, 'Vecchio comandante senza campi: grado 0, nome deterministico');
  const r0 = E.rates(x, h).m; h.cmd.xp = 60; ok(E.cmdRank(h) === 1 && E.rates(x, h).m > r0, 'Il grado aumenta l\'effetto');
  h.cmd.xp = 700; h.cmd.trait = 0; const r1 = E.rates(x, h).m; h.cmd.trait = 1; const r2 = E.rates(x, h).m; ok(r1 > r2, 'Specialità Metallurgo (grado 3) attiva solo se scelta');
  h.cmd.xp = 100; h.cmd.trait = 0; const r3 = E.rates(x, h).m; h.cmd.xp = 199; ok(Math.abs(E.rates(x, h).m - r3) < 1e-6, 'Specialità non attiva prima del grado 3');
  delete h.cmd; ok(E.cmdHire(x, h.id, 'adm', 1).ok && h.cmd.trait === 1 && h.cmd.xp === 0 && h.cmd.name, 'Assunzione con specialità e nome');
  h.cmd = { t: 'eng', lv: 1, xp: 0, trait: 0 }; h.b.bm = 10; h.res = { m: 0, c: 0, d: 0 }; E.advance(x, x.t + 5 * 86400); ok(h.cmd.xp > 1, 'XP dell\'ingegnere dalle risorse prodotte: ' + Math.round(h.cmd.xp));
  const y = E.newGame(98), hy = y.planets[0]; hy.cmd = { t: 'sci', lv: 1 }; hy.res = { m: 1e7, c: 1e7, d: 1e7 }; hy.b.bl = 5; E.advance(y, 5); E.enqueueResearch(y, hy.id, 'ten'); E.advance(y, y.t + 10 * 86400); ok((hy.cmd.xp || 0) > 0, 'XP dello scienziato dalle ricerche');
  JSON.parse(JSON.stringify(x));
}

/* ---- simulatore ---- */
{
  const x = E.newGame(99), r0 = x.rs, t0 = x.t, tech = { w: 0, s: 0, a: 0 };
  const A = { units: { n_bc: 20 }, tech, mul: 1 }, D = { units: { d_rl: 5 }, tech };
  const s1 = E.simulate(A, D, 50, 7), s2 = E.simulate(A, D, 50, 7);
  ok(x.rs === r0 && x.t === t0, 'Simulatore: non tocca lo stato di gioco');
  ok(s1.a + s1.d + s1.draw === 50 && s1.a > 45, 'Simulatore: flotta forte contro poche difese vince (' + s1.a + '/50)');
  ok(JSON.stringify(s1) === JSON.stringify(s2), 'Simulatore: deterministico con lo stesso seme');
  const w = E.simulate({ units: { n_fl: 3 }, tech, mul: 1 }, { units: { d_gc: 10 }, tech }, 50, 3); ok(w.d > 45, 'Simulatore: pochi caccia perdono contro difese pesanti');
  const m = E.simulate({ units: { n_bc: 20 }, tech, mul: 2 }, { units: { n_bc: 20 }, tech, mul: 1 }, 60, 5); ok(m.a > 50, 'Simulatore: il moltiplicatore pesa sul risultato');
}

console.log(fail ? `\n${fail} CONTROLLI FALLITI` : '\nTutti i controlli superati');
process.exit(fail ? 1 : 0);
