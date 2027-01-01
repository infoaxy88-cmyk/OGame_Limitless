/* Frontiera stellare - motore di gioco (nessuna dipendenza dal DOM) */
(function (root) {
'use strict';
const H = 3600, NG = 3, NS = 50, NP = 15;
const RES = ['m', 'c', 'd'];
const RN = { m: 'Metallo', c: 'Cristallo', d: 'Deuterio' };

/* ------------------------------ dati ------------------------------ */
const BLD = {
  bm: { n: 'Miniera di metallo', b: [60, 15, 0], f: 1.5, d: 'Estrae metallo. Consuma energia.' },
  bc: { n: 'Miniera di cristallo', b: [48, 24, 0], f: 1.6, d: 'Estrae cristallo. Consuma energia.' },
  bd: { n: 'Sintetizzatore di deuterio', b: [225, 75, 0], f: 1.5, d: 'Produce deuterio, il carburante. Rende di più nei pianeti freddi.' },
  bs: { n: 'Centrale solare', b: [75, 30, 0], f: 1.5, d: 'Produce energia per le miniere.' },
  bf: { n: 'Reattore a fusione', b: [900, 360, 180], f: 1.8, d: 'Molta energia, ma brucia deuterio.', req: { bd: 5, ten: 3 } },
  br: { n: 'Fabbrica di robot', b: [400, 120, 200], f: 2, d: 'Accelera le costruzioni del pianeta.' },
  by: { n: 'Cantiere spaziale', b: [400, 200, 100], f: 2, d: 'Costruisce navi e difese. Più livelli, più velocità.', req: { br: 2 } },
  bl: { n: 'Laboratorio di ricerca', b: [200, 400, 200], f: 2, d: 'Sblocca e accelera le ricerche (conta il livello più alto).' },
  sm: { n: 'Magazzino metallo', b: [1000, 0, 0], f: 2, d: 'Aumenta la capacità di metallo.' },
  sc: { n: 'Magazzino cristallo', b: [1000, 500, 0], f: 2, d: 'Aumenta la capacità di cristallo.' },
  sd: { n: 'Serbatoio deuterio', b: [1000, 1000, 0], f: 2, d: 'Aumenta la capacità di deuterio.' },
  bn: { n: 'Fabbrica di naniti', b: [1000000, 500000, 100000], f: 2, d: 'Ogni livello dimezza i tempi di costruzione di edifici, navi e difese del pianeta.', req: { br: 10, tcm: 10 } },
  bt: { n: 'Terraformer', b: [0, 12500, 25000], f: 1.3, d: 'Solo pianeti. Ogni livello aggiunge 5 campi edificabili e non occupa un campo.', req: { bn: 1, ten: 12 } },
  lb: { n: 'Base lunare', b: [20000, 40000, 20000], f: 2, d: 'Solo lune. Ogni livello aggiunge 3 campi alla luna.' },
  ph: { n: 'Falange sensoriale', b: [20000, 40000, 20000], f: 2, d: 'Solo lune. Scansiona gli avamposti pirata entro (livello² − 1) sistemi. Ogni scansione costa 5.000 deuterio.', req: { lb: 1 } },
  jg: { n: 'Portale iperspaziale', b: [2000000, 4000000, 2000000], f: 2, d: 'Solo lune. Sposta una flotta all\'istante verso un\'altra luna con portale. Poi si ricarica per circa un\'ora.', req: { lb: 1, thy: 7 } },
};
const TECH = {
  ten: { n: 'Tecnologia energetica', b: [0, 800, 400], f: 2, d: 'Rende più efficiente la fusione.', req: { bl: 1 } },
  tla: { n: 'Tecnologia laser', b: [200, 100, 0], f: 2, d: 'Base per armi a energia.', req: { bl: 1, ten: 2 } },
  twe: { n: 'Tecnologia delle armi', b: [800, 200, 0], f: 2, d: '+10% attacco per livello.', req: { bl: 4 } },
  tsh: { n: 'Tecnologia degli scudi', b: [200, 600, 0], f: 2, d: '+10% scudi per livello.', req: { bl: 6, ten: 3 } },
  tar: { n: 'Tecnologia della corazza', b: [1000, 0, 0], f: 2, d: '+10% struttura per livello.', req: { bl: 2 } },
  tco: { n: 'Propulsore a combustione', b: [400, 0, 600], f: 2, d: '+10% velocità alle navi a combustione.', req: { bl: 1, ten: 1 } },
  tim: { n: 'Propulsore a impulso', b: [2000, 4000, 600], f: 2, d: '+20% velocità alle navi a impulso.', req: { bl: 2, ten: 1, tco: 2 } },
  tsp: { n: 'Tecnologia di spionaggio', b: [200, 1000, 200], f: 2, d: 'Le sonde ottengono rapporti più dettagliati.', req: { bl: 3 } },
  tcm: { n: 'Tecnologia dei computer', b: [0, 400, 600], f: 2, d: '+1 slot flotta per livello.', req: { bl: 1 } },
  tas: { n: 'Astrofisica', b: [4000, 8000, 4000], f: 1.75, d: 'Sottrae 4 punti per livello al malus di gestione dell\'impero (3 punti per ogni colonia oltre la quarta).', req: { bl: 3, tsp: 4, tim: 3 } },
  tio: { n: 'Tecnologia ionica', b: [1000, 300, 100], f: 2, d: 'Sblocca cannone ionico e bombardiere.', req: { bl: 4, ten: 4, tla: 5 } },
  thy: { n: 'Tecnologia iperspaziale', b: [0, 4000, 2000], f: 2, d: 'Sblocca le lune, il portale iperspaziale e le navi più avanzate.', req: { bl: 7, ten: 5, tsh: 5 } },
  tpl: { n: 'Tecnologia al plasma', b: [2000, 4000, 1000], f: 2, d: 'Sblocca il lanciaplasma. Per livello: +1% metallo, +0,66% cristallo, +0,33% deuterio.', req: { bl: 5, ten: 8, tla: 10, tio: 5 } },
  tds: { n: 'Difesa di sistema', b: [1500000, 3000000, 1500000], f: 2, max: 1, d: '+100% ad attacco, scudi e struttura di navi e difese in un sistema in cui tutti i pianeti sono tuoi.', req: { bl: 10, tas: 6, tsh: 6, tar: 6, twe: 6 } },
  thd: { n: 'Propulsore iperspaziale', b: [10000, 20000, 6000], f: 2, d: '+30% velocità alle navi a iperspazio.', req: { bl: 7, thy: 3 } },
  tri: { n: 'Rete di ricerca intergalattica', b: [240000, 400000, 160000], f: 2, d: 'Collega i laboratori: la ricerca usa la somma dei migliori (livello + 1) laboratori.', req: { bl: 10, tcm: 8, thy: 8 } },
};
const SHIP = {
  n_sp: { n: 'Sonda spia', cost: [0, 1000, 0], sp: 100000, cg: 0, fu: 1, atk: 0.01, sh: 0.01, drive: 'tco', req: { by: 3, tco: 3, tsp: 2 }, d: 'Spiano gli avamposti senza combattere.' },
  n_cl: { n: 'Cargo piccolo', cost: [2000, 2000, 0], sp: 5000, cg: 5000, fu: 10, atk: 5, sh: 10, drive: 'tco', req: { by: 2, tco: 2 }, d: 'Trasporta risorse.' },
  n_cp: { n: 'Cargo grande', cost: [6000, 6000, 0], sp: 7500, cg: 25000, fu: 50, atk: 5, sh: 25, drive: 'tco', req: { by: 4, tco: 2 }, d: 'Grande capacità di carico.' },
  n_fl: { n: 'Caccia leggero', cost: [3000, 1000, 0], sp: 12500, cg: 50, fu: 20, atk: 50, sh: 10, drive: 'tco', req: { by: 1, tco: 1 }, d: 'Economico, buono contro le sonde.' },
  n_fp: { n: 'Caccia pesante', cost: [6000, 4000, 0], sp: 10000, cg: 100, fu: 75, atk: 150, sh: 25, drive: 'tim', req: { by: 3, tar: 2, tim: 2 }, d: 'Corazzato e letale.' },
  n_cr: { n: 'Incrociatore', cost: [20000, 7000, 2000], sp: 15000, cg: 800, fu: 300, atk: 400, sh: 50, drive: 'tim', req: { by: 5, tim: 4, tla: 2, tio: 2 }, d: 'Spara a raffica contro caccia e lanciamissili.' },
  n_bs: { n: 'Nave da battaglia', cost: [45000, 15000, 0], sp: 10000, cg: 1500, fu: 500, atk: 1000, sh: 200, drive: 'tim', req: { by: 7, tim: 4 }, d: 'Il pilastro di ogni flotta.' },
  n_bc: { n: 'Incrociatore da battaglia', cost: [30000, 40000, 15000], sp: 10000, cg: 750, fu: 250, atk: 700, sh: 400, drive: 'thd', req: { by: 8, thd: 5, tla: 12 }, d: 'Veloce e letale contro cargo e navi medie.' },
  n_bm: { n: 'Bombardiere', cost: [50000, 25000, 15000], sp: 4000, cg: 500, fu: 700, atk: 1000, sh: 500, drive: 'tim', req: { by: 8, tim: 6, tio: 5 }, d: 'Specialista contro le difese planetarie.' },
  n_ds: { n: 'Corazzata', cost: [60000, 50000, 15000], sp: 5000, cg: 2000, fu: 1000, atk: 2000, sh: 500, drive: 'thd', req: { by: 9, thd: 6, thy: 5 }, d: 'Nave pesante da assalto.' },
  n_dst: { n: 'Morte Nera', cost: [5000000, 4000000, 1000000], sp: 100, cg: 1000000, fu: 1, atk: 200000, sh: 50000, drive: 'thd', req: { by: 12, thd: 7, thy: 6, tpl: 5 }, d: 'La nave definitiva. Lentissima, distrugge quasi tutto.' },
  n_rc: { n: 'Riciclatrice', cost: [10000, 6000, 2000], sp: 2000, cg: 20000, fu: 300, atk: 1, sh: 10, drive: 'tco', req: { by: 4, tco: 6, tsh: 2 }, d: 'Raccoglie i campi di detriti dopo le battaglie.' },
  n_col: { n: 'Colonizzatrice', cost: [10000, 20000, 10000], sp: 2500, cg: 7500, fu: 1000, atk: 50, sh: 100, drive: 'tim', req: { by: 4, tim: 3 }, d: 'Fonda una colonia. Il costo cresce con le colonie.' },
};
const DEF = {
  d_rl: { n: 'Lanciamissili', cost: [2000, 0, 0], atk: 80, sh: 20, req: { by: 1 }, d: 'Difesa di base.' },
  d_ll: { n: 'Laser leggero', cost: [1500, 500, 0], atk: 100, sh: 25, req: { by: 2, tla: 3, ten: 1 }, d: 'Buon rapporto costo/efficacia.' },
  d_hl: { n: 'Laser pesante', cost: [6000, 2000, 0], atk: 250, sh: 100, req: { by: 4, tla: 6, ten: 3 }, d: 'Struttura robusta.' },
  d_gc: { n: 'Cannone Gauss', cost: [20000, 15000, 2000], atk: 1100, sh: 200, req: { by: 6, twe: 3, ten: 6, tsh: 1 }, d: 'Devasta le navi pesanti.' },
  d_ic: { n: 'Cannone ionico', cost: [5000, 3000, 0], atk: 150, sh: 500, req: { by: 4, ten: 4, tio: 4 }, d: 'Scudo robusto contro le navi leggere.' },
  d_pl: { n: 'Lanciaplasma', cost: [50000, 50000, 30000], atk: 3000, sh: 300, req: { by: 8, tpl: 7 }, d: 'La difesa più potente contro le flotte.' },
  d_cu: { n: 'Cupola scudo piccola', cost: [10000, 10000, 0], atk: 1, sh: 2000, req: { by: 6, tsh: 2 }, max: 1, d: 'Assorbe i colpi. Una per pianeta.' },
  d_cg: { n: 'Cupola scudo grande', cost: [50000, 50000, 0], atk: 1, sh: 10000, req: { by: 6, tsh: 6 }, max: 1, d: 'Assorbe molti più colpi. Una per pianeta o luna.' },
};
const SAT = { n_ss: { n: 'Satellite solare', cost: [0, 2000, 500], sp: 0, cg: 0, fu: 0, atk: 1, sh: 1, drive: null, fixed: true, req: { by: 1 }, d: 'Produce energia in orbita. Non si muove ed è vulnerabile.' } };
const UNITS = {};
for (const id in SHIP) { const u = SHIP[id]; UNITS[id] = Object.assign({ id, kind: 'ship', hull: (u.cost[0] + u.cost[1]) / 10 }, u); }
for (const id in SAT) { const u = SAT[id]; UNITS[id] = Object.assign({ id, kind: 'ship', hull: (u.cost[0] + u.cost[1]) / 10 }, u); }
for (const id in DEF) { const u = DEF[id]; UNITS[id] = Object.assign({ id, kind: 'def', hull: (u.cost[0] + u.cost[1]) / 10, sp: 0, cg: 0, fu: 0 }, u); }
const RF = {
  n_cl: { n_sp: 5, n_ss: 5 }, n_cp: { n_sp: 5, n_ss: 5 }, n_fl: { n_sp: 5, n_ss: 5 }, n_fp: { n_cl: 3, n_sp: 5, n_ss: 5 },
  n_cr: { n_fl: 6, d_rl: 10, n_sp: 5, n_ss: 5 }, n_bs: { n_sp: 5, n_ss: 5 },
  n_bc: { n_cl: 3, n_cp: 3, n_fp: 4, n_cr: 4, n_bs: 7, n_sp: 5, n_ss: 5 },
  n_bm: { d_rl: 20, d_ll: 20, d_hl: 10, d_ic: 10, d_gc: 5, n_sp: 5, n_ss: 5 },
  n_ds: { n_bc: 2, d_ll: 10, n_sp: 5, n_ss: 5 },
  n_dst: { n_sp: 1250, n_ss: 1250, n_cl: 250, n_cp: 250, n_fl: 200, n_fp: 100, n_cr: 33, n_bs: 30, n_bc: 15, n_bm: 25, n_ds: 5, n_rc: 250, n_col: 250, d_rl: 200, d_ll: 200, d_hl: 100, d_gc: 50, d_ic: 100 },
};
for (const id in RF) UNITS[id].rf = RF[id];
const SHIP_IDS = Object.keys(SHIP), SAT_IDS = Object.keys(SAT), YARD_IDS = SHIP_IDS.concat(SAT_IDS), DEF_IDS = Object.keys(DEF);
const MOON = { cost: [5000000, 1500000, 100000], req: { thy: 1 }, time: 6 * 3600 };
const MOON_B = new Set(['br', 'by', 'sm', 'sc', 'sd', 'lb', 'ph', 'jg']), MOON_ONLY = new Set(['lb', 'ph', 'jg']);
const DRIVE_BONUS = { tco: 0.1, tim: 0.2, thd: 0.3 };
const PHALANX_COST = 5000;

function nameOf(id) { return (BLD[id] || TECH[id] || UNITS[id] || {}).n || (id === 'moon' ? 'Luna' : id); }

/* ------------------------------ utilità ------------------------------ */
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash4(a, b, c, d) { let h = (a | 0) * 374761393 + (b | 0) * 668265263 + (c | 0) * 2147483647 + (d | 0) * 1274126177; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; }
function rnd(st) { st.rs = (st.rs + 0x6D2B79F5) | 0; let t = Math.imul(st.rs ^ st.rs >>> 15, 1 | st.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const key = (g, s, p) => g + ':' + s + ':' + p;
const sum = a => a.reduce((x, y) => x + y, 0);
const scaleCost = (b, f, l) => b.map(x => Math.floor(x * Math.pow(f, l)));
const planetById = (st, id) => st.planets.find(p => p.id === id);
function planetAt(st, g, s, p, moon) { return st.planets.find(x => x.g === g && x.s === s && x.p === p && !!x.moon === !!moon); }
const moonOf = (st, pid) => st.planets.find(x => x.moon && x.parent === pid);
const colonyCount = st => st.planets.filter(p => !p.moon).length;
const fieldsOf = pl => pl.moon ? 1 + 3 * (pl.b.lb || 0) : pl.fields + 5 * (pl.b.bt || 0) + 5 * cmdTr(pl, 'architetto');
const usedFields = pl => sum(Object.entries(pl.b).filter(e => e[0] !== 'bt').map(e => e[1])) + pl.bq.filter(x => x.id !== 'moon' && x.id !== 'bt').length;
const satEnergy = pl => Math.max(1, Math.floor((pl.temp + 140) / 6));
function log(st, txt, cls) { st.log.unshift({ t: st.t, txt, cls: cls || '' }); if (st.log.length > 200) st.log.length = 200; st.ver++; }
function addReport(st, r) { r.id = st.nid++; r.t = st.t; st.reports.unshift(r); if (st.reports.length > 80) st.reports.length = 80; st.ver++; return r; }
function addTo(o, id, n) { o[id] = (o[id] || 0) + n; if (o[id] <= 1e-9) delete o[id]; }

/* ------------------------------ mondo ------------------------------ */
function worldAt(st, g, s, p) {
  const r = mulberry(hash4(st.seed, g, s, p));
  const exists = r() < 0.92;
  const temp = Math.round(140 - (p - 1) * 16 + (r() - 0.5) * 30);
  const fields = Math.round(70 + r() * 120);
  const x = r();
  let kind = temp > 95 ? 'lava' : temp > 50 ? 'desert' : temp > 0 ? (x < 0.35 ? 'ocean' : 'terra') : temp > -50 ? (x < 0.5 ? 'ocean' : 'ice') : (x < 0.3 ? 'gas' : 'ice');
  return { exists, temp, fields, kind, v: Math.floor(r() * 1000) };
}
function tileState(st, g, s, p) {
  if (g < 1 || g > NG || s < 1 || s > NS || p < 1 || p > NP) return 'bad';
  if (planetAt(st, g, s, p)) return 'own';
  if (st.outposts[key(g, s, p)]) return 'pirate';
  return worldAt(st, g, s, p).exists ? 'free' : 'void';
}
function dist(a, b) {
  if (a.g !== b.g) return 20000 * Math.abs(a.g - b.g);
  if (a.s !== b.s) return 2700 + 95 * Math.abs(a.s - b.s);
  if (a.p !== b.p) return 1000 + 5 * Math.abs(a.p - b.p);
  return 5;
}
function pirateBase(L) {
  return {
    fleet: { n_fl: Math.round(3 * L), n_fp: Math.floor(L * L / 6), n_cr: Math.floor(L * L / 30), n_bs: Math.floor(L * L / 90), n_bc: Math.floor(L * L / 200), n_bm: Math.floor(L * L / 250) },
    def: { d_rl: Math.round(4 * L), d_ll: Math.round(1.5 * L), d_hl: Math.floor(L / 2), d_gc: Math.floor(L / 8), d_ic: Math.floor(L / 4), d_pl: Math.floor(L / 12) },
    tech: { w: Math.floor(L / 4), s: Math.floor(L / 4), a: Math.floor(L / 4) },
  };
}
const reachOf = o => 2 + Math.floor(o.level / 3);
const lootRate = L => 120 * Math.pow(L, 1.4); // metallo/ora
function score(st) { return Math.floor(st.spent / 1000); }
const TUNE = { capK: 0.05, capP: 0.5, capB: 1, capMax: 16, raidBase: 120, raidVar: 120, upBase: 96, upVar: 96 };
function pirateCap(st) { return Math.min(TUNE.capMax, TUNE.capB + Math.floor(Math.pow(score(st) * TUNE.capK, TUNE.capP))); }
function clean(o) { for (const k in o) if (!(o[k] > 0)) delete o[k]; return o; }

const OTYPE = { raider: { n: 'Razziatori', f: 1, d: 1, loot: 1, bounty: 1, raid: 1 }, plunder: { n: 'Predoni di deuterio', f: 0.7, d: 0.8, loot: 1, bounty: 1, raid: 0.6 }, fortress: { n: 'Fortezza', f: 1.6, d: 1.6, loot: 2, bounty: 3, raid: 1.5 } };
function typeFor(st, level, k) {
  const h = hash4(st.seed, level, k.length, k.split(':').reduce((a, x) => a * 61 + (+x), 7)) % 100;
  return level >= 5 && h < 6 ? 'fortress' : h < 24 ? 'plunder' : 'raider';
}
function baseOf(o) {
  const b = pirateBase(o.level), t = OTYPE[o.type] || OTYPE.raider, out = { fleet: {}, def: {}, tech: b.tech };
  for (const id in b.fleet) out.fleet[id] = Math.round(b.fleet[id] * t.f);
  for (const id in b.def) out.def[id] = Math.round(b.def[id] * t.d);
  return out;
}
function makeOutpost(st, g, s, p, level, type) {
  const type_ = type || typeFor(st, level, key(g, s, p)), b = baseOf({ level, type: type_ });
  const o = {
    key: key(g, s, p), g, s, p, level, type: type_, fleet: Object.assign({}, b.fleet), def: Object.assign({}, b.def), away: {},
    loot: { m: lootRate(level) * 8 * (OTYPE[type_].loot), c: lootRate(level) * 4 * OTYPE[type_].loot, d: lootRate(level) * 1.5 * OTYPE[type_].loot }, lastT: st.t,
    nextRaid: st.t + (60 + rnd(st) * 60) * H, nextUp: st.t + (48 + rnd(st) * 48) * H,
  };
  clean(o.fleet); clean(o.def);
  st.outposts[o.key] = o;
  return o;
}
function touch(st, o) {
  const dt = (st.t - o.lastT); if (dt <= 0) return; const dh = dt / H;
  const base = baseOf(o), lr = lootRate(o.level) * (OTYPE[o.type] || OTYPE.raider).loot, cap = 60;
  o.loot.m = Math.min(lr * cap, o.loot.m + lr * dh); o.loot.c = Math.min(lr * cap / 2, o.loot.c + lr * dh / 2); o.loot.d = Math.min(lr * cap / 4, o.loot.d + lr * dh / 4);
  for (const grp of ['fleet', 'def']) {
    for (const id in base[grp]) {
      const away = grp === 'fleet' ? (o.away[id] || 0) : 0;
      const room = base[grp][id] - (o[grp][id] || 0) - away;
      if (room > 0) o[grp][id] = (o[grp][id] || 0) + Math.min(room, Math.max(base[grp][id] * 0.05 * dh, 0));
    }
  }
  o.lastT = st.t;
}

function newGame(seed) {
  seed = (seed == null ? Date.now() : seed) >>> 0;
  const st = { v: 1, seed, rs: seed ^ 0x9e3779b9, t: 0, ver: 0, nid: 10, spent: 0, tech: {}, planets: [], missions: [], rq: [], outposts: {}, intel: {}, respawn: [], reports: [], log: [], cleared: {}, debris: {}, goals: {}, stats: { kills: 0, raidsRepelled: 0, raidsLost: 0 }, ev: { next: 14 * 3600, act: [], hist: [], pend: [], uid: 0 }, camp: { lib: {}, k: {}, won: null, final: null }, hist: [], hnext: 0, hint: 2 * 3600 };
  const hw = worldAt(st, 1, 25, 8);
  st.planets.push({ id: 1, name: 'Pianeta Madre', g: 1, s: 25, p: 8, temp: 40, fields: 163, kind: 'terra', v: hw.v, res: { m: 1000, c: 700, d: 100 }, b: {}, bq: [], fleet: {}, def: {}, sq: [] });
  // avamposti iniziali
  const r = mulberry(seed ^ 0xabcdef);
  const forced = [[1, 27, 5, 1], [1, 23, 12, 1], [1, 22, 3, 2], [1, 28, 10, 2]];
  for (const f of forced) makeOutpost(st, f[0], f[1], f[2], f[3]);
  for (let g = 1; g <= NG; g++) for (let s = 1; s <= NS; s++) for (let p = 1; p <= NP; p++) {
    if (g === 1 && Math.abs(s - 25) <= 1) continue;
    if (!worldAt(st, g, s, p).exists || st.outposts[key(g, s, p)]) continue;
    if (r() > 0.02) continue;
    const lv = Math.min(30, 1 + Math.floor(Math.abs(s - 25) / 5) + 5 * (g - 1) + Math.floor(r() * 2));
    makeOutpost(st, g, s, p, lv);
  }
  return st;
}

/* ------------------------------ economia ------------------------------ */
/* malus di gestione, in punti percentuali: +3 per ogni colonia oltre la quarta; l'Astrofisica ne sottrae 4 per livello (mai sotto zero); efficienza minima 10% */
const EMP_PER_COL = 3, ASTRO_PTS = 4, EMP_MAXMALUS = 90;
function empireMalus(st) {
  const over = Math.max(0, colonyCount(st) - 4), raw = EMP_PER_COL * over, cut = ASTRO_PTS * (st.tech.tas || 0), net = Math.min(EMP_MAXMALUS, Math.max(0, raw - cut));
  return { over, raw, cut, net };
}
function empireFactor(st) { return 1 - empireMalus(st).net / 100; }
function labLevel(st) { let m = 0; for (const p of st.planets) m = Math.max(m, p.b.bl || 0); return m; }
function labPower(st) { const lb = 1 + relBonus(st, 'lab'); return lb * labBase(st); }
function labBase(st) { const l = st.planets.filter(p => !p.moon).map(p => (p.b.bl || 0) * (cmdIs(p, 'sci') ? 1 + 0.25 * cmdL(p) + cmdTr(p, 'visionario') * 0.2 : 1)).sort((a, b) => b - a); return sum(l.slice(0, 1 + (st.tech.tri || 0))); }
function capOf(pl, k) { const l = pl.b[k === 'm' ? 'sm' : k === 'c' ? 'sc' : 'sd'] || 0; return 5000 * Math.floor(2.5 * Math.exp(20 * l / 33)) * (cmdIs(pl, 'qm') ? 1 + 0.5 * cmdL(pl) + cmdTr(pl, 'avaro') * 0.25 : 1); }
const energyUse = (id, l) => id === 'bm' || id === 'bc' ? 10 * l * Math.pow(1.1, l) : id === 'bd' ? 20 * l * Math.pow(1.1, l) : 0;
const energyGen = (st, id, l) => id === 'bs' ? 20 * l * Math.pow(1.1, l) : id === 'bf' ? 30 * l * Math.pow(1.05 + 0.01 * (st.tech.ten || 0), l) : 0;
const fusionDeut = l => 10 * l * Math.pow(1.1, l);
const mineBase = (pl, id, l) => id === 'bm' ? 30 * l * Math.pow(1.1, l) : id === 'bc' ? 20 * l * Math.pow(1.1, l) : id === 'bd' ? 10 * l * Math.pow(1.1, l) * (1.44 - 0.004 * pl.temp) : 0;
/* effetti del tipo di pianeta: derivati da pl.kind, quindi validi anche per i salvataggi esistenti */
const KINDFX = {
  terra: { m: 1.05, c: 1.05, d: 1, e: 1 },
  ocean: { m: 1, c: 1.12, d: 1.05, e: 1 },
  desert: { m: 1.12, c: 1, d: 1, e: 1.12 },
  lava: { m: 1.05, c: 1, d: 1, e: 1.25 },
  ice: { m: 1, c: 1, d: 1.25, e: 0.9 },
  gas: { m: 0.85, c: 0.9, d: 1.4, e: 1 }
};
const kindFx = pl => KINDFX[pl.kind] || KINDFX.terra;
/* tipo di luna: dipende dal pianeta madre (anche per lune gia' esistenti) */
const MOONFX = {
  cristallina: { phR: 1.25, phC: 1, jg: 1 },
  ferrosa: { phR: 1, phC: 1, jg: 0.8 },
  ghiacciata: { phR: 1, phC: 0.5, jg: 1 }
};
function moonType(st, mo) {
  const par = mo && mo.moon ? planetById(st, mo.parent) : null, k = par ? par.kind : 'terra';
  return k === 'lava' || k === 'desert' ? 'ferrosa' : k === 'ice' || k === 'gas' ? 'ghiacciata' : 'cristallina';
}
function rates(st, pl) {
  if (pl.moon) return { m: 0, c: 0, d: 0, ph: { m: 0, c: 0, d: 0 }, f: 1, genE: 0, useE: 0, use: { bm: 0, bc: 0, bd: 0 }, gen: { bs: 0, bf: 0, ss: 0 }, fusionOn: false, dCons: 0 };
  const L = id => pl.b[id] || 0, ef = empireFactor(st), tpl = st.tech.tpl || 0;
  const em = L('bm'), ec = L('bc'), ed = L('bd'), es = L('bs'), eF = L('bf');
  const use = { bm: energyUse('bm', em), bc: energyUse('bc', ec), bd: energyUse('bd', ed) };
  const useE = use.bm + use.bc + use.bd;
  const fusionOn = eF > 0 && pl.res.d > 1e-6;
  const evE = evMul(st, 'energy'), evF = evMul(st, 'energyF'), sk = st.ev.act.find(a => a.id === 'strike' && a.pid === pl.id && a.until > st.t), ce = (cmdIs(pl, 'eng') ? 1 + 0.1 * cmdL(pl) : 1) * (1 + 0.08 * cmdTr(pl, 'ricco')) * (sk ? (cmdIs(pl, 'eng') ? 0.65 : 0.3) : 1), evP = evMul(st, 'prod');
  const kfx = kindFx(pl), xg = evPl(st, pl, 'geyser'), xe = evPl(st, pl, 'eruption'), xs = evPl(st, pl, 'sandstorm'), xt = evPl(st, pl, 'tide'), xm = evPl(st, pl, 'dispute_m'), xc = evPl(st, pl, 'dispute_c');
  const rm = 1 + relBonus(st, 'm'), rc = 1 + relBonus(st, 'c'), rd = 1 + relBonus(st, 'd'), re = 1 + relBonus(st, 'e');
  const pM = (xe ? 0.8 : 1) * (xs ? 1.25 : 1) * (xm ? 1.2 : 1) * (xc ? 0.9 : 1) * (1 + 0.1 * cmdTr(pl, 'metallurgo')), pC = (xe ? 0.8 : 1) * (xt ? 1.5 : 1) * (xm ? 1.2 : 1) * (xc ? 0.9 : 1), pD = (xg ? 1.8 : 1) * (xm ? 1.2 : 1) * (xc ? 0.9 : 1) * (1 + 0.15 * cmdTr(pl, 'chimico')), pE = (xe ? 1.5 : 1) * (xc ? 1.3 : 1) * re * (1 + 0.15 * cmdTr(pl, 'ingegnoso')), pSol = xs ? 0.6 : 1;
  const gen = { bs: energyGen(st, 'bs', es) * evE * kfx.e * pE * pSol, bf: fusionOn ? energyGen(st, 'bf', eF) * evE * evF * kfx.e * pE : 0, ss: (pl.fleet.n_ss || 0) * satEnergy(pl) * evE * evF * kfx.e * pE * pSol };
  const genE = gen.bs + gen.bf + gen.ss;
  const f = useE <= 0 ? 1 : Math.min(1, genE / useE);
  const m = (30 + mineBase(pl, 'bm', em) * f * (1 + 0.01 * tpl)) * ef * ce * evP * kfx.m * pM * rm;
  const c = (15 + mineBase(pl, 'bc', ec) * f * (1 + 0.0066 * tpl)) * ef * ce * evP * kfx.c * pC * rc;
  const dProd = mineBase(pl, 'bd', ed) * f * ef * ce * evMul(st, 'dprod') * (1 + 0.0033 * tpl) * kfx.d * pD * rd;
  const dCons = fusionOn ? fusionDeut(eF) : 0;
  return { m: m / H, c: c / H, d: (dProd - dCons) / H, ph: { m, c, d: dProd - dCons }, f, genE, useE, use, gen, fusionOn, dCons };
}
/* effetto di un potenziamento sull'energia e sulla produzione del pianeta */
function energyInfo(st, pl, id) {
  const built = pl.b[id] || 0, nxt = built + pl.bq.filter(x => x.id === id).length + 1, r = pl._r || rates(st, pl);
  const bal = r.genE - r.useE, out = { kind: null, bal };
  if (energyUse(id, 1) > 0) { out.kind = 'use'; out.cur = energyUse(id, built); out.next = energyUse(id, nxt); out.delta = out.next - out.cur; out.balAfter = bal - out.delta; }
  else if (energyGen(st, id, 1) > 0) { out.kind = 'gen'; out.cur = energyGen(st, id, built); out.next = energyGen(st, id, nxt); out.delta = out.next - out.cur; out.balAfter = bal + (id === 'bf' && !r.fusionOn && built > 0 ? 0 : out.delta); if (id === 'bf') { out.dCur = fusionDeut(built); out.dNext = fusionDeut(nxt); } }
  if (mineBase(pl, id, 1) > 0) { const ef = empireFactor(st), T = st.tech.tpl || 0, k = r.f * ef * (id === 'bm' ? 1 + 0.01 * T : id === 'bc' ? 1 + 0.0066 * T : 1 + 0.0033 * T); out.prod = { cur: mineBase(pl, id, built) * k, next: mineBase(pl, id, nxt) * k, res: id === 'bm' ? 'm' : id === 'bc' ? 'c' : 'd' }; }
  return out;
}
/* livelli di centrale solare ancora necessari per coprire il consumo */
function solarNeeded(st, pl) {
  const r = pl._r || rates(st, pl); let n = 0; const es = pl.b.bs || 0, miss = r.useE - r.genE;
  if (miss <= 0) return 0;
  while (n < 200 && energyGen(st, 'bs', es + n) - energyGen(st, 'bs', es) < miss) n++;
  return n;
}
function integrate(pl, dt) {
  const r = pl._r; let made = 0;
  for (const k of RES) {
    const x = pl.res[k], v = r[k];
    if (v > 0) { const cap = capOf(pl, k); if (x < cap) { pl.res[k] = Math.min(cap, x + v * dt); made += pl.res[k] - x; } }
    else if (v < 0) { const y = x + v * dt; pl.res[k] = y < 1e-6 ? 0 : y; }
  }
  return made;
}
function canPay(pl, cost) { return pl.res.m >= cost[0] && pl.res.c >= cost[1] && pl.res.d >= cost[2]; }
function pay(st, pl, cost, mul) { pl.res.m -= cost[0]; pl.res.c -= cost[1]; pl.res.d -= cost[2]; st.spent += (cost[0] + cost[1] + cost[2]) * (mul || 1); }
function refund(st, pl, cost) { pl.res.m += cost[0]; pl.res.c += cost[1]; pl.res.d += cost[2]; st.spent -= cost[0] + cost[1] + cost[2]; if (st.spent < 0) st.spent = 0; }
function levelFor(st, pl, k) {
  if (k in BLD) return pl ? (pl.b[k] || 0) : (k === 'bl' ? labLevel(st) : Math.max(0, ...st.planets.map(p => p.b[k] || 0)));
  return st.tech[k] || 0;
}
function reqList(st, pl, req) {
  const out = []; if (!req) return out;
  for (const k in req) { const have = (k === 'bl' && !pl) ? labLevel(st) : levelFor(st, pl, k); out.push({ id: k, need: req[k], have, ok: have >= req[k] }); }
  return out;
}
const reqOk = (st, pl, req) => reqList(st, pl, req).every(x => x.ok);
const buildSeconds = (pl, cost) => Math.max(1, (cost[0] + cost[1]) / (2500 * (1 + (pl.b.br || 0))) * H / Math.pow(2, pl.b.bn || 0) * yardMul(pl));
const buildAllowed = (pl, id) => pl.moon ? MOON_B.has(id) : !MOON_ONLY.has(id);

/* -- edifici -- */
function buildInfo(st, pl, id) {
  const def = BLD[id], q = pl.bq.filter(x => x.id === id).length, lvl = (pl.b[id] || 0) + q;
  const cost = scaleCost(def.b, def.f, lvl);
  const used = usedFields(pl);
  let why = '';
  if (!buildAllowed(pl, id)) why = pl.moon ? 'Non costruibile sulla luna' : 'Solo sulle lune';
  else if (pl.bq.length >= 8) why = 'Coda piena';
  else if (used >= fieldsOf(pl) && id !== 'lb' && id !== 'bt') why = pl.moon ? 'Luna piena: serve la Base lunare' : 'Pianeta pieno';
  else if (!reqOk(st, pl, def.req)) why = 'Requisiti mancanti';
  else if (!canPay(pl, cost)) why = 'Risorse insufficienti';
  return { lvl, cost, time: buildSeconds(pl, cost), ok: !why, why, used };
}
function enqueueBuild(st, pid, id) {
  const pl = planetById(st, pid); if (!pl || !BLD[id]) return { ok: false, err: 'Non valido' };
  const i = buildInfo(st, pl, id); if (!i.ok) return { ok: false, err: i.why };
  pay(st, pl, i.cost);
  pl.bq.push({ id, lvl: i.lvl + 1, cost: i.cost, start: null, end: null });
  if (pl.bq.length === 1) startBuild(st, pl);
  st.ver++; return { ok: true };
}
function dismantleInfo(st, pl, id) {
  const def = BLD[id], cur = pl.b[id] || 0; if (!def || id === 'moon') return { ok: false, why: 'Non smantellabile', cost: [0, 0, 0] };
  const cost = scaleCost(def.b, def.f, cur - 1).map(x => Math.floor(x * 0.1));
  let why = ''; if (cur < 1) why = 'Livello 0'; else if (pl.bq.some(x => x.id === id)) why = 'Ha un potenziamento in coda'; else if (!canPay(pl, cost)) why = 'Risorse insufficienti';
  return { ok: !why, why, cost, lvl: cur - 1 };
}
function dismantle(st, pid, id) {
  const pl = planetById(st, pid); if (!pl) return { ok: false, err: 'Non valido' }; const i = dismantleInfo(st, pl, id); if (!i.ok) return { ok: false, err: i.why };
  pay(st, pl, i.cost); pl.b[id] = i.lvl; if (i.lvl <= 0) delete pl.b[id]; bump(st, 'dismantled'); log(st, `${pl.name}: ${nameOf(id)} smantellato al livello ${i.lvl}.`, 'warn'); st.ver++; return { ok: true, lvl: i.lvl };
}
function startBuild(st, pl) { const b = pl.bq[0]; if (!b) return; b.start = st.t; b.end = st.t + (b.id === 'moon' ? MOON.time : buildSeconds(pl, b.cost)); }
function cancelBuild(st, pid) {
  const pl = planetById(st, pid); if (!pl || !pl.bq.length) return;
  const b = pl.bq.pop(); refund(st, pl, b.cost);
  if (pl.bq.length === 0) { /* niente */ }
  st.ver++;
}
function completeBuild(st, pl) {
  const b = pl.bq.shift();
  if (b.id === 'moon') { const mo = createMoon(st, pl); log(st, `${pl.name}: è nata la ${mo.name}!`, 'ok'); }
  else { pl.b[b.id] = b.lvl; log(st, `${pl.name}: ${nameOf(b.id)} livello ${b.lvl} completato.`, 'ok'); if (cmdIs(pl, 'yard')) cmdXp(st, pl, 4 + b.lvl); }
  startBuild(st, pl);
}
const bump = (st, k, n) => { st.stats[k] = (st.stats[k] || 0) + (n == null ? 1 : n); };
function createMoon(st, pl) {
  const mo = { id: st.nid++, name: 'Luna di ' + pl.name, moon: true, parent: pl.id, g: pl.g, s: pl.s, p: pl.p, temp: pl.temp, fields: 0, kind: 'moon', v: pl.v, res: { m: 0, c: 0, d: 0 }, b: {}, bq: [], fleet: {}, def: {}, sq: [], jgReady: 0 };
  st.planets.push(mo); return mo;
}
function moonInfo(st, pl) {
  const have = pl.moon ? null : moonOf(st, pl.id), queued = pl.bq.some(x => x.id === 'moon'), cost = MOON.cost.slice();
  let why = '';
  if (pl.moon) why = 'Questa è già una luna';
  else if (have) why = 'Il pianeta ha già una luna';
  else if (queued) why = 'Luna in costruzione';
  else if (!reqOk(st, null, MOON.req)) why = 'Requisiti mancanti';
  else if (pl.bq.length >= 8) why = 'Coda piena';
  else if (!canPay(pl, cost)) why = 'Risorse insufficienti';
  return { cost, time: MOON.time, ok: !why, why, have, queued, req: reqList(st, null, MOON.req) };
}
function buildMoon(st, pid) {
  const pl = planetById(st, pid); if (!pl) return { ok: false, err: 'Non valido' };
  const i = moonInfo(st, pl); if (!i.ok) return { ok: false, err: i.why };
  pay(st, pl, i.cost);
  pl.bq.push({ id: 'moon', lvl: 1, cost: i.cost, start: null, end: null });
  if (pl.bq.length === 1) startBuild(st, pl);
  st.ver++; return { ok: true };
}
function massBuildTo(st, id, lvl, ids) {
  let n = 0; for (const pl of st.planets) { if (ids && !ids.includes(pl.id)) continue; if (pl.moon || !BLD[id] || MOON_ONLY[id]) continue; let k = 0; while (buildInfo(st, pl, id).lvl < lvl && enqueueBuild(st, pl.id, id).ok) k++; n += k; } return n;
}
function massUnit(st, id, qty, ids) {
  let n = 0; for (const pl of st.planets) if ((!ids || ids.includes(pl.id)) && !pl.moon && enqueueUnit(st, pl.id, id, qty).ok) n++; return n;
}
function massBuild(st, id, ids) {
  let n = 0; for (const pl of st.planets) if ((!ids || ids.includes(pl.id)) && enqueueBuild(st, pl.id, id).ok) n++; return n;
}

/* -- ricerca -- */
function researchInfo(st, id, pl) {
  const def = TECH[id], q = st.rq.filter(x => x.id === id).length, lvl = (st.tech[id] || 0) + q;
  const cost = scaleCost(def.b, def.f, lvl);
  const lab = labLevel(st);
  let why = '';
  if (def.max && lvl >= def.max) why = 'Livello massimo raggiunto';
  else if (st.rq.length >= 6) why = 'Coda piena';
  else if (lab < 1) why = 'Serve un laboratorio';
  else if (!reqOk(st, null, def.req)) why = 'Requisiti mancanti';
  else if (pl && !canPay(pl, cost)) why = 'Risorse insufficienti';
  const time = (cost[0] + cost[1]) / (1000 * (1 + labPower(st))) * H / empireFactor(st);
  return { lvl, cost, time: Math.max(1, time), ok: !why, why };
}
function enqueueResearch(st, pid, id) {
  const pl = planetById(st, pid); if (!pl || !TECH[id]) return { ok: false, err: 'Non valido' };
  const i = researchInfo(st, id, pl); if (!i.ok) return { ok: false, err: i.why };
  pay(st, pl, i.cost);
  st.rq.push({ id, lvl: i.lvl + 1, cost: i.cost, pid, start: null, end: null });
  if (st.rq.length === 1) startResearch(st);
  st.ver++; return { ok: true };
}
function startResearch(st) {
  const q = st.rq[0]; if (!q) return;
  const lab = labPower(st);
  q.start = st.t; q.end = st.t + Math.max(1, (q.cost[0] + q.cost[1]) / (1000 * (1 + lab)) * H / empireFactor(st));
}
function cancelResearch(st) {
  if (!st.rq.length) return; const q = st.rq.pop();
  const pl = planetById(st, q.pid) || st.planets[0]; refund(st, pl, q.cost); st.ver++;
}
function completeResearch(st) {
  const q = st.rq.shift(); st.tech[q.id] = q.lvl; for (const c of st.planets) if (cmdIs(c, 'sci')) cmdXp(st, c, 6 + q.lvl * 2);
  log(st, `Ricerca completata: ${nameOf(q.id)} livello ${q.lvl}.`, 'ok'); startResearch(st);
}

/* -- cantiere -- */
function unitCost(st, id) {
  const c = UNITS[id].cost.slice();
  if (id === 'n_col') { const k = 1 + 0.12 * (colonyCount(st) - 1); return c.map(x => Math.floor(x * k)); }
  return c;
}
function unitSeconds(pl, id) { const c = UNITS[id].cost; return Math.max(1, (c[0] + c[1]) / (5000 * (1 + (pl.b.by || 0))) * H / Math.pow(2, pl.b.bn || 0) * yardMul(pl)); }
function unitInfo(st, pl, id, n) {
  n = Math.max(1, n | 0); const u = UNITS[id], uc = unitCost(st, id), cost = uc.map(x => x * n);
  let why = '';
  if (!reqOk(st, pl, u.req)) why = 'Requisiti mancanti';
  else if (u.fixed && pl.moon) why = 'Solo sui pianeti';
  else if (u.max && ((pl.def[id] || 0) + sum(pl.sq.filter(q => q.id === id).map(q => q.n - q.done)) + n > u.max)) why = 'Limite raggiunto';
  else if (pl.sq.length >= 12) why = 'Coda piena';
  else if (!canPay(pl, cost)) why = 'Risorse insufficienti';
  return { unit: uc, cost, time: unitSeconds(pl, id), ok: !why, why };
}
function maxAffordable(st, pl, id) {
  const uc = unitCost(st, id); let n = Infinity;
  for (let i = 0; i < 3; i++) if (uc[i] > 0) n = Math.min(n, Math.floor(pl.res[RES[i]] / uc[i]));
  return n === Infinity ? 0 : n;
}
function enqueueUnit(st, pid, id, n) {
  const pl = planetById(st, pid); if (!pl || !UNITS[id]) return { ok: false, err: 'Non valido' };
  n = Math.min(Math.max(1, n | 0), 5000);
  const i = unitInfo(st, pl, id, n); if (!i.ok) return { ok: false, err: i.why };
  pay(st, pl, i.cost);
  pl.sq.push({ id, n, done: 0, uc: i.unit, us: null, ut: null });
  if (pl.sq.length === 1) startUnit(st, pl);
  st.ver++; return { ok: true };
}
function startUnit(st, pl) { const s = pl.sq[0]; if (!s) return; s.us = st.t; s.ut = unitSeconds(pl, s.id); }
function cancelUnit(st, pid, idx) {
  const pl = planetById(st, pid); const s = pl && pl.sq[idx]; if (!s) return;
  const left = s.n - s.done; refund(st, pl, s.uc.map(x => x * left));
  pl.sq.splice(idx, 1); if (idx === 0) startUnit(st, pl); st.ver++;
}
function unitDone(st, pl) {
  const s = pl.sq[0], u = UNITS[s.id]; st.ver++;
  addTo(u.kind === 'def' ? pl.def : pl.fleet, s.id, 1); bump(st, 'built'); if (cmdIs(pl, 'yard')) cmdXp(st, pl, 1);
  s.done++; s.us += s.ut;
  if (s.done >= s.n) { pl.sq.shift(); st.ver++; log(st, `${pl.name}: completati ${s.n} × ${u.n}.`, 'ok'); startUnit(st, pl); }
}

/* ------------------------------ combattimento ------------------------------ */
function battle(A, D, rn) {
  const mk = S => {
    const arr = [];
    for (const id in S.units) {
      const n = Math.floor(S.units[id] + 1e-9); if (n <= 0) continue; const u = UNITS[id];
      const mu = S.mul || 1, atk = u.atk * (1 + 0.1 * S.tech.w) * mu, sh = u.sh * (1 + 0.1 * S.tech.s) * mu, hp = u.hull * (1 + 0.1 * S.tech.a) * mu;
      for (let i = 0; i < n; i++) arr.push({ id, atk, ms: sh, s: sh, mh: hp, h: hp, rf: u.rf });
    }
    return arr;
  };
  const cnt = arr => { const o = {}; for (const u of arr) o[u.id] = (o[u.id] || 0) + 1; return o; };
  let a = mk(A), d = mk(D); const a0 = cnt(a), d0 = cnt(d); let r = 0;
  const fire = (sh, tg) => {
    for (const u of sh) {
      let again = true, guard = 0;
      while (again && guard++ < 300) {
        again = false;
        const t = tg[(rn() * tg.length) | 0];
        if (t.h > 0 && u.atk >= 0.01 * t.ms) {
          if (t.s >= u.atk) t.s -= u.atk; else { t.h -= (u.atk - t.s); t.s = 0; }
          if (t.h > 0 && t.h < 0.7 * t.mh && rn() < 1 - t.h / t.mh) t.h = 0;
        }
        const rf = u.rf && u.rf[t.id];
        if (rf && rn() < (rf - 1) / rf) again = true;
      }
    }
  };
  for (; r < 6 && a.length && d.length; r++) {
    for (const u of a) u.s = u.ms; for (const u of d) u.s = u.ms;
    const sa = a, sd = d; fire(sa, sd); fire(sd, sa);
    a = a.filter(u => u.h > 0); d = d.filter(u => u.h > 0);
  }
  const winner = a.length && !d.length ? 'a' : d.length && !a.length ? 'd' : 'draw';
  return { winner, rounds: r, a0, d0, aL: cnt(a), dL: cnt(d) };
}
/* simulatore: n battaglie con un generatore a parte (non tocca lo stato di gioco) */
function simulate(A, D, runs, seed) {
  runs = Math.max(1, Math.min(300, runs || 100)); let x = (seed || 12345) >>> 0;
  const rn = () => { x = (x + 0x6D2B79F5) >>> 0; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = { runs, a: 0, d: 0, draw: 0, aLeft: {}, dLeft: {}, aLostV: 0, dLostV: 0, rounds: 0, sample: null };
  for (let i = 0; i < runs; i++) {
    const r = battle({ units: A.units, tech: A.tech, mul: A.mul || 1 }, { units: D.units, tech: D.tech, mul: D.mul || 1 }, rn);
    out[r.winner === 'a' ? 'a' : r.winner === 'd' ? 'd' : 'draw']++; out.rounds += r.rounds;
    for (const id in r.aL) out.aLeft[id] = (out.aLeft[id] || 0) + r.aL[id] / runs;
    for (const id in r.dL) out.dLeft[id] = (out.dLeft[id] || 0) + r.dL[id] / runs;
    out.aLostV += valueOf(lost(r.a0, r.aL)) / runs; out.dLostV += valueOf(lost(r.d0, r.dL)) / runs; if (i === 0) out.sample = r;
  }
  out.rounds /= runs; out.a0 = out.sample.a0; out.d0 = out.sample.d0; return out;
}
const valueOf = o => { let v = 0; for (const id in o) v += o[id] * (UNITS[id].cost[0] + UNITS[id].cost[1] + UNITS[id].cost[2]); return v; };
const lost = (s, l) => { const o = {}; for (const id in s) { const x = s[id] - (l[id] || 0); if (x > 0) o[id] = x; } return o; };
const playerTech = st => ({ w: st.tech.twe || 0, s: st.tech.tsh || 0, a: st.tech.tar || 0 });
const capacity = f => { let c = 0; for (const id in f) c += f[id] * (UNITS[id].cg || 0); return c; };

/* ------------------------------ flotte ------------------------------ */
function shipSpeed(st, id) { const u = UNITS[id]; return u.sp * (1 + (DRIVE_BONUS[u.drive] || 0) * (st.tech[u.drive] || 0)); }
function flightInfo(st, fleet, from, to, spd) {
  const d = dist(from, to); let slow = Infinity, fuel = 0, cap = 0, count = 0;
  for (const id in fleet) {
    const n = fleet[id]; if (!(n > 0)) continue;
    slow = Math.min(slow, shipSpeed(st, id)); count += n; cap += n * UNITS[id].cg;
    fuel += n * UNITS[id].fu * d / 35000 * Math.pow(spd / 100 + 1, 2);
  }
  if (!count) return { dist: d, dur: 0, fuel: 0, cap: 0, count: 0 };
  return { dist: d, dur: (10 + 35000 / spd * Math.sqrt(d * 10 / slow)) * (evActive(st, 'ionic') ? 1.3 : 1) * (1 - relBonus(st, 'fly')), fuel: Math.ceil(fuel + 1), cap, count };
}
const maxSlots = st => 2 + (st.tech.tcm || 0);
const usedSlots = st => st.missions.filter(m => m.side === 'p').length;
function sendFleet(st, pid, fleet, to, type, spd, cargo) {
  const pl = planetById(st, pid); if (!pl) return { ok: false, err: 'Pianeta non valido' };
  fleet = clean(Object.assign({}, fleet)); cargo = Object.assign({ m: 0, c: 0, d: 0 }, cargo || {});
  for (const id in fleet) { fleet[id] = Math.floor(fleet[id]); if (fleet[id] > (pl.fleet[id] || 0)) return { ok: false, err: 'Navi non disponibili' }; if (!SHIP[id]) delete fleet[id]; }
  clean(fleet);
  if (!Object.keys(fleet).length) return { ok: false, err: 'Seleziona almeno una nave' };
  if (usedSlots(st) >= maxSlots(st)) return { ok: false, err: 'Nessuno slot flotta libero' };
  to = { g: to.g | 0, s: to.s | 0, p: to.p | 0, m: to.m ? 1 : 0 };
  const ts = tileState(st, to.g, to.s, to.p);
  if (ts === 'bad') return { ok: false, err: 'Coordinate non valide' };
  if (type !== 'recycle' && to.g === pl.g && to.s === pl.s && to.p === pl.p && !!to.m === !!pl.moon) return { ok: false, err: 'Destinazione uguale all\'origine' };
  if (type !== 'transport' && type !== 'deploy') to.m = 0;
  spd = Math.min(100, Math.max(10, Math.round(spd / 10) * 10));
  if (type === 'transport' || type === 'deploy') { if (!planetAt(st, to.g, to.s, to.p, !!to.m)) return { ok: false, err: 'Serve un tuo pianeta o una tua luna' }; }
  else if (type === 'recycle') {
    const d = st.debris[key(to.g, to.s, to.p)];
    if (!d || d.m + d.c < 1) return { ok: false, err: 'Nessun campo di detriti lì' };
    if (!fleet.n_rc) return { ok: false, err: 'Servono riciclatrici' };
  }
  else if (type === 'attack' || type === 'spy') {
    if (ts !== 'pirate') return { ok: false, err: 'Nessun avamposto pirata lì' };
    if (type === 'spy' && !fleet.n_sp) return { ok: false, err: 'Servono sonde spia' };
  } else if (type === 'colonize') {
    if (ts !== 'free') return { ok: false, err: 'Pianeta non colonizzabile' };
    if (!fleet.n_col) return { ok: false, err: 'Serve una colonizzatrice' };
    if (st.missions.some(m => m.type === 'colonize' && m.to.g === to.g && m.to.s === to.s && m.to.p === to.p)) return { ok: false, err: 'Colonizzazione già in corso' };
  } else if (type === 'expedition') {
    if (ts === 'own' || ts === 'pirate') return { ok: false, err: 'Scegli un punto di spazio libero: per gli avamposti usa Attacco o Spionaggio' };
    if (fleet.n_col) return { ok: false, err: 'Le colonizzatrici non partono in spedizione' };
    if (st.missions.filter(x => x.side === 'p' && x.type === 'expedition').length >= expSlots(st)) return { ok: false, err: 'Spedizioni al limite (' + expSlots(st) + '): l\'Astrofisica ne aumenta il numero' };
  } else return { ok: false, err: 'Missione non valida' };
  const fi = flightInfo(st, fleet, pl, to, spd);
  cargo.m = Math.max(0, Math.floor(cargo.m)); cargo.c = Math.max(0, Math.floor(cargo.c)); cargo.d = Math.max(0, Math.floor(cargo.d));
  if (type === 'attack' || type === 'spy' || type === 'recycle' || type === 'expedition') cargo = { m: 0, c: 0, d: 0 };
  if (sum([cargo.m, cargo.c, cargo.d]) > fi.cap) return { ok: false, err: 'Carico oltre la capacità' };
  if (pl.res.m < cargo.m || pl.res.c < cargo.c || pl.res.d < cargo.d + fi.fuel) return { ok: false, err: 'Risorse o carburante insufficienti' };
  pl.res.m -= cargo.m; pl.res.c -= cargo.c; pl.res.d -= cargo.d + fi.fuel;
  for (const id in fleet) addTo(pl.fleet, id, -fleet[id]);
  const m = { id: st.nid++, side: 'p', type, from: pid, to, fleet, cargo, bounty: null, spd, t0: st.t, dur: fi.dur, tArr: st.t + fi.dur, tRet: null, phase: 'out', fuel: fi.fuel };
  st.missions.push(m); st.ver++; return { ok: true, m };
}
function recall(st, mid) {
  const m = st.missions.find(x => x.id === mid); if (!m || m.side !== 'p' || m.phase !== 'out') return;
  m.phase = 'back'; m.tRet = st.t + (st.t - m.t0); st.ver++;
}
function startBack(st, m) { m.phase = 'back'; m.tRet = st.t + m.dur; st.ver++; }
const dropMission = (st, m) => { const i = st.missions.indexOf(m); if (i >= 0) st.missions.splice(i, 1); st.ver++; };

/* ---------- spedizioni di esplorazione ---------- */
const EXP_OUT = [['res', 28], ['none', 14], ['delay', 8], ['ships', 8], ['tech', 6], ['pirates', 14], ['hole', 2], ['trader', 6], ['intel', 6], ['fuel', 4], ['relic', 6]];
const EXP_AMBUSH = [
  { n: 'flotta piccola', f: { n_cl: 10, n_fl: 15, n_fp: 2 } },
  { n: 'flotta media', f: { n_cp: 10, n_fl: 30, n_fp: 10, n_cr: 1 } },
  { n: 'flotta grande', f: { n_cp: 20, n_fl: 50, n_fp: 20, n_cr: 5, n_bs: 1 } }
];
const expSlots = st => 1 + Math.floor((st.tech.tas || 0) / 3);
/* ---------- rovine antiche ---------- */
const RUIN_MAX = 3, RUIN_LIFE = 7 * 24 * H;
function ruinsOf(st) { if (!st.ruins) st.ruins = {}; for (const k in st.ruins) if (st.ruins[k].until <= st.t) delete st.ruins[k]; return st.ruins; }
function ruinSpawn(st) {
  const R = ruinsOf(st), cs = st.planets.filter(p => !p.moon); if (Object.keys(R).length >= RUIN_MAX || !cs.length) return null;
  for (let i = 0; i < 80; i++) {
    const c = cs[(rnd(st) * cs.length) | 0], g = c.g, s = Math.max(1, Math.min(NS, c.s + Math.floor((rnd(st) - 0.5) * 30))), p = 1 + ((rnd(st) * NP) | 0), ts = tileState(st, g, s, p), k = key(g, s, p);
    if ((ts === 'void' || (ts === 'free' && i > 40)) && !R[k]) { R[k] = { key: k, g, s, p, t0: st.t, until: st.t + RUIN_LIFE }; return R[k]; }
  }
  return null;
}
function ruinHold(st, m, pl, ru) {
  const e = { uid: ++st.ev.uid, id: 'ruin', pid: pl.id, t: st.t, until: st.t + 24 * H, mid: m.id, key: ru.key };
  st.ev.pend.push(e); m.phase = 'back'; m.hold = true; m.tRet = e.until + 60; st.ver++;
  addReport(st, { kind: 'exp', ok: 'good', title: `Rovine antiche ${ru.key}`, lines: ['La spedizione ha raggiunto le rovine di una civiltà scomparsa. La flotta attende le tue istruzioni (scheda Decisioni).'] });
  log(st, `La spedizione è arrivata alle rovine antiche ${ru.key}: serve una tua decisione.`, 'ok');
}
function doExpedition(st, m, pl) {
  { const ru = ruinsOf(st)[key(m.to.g, m.to.s, m.to.p)]; if (ru && !st.ev.pend.some(x => x.id === 'ruin' && x.key === ru.key)) { bump(st, 'expeditions'); return ruinHold(st, m, pl, ru); } }
  const to = m.to, k = to.g + ':' + to.s; st.expd = st.expd || {};
  const rec = (st.expd[k] || []).filter(t => t > st.t - 48 * H); const mul = Math.max(0.4, 1 - 0.2 * rec.length) * (1 + 0.05 * (st.tech.tas || 0)) * (1 + relBonus(st, 'exp')); rec.push(st.t); st.expd[k] = rec; bump(st, 'expeditions');
  let tot = 0; for (const o of EXP_OUT) tot += o[1]; let x = rnd(st) * tot, out = 'none'; for (const o of EXP_OUT) { x -= o[1]; if (x <= 0) { out = o[0]; break; } }
  const capLeft = () => Math.max(0, capacity(m.fleet) - m.cargo.m - m.cargo.c - m.cargo.d), lines = [`Spedizione verso il sistema ${to.g}:${to.s}.`];
  if (rec.length > 1) lines.push(`Il sistema è stato esplorato ${rec.length - 1} volte di recente: i ritrovamenti sono ridotti (x${mul.toFixed(2)}).`);
  let ok = 'neutral', gone = false;
  const findRes = () => {
    const r = rnd(st), kk = r < 0.5 ? 'm' : r < 0.8 ? 'c' : 'd', room = capLeft(), amt = Math.floor(room * (0.25 + 0.5 * rnd(st)) * Math.min(1, mul));
    if (amt < 1) { lines.push('Hai trovato un giacimento, ma le stive sono piene.'); return; }
    m.cargo[kk] += amt; ok = 'good'; lines.push(`Giacimento scoperto: +${amt} ${RN[kk].toLowerCase()} caricati nelle stive.`);
  };
  if (out === 'res') findRes();
  else if (out === 'none') lines.push('Un lungo viaggio nel vuoto: non avete trovato nulla.');
  else if (out === 'delay') { m.dur *= 1.5; ok = 'bad'; lines.push('Una tempesta di radiazioni rallenta il ritorno: il viaggio dura il 50% in più.'); }
  else if (out === 'ships') {
    const ids = Object.keys(m.fleet).filter(i => i !== 'n_col'); let cnt = 0; for (const i of ids) cnt += m.fleet[i];
    if (!ids.length) lines.push('Nulla di interessante.');
    else { const id = ids[(rnd(st) * ids.length) | 0], n = Math.max(1, Math.min(40, Math.floor(cnt * 0.1 * mul))); addTo(m.fleet, id, n); ok = 'good'; lines.push(`Avete recuperato ${n} × ${UNITS[id].n} abbandonati: si uniscono alla flotta.`); }
  }
  else if (out === 'tech') {
    if (st.rq.length) { const q = st.rq[0]; q.end = st.t + (q.end - st.t) * 0.8; ok = 'good'; lines.push(`Dati scientifici preziosi: ${nameOf(q.id)} termina prima.`); } else findRes();
  }
  else if (out === 'pirates') {
    const r = rnd(st), sz = r < 0.6 ? 0 : r < 0.9 ? 1 : 2, D = Object.assign({}, EXP_AMBUSH[sz].f);
    {
      lines.push(`Imboscata pirata, ${EXP_AMBUSH[sz].n}: ${Object.keys(D).map(i => D[i] + ' × ' + UNITS[i].n).join(', ')}.`);
      const res = battle({ units: m.fleet, tech: playerTech(st), mul: admMul(pl) }, { units: D, tech: pirateBase(4).tech }, () => rnd(st));
      const aLost = lost(res.a0, res.aL), dLost = lost(res.d0, res.dL); bump(st, 'lostV', valueOf(aLost)); bump(st, 'killV', valueOf(dLost)); m.fleet = clean(res.aL);
      lines.push(`Perdite tue: ${valueOf(aLost)} risorse di navi. Perdite pirata: ${valueOf(dLost)}.`);
      const dk = key(pl.g, pl.s, pl.p), db0 = st.debris[dk] || { m: 0, c: 0 }, m0 = db0.m, c0 = db0.c; addDebris(st, pl, aLost, dLost);
      const db1 = st.debris[dk]; if (db1 && db1.m + db1.c > m0 + c0) lines.push(`I relitti della battaglia finiscono in orbita attorno a ${pl.name} [${pl.g}:${pl.s}:${pl.p}]: ${Math.floor(db1.m - m0)} metallo e ${Math.floor(db1.c - c0)} cristallo di detriti, raccoglibili con le Riciclatrici.`);
      if (!Object.keys(m.fleet).length) { gone = true; ok = 'bad'; lines.push('La flotta è stata distrutta.'); }
      else if (res.winner === 'a') { ok = 'good'; const bonus = Math.min(capLeft(), Math.floor(valueOf(dLost) * 0.4)); m.cargo.m += bonus; lines.push(`Vittoria! Recuperati ${bonus} metallo dai relitti.`); }
      else { ok = 'bad'; lines.push('Siete riusciti a sganciarvi dopo uno scontro incerto.'); }
    }
  }
  else if (out === 'hole') { gone = true; ok = 'bad'; lines.push('Un buco nero inghiotte la flotta. Nessun segnale in ritorno.'); }
  else if (out === 'trader') { const a = st.ev.act.find(z => z.id === 'merchant'); if (a) a.until = st.t + 24 * H; else st.ev.act.push({ id: 'merchant', until: st.t + 24 * H }); ok = 'good'; lines.push('Avete incontrato dei mercanti: commissioni di scambio ridotte al 5% per 24 ore.'); }
  else if (out === 'intel') {
    const list = Object.values(st.outposts), loc = list.filter(o => o.g === to.g), pool = loc.length ? loc : list;
    if (!pool.length) lines.push('Nulla di interessante.'); else { const o = pool[(rnd(st) * pool.length) | 0]; mapIntel(st, o, 'Spedizione'); ok = 'good'; lines.push(`Intercettati dati su un avamposto pirata in ${o.key} (livello ${o.level}): trovi la scansione nei rapporti.`); }
  }
  else if (out === 'relic') { const r = relGive(st); ok = 'good'; lines.push(`Tra i rottami avete trovato una reliquia: ${RELIC[r.t].n} (${RAR[r.q].toLowerCase()}), +${Math.round(relVal(r) * 100)}% ${RELIC[r.t].d}. La trovi nella scheda Reliquie.`); }
  else if (out === 'fuel') { const d = Math.floor(m.fuel * (0.5 + 0.5 * rnd(st))); m.cargo.d += d; ok = 'good'; lines.push(`Avete trovato un deposito di carburante: +${d} deuterio.`); }
  addReport(st, { kind: 'exp', ok, title: `Spedizione ${to.g}:${to.s}:${to.p}`, lines });
  log(st, `Spedizione ${to.g}:${to.s}: ${lines[lines.length - 1]}`, ok === 'bad' ? 'warn' : 'ok');
  if (gone) return dropMission(st, m);
  startBack(st, m);
}
function handleMission(st, m) {
  if (m.side === 'e') return handleRaid(st, m);
  const pl = planetById(st, m.from);
  if (m.phase === 'back') {
    if (m.hold) log(st, 'Le rovine non hanno ricevuto istruzioni: la flotta rientra a mani vuote.', 'warn');
    for (const id in m.fleet) addTo(pl.fleet, id, m.fleet[id]);
    for (const k of RES) { const gain = (m.cargo[k] || 0) + (m.bounty ? m.bounty[k] || 0 : 0); pl.res[k] += gain; if (m.type === 'attack') bump(st, 'lootIn', gain); }
    dropMission(st, m);
    if (m.type === 'attack' || m.type === 'spy' || m.type === 'colonize' || m.type === 'transport' || m.type === 'recycle' || m.type === 'expedition') log(st, `Flotta rientrata su ${pl.name}.`);
    return;
  }
  const to = m.to, ts = tileState(st, to.g, to.s, to.p);
  if (m.type === 'transport' || m.type === 'deploy') {
    const tp = planetAt(st, to.g, to.s, to.p, !!to.m);
    if (!tp) { log(st, 'Destinazione non raggiungibile: la flotta rientra.', 'warn'); return startBack(st, m); }
    for (const k of RES) tp.res[k] += m.cargo[k] || 0; bump(st, m.type === 'transport' ? 'transports' : 'deploys');
    if (m.type === 'deploy') { for (const id in m.fleet) addTo(tp.fleet, id, m.fleet[id]); dropMission(st, m); log(st, `Flotta schierata su ${tp.name}.`, 'ok'); return; }
    m.cargo = { m: 0, c: 0, d: 0 }; log(st, `Carico consegnato a ${tp.name}.`, 'ok'); return startBack(st, m);
  }
  if (m.type === 'expedition') return doExpedition(st, m, pl);
  if (m.type === 'colonize') {
    if (ts !== 'free') { log(st, `Colonizzazione fallita in ${to.g}:${to.s}:${to.p}: la flotta rientra.`, 'warn'); return startBack(st, m); }
    const w = worldAt(st, to.g, to.s, to.p), n = colonyCount(st) + 1;
    const np = { id: st.nid++, name: 'Colonia ' + n, g: to.g, s: to.s, p: to.p, temp: w.temp, fields: w.fields, kind: w.kind, v: w.v, res: { m: 300 + (m.cargo.m || 0), c: 200 + (m.cargo.c || 0), d: m.cargo.d || 0 }, b: {}, bq: [], fleet: {}, def: {}, sq: [] };
    st.planets.push(np); addTo(m.fleet, 'n_col', -1); for (const id in m.fleet) addTo(np.fleet, id, m.fleet[id]);
    dropMission(st, m); log(st, `Nuova colonia fondata: ${np.name} (${to.g}:${to.s}:${to.p}).`, 'ok'); return;
  }
  if (m.type === 'recycle') {
    const k = key(to.g, to.s, to.p), d = st.debris[k], cap = (m.fleet.n_rc || 0) * UNITS.n_rc.cg;
    if (!d || d.m + d.c < 1) { log(st, 'Nessun detrito da raccogliere: la flotta rientra.', 'warn'); return startBack(st, m); }
    const got = { m: 0, c: 0, d: 0 }; let left = cap;
    got.m = Math.min(Math.floor(d.m), left); left -= got.m; got.c = Math.min(Math.floor(d.c), left);
    d.m -= got.m; d.c -= got.c; if (d.m + d.c < 1) delete st.debris[k];
    bump(st, 'recycled', got.m + got.c); m.cargo = got; log(st, `Riciclati ${got.m} metallo e ${got.c} cristallo in ${k}.`, 'ok'); return startBack(st, m);
  }
  const o = st.outposts[key(to.g, to.s, to.p)];
  if (!o) { log(st, 'Nessun avamposto in ' + to.g + ':' + to.s + ':' + to.p + ': la flotta rientra.', 'warn'); return startBack(st, m); }
  touch(st, o);
  if (m.type === 'spy') return doSpy(st, m, o);
  if (m.type === 'attack') return doAttack(st, m, o, pl);
}

function addDebris(st, loc, ...losts) {
  let m = 0, c = 0;
  for (const L of losts) for (const id in L) { const u = UNITS[id]; if (!u || u.kind !== 'ship') continue; m += L[id] * u.cost[0] * 0.3; c += L[id] * u.cost[1] * 0.3; }
  if (m + c < 1) return;
  const k = key(loc.g, loc.s, loc.p), d = st.debris[k] || (st.debris[k] = { m: 0, c: 0 }); d.m += m; d.c += c;
}
const phalanxRange = (pl, st) => (pl.b.ph || 0) > 0 ? Math.floor((pl.b.ph * pl.b.ph - 1) * (st ? MOONFX[moonType(st, pl)].phR : 1)) : -1;
const phalanxCost = (pl, st) => Math.round(PHALANX_COST * (st ? MOONFX[moonType(st, pl)].phC : 1));
function phalanxScan(st, pid, okey) {
  const pl = planetById(st, pid), o = st.outposts[okey];
  if (!pl || !pl.moon || !(pl.b.ph > 0)) return { ok: false, err: 'Serve una falange sensoriale' };
  if (!o) return { ok: false, err: 'Avamposto non trovato' };
  if (o.g !== pl.g || Math.abs(o.s - pl.s) > phalanxRange(pl, st)) return { ok: false, err: 'Fuori portata' };
  const pc = phalanxCost(pl, st);
  if (pl.res.d < pc) return { ok: false, err: 'Servono ' + pc.toLocaleString('it-IT') + ' deuterio sulla luna' };
  pl.res.d -= pc; touch(st, o);
  const it = { t: st.t, level: o.level, key: o.key, loot: { m: Math.floor(o.loot.m), c: Math.floor(o.loot.c), d: Math.floor(o.loot.d) }, fleet: {}, def: {}, away: Object.assign({}, o.away) };
  for (const id in o.fleet) if (o.fleet[id] >= 1) it.fleet[id] = Math.floor(o.fleet[id]);
  for (const id in o.def) if (o.def[id] >= 1) it.def[id] = Math.floor(o.def[id]);
  const raids = st.missions.filter(x => x.side === 'e' && x.o === o.key && x.phase === 'out');
  const lines = [`Falange su ${o.key}: avamposto livello ${o.level}.`, raids.length ? `${raids.length} flotta/e pirata in volo da questo avamposto.` : 'Nessuna flotta in volo da questo avamposto.'];
  for (const x of raids) { const t = planetById(st, x.target); lines.push(`Verso ${t ? t.name : '?'}: arrivo tra ${Math.max(0, Math.round(x.tArr - st.t))} s.`); }
  st.intel[o.key] = it;
  addReport(st, { kind: 'spy', ok: 'neutral', title: `Falange ${o.key}`, lines, intel: it });
  bump(st, 'scans'); return { ok: true };
}
const jgCooldown = (pl, st) => 3600 * Math.pow(0.9, Math.max(0, (pl.b.jg || 1) - 1)) * (st ? MOONFX[moonType(st, pl)].jg : 1);
function jumpFleet(st, fromId, toId, fleet) {
  const a = planetById(st, fromId), b = planetById(st, toId);
  if (!a || !b || !a.moon || !b.moon || a.id === b.id) return { ok: false, err: 'Servono due lune diverse' };
  if (!(a.b.jg > 0) || !(b.b.jg > 0)) return { ok: false, err: 'Entrambe le lune devono avere un portale iperspaziale' };
  if (st.t < (a.jgReady || 0) || st.t < (b.jgReady || 0)) return { ok: false, err: 'Portale in ricarica' };
  const moved = {};
  for (const id in fleet || {}) { const n = Math.min(Math.floor(fleet[id]), a.fleet[id] || 0); if (n > 0 && SHIP[id]) moved[id] = n; }
  if (!Object.keys(moved).length) return { ok: false, err: 'Seleziona almeno una nave' };
  for (const id in moved) { addTo(a.fleet, id, -moved[id]); addTo(b.fleet, id, moved[id]); }
  a.jgReady = b.jgReady = st.t + Math.max(jgCooldown(a, st), jgCooldown(b, st));
  bump(st, 'jumps'); log(st, `Salto: flotta spostata da ${a.name} a ${b.name}.`, 'ok'); st.ver++; return { ok: true };
}
function doSpy(st, m, o) {
  const mySpy = st.tech.tsp || 0, pSpy = Math.floor(o.level / 2), dd = mySpy - pSpy, probes = m.fleet.n_sp || 0;
  const s = probes - 1 + Math.sign(dd) * dd * dd; bump(st, 'spies');
  const it = { t: st.t, level: o.level, key: o.key };
  const lines = [`Avamposto pirata livello ${o.level} in ${o.g}:${o.s}:${o.p}.`];
  it.loot = { m: Math.floor(o.loot.m), c: Math.floor(o.loot.c), d: Math.floor(o.loot.d) };
  lines.push(`Bottino accumulato: ${it.loot.m} metallo, ${it.loot.c} cristallo, ${it.loot.d} deuterio.`);
  if (s >= 1) { it.fleet = {}; for (const id in o.fleet) if (o.fleet[id] >= 1) it.fleet[id] = Math.floor(o.fleet[id]); it.away = Object.assign({}, o.away); }
  if (s >= 3) { it.def = {}; for (const id in o.def) if (o.def[id] >= 1) it.def[id] = Math.floor(o.def[id]); }
  if (s >= 5) it.tech = pirateBase(o.level).tech;
  if (!it.fleet) lines.push('Troppo poche sonde: flotta non rilevata (servono più sonde o più spionaggio).');
  else if (!it.def) lines.push('Difese non rilevate (servono più sonde o più spionaggio).');
  st.intel[o.key] = it;
  addReport(st, { kind: 'spy', ok: 'neutral', title: `Spionaggio ${o.g}:${o.s}:${o.p}`, lines, intel: it });
  startBack(st, m);
}
function restoreDefs(st, d0, dL) {
  const out = {};
  for (const id in d0) {
    if (UNITS[id].kind !== 'def') continue;
    let n = dL[id] || 0; const lostN = d0[id] - n;
    for (let i = 0; i < lostN; i++) if (rnd(st) < 0.7) n++;
    if (n > 0) out[id] = n;
  }
  return out;
}
function repelMark(st) { const r = st.rt3 = st.rt3 || []; r.push(st.t); if (r.length > 3) r.shift(); if (r.length === 3 && r[2] - r[0] <= 86400) st.stats.tripleDay = 1; }
function doAttack(st, m, o, pl) {
  const D = {}; for (const id in o.fleet) if (o.fleet[id] >= 1) D[id] = Math.floor(o.fleet[id]); for (const id in o.def) if (o.def[id] >= 1) D[id] = Math.floor(o.def[id]);
  const pb = pirateBase(o.level);
  const res = battle({ units: m.fleet, tech: playerTech(st), mul: admMul(planetById(st, m.from)) }, { units: D, tech: pb.tech }, () => rnd(st));
  { const hp = planetById(st, m.from); if (cmdIs(hp, 'adm')) cmdXp(st, hp, 12 + o.level * 3); }
  const aLost = lost(res.a0, res.aL), dLost = lost(res.d0, res.dL); addDebris(st, o, aLost, dLost); bump(st, 'lostV', valueOf(aLost)); bump(st, 'killV', valueOf(dLost));
  const lines = [`Combattimento contro l'avamposto livello ${o.level} (${res.rounds} round).`, `Perdite tue: ${valueOf(aLost)} risorse di navi. Perdite pirata: ${valueOf(dLost)}.`];
  let ok = 'neutral';
  m.fleet = res.aL;
  if (res.winner === 'a') {
    let capLeft = capacity(m.fleet); const got = { m: 0, c: 0, d: 0 };
    const lm = 1 + relBonus(st, 'loot'); for (const k of RES) { const t = Math.min(Math.floor(o.loot[k] * lm), capLeft); got[k] = t; capLeft -= t; }
    m.cargo = got; const bt = (OTYPE[o.type] || OTYPE.raider).bounty; m.bounty = { m: 5000 * o.level * bt * lm, c: 3000 * o.level * bt * lm, d: 1000 * o.level * bt * lm };
    delete st.outposts[o.key]; delete st.intel[o.key]; st.cleared[o.key] = 1; st.stats.kills++; st.stats.maxKillLv = Math.max(st.stats.maxKillLv || 0, o.level); if (!(valueOf(aLost) > 0)) bump(st, 'flawless'); if (o.type === 'fortress') bump(st, 'fortKills');
    st.camp.k[o.g] = (st.camp.k[o.g] || 0) + 1;
    if (!st.camp.lib[o.g] && rnd(st) < RESPAWN_P) { st.respawn.push(st.t + (48 + rnd(st) * 72) * H); st.respawn.sort((x, y) => x - y); }
    lines.push('AVAMPOSTO ERADICATO! Il pianeta è di nuovo libero.');
    lines.push(`Bottino: ${got.m} metallo, ${got.c} cristallo, ${got.d} deuterio, più taglia di ${m.bounty.m}/${m.bounty.c}/${m.bounty.d} alla consegna.`);
    ok = 'good';
    log(st, `Avamposto ${o.key} eradicato!`, 'ok');
  } else {
    const dFleet = {}, dDef = {}; const dl = Object.assign({}, res.dL), rd = restoreDefs(st, res.d0, res.dL);
    for (const id in res.d0) { const v = UNITS[id].kind === 'def' ? (rd[id] || 0) : (dl[id] || 0); if (v > 0) (UNITS[id].kind === 'def' ? dDef : dFleet)[id] = v; }
    o.fleet = dFleet; o.def = dDef;
    lines.push(res.winner === 'd' ? 'Sconfitta: i difensori hanno resistito.' : 'Pareggio: l\'avamposto resiste, ma è indebolito.');
    ok = res.winner === 'd' ? 'bad' : 'neutral';
    st.intel[o.key] = { t: st.t, level: o.level, key: o.key, loot: { m: Math.floor(o.loot.m), c: Math.floor(o.loot.c), d: Math.floor(o.loot.d) }, fleet: clean(Object.assign({}, dFleet)), def: clean(Object.assign({}, dDef)), away: Object.assign({}, o.away) };
  }
  addReport(st, { kind: 'combat', ok, title: `Attacco a ${o.key}`, lines, det: { a0: res.a0, aL: res.aL, d0: res.d0, dL: res.dL, rounds: res.rounds, who: ['Tu', 'Pirati'] } });
  if (Object.keys(m.fleet).length) startBack(st, m); else { dropMission(st, m); log(st, 'La flotta d\'attacco è andata perduta.', 'bad'); }
}

/* ------------------------------ pirati ------------------------------ */
function spawnRaid(st, o) {
  touch(st, o);
  const reach = reachOf(o);
  const targets = st.planets.filter(p => !p.moon && p.g === o.g && Math.abs(p.s - o.s) <= reach);
  const frac = 0.5 + rnd(st) * 0.4;
  if (!targets.length || st.t < 36 * H) { o.nextRaid = st.t + 8 * H; return; }
  const fleet = {};
  for (const id in o.fleet) { const n = Math.floor(o.fleet[id] * frac); if (n > 0) fleet[id] = n; }
  if (!Object.keys(fleet).length) { for (const id in o.fleet) if (o.fleet[id] >= 1) { fleet[id] = 1; break; } }
  if (!Object.keys(fleet).length) { o.nextRaid = st.t + 6 * H; return; }
  const tp = targets[(rnd(st) * targets.length) | 0];
  let slow = Infinity; for (const id in fleet) slow = Math.min(slow, UNITS[id].sp * 1.1);
  const d = dist(o, tp), dur = (10 + 3500 * Math.sqrt(d * 10 / slow)) * (evActive(st, 'ionic') ? 1.3 : 1);
  for (const id in fleet) { o.fleet[id] -= fleet[id]; addTo(o.away, id, fleet[id]); if (o.fleet[id] < 1e-9) delete o.fleet[id]; }
  const m = { id: st.nid++, side: 'e', type: 'raid', o: o.key, level: o.level, from: null, target: tp.id, to: { g: tp.g, s: tp.s, p: tp.p }, fleet, cargo: { m: 0, c: 0, d: 0 }, t0: st.t, dur, tArr: st.t + dur, tRet: null, phase: 'out' };
  st.missions.push(m);
  o.nextRaid = st.t + (TUNE.raidBase + rnd(st) * TUNE.raidVar) * H * (OTYPE[o.type] || OTYPE.raider).raid / (1 + 0.03 * o.level);
  log(st, `ALLARME: flotta pirata da ${o.key} in rotta verso ${tp.name}!`, 'bad');
}
function handleRaid(st, m) {
  const o = st.outposts[m.o];
  if (m.phase === 'back') {
    if (o) { for (const id in m.fleet) { addTo(o.fleet, id, m.fleet[id]); addTo(o.away, id, -m.fleet[id]); } for (const k of RES) o.loot[k] += m.cargo[k] || 0; }
    dropMission(st, m); return;
  }
  const pl = planetById(st, m.target); if (!pl) { dropMission(st, m); return; }
  const D = {}; for (const id in pl.fleet) D[id] = pl.fleet[id]; for (const id in pl.def) D[id] = pl.def[id];
  const tech = o ? pirateBase(o.level).tech : pirateBase(m.level).tech;
  const lvl = o ? o.level : m.level;
  const res = Object.keys(D).length ? battle({ units: m.fleet, tech }, { units: D, tech: playerTech(st), mul: defenseMul(st, pl) }, () => rnd(st))
    : { winner: 'a', rounds: 0, a0: Object.assign({}, m.fleet), d0: {}, aL: Object.assign({}, m.fleet), dL: {} };
  // aggiorna pianeta
  const rd = restoreDefs(st, res.d0, res.dL);
  const newFleet = {}, newDef = {};
  for (const id in res.d0) { if (UNITS[id].kind === 'def') { if (rd[id]) newDef[id] = rd[id]; } else if (res.dL[id]) newFleet[id] = res.dL[id]; }
  pl.fleet = newFleet; pl.def = newDef;
  const lines = [`Raid pirata (livello ${lvl}) contro ${pl.name}. ${res.rounds ? res.rounds + ' round.' : 'Nessuna difesa.'}`];
  addDebris(st, pl, lost(res.d0, res.dL), lost(res.a0, res.aL));
  const dLostV = valueOf(lost(res.d0, res.dL)), aLostV = valueOf(lost(res.a0, res.aL));
  lines.push(`Tue perdite: ${dLostV} (parte delle difese viene ripristinata). Perdite pirata: ${aLostV}.`); bump(st, 'lostV', dLostV); bump(st, 'killV', aLostV);
  if (o) for (const id in m.fleet) { const sv = res.aL[id] || 0; addTo(o.away, id, -(m.fleet[id] - sv)); }
  m.fleet = res.aL;
  let ok = 'neutral';
  if (res.winner === 'a') {
    let capLeft = capacity(m.fleet); const got = { m: 0, c: 0, d: 0 };
    for (const k of (o && o.type === 'plunder' ? ['d', 'c', 'm'] : RES)) { const t = Math.min(Math.floor(pl.res[k] * (o && o.type === 'plunder' && k === 'd' ? 0.5 : 0.25)), capLeft); got[k] = t; capLeft -= t; pl.res[k] -= t; }
    m.cargo = got; ok = 'bad'; st.stats.raidsLost++; bump(st, 'lootOut', got.m + got.c + got.d);
    lines.push(`I pirati hanno saccheggiato ${got.m} metallo, ${got.c} cristallo, ${got.d} deuterio.`);
  } else if (res.winner === 'd') { ok = 'good'; st.stats.raidsRepelled++; repelMark(st); if (cmdIs(pl, 'adm')) cmdXp(st, pl, 10 + 2 * (m.level || 1)); lines.push('Raid respinto! I pirati sono stati annientati.'); }
  else { lines.push('Esito incerto: i pirati si ritirano senza bottino.'); ok = 'good'; st.stats.raidsRepelled++; repelMark(st); if (cmdIs(pl, 'adm')) cmdXp(st, pl, 10 + 2 * (m.level || 1)); }
  addReport(st, { kind: 'raid', ok, title: `Raid su ${pl.name}`, lines, det: { a0: res.a0, aL: res.aL, d0: res.d0, dL: res.dL, rounds: res.rounds, who: ['Pirati', 'Tu'] } });
  log(st, ok === 'bad' ? `${pl.name} saccheggiata dai pirati.` : `Raid su ${pl.name} respinto.`, ok === 'bad' ? 'bad' : 'ok');
  if (Object.keys(m.fleet).length) startBack(st, m); else dropMission(st, m);
}
function spawnOutpost(st) {
  const cap = pirateCap(st);
  for (let tries = 0; tries < 40; tries++) {
    const cs = st.planets.filter(p => !p.moon && !st.camp.lib[p.g]); if (!cs.length) return null; const c = cs[(rnd(st) * cs.length) | 0];
    const ds = (2 + Math.floor(rnd(st) * 8)) * (rnd(st) < 0.5 ? -1 : 1);
    const s = c.s + ds, p = 1 + Math.floor(rnd(st) * NP);
    if (tileState(st, c.g, s, p) !== 'free') continue;
    const lv = Math.max(1, Math.min(cap, cap - 3 + Math.floor(rnd(st) * 4)));
    const o = makeOutpost(st, c.g, s, p, lv); o.nextRaid = st.t + (30 + rnd(st) * 24) * H;
    log(st, `Nuovo avamposto pirata individuato in ${o.key}.`, 'warn'); return o;
  }
}



/* ------------------------------ comandanti ------------------------------ */
const CMD = {
  eng: { n: 'Ingegnere', d: '+10% di produzione per livello (metallo, cristallo, deuterio)' },
  adm: { n: 'Ammiraglio', d: '+15% ad attacco, scudi e struttura per livello, per navi e difese di questo pianeta' },
  qm: { n: 'Intendente', d: '+50% di capacità dei magazzini per livello' },
  sci: { n: 'Scienziato', d: '+25% per livello al contributo di questo laboratorio' },
  yard: { n: 'Capocantiere', d: '-10% per livello ai tempi di costruzione di edifici, navi e difese' },
};
const CMD_ENG_DIV = 3000, CMD_MAX = 3, CMD_RANK_XP = [50, 200, 600, 1500, 4000], CMD_RANKS = ['Recluta', 'Ufficiale', 'Veterano', 'Esperto', 'Maestro', 'Leggenda'];
const CMD_TRAITS = {
  eng: [['metallurgo', 'Metallurgo', '+10% produzione di metallo'], ['chimico', 'Chimico', '+15% produzione di deuterio']],
  adm: [['tattico', 'Tattico', '+10% di potenza della flotta e delle difese'], ['bastione', 'Bastione', '+20% alle difese del pianeta']],
  qm: [['avaro', 'Avaro', '+25% di capacità dei magazzini'], ['ricco', 'Mercante', '+8% di produzione totale del pianeta']],
  sci: [['visionario', 'Visionario', '+20% al contributo del laboratorio'], ['ingegnoso', 'Ingegnoso', '+15% di energia prodotta']],
  yard: [['meccanico', 'Meccanico', 'altri -10% ai tempi di costruzione'], ['architetto', 'Architetto', '+5 campi sul pianeta']],
};
const CMD_NAMES = ['Aiko', 'Boris', 'Carla', 'Dario', 'Elena', 'Farid', 'Greta', 'Hugo', 'Ines', 'Jonas', 'Kira', 'Luca', 'Mara', 'Nico', 'Olga', 'Pavel'], CMD_SURN = ['Vega', 'Orlov', 'Ferri', 'Kade', 'Moreau', 'Tanaka', 'Rossi', 'Novak', 'Silva', 'Brandt', 'Okoye', 'Lund'];
const cmdRank = pl => { let r = 0, x = (pl.cmd && pl.cmd.xp) || 0; for (const t of CMD_RANK_XP) if (x >= t) r++; return r; };
const cmdL = pl => pl.cmd.lv * (1 + 0.08 * cmdRank(pl));
const cmdTraitOf = pl => { const T = pl.cmd && CMD_TRAITS[pl.cmd.t]; return T ? T[(pl.cmd.trait || 0) % 2][0] : null; };
const cmdTr = (pl, id) => pl && pl.cmd && cmdRank(pl) >= 3 && cmdTraitOf(pl) === id ? 1 : 0;
const cmdName = pl => { if (pl.cmd && pl.cmd.name) return pl.cmd.name; const h = ((pl.id * 2654435761) >>> 0) + (pl.cmd ? pl.cmd.t.charCodeAt(0) * 97 : 0); return CMD_NAMES[h % CMD_NAMES.length] + ' ' + CMD_SURN[((h / 16) | 0) % CMD_SURN.length]; };
function cmdXp(st, pl, n) { if (!pl || !pl.cmd || !(n > 0)) return; const r0 = cmdRank(pl); pl.cmd.xp = (pl.cmd.xp || 0) + n; const r1 = cmdRank(pl); if (r1 > r0) { log(st, `${cmdName(pl)} (${CMD[pl.cmd.t].n} su ${pl.name}) è ora ${CMD_RANKS[r1]}${r1 === 3 ? ': specialità ' + CMD_TRAITS[pl.cmd.t][(pl.cmd.trait || 0) % 2][1] + ' sbloccata!' : '.'}`, 'ok'); st.ver++; } }
const cmdIs = (pl, t) => !!(pl && pl.cmd && pl.cmd.t === t);
let EVYARD = 1;
let EVEPI = {};
const yardMul = pl => (cmdIs(pl, 'yard') ? 1 - 0.1 * cmdL(pl) : 1) * (1 - 0.1 * cmdTr(pl, 'meccanico')) * EVYARD * (EVEPI[pl.id] || 1);
function setEvGlobals(st) { EVYARD = evMul(st, 'yard') * (1 - relBonus(st, 'build')); EVEPI = {}; for (const a of st.ev.act) if (a.id === 'epidemic' && a.until > st.t) { const pl = planetById(st, a.pid); EVEPI[a.pid] = pl && (cmdIs(pl, 'sci') || (pl.b.bl || 0) >= 8) ? 1.15 : 1.3; } }
const admMul = pl => cmdIs(pl, 'adm') ? 1 + 0.15 * cmdL(pl) + 0.1 * cmdTr(pl, 'tattico') : 1;
/* ---------- reliquie ---------- */
const RELIC = {
  r1: { n: 'Pepita vivente', k: 'm', d: 'produzione di metallo', v: [0.05, 0.08, 0.12] },
  r2: { n: 'Lente stellare', k: 'c', d: 'produzione di cristallo', v: [0.05, 0.08, 0.12] },
  r3: { n: 'Fiasco criogenico', k: 'd', d: 'produzione di deuterio', v: [0.05, 0.08, 0.12] },
  r4: { n: 'Cuore di reattore', k: 'e', d: 'energia prodotta', v: [0.05, 0.08, 0.12] },
  r5: { n: 'Astrolabio d\'ottone', k: 'fly', d: 'minor tempo di volo di tutte le flotte', v: [0.05, 0.08, 0.12] },
  r6: { n: 'Archivio quantistico', k: 'lab', d: 'potenza dei laboratori', v: [0.05, 0.08, 0.12] },
  r7: { n: 'Martello cosmico', k: 'build', d: 'minor tempo di costruzione (edifici e cantiere)', v: [0.05, 0.08, 0.12] },
  r8: { n: 'Scudo fantasma', k: 'def', d: 'forza delle difese e delle flotte che difendono', v: [0.05, 0.08, 0.12] },
  r9: { n: 'Bussola pirata', k: 'loot', d: 'bottino degli attacchi agli avamposti', v: [0.08, 0.12, 0.2] },
  r10: { n: 'Sigillo mercantile', k: 'fee', d: 'punti di commissione in meno al mercato', v: [0.02, 0.03, 0.05] },
  r11: { n: 'Mappa dei vuoti', k: 'exp', d: 'ritrovamenti nelle spedizioni', v: [0.08, 0.12, 0.2] }
};
const RAR = ['Comune', 'Rara', 'Leggendaria'];
const relSt = st => st.rel || (st.rel = { seq: 0, have: [], eq: [] });
const relSlots = st => 2 + Math.floor(Object.keys(st.ach || {}).length / 20);
const relVal = r => RELIC[r.t].v[r.q];
function relBonus(st, key) { if (!st.rel) return 0; let b = 0; for (const id of st.rel.eq) { const r = st.rel.have.find(x => x.id === id); if (r && RELIC[r.t].k === key) b += relVal(r); } return b; }
function relGive(st, force) {
  const R = relSt(st), ts = Object.keys(RELIC), x = rnd(st), q = force != null ? force : x < 0.6 ? 0 : x < 0.9 ? 1 : 2, t = ts[(rnd(st) * ts.length) | 0];
  const r = { id: ++R.seq, t, q }; R.have.push(r); bump(st, 'relics'); return r;
}
function relEquip(st, id) {
  const R = relSt(st), r = R.have.find(x => x.id === id); if (!r) return { ok: false, err: 'Reliquia non trovata' };
  if (R.eq.includes(id)) return { ok: true };
  if (R.eq.length >= relSlots(st)) return { ok: false, err: 'Slot esauriti (' + relSlots(st) + '): rimuovi una reliquia' };
  if (R.eq.some(e => R.have.find(x => x.id === e).t === r.t)) return { ok: false, err: 'Hai già equipaggiato una reliquia dello stesso tipo' };
  R.eq.push(id); setEvGlobals(st); st.ver++; return { ok: true };
}
function relUnequip(st, id) { const R = relSt(st); R.eq = R.eq.filter(e => e !== id); setEvGlobals(st); st.ver++; return { ok: true }; }
const cmdSlots = st => 1 + Math.floor(Object.keys(st.ach || {}).length / 6);
const cmdCount = st => st.planets.filter(p => !p.moon && p.cmd).length;
const cmdCost = (st, lv) => [100000, 50000, 25000].map(x => x * Math.pow(4, lv - 1) * (1 + 0.25 * Math.max(0, cmdCount(st) - (lv > 1 ? 1 : 0))));
function cmdHire(st, pid, type, trait) {
  const pl = planetById(st, pid); if (!pl || pl.moon || !CMD[type]) return { ok: false, err: 'Non valido' };
  if (pl.cmd) return { ok: false, err: 'Comandante già assegnato' };
  if (cmdCount(st) >= cmdSlots(st)) return { ok: false, err: 'Nessuno slot libero: sblocca altri achievement' };
  const c = cmdCost(st, 1); if (!canPay(pl, c)) return { ok: false, err: 'Risorse insufficienti' };
  RES.forEach((k, i) => pl.res[k] -= c[i]); pl.cmd = { t: type, lv: 1, xp: 0, trait: trait ? 1 : 0, name: cmdName({ id: pl.id, cmd: { t: type } }) }; log(st, `${CMD[type].n} ${pl.cmd.name} assunto su ${pl.name}.`, 'ok'); st.ver++; return { ok: true };
}
function cmdPromote(st, pid) {
  const pl = planetById(st, pid); if (!pl || !pl.cmd) return { ok: false, err: 'Nessun comandante' };
  if (pl.cmd.lv >= CMD_MAX) return { ok: false, err: 'Livello massimo' };
  const c = cmdCost(st, pl.cmd.lv + 1); if (!canPay(pl, c)) return { ok: false, err: 'Risorse insufficienti' };
  RES.forEach((k, i) => pl.res[k] -= c[i]); pl.cmd.lv++; st.ver++; return { ok: true };
}
function cmdDismiss(st, pid) { const pl = planetById(st, pid); if (!pl || !pl.cmd) return { ok: false }; delete pl.cmd; st.ver++; return { ok: true }; }

/* ------------------------------ eventi casuali ------------------------------ */
const EVT = {
  solar: { n: 'Tempesta solare', w: 2, dur: 12, bad: true, d: 'Energia prodotta -35% per 12 ore.' },
  boom: { n: 'Boom minerario', w: 2, dur: 12, d: 'Metallo e cristallo +40% per 12 ore.' },
  merchant: { n: 'Mercante di passaggio', w: 2, dur: 24, d: 'Commissioni di scambio ridotte al 5% per 24 ore.' },
  asteroid: { n: 'Asteroide ricco', w: 2, d: 'Una colonia riceve metallo e cristallo.' },
  wreck: { n: 'Relitto alla deriva', w: 1.5, d: 'Una colonia recupera cristallo e deuterio.' },
  discovery: { n: 'Scoperta scientifica', w: 1, d: 'La ricerca in corso si accorcia del 25%.' },
  ambush: { n: 'Segnale pirata', w: 1, bad: true, d: 'Alcuni avamposti anticipano il prossimo raid.' },
  vein: { n: 'Filone di deuterio', w: 1.5, dur: 24, d: 'Produzione di deuterio +60% per 24 ore.' },
  festival: { n: 'Festival del cantiere', w: 1.5, dur: 12, d: 'Tempi di costruzione di edifici, navi e difese -30% per 12 ore.' },
  strike: { n: 'Sciopero dei minatori', w: 1.2, dur: 12, bad: true, d: 'Una colonia produce solo il 30% per 12 ore (65% con un Ingegnere).' },
  reactor: { n: 'Guasto al reattore', w: 1, dur: 12, bad: true, d: 'Centrali a fusione e satelliti solari producono la metà per 12 ore.' },
  subsidy: { n: 'Sussidio imperiale', w: 1.2, d: 'Ogni colonia riceve un contributo in risorse.' },
  truce: { n: 'Tregua pirata', w: 0.8, dur: 48, d: 'Nessun avamposto lancia raid per 48 ore.' },
  season: { n: 'Stagione di raid', w: 0.8, bad: true, d: 'Gli avamposti dimezzano l\'attesa per il prossimo raid.' },
  blackout: { n: 'Blackout', w: 0, dur: 6, bad: true, d: 'Energia -60% per 6 ore.' },
  distress: { n: 'Segnale di soccorso', w: 1.2, choice: true, d: 'Una nave civile chiede aiuto.' },
  suspect: { n: 'Relitto sospetto', w: 1.2, choice: true, d: 'Un relitto che potrebbe nascondere qualcosa.' },
  researcher: { n: 'Offerta di un ricercatore', w: 1, choice: true, d: 'Uno scienziato offre i suoi servigi.' },
  smuggler: { n: 'Contrabbandiere', w: 1, choice: true, d: 'Un contrabbandiere vende a metà prezzo.' },
  tax: { n: 'Tassa del mercante pirata', w: 1, choice: true, d: 'Un emissario pirata chiede un tributo.' },
  deserter: { n: 'Disertore pirata', w: 0.9, choice: true, d: 'Un pilota pirata chiede asilo.' },
  geyser: { n: 'Geyser di deuterio', w: 1, dur: 24, kinds: ['ice', 'gas'], pid: 1, d: 'Una colonia ghiacciata o gassosa produce il 80% di deuterio in più per 24 ore.' },
  eruption: { n: 'Eruzione vulcanica', w: 0.8, dur: 12, kinds: ['lava'], pid: 1, d: 'Su una colonia vulcanica energia +50%, metallo e cristallo -20% per 12 ore.' },
  sandstorm: { n: 'Tempesta di sabbia', w: 0.8, dur: 12, kinds: ['desert'], pid: 1, bad: true, d: 'Su una colonia desertica solare -40% ma metallo +25% per 12 ore.' },
  tide: { n: 'Marea cristallina', w: 0.8, dur: 24, kinds: ['ocean'], pid: 1, d: 'Una colonia oceanica produce il 50% di cristallo in più per 24 ore.' },
  epidemic: { n: 'Epidemia', w: 0.9, dur: 12, pid: 1, bad: true, d: 'Una colonia costruisce il 30% più lentamente per 12 ore (15% con un comandante scienziato o un laboratorio di livello 8).' },
  meteors: { n: 'Pioggia di meteoriti', w: 1, d: 'I campi di detriti crescono del 50% e ne compaiono di nuovi vicino alle tue colonie.' },
  ionic: { n: 'Ionosfera instabile', w: 1, dur: 6, bad: true, d: 'Tutte le flotte, anche i raid pirata, volano il 30% più lente per 6 ore.' },
  goldrush: { n: 'Febbre dell\'oro', w: 1, dur: 24, d: 'Per 24 ore il metallo vale di più: cambiandolo con cristallo o deuterio ricevi il 25% in più, vendendo cristallo o deuterio per metallo ricevi il 25% in meno.' },
  dispute: { n: 'Disputa tra coloni', w: 0.9, choice: true, d: 'Minatori e civili litigano su una colonia.' },
  mercenary: { n: 'Flotta mercenaria', w: 0.8, choice: true, d: 'Una flotta si offre a noleggio per 24 ore.' },
  cartographer: { n: 'Cartografo errante', w: 0.8, choice: true, d: 'Un cartografo vende la posizione di un avamposto.' },
  ruinsig: { n: 'Rovine antiche individuate', w: 1.1, d: 'Una rovina antica compare sulla mappa: mandaci una spedizione.' },
  ruin: { n: 'Rovine antiche', w: 0, choice: true, d: 'La tua flotta è arrivata a una rovina antica.' },
  clandestine: { n: 'Ricerca clandestina', w: 0.8, choice: true, d: 'Un laboratorio offre un esperimento rischioso.' },
  dispute_m: { n: 'Minatori favoriti', w: 0, dur: 12, d: 'Produzione +20% su una colonia.' },
  dispute_c: { n: 'Civili favoriti', w: 0, dur: 24, d: 'Energia +30% ma produzione -10% su una colonia.' },
  merc: { n: 'Flotta mercenaria in servizio', w: 0, dur: 24, d: 'Navi a noleggio: spariscono alla scadenza.' },
  anomaly: { n: 'Anomalia spaziale', w: 0.9, choice: true, d: 'Un fenomeno sconosciuto vicino a una colonia.' },
};
const evActive = (st, id) => st.ev.act.find(a => a.id === id && a.until > st.t);
function evMul(st, k) {
  if (!st.ev || !st.ev.act.length) return 1;
  if (k === 'energy') return (evActive(st, 'solar') ? 0.65 : 1) * (evActive(st, 'blackout') ? 0.4 : 1);
  if (k === 'energyF') return evActive(st, 'reactor') ? 0.5 : 1;
  if (k === 'prod') return evActive(st, 'boom') ? 1.4 : 1;
  if (k === 'dprod') return evActive(st, 'vein') ? 1.6 : 1;
  if (k === 'yard') return evActive(st, 'festival') ? 0.7 : 1;
  return 1;
}
const evPl = (st, pl, id) => st.ev && st.ev.act.length ? st.ev.act.find(a => a.id === id && a.pid === pl.id && a.until > st.t) : null;
function runEvent(st) {
  st.ev.next = st.t + (20 + rnd(st) * 30) * H;
  const cs = st.planets.filter(p => !p.moon); if (!cs.length) return;
  const ids = Object.keys(EVT); let tot = 0; for (const id of ids) tot += EVT[id].w;
  let x = rnd(st) * tot, id = ids[0]; for (const i of ids) { x -= EVT[i].w; if (x <= 0) { id = i; break; } }
  if (id === 'discovery' && !st.rq.length) id = 'asteroid';
  if (id === 'researcher' && !st.rq.length) id = 'distress';
  if (EVT[id].choice && st.ev.pend.length >= 3) id = 'subsidy';
  if (id === 'ruinsig' && Object.keys(ruinsOf(st)).length >= RUIN_MAX) id = 'asteroid';
  if (id === 'ambush' && !Object.keys(st.outposts).length) id = 'wreck';
  if (id === 'cartographer' && !Object.keys(st.outposts).length) id = 'distress';
  if (id === 'clandestine' && !Object.keys(st.tech).some(k => st.tech[k] > 0 && TECH[k] && !(TECH[k].max && st.tech[k] >= TECH[k].max))) id = 'distress';
  let e = EVT[id], pool = cs; if (e.kinds) { pool = cs.filter(c => e.kinds.includes(c.kind)); if (!pool.length) { id = 'boom'; pool = cs; } }
  e = EVT[id]; const pl = pool[(rnd(st) * pool.length) | 0]; let txt = e.n + '.';
  if (e.choice) { const en = mkChoice(st, id, pl); st.ev.pend.push(en); txt = `${e.n} su ${pl.name}: serve una tua decisione (entro 24 ore).`; }
  else if (id === 'subsidy') {
    let tot = 0; for (const c of cs) { const r = c._r || rates(st, c); for (const k of RES) { const g = Math.max(0, Math.min(Math.floor(Math.max(k === 'm' ? 3000 : k === 'c' ? 1500 : 500, r.ph[k] * 3)), capOf(c, k) - c.res[k])); c.res[k] += g; tot += g; } }
    txt = `${e.n}: ${tot} risorse distribuite alle colonie.`;
  } else if (id === 'season') { for (const o of Object.values(st.outposts)) o.nextRaid = st.t + Math.max(0, o.nextRaid - st.t) * 0.5; txt = `${e.n}: gli avamposti si preparano a colpire più spesso.`; }
  else if (id === 'meteors') {
    let n = 0; for (const k in st.debris) { st.debris[k].m *= 1.5; st.debris[k].c *= 1.5; n++; }
    const near = cs.slice().sort(() => rnd(st) - 0.5).slice(0, 2); for (const c of near) { const r = c._r || rates(st, c), k = key(c.g, c.s, c.p), d = st.debris[k] || (st.debris[k] = { m: 0, c: 0 }); d.m += Math.max(8000, r.ph.m * 6); d.c += Math.max(4000, r.ph.c * 4); n++; }
    txt = `${e.n}: ${n} campi di detriti da raccogliere con le Riciclatrici.`;
  }
  else if (e.dur) { const isP = id === 'strike' || e.pid, a = st.ev.act.find(z => z.id === id && (!isP || z.pid === pl.id)); if (a) a.until = st.t + e.dur * H; else { const en = { id, until: st.t + e.dur * H }; if (isP) en.pid = pl.id; st.ev.act.push(en); } txt = id === 'strike' ? `${e.n} su ${pl.name}: produzione al 30% per 12 ore.` : e.pid ? `${e.n} su ${pl.name}: ${e.d}` : `${e.n}: ${e.d}`; if (id === 'festival') EVYARD = 0.7; }
  else if (id === 'asteroid' || id === 'wreck') {
    const r = pl._r || rates(st, pl), base = Math.max(1, 6 + 4 * rnd(st));
    const gain = id === 'asteroid' ? { m: Math.max(5000, r.ph.m * base), c: Math.max(2500, r.ph.c * base * 0.6), d: 0 } : { m: 0, c: Math.max(4000, r.ph.c * base), d: Math.max(2000, r.ph.d * base * 0.8) };
    for (const k of RES) { const g = Math.max(0, Math.min(Math.floor(gain[k]), capOf(pl, k) - pl.res[k])); gain[k] = g; pl.res[k] += g; }
    txt = gain.m + gain.c + gain.d < 1 ? `${e.n} su ${pl.name}, ma i magazzini sono pieni.` : `${e.n} su ${pl.name}: +${Math.floor(gain.m)} metallo, +${Math.floor(gain.c)} cristallo, +${Math.floor(gain.d)} deuterio.`;
  } else if (id === 'ruinsig') { const ru = ruinSpawn(st); txt = ru ? `${e.n} in ${ru.key}: invia una spedizione per esplorarle (restano visibili 7 giorni).` : `${e.n}, ma i segnali sono troppo deboli.`; }
  else if (id === 'discovery') { const q = st.rq[0]; q.end = st.t + (q.end - st.t) * 0.75; txt = `${e.n}: ${nameOf(q.id)} termina prima.`; }
  else if (id === 'ambush') {
    const list = Object.values(st.outposts).filter(o => cs.some(c => c.g === o.g && Math.abs(o.s - c.s) <= reachOf(o)));
    for (let i = 0; i < Math.min(2, list.length); i++) { const o = list.splice((rnd(st) * list.length) | 0, 1)[0]; o.nextRaid = Math.min(o.nextRaid, st.t + (2 + rnd(st) * 4) * H); }
    txt = `${e.n}: alcuni avamposti preparano un raid imminente.`;
  }
  st.ev.hist.unshift({ t: st.t, id, txt }); if (st.ev.hist.length > 30) st.ev.hist.length = 30;
  bump(st, 'events'); log(st, txt, e.bad ? 'warn' : 'ok');
}

/* ---------- eventi con scelta ---------- */
const CHOICE_DEF = { distress: 'no', suspect: 'no', researcher: 'no', smuggler: 'no', tax: 'refuse', deserter: 'hand', anomaly: 'no', dispute: 'civil', mercenary: 'no', cartographer: 'no', clandestine: 'no', ruin: 'leave' };
const hmax = (v, lo) => Math.max(lo, Math.floor(v));
function mkChoice(st, id, pl) {
  const r = pl._r || rates(st, pl), ph = r.ph, en = { uid: ++st.ev.uid, id, pid: pl.id, t: st.t, until: st.t + 24 * H };
  if (id === 'distress') Object.assign(en, { cost: hmax(ph.d * 4, 3000), rm: hmax(ph.m * 8, 8000), rc: hmax(ph.c * 10, 6000) });
  else if (id === 'suspect') Object.assign(en, { safe: { c: hmax(ph.c * 8, 5000), d: hmax(ph.d * 4, 2000) }, rich: { m: hmax(ph.m * 10, 15000), c: hmax(ph.c * 22, 12000), d: hmax(ph.d * 14, 6000) } });
  else if (id === 'researcher') en.cost = hmax(ph.c * 30, 30000);
  else if (id === 'smuggler') {
    const ids = ['n_fp', 'n_cr', 'n_bs', 'd_pl', 'd_gc', 'd_hl', 'd_ic'].filter(u => unitInfo(st, pl, u, 1).ok || reqOk(st, pl, UNITS[u].req));
    const u = ids.length ? ids[(rnd(st) * ids.length) | 0] : 'd_rl', uc = unitCost(st, u), unitV = uc[0] + 1.6 * uc[1] + 3 * uc[2], prodV = ph.m + 1.6 * ph.c + 3 * ph.d;
    en.unit = u; en.n = Math.max(1, Math.min(60, Math.floor(prodV * 12 / unitV))); en.cost = uc.map(x => Math.floor(x * en.n * 0.5));
  } else if (id === 'tax') en.amt = { m: hmax(pl.res.m * 0.12, 2000), c: hmax(pl.res.c * 0.12, 1000), d: hmax(pl.res.d * 0.12, 300) };
  else if (id === 'deserter') en.n = 4 + Math.min(20, colonyCount(st) * 2);
  else if (id === 'dispute') en.cost = hmax(ph.c * 10, 8000);
  else if (id === 'mercenary') {
    const ids = ['n_fp', 'n_cr', 'n_bs', 'n_bc'].filter(u => unitInfo(st, pl, u, 1).ok || reqOk(st, pl, UNITS[u].req));
    const u = ids.length ? ids[ids.length - 1 - ((rnd(st) * Math.min(2, ids.length)) | 0)] : 'n_fl', uc = unitCost(st, u), unitV = uc[0] + 1.6 * uc[1] + 3 * uc[2], prodV = ph.m + 1.6 * ph.c + 3 * ph.d;
    en.unit = u; en.n = Math.max(2, Math.min(80, Math.floor(prodV * 20 / unitV))); en.cost = uc.map(x => Math.floor(x * en.n * 0.4));
  } else if (id === 'cartographer') {
    const list = Object.values(st.outposts), loc = list.filter(o => o.g === pl.g), pool = loc.length ? loc : list, o = pool[(rnd(st) * pool.length) | 0];
    en.key = o ? o.key : null; en.cost = { c: hmax(ph.c * 6, 6000), d: hmax(ph.d * 3, 2500) };
  } else if (id === 'clandestine') {
    const ts = Object.keys(st.tech).filter(k => st.tech[k] > 0 && TECH[k] && !(TECH[k].max && st.tech[k] >= TECH[k].max)); en.tech = ts[(rnd(st) * ts.length) | 0] || null;
    en.safe = { c: hmax(ph.c * 6, 5000), d: hmax(ph.d * 3, 2000) };
  }
  else if (id === 'anomaly') Object.assign(en, { cost: hmax(ph.d * 5, 4000), rc: hmax(ph.c * 30, 20000), rm: hmax(ph.m * 15, 20000) });
  return en;
}
function mapIntel(st, o, title) {
  touch(st, o);
  const it = { t: st.t, level: o.level, key: o.key, loot: { m: Math.floor(o.loot.m), c: Math.floor(o.loot.c), d: Math.floor(o.loot.d) }, fleet: {}, def: {}, away: Object.assign({}, o.away) };
  for (const id in o.fleet) if (o.fleet[id] >= 1) it.fleet[id] = Math.floor(o.fleet[id]);
  for (const id in o.def) if (o.def[id] >= 1) it.def[id] = Math.floor(o.def[id]);
  st.intel[o.key] = it; addReport(st, { kind: 'spy', ok: 'neutral', title: `${title} ${o.key}`, lines: [`Avamposto livello ${o.level} nel settore ${o.key}.`], intel: it });
}
function mercExpire(st, a) {
  const pl = planetById(st, a.pid); if (!pl) return; let left = a.n; const box = a.unit.startsWith('d_') ? pl.def : pl.fleet;
  const t = Math.min(left, box[a.unit] || 0); if (t) { box[a.unit] -= t; if (box[a.unit] <= 0) delete box[a.unit]; left -= t; }
  for (const m of st.missions) { if (left <= 0) break; if (m.side !== 'e' && m.from === pl.id && m.fleet[a.unit]) { const x = Math.min(left, m.fleet[a.unit]); m.fleet[a.unit] -= x; if (m.fleet[a.unit] <= 0) delete m.fleet[a.unit]; left -= x; } }
  log(st, `Il contratto dei mercenari su ${pl.name} è scaduto: le navi se ne vanno.`, 'warn');
}
function rushRaids(st, n, lo, span) {
  const cs = st.planets.filter(p => !p.moon), list = Object.values(st.outposts).filter(o => cs.some(c => c.g === o.g && Math.abs(o.s - c.s) <= reachOf(o)));
  for (let i = 0; i < Math.min(n, list.length); i++) { const o = list.splice((rnd(st) * list.length) | 0, 1)[0]; o.nextRaid = Math.min(o.nextRaid, st.t + (lo + rnd(st) * span) * H); }
  return Math.min(n, list.length + n);
}
const fmtR = o => [o.m ? `${o.m} metallo` : '', o.c ? `${o.c} cristallo` : '', o.d ? `${o.d} deuterio` : ''].filter(Boolean).join(', ');
function ruinPrize(st, pl) {
  const ph = (pl._r || rates(st, pl)).ph;
  return { big: { m: hmax(ph.m * 24, 30000), c: hmax(ph.c * 20, 20000), d: hmax(ph.d * 14, 8000) }, small: { m: hmax(ph.m * 6, 6000), c: hmax(ph.c * 5, 4000), d: hmax(ph.d * 3, 1500) } };
}
function choiceView(st, e) {
  const pl = planetById(st, e.pid) || st.planets[0], can = c => canPay(pl, [c.m || 0, c.c || 0, c.d || 0]), N = EVT[e.id].n;
  const o = (k, label, ok) => ({ k, label, ok: ok !== false });
  switch (e.id) {
    case 'distress': return { title: N, text: `Una nave civile in avaria vicino a ${pl.name} chiede carburante. Aiutarla costa ${e.cost} deuterio; in cambio ti ripagano con ${e.rm} metallo e ${e.rc} cristallo.`, opts: [o('help', `Aiuta (-${e.cost} deuterio)`, can({ d: e.cost })), o('no', 'Ignora')] };
    case 'suspect': return { title: N, text: `Un relitto alla deriva vicino a ${pl.name}. Recuperarlo subito rende ${fmtR(e.safe)}. Indagare a fondo può portare ${fmtR(e.rich)} (55%), ma potrebbe essere un'esca pirata (45%) che anticipa dei raid.`, opts: [o('safe', 'Recupera subito'), o('probe', 'Indaga (rischioso)'), o('no', 'Lascia stare')] };
    case 'researcher': return { title: N, text: `Uno scienziato indipendente propone di dimezzare il tempo residuo della ricerca in corso per ${e.cost} cristallo.`, opts: [o('pay', `Accetta (-${e.cost} cristallo)`, can({ c: e.cost }) && st.rq.length > 0), o('no', 'Declina')] };
    case 'smuggler': return { title: N, text: `Un contrabbandiere vende ${e.n} × ${UNITS[e.unit].n} a metà prezzo (${fmtR({ m: e.cost[0], c: e.cost[1], d: e.cost[2] })}). La merce arriva subito su ${pl.name}.`, opts: [o('buy', 'Compra', can({ m: e.cost[0], c: e.cost[1], d: e.cost[2] })), o('no', 'Rifiuta')] };
    case 'tax': return { title: N, text: `Un emissario pirata chiede un tributo di ${fmtR(e.amt)} da ${pl.name}. Se rifiuti, diversi avamposti anticiperanno i loro raid.`, opts: [o('pay', 'Paga', can(e.amt)), o('refuse', 'Rifiuta')] };
    case 'deserter': return { title: N, text: `Un pilota pirata con ${e.n} caccia leggeri chiede asilo a ${pl.name}. Potrebbe essere una spia (30%): in quel caso perdi il 10% delle risorse del pianeta. Consegnarlo ai pirati ritarda i loro raid di 24 ore.`, opts: [o('take', `Accogli (+${e.n} Caccia leggeri)`), o('hand', 'Consegnalo')] };
    case 'anomaly': return { title: N, text: `Un'anomalia spaziale vicino a ${pl.name}. Studiarla costa ${e.cost} deuterio e può rendere ${e.rm} metallo e ${e.rc} cristallo (60%), ma può causare un blackout di 6 ore (40%).`, opts: [o('study', `Studia (-${e.cost} deuterio)`, can({ d: e.cost })), o('no', 'Ignora')] };
    case 'dispute': return { title: N, text: `Su ${pl.name} i minatori chiedono turni più lunghi e i civili più energia per le abitazioni. Se dai ragione ai minatori (${e.cost} cristallo) la produzione sale del 20% per 12 ore. Se dai ragione ai civili (gratis) l'energia sale del 30% per 24 ore ma la produzione cala del 10%.`, opts: [o('miners', `Minatori (-${e.cost} cristallo)`, can({ c: e.cost })), o('civil', 'Civili (gratis)')] };
    case 'mercenary': return { title: N, text: `Una compagnia di ventura noleggia ${e.n} × ${UNITS[e.unit].n} per 24 ore su ${pl.name}, al prezzo di ${fmtR({ m: e.cost[0], c: e.cost[1], d: e.cost[2] })}. Alla scadenza le navi se ne vanno: se non le usi, perdi il pagamento. Ciò che conquisti con loro resta tuo.`, opts: [o('hire', 'Noleggia', can({ m: e.cost[0], c: e.cost[1], d: e.cost[2] })), o('no', 'Rifiuta')] };
    case 'cartographer': { const o2 = e.key && st.outposts[e.key]; return { title: N, text: `Un cartografo vende le coordinate di un avamposto pirata e una mappa completa di flotte e difese per ${fmtR(e.cost)}. Il bersaglio è nel settore ${e.key || '—'}.`, opts: [o('pay', `Compra (${fmtR(e.cost)})`, can(e.cost) && !!o2), o('no', 'Rifiuta')] }; }
    case 'ruin': { const q = ruinPrize(st, pl); return { title: N, text: `La flotta è arrivata alle rovine ${e.key}: strutture di una civiltà scomparsa. Aprire il sigillo centrale può dare una reliquia rara e ${fmtR(q.big)} (55%), ma può far crollare tutto (45%) e costare un quarto delle navi. Una scansione prudente rende ${fmtR(q.small)} e il 20% di trovare una reliquia. Se te ne vai, le rovine restano ancora un po' sulla mappa.`, opts: [o('open', 'Apri il sigillo'), o('scan', 'Scansione prudente'), o('leave', 'Ritirati')] }; }
    case 'clandestine': return { title: N, text: `Un team di ${pl.name} propone un esperimento su ${e.tech ? nameOf(e.tech) : 'una tecnologia'}. Se riesce (50%) la tecnologia sale di un livello gratis. Se fallisce perdi il 15% delle risorse e la colonia si ferma al 30% per 12 ore. In alternativa raccogli solo i dati sicuri: ${fmtR(e.safe)}.`, opts: [o('risk', 'Tenta l\'esperimento', !!e.tech), o('safe', 'Solo i dati sicuri'), o('no', 'Vieta')] };
  }
  return { title: N, text: '', opts: [] };
}
function evChoose(st, uid, k, auto) {
  const i = st.ev.pend.findIndex(x => x.uid === uid); if (i < 0) return { ok: false, err: 'Scelta non più disponibile' };
  const e = st.ev.pend[i], pl = planetById(st, e.pid) || st.planets[0], v = choiceView(st, e), opt = v.opts.find(x => x.k === k);
  if (!opt) return { ok: false, err: 'Opzione non valida' }; if (!opt.ok && !auto) return { ok: false, err: 'Non puoi permetterti questa opzione' };
  const give = g => { const got = {}; for (const r of RES) { const a = Math.max(0, Math.min(Math.floor(g[r] || 0), capOf(pl, r) - pl.res[r])); pl.res[r] += a; got[r] = a; } return got; };
  const take = c => { for (const r of RES) pl.res[r] = Math.max(0, pl.res[r] - (c[r] || 0)); };
  let msg = '', good = false;
  if (!opt.ok) { k = CHOICE_DEF[e.id]; msg = '(scelta predefinita) '; }
  if (e.id === 'distress') { if (k === 'help') { good = true; take({ d: e.cost }); const g = give({ m: e.rm, c: e.rc }); msg += `Hai aiutato la nave: ${fmtR(g)}.`; } else msg += 'Hai ignorato la richiesta.'; }
  else if (e.id === 'suspect') {
    if (k === 'safe') msg += `Relitto recuperato: ${fmtR(give(e.safe))}.`;
    else if (k === 'probe') { if (rnd(st) < 0.55) { good = true; msg += `Il relitto nascondeva un tesoro: ${fmtR(give(e.rich))}.`; } else { rushRaids(st, 3, 1, 4); msg += 'Era un\'esca: alcuni avamposti preparano un raid imminente.'; } }
    else msg += 'Hai lasciato il relitto dov\'era.';
  }
  else if (e.id === 'researcher') { if (k === 'pay' && st.rq.length) { good = true; take({ c: e.cost }); const q = st.rq[0]; q.end = st.t + (q.end - st.t) * 0.5; msg += `Ricerca accelerata: ${nameOf(q.id)} termina prima.`; } else msg += 'Offerta declinata.'; }
  else if (e.id === 'smuggler') { if (k === 'buy') { good = true; take({ m: e.cost[0], c: e.cost[1], d: e.cost[2] }); (e.unit.startsWith('d_') ? pl.def : pl.fleet)[e.unit] = ((e.unit.startsWith('d_') ? pl.def : pl.fleet)[e.unit] || 0) + e.n; msg += `Acquistati ${e.n} × ${UNITS[e.unit].n}.`; } else msg += 'Il contrabbandiere se ne va.'; }
  else if (e.id === 'tax') { if (k === 'pay') { take(e.amt); msg += `Tributo pagato: ${fmtR(e.amt)}.`; } else { rushRaids(st, 3, 1, 5); msg += 'Hai rifiutato: i pirati preparano la rappresaglia.'; } }
  else if (e.id === 'deserter') {
    if (k === 'take') { pl.fleet.n_fl = (pl.fleet.n_fl || 0) + e.n; if (rnd(st) < 0.3) { take({ m: pl.res.m * 0.1, c: pl.res.c * 0.1, d: pl.res.d * 0.1 }); msg += 'Era una spia! Ha sabotato i magazzini (-10% risorse).'; } else { good = true; msg += `Il disertore porta ${e.n} Caccia leggeri.`; } }
    else { for (const o of Object.values(st.outposts)) o.nextRaid += 24 * H; msg += 'Consegnato: i pirati ritardano i raid di 24 ore.'; }
  }
  else if (e.id === 'anomaly') { if (k === 'study') { take({ d: e.cost }); if (rnd(st) < 0.6) { good = true; msg += `Scoperta fruttuosa: ${fmtR(give({ m: e.rm, c: e.rc }))}.`; } else { st.ev.act.push({ id: 'blackout', until: st.t + 6 * H }); msg += 'L\'anomalia causa un blackout di 6 ore.'; } } else msg += 'Hai ignorato l\'anomalia.'; }
  else if (e.id === 'dispute') {
    if (k === 'miners') { good = true; take({ c: e.cost }); st.ev.act.push({ id: 'dispute_m', pid: pl.id, until: st.t + 12 * H }); msg += 'Hai dato ragione ai minatori: produzione +20% per 12 ore.'; }
    else { st.ev.act.push({ id: 'dispute_c', pid: pl.id, until: st.t + 24 * H }); msg += 'Hai dato ragione ai civili: energia +30%, produzione -10% per 24 ore.'; }
  }
  else if (e.id === 'mercenary') {
    if (k === 'hire') { good = true; take({ m: e.cost[0], c: e.cost[1], d: e.cost[2] }); const box = e.unit.startsWith('d_') ? pl.def : pl.fleet; box[e.unit] = (box[e.unit] || 0) + e.n; st.ev.act.push({ id: 'merc', pid: pl.id, unit: e.unit, n: e.n, until: st.t + 24 * H }); msg += `Ingaggiati ${e.n} × ${UNITS[e.unit].n} per 24 ore su ${pl.name}.`; } else msg += 'I mercenari ripartono.';
  }
  else if (e.id === 'cartographer') {
    const o2 = e.key && st.outposts[e.key];
    if (k === 'pay' && o2) { good = true; take(e.cost); mapIntel(st, o2, 'Cartografo'); msg += `Mappa ricevuta: avamposto ${o2.key} (livello ${o2.level}).`; } else msg += 'Hai rifiutato la mappa.';
  }
  else if (e.id === 'ruin') {
    const m = st.missions.find(x => x.id === e.mid), q = ruinPrize(st, pl), R = ruinsOf(st);
    const relMsg = r => ` Reliquia trovata: ${RELIC[r.t].n} (${RAR[r.q].toLowerCase()}).`;
    if (k === 'open') {
      if (rnd(st) < 0.55) { good = true; const r = relGive(st, rnd(st) < 0.5 ? 1 : 2); msg += `Il sigillo si apre: ${fmtR(give(q.big))}.` + relMsg(r); bump(st, 'ruinsDone'); delete R[e.key]; }
      else {
        let lostN = 0; if (m) for (const id of Object.keys(m.fleet)) { if (id === 'n_col') continue; const n = Math.floor(m.fleet[id] * 0.25); if (n > 0) { m.fleet[id] -= n; lostN += n; } }
        msg += `Le rovine crollano: ${lostN} navi perdute.`; delete R[e.key];
      }
    } else if (k === 'scan') {
      good = true; msg += `Scansione completata: ${fmtR(give(q.small))}.`; if (rnd(st) < 0.2) msg += relMsg(relGive(st, 0)); bump(st, 'ruinsDone'); delete R[e.key];
    } else msg += 'Ti ritiri dalle rovine, che restano sulla mappa finché non scadono.';
    if (m) { delete m.hold; m.phase = 'back'; m.tRet = st.t + m.dur; }
  }
  else if (e.id === 'clandestine') {
    if (k === 'risk' && e.tech) {
      if (rnd(st) < 0.5) { good = true; st.tech[e.tech] = (st.tech[e.tech] || 0) + 1; msg += `Esperimento riuscito: ${nameOf(e.tech)} sale al livello ${st.tech[e.tech]}.`; }
      else { take({ m: pl.res.m * 0.15, c: pl.res.c * 0.15, d: pl.res.d * 0.15 }); st.ev.act.push({ id: 'strike', pid: pl.id, until: st.t + 12 * H }); msg += 'Incidente in laboratorio: -15% risorse e produzione ridotta per 12 ore.'; }
    } else if (k === 'safe') { good = true; msg += `Dati sicuri: ${fmtR(give(e.safe))}.`; } else msg += 'Esperimento vietato.';
  }
  if (good) bump(st, 'luck');
  st.ev.pend.splice(i, 1); st.ev.hist.unshift({ t: st.t, id: e.id, txt: `${EVT[e.id].n}: ${msg}` }); if (st.ev.hist.length > 30) st.ev.hist.length = 30;
  bump(st, 'choices'); log(st, `${EVT[e.id].n}: ${msg}`, 'ok'); st.ver++; return { ok: true, msg };
}


/* ------------------------------ mercante ------------------------------ */
const PRICE = { m: 1, c: 1.6, d: 3 };
const tradeFee = st => Math.max(0.02, (evActive(st, 'merchant') ? 0.05 : 0.2) - relBonus(st, 'fee'));
const goldMul = (st, give, get) => evActive(st, 'goldrush') ? (give === 'm' && get !== 'm' ? 1.25 : get === 'm' && give !== 'm' ? 0.75 : 1) : 1;
/* mercato dinamico: i prezzi di cristallo e deuterio oscillano attorno al valore base (st.mk, creato al volo nei vecchi salvataggi) */
const MK_STEP = 6 * 3600;
function mkInit(st) { st.mk = { c: 1, d: 1, next: st.t + MK_STEP, h: [{ t: st.t, c: 1, d: 1 }], news: null }; }
const mkMul = (st, k) => (st.mk && st.mk[k]) || 1;
const priceOf = (st, k) => PRICE[k] * mkMul(st, k);
function mkStep(st) {
  const M = st.mk; let news = null;
  for (const k of ['c', 'd']) {
    let x = M[k]; x += (1 - x) * 0.18 + (rnd(st) - 0.5) * 0.16;
    if (rnd(st) < 0.07) { const up = rnd(st) < 0.5; x *= up ? 1.3 : 0.75; news = `${up ? 'Domanda alle stelle' : 'Eccesso di offerta'}: ${RN[k].toLowerCase()} ${up ? 'rincara' : 'crolla'} sul mercato.`; }
    M[k] = Math.max(0.6, Math.min(1.7, x));
  }
  M.h.push({ t: M.next, c: M.c, d: M.d }); if (M.h.length > 80) M.h.shift(); M.next += MK_STEP;
  if (news) { M.news = { t: st.t, txt: news }; log(st, news, 'ok'); }
}
const tradeQuote = (st, give, get, amt) => Math.floor(amt * priceOf(st, give) / priceOf(st, get) * (1 - tradeFee(st)) * goldMul(st, give, get));
function trade(st, pid, give, get, amt) {
  const pl = planetById(st, pid); amt = Math.floor(amt);
  if (!pl || pl.moon || give === get || !PRICE[give] || !PRICE[get] || !(amt > 0)) return { ok: false, err: 'Scambio non valido' };
  if (pl.res[give] < amt) return { ok: false, err: 'Risorse insufficienti' };
  const got = tradeQuote(st, give, get, amt); if (got < 1) return { ok: false, err: 'Quantità troppo bassa' };
  if (pl.res[get] + got > capOf(pl, get)) return { ok: false, err: 'Magazzino di destinazione pieno' };
  pl.res[give] -= amt; pl.res[get] += got; bump(st, 'trades'); bump(st, 'tradedV', Math.floor(amt * PRICE[give])); st.ver++; return { ok: true, got };
}

/* ------------------------------ campagna ------------------------------ */
const RESPAWN_P = 0.35;
const finalScore = st => score(st) + Math.max(0, 30000 - Math.floor(st.t / 86400) * 150);
function campInfo(st) {
  const gs = []; for (let g = 1; g <= NG; g++) gs.push({ g, left: Object.values(st.outposts).filter(o => o.g === g).length, killed: (st.camp.k && st.camp.k[g]) || 0, lib: st.camp.lib[g] != null, t: st.camp.lib[g] });
  return { gs, won: st.camp.won, final: st.camp.final, libCount: gs.filter(x => x.lib).length };
}
function campCheck(st) {
  for (let g = 1; g <= NG; g++) {
    if (st.camp.lib[g] != null) continue;
    if (Object.values(st.outposts).some(o => o.g === g)) continue;
    st.camp.lib[g] = st.t; const rw = [2e6 * g, 1e6 * g, 5e5 * g], home = st.planets.find(p => !p.moon); if (home) RES.forEach((k, i) => home.res[k] += rw[i]);
    log(st, `GALASSIA ${g} LIBERATA! Premio: ${rw[0]} metallo, ${rw[1]} cristallo, ${rw[2]} deuterio su ${home ? home.name : '—'}.`, 'ok');
    addReport(st, { kind: 'info', ok: 'good', title: `Galassia ${g} liberata`, lines: [`Tutti gli avamposti pirata della galassia ${g} sono stati eradicati.`, `Premio: ${rw[0]} metallo, ${rw[1]} cristallo, ${rw[2]} deuterio.`] });
  }
  if (st.camp.won == null && Object.keys(st.camp.lib).length >= NG) { st.camp.won = st.t; st.camp.cols = colonyCount(st); st.camp.final = finalScore(st); log(st, `VITTORIA! Tutte le galassie sono libere. Punteggio finale ${st.camp.final}.`, 'ok'); }
}

/* ------------------------------ storico ------------------------------ */
function sampleHist(st) {
  const tot = empireTotals(st), S = st.stats;
  st.hist.push({ t: st.t, m: tot.res.m, c: tot.res.c, d: tot.res.d, rm: tot.rate.m, rc: tot.rate.c, rd: tot.rate.d, sc: score(st), fl: valueOf(tot.fleet), df: valueOf(tot.def), k: S.kills || 0, n: colonyCount(st), li: S.lootIn || 0, lo: S.lootOut || 0, lv: S.lostV || 0, kv: S.killV || 0 });
  st.hnext = st.t + st.hint;
  if (st.hist.length > 160) { st.hist = st.hist.filter((_, i) => i % 2 === 0); st.hint *= 2; }
}

/* ------------------------------ difesa di sistema ------------------------------ */
/* Un sistema è controllato quando ogni pianeta esistente al suo interno appartiene al giocatore. */
function systemInfo(st, g, s) {
  let total = 0, own = 0;
  for (let p = 1; p <= NP; p++) { if (!worldAt(st, g, s, p).exists && !planetAt(st, g, s, p)) continue; total++; if (planetAt(st, g, s, p)) own++; }
  const unlocked = (st.tech.tds || 0) >= 1;
  return { total, own, full: total > 0 && own === total, unlocked, active: unlocked && total > 0 && own === total };
}
const defenseMul = (st, pl) => ((pl && systemInfo(st, pl.g, pl.s).active) ? 2 : 1) * admMul(pl) * (1 + 0.2 * cmdTr(pl, 'bastione')) * (1 + relBonus(st, 'def'));
/* ------------------------------ achievement ------------------------------ */
const sx = (st, k) => st.stats[k] || 0, maxB = (st, id) => Math.max(0, ...st.planets.map(p => p.b[id] || 0)), T = (st, id) => st.tech[id] || 0;
const shipsOf = (st, ids) => st.planets.reduce((a, p) => a + ids.reduce((b, i) => b + (p.fleet[i] || 0), 0), 0);
const defOf = (st, id) => st.planets.reduce((a, p) => a + (p.def[id] || 0), 0);
const dayOf = st => st.t / 86400;
const ACH = [
  /* bronzo */
  ['a01', 'bronze', 'Si comincia', 'Costruisci una Miniera di metallo.', st => maxB(st, 'bm'), 1],
  ['a02', 'bronze', 'Luce solare', 'Porta la Centrale solare a livello 3.', st => maxB(st, 'bs'), 3],
  ['a03', 'bronze', 'Scienziato', 'Costruisci un Laboratorio di ricerca.', st => maxB(st, 'bl'), 1],
  ['a04', 'bronze', 'Cantiere aperto', 'Costruisci un Cantiere spaziale.', st => maxB(st, 'by'), 1],
  ['a05', 'bronze', 'Prime unità', 'Costruisci 10 navi o difese.', st => sx(st, 'built'), 10],
  ['a06', 'bronze', 'Linea di difesa', 'Possiedi 10 Lanciamissili.', st => defOf(st, 'd_rl'), 10],
  ['a07', 'bronze', 'Occhi aperti', 'Spia un avamposto pirata.', st => sx(st, 'spies'), 1],
  ['a08', 'bronze', 'Primo sangue', 'Eradica un avamposto pirata.', st => sx(st, 'kills'), 1],
  ['a09', 'bronze', 'Pioniere', 'Fonda la seconda colonia.', st => colonyCount(st), 2],
  ['a10', 'bronze', 'Respinti', 'Respingi un raid pirata.', st => sx(st, 'raidsRepelled'), 1],
  ['a11', 'bronze', 'Corriere', 'Consegna un carico a una tua colonia.', st => sx(st, 'transports'), 1],
  ['a12', 'bronze', 'Investitore', 'Spendi 10.000 risorse in costruzioni e ricerche.', st => st.spent, 10000],
  ['a13', 'bronze', 'Curioso', 'Ricerca 5 tecnologie diverse.', st => Object.keys(TECH).filter(k => T(st, k) >= 1).length, 5],
  ['a14', 'bronze', 'Scorte al sicuro', 'Magazzino metallo a livello 3.', st => maxB(st, 'sm'), 3],
  ['a15', 'bronze', 'Pieno di deuterio', 'Sintetizzatore di deuterio a livello 5.', st => maxB(st, 'bd'), 5],
  ['a16', 'bronze', 'Primi punti', 'Raggiungi 10 punti.', st => score(st), 10],
  ['a17', 'bronze', 'Una settimana', 'Sopravvivi 7 giorni di gioco.', st => dayOf(st), 7],
  ['a18', 'bronze', 'Spazzino', 'Raccogli detriti con le Riciclatrici.', st => sx(st, 'recycled'), 1],
  ['a19', 'bronze', 'Esploratore', 'Compi 3 missioni di spionaggio.', st => sx(st, 'spies'), 3],
  ['a20', 'bronze', 'Robotica', 'Fabbrica di robot a livello 5.', st => maxB(st, 'br'), 5],
  /* argento */
  ['a21', 'silver', 'Magnate dei metalli', 'Miniera di metallo a livello 15.', st => maxB(st, 'bm'), 15],
  ['a22', 'silver', 'Fusione', 'Costruisci un Reattore a fusione.', st => maxB(st, 'bf'), 1],
  ['a23', 'silver', 'Piccolo impero', 'Possiedi 5 colonie.', st => colonyCount(st), 5],
  ['a24', 'silver', 'Cacciatore', 'Eradica 5 avamposti pirata.', st => sx(st, 'kills'), 5],
  ['a25', 'silver', 'Armi pronte', 'Tecnologia delle armi a livello 5.', st => T(st, 'twe'), 5],
  ['a26', 'silver', 'Scudi alzati', 'Tecnologia degli scudi a livello 5.', st => T(st, 'tsh'), 5],
  ['a27', 'silver', 'Corazza rinforzata', 'Tecnologia della corazza a livello 5.', st => T(st, 'tar'), 5],
  ['a28', 'silver', 'Spinta a impulso', 'Propulsore a impulso a livello 5.', st => T(st, 'tim'), 5],
  ['a29', 'silver', 'Arsenale', 'Costruisci 200 navi o difese.', st => sx(st, 'built'), 200],
  ['a30', 'silver', 'Naniti', 'Costruisci una Fabbrica di naniti.', st => maxB(st, 'bn'), 1],
  ['a31', 'silver', 'Luna nostra', 'Costruisci una luna.', st => st.planets.filter(p => p.moon).length, 1],
  ['a32', 'silver', 'Riciclatore', 'Raccogli 100.000 unità di detriti.', st => sx(st, 'recycled'), 100000],
  ['a33', 'silver', 'Sentinella', 'Respingi 10 raid pirata.', st => sx(st, 'raidsRepelled'), 10],
  ['a34', 'silver', 'Spia esperta', 'Tecnologia di spionaggio a livello 8.', st => T(st, 'tsp'), 8],
  ['a35', 'silver', 'Capitalista', 'Spendi 1.000.000 di risorse.', st => st.spent, 1e6],
  /* oro */
  ['a36', 'gold', 'Imperatore', 'Possiedi 10 colonie.', st => colonyCount(st), 10],
  ['a37', 'gold', 'Cacciatore di taglie', 'Eradica 15 avamposti pirata.', st => sx(st, 'kills'), 15],
  ['a38', 'gold', 'Abbattifortezze', 'Eradica una Fortezza pirata.', st => sx(st, 'fortKills'), 1],
  ['a39', 'gold', 'Radar lunare', 'Esegui 10 scansioni con la Falange.', st => sx(st, 'scans'), 10],
  ['a40', 'gold', 'Salto quantico', 'Esegui 5 salti con il Portale iperspaziale.', st => sx(st, 'jumps'), 5],
  ['a41', 'gold', 'Flotta pesante', 'Possiedi 10 Incrociatori da battaglia o Corazzate.', st => shipsOf(st, ['n_bc', 'n_ds']), 10],
  ['a42', 'gold', 'Plasma', 'Tecnologia al plasma a livello 8.', st => T(st, 'tpl'), 8],
  ['a43', 'gold', 'Astrofisico', 'Astrofisica a livello 8.', st => T(st, 'tas'), 8],
  ['a44', 'gold', 'Rete di laboratori', 'Rete di ricerca intergalattica a livello 4.', st => T(st, 'tri'), 4],
  ['a45', 'gold', 'Muro d\'acciaio', 'Respingi 25 raid pirata.', st => sx(st, 'raidsRepelled'), 25],
  /* platino */
  ['a46', 'platinum', 'Morte Nera', 'Possiedi una Morte Nera.', st => shipsOf(st, ['n_dst']), 1],
  ['a47', 'platinum', 'Grande impero', 'Possiedi 20 colonie.', st => colonyCount(st), 20],
  ['a48', 'platinum', 'Frontiera pulita', 'Eradica 40 avamposti pirata.', st => sx(st, 'kills'), 40],
  ['a49', 'platinum', 'Magnate galattico', 'Spendi 100.000.000 di risorse.', st => st.spent, 1e8],
  ['a50', 'platinum', 'Leggenda', 'Ottieni tutti gli altri 84 achievement.', st => Object.keys(st.ach || {}).filter(k => k !== 'a50').length, 84],
  /* eventi */
  ['a51', 'bronze', 'Notizie dallo spazio', 'Vivi 10 eventi casuali.', st => sx(st, 'events') + sx(st, 'choices'), 10],
  ['a52', 'silver', 'Cronista', 'Vivi 50 eventi casuali.', st => sx(st, 'events') + sx(st, 'choices'), 50],
  ['a53', 'gold', 'Testimone della storia', 'Vivi 150 eventi casuali.', st => sx(st, 'events') + sx(st, 'choices'), 150],
  ['a54', 'silver', 'Decisionista', 'Risolvi 25 eventi con scelta.', st => sx(st, 'choices'), 25],
  ['a55', 'gold', 'Fortuna favorevole', 'Ottieni 10 esiti positivi dagli eventi con scelta.', st => sx(st, 'luck'), 10],
  /* pianeti e lune */
  ['a56', 'silver', 'Collezionista di mondi', 'Possiedi colonie di tutti e 6 i tipi di pianeta.', st => new Set(st.planets.filter(p => !p.moon).map(p => p.kind)).size, 6],
  ['a57', 'silver', 'Fornace', 'Possiedi 3 colonie vulcaniche.', st => st.planets.filter(p => !p.moon && p.kind === 'lava').length, 3],
  ['a58', 'gold', 'Re del gas', 'Sintetizzatore di deuterio al livello 25 su un gigante gassoso.', st => Math.max(0, ...st.planets.filter(p => !p.moon && p.kind === 'gas').map(p => p.b.bd || 0)), 25],
  ['a59', 'gold', 'Cisterna di ghiaccio', 'Accumula 100.000 deuterio su un pianeta ghiacciato.', st => Math.max(0, ...st.planets.filter(p => !p.moon && p.kind === 'ice').map(p => p.res.d)), 100000],
  ['a60', 'gold', 'Tre lune, tre nature', 'Possiedi una luna cristallina, una ferrosa e una ghiacciata.', st => new Set(st.planets.filter(p => p.moon).map(p => moonType(st, p))).size, 3],
  /* economia */
  ['a61', 'bronze', 'Mercante', 'Esegui 50 scambi al mercato.', st => sx(st, 'trades'), 50],
  ['a62', 'silver', 'Banchiere', 'Scambia merci per un valore di 1.000.000.', st => sx(st, 'tradedV'), 1e6],
  ['a63', 'platinum', 'Stato maggiore', 'Assegna un comandante a 10 colonie.', st => cmdCount(st), 10],
  ['a64', 'gold', 'Rete elettrica perfetta', '10 colonie con miniere (metallo 5+) e energia sufficiente.', st => st.planets.filter(p => !p.moon && (p.b.bm || 0) >= 5 && (p._r || rates(st, p)).f >= 1).length, 10],
  /* guerra */
  ['a65', 'silver', 'Vittoria perfetta', 'Eradica un avamposto senza perdere nemmeno una nave.', st => sx(st, 'flawless'), 1],
  ['a66', 'gold', 'Fortezza inespugnabile', 'Respingi 100 raid pirata.', st => sx(st, 'raidsRepelled'), 100],
  ['a67', 'gold', 'Cacciatore di boss', 'Eradica un avamposto di livello 12 o superiore.', st => sx(st, 'maxKillLv'), 12],
  ['a68', 'platinum', 'Guerra lampo', 'Libera una galassia entro 60 giorni.', st => { const v = Object.values((st.camp && st.camp.lib) || {}); return v.length && Math.min(...v) <= 60 * 86400 ? 1 : 0; }, 1],
  ['a69', 'silver', 'Giorno di fuoco', 'Respingi 3 raid nell\'arco di 24 ore.', st => sx(st, 'tripleDay'), 1],
  /* campagna */
  ['a70', 'platinum', 'Frontiera libera', 'Libera tutte le galassie e vinci la campagna.', st => st.camp && st.camp.won != null ? 1 : 0, 1],
  ['a71', 'platinum', 'Vittoria lampo', 'Vinci la campagna entro 400 giorni di gioco.', st => st.camp && st.camp.won != null && st.camp.won <= 400 * 86400 ? 1 : 0, 1],
  ['a72', 'platinum', 'Impero vittorioso', 'Vinci la campagna con almeno 15 colonie.', st => st.camp && st.camp.won != null && (st.camp.cols != null ? st.camp.cols : colonyCount(st)) >= 15 ? 1 : 0, 1],
  /* ricerca ed esplorazione */
  ['a73', 'platinum', 'Sapere completo', 'Ricerca almeno un livello di ogni tecnologia.', st => Object.keys(TECH).filter(k => (st.tech[k] || 0) > 0).length, Object.keys(TECH).length],
  ['a74', 'silver', 'Occhio di falco', 'Spia o scansiona avamposti 30 volte in totale.', st => sx(st, 'spies') + sx(st, 'scans'), 30],
  ['a75', 'gold', 'Mondo vasto', 'Porta una colonia a 250 campi con il Terraformatore.', st => Math.max(0, ...st.planets.filter(p => !p.moon).map(p => fieldsOf(p))), 250],
  ['a76', 'bronze', 'Archeologo', 'Esplora una rovina antica.', st => sx(st, 'ruinsDone'), 1],
  ['a77', 'silver', 'Cacciatore di rovine', 'Esplora 5 rovine antiche con successo.', st => sx(st, 'ruinsDone'), 5],
  ['a78', 'bronze', 'Primo incarico', 'Completa un contratto della bacheca.', st => sx(st, 'contracts'), 1],
  ['a79', 'silver', 'Professionista', 'Completa 10 contratti.', st => sx(st, 'contracts'), 10],
  ['a80', 'gold', 'Re della bacheca', 'Completa 30 contratti.', st => sx(st, 'contracts'), 30],
  ['a81', 'bronze', 'Collezionista', 'Trova 3 reliquie.', st => sx(st, 'relics'), 3],
  ['a82', 'silver', 'Museo personale', 'Trova 10 reliquie.', st => sx(st, 'relics'), 10],
  ['a83', 'silver', 'Veterano al comando', 'Porta un comandante al grado Veterano.', st => Math.max(0, ...st.planets.map(p => p.cmd ? cmdRank(p) : 0)) >= 3 ? 1 : 0, 1],
  ['a84', 'gold', 'Maestro d\'armi', 'Porta un comandante al grado Maestro.', st => Math.max(0, ...st.planets.map(p => p.cmd ? cmdRank(p) : 0)) >= 4 ? 1 : 0, 1],
  ['a85', 'bronze', 'Demolitore', 'Smantella edifici 10 volte.', st => sx(st, 'dismantled'), 10],
];
const ACH_RANKS = [['bronze', 'Bronzo', 20], ['silver', 'Argento', 43], ['gold', 'Oro', 65], ['platinum', 'Platino', 85]];
const ACH_REWARD = { bronze: [5000, 2500, 1000], silver: [50000, 25000, 10000], gold: [500000, 250000, 100000], platinum: [5000000, 2500000, 1000000] };
function achReward(id) {
  const a = ACH.find(b => b[0] === id); if (!a) return [0, 0, 0];
  const idx = ACH.filter(b => b[1] === a[1]).findIndex(b => b[0] === id), f = 1 + 0.05 * idx;
  return ACH_REWARD[a[1]].map(v => Math.round(v * f / 100) * 100);
}
function achClaim(st, pid, id) {
  const pl = planetById(st, pid); if (!pl) return { ok: false, err: 'Pianeta non valido' };
  st.ach = st.ach || {}; st.achClaimed = st.achClaimed || {};
  const ids = id ? [id] : ACH.map(a => a[0]); const got = [0, 0, 0]; let n = 0;
  for (const i of ids) {
    if (st.ach[i] == null) { if (id) return { ok: false, err: 'Achievement non ancora sbloccato' }; continue; }
    if (st.achClaimed[i]) { if (id) return { ok: false, err: 'Premio già riscosso' }; continue; }
    const r = achReward(i); st.achClaimed[i] = 1; n++; for (let k = 0; k < 3; k++) { got[k] += r[k]; pl.res[RES[k]] += r[k]; }
  }
  if (!n) return { ok: false, err: 'Nessun premio da riscuotere' };
  log(st, `Premi achievement riscossi su ${pl.name}: ${got[0]} metallo, ${got[1]} cristallo, ${got[2]} deuterio.`, 'ok'); st.ver++; return { ok: true, n, got };
}
function achStatus(st) {
  st.ach = st.ach || {}; st.achClaimed = st.achClaimed || {};
  return ACH.map(a => { const cur = Math.max(0, Math.min(a[5], Math.floor(a[4](st) + 1e-9))); return { id: a[0], tier: a[1], title: a[2], desc: a[3], cur, max: a[5], done: st.ach[a[0]] != null || cur >= a[5], t: st.ach[a[0]], reward: achReward(a[0]), claimed: !!st.achClaimed[a[0]] }; });
}
function achCheck(st) {
  st.ach = st.ach || {}; const fresh = [];
  for (const a of ACH) { if (st.ach[a[0]] != null) continue; if (a[4](st) >= a[5] - 1e-9) { st.ach[a[0]] = st.t; fresh.push(a[0]); } }
  if (fresh.length) st.ver++; return fresh;
}

/* ------------------------------ simulazione ------------------------------ */
function process(st) {
  const t = st.t + 1e-6; let again = true, loops = 0;
  while (again && loops++ < 100000) {
    again = false;
    for (const pl of st.planets) {
      while (pl.bq[0] && pl.bq[0].end <= t) { completeBuild(st, pl); again = true; }
      while (pl.sq[0] && pl.sq[0].us + pl.sq[0].ut <= t) { unitDone(st, pl); again = true; }
    }
    while (st.rq[0] && st.rq[0].end <= t) { completeResearch(st); again = true; }
    const due = st.missions.filter(m => (m.phase === 'out' ? m.tArr : m.tRet) <= t).sort((a, b) => (a.phase === 'out' ? a.tArr : a.tRet) - (b.phase === 'out' ? b.tArr : b.tRet));
    for (const m of due) { if (st.missions.indexOf(m) < 0) continue; handleMission(st, m); again = true; }
    while (st.mk && st.mk.next <= t) mkStep(st);
    if (st.ct) { ctStep(st); ctCheck(st); }
    if (st.routes) for (const r of st.routes) if (r.on && r.next <= t) { r.next = st.t + r.every * 3600; routeRun(st, r); again = true; }
    for (const k of Object.keys(st.outposts)) {
      const o = st.outposts[k]; if (!o) continue;
      if (o.nextUp <= t) { touch(st, o); const cap = pirateCap(st); if (o.level < cap) { o.level++; } o.nextUp = st.t + (TUNE.upBase + rnd(st) * TUNE.upVar) * H; }
      if (o.nextRaid <= t) { const tr = evActive(st, 'truce'); if (tr) o.nextRaid = tr.until + 3600 * rnd(st); else spawnRaid(st, o); }
    }
    while (st.respawn.length && st.respawn[0] <= t) { st.respawn.shift(); spawnOutpost(st); again = true; }
    if (st.ev.next <= t) { runEvent(st); again = true; }
    for (const a of st.ev.act.filter(x => x.until <= t)) { if (a.id === 'merc') mercExpire(st, a); st.ev.act.splice(st.ev.act.indexOf(a), 1); again = true; }
    for (const e of st.ev.pend.filter(x => x.until <= t)) { evChoose(st, e.uid, CHOICE_DEF[e.id], true); again = true; }
    setEvGlobals(st);
    if (st.hnext <= t) sampleHist(st);
    campCheck(st);
  }
}
/* ---------- rotte commerciali automatiche ---------- */
const ROUTE_MAX = 50;
function routeAdd(st, o) {
  st.routes = st.routes || []; const a = planetById(st, o.from), b = planetById(st, o.to);
  if (!a || !b) return { ok: false, err: 'Pianeta non valido' };
  if (a === b) return { ok: false, err: 'Origine e destinazione devono essere diverse' };
  const res = RES.filter(k => o.res && o.res.includes(k)); if (!res.length) return { ok: false, err: 'Scegli almeno una risorsa' };
  if (st.routes.length >= ROUTE_MAX) return { ok: false, err: 'Massimo ' + ROUTE_MAX + ' rotte' };
  const r = { id: (st.rseq = (st.rseq || 0) + 1), from: a.id, to: b.id, res, keep: Math.max(0, Math.min(100, Math.floor(o.keep == null ? 50 : o.keep))), every: Math.max(1, Math.min(168, Math.floor(o.every || 6))), min: Math.max(0, Math.floor(o.min == null ? 10000 : o.min)), ship: ['auto', 'n_cp', 'n_cl'].includes(o.ship) ? o.ship : 'auto', chk: o.chk !== false, on: true, next: st.t + 60, trips: 0, moved: { m: 0, c: 0, d: 0 }, fuel: 0, last: null };
  st.routes.push(r); st.ver++; return { ok: true, r };
}
function routeSet(st, id, patch) {
  const r = (st.routes || []).find(x => x.id === id); if (!r) return { ok: false, err: 'Rotta non trovata' };
  if ('on' in patch) { r.on = !!patch.on; if (r.on && r.next < st.t) r.next = st.t + 60; }
  if ('keep' in patch) r.keep = Math.max(0, Math.min(100, Math.floor(patch.keep) || 0));
  if ('every' in patch) r.every = Math.max(1, Math.min(168, Math.floor(patch.every) || 1));
  if ('chk' in patch) r.chk = !!patch.chk;
  if ('min' in patch) r.min = Math.max(0, Math.floor(patch.min) || 0);
  st.ver++; return { ok: true, r };
}
function routeDel(st, id) { st.routes = (st.routes || []).filter(x => x.id !== id); st.ver++; return { ok: true }; }
function routeRun(st, r) {
  const fail = text => { r.last = { t: st.t, ok: false, text }; return { ok: false, err: text }; };
  const src = planetById(st, r.from), dst = planetById(st, r.to);
  if (!src || !dst) { r.on = false; return fail('Pianeta non più disponibile: rotta sospesa'); }
  const to = { g: dst.g, s: dst.s, p: dst.p, m: dst.moon ? 1 : 0 };
  const inflight = k => st.missions.filter(m => m.side === 'p' && m.type === 'transport' && m.phase === 'out' && m.to.g === to.g && m.to.s === to.s && m.to.p === to.p && !!m.to.m === !!to.m).reduce((a, m) => a + (m.cargo[k] || 0), 0);
  const amt = { m: 0, c: 0, d: 0 }; let anySurplus = false;
  for (const k of r.res) { const surplus = src.res[k] - capOf(src, k) * r.keep / 100, room = r.chk === false ? Infinity : capOf(dst, k) - dst.res[k] - inflight(k); if (surplus >= 1) anySurplus = true; amt[k] = Math.floor(Math.max(0, Math.min(surplus, room))); }
  let total = amt.m + amt.c + amt.d; if (total < Math.max(1, r.min)) return fail(total < 1 ? (anySurplus ? 'Magazzino del destinatario pieno' : 'Nessuna eccedenza da inviare') : `Carico troppo piccolo (${total} < ${r.min})`);
  const ids = r.ship === 'auto' ? ['n_cp', 'n_cl'] : [r.ship], fleet = {}; let rem = total;
  for (const id of ids) { const n = Math.min(src.fleet[id] || 0, Math.ceil(rem / UNITS[id].cg)); if (n > 0) { fleet[id] = n; rem -= n * UNITS[id].cg; } if (rem <= 0) break; }
  if (!Object.keys(fleet).length) return fail('Nessuna nave da carico a casa');
  const cap = capacity(fleet); if (cap < total) { const f = cap / total; for (const k of RES) amt[k] = Math.floor(amt[k] * f); }
  const fuel = flightInfo(st, fleet, src, to, 100).fuel; if (src.res.d < fuel) return fail('Deuterio insufficiente per il carburante');
  amt.d = Math.max(0, Math.min(amt.d, Math.floor(src.res.d - fuel))); total = amt.m + amt.c + amt.d;
  if (total < Math.max(1, r.min)) return fail(`Carico troppo piccolo dopo il carburante (${total})`);
  const res = sendFleet(st, src.id, fleet, to, 'transport', 100, amt); if (!res.ok) return fail(res.err);
  if (cmdIs(src, 'qm')) cmdXp(st, src, 3);
  r.trips++; r.fuel += fuel; for (const k of RES) r.moved[k] += amt[k]; bump(st, 'routeTrips');
  r.last = { t: st.t, ok: true, text: `${Object.keys(fleet).map(i => fleet[i] + ' × ' + UNITS[i].n).join(', ')} con ${[['m', 'metallo'], ['c', 'cristallo'], ['d', 'deuterio']].filter(x => amt[x[0]] > 0).map(x => amt[x[0]] + ' ' + x[1]).join(', ')} (carburante ${Math.round(fuel)} deuterio)` };
  return { ok: true, amt, fuel };
}

/* ---------- bacheca dei contratti ---------- */
const CT_ACTIVE = 3, CT_OPEN = 5, CT_GAP = 12 * H, CT_OFFER_LIFE = 48 * H;
function ctInit(st) { st.ct = { seq: 0, next: st.t + 2 * H, offers: [], active: [], done: 0, failed: 0 }; }
function empireValue(st) { let v = 0; for (const c of st.planets) { if (c.moon) continue; const ph = (c._r || rates(st, c)).ph; v += ph.m + 1.6 * ph.c + 3 * ph.d; } return Math.max(800, v); }
const ctRew = V => ({ m: Math.floor(V * 0.5), c: Math.floor(V * 0.3 / 1.6), d: Math.floor(V * 0.2 / 3) });
function ctGen(st) {
  const C = st.ct, ev = empireValue(st), cs = st.planets.filter(p => !p.moon), outs = Object.values(st.outposts);
  const ts = Object.keys(TECH).filter(k => !(TECH[k].max && (st.tech[k] || 0) >= TECH[k].max) && (st.tech[k] || 0) > 0);
  const types = [['deliver', 3], ['build', 3], ['exp', 2]]; if (outs.length) types.push(['kill', 2], ['repel', 2]); if (ts.length) types.push(['research', 2]);
  const taken = new Set(C.offers.concat(C.active).map(c => c.type + (c.key || c.id2 || c.k || '')));
  let tot = 0; for (const t of types) tot += t[1]; let x = rnd(st) * tot, type = 'deliver'; for (const t of types) { x -= t[1]; if (x <= 0) { type = t[0]; break; } }
  const o = { id: ++C.seq, type, until: st.t + CT_OFFER_LIFE }; let V = 0;
  if (type === 'deliver') { o.k = RES[(rnd(st) * 3) | 0]; const unit = o.k === 'm' ? 1 : o.k === 'c' ? 1.6 : 3; o.need = Math.floor(Math.max(o.k === 'm' ? 20000 : o.k === 'c' ? 10000 : 4000, ev * 12 / unit) / 100) * 100; o.have = 0; o.dl = 48; V = o.need * unit * 1.5; }
  else if (type === 'kill') { const t = outs[(rnd(st) * outs.length) | 0]; o.key = t.key; o.lv = t.level; o.dl = 96; V = ev * (12 + 3 * t.level); }
  else if (type === 'repel') { o.n = 2 + ((rnd(st) * 2) | 0); o.dl = 72; V = ev * (8 + 4 * o.n); }
  else if (type === 'build') { const ids = Object.keys(BLD); o.id2 = ids[(rnd(st) * ids.length) | 0]; const cur = Math.max(...cs.map(c => c.b[o.id2] || 0)); o.lvl = cur + 2; o.dl = 72; V = ev * 9; }
  else if (type === 'research') { o.id2 = ts[(rnd(st) * ts.length) | 0]; o.lvl = (st.tech[o.id2] || 0) + 1; o.dl = 96; V = ev * 11; }
  else { o.n = 2; o.dl = 72; V = ev * 10; }
  if (C.offers.concat(C.active).some(c => c.type === type && c.key && c.key === o.key)) return null;
  V *= 0.9 + 0.3 * rnd(st); o.rew = ctRew(V); o.rel = (type === 'kill' || type === 'research') && rnd(st) < 0.2; return o;
}
function ctStep(st) {
  const C = st.ct; C.offers = C.offers.filter(o => o.until > st.t);
  while (C.next <= st.t) {
    C.next += CT_GAP; if (C.offers.length < CT_OPEN) { const o = ctGen(st); if (o) { o.until = C.next - CT_GAP + CT_OFFER_LIFE; C.offers.push(o); } }
  }
}
function ctProg(st, c) {
  const cs = st.planets.filter(p => !p.moon);
  switch (c.type) {
    case 'deliver': return { have: c.have, need: c.need, txt: `Consegna ${fmt0(c.need)} ${RN[c.k].toLowerCase()} (${fmt0(c.have)} consegnati)` };
    case 'kill': { const gone = !st.outposts[c.key]; return { have: gone ? 1 : 0, need: 1, txt: `Distruggi l'avamposto pirata ${c.key} (livello ${c.lv})` }; }
    case 'repel': { const h = Math.min(c.n, (st.stats.raidsRepelled || 0) - c.base); return { have: h, need: c.n, txt: `Respingi ${c.n} raid pirata` }; }
    case 'build': { const h = Math.max(...cs.map(p => p.b[c.id2] || 0)); return { have: Math.min(h, c.lvl), need: c.lvl, txt: `Porta ${nameOf(c.id2)} al livello ${c.lvl} su una colonia` }; }
    case 'research': { const h = st.tech[c.id2] || 0; return { have: Math.min(h, c.lvl), need: c.lvl, txt: `Ricerca ${nameOf(c.id2)} fino al livello ${c.lvl}` }; }
    default: { const h = Math.min(c.n, (st.stats.expeditions || 0) - c.base); return { have: h, need: c.n, txt: `Completa ${c.n} spedizioni di esplorazione` }; }
  }
}
const fmt0 = v => Math.floor(v).toLocaleString('it-IT');
function ctCheck(st) {
  const C = st.ct; if (!C) return; let ch = false;
  for (const c of C.active.slice()) {
    const pr = ctProg(st, c), done = c.type === 'kill' ? pr.have >= 1 : pr.have >= pr.need;
    if (done) {
      const pl = st.planets[0], got = {}; for (const k of RES) { const a = Math.max(0, Math.min(c.rew[k], capOf(pl, k) - pl.res[k])); pl.res[k] += a; got[k] = a; }
      let extra = ''; if (c.rel) { const r = relGive(st, 1); extra = ` Reliquia: ${RELIC[r.t].n}.`; }
      C.active.splice(C.active.indexOf(c), 1); C.done++; bump(st, 'contracts'); log(st, `Contratto completato: ${pr.txt}. Ricompensa ${fmtR(got)}.${extra}`, 'ok'); ch = true;
    } else if (c.due <= st.t) { C.active.splice(C.active.indexOf(c), 1); C.failed++; log(st, `Contratto scaduto: ${pr.txt}.`, 'warn'); ch = true; }
  }
  if (ch) st.ver++;
}
function ctAccept(st, id) {
  const C = st.ct; if (!C) return { ok: false, err: 'Nessun contratto' }; const i = C.offers.findIndex(o => o.id === id); if (i < 0) return { ok: false, err: 'Offerta scaduta' };
  if (C.active.length >= CT_ACTIVE) return { ok: false, err: `Hai già ${CT_ACTIVE} contratti attivi` };
  const c = C.offers.splice(i, 1)[0]; c.due = st.t + c.dl * H; c.base = c.type === 'repel' ? (st.stats.raidsRepelled || 0) : c.type === 'exp' ? (st.stats.expeditions || 0) : 0; C.active.push(c); st.ver++; return { ok: true };
}
function ctAbandon(st, id) { const C = st.ct; if (!C) return { ok: false }; const i = C.active.findIndex(o => o.id === id); if (i < 0) return { ok: false, err: 'Contratto non trovato' }; C.active.splice(i, 1); C.failed++; st.ver++; return { ok: true }; }
function ctDeliver(st, id, pid) {
  const C = st.ct, c = C && C.active.find(o => o.id === id), pl = planetById(st, pid); if (!c || c.type !== 'deliver' || !pl) return { ok: false, err: 'Consegna non possibile' };
  const a = Math.floor(Math.min(c.need - c.have, pl.res[c.k])); if (a < 1) return { ok: false, err: 'Nessuna risorsa da consegnare su questo pianeta' };
  pl.res[c.k] -= a; c.have += a; st.ver++; ctCheck(st); return { ok: true, n: a };
}
function advance(st, target) {
  if (!st.mk) mkInit(st);
  if (!st.ct) ctInit(st);
  let guard = 0; if (st.ev) setEvGlobals(st);
  while (st.t < target - 1e-9 && guard++ < 5e6) {
    let nt = target;
    for (const pl of st.planets) {
      const r = pl._r = rates(st, pl);
      const b = pl.bq[0]; if (b && b.end < nt) nt = b.end;
      const s = pl.sq[0]; if (s) { const e = s.us + s.ut; if (e < nt) nt = e; }
      if (r.d < 0 && pl.res.d > 1e-6) { const e = st.t + pl.res.d / (-r.d); if (e < nt) nt = e; }
    }
    const q = st.rq[0]; if (q && q.end < nt) nt = q.end;
    for (const m of st.missions) { const e = m.phase === 'out' ? m.tArr : m.tRet; if (e < nt) nt = e; }
    for (const k in st.outposts) { const o = st.outposts[k]; if (o.nextRaid < nt) nt = o.nextRaid; if (o.nextUp < nt) nt = o.nextUp; }
    for (const e of st.respawn) if (e < nt) nt = e;
    if (st.ev.next < nt) nt = st.ev.next; for (const a of st.ev.act) if (a.until < nt) nt = a.until; for (const e of st.ev.pend) if (e.until < nt) nt = e.until; if (st.hnext < nt) nt = st.hnext;
    if (st.routes) for (const r of st.routes) if (r.on && r.next < nt) nt = r.next;
    if (st.mk.next < nt) nt = st.mk.next;
    if (st.ct) { if (st.ct.next < nt) nt = st.ct.next; for (const c of st.ct.active) if (c.due < nt) nt = c.due; }
    if (nt < st.t) nt = st.t;
    const dt = nt - st.t;
    if (dt > 0) for (const pl of st.planets) { const made = integrate(pl, dt); if (made > 0 && pl.cmd && pl.cmd.t === 'eng') cmdXp(st, pl, made / CMD_ENG_DIV); }
    st.t = nt; process(st);
  }
  for (const pl of st.planets) pl._r = rates(st, pl);
}

/* ------------------------------ viste per la UI ------------------------------ */
function threats(st, pl) {
  const out = [];
  for (const k in st.outposts) { const o = st.outposts[k]; if (o.g === pl.g && Math.abs(o.s - pl.s) <= reachOf(o)) out.push(o); }
  return out;
}
function empireTotals(st) {
  const t = { res: { m: 0, c: 0, d: 0 }, rate: { m: 0, c: 0, d: 0 }, fleet: {}, def: {} };
  for (const pl of st.planets) {
    const r = pl._r || (pl._r = rates(st, pl));
    for (const k of RES) { t.res[k] += pl.res[k]; t.rate[k] += r.ph[k]; }
    for (const id in pl.fleet) addTo(t.fleet, id, pl.fleet[id]);
    for (const id in pl.def) addTo(t.def, id, pl.def[id]);
  }
  return t;
}

const api = {
  H, NG, NS, NP, RES, RN, BLD, TECH, SHIP, DEF, UNITS, SHIP_IDS, DEF_IDS, nameOf, newGame, advance, worldAt, tileState, dist, key,
  planetById, planetAt, moonOf, RELIC, RAR, simulate, playerTech, admMul, CMD_TRAITS, CMD_RANKS, CMD_RANK_XP, cmdRank, cmdL, cmdName, cmdTraitOf, cmdXp, dismantleInfo, dismantle, ctProg, ctAccept, ctAbandon, ctDeliver, ctGen, ctStep, ctCheck, CT_ACTIVE, ruinsOf, ruinSpawn, RUIN_MAX, relSt, relSlots, relVal, relBonus, relGive, relEquip, relUnequip, priceOf, mkMul, routeAdd, routeSet, routeDel, routeRun, ROUTE_MAX, expSlots, empireMalus, EXP_OUT, EXP_AMBUSH, createMoon, PHALANX_COST, jgCooldown, phalanxRange, KINDFX, kindFx, MOONFX, moonType, phalanxCost, colonyCount, fieldsOf, usedFields, TUNE, CMD, CMD_MAX, cmdSlots, cmdCount, cmdCost, cmdHire, cmdPromote, cmdDismiss, EVT, CHOICE_DEF, mkChoice, choiceView, evChoose, evActive, runEvent, PRICE, tradeFee, tradeQuote, trade, campInfo, campCheck, finalScore, sampleHist, RESPAWN_P, satEnergy, labPower, SAT, SAT_IDS, YARD_IDS, MOON, MOON_B, MOON_ONLY, DRIVE_BONUS, PHALANX_COST, buildAllowed, moonInfo, buildMoon, phalanxScan, phalanxRange, jumpFleet, jgCooldown, rates, energyInfo, solarNeeded, energyUse, energyGen, fusionDeut, capOf, empireFactor, labLevel, buildInfo, enqueueBuild, cancelBuild, systemInfo, defenseMul, ACH, ACH_RANKS, ACH_REWARD, achReward, achClaim, achStatus, achCheck, massBuild, massBuildTo, massUnit, OTYPE, baseOf, researchInfo, enqueueResearch, cancelResearch,
  unitInfo, unitCost, maxAffordable, enqueueUnit, cancelUnit, flightInfo, sendFleet, recall, maxSlots, usedSlots, shipSpeed, capacity,
  pirateBase, pirateCap, reachOf, threats, empireTotals, score, reqList, battle, canPay, valueOf,
};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
