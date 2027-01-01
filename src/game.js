(function () {
'use strict';
const E = Engine, S = Sprites, RES = E.RES, SAVE = 'frontiera-stellare-v1';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND = { terra: 'Terrestre', ocean: 'Oceanico', desert: 'Desertico', lava: 'Vulcanico', ice: 'Ghiacciato', gas: 'Gassoso', moon: 'Luna' };
const TYPES = { attack: 'Attacco', spy: 'Spionaggio', colonize: 'Colonizzazione', transport: 'Trasporto', deploy: 'Schieramento', recycle: 'Riciclaggio', expedition: 'Spedizione' };
const TABS = [['over', 'Panoramica'], ['build', 'Edifici'], ['res', 'Ricerca'], ['yard', 'Cantiere'], ['def', 'Difese'], ['fleet', 'Flotte'], ['map', 'Mappa'], ['thr', 'Minacce'], ['rep', 'Rapporti'], ['emp', 'Impero'], ['col', 'Colonie'], ['rte', 'Rotte'], ['ctr', 'Contratti'], ['rel', 'Reliquie'], ['ach', 'Achievement'], ['mkt', 'Mercato'], ['camp', 'Campagna'], ['sim', 'Simulatore']];
const WAR = ['n_fl', 'n_fp', 'n_cr', 'n_bs', 'n_bc', 'n_bm', 'n_ds', 'n_dst'];

let st, last = Date.now(), lastVer = -1, saveAt = 0, pending = false, pressing = false, liveAt = 0;
const ui = { achF: 'all', theme: 'dark', repF: 'all', mapP: 0, massLvl: 5, massQ: 10, massU: 'd_rl', tab: 'over', sel: 1, speed: 100, paused: false, mapG: 1, mapS: 25, open: {}, qty: {}, seen: 0, massSel: 'bm', welcomed: false, tr: { give: 'm', get: 'd', amt: 10000 }, cs: {}, colSort: 'name', colFlt: 'all' };
const F = { m: false, jt: 0, ships: {}, g: 1, s: 27, p: 5, type: 'attack', spd: 100, cargo: { m: 0, c: 0, d: 0 } };

/* ---------- utilità ---------- */
function fmt(n) { n = Math.floor(n + 1e-9); const a = Math.abs(n); if (a >= 1e9) return (n / 1e9).toFixed(2) + 'G'; if (a >= 1e6) return (n / 1e6).toFixed(2) + 'M'; if (a >= 1e5) return Math.round(n / 1e3) + 'K'; return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function dur(s) { s = Math.max(0, Math.round(s)); const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return d ? `${d}g ${h}h` : h ? `${h}h ${m}m` : m ? `${m}m ${x}s` : `${x}s`; }
function clock(t) { const d = Math.floor(t / 86400) + 1, h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60); return `GIORNO ${d} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }
const ico = (id, z) => `<i class="sp s-${id}" style="--z:${z || 3}"></i>`;
const plimg = (k, v, sz) => `<img class="px" src="${S.planetURL(k, v, 32)}" width="${sz}" height="${sz}" alt="">`;
const P = () => E.planetById(st, ui.sel) || st.planets[0];
const chips = (cost, mul) => RES.map((k, i) => cost[i] > 0 ? `<span class="chip ${k}" data-need="${k}:${cost[i] * (mul || 1)}"><b></b>${fmt(cost[i] * (mul || 1))}</span>` : '').join('');
const cd = t => `<span data-cd="${t}">${dur(t - st.t)}</span>`;
const pb = (a, b) => `<div class="pb"><i data-pb="${a},${b}"></i></div>`;
function toast(msg, bad) { const d = document.createElement('div'); d.textContent = msg; if (bad) d.className = 'bad'; const tb = $('#toast'); tb.append(d); while (tb.children.length > 3) tb.firstChild.remove(); setTimeout(() => d.remove(), 3200); }
function shipList(o) { const a = Object.keys(o).filter(k => o[k] > 0); return a.length ? a.map(k => `${ico(k, 2)} ${fmt(o[k])}`).join(' &nbsp;') : '<span class="dim">nessuna</span>'; }
const sg = n => (n >= 0 ? '+' : '−') + fmt(Math.abs(n));
const dist2 = (a, b) => E.dist(a, b);

/* ---------- salvataggio ---------- */
function snapshot() { return JSON.stringify({ v: 2, real: Date.now(), speed: ui.speed, paused: ui.paused, sel: ui.sel, seen: ui.seen, st }, (k, v) => k[0] === '_' ? undefined : v); }
function save() { try { localStorage.setItem(SAVE, snapshot()); } catch (e) { } }
const MOONT = { cristallina: 'Luna cristallina', ferrosa: 'Luna ferrosa', ghiacciata: 'Luna ghiacciata' };
const pct = x => (x >= 1 ? '+' : '−') + Math.round(Math.abs(x - 1) * 100) + '%';
function kindFxText(pl) {
  if (pl.moon) { const t = E.moonType(st, pl), f = E.MOONFX[t], a = []; if (f.phR > 1) a.push('portata falange ' + pct(f.phR)); if (f.phC < 1) a.push('costo scansione ' + pct(f.phC)); if (f.jg < 1) a.push('ricarica portale ' + pct(f.jg)); return `<b>${MOONT[t]}</b> (dal pianeta madre): ${a.join(', ')}.`; }
  const f = E.kindFx(pl), a = [['metallo', f.m], ['cristallo', f.c], ['deuterio', f.d], ['energia', f.e]].filter(x => x[1] !== 1).map(x => `<span class="${x[1] > 1 ? 'good' : 'bad'}">${x[0]} ${pct(x[1])}</span>`);
  return `<b>${KIND[pl.kind]}</b>: ${a.length ? a.join(', ') : 'nessun effetto particolare'}.`;
}
function parseSave(raw) { const d = JSON.parse(raw); if (!d || !d.st || !Array.isArray(d.st.planets) || !d.st.outposts) throw new Error('Salvataggio non valido'); d.old = (d.v || 1) < 2; return d; }
function migrate(s) { s.stats = s.stats || {}; s.intel = s.intel || {}; s.reports = s.reports || []; s.missions = s.missions || []; s.log = s.log || []; s.tech = s.tech || {}; s.rq = s.rq || []; s.outposts = s.outposts || {}; s.expd = s.expd || {}; s.routes = s.routes || []; s.ruins = s.ruins || {}; s.ev = s.ev || { next: s.t + 14 * 3600, act: [], hist: [] }; s.ev.pend = s.ev.pend || []; s.ev.uid = s.ev.uid || 0; s.camp = s.camp || { lib: {}, won: null, final: null }; s.camp.k = s.camp.k || {}; s.hist = s.hist || []; s.hnext = s.hnext || s.t; s.hint = s.hint || 7200; s.debris = s.debris || {}; s.goals = s.goals || {}; s.cleared = s.cleared || {}; s.respawn = s.respawn || []; s.ach = s.ach || {}; s.achClaimed = s.achClaimed || {}; for (const p of s.planets) { if (!p.kind) { let w = null; try { w = p.moon ? null : E.worldAt(s, p.g, p.s, p.p); } catch (e) { } p.kind = p.moon ? 'moon' : (w && w.kind) || 'terra'; } p.b = p.b || {}; p.res = p.res || { m: 0, c: 0, d: 0 }; p.bq = p.bq || []; p.sq = p.sq || []; p.fleet = p.fleet || {}; p.def = p.def || {}; } for (const k in s.outposts) s.outposts[k].type = s.outposts[k].type || 'raider'; }
function apply(d) { st = d.st; ui.speed = d.speed || 100; ui.paused = !!d.paused; migrate(st); ui.sel = d.sel || 1; ui.seen = d.seen || 0; if (!E.planetById(st, ui.sel)) ui.sel = st.planets[0].id; const p = P(); ui.mapG = p.g; ui.mapS = p.s; }
function fresh() { st = E.newGame(); E.advance(st, 1); ui.sel = 1; ui.seen = 0; ui.mapG = 1; ui.mapS = 25; ui.tab = 'over'; F.ships = {}; }

/* ---------- tema ---------- */
function setTheme() { ui.theme = 'dark'; document.documentElement.dataset.theme = ui.theme; try { localStorage.removeItem('frontiera-theme'); } catch (e) { } }

/* ---------- consigli ---------- */
const GOALS = [
  ['bs', 'Costruisci una Centrale solare: le miniere hanno bisogno di energia.', (h) => h.b.bs >= 1],
  ['bm', 'Potenzia la Miniera di metallo (liv 3), è la base di tutto.', (h) => h.b.bm >= 3],
  ['bc', 'Costruisci la Miniera di cristallo (liv 2).', (h) => h.b.bc >= 2],
  ['bd', 'Costruisci un Sintetizzatore di deuterio: serve come carburante.', (h) => h.b.bd >= 1],
  ['bl', 'Costruisci un Laboratorio di ricerca.', (h) => h.b.bl >= 1],
  ['yard', 'Costruisci la Fabbrica di robot (liv 2) e poi il Cantiere spaziale.', (h) => h.b.br >= 2 && h.b.by >= 1],
  ['def', 'I pirati arriveranno presto: costruisci i primi Lanciamissili nel Cantiere delle difese.', () => st.planets.some(p => Object.values(p.def).some(n => n > 0) || p.sq.some(q => E.UNITS[q.id] && E.UNITS[q.id].kind === 'def'))],
  ['tco', 'Ricerca il Propulsore a combustione per costruire i primi caccia.', () => st.tech.tco >= 1],
  ['spy', 'Costruisci una Sonda spia (richiede Spionaggio 2) e spia un avamposto vicino dalla Mappa.', () => Object.keys(st.intel).length > 0],
  ['kill', 'Confronta le forze dell\'avamposto spiato con le tue, simula lo scontro e attaccalo per eradicarlo.', () => st.stats.kills >= 1],
  ['col', 'Costruisci una Colonizzatrice (Propulsore a impulso 3) e fonda una colonia sul pianeta liberato.', () => E.colonyCount(st) >= 2],
  ['tas', 'Ricerca Astrofisica per ridurre il malus delle molte colonie.', () => st.tech.tas >= 1],
  ['bn', 'Costruisci la Fabbrica di naniti per dimezzare i tempi di costruzione.', () => st.planets.some(p => p.b.bn >= 1)],
  ['thy', 'Ricerca la Tecnologia iperspaziale: sblocca la luna e il Portale.', () => st.tech.thy >= 1],
  ['moon', 'Costruisci una luna (Panoramica del pianeta): 5M metallo, 1,5M cristallo, 100K deuterio.', () => st.planets.some(p => p.moon)],
  ['lb', 'Sulla luna costruisci la Base lunare per avere campi, poi la Falange sensoriale.', () => st.planets.some(p => p.moon && p.b.lb >= 1 && p.b.ph >= 1)],
  ['jg', 'Costruisci il Portale iperspaziale su due lune per spostare le flotte all\'istante.', () => st.planets.filter(p => p.moon && p.b.jg >= 1).length >= 2],
  ['dst', 'Obiettivo finale: costruisci una Morte Nera e ricicla i detriti delle battaglie.', () => st.planets.some(p => p.fleet.n_dst >= 1)]
];
function hint() {
  const h = st.planets[0]; st.goals = st.goals || {}; let done = 0, cur = null;
  for (const g of GOALS) { if (!st.goals[g[0]] && g[2](h)) st.goals[g[0]] = 1; if (st.goals[g[0]]) done++; else if (!cur) cur = g[1]; }
  let lab = `Missione ${done}/${GOALS.length}`;
  if (!cur) {
    let n = st.goals.rk || 0; const kills = st.stats.kills, cc = E.colonyCount(st);
    while (kills >= 5 * (n + 1) && cc >= 4 + 2 * (n + 1)) n++;
    st.goals.rk = n; lab = `Sfida ${n + 1}`;
    cur = kills < 5 * (n + 1) ? `Eradica ${5 * (n + 1)} avamposti pirata in totale (finora ${kills}).` : `Raggiungi ${4 + 2 * (n + 1)} colonie (ora ${cc}).`;
  }
  return { txt: cur, lab, done, total: GOALS.length };
}

/* ---------- HUD, avvisi, laterale ---------- */
function renderHud() {
  const pl = P(), r = pl._r || E.rates(st, pl);
  const one = (k, nm) => { const cap = E.capOf(pl, k), v = pl.res[k], f = v / cap; return `<div class="res"><div class="l"><i class="dot ${k}"></i>${nm}</div><div class="v ${f >= 1 ? 'bad' : ''}">${fmt(v)}</div><div class="bar ${f >= 1 ? 'full' : f > .9 ? 'hi' : ''}"><i style="width:${Math.min(100, f * 100)}%"></i></div><div class="r">${sg(r.ph[k])}/h · max ${fmt(cap)}</div></div>`; };
  const bal = r.genE - r.useE, ef = Math.round(r.f * 100);
  const energy = `<div class="res" title="Produzione delle centrali meno il consumo delle miniere"><div class="l"><i class="dot e"></i>Energia</div><div class="v ${bal < 0 ? 'bad' : 'good'}">${sg(bal)} <small>${bal >= 0 ? 'surplus' : 'deficit'}</small></div><div class="bar ${bal < 0 ? 'full' : 'ok'}"><i style="width:${r.useE > 0 ? Math.min(100, r.genE / r.useE * 100) : 100}%"></i></div><div class="r">Produce ${fmt(r.genE)} · consumo ${fmt(r.useE)}${bal < 0 ? ` · miniere al ${ef}%` : ''}</div></div>`;
  $('#hud').innerHTML = one('m', 'Metallo') + one('c', 'Cristallo') + one('d', 'Deuterio') + energy +
    `<div class="res tm"><div class="l">Tempo</div><div class="v" style="font-size:14px">${clock(st.t)}</div><div class="r">Punti ${fmt(E.score(st))} · colonie ${E.colonyCount(st)}</div></div>`;
  const mc = $('#mclk'); if (mc) mc.textContent = 'G' + (Math.floor(st.t / 86400) + 1) + ' ' + clock(st.t).slice(-5);
}
function renderCtl() {
  const sp = [1, 10, 100, 1000].map(x => `<button class="btn sm ${!ui.paused && ui.speed === x ? 'on' : ''}" data-act="speed" data-v="${x}">x${x}</button>`).join('');
  $('#ctl').innerHTML = `<div class="grp"><button class="btn sm ${ui.paused ? 'on' : 'ghost'}" data-act="pause">${ui.paused ? 'PAUSA' : 'II'}</button>${sp}</div><div class="grp mclk"><b id="mclk">${clock(st.t)}</b></div><div class="grp"><button class="btn sm ghost" data-act="help" title="Aiuto"><span class="dk">AIUTO</span><span class="mb">?</span></button><button class="btn sm ghost" data-act="menu" title="Menu"><span class="dk">MENU</span><span class="mb">☰</span></button></div>`;
}
function renderAlerts() {
  const inc = st.missions.filter(m => m.side === 'e' && m.phase === 'out').sort((a, b) => a.tArr - b.tArr);
  $('#alerts').innerHTML = inc.slice(0, 3).map(m => { const pl = E.planetById(st, m.target); const n = Object.values(m.fleet).reduce((a, b) => a + b, 0); return `<div class="alert">${ico('alert', 3)}<span><b>INCURSIONE PIRATA</b> livello ${m.level} · ${n} navi → <u>${esc(pl ? pl.name : '?')}</u> · arrivo tra ${cd(m.tArr)}</span></div>`; }).join('') + (inc.length > 3 ? `<div class="alert"><span><b>+${inc.length - 3} ALTRE INCURSIONI IN ARRIVO</b> (vedi Flotte)</span></div>` : '');
}
function renderSide() {
  const inc = {}; for (const m of st.missions) if (m.side === 'e' && m.phase === 'out') inc[m.target] = 1;
  const row = p => {
    const th = p.moon ? 0 : E.threats(st, p).length;
    return `<button class="pl ${p.moon ? 'moon' : ''} ${p.id === ui.sel ? 'sel' : ''}" data-act="sel" data-id="${p.id}">${plimg(p.kind, p.v || 0, p.moon ? 28 : 36)}<span class="t"><span class="n">${esc(p.name)}</span><span class="c">${p.g}:${p.s}:${p.p}${p.moon ? ' · luna' : ''}</span></span><span class="bd">${inc[p.id] ? '<span class="tag r">RAID</span>' : ''}${p.bq.length ? '<span class="tag">B</span>' : ''}${p.sq.length ? '<span class="tag y">C</span>' : ''}${th ? `<span class="tag" title="Avamposti pirata nel raggio">${th}☠</span>` : ''}</span></button>`;
  };
  $('#side').innerHTML = `<h2>COLONIE (${E.colonyCount(st)})</h2>` + st.planets.filter(p => !p.moon).map(p => { const m = E.moonOf(st, p.id); return row(p) + (m ? row(m) : ''); }).join('') + `<p class="dim" style="margin:6px 2px;font-size:11px">B edificio · C cantiere · ☠ pirati in zona</p>`;
}
function renderTabs() {
  const keep = $('#tabs').scrollLeft;
  const unseen = st.reports.filter(r => r.id > ui.seen).length, claimable = Object.keys(st.ach || {}).filter(k => !(st.achClaimed || {})[k]).length;
  $('#tabs').innerHTML = TABS.map(([id, nm]) => `<button class="btn sm ${ui.tab === id ? 'on' : ''}" data-act="tab" data-id="${id}">${nm}${id === 'rep' && unseen ? `<span class="badge">${unseen}</span>` : ''}${id === 'mkt' && st.ev.pend.length ? `<span class="badge">${st.ev.pend.length}</span>` : ''}${id === 'ach' && claimable ? `<span class="badge">${claimable}</span>` : ''}</button>`).join('');
  const tb = $('#tabs'); tb.scrollLeft = keep; if (ui._ts !== ui.tab) { ui._ts = ui.tab; const on = tb.querySelector('.on'); if (on) tb.scrollLeft = Math.max(0, on.offsetLeft - 24); }
}
function renderLog() {
  $('#logbox').innerHTML = '<h2>REGISTRO</h2>' + st.log.slice(0, 7).map(l => `<div class="${l.cls}">${clock(l.t).replace('GIORNO ', 'G')} › ${esc(l.txt)}</div>`).join('');
}

/* ---------- schede ---------- */
const otn = o => `<span class="dim">${(E.OTYPE[o.type] || E.OTYPE.raider).n}</span>`;
function threatRow(o, pl) {
  const it = st.intel[o.key];
  const info = it ? `Spiato ${dur(st.t - it.t)} fa: ${it.fleet ? 'flotta ' + shipList(it.fleet) : 'flotta ?'} · ${it.def ? 'difese ' + shipList(it.def) : 'difese ?'}` : 'Non ancora spiato';
  return `<div class="slot"><span class="ic">${ico('p_base', 3)}</span><span class="tx"><b style="font-weight:700">LIV ${o.level}</b> ${otn(o)} [${o.key}] · raggio ${E.reachOf(o)} sistemi · dist. ${fmt(dist2(pl, o))}<br><span class="dim">${info}</span></span><span class="ac"><button class="btn sm" data-act="goto" data-g="${o.g}" data-s="${o.s}" data-p="${o.p}" data-type="spy">SPIA</button><button class="btn sm red" data-act="goto" data-g="${o.g}" data-s="${o.s}" data-p="${o.p}" data-type="attack">ATTACCA</button></span></div>`;
}
function queuesHTML(pl) {
  let h = '';
  if (pl.bq.length) h += pl.bq.map((b, i) => `<div class="q">${ico(b.id, 2)}<div class="t">${E.nameOf(b.id)}${b.id === 'moon' ? '' : ' → liv ' + b.lvl}${i === 0 ? ' · ' + cd(b.end) + pb(b.start, b.end) : ' <span class="dim">in attesa</span>'}</div></div>`).join('');
  if (st.rq.length) h += st.rq.map((q, i) => `<div class="q">${ico(q.id, 2)}<div class="t">${E.TECH[q.id].n} → liv ${q.lvl}${i === 0 ? ' · ' + cd(q.end) + pb(q.start, q.end) : ' <span class="dim">in attesa</span>'}</div></div>`).join('');
  if (pl.sq.length) h += pl.sq.map((s, i) => `<div class="q">${ico(s.id, 2)}<div class="t">${E.UNITS[s.id].n} ${s.done}/${s.n}${i === 0 ? pb(s.us, s.us + s.ut) : ' <span class="dim">in attesa</span>'}</div></div>`).join('');
  return h || '<p class="dim">Nessuna costruzione in corso.</p>';
}
function energyPanel(pl, r) {
  const L = id => pl.b[id] || 0, bal = r.genE - r.useE;
  const gen = id => L(id) ? `<tr><td>${ico(id, 2)} ${E.BLD[id].n} <span class="dim">liv ${L(id)}</span>${id === 'bf' ? (r.fusionOn ? ` <span class="dim">· brucia ${fmt(r.dCons)} deuterio/h</span>` : ' <span class="warn">· spento: manca deuterio</span>') : ''}</td><td class="n good">+${fmt(r.gen[id])}</td><td></td></tr>` : '';
  const use = id => L(id) ? `<tr><td>${ico(id, 2)} ${E.BLD[id].n} <span class="dim">liv ${L(id)}</span></td><td class="n warn">−${fmt(r.use[id])}</td><td style="width:70px"><div class="bar"><i style="width:${r.useE ? r.use[id] / r.useE * 100 : 0}%;background:var(--org)"></i></div></td></tr>` : '';
  const msg = r.useE <= 0 ? '<p class="dim">Nessun consumo: le miniere non sono ancora costruite.</p>'
    : bal < 0 ? `<p class="bad"><b>Deficit di ${fmt(-bal)}.</b> Le miniere lavorano al ${Math.round(r.f * 100)}% della capacità. Servono circa ${E.solarNeeded(st, pl)} livelli di Centrale solare in più (ora liv ${L('bs')}).</p>`
      : `<p class="good">Energia sufficiente, margine ${fmt(bal)}. Il surplus non si accumula.</p>`;
  return `<div class="panel"><h2>Energia</h2><div class="tw"><table><tr><th>Edificio</th><th class="n">Energia</th><th></th></tr>
  ${gen('bs')}${gen('bf')}<tr><td><b>Produzione totale</b></td><td class="n good"><b>+${fmt(r.genE)}</b></td><td></td></tr>
  ${use('bm')}${use('bc')}${use('bd')}<tr><td><b>Consumo totale</b></td><td class="n warn"><b>−${fmt(r.useE)}</b></td><td></td></tr>
  <tr><td><b>Bilancio</b></td><td class="n ${bal < 0 ? 'bad' : 'good'}"><b>${sg(bal)}</b></td><td></td></tr></table></div>${msg}</div>`;
}
function moonPanel(pl) {
  const i = E.moonInfo(st, pl), m = i.have, dyn = i.ok || i.why === 'Risorse insufficienti', reqs = i.req.filter(r => !r.ok);
  if (m) return `<div class="panel"><h2>Luna</h2><div class="planet-head">${plimg('moon', m.v || 0, 64)}<div><b>${esc(m.name)}</b><p class="dim" style="margin:4px 0">Campi ${Object.values(m.b).reduce((a, b) => a + b, 0)}/${E.fieldsOf(m)}</p><button class="btn sm" data-act="sel" data-id="${m.id}" data-go="over">Apri la luna</button></div></div></div>`;
  const q = pl.bq.find(b => b.id === 'moon');
  return `<div class="panel"><h2>Luna</h2><p class="dim" style="margin:0 0 8px">Una luna offre una Base lunare, la Falange sensoriale per spiare i pirati vicini senza sonde e il Portale iperspaziale per spostare flotte all'istante. È al sicuro dai raid e non conta come colonia.</p>
  ${reqs.length ? `<p class="req">Richiede: ${reqs.map(r => `${E.nameOf(r.id)} ${r.need} (hai ${r.have})`).join(', ')}</p>` : ''}
  <div class="costs">${chips(i.cost)}</div>${q ? `<div class="q"><div class="t">Luna in costruzione · ${cd(q.end)}${pb(q.start, q.end)}</div></div>` : (!dyn ? `<div class="why">${i.why}</div>` : '')}
  <div class="row"><span class="tm">${dur(i.time)}</span><button class="btn" data-act="moon" ${dyn ? `data-cb="${i.cost.join(',')}"` : ''} ${i.ok ? '' : 'disabled'}>Costruisci luna</button></div></div>`;
}
function moonOverTab(pl) {
  const used = E.usedFields(pl), par = E.planetById(st, pl.parent), hn = hint();
  const rs = RES.map(k => `<span><i class="dot ${k}"></i> ${E.RN[k]}</span><b style="font-weight:700">${fmt(pl.res[k])}</b><span class="dim">max ${fmt(E.capOf(pl, k))}</span>`).join('');
  let ph = '';
  if (pl.b.ph > 0) {
    const rg = E.phalanxRange(pl, st), pcost = E.phalanxCost(pl, st), list = Object.values(st.outposts).filter(o => o.g === pl.g && Math.abs(o.s - pl.s) <= rg).sort((a, b) => dist2(pl, a) - dist2(pl, b));
    ph = `<div class="panel"><h2>Falange sensoriale</h2><p class="dim" style="margin:0 0 8px">Portata ${rg} sistemi. Ogni scansione costa ${fmt(pcost)} deuterio dalla luna e mostra flotte e difese dell'avamposto, comprese le incursioni in volo.</p>${list.length ? list.map(o => { const it = st.intel[o.key]; return `<div class="slot"><span class="ic">${ico('p_base', 3)}</span><span class="tx"><b>LIV ${o.level}</b> [${o.key}]<br><span class="dim">${it ? 'Ultima scansione ' + dur(st.t - it.t) + ' fa' : 'Mai spiato'}</span></span><span class="ac"><button class="btn sm" data-act="phalanx" data-key="${o.key}" data-cb="0,0,${pcost}">Scansiona</button></span></div>`; }).join('') : '<p class="dim">Nessun avamposto nel raggio.</p>'}</div>`;
  }
  let jg = '';
  if (pl.b.jg > 0) {
    const ready = (pl.jgReady || 0) <= st.t;
    jg = `<div class="panel"><h2>Portale iperspaziale</h2><p>Stato: ${ready ? '<b class="good">pronto</b>' : `in ricarica ${cd(pl.jgReady)}`}</p><p class="dim">Per saltare vai in Flotte: scegli le navi e la luna di arrivo (anch'essa con un portale).</p></div>`;
  }
  return `<div class="hint">${ico('star', 2)}<span><b>${hn.lab}</b>${esc(hn.txt)}</span></div>
  <div class="cols"><div class="panel"><h2>Luna</h2><div class="planet-head">${plimg('moon', pl.v || 0, 96)}<div><input class="name" type="text" id="pname" data-in="rename" value="${esc(pl.name)}" maxlength="22" aria-label="Nome della luna"><p class="dim" style="margin:6px 0 2px">[${pl.g}:${pl.s}:${pl.p}] · luna di ${esc(par ? par.name : '?')}</p><p style="margin:2px 0">Campi ${used}/${E.fieldsOf(pl)}${pl.b.lb ? '' : ' · costruisci la Base lunare per averne altri'}</p></div></div>
  <h3 style="margin:8px 0 6px;color:var(--yel)">Scorte</h3><div class="prod">${rs}</div><p class="dim">Le lune non producono risorse: porta qui i trasporti.</p></div>
  <div class="stack"><div class="panel"><h2>In costruzione</h2>${queuesHTML(pl)}</div><div class="panel"><h2>Flotta e difese qui</h2><p>${shipList(pl.fleet)}</p><p>${shipList(pl.def)}</p></div></div></div>${ph}${jg}`;
}
function sysDefPanel(pl) {
  const i = E.systemInfo(st, pl.g, pl.s);
  if (!i.unlocked && i.own < 2) return '';
  const st1 = i.active ? '<b class="good">ATTIVA · +100% a attacco, scudi e struttura di navi e difese</b>' : i.unlocked ? `<b class="warn">Non attiva</b> · servono tutti i pianeti del sistema (${i.own}/${i.total}; elimina o colonizza le posizioni restanti)` : `<span class="dim">Ricerca "Difesa di sistema" non completata · pianeti tuoi nel sistema ${i.own}/${i.total}</span>`;
  return `<div class="panel"><h2>Difesa di sistema ${pl.g}:${pl.s}</h2><div class="bar ${i.active ? 'full' : ''}"><i style="width:${i.total ? i.own / i.total * 100 : 0}%"></i></div><p>${st1}</p></div>`;
}
function overTab() {
  const pl = P(); if (pl.moon) return moonOverTab(pl);
  const r = pl._r || E.rates(st, pl), used = E.usedFields(pl), ef = E.empireFactor(st), hn = hint();
  const th = E.threats(st, pl).sort((a, b) => dist2(pl, a) - dist2(pl, b));
  const row = (k, nm) => { const cap = E.capOf(pl, k), f = pl.res[k] / cap; return `<span><i class="dot ${k}"></i> ${nm}</span><div class="bar ${f >= 1 ? 'full' : f > .9 ? 'hi' : ''}"><i style="width:${Math.min(100, f * 100)}%"></i></div><span>${sg(r.ph[k])}/h</span>`; };
  return `<div class="hint">${ico('star', 2)}<span><b>${hn.lab}</b>${esc(hn.txt)}</span></div>
  <div class="cols"><div class="panel"><h2>Pianeta</h2><div class="planet-head">${plimg(pl.kind, pl.v, 96)}<div><input class="name" type="text" id="pname" data-in="rename" value="${esc(pl.name)}" maxlength="22" aria-label="Nome del pianeta"><p class="dim" style="margin:6px 0 2px">[${pl.g}:${pl.s}:${pl.p}] · ${KIND[pl.kind]} · ${pl.temp}°C</p><p style="margin:2px 0">Campi ${used}/${E.fieldsOf(pl)}</p></div></div><p class="dim" style="margin:8px 0 0">${kindFxText(pl)}</p>
  <h3 style="margin:8px 0 6px;color:var(--yel)">Produzione</h3><div class="prod">${row('m', 'Metallo')}${row('c', 'Cristallo')}${row('d', 'Deuterio')}</div>
  ${ef < 1 ? `<p class="warn">Gestione impero: produzione e ricerca al ${Math.round(ef * 100)}%.</p>` : ''}</div>${energyPanel(pl, r)}</div>
  ${evBanner()}${sysDefPanel(pl)}${cmdPanel(pl)}
  ${moonPanel(pl)}
  <div class="cols"><div class="panel"><h2>Pirati nel raggio (${th.length})</h2>${th.length ? th.map(o => threatRow(o, pl)).join('') : '<p class="dim">Nessun avamposto pirata minaccia questo pianeta.</p>'}</div>
  <div class="stack"><div class="panel"><h2>In costruzione</h2>${queuesHTML(pl)}</div><div class="panel"><h2>Flotta e difese qui</h2><p>${shipList(pl.fleet)}</p><p>${shipList(pl.def)}</p></div></div></div>`;
}
function energyBlock(pl, id) {
  const e = E.energyInfo(st, pl, id); if (!e.kind && !e.prod) return '';
  const r = pl._r || E.rates(st, pl); let h = '';
  if (e.prod) h += `<div><span class="k">Produzione</span> <i class="dot ${e.prod.res}"></i> ${fmt(e.prod.cur)}/h → <b>${fmt(e.prod.next)}/h</b>${r.f < 1 ? ` <span class="warn">(con energia al ${Math.round(r.f * 100)}%)</span>` : ''}</div>`;
  if (e.kind === 'use') h += `<div><span class="k">Consumo di energia</span> ${fmt(e.cur)} → <b class="warn">${fmt(e.next)}</b> <span class="warn">(−${fmt(e.delta)})</span></div>`;
  if (e.kind === 'gen') h += `<div><span class="k">Energia prodotta</span> ${fmt(e.cur)} → <b class="good">${fmt(e.next)}</b> <span class="dim">(+${fmt(e.delta)})</span></div>`;
  if (e.dNext != null) h += `<div><span class="k">Deuterio bruciato</span> ${fmt(e.dCur)}/h → ${fmt(e.dNext)}/h</div>`;
  if (e.kind) h += `<div><span class="k">Bilancio del pianeta</span> ${sg(e.bal)} → <b class="${e.balAfter < 0 ? 'bad' : 'good'}">${sg(e.balAfter)}</b>${Math.abs(e.balAfter - e.bal) >= 0.5 ? ` <span class="${e.balAfter < e.bal ? 'warn' : 'good'}">(${e.balAfter < e.bal ? '−' : '+'}${fmt(Math.abs(e.balAfter - e.bal))})</span>` : ''}${e.balAfter < 0 && e.kind === 'use' ? ' <span class="bad">deficit</span>' : ''}</div>`;
  return `<div class="en">${h}</div>`;
}
function buildCard(pl, id) {
  const d = E.BLD[id], i = E.buildInfo(st, pl, id), reqs = E.reqList(st, pl, d.req).filter(r => !r.ok), cur = pl.b[id] || 0, dyn = i.ok || i.why === 'Risorse insufficienti';
  return `<article class="card"><div class="ch">${ico(id, 4)}<div><h3>${d.n}</h3><div class="lv">Livello ${cur}${i.lvl > cur ? ` <em>(+${i.lvl - cur} in coda)</em>` : ''}</div></div></div><p class="dsc">${d.d}</p>${energyBlock(pl, id)}
  ${reqs.length ? `<p class="req">Richiede: ${reqs.map(r => `${E.nameOf(r.id)} ${r.need} (hai ${r.have})`).join(', ')}</p>` : ''}
  <div class="costs">${chips(i.cost)}</div>${!dyn ? `<div class="why">${i.why}</div>` : ''}
  <div class="row"><span class="tm">${dur(i.time)}</span><button class="btn" data-act="build" data-id="${id}" ${dyn ? `data-cb="${i.cost.join(',')}"` : ''} ${i.ok ? '' : 'disabled'}>Costruisci</button>${cur > 0 ? (() => { const di = E.dismantleInfo(st, pl, id), arm = ui.dis === pl.id + ':' + id; return `<button class="btn sm ${arm ? 'red' : 'ghost'}" data-act="dis" data-id="${id}" ${di.ok ? '' : 'disabled'} title="${di.ok ? 'Riduce di un livello' : di.why}">${arm ? 'Conferma?' : 'Smantella'}</button>${di.ok ? `<span class="dim" style="font-size:11px">${arm ? 'liv ' + di.lvl + ' · ' : ''}${chips(di.cost)}</span>` : ''}`; })() : ''}</div></article>`;
}
function buildTab() {
  const pl = P();
  return `<div class="panel" style="margin-bottom:14px"><h2>CODA EDIFICI · ${esc(pl.name)}</h2>${pl.bq.length ? pl.bq.map((b, i) => `<div class="q">${ico(b.id, 2)}<div class="t">${E.nameOf(b.id)}${b.id === 'moon' ? '' : ' → liv ' + b.lvl}${i === 0 ? ' · ' + cd(b.end) + pb(b.start, b.end) : ' <span class="dim">in attesa</span>'}</div>${i === pl.bq.length - 1 ? '<button class="btn sm red" data-act="cbuild">Annulla</button>' : ''}</div>`).join('') : '<p class="dim">Coda vuota.</p>'}</div><div class="cards">${Object.keys(E.BLD).filter(id => E.buildAllowed(pl, id)).map(id => buildCard(pl, id)).join('')}</div>`;
}
function techCard(pl, id) {
  const d = E.TECH[id], i = E.researchInfo(st, id, pl), reqs = E.reqList(st, null, d.req).filter(r => !r.ok), cur = st.tech[id] || 0, dyn = i.ok || i.why === 'Risorse insufficienti';
  return `<article class="card"><div class="ch">${ico(id, 4)}<div><h3>${d.n}</h3><div class="lv">LIV ${cur}${i.lvl > cur ? ` <em>(+${i.lvl - cur} in coda)</em>` : ''}</div></div></div><p class="dsc">${d.d}</p>
  ${reqs.length ? `<p class="req">Richiede: ${reqs.map(r => `${E.nameOf(r.id)} ${r.need} (hai ${r.have})`).join(', ')}</p>` : ''}
  <div class="costs">${chips(i.cost)}</div>${!dyn ? `<div class="why">${i.why}</div>` : ''}
  <div class="row"><span class="tm">${dur(i.time)}</span><button class="btn" data-act="research" data-id="${id}" ${dyn ? `data-cb="${i.cost.join(',')}"` : ''} ${i.ok ? '' : 'disabled'}>Ricerca</button></div></article>`;
}
function resTab() {
  const pl = P();
  return `<div class="panel" style="margin-bottom:14px"><h2>CODA RICERCHE</h2><p class="dim" style="margin:0 0 8px">Le ricerche valgono per tutto l'impero. Il costo viene pagato dal pianeta selezionato (${esc(pl.name)}). Il laboratorio più alto accelera.</p>${st.rq.length ? st.rq.map((q, i) => `<div class="q">${ico(q.id, 2)}<div class="t">${E.TECH[q.id].n} → liv ${q.lvl}${i === 0 ? ' · ' + cd(q.end) + pb(q.start, q.end) : ' <span class="dim">in attesa</span>'}</div>${i === st.rq.length - 1 ? '<button class="btn sm red" data-act="crs">Annulla</button>' : ''}</div>`).join('') : '<p class="dim">Nessuna ricerca in corso.</p>'}</div><div class="cards">${Object.keys(E.TECH).map(id => techCard(pl, id)).join('')}</div>`;
}
function unitCard(pl, id) {
  const u = E.UNITS[id], n = Math.max(1, ui.qty[id] || 1), i = E.unitInfo(st, pl, id, n), reqs = E.reqList(st, pl, u.req).filter(r => !r.ok), own = u.kind === 'def' ? (pl.def[id] || 0) : (pl.fleet[id] || 0);
  const static_ = !i.ok && i.why !== 'Risorse insufficienti', ship = u.kind === 'ship' && !u.fixed;
  return `<article class="card"><div class="ch">${ico(id, 4)}<div><h3>${u.n}</h3><div class="lv">POSSEDUTE ${fmt(own)}</div></div></div><p class="dsc">${u.d}</p>${u.fixed ? `<div class="en"><div><span class="k">Energia per satellite</span> <b class="good">+${fmt(E.satEnergy(pl))}</b></div></div>` : ''}
  <div class="stats"><span>ATT <b>${fmt(u.atk)}</b></span><span>SCUDO <b>${fmt(u.sh)}</b></span><span>STRUTT <b>${fmt(u.hull)}</b></span>${ship ? `<span>VEL <b>${fmt(E.shipSpeed(st, id))}</b></span><span>CARICO <b>${fmt(u.cg)}</b></span><span>FUEL <b>${fmt(u.fu)}</b></span>` : ''}</div>
  ${reqs.length ? `<p class="req">Richiede: ${reqs.map(r => `${E.nameOf(r.id)} ${r.need} (hai ${r.have})`).join(', ')}</p>` : ''}
  <div class="costs">${chips(i.unit)}</div>${static_ ? `<div class="why">${i.why}</div>` : ''}
  <div class="row"><span class="tm">${dur(i.time)} cad.</span><input type="number" min="1" max="5000" id="q-${id}" data-in="qty" data-id="${id}" value="${n}" aria-label="Quantità"><button class="btn sm ghost" data-act="max" data-id="${id}">MAX</button><button class="btn" data-act="unit" data-id="${id}" ${static_ ? 'disabled' : `data-uc="${i.unit.join(',')}"`}>Costruisci</button></div></article>`;
}
function unitTab(ids, title) {
  const pl = P();
  return `<div class="panel" style="margin-bottom:14px"><h2>${title} · ${esc(pl.name)}</h2>${(pl.b.by || 0) < 1 ? '<p class="warn">Serve un Cantiere spaziale (richiede Fabbrica di robot 2).</p>' : ''}${pl.sq.length ? pl.sq.map((s, i) => `<div class="q">${ico(s.id, 2)}<div class="t">${E.UNITS[s.id].n} ${s.done}/${s.n}${i === 0 ? pb(s.us, s.us + s.ut) : ' <span class="dim">in attesa</span>'}</div><button class="btn sm red" data-act="cunit" data-i="${i}">Annulla</button></div>`).join('') : '<p class="dim">Coda vuota.</p>'}</div><div class="cards">${ids.map(id => unitCard(pl, id)).join('')}</div>`;
}

/* ---------- flotte ---------- */
function selFleet() { const pl = P(), o = {}; for (const id in F.ships) { const n = Math.min(Math.floor(F.ships[id] || 0), pl.fleet[id] || 0); if (n > 0) o[id] = n; } return o; }
function prefill(type) {
  const pl = P(), av = id => pl.fleet[id] || 0; F.ships = {}; F.cargo = { m: 0, c: 0, d: 0 };
  if (type === 'spy') F.ships.n_sp = Math.min(av('n_sp'), 3);
  else if (type === 'attack') for (const id of WAR) F.ships[id] = av(id);
  else if (type === 'recycle') F.ships.n_rc = av('n_rc');
  else if (type === 'expedition') { for (const id of WAR) F.ships[id] = Math.ceil(av(id) / 2); for (const id of ['n_cl', 'n_cp']) F.ships[id] = Math.ceil(av(id) / 2); }
  else if (type === 'colonize') F.ships.n_col = Math.min(1, av('n_col'));
  else if (type === 'transport' || type === 'deploy') for (const id of ['n_cl', 'n_cp']) F.ships[id] = av(id);
  for (const id in F.ships) if (!(F.ships[id] > 0)) delete F.ships[id];
}
function simulate(fleet, o) {
  const it = st.intel[o.key]; if (!it || !it.fleet || !it.def) return null;
  const D = Object.assign({}, it.fleet, it.def), pt = E.pirateBase(it.level).tech, at = { w: st.tech.twe || 0, s: st.tech.tsh || 0, a: st.tech.tar || 0 };
  let wins = 0, lostV = 0; const N = 12;
  for (let i = 0; i < N; i++) { const r = E.battle({ units: fleet, tech: at }, { units: D, tech: pt }, Math.random); if (r.winner === 'a') wins++; const l = {}; for (const id in r.a0) l[id] = r.a0[id] - (r.aL[id] || 0); lostV += E.valueOf(l); }
  return { wins, N, loss: lostV / N, age: st.t - it.t };
}
function updFleetSummary() {
  const el = $('#f-sum'); if (!el) return;
  const pl = P(), fl = selFleet(), to = { g: F.g, s: F.s, p: F.p, m: F.m }, ts = E.tileState(st, to.g, to.s, to.p), fi = E.flightInfo(st, fl, pl, to, F.spd);
  let tdesc = '<span class="dim">Coordinate non valide</span>';
  if (ts === 'own') { const t = E.planetAt(st, to.g, to.s, to.p, F.m); tdesc = t ? `<span class="good">${t.moon ? 'Tua luna' : 'Tuo pianeta'}: ${esc(t.name)}</span>` : '<span class="bad">Nessuna luna a queste coordinate</span>'; }
  else if (ts === 'pirate') { const o = st.outposts[E.key(to.g, to.s, to.p)]; tdesc = `<span class="bad">Avamposto pirata livello ${o.level}</span> ${otn(o)}`; }
  else if (ts === 'free') { const w = E.worldAt(st, to.g, to.s, to.p); tdesc = `<span class="cyan" style="color:var(--cyan)">Pianeta libero: ${KIND[w.kind]}, ${w.temp}°C, ${w.fields} campi</span>`; }
  else if (ts === 'void') tdesc = '<span class="dim">Spazio vuoto</span>';
  const deb = st.debris[E.key(to.g, to.s, to.p)];
  if (deb) tdesc += ` <span class="warn">· detriti: ${fmt(deb.m)} metallo, ${fmt(deb.c)} cristallo</span>`;
  const cap = fi.cap, load = F.cargo.m + F.cargo.c + F.cargo.d, fuelBad = fi.fuel > pl.res.d;
  let sim = '';
  if (F.type === 'attack' && ts === 'pirate' && fi.count) { const r = simulate(fl, st.outposts[E.key(to.g, to.s, to.p)]); sim = r ? `<div>Simulazione (spionaggio di ${dur(r.age)} fa): vittoria <b class="${r.wins >= r.N * .8 ? 'good' : r.wins > 0 ? 'warn' : 'bad'}">${r.wins}/${r.N}</b> · perdite medie ${fmt(r.loss)} risorse</div>` : '<div class="warn">Nessun dato completo: spia prima l\'avamposto per simulare lo scontro.</div>'; }
  if (F.type === 'expedition') { const n = (st.expd && st.expd[to.g + ':' + to.s] || []).filter(t => t > st.t - 172800).length, act = st.missions.filter(x => x.side === 'p' && x.type === 'expedition').length; sim = ts === 'own' || ts === 'pirate' ? '<div class="warn">Scegli un punto di spazio libero (non un tuo pianeta né un avamposto).</div>' : `<div>Spedizioni in corso ${act}/${E.expSlots(st)} · carica navi da carico per i ritrovamenti e navi da guerra come scorta.${n ? ` <span class="warn">Sistema esplorato ${n} volte negli ultimi 2 giorni: ritrovamenti ridotti.</span>` : ''}</div>`; }
  if (F.type === 'recycle') sim = deb ? `<div>Capacità di raccolta ${fmt((fl.n_rc || 0) * E.UNITS.n_rc.cg)} (servono Riciclatrici)</div>` : '<div class="warn">Nessun campo di detriti qui.</div>';
  el.innerHTML = `<div>Destinazione: ${tdesc}</div>${fi.count ? `<div>Distanza ${fmt(fi.dist)} · durata ${dur(fi.dur)} (solo andata) · slot ${E.usedSlots(st)}/${E.maxSlots(st)}</div><div>Carburante <b class="${fuelBad ? 'bad' : ''}">${fmt(fi.fuel)}</b> deuterio (hai ${fmt(pl.res.d)}) · carico ${fmt(load)}/${fmt(cap)}</div>${sim}` : '<div class="dim">Seleziona almeno una nave.</div>'}`;
}
function missionsHTML() {
  const mine = st.missions.filter(m => m.side === 'p');
  if (!mine.length) return '<p class="dim">Nessuna flotta in volo.</p>';
  return mine.map(m => { const from = E.planetById(st, m.from); const out = m.phase === 'out'; return `<div class="q"><div class="t"><b style="font-weight:700;color:${m.type === 'attack' ? 'var(--red)' : 'var(--cyan)'}">${TYPES[m.type].toUpperCase()}</b> ${esc(from ? from.name : '?')} ${out ? '→' : '←'} [${m.to.g}:${m.to.s}:${m.to.p}]<br>${shipList(m.fleet)}<br><span class="dim">${out ? 'Arrivo' : 'Rientro'} tra ${cd(out ? m.tArr : m.tRet)}</span>${m.bounty ? ' <span class="good">· con bottino</span>' : ''}</div>${out ? `<button class="btn sm red" data-act="recall" data-id="${m.id}">Richiama</button>` : ''}</div>`; }).join('');
}
function fleetTab() {
  const pl = P(), ids = E.SHIP_IDS.filter(id => (pl.fleet[id] || 0) > 0);
  const near = Object.values(st.outposts).filter(o => o.g === pl.g).sort((a, b) => dist2(pl, a) - dist2(pl, b)).slice(0, 12);
  const opt = (g, s, p, nm, x) => `<option value="${g}:${s}:${p}${x ? ':' + x : ''}">${nm}</option>`;
  const pick = `<option value="">Scegli una destinazione…</option><optgroup label="Pirati vicini">${near.map(o => opt(o.g, o.s, o.p, `Pirati liv ${o.level} ${(E.OTYPE[o.type] || E.OTYPE.raider).n} [${o.key}]`)).join('')}</optgroup><optgroup label="Tue colonie">${st.planets.filter(p => p.id !== pl.id).map(p => opt(p.g, p.s, p.p, `${esc(p.name)} [${p.g}:${p.s}:${p.p}]`)).join('')}</optgroup>${st.planets.some(p => p.moon && p.id !== pl.id) ? `<optgroup label="Tue lune">${st.planets.filter(p => p.moon && p.id !== pl.id).map(p => opt(p.g, p.s, p.p, `${esc(p.name)} [${p.g}:${p.s}:${p.p}]`, 'm')).join('')}</optgroup>` : ''}${Object.keys(st.debris).length ? `<optgroup label="Detriti">${Object.keys(st.debris).map(k => { const [g, s, p] = k.split(':').map(Number); return opt(g, s, p, `Detriti [${k}]`, 'd'); }).join('')}</optgroup>` : ''}`;
  const jumpable = pl.moon && pl.b.jg > 0 ? st.planets.filter(p => p.moon && p.id !== pl.id && p.b.jg > 0) : [];
  if (jumpable.length && !jumpable.some(p => p.id === +F.jt)) F.jt = jumpable[0].id;
  const jump = pl.moon && pl.b.jg > 0 ? `<div class="panel" style="margin-top:10px"><h2>Salto iperspaziale</h2>${jumpable.length ? `<div class="row"><select id="f-jt" data-in="fjt" aria-label="Luna di arrivo">${jumpable.map(p => `<option value="${p.id}" ${+F.jt === p.id ? 'selected' : ''}>${esc(p.name)} [${p.g}:${p.s}:${p.p}]</option>`).join('')}</select><button class="btn" data-act="jump">SALTA</button></div><p class="dim">Sposta all'istante le navi selezionate. Il portale poi si ricarica ${(pl.jgReady || 0) > st.t ? '(in ricarica: ' + dur(pl.jgReady - st.t) + ')' : ''}.</p>` : '<p class="dim">Serve almeno un\'altra luna con un Portale iperspaziale.</p>'}</div>` : '';
  const hostile = st.missions.filter(m => m.side === 'e' && m.phase === 'out');
  return `<div class="cols"><div class="panel"><h2>NUOVA MISSIONE · da ${esc(pl.name)}</h2>
  ${ids.length ? `<div class="tw"><table><tr><th></th><th>NAVE</th><th>DISP.</th><th>INVIA</th><th></th></tr>${ids.map(id => `<tr><td>${ico(id, 2)}</td><td>${E.UNITS[id].n}</td><td>${fmt(pl.fleet[id])}</td><td><input type="number" min="0" max="${pl.fleet[id]}" id="fs-${id}" data-in="fship" data-id="${id}" value="${F.ships[id] || 0}" aria-label="${E.UNITS[id].n}"></td><td><button class="btn sm ghost" data-act="fmax" data-id="${id}">MAX</button></td></tr>`).join('')}</table></div>
  <div class="row" style="margin:8px 0"><button class="btn sm ghost" data-act="fpre" data-type="attack">Navi da guerra</button><button class="btn sm ghost" data-act="fpre" data-type="transport">Cargo</button><button class="btn sm ghost" data-act="fpre" data-type="recycle">Riciclatrici</button><button class="btn sm ghost" data-act="fpre" data-type="expedition">Spedizione</button><button class="btn sm ghost" data-act="fpre" data-type="none">Nessuna</button></div>` : '<p class="dim">Nessuna nave qui. Costruiscile nel Cantiere.</p>'}
  <div class="fgrid"><label for="f-pick">Scorciatoia</label><select id="f-pick" data-in="fpick">${pick}</select>
  <label for="f-m">Su</label><select id="f-m" data-in="fm"><option value="" ${F.m ? '' : 'selected'}>Pianeta</option><option value="1" ${F.m ? 'selected' : ''}>Luna</option></select>
  <label>Coordinate</label><span class="row"><input type="number" id="f-g" min="1" max="${E.NG}" data-in="ft" data-k="g" value="${F.g}" style="width:70px" aria-label="Galassia"><input type="number" id="f-s" min="1" max="${E.NS}" data-in="ft" data-k="s" value="${F.s}" style="width:80px" aria-label="Sistema"><input type="number" id="f-p" min="1" max="${E.NP}" data-in="ft" data-k="p" value="${F.p}" style="width:80px" aria-label="Posizione"></span>
  <label for="f-type">Missione</label><select id="f-type" data-in="ftype">${Object.keys(TYPES).map(k => `<option value="${k}" ${F.type === k ? 'selected' : ''}>${TYPES[k]}</option>`).join('')}</select>
  <label for="f-spd">Velocità</label><select id="f-spd" data-in="fspd">${[100, 90, 80, 70, 60, 50, 40, 30, 20, 10].map(v => `<option value="${v}" ${F.spd === v ? 'selected' : ''}>${v}%</option>`).join('')}</select>
  <label>Carico</label><span style="display:flex;flex-direction:column;gap:4px">${RES.map(k => `<span class="row"><i class="dot ${k}"></i> <input type="number" min="0" id="fc-${k}" data-in="fcargo" data-k="${k}" value="${F.cargo[k]}" aria-label="${E.RN[k]}" style="width:130px"><button class="btn sm ghost" data-act="fcargomax" data-k="${k}" title="Inserisci il massimo possibile di ${E.RN[k].toLowerCase()}">MAX</button></span>`).join('')}</span></div>
  <div class="sum" id="f-sum"></div><button class="btn red" data-act="send">LANCIA FLOTTA</button>${jump}</div>
  <div class="panel"><h2>FLOTTE IN VOLO (${E.usedSlots(st)}/${E.maxSlots(st)} SLOT)</h2>${hostile.map(m => { const t = E.planetById(st, m.target); return `<div class="alert" style="animation:none;margin-bottom:6px">${ico('p_ship', 2)}<span><b>PIRATI</b> liv ${m.level} → ${esc(t ? t.name : '?')} tra ${cd(m.tArr)}</span></div>`; }).join('')}${missionsHTML()}</div></div>`;
}

/* ---------- mappa ---------- */
function mapTab() {
  const g = ui.mapG, s = ui.mapS, pl = P(), own = new Set(), pir = {};
  for (const p of st.planets) if (p.g === g) own.add(p.s);
  for (const k in st.outposts) { const o = st.outposts[k]; if (o.g === g) pir[o.s] = (pir[o.s] || 0) + 1; }
  let strip = ''; for (let i = 1; i <= E.NS; i++) { const c = own.has(i) && pir[i] ? 'op' : own.has(i) ? 'o' : pir[i] ? 'p' : ''; strip += `<button class="cell ${c} ${i === s ? 'cur' : ''}" data-act="msys" data-s="${i}" title="Sistema ${i}${pir[i] ? ' · pirati ' + pir[i] : ''}" aria-label="Sistema ${i}"></button>`; }
  let tiles = '', slot = '';
  for (let p = 1; p <= E.NP; p++) {
    const ts = E.tileState(st, g, s, p), d = fmt(dist2(pl, { g, s, p })); let ic = '', tx = '', ac = '', tic = '', lab = '';
    if (ts === 'own') { const t = E.planetAt(st, g, s, p); ic = plimg(t.kind, t.v, 40); tic = plimg(t.kind, t.v, 30); lab = 'tua'; tx = `<b class="good">${esc(t.name)}</b> <span class="dim">· tua colonia</span>`; ac = `<button class="btn sm ghost" data-act="sel" data-id="${t.id}">APRI</button><button class="btn sm" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="transport">TRASPORTA</button>`; const mo = E.moonOf(st, t.id); if (mo) { tx += ` <span class="dim">· con luna</span>`; ac += `<button class="btn sm ghost" data-act="sel" data-id="${mo.id}">LUNA</button><button class="btn sm" data-act="goto" data-m="1" data-g="${g}" data-s="${s}" data-p="${p}" data-type="transport">A LUNA</button>`; } }
    else if (ts === 'pirate') { const o = st.outposts[E.key(g, s, p)], it = st.intel[o.key]; ic = ico('p_base', 3); tic = ico('p_base', 2); lab = 'L' + o.level; tx = `<b class="bad">Avamposto pirata liv ${o.level}</b> ${otn(o)} <span class="dim">· dist. ${d}</span><br><span class="dim">${it ? `Spiato ${dur(st.t - it.t)} fa · flotta ${it.fleet ? shipList(it.fleet) : '?'} · difese ${it.def ? shipList(it.def) : '?'}` : 'Mai spiato'}</span>`; ac = `<button class="btn sm" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="spy">SPIA</button><button class="btn sm red" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="attack">ATTACCA</button>`; }
    else if (ts === 'free') { const w = E.worldAt(st, g, s, p); ic = plimg(w.kind, w.v, 40); tic = plimg(w.kind, w.v, 30); lab = st.cleared[E.key(g, s, p)] ? 'libero' : ''; tx = `Pianeta libero <span class="dim">· ${KIND[w.kind]} · ${w.temp}°C · ${w.fields} campi · dist. ${d}</span>${st.cleared[E.key(g, s, p)] ? ' <span class="good">· liberato</span>' : ''}`; ac = `<button class="btn sm grn" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="colonize">COLONIZZA</button>`; }
    else { tx = '<span class="dim">Spazio vuoto</span>'; }
    const ru = E.ruinsOf(st)[E.key(g, s, p)]; if (ru) { lab = 'rovine'; tx += `<br><b class="warn">◆ Rovine antiche</b> <span class="dim">· scadono tra ${dur(ru.until - st.t)} · invia una spedizione</span>`; ac += `<button class="btn sm" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="expedition">ESPLORA</button>`; }
    const deb = st.debris[E.key(g, s, p)]; if (deb) { tx += `<br><span class="warn">Detriti: ${fmt(deb.m)} metallo, ${fmt(deb.c)} cristallo</span>`; ac += `<button class="btn sm" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="recycle">RICICLA</button>`; }
    tiles += `<button class="tile ${ts} ${p === ui.mapP ? 'cur' : ''}" data-act="mpos" data-p="${p}" aria-label="Posizione ${p}"><span class="no">${p}</span><span class="tic">${tic}</span><span class="lb">${lab}</span>${deb ? '<i class="deb"></i>' : ''}${ru ? '<i class="ruin"></i>' : ''}</button>`;
    if (p === ui.mapP) slot = `<div class="slot"><span class="no">${p}</span><span class="ic">${ic}</span><span class="tx">${tx}</span><span class="ac">${ac}</span></div>`;
  }
  return `<div class="panel"><h2>Mappa stellare</h2><div class="row">${[1, 2, 3].map(i => `<button class="btn sm ${i === g ? 'on' : 'ghost'}" data-act="mgal" data-g="${i}">Galassia ${i}</button>`).join('')}<span class="dim" style="margin-left:auto"><i class="dot" style="background:var(--grn)"></i> tue &nbsp;<i class="dot" style="background:var(--red)"></i> pirati &nbsp;<i class="dot" style="background:var(--yel)"></i> entrambi</span></div>
  <div class="map-strip">${strip}</div><div class="row" style="margin-bottom:8px"><button class="btn sm ghost" data-act="msys" data-s="${Math.max(1, s - 1)}">◀</button><h2 style="margin:0;background:none;padding:0;color:var(--yel)">Sistema ${g}:${s}${E.systemInfo(st, g, s).active ? ' <span class="good" title="Difesa di sistema attiva: +100% a navi e difese">★ DIFESA</span>' : ''}</h2><button class="btn sm ghost" data-act="msys" data-s="${Math.min(E.NS, s + 1)}">▶</button></div>
  <div class="tiles">${tiles}</div>${slot || '<p class="dim">Seleziona una posizione per vedere i dettagli e le azioni.</p>'}</div>`;
}

/* ---------- achievement ---------- */
const rchips = r => RES.map((k, i) => r[i] > 0 ? `<span class="chip ${k}"><b></b>${fmt(r[i])}</span>` : '').join('');
const TIER = { bronze: 'Bronzo', silver: 'Argento', gold: 'Oro', platinum: 'Platino' };
function achTab() {
  const A = E.achStatus(st), n = A.filter(a => a.done).length, R = E.ACH_RANKS;
  const reached = R.filter(r => n >= r[2]), rank = reached.length ? reached[reached.length - 1] : null, next = R.find(r => n < r[2]);
  let lo = 0; const segs = R.map(r => { const w = r[2] - lo, fill = Math.max(0, Math.min(1, (n - lo) / w)) * 100, html = `<div class="seg ${r[0]} ${n >= r[2] ? 'got' : ''}" style="flex:${w}"><div class="bar"><i style="width:${fill}%"></i></div><div class="sl"><span class="medal sm ${r[0]}">★</span> ${r[1]}<b>${r[2]}</b></div></div>`; lo = r[2]; return html; }).join('');
  const per = ['bronze', 'silver', 'gold', 'platinum'].map(t => { const l = A.filter(a => a.tier === t); return `<span class="chip"><span class="medal sm ${t}">★</span> ${TIER[t]} ${l.filter(a => a.done).length}/${l.length}</span>`; }).join('');
  const pend = A.filter(a => a.done && !a.claimed), tot = pend.reduce((t, a) => t.map((v, i) => v + a.reward[i]), [0, 0, 0]), tgt = P();
  const claim = `<div class="panel" style="margin-top:12px"><h2>Premi</h2>${pend.length ? `<div class="row"><span><b>${pend.length}</b> ${pend.length === 1 ? 'premio' : 'premi'} da riscuotere:</span><span class="costs">${rchips(tot)}</span><span style="margin-left:auto"></span><button class="btn" data-act="achall">Riscuoti su ${esc(tgt.name)}</button></div>` : '<p class="dim" style="margin:0">Nessun premio da riscuotere. Ogni achievement sbloccato dà una ricompensa in risorse, che va alla colonia selezionata.</p>'}</div>`;
  const flt = [['all', 'Tutti'], ['bronze', 'Bronzo'], ['silver', 'Argento'], ['gold', 'Oro'], ['platinum', 'Platino'], ['done', 'Sbloccati'], ['todo', 'Da fare']];
  const list = A.filter(a => ui.achF === 'all' || (ui.achF === 'done' ? a.done : ui.achF === 'todo' ? !a.done : a.tier === ui.achF));
  return `<div class="panel"><h2>Achievement</h2>
  <div class="arank">${rank ? `<span class="medal lg ${rank[0]}">★</span>` : '<span class="medal lg none">★</span>'}<div><div class="dim">Grado attuale</div><b class="rk">${rank ? rank[1] : 'Nessun grado'}</b><div class="dim">${n}/${A.length} sbloccati${next ? ` · ancora ${next[2] - n} per il grado ${next[1]}` : ' · massimo grado raggiunto'}</div></div></div>
  <div class="abar" role="img" aria-label="${n} achievement su ${A.length}">${segs}</div>
  <div class="row" style="margin:10px 0 4px">${per}</div></div>
  ${claim}
  <div class="row" style="margin:12px 0">${flt.map(([k, nm]) => `<button class="btn sm ${ui.achF === k ? 'on' : 'ghost'}" data-act="achf" data-f="${k}">${nm}</button>`).join('')}</div>
  <div class="cards">${list.map(a => `<div class="card ach ${a.tier} ${a.done ? 'done' : 'todo'}"><div class="ch"><span class="medal ${a.tier}">${a.done ? '★' : '🔒'}</span><div><h3>${a.title}</h3><div class="lv">${TIER[a.tier]}${a.done ? ` · <em>sbloccato${a.t != null ? ' · giorno ' + (Math.floor(a.t / 86400) + 1) : ''}</em>` : ''}</div></div></div><p class="dsc">${a.desc}</p><div class="pb"><i style="width:${a.done ? 100 : a.cur / a.max * 100}%"></i></div><div class="dim" style="font-size:12px">${a.done ? 'Completato' : `${fmt(a.cur)} / ${fmt(a.max)}`}</div><div class="row" style="margin-top:auto"><span class="costs" title="Premio">${rchips(a.reward)}</span>${a.done ? (a.claimed ? '<span class="dim" style="margin-left:auto">Riscosso</span>' : `<button class="btn sm grn" style="margin-left:auto" data-act="achone" data-id="${a.id}">Riscuoti</button>`) : ''}</div></div>`).join('') || '<p class="dim">Nessun achievement in questa categoria.</p>'}</div>`;
}
function checkAch(silent) {
  const f = E.achCheck(st); if (!f.length || silent) return;
  const A = E.achStatus(st); f.slice(0, 3).forEach(id => toast('Achievement sbloccato: ' + A.find(a => a.id === id).title + ' · premio disponibile')); if (f.length > 3) toast(`+${f.length - 3} altri achievement sbloccati`);
}
function checkNews() {
  const h = st.ev.hist[0]; if (ui.evT === undefined) ui.evT = h ? h.t : -1;
  if (h && h.t !== ui.evT) { ui.evT = h.t; toast(h.txt, E.EVT[h.id] && E.EVT[h.id].bad); if (ui.tab === 'mkt') renderMain(); }
  const n = Object.keys(st.camp.lib).length; if (ui.libN === undefined) ui.libN = n; if (n > ui.libN) { ui.libN = n; toast('Galassia liberata! Premio accreditato sulla capitale'); }
  if (st.camp.won != null && !st.camp.shown) { st.camp.shown = true; modal(`<h2>VITTORIA!</h2><p>Hai liberato tutte le galassie dai pirati.</p><p>Giorno di gioco: <b>${Math.floor(st.camp.won / 86400) + 1}</b><br>Punteggio finale: <b>${fmt(st.camp.final)}</b></p><p class="dim">Puoi continuare a giocare liberamente: l'impero resta tuo.</p><button class="btn" data-act="close">Continua</button>`); }
}
function riskOf(mine, power) { const r = power > 0 ? mine / power : 99; return r < 1.2 ? ['Pericolo', 'bad', 0] : r < 3 ? ['Attenzione', 'warn', 1] : ['Sicura', 'good', 2]; }
function thrTab() {
  const rows = st.planets.filter(p => !p.moon).map(p => {
    const th = E.threats(st, p), inc = st.missions.filter(m => m.side === 'e' && m.phase === 'out' && m.target === p.id).sort((a, b) => a.tArr - b.tArr);
    const mine = (E.valueOf(p.fleet) + E.valueOf(p.def)) * E.defenseMul(st, p);
    const power = inc.length ? inc.reduce((a, m) => a + E.valueOf(m.fleet), 0) : th.reduce((a, o) => Math.max(a, E.valueOf(E.baseOf(o).fleet) * 0.9), 0);
    const rk = riskOf(mine, power);
    return { p, th, inc, mine, power, rk, est: !inc.length };
  }).sort((a, b) => a.rk[2] - b.rk[2] || b.inc.length - a.inc.length);
  const hot = rows.filter(r => r.inc.length).length;
  return `<div class="panel"><h2>Minacce sulle colonie</h2><p class="dim" style="margin:0 0 8px">${hot ? `<b class="bad">${hot} ${hot === 1 ? 'colonia ha' : 'colonie hanno'}</b> incursioni in arrivo.` : 'Nessuna incursione in arrivo.'} Il rischio confronta flotta e difese della colonia con la forza dell'incursione in volo o, se non ce n'è, con la stima della flotta pirata più forte nel raggio.</p>
  <div class="tw"><table><tr><th>Colonia</th><th>Pirati nel raggio</th><th>Incursioni</th><th>Tua forza</th><th>Forza pirata</th><th>Rischio</th><th></th></tr>${rows.map(r => `<tr><td>${plimg(r.p.kind, r.p.v, 24)} ${esc(r.p.name)}</td><td>${r.th.length ? `${r.th.length} · liv max ${Math.max(...r.th.map(o => o.level))}` : '<span class="dim">nessuno</span>'}</td><td>${r.inc.length ? r.inc.map(m => `<span class="bad">tra ${cd(m.tArr)}</span>`).join('<br>') : '<span class="dim">—</span>'}</td><td>${fmt(r.mine)}</td><td>${r.power ? (r.est ? '~' : '') + fmt(r.power) : '—'}</td><td><b class="${r.rk[1]}">${r.power ? r.rk[0] : 'Sicura'}</b></td><td><button class="btn sm ghost" data-act="sel" data-id="${r.p.id}" data-go="yard">Difendi</button></td></tr>`).join('')}</table></div></div>`;
}
/* ---------- rapporti ---------- */
function battleTable(d) {
  const ids = [...new Set([...Object.keys(d.a0), ...Object.keys(d.d0)])]; if (!ids.length) return '';
  return `<div class="tw"><table><tr><th>UNITÀ</th><th>${d.who[0]}</th><th>${d.who[1]}</th></tr>${ids.map(id => `<tr><td>${ico(id, 2)} ${E.nameOf(id)}</td><td>${d.a0[id] || 0} → ${d.aL[id] || 0}</td><td>${d.d0[id] || 0} → ${d.dL[id] || 0}</td></tr>`).join('')}</table></div>`;
}
function repTab() {
  const flt = [['all', 'Tutti'], ['raid', 'Raid'], ['spy', 'Spionaggio'], ['combat', 'Battaglie'], ['exp', 'Spedizioni']];
  const bar = `<div class="row" style="margin-bottom:8px">${flt.map(([k, n]) => `<button class="btn sm ${ui.repF === k ? 'on' : 'ghost'}" data-act="repf" data-f="${k}">${n}</button>`).join('')}<span style="margin-left:auto"></span><button class="btn sm ghost" data-act="repall">Apri/chiudi tutti</button><button class="btn sm red" data-act="repclear">Cancella tutti</button></div>`;
  const list = st.reports.filter(r => ui.repF === 'all' || r.kind === ui.repF);
  if (st.reports.length && !list.length) return bar + '<div class="panel"><p class="dim">Nessun rapporto di questo tipo.</p></div>';
  if (!st.reports.length) return '<div class="panel"><h2>RAPPORTI</h2><p class="dim">Nessun rapporto: spionaggi, battaglie e raid compariranno qui.</p></div>';
  return bar + list.map(r => { const o = ui.open[r.id]; return `<div class="rep ${r.ok === 'good' ? 'good' : r.ok === 'bad' ? 'bad' : ''}"><button data-act="rep" data-id="${r.id}">${ico(r.kind === 'exp' ? 'tas' : r.kind === 'spy' ? 'tsp' : r.kind === 'raid' ? 'p_ship' : r.kind === 'info' ? 'star' : 'twe', 2)}<span style="flex:1"><b style="font-weight:700">${esc(r.title)}</b> <span class="dim">· ${clock(r.t)}</span></span><span style="font-weight:700">${o ? '–' : '+'}</span></button>${o ? `<div class="bd">${r.lines.map(l => `<p>${esc(l)}</p>`).join('')}${r.det ? battleTable(r.det) : ''}${r.intel && r.intel.level ? `<p><button class="btn sm" data-act="simspy" data-id="${r.id}">SIMULA</button></p>` : ''}${r.intel ? `<p>${r.intel.fleet ? 'Flotta: ' + shipList(r.intel.fleet) : ''}</p><p>${r.intel.def ? 'Difese: ' + shipList(r.intel.def) : ''}</p>` : ''}</div>` : ''}</div>`; }).join('');
}

/* ---------- impero ---------- */

/* ---------- eventi, mercato, comandanti, campagna, statistiche ---------- */
const RC = { m: '#c3cde6', c: '#66c9ff', d: '#62d56e' };
function decPanel() {
  if (!st.ev.pend.length) return '';
  return `<div class="panel"><h2>DECISIONI (${st.ev.pend.length})</h2>${st.ev.pend.map(e => { const v = E.choiceView(st, e); return `<div class="card"><h3>${esc(v.title)} <span class="dim">· scade tra ${cd(e.until)}</span></h3><p>${esc(v.text)}</p><div class="row">${v.opts.map(o => `<button class="btn sm ${o.ok ? '' : 'ghost'}" data-act="evch" data-u="${e.uid}" data-o="${o.k}" ${o.ok ? '' : 'disabled'}>${esc(o.label)}</button>`).join('')}</div><p class="dim">Se non scegli, vale: ${esc((v.opts.find(o => o.k === E.CHOICE_DEF[e.id]) || {}).label || '')}.</p></div>`; }).join('')}</div>`;
}
function evBanner() {
  const a = st.ev.act.filter(x => x.until > st.t), pn = st.ev.pend.length;
  if (!a.length && !pn) return '';
  return `${pn ? `<div class="hint">${ico('alert', 2)}<span><b>${pn} decision${pn > 1 ? 'i' : 'e'} in attesa</b> <button class="btn sm" data-act="tab" data-id="mkt">Apri il Mercato</button></span></div>` : ''}${a.length ? evBanner2(a) : ''}`;
}
function evBanner2(a) {
  return `<div class="hint">${ico('alert', 2)}<span><b>Eventi attivi</b> ${a.map(x => `<span class="chip"><b style="background:${E.EVT[x.id].bad ? 'var(--red)' : 'var(--grn)'}"></b> ${E.EVT[x.id].n}${x.pid && E.planetById(st, x.pid) ? ' (' + esc(E.planetById(st, x.pid).name) + ')' : ''} · ${cd(x.until)}</span>`).join(' ')}</span></div>`;
}
function cmdPanel(pl) {
  if (pl.moon) return '';
  const slots = E.cmdSlots(st), used = E.cmdCount(st), C = pl.cmd;
  const head = `<p class="dim">Slot comandanti: <b>${used}/${slots}</b> · ogni 6 achievement sbloccati danno un nuovo slot.</p>`;
  if (C) {
    const d = E.CMD[C.t], up = C.lv < E.CMD_MAX ? E.cmdCost(st, C.lv + 1) : null;
    const rk = E.cmdRank(pl), xp = C.xp || 0, lo = rk ? E.CMD_RANK_XP[rk - 1] : 0, hi = E.CMD_RANK_XP[rk], tr = E.CMD_TRAITS[C.t], ti = (C.trait || 0) % 2;
    const xbar = hi ? `<div style="height:6px;background:var(--bg2,#0006);margin:4px 0"><div style="height:100%;width:${Math.round(100 * (xp - lo) / (hi - lo))}%;background:var(--yel)"></div></div><span class="dim">XP ${fmt(xp)}/${fmt(hi)} per il prossimo grado</span>` : `<span class="dim">XP ${fmt(xp)} · grado massimo</span>`;
    return `<div class="panel"><h2>Comandante</h2>${head}<p><b class="good">${esc(E.cmdName(pl))}</b> · ${d.n} · livello ${C.lv}/${E.CMD_MAX} · <b class="warn">${E.CMD_RANKS[rk]}</b> <span class="dim">(+${rk * 8}% all'effetto)</span></p>${xbar}<p class="dim">${d.d}</p><p>Specialità: <b class="${rk >= 3 ? 'good' : 'dim'}">${tr[ti][1]}</b> <span class="dim">· ${tr[ti][2]} ${rk >= 3 ? '(attiva)' : '(si sblocca al grado Veterano)'}</span></p><p class="dim">L'esperienza cresce così: ${({ eng: 'risorse prodotte da questo pianeta (1 XP ogni 3.000)', adm: 'battaglie e raid respinti', qm: 'viaggi delle rotte commerciali', sci: 'ricerche completate', yard: 'edifici e unità costruiti' })[C.t]}.</p><div class="row">${up ? `<button class="btn sm" data-act="cmdup" ${E.canPay(pl, up) ? '' : 'disabled'}>Promuovi (${fmt(up[0])} / ${fmt(up[1])} / ${fmt(up[2])})</button>` : ''}<button class="btn sm red" data-act="cmddis">Congeda</button></div></div>`;
  }
  const c = E.cmdCost(st, 1), free = used < slots;
  return `<div class="panel"><h2>Comandante</h2>${head}<p class="dim">Costo di assunzione: ${fmt(c[0])} metallo, ${fmt(c[1])} cristallo, ${fmt(c[2])} deuterio (cresce con il numero di comandanti).</p><div class="cards">${Object.keys(E.CMD).map(t => `<div class="card"><h3>${E.CMD[t].n}</h3><p class="dim">${E.CMD[t].d}</p>${E.CMD_TRAITS[t].map((x, i) => `<p class="dim" style="font-size:11px">Specialità ${x[1]}: ${x[2]}</p><button class="btn sm" data-act="cmdhire" data-t="${t}" data-tr="${i}" ${free && E.canPay(pl, c) ? '' : 'disabled'}>Assumi ${x[1]}</button>`).join(' ')}</div>`).join('')}</div></div>`;
}
function priceChart() {
  const h = (st.mk && st.mk.h) || []; if (h.length < 2) return '<p class="dim">Il listino si aggiorna ogni 6 ore: servono più dati per il grafico.</p>';
  const W = 300, Hh = 80, L = 30, B = 4, T = 6, mn = 0.5, mx = 1.8, ys = v => Hh - B - (v - mn) / (mx - mn) * (Hh - B - T), xs = i => L + i / (h.length - 1) * (W - L - 4);
  const lines = [['c', RC.c], ['d', RC.d]].map(x => `<polyline fill="none" stroke="${x[1]}" stroke-width="1.6" points="${h.map((p, i) => xs(i).toFixed(1) + ',' + ys(p[x[0]]).toFixed(1)).join(' ')}"/>`).join('');
  const grid = [0.6, 1, 1.6].map(v => `<line x1="${L}" x2="${W - 4}" y1="${ys(v)}" y2="${ys(v)}" stroke="#303c60" stroke-width="1"/><text x="${L - 4}" y="${ys(v) + 3}" text-anchor="end" font-size="9" fill="#95a2c3">${Math.round(v * 100)}%</text>`).join('');
  const cur = k => { const m = st.mk[k]; return `<b class="${m > 1.1 ? 'warn' : m < 0.9 ? 'good' : ''}">${Math.round(m * 100)}%</b>`; };
  return `<div style="margin-top:10px"><b>Listino</b> <span class="dim">(prezzo rispetto al valore base; si aggiorna ogni 6 ore)</span><svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto;display:block" role="img" aria-label="Andamento dei prezzi">${grid}${lines}</svg>
  <p><i class="dot c"></i> Cristallo ${cur('c')} · <i class="dot d"></i> Deuterio ${cur('d')} <span class="dim">· conviene comprare quando il prezzo è basso e vendere quando è alto</span></p>${st.mk.news ? `<p class="dim">${esc(st.mk.news.txt)}</p>` : ''}</div>`;
}
function mktTab() {
  const pl = P(); if (pl.moon) return decPanel() + '<div class="panel"><h2>Mercato</h2><p class="dim">Il mercante opera solo sui pianeti. Seleziona una colonia.</p></div>';
  const T = ui.tr, fee = E.tradeFee(st), q = E.tradeQuote(st, T.give, T.get, T.amt), act = st.ev.act.filter(x => x.until > st.t);
  const sel = (id, v) => `<select id="${id}" data-in="${id}">${['m', 'c', 'd'].map(k => `<option value="${k}" ${v === k ? 'selected' : ''}>${E.RN[k]}</option>`).join('')}</select>`;
  const hist = st.ev.hist.slice(0, 10);
  return decPanel() + `<div class="cols"><div class="panel"><h2>MERCANTE · ${esc(pl.name)}</h2>
  <p class="dim">Scambia risorse tra tipi diversi. Valore attuale: 1 metallo = ${(1 / E.priceOf(st, 'c')).toFixed(2).replace('.', ',')} cristallo = ${(1 / E.priceOf(st, 'd')).toFixed(2).replace('.', ',')} deuterio. Commissione attuale: <b class="${fee < 0.1 ? 'good' : 'warn'}">${Math.round(fee * 100)}%</b>${fee < 0.1 ? ' (mercante di passaggio)' : ''}.</p>
  <div class="row"><span class="dim">Cedi</span>${sel('trgive', T.give)}<input type="number" id="tramt" min="1" data-in="tramt" value="${T.amt}" style="width:110px" aria-label="Quantità"><span class="dim">e ricevi</span>${sel('trget', T.get)}</div>
  <div class="row" style="margin:6px 0">${[25, 50, 100].map(p => `<button class="btn sm ghost" data-act="trpct" data-p="${p}">${p}%</button>`).join('')}<span class="dim">di ${E.RN[T.give].toLowerCase()} disponibile (${fmt(pl.res[T.give])})</span></div>
  <p>Riceverai <b id="trq" class="good">${fmt(q)}</b> ${E.RN[T.get].toLowerCase()}.</p><button class="btn" data-act="trade">Scambia</button>
  ${priceChart()}
  <p class="dim" style="margin-top:8px">Scambi effettuati: ${st.stats.trades || 0}</p></div>
  <div class="stack"><div class="panel"><h2>EVENTI ATTIVI</h2>${act.length ? act.map(x => `<p><b class="${E.EVT[x.id].bad ? 'bad' : 'good'}">${E.EVT[x.id].n}</b> <span class="dim">· ${cd(x.until)}</span><br><span class="dim">${E.EVT[x.id].d}</span></p>`).join('') : '<p class="dim">Nessun evento in corso. Ogni 20-50 ore di gioco può succedere qualcosa: eventi con effetti temporanei, premi immediati o decisioni da prendere entro 24 ore.</p>'}</div>
  <div class="panel"><h2>REGISTRO EVENTI</h2>${hist.length ? hist.map(h => `<p><span class="dim">${clock(h.t)}</span> ${esc(h.txt)}</p>`).join('') : '<p class="dim">Ancora nessun evento.</p>'}</div></div></div>`;
}
function campTab() {
  const ci = E.campInfo(st), sc = E.score(st), bonus = Math.max(0, 30000 - Math.floor(st.t / 86400) * 150);
  const cards = ci.gs.map(x => { const tot = x.killed + x.left, pct = x.lib ? 100 : tot ? x.killed / tot * 100 : 0; return `<div class="panel"><h2>Galassia ${x.g}</h2><div class="bar"><i style="width:${pct}%${x.lib ? ';background:var(--grn)' : ''}"></i></div><p>${x.lib ? `<b class="good">LIBERATA</b> <span class="dim">· giorno ${Math.floor(x.t / 86400) + 1}</span>` : `<b>${x.left}</b> avamposti rimasti · <b>${x.killed}</b> eradicati`}</p><p class="dim">${x.lib ? 'I pirati non torneranno qui.' : 'Quando l\'ultimo avamposto cade, la galassia è libera e i pirati smettono di rinascere.'}</p></div>`; }).join('');
  return `<div class="panel"><h2>CAMPAGNA · LIBERA LA FRONTIERA</h2><p>Obiettivo: eradicare ogni avamposto pirata in tutte e ${E.NG} le galassie. Ogni galassia liberata dà un premio in risorse; liberarle tutte chiude la campagna con un punteggio finale. Gli avamposti eradicati rinascono solo con probabilità ${Math.round(E.RESPAWN_P * 100)}% e mai nelle galassie già libere.</p>
  <div class="stats" style="grid-template-columns:repeat(3,1fr)"><span>Galassie libere <b>${ci.libCount}/${E.NG}</b></span><span>Punti <b>${fmt(sc)}</b></span><span>Bonus rapidità <b>${fmt(bonus)}</b></span></div>
  ${ci.won != null ? `<p class="good" style="margin-top:8px"><b>VITTORIA al giorno ${Math.floor(ci.won / 86400) + 1}!</b> Punteggio finale <b>${fmt(ci.final)}</b>. Puoi continuare a giocare liberamente.</p>` : `<p class="dim" style="margin-top:8px">Punteggio finale = punti + bonus rapidità (30.000 meno 150 per ogni giorno di gioco trascorso).</p>`}</div>
  <div class="cols">${cards}</div>`;
}
function lineChart(title, series, o) {
  o = o || {}; const W = 320, Hh = 110, L = 40, B = 16, T = 8, R = 6, pts = st.hist; if (pts.length < 2) return `<div class="panel"><h2>${title}</h2><p class="dim">Servono più dati: lo storico si riempie col passare del tempo.</p></div>`;
  const x0 = pts[0].t, x1 = pts[pts.length - 1].t, xs = t => L + (t - x0) / Math.max(1, x1 - x0) * (W - L - R);
  let mx = 1; for (const s of series) for (const p of pts) mx = Math.max(mx, s.f(p)); const ys = v => Hh - B - v / mx * (Hh - B - T);
  const grid = [0, .5, 1].map(f => `<line x1="${L}" x2="${W - R}" y1="${ys(mx * f)}" y2="${ys(mx * f)}" stroke="#303c60" stroke-width="1"/><text x="${L - 4}" y="${ys(mx * f) + 3}" text-anchor="end" font-size="9" fill="#95a2c3">${fmt(mx * f)}</text>`).join('');
  const lines = series.map(s => `<polyline fill="none" stroke="${s.c}" stroke-width="1.6" points="${pts.map(p => xs(p.t).toFixed(1) + ',' + ys(s.f(p)).toFixed(1)).join(' ')}"/>`).join('');
  const days = Math.floor(x1 / 86400) - Math.floor(x0 / 86400);
  return `<div class="panel"><h2>${title}</h2><svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto;display:block" role="img" aria-label="${title}">${grid}${lines}<text x="${L}" y="${Hh - 3}" font-size="9" fill="#95a2c3">giorno ${Math.floor(x0 / 86400) + 1}</text><text x="${W - R}" y="${Hh - 3}" text-anchor="end" font-size="9" fill="#95a2c3">giorno ${Math.floor(x1 / 86400) + 1}${days ? '' : ''}</text></svg><div class="row" style="gap:10px;flex-wrap:wrap">${series.map(s => `<span class="dim"><i class="dot" style="background:${s.c}"></i> ${s.n}</span>`).join('')}</div></div>`;
}
function statsPanel() {
  const S = st.stats;
  return `<div class="cols">${lineChart('PRODUZIONE ORARIA', [{ n: 'Metallo', c: RC.m, f: p => p.rm }, { n: 'Cristallo', c: RC.c, f: p => p.rc }, { n: 'Deuterio', c: RC.d, f: p => p.rd }])}
  ${lineChart('FORZE', [{ n: 'Flotta', c: '#f0953a', f: p => p.fl }, { n: 'Difese', c: '#c58cff', f: p => p.df }])}
  ${lineChart('BOTTINO', [{ n: 'Conquistato', c: '#62d56e', f: p => p.li }, { n: 'Perso nei raid', c: '#ef5b55', f: p => p.lo }])}
  ${lineChart('PERDITE', [{ n: 'Tue (valore)', c: '#ef5b55', f: p => p.lv }, { n: 'Pirati (valore)', c: '#f2c94c', f: p => p.kv }])}</div>
  <div class="panel"><h2>CONTATORI</h2><div class="stats" style="grid-template-columns:repeat(4,1fr)"><span>Avamposti eradicati <b>${S.kills || 0}</b></span><span>Raid respinti <b>${S.raidsRepelled || 0}</b></span><span>Raid subiti <b>${S.raidsLost || 0}</b></span><span>Eventi <b>${S.events || 0}</b></span><span>Bottino <b>${fmt(S.lootIn || 0)}</b></span><span>Saccheggiato <b>${fmt(S.lootOut || 0)}</b></span><span>Scambi <b>${S.trades || 0}</b></span><span>Costruzioni <b>${S.built || 0}</b></span></div></div>`;
}

/* ---------- vista di tutte le colonie ---------- */
function colRows() {
  return st.planets.filter(p => !p.moon).map(p => {
    const r = p._r || E.rates(st, p), th = E.threats(st, p), inc = st.missions.filter(m => m.side === 'e' && m.phase === 'out' && m.target === p.id).sort((a, b) => a.tArr - b.tArr);
    const mine = (E.valueOf(p.fleet) + E.valueOf(p.def)) * E.defenseMul(st, p);
    const power = inc.length ? inc.reduce((a, m) => a + E.valueOf(m.fleet), 0) : th.reduce((a, o) => Math.max(a, E.valueOf(E.baseOf(o).fleet) * 0.9), 0);
    const rk = th.length || inc.length ? riskOf(mine, power) : ['Nessuna minaccia', 'good', 3];
    return { p, r, th, inc, mine, rk, fill: Math.max(...RES.map(k => p.res[k] / E.capOf(p, k))), idle: !p.bq.length };
  });
}
function colIds() { const ids = Object.keys(ui.cs).filter(k => ui.cs[k]).map(Number).filter(id => st.planets.some(p => p.id === id)); return ids.length ? ids : undefined; }
function relTab() {
  const R = E.relSt(st), slots = E.relSlots(st), RC2 = ['', ' good', ' warn'], eq = R.eq.map(id => R.have.find(x => x.id === id)).filter(Boolean);
  const card = (r, on) => { const D = E.RELIC[r.t]; return `<div class="panel" style="margin:0"><h2 class="${['dim', 'good', 'warn'][r.q]}">${D.n}</h2><p><b>${E.RAR[r.q]}</b> · +${Math.round(E.relVal(r) * 100)}% ${D.d}</p><button class="btn sm ${on ? 'ghost' : ''}" data-act="${on ? 'relun' : 'releq'}" data-id="${r.id}">${on ? 'Rimuovi' : 'Equipaggia'}</button></div>`; };
  const free = R.have.filter(r => !R.eq.includes(r.id)).sort((a, b) => b.q - a.q);
  const sum = Object.keys(E.RELIC).map(k => E.RELIC[k]).reduce((o, d) => { o[d.k] = d; return o; }, {});
  return `<div class="panel"><h2>RELIQUIE · ${eq.length}/${slots} SLOT</h2><p class="dim">Le reliquie si trovano durante le spedizioni (e nelle rovine antiche). Equipaggiane fino a ${slots} per ottenere bonus passivi su tutto l'impero: non puoi usarne due dello stesso tipo. Ogni 20 achievement ottieni uno slot in più.</p>
  <div class="cols">${eq.length ? eq.map(r => card(r, true)).join('') : '<p class="dim">Nessuna reliquia equipaggiata.</p>'}</div></div>
  <div class="panel"><h2>COLLEZIONE (${free.length})</h2>${free.length ? `<div class="cols">${free.map(r => card(r, false)).join('')}</div>` : '<p class="dim">Nessuna reliquia da equipaggiare. Manda delle navi in spedizione per trovarne.</p>'}</div>`;
}
function ctrTab() {
  const C = st.ct || { offers: [], active: [], done: 0, failed: 0 }, rew = c => rchips([c.rew.m, c.rew.c, c.rew.d]) + (c.rel ? ' <span class="chip"><b></b>Reliquia</span>' : '');
  const bar = (a, b) => `<div style="height:6px;background:var(--bg2,#0006);margin:6px 0"><div style="height:100%;width:${Math.min(100, Math.round(100 * a / Math.max(1, b)))}%;background:var(--grn)"></div></div>`;
  const act = C.active.map(c => { const p = E.ctProg(st, c); return `<div class="panel" style="margin:0 0 8px"><h2>${esc(p.txt)}</h2>${bar(p.have, p.need)}<p class="dim">Progresso ${fmt(p.have)}/${fmt(p.need)} · scade tra <b class="${c.due - st.t < 6 * 3600 ? 'bad' : ''}">${dur(c.due - st.t)}</b></p><div>${rewardLbl()}${rew(c)}</div><div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">${c.type === 'deliver' ? `<button class="btn sm" data-act="ctdel" data-id="${c.id}">Consegna da ${esc(P().name)}</button>` : ''}<button class="btn sm ghost red" data-act="ctab" data-id="${c.id}">Abbandona</button></div></div>`; }).join('');
  function rewardLbl() { return '<span class="dim">Premio</span> '; }
  const off = C.offers.map(c => { const p = E.ctProg(st, Object.assign({ base: 0, have: 0 }, c)); return `<div class="panel" style="margin:0 0 8px"><h2>${esc(p.txt)}</h2><p class="dim">Tempo concesso ${c.dl} ore · l'offerta scade tra ${dur(c.until - st.t)}</p><div>${rewardLbl()}${rew(c)}</div><div style="margin-top:8px"><button class="btn sm" data-act="ctacc" data-id="${c.id}" ${C.active.length >= E.CT_ACTIVE ? 'disabled' : ''}>Accetta</button></div></div>`; }).join('');
  return `<div class="panel"><h2>BACHECA DEI CONTRATTI · ${C.active.length}/${E.CT_ACTIVE} ATTIVI</h2><p class="dim">Incarichi a tempo con ricompensa in risorse (accreditata sulla capitale). Nuove offerte ogni 12 ore circa, al massimo ${5} aperte. Completati ${C.done} · falliti ${C.failed}.</p>${act || '<p class="dim">Nessun contratto attivo.</p>'}</div>
  <div class="panel"><h2>OFFERTE (${C.offers.length})</h2>${off || '<p class="dim">Nessuna offerta al momento: ne arriveranno presto.</p>'}</div>`;
}
/* ---------- simulatore di battaglia ---------- */
const SIM = { a: {}, d: {}, ta: null, td: { w: 0, s: 0, a: 0 }, note: '', res: null, mulOn: true };
function simSide(side) { return Object.keys(E.UNITS).filter(id => side === 'd' || E.UNITS[id].kind === 'ship'); }
function simTab() {
  const ta = SIM.ta || E.playerTech(st), row = (side, id) => `<tr><td>${ico(id, 2)} ${E.nameOf(id)}</td><td><input type="number" min="0" id="sim-${side}-${id}" data-in="simu" data-s="${side}" data-id="${id}" value="${SIM[side][id] || 0}" style="width:90px"></td></tr>`;
  const tech = (side, t) => ['w', 's', 'a'].map((k, i) => `<label class="dim">${['Armi', 'Scudi', 'Corazza'][i]}</label> <input type="number" min="0" max="30" id="simt-${side}-${k}" data-in="simt" data-s="${side}" data-k="${k}" value="${t[k]}" style="width:56px">`).join(' ');
  const col = (side, title) => `<div class="panel" style="flex:1;min-width:250px"><h2>${title}</h2><div class="row" style="flex-wrap:wrap">${tech(side, side === 'a' ? ta : SIM.td)}</div><div class="tw"><table>${simSide(side).map(id => row(side, id)).join('')}</table></div></div>`;
  const R = SIM.res, pc = v => Math.round(100 * v / R.runs) + '%';
  const ids = R ? [...new Set([...Object.keys(R.a0), ...Object.keys(R.d0)])] : [];
  const res = R ? `<div class="panel"><h2>RISULTATO · ${R.runs} SIMULAZIONI</h2><p>Vittoria attaccante <b class="good">${pc(R.a)}</b> · difensore <b class="bad">${pc(R.d)}</b> · pareggio <b>${pc(R.draw)}</b> · durata media ${R.rounds.toFixed(1)} round su 6</p><p class="dim">Perdite medie: attaccante ${fmt(R.aLostV)} risorse · difensore ${fmt(R.dLostV)} risorse. Ogni battaglia ha un po' di casualità, quindi i valori sono medie.</p><div class="tw"><table><tr><th>UNITÀ</th><th>ATTACCANTE (inizio → superstiti medi)</th><th>DIFENSORE</th></tr>${ids.map(id => `<tr><td>${ico(id, 2)} ${E.nameOf(id)}</td><td>${R.a0[id] || 0} → ${(R.aLeft[id] || 0).toFixed(1)}</td><td>${R.d0[id] || 0} → ${(R.dLeft[id] || 0).toFixed(1)}</td></tr>`).join('')}</table></div></div>` : '';
  return `<div class="panel"><h2>SIMULATORE DI BATTAGLIA</h2><p class="dim">Prova uno scontro senza rischi: nulla viene speso e lo stato di gioco non cambia. ${SIM.note ? `<br><b class="warn">${esc(SIM.note)}</b>` : ''}</p><div class="row" style="flex-wrap:wrap"><button class="btn sm" data-act="simrun">SIMULA</button><button class="btn sm ghost" data-act="simmine">Usa la flotta di ${esc(P().name)}</button><button class="btn sm ghost" data-act="simclear">Azzera</button><label class="dim"><input type="checkbox" id="sim-mul" data-in="simmul" ${SIM.mulOn ? 'checked' : ''}> bonus Ammiraglio di ${esc(P().name)}</label></div></div>
  <div class="row" style="align-items:flex-start;flex-wrap:wrap">${col('a', 'ATTACCANTE')}${col('d', 'DIFENSORE')}</div>${res}`;
}
function simFill(side, units) { SIM[side] = {}; for (const id in units) if (E.UNITS[id] && units[id] > 0) SIM[side][id] = Math.floor(units[id]); }
function routesTab() {
  const pls = st.planets, label = p => `${esc(p.name)} [${p.g}:${p.s}:${p.p}]${p.moon ? ' (luna)' : ''}`;
  if (!ui.rt) ui.rt = { from: ui.sel, to: 0, res: { m: 1, c: 1, d: 0 }, keep: 50, every: 6, min: 10000, ship: 'auto', chk: 1 };
  const R = ui.rt; if (!pls.some(p => p.id === R.from)) R.from = ui.sel; if (!pls.some(p => p.id === R.to) || R.to === R.from) R.to = (pls.find(p => p.id !== R.from) || {}).id || 0;
  const opt = (v) => pls.map(p => `<option value="${p.id}" ${p.id === v ? 'selected' : ''}>${label(p)}</option>`).join('');
  const routes = st.routes || [];
  const form = `<div class="panel"><h2>NUOVA ROTTA</h2><p class="dim">Ogni X ore le navi da carico partono da sole e portano l'eccedenza oltre la riserva al pianeta di destinazione. Il viaggio consuma deuterio dall'origine.</p>
  <div class="fgrid"><label for="rt-from">Da</label><select id="rt-from" data-in="rtfrom">${opt(R.from)}</select>
  <label for="rt-to">A</label><select id="rt-to" data-in="rtto">${opt(R.to)}</select>
  <label>Risorse</label><span class="row">${RES.map(k => `<label class="chk"><input type="checkbox" id="rt-r-${k}" data-in="rtres" data-k="${k}" ${R.res[k] ? 'checked' : ''}> <i class="dot ${k}"></i> ${E.RN[k]}</label>`).join(' ')}</span>
  <label for="rt-keep">Riserva (% magazzino)</label><input type="number" id="rt-keep" min="0" max="100" data-in="rtnum" data-k="keep" value="${R.keep}" style="width:90px">
  <label for="rt-every">Ogni (ore)</label><input type="number" id="rt-every" min="1" max="168" data-in="rtnum" data-k="every" value="${R.every}" style="width:90px">
  <label for="rt-min">Carico minimo</label><input type="number" id="rt-min" min="0" data-in="rtnum" data-k="min" value="${R.min}" style="width:120px">
  <label for="rt-chk">Magazzino del destinatario</label><label class="chk"><input type="checkbox" id="rt-chk" data-in="rtchk" ${R.chk ? 'checked' : ''}> Verifica lo spazio libero (non inviare più di quanto entra)</label>
  <label for="rt-ship">Navi</label><select id="rt-ship" data-in="rtship">${[['auto', 'Automatico (grandi poi piccole)'], ['n_cp', 'Solo Cargo grandi'], ['n_cl', 'Solo Cargo piccoli']].map(x => `<option value="${x[0]}" ${R.ship === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div>
  <p><button class="btn" data-act="rtadd" ${pls.length < 2 ? 'disabled' : ''}>Crea rotta</button> <span class="dim">${routes.length}/${E.ROUTE_MAX} rotte</span></p></div>`;
  const list = routes.length ? `<div class="panel"><h2>ROTTE ATTIVE</h2><div class="tw"><table><tr><th>STATO</th><th>ROTTA</th><th>RISORSE</th><th>RISERVA</th><th>VERIFICA DEST.</th><th>OGNI</th><th>PROSSIMA</th><th>VIAGGI</th><th>TRASPORTATO</th><th>ULTIMO ESITO</th><th></th></tr>${routes.map(r => {
    const a = E.planetById(st, r.from), b = E.planetById(st, r.to);
    return `<tr><td><b class="${r.on ? 'good' : 'dim'}">${r.on ? 'ATTIVA' : 'IN PAUSA'}</b></td><td>${a ? label(a) : '?'} → ${b ? label(b) : '?'}</td><td>${r.res.map(k => `<i class="dot ${k}" title="${E.RN[k]}"></i>`).join(' ')}</td><td>${r.keep}%</td><td><button class="btn sm ghost" data-act="rtchk" data-id="${r.id}" title="Attiva o disattiva il controllo dello spazio libero nel magazzino di destinazione">${r.chk === false ? 'No' : 'Sì'}</button></td><td>${r.every} h</td><td>${r.on ? dur(Math.max(0, r.next - st.t)) : '—'}</td><td>${r.trips}</td><td>${RES.map(k => fmt(r.moved[k])).join(' / ')}<br><span class="dim">carburante ${fmt(r.fuel)}</span></td><td class="${r.last ? (r.last.ok ? 'good' : 'warn') : 'dim'}">${r.last ? esc(r.last.text) : 'in attesa della prima partenza'}</td><td><button class="btn sm ghost" data-act="rttog" data-id="${r.id}">${r.on ? 'Pausa' : 'Attiva'}</button> <button class="btn sm ghost" data-act="rtnow" data-id="${r.id}">Parti ora</button> <button class="btn sm ghost" data-act="rtdel" data-id="${r.id}">Elimina</button></td></tr>`;
  }).join('')}</table></div><p class="dim">Il carico minimo evita viaggi quasi vuoti. Con la verifica attiva, se il magazzino di destinazione è pieno la rotta aspetta; senza verifica le navi partono comunque e l'eccedenza oltre la capacità si perde in produzione futura (il magazzino pieno non produce di più). Le navi tornano a casa da sole e ripartono al giro successivo.</p></div>` : `<div class="panel"><h2>ROTTE ATTIVE</h2><p class="dim">Nessuna rotta. Creane una qui sopra per spostare in automatico le risorse in eccesso, per esempio dalle colonie che producono molto alla capitale che costruisce.</p></div>`;
  return `<div class="cols">${form}</div>${list}`;
}
function colTab() {
  let rows = colRows();
  const nIdle = rows.filter(x => x.idle).length, nDng = rows.filter(x => x.rk[2] < 2).length;
  if (ui.colFlt === 'danger') rows = rows.filter(x => x.rk[2] < 2); else if (ui.colFlt === 'idle') rows = rows.filter(x => x.idle); else if (ui.colFlt === 'full') rows = rows.filter(x => x.fill > 0.9);
  const keys = { name: (a, b) => a.p.id - b.p.id, risk: (a, b) => a.rk[2] - b.rk[2], m: (a, b) => b.r.ph.m - a.r.ph.m, force: (a, b) => b.mine - a.mine, fill: (a, b) => b.fill - a.fill };
  rows.sort(keys[ui.colSort] || keys.name);
  const sel = Object.keys(ui.cs).filter(k => ui.cs[k]).length, chip = (k, t, n) => `<button class="btn sm ${ui.colFlt === k ? 'on' : 'ghost'}" data-act="colflt" data-k="${k}">${t}${n != null ? ` (${n})` : ''}</button>`;
  const srt = (k, t) => `<button class="btn sm ${ui.colSort === k ? 'on' : 'ghost'}" data-act="colsort" data-k="${k}">${t}</button>`;
  const row = x => { const p = x.p, b = p.bq[0], u = p.sq[0], c = p.cmd;
    return `<div class="crow ${x.rk[2] < 2 ? 'dng' : ''}">
    <label class="c-chk"><input type="checkbox" data-act="colchk" data-id="${p.id}" ${ui.cs[p.id] ? 'checked' : ''} aria-label="Seleziona ${esc(p.name)}"></label>
    <div class="c-name">${plimg(p.kind, p.v || 0, 26)}<div><b>${esc(p.name)}</b><div class="dim">${p.g}:${p.s}:${p.p}${c ? ` · <span class="good">${E.CMD[c.t].n} ${c.lv}</span>` : ''}${E.systemInfo(st, p.g, p.s).active ? ' · <span class="good">★ sistema</span>' : ''}</div></div></div>
    <div class="c-res" data-l="Risorse">${RES.map(k => { const f = p.res[k] / E.capOf(p, k); return `<div class="mini"><i class="dot ${k}"></i><div class="bar ${f >= 1 ? 'full' : f > .9 ? 'hi' : ''}"><i style="width:${Math.min(100, f * 100)}%"></i></div><span>${fmt(p.res[k])} <span class="dim">${x.r.ph[k] >= 0 ? '+' : ''}${fmt(x.r.ph[k])}/h</span></span></div>`; }).join('')}</div>
    <div class="c-bld" data-l="Costruzione">${b ? `${E.nameOf(b.id)} <span class="dim">→ ${(p.b[b.id] || 0) + 1}</span><br>${cd(b.end)}${p.bq.length > 1 ? ` <span class="dim">+${p.bq.length - 1}</span>` : ''}` : '<b class="warn">Inattiva</b>'}</div>
    <div class="c-yard" data-l="Cantiere">${u ? `${u.n - u.done}× ${E.nameOf(u.id)}<br>${u.us != null ? cd(u.us + u.ut * (u.n - u.done)) : '<span class="dim">in attesa</span>'}${p.sq.length > 1 ? ` <span class="dim">+${p.sq.length - 1}</span>` : ''}` : '<span class="dim">—</span>'}</div>
    <div class="c-force" data-l="Forze">${fmt(E.valueOf(p.fleet))} <span class="dim">navi</span><br>${fmt(E.valueOf(p.def))} <span class="dim">difese</span></div>
    <div class="c-thr" data-l="Minaccia"><b class="${x.rk[1]}">${x.rk[0]}</b>${x.inc.length ? `<br><span class="bad">Raid in arrivo: ${cd(x.inc[0].tArr)}</span>` : x.th.length ? `<br><span class="dim">${x.th.length} avamposti nel raggio</span>` : ''}</div>
    <div class="c-go"><button class="btn sm ghost" data-act="sel" data-id="${p.id}" data-go="over">Apri</button></div></div>`; };
  return `<div class="panel"><h2>COLONIE (${E.colonyCount(st)})</h2>
  <div class="row" style="margin-bottom:6px;flex-wrap:wrap"><span class="dim">Mostra</span>${chip('all', 'Tutte', null)}${chip('danger', 'In pericolo', nDng)}${chip('idle', 'Inattive', nIdle)}${chip('full', 'Magazzini pieni', null)}</div>
  <div class="row" style="margin-bottom:6px;flex-wrap:wrap"><span class="dim">Ordina</span>${srt('name', 'Ordine')}${srt('risk', 'Rischio')}${srt('m', 'Produzione')}${srt('force', 'Forze')}${srt('fill', 'Magazzini')}</div>
  <div class="crow head"><span></span><span>Pianeta</span><span>Risorse</span><span>Costruzione</span><span>Cantiere</span><span>Forze</span><span>Minaccia</span><span></span></div>
  ${rows.length ? rows.map(row).join('') : '<p class="dim">Nessuna colonia corrisponde al filtro.</p>'}</div>
  <div class="panel"><h2>AZIONI DI MASSA · ${sel ? `${sel} selezionate` : 'tutte le colonie'}</h2>
  <div class="row" style="margin-bottom:8px;flex-wrap:wrap"><button class="btn sm ghost" data-act="colall">Seleziona tutte</button><button class="btn sm ghost" data-act="coldng">Solo in pericolo</button><button class="btn sm ghost" data-act="colnone">Deseleziona</button></div>
  <div class="row" style="margin-bottom:6px;flex-wrap:wrap"><span class="dim">Edificio</span><select id="mass-sel" data-in="masssel">${Object.keys(E.BLD).filter(id => !E.MOON_ONLY[id]).map(id => `<option value="${id}" ${ui.massSel === id ? 'selected' : ''}>${E.BLD[id].n}</option>`).join('')}</select><button class="btn sm" data-act="massgo">+1 livello</button><span class="dim">oppure fino a</span><input type="number" id="mass-lvl" min="1" max="60" data-in="masslvl" value="${ui.massLvl}" style="width:64px" aria-label="Livello"><button class="btn sm" data-act="massto">Porta a livello</button></div>
  <div class="row" style="flex-wrap:wrap"><span class="dim">Unità</span><select id="mass-u" data-in="massusel">${[...E.YARD_IDS.filter(id => id !== 'n_dst'), ...E.DEF_IDS].map(id => `<option value="${id}" ${ui.massU === id ? 'selected' : ''}>${E.nameOf(id)}</option>`).join('')}</select><input type="number" id="mass-q" min="1" max="5000" data-in="massq" value="${ui.massQ}" style="width:80px" aria-label="Quantità"><button class="btn sm" data-act="massunit">Costruisci</button></div></div>`;
}
function empTab() {
  const t = E.empireTotals(st), ef = E.empireFactor(st);
  return `<div class="cols"><div class="panel"><h2>STATO DELL'IMPERO</h2><div class="stats" style="grid-template-columns:repeat(2,1fr)"><span>Colonie <b>${E.colonyCount(st)}</b></span><span>Lune <b>${st.planets.filter(p => p.moon).length}</b></span><span>Punti <b>${fmt(E.score(st))}</b></span><span>Efficienza <b class="${ef < 1 ? 'warn' : 'good'}">${Math.round(ef * 100)}%</b></span><span>Astrofisica <b>${st.tech.tas || 0}</b></span><span title="Malus grezzo: 3 punti per ogni colonia oltre la quarta. L'Astrofisica sottrae 4 punti per livello (il malus non scende sotto zero)">Malus <b>${E.empireMalus(st).raw}%</b> − ${E.empireMalus(st).cut}% = <b class="${E.empireMalus(st).net > 0 ? 'warn' : 'good'}">${E.empireMalus(st).net}%</b></span><span>Avamposti eradicati <b class="good">${st.stats.kills}</b></span><span>Raid respinti <b class="good">${st.stats.raidsRepelled}</b></span><span>Raid subiti <b class="bad">${st.stats.raidsLost}</b></span><span>Pirati noti <b>${Object.keys(st.outposts).length}</b></span><span>Livello pirati max <b>${E.pirateCap(st)}</b></span></div>
  <p class="dim">Ogni colonia oltre la quarta riduce la produzione e la ricerca di tutto l'impero. Non c'è un limite, ma il malus è di 3 punti percentuali per ogni colonia oltre la quarta, e ogni livello di Astrofisica ne sottrae 4 (fino a zero). Più cresci, più i pirati si rafforzano.</p></div>
  <div class="panel"><h2>TOTALI</h2><div class="prod">${RES.map(k => `<span><i class="dot ${k}"></i> ${E.RN[k]}</span><b style="font-weight:700">${fmt(t.res[k])}</b><span>${t.rate[k] >= 0 ? '+' : ''}${fmt(t.rate[k])}/h</span>`).join('')}</div><p>Navi: ${shipList(t.fleet)}</p><p>Difese: ${shipList(t.def)}</p>
  </div></div>` + statsPanel();
}

/* ---------- render ---------- */
const TAB_FN = { sim: simTab, ctr: ctrTab, rel: relTab, rte: routesTab, col: colTab, mkt: mktTab, camp: campTab, ach: achTab, thr: thrTab, over: overTab, build: buildTab, res: resTab, yard: () => unitTab(E.YARD_IDS, 'CANTIERE SPAZIALE'), def: () => unitTab(E.DEF_IDS, 'DIFESE PLANETARIE'), fleet: fleetTab, map: mapTab, rep: repTab, emp: empTab };
function renderMain() {
  const a = document.activeElement, id = a && a.id, ss = a && a.selectionStart;
  if (ui.tab === 'rep') ui.seen = st.reports.length ? st.reports[0].id : ui.seen;
  $('#main').innerHTML = TAB_FN[ui.tab]();
  if (ui.tab === 'fleet') updFleetSummary();
  if (id) { const n = document.getElementById(id); if (n) { n.focus(); try { if (ss != null) n.setSelectionRange(ss, ss); } catch (e) { } } }
}
function maybeMain() { const a = document.activeElement, inField = a && a.closest && a.closest('#main') && a.matches('input,select,textarea'); if (pressing || inField || !$('#modal').hidden) { pending = true; return; } pending = false; renderMain(); }
function renderAll() { pending = false; renderHud(); renderCtl(); renderAlerts(); renderSide(); renderTabs(); renderMain(); renderLog(); lastVer = st.ver; }
function tickDyn() {
  const pl = P();
  for (const el of $$('[data-need]')) { const [k, v] = el.dataset.need.split(':'); el.classList.toggle('lack', pl.res[k] < +v); }
  for (const el of $$('[data-cb]')) { const c = el.dataset.cb.split(',').map(Number); el.disabled = !(pl.res.m >= c[0] && pl.res.c >= c[1] && pl.res.d >= c[2]); }
  for (const el of $$('[data-uc]')) { const c = el.dataset.uc.split(',').map(Number), n = Math.max(1, ui.qty[el.dataset.id] || 1); el.disabled = !(pl.res.m >= c[0] * n && pl.res.c >= c[1] * n && pl.res.d >= c[2] * n); }
  for (const el of $$('[data-cd]')) el.textContent = dur(+el.dataset.cd - st.t);
  for (const el of $$('[data-pb]')) { const [a, b] = el.dataset.pb.split(',').map(Number); el.style.width = Math.max(0, Math.min(100, (st.t - a) / (b - a) * 100)) + '%'; }
}

/* ---------- modali ---------- */
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
const HELP = `<h2>COME SI GIOCA</h2>
<p><b class="good">Economia.</b> Miniere di metallo e cristallo, sintetizzatore di deuterio (carburante) e centrali per l'energia. Senza energia le miniere rallentano. I magazzini alzano il limite di scorta.</p>
<p><b class="good">Ricerca e cantiere.</b> Il laboratorio sblocca le tecnologie, valide per tutto l'impero. Il cantiere costruisce navi e difese e richiede la Fabbrica di robot.</p>
<p><b class="good">Colonie senza limiti.</b> Costruisci Colonizzatrici e invia una missione di colonizzazione su un pianeta libero. Dalla quinta colonia in poi la produzione e la ricerca di tutto l'impero calano un po' per ogni colonia. L'Astrofisica attenua il malus.</p>
<p><b class="bad">Pirati.</b> Sui pianeti non colonizzati ci sono avamposti pirata (rossi sulla mappa). Periodicamente lanciano raid contro le tue colonie nel loro raggio, con avviso in alto. Difenditi con difese e flotta. Per eliminarli spia l'avamposto, simula lo scontro e attaccalo: l'avamposto sparisce, ricevi bottino e taglia, e il pianeta torna libero. Col tempo ne compaiono altri, più forti quanto più cresci.</p>
<p><b class="good">Lune.</b> Con la Tecnologia iperspaziale puoi costruire una luna accanto a un pianeta (5M metallo, 1,5M cristallo, 100K deuterio). Sulla luna: Base lunare (campi), Falange sensoriale (spia gli avamposti vicini), Portale iperspaziale (salto istantaneo tra lune). Le lune non producono e non subiscono raid.</p>
<p><b class="good">Detriti e riciclaggio.</b> Le battaglie lasciano un campo di detriti: invia Riciclatrici (missione Riciclaggio) per raccoglierlo. I Satelliti solari producono energia ma restano vulnerabili. La Fabbrica di naniti dimezza i tempi di costruzione per livello.</p>
<p><b class="good">Eventi e mercato.</b> Ogni 20-50 ore di gioco può capitare un evento (tempesta solare, boom minerario, asteroide, relitto, scoperta, mercante, segnale pirata). Nel Mercato scambi risorse con una commissione del 20% (5% con il mercante di passaggio).</p>
<p><b class="good">Comandanti.</b> Un comandante per colonia (Ingegnere, Ammiraglio, Intendente, Scienziato, Capocantiere), fino a livello 3. Gli slot si sbloccano con gli achievement.</p>
<p><b class="good">Campagna.</b> Elimina tutti gli avamposti di una galassia per liberarla; liberale tutte per vincere e ottenere il punteggio finale.</p>
<p><b class="good">Difesa di sistema.</b> Ricerca costosa (1,5M metallo, 3M cristallo, 1,5M deuterio, livello unico). Quando in un sistema ogni pianeta è tuo, navi e difese che difendono lì hanno +100% ad attacco, scudi e struttura. Una posizione libera o un avamposto pirata annulla il bonus.</p>
<p><b class="good">Pirati diversi.</b> Razziatori (equilibrati), Predoni di deuterio (più deboli ma raid frequenti che rubano soprattutto carburante) e Fortezze (molto forti, bottino doppio e taglia tripla).</p>
<p><b class="good">Rotte commerciali.</b> Nella scheda Rotte scegli origine, destinazione, risorse, riserva da lasciare nel magazzino e ogni quante ore partire: le navi da carico portano da sole l'eccedenza (fino a riempire il destinatario) e tornano a casa. Ogni viaggio consuma deuterio dall'origine.</p>
<p><b class="good">Spedizioni.</b> Nella scheda Flotte scegli la missione Spedizione e un punto di spazio libero: la flotta esplora e torna con un esito casuale (giacimenti, navi abbandonate, dati scientifici, mercanti, mappe di avamposti, ma anche tempeste, imboscate pirata e, raramente, un buco nero). Porta navi da carico per i ritrovamenti e navi da guerra come scorta. Esplorare lo stesso sistema più volte in 48 ore rende meno. L'Astrofisica aumenta le spedizioni contemporanee e i ritrovamenti.</p>
<p><b class="good">Achievement.</b> ${E.ACH.length} traguardi in quattro categorie (bronzo, argento, oro, platino). Ogni achievement dà un premio in risorse da riscuotere sulla colonia selezionata. La barra mostra il grado: ${E.ACH_RANKS.map(r => `${r[1]} a ${r[2]}`).join(', ')} sbloccati.</p>
<p><b class="good">Scorciatoie.</b> 1-9 e 0 cambiano scheda, [ e ] cambiano colonia, P pausa, ? aiuto. La scheda Minacce mostra il rischio di ogni colonia. In Impero puoi accodare edifici e unità su tutte le colonie.</p>
<p><b class="good">Tempo.</b> Il gioco scorre anche a pagina chiusa, ma a velocità ridotta (x10, massimo 7 giorni). Salva da solo ogni pochi secondi.</p>
<div class="row" style="margin-top:12px"><button class="btn" data-act="close">CHIUDI</button></div>`;
function slotInfo(i) {
  try { const raw = localStorage.getItem(SAVE + '-s' + i); if (!raw) return null; const d = JSON.parse(raw); return { day: Math.floor(d.st.t / 86400) + 1, col: d.st.planets.filter(p => !p.moon).length, when: new Date(d.real).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) }; } catch (e) { return null; }
}
function menuModal() {
  const slots = [1, 2, 3].map(i => { const x = slotInfo(i); return `<div class="q"><div class="t"><b>Slot ${i}</b> ${x ? `<span class="dim">· giorno ${x.day} · ${x.col} colonie · ${x.when}</span>` : '<span class="dim">· vuoto</span>'}</div><button class="btn sm" data-act="slotsave" data-i="${i}">Salva qui</button><button class="btn sm ghost" data-act="slotload" data-i="${i}" ${x ? '' : 'disabled'}>Carica</button><button class="btn sm red" data-act="slotdel" data-i="${i}" ${x ? '' : 'disabled'}>×</button></div>`; }).join('');
  modal(`<h2>MENU</h2><div class="row"><button class="btn" data-act="savenow">SALVA ORA</button><button class="btn ghost" data-act="export">ESPORTA</button><button class="btn ghost" data-act="import">IMPORTA</button><button class="btn red" data-act="newask">NUOVA PARTITA</button><button class="btn ghost" data-act="close">CHIUDI</button></div><h3 style="margin:12px 0 4px;color:var(--yel)">Slot di salvataggio</h3><p class="dim" style="margin:0 0 4px">Il salvataggio automatico resta separato: gli slot servono per tornare indietro.</p>${slots}<div id="mbody"></div>`);
}

/* ---------- eventi ---------- */
function setTab(t) { ui.tab = t; renderTabs(); renderMain(); tickDyn(); }
function act(a, d, el) {
  const pl = P(); let r; if (a !== 'dis') ui.dis = null;
  switch (a) {
    case 'tab': return setTab(d.id);
    case 'sel': ui.sel = +d.id; { const p = P(); ui.mapG = p.g; ui.mapS = p.s; } F.ships = {}; if (d.go) ui.tab = d.go; return renderAll();
    case 'build': r = E.enqueueBuild(st, pl.id, d.id); if (!r.ok) toast(r.err, 1); return renderAll();
    case 'cbuild': E.cancelBuild(st, pl.id); return renderAll();
    case 'dis': { const key = pl.id + ':' + d.id; if (ui.dis !== key) { ui.dis = key; return renderMain(); } ui.dis = null; r = E.dismantle(st, pl.id, d.id); toast(r.ok ? `${E.BLD[d.id].n} smantellato al livello ${r.lvl}` : r.err, !r.ok); return renderAll(); }
    case 'mass': toast(`${E.BLD[d.id].n}: accodato su ${E.massBuild(st, d.id)} colonie`); return renderAll();
    case 'massto': { const n = E.massBuildTo(st, ui.massSel, ui.massLvl, colIds()); toast(n ? `${E.nameOf(ui.massSel)}: ${n} costruzioni accodate` : 'Niente da accodare (livello già raggiunto o risorse mancanti)', !n); return renderAll(); }
    case 'massunit': { const n = E.massUnit(st, ui.massU, ui.massQ, colIds()); toast(n ? `${ui.massQ} × ${E.nameOf(ui.massU)} accodati su ${n} colonie` : 'Nessuna colonia può costruirle ora', !n); return renderAll(); }
    case 'massgo': toast(`${E.BLD[ui.massSel].n}: accodato su ${E.massBuild(st, ui.massSel, colIds())} colonie`); return renderAll();
    case 'research': r = E.enqueueResearch(st, pl.id, d.id); if (!r.ok) toast(r.err, 1); return renderAll();
    case 'crs': E.cancelResearch(st); return renderAll();
    case 'unit': if (Date.now() - (ui.maxAt || 0) < 600) return; r = E.enqueueUnit(st, pl.id, d.id, ui.qty[d.id] || 1); if (!r.ok) toast(r.err, 1); return renderAll();
    case 'max': { ui.qty[d.id] = Math.max(1, E.maxAffordable(st, pl, d.id)); ui.maxAt = Date.now(); const inp = $('#q-' + d.id); if (inp) inp.value = ui.qty[d.id]; return tickDyn(); }
    case 'cunit': E.cancelUnit(st, pl.id, +d.i); return renderAll();
    case 'fmax': F.ships[d.id] = pl.fleet[d.id] || 0; { const i = $('#fs-' + d.id); if (i) i.value = F.ships[d.id]; } return updFleetSummary();
    case 'fpre': if (d.type === 'expedition') F.type = 'expedition'; prefill(d.type === 'none' ? 'x' : d.type); return renderMain();
    case 'fcargomax': { const k = d.k, fi = E.flightInfo(st, selFleet(), pl, { g: F.g, s: F.s, p: F.p }, F.spd), other = RES.reduce((s, x) => s + (x === k ? 0 : F.cargo[x]), 0), room = Math.max(0, fi.cap - other); F.cargo[k] = Math.max(0, Math.min(Math.floor(pl.res[k] - (k === 'd' ? fi.fuel + (k === 'd' ? 0 : 0) : 0)), room)); return renderMain(); }
    case 'send': r = E.sendFleet(st, pl.id, selFleet(), { g: F.g, s: F.s, p: F.p, m: F.m }, F.type, F.spd, F.cargo); if (!r.ok) return toast(r.err, 1); toast('Flotta lanciata!'); F.ships = {}; F.cargo = { m: 0, c: 0, d: 0 }; return renderAll();
    case 'recall': E.recall(st, +d.id); return renderAll();
    case 'moon': r = E.buildMoon(st, pl.id); if (!r.ok) toast(r.err, 1); return renderAll();
    case 'phalanx': r = E.phalanxScan(st, pl.id, d.key); if (!r.ok) return toast(r.err, 1); toast('Scansione completata: vedi Rapporti'); return renderAll();
    case 'jump': r = E.jumpFleet(st, pl.id, +F.jt, selFleet()); if (!r.ok) return toast(r.err, 1); toast('Salto completato'); F.ships = {}; return renderAll();
    case 'goto': ui.mapG = +d.g; ui.mapS = +d.s; ui.mapP = +d.p; F.m = d.m === '1'; F.g = +d.g; F.s = +d.s; F.p = +d.p; F.type = d.type; prefill(d.type); ui.tab = 'fleet'; return renderAll();
    case 'mgal': ui.mapG = +d.g; ui.mapP = 0; return renderMain();
    case 'msys': ui.mapS = +d.s; ui.mapP = 0; return renderMain();
    case 'mpos': ui.mapP = ui.mapP === +d.p ? 0 : +d.p; return renderMain();
    case 'achone': { const r = E.achClaim(st, pl.id, d.id); if (!r.ok) toast(r.err, 1); else toast('Premio riscosso su ' + pl.name); return renderAll(); }
    case 'achall': { const r = E.achClaim(st, pl.id); if (!r.ok) toast(r.err, 1); else toast(`${r.n} premi riscossi su ${pl.name}`); return renderAll(); }
    case 'cmdhire': r = E.cmdHire(st, pl.id, d.t, +d.tr || 0); if (!r.ok) toast(r.err, 1); else toast(E.CMD[d.t].n + ' assunto'); return renderAll();
    case 'cmdup': r = E.cmdPromote(st, pl.id); if (!r.ok) toast(r.err, 1); else toast('Comandante promosso'); return renderAll();
    case 'cmddis': E.cmdDismiss(st, pl.id); toast('Comandante congedato'); return renderAll();
    case 'evch': r = E.evChoose(st, +d.u, d.o); if (!r.ok) toast(r.err, 1); else toast(r.msg); return renderAll();
    case 'colchk': ui.cs[+d.id] = !ui.cs[+d.id]; return renderMain();
    case 'colall': for (const p of st.planets) if (!p.moon) ui.cs[p.id] = true; return renderMain();
    case 'colnone': ui.cs = {}; return renderMain();
    case 'coldng': ui.cs = {}; for (const x of colRows()) if (x.rk[2] < 2) ui.cs[x.p.id] = true; return renderMain();
    case 'colsort': ui.colSort = d.k; return renderMain();
    case 'simrun': { const mul = SIM.mulOn ? E.admMul(pl) : 1, ta = SIM.ta || E.playerTech(st); SIM.res = E.simulate({ units: SIM.a, tech: ta, mul }, { units: SIM.d, tech: SIM.td }, 100, (Date.now() & 0xffff) + 1); return renderMain(); }
    case 'simmine': simFill('a', pl.fleet); return renderMain();
    case 'simclear': SIM.a = {}; SIM.d = {}; SIM.res = null; SIM.note = ''; SIM.td = { w: 0, s: 0, a: 0 }; SIM.ta = null; return renderMain();
    case 'simspy': { const r = st.reports.find(x => x.id === +d.id); if (!r || !r.intel) return; const it = r.intel; simFill('a', pl.fleet); const D = Object.assign({}, it.fleet || {}); for (const k in (it.def || {})) D[k] = (D[k] || 0) + it.def[k]; simFill('d', D);
      SIM.td = Object.assign({}, it.tech || E.pirateBase(it.level).tech); SIM.ta = null; SIM.res = null;
      SIM.note = `Difensore precaricato dallo spionaggio ${it.key} (avamposto livello ${it.level})` + (!it.fleet ? ': flotta non rilevata' : !it.def ? ': difese non rilevate' : '') + (!it.tech ? '; tecnologie stimate dal livello' : '') + '.'; return setTab('sim'); }
    case 'ctacc': r = E.ctAccept(st, +d.id); toast(r.ok ? 'Contratto accettato: lo trovi in cima, tra gli attivi' : r.err, !r.ok); renderAll(); window.scrollTo(0, 0); { const m = $('#main'); if (m) m.scrollTop = 0; } return;
    case 'ctab': E.ctAbandon(st, +d.id); toast('Contratto abbandonato'); return renderAll();
    case 'ctdel': r = E.ctDeliver(st, +d.id, pl.id); toast(r.ok ? `Consegnati ${r.n}` : r.err, !r.ok); return renderAll();
    case 'releq': r = E.relEquip(st, +d.id); if (!r.ok) toast(r.err, true); return renderAll();
    case 'relun': E.relUnequip(st, +d.id); return renderAll();
    case 'rtadd': { const R = ui.rt; r = E.routeAdd(st, { from: R.from, to: R.to, res: RES.filter(k => R.res[k]), keep: R.keep, every: R.every, min: R.min, ship: R.ship, chk: !!R.chk }); if (!r.ok) toast(r.err, true); else toast('Rotta creata: la prima partenza è tra un minuto'); return renderMain(); }
    case 'rttog': { const x = (st.routes || []).find(q => q.id === +d.id); if (x) E.routeSet(st, x.id, { on: !x.on }); return renderMain(); }
    case 'rtnow': { const x = (st.routes || []).find(q => q.id === +d.id); if (x) { r = E.routeRun(st, x); toast(r.ok ? 'Navi in partenza' : r.err, !r.ok); st.ver++; } return renderAll(); }
    case 'rtchk': { const x = (st.routes || []).find(q => q.id === +d.id); if (x) E.routeSet(st, x.id, { chk: x.chk === false }); return renderMain(); }
    case 'rtdel': E.routeDel(st, +d.id); return renderMain();
    case 'colflt': ui.colFlt = d.k; return renderMain();
    case 'trpct': ui.tr.amt = Math.max(1, Math.floor(pl.res[ui.tr.give] * (+d.p) / 100)); return renderMain();
    case 'trade': r = E.trade(st, pl.id, ui.tr.give, ui.tr.get, ui.tr.amt); if (!r.ok) toast(r.err, 1); else toast(`Scambio concluso: +${fmt(r.got)} ${E.RN[ui.tr.get].toLowerCase()}`); return renderAll();
    case 'achf': ui.achF = d.f; return renderMain();
    case 'repf': ui.repF = d.f; return renderMain();
    case 'repall': { const ids = st.reports.filter(r => ui.repF === 'all' || r.kind === ui.repF).map(r => r.id), anyClosed = ids.some(i => !ui.open[i]); for (const i of ids) ui.open[i] = anyClosed; return renderMain(); }
    case 'repclear': st.reports = []; ui.open = {}; st.ver++; return renderAll();
    case 'theme': setTheme(ui.theme === 'light' ? 'dark' : 'light'); return renderCtl();
    case 'slotsave': try { localStorage.setItem(SAVE + '-s' + d.i, snapshot()); toast('Salvato nello slot ' + d.i); } catch (e) { toast('Impossibile salvare: spazio esaurito', 1); } return menuModal();
    case 'slotload': try { const dd = parseSave(localStorage.getItem(SAVE + '-s' + d.i)); apply(dd); if (dd.old) toast('Salvataggio di una versione precedente: aggiornato alle nuove regole'); E.advance(st, st.t + 0.001); closeModal(); renderAll(); save(); toast('Slot ' + d.i + ' caricato'); } catch (e) { toast('Slot non valido', 1); } return;
    case 'slotdel': try { localStorage.removeItem(SAVE + '-s' + d.i); } catch (e) { } return menuModal();
    case 'rep': ui.open[d.id] = !ui.open[d.id]; return renderMain();
    case 'speed': ui.speed = +d.v; ui.paused = false; return renderCtl();
    case 'pause': ui.paused = !ui.paused; last = Date.now(); return renderCtl();
    case 'help': return modal(HELP);
    case 'menu': return menuModal();
    case 'close': return closeModal();
    case 'savenow': save(); return toast('Partita salvata');
    case 'export': $('#mbody').innerHTML = `<p>Copia questo testo per conservare la partita.</p><textarea id="xbox" readonly></textarea><div class="row"><button class="btn sm" data-act="copy">COPIA</button></div>`; $('#xbox').value = snapshot(); return;
    case 'copy': { const t = $('#xbox'); t.select(); try { navigator.clipboard.writeText(t.value).then(() => toast('Copiato'), () => toast('Seleziona e copia a mano', 1)); } catch (e) { toast('Seleziona e copia a mano', 1); } return; }
    case 'import': $('#mbody').innerHTML = `<p>Incolla un salvataggio esportato.</p><textarea id="ibox"></textarea><div class="row"><button class="btn sm" data-act="doimport">CARICA</button></div>`; return;
    case 'doimport': try { const dd = parseSave($('#ibox').value); apply(dd); if (dd.old) toast('Salvataggio di una versione precedente: aggiornato alle nuove regole'); E.advance(st, st.t + 1); closeModal(); renderAll(); save(); toast('Salvataggio caricato'); } catch (e) { toast('Salvataggio non valido', 1); } return;
    case 'newask': $('#mbody').innerHTML = `<p class="bad">Cancellare la partita attuale e ricominciare?</p><div class="row"><button class="btn red" data-act="newgo">SÌ, RICOMINCIA</button><button class="btn ghost" data-act="close">NO</button></div>`; return;
    case 'newgo': fresh(); closeModal(); renderAll(); save(); return intro();
  }
}
document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (!t || t.disabled) return; act(t.dataset.act, t.dataset, t); });
document.addEventListener('input', e => {
  const t = e.target, k = t.dataset && t.dataset.in; if (!k) return; const pl = P();
  if (k === 'qty') { ui.qty[t.dataset.id] = Math.max(1, Math.min(5000, Math.floor(+t.value) || 1)); tickDyn(); }
  else if (k === 'fship') { F.ships[t.dataset.id] = Math.max(0, Math.min(pl.fleet[t.dataset.id] || 0, Math.floor(+t.value) || 0)); updFleetSummary(); }
  else if (k === 'ft') { F[t.dataset.k] = Math.floor(+t.value) || 1; updFleetSummary(); }
  else if (k === 'simu') { const n = Math.max(0, Math.min(99999, Math.floor(+t.value) || 0)); if (n) SIM[t.dataset.s][t.dataset.id] = n; else delete SIM[t.dataset.s][t.dataset.id]; }
  else if (k === 'simt') { const v = Math.max(0, Math.min(30, Math.floor(+t.value) || 0)); if (t.dataset.s === 'a') SIM.ta = Object.assign({}, SIM.ta || E.playerTech(st), { [t.dataset.k]: v }); else SIM.td[t.dataset.k] = v; }
  else if (k === 'fcargo') { F.cargo[t.dataset.k] = Math.max(0, Math.floor(+t.value) || 0); updFleetSummary(); }
  else if (k === 'rename') { pl.name = t.value.slice(0, 22) || pl.name; renderSide(); }
  else if (k === 'rtnum') { ui.rt[t.dataset.k] = Math.max(0, Math.floor(+t.value) || 0); }
  else if (k === 'tramt') { ui.tr.amt = Math.max(1, Math.floor(+t.value) || 1); const q = $('#trq'); if (q) q.textContent = fmt(E.tradeQuote(st, ui.tr.give, ui.tr.get, ui.tr.amt)); }
});
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset && t.dataset.in; if (!k) return;
  if (k === 'simmul') SIM.mulOn = t.checked;
  else if (k === 'ftype') { F.type = t.value; updFleetSummary(); }
  else if (k === 'fm') { F.m = t.value === '1'; updFleetSummary(); }
  else if (k === 'fjt') F.jt = +t.value;
  else if (k === 'fspd') { F.spd = +t.value; updFleetSummary(); }
  else if (k === 'fpick') { if (!t.value) return; const parts = t.value.split(':'), [g, s, p] = parts.slice(0, 3).map(Number), x = parts[3]; F.g = g; F.s = s; F.p = p; F.m = x === 'm'; const ts = E.tileState(st, g, s, p); F.type = x === 'd' ? 'recycle' : ts === 'pirate' ? (F.type === 'spy' ? 'spy' : 'attack') : ts === 'free' ? 'colonize' : 'transport'; prefill(F.type); renderMain(); }
  else if (k === 'rtfrom') { ui.rt.from = +t.value; renderMain(); }
  else if (k === 'rtto') ui.rt.to = +t.value;
  else if (k === 'rtship') ui.rt.ship = t.value;
  else if (k === 'rtchk') ui.rt.chk = t.checked ? 1 : 0;
  else if (k === 'rtres') ui.rt.res[t.dataset.k] = t.checked ? 1 : 0;
  else if (k === 'masssel') ui.massSel = t.value;
  else if (k === 'masslvl') ui.massLvl = Math.max(1, Math.min(60, Math.floor(+t.value) || 1));
  else if (k === 'massq') ui.massQ = Math.max(1, Math.min(5000, Math.floor(+t.value) || 1));
  else if (k === 'massusel') ui.massU = t.value;
  else if (k === 'trgive' || k === 'trget') { ui.tr[k === 'trgive' ? 'give' : 'get'] = t.value; if (ui.tr.give === ui.tr.get) { const o = ['m', 'c', 'd'].find(x => x !== t.value); ui.tr[k === 'trgive' ? 'get' : 'give'] = o; } renderMain(); }
  else if (k === 'rename') renderAll();
  if (t.tagName === 'SELECT') t.blur();
  if (k === 'ft') { const ts = E.tileState(st, F.g, F.s, F.p); const want = F.type === 'expedition' ? 'expedition' : F.type === 'recycle' && st.debris[E.key(F.g, F.s, F.p)] ? 'recycle' : ts === 'pirate' ? (F.type === 'spy' ? 'spy' : 'attack') : ts === 'free' ? 'colonize' : ts === 'own' ? (F.type === 'deploy' ? 'deploy' : 'transport') : F.type; if (want !== F.type) { F.type = want; renderMain(); } }
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeModal();
  const t = e.target; if (e.ctrlKey || e.metaKey || e.altKey || !$('#modal').hidden || (t && t.matches && t.matches('input,select,textarea'))) return;
  if (/^[0-9]$/.test(e.key)) { const i = e.key === '0' ? 9 : +e.key - 1; if (TABS[i]) { e.preventDefault(); setTab(TABS[i][0]); } }
  else if (e.key === '[' || e.key === ']') { const l = st.planets.filter(p => !p.moon || true), i = l.findIndex(p => p.id === ui.sel), n = l[(i + (e.key === ']' ? 1 : l.length - 1)) % l.length]; act('sel', { id: n.id }); }
  else if (e.key === 'p' || e.key === 'P') act('pause', {});
  else if (e.key === '?') act('help', {});
});

/* ---------- avvio e ciclo ---------- */
function intro() {
  modal(`<h2>BENVENUTO, COMANDANTE</h2><p>Hai un pianeta, poche risorse e dei pirati nei dintorni. Costruisci un impero di colonie illimitate e ripulisci la frontiera.</p><p>1. Costruisci energia e miniere.<br>2. Ricerca e cantiere per navi e difese.<br>3. Spia gli avamposti pirata nella Mappa e eradicali.<br>4. Colonizza i pianeti liberati.</p><p class="dim">Il primo raid pirata arriva dopo almeno 60 ore di gioco: con la velocità predefinita x100 sono circa 40 minuti reali. Prepara le difese prima.</p><div class="row"><button class="btn" data-act="close">INIZIA</button><button class="btn ghost" data-act="help">REGOLE</button></div>`);
}
function boot() {
  setTheme('dark');
  $('#spcss').textContent = S.css(S.names());
  let d = null; try { const raw = localStorage.getItem(SAVE); if (raw) d = parseSave(raw); } catch (e) { d = null; }
  if (d) {
    apply(d); if (d.old) setTimeout(() => toast('Salvataggio di una versione precedente: aggiornato alle nuove regole'), 600); const t0 = st.t, rep0 = st.reports.length, away = (Date.now() - d.real) / 1000;
    if (!ui.paused && away > 5) E.advance(st, st.t + Math.min(away * Math.min(ui.speed, 10), 7 * 86400)); else E.advance(st, st.t + 0.001);
    renderAll();
    if (away > 60 && !ui.paused) { const ev = st.log.filter(l => l.t > t0).slice(0, 8); modal(`<h2>BENTORNATO</h2><p>Sei stato via ${dur(away)}. Nel frattempo sono passate ${dur(st.t - t0)} di gioco.</p>${ev.length ? ev.map(l => `<p class="${l.cls}">› ${esc(l.txt)}</p>`).join('') : '<p class="dim">Nessun evento.</p>'}<div class="row"><button class="btn" data-act="close">CONTINUA</button></div>`); }
  } else { fresh(); renderAll(); intro(); }
  last = Date.now();
}
let achAt = 0;
function frame() {
  const now = Date.now(), dr = Math.min((now - last) / 1000, 3600); last = now;
  if (!ui.paused && dr > 0) E.advance(st, st.t + (dr > 5 ? dr * Math.min(ui.speed, 10) : dr * ui.speed));
  renderHud();
  if (st.ver !== lastVer) { renderAlerts(); renderSide(); renderTabs(); renderLog(); maybeMain(); lastVer = st.ver; }
  if (ui.tab === 'emp' && now - liveAt >= 1000) { liveAt = now; maybeMain(); }
  tickDyn();
  if (now - achAt > 1000) { achAt = now; checkAch(); checkNews(); }
  if (now - saveAt > 8000) { saveAt = now; save(); }
}
document.addEventListener('pointerdown', () => { pressing = true; });
const release = () => setTimeout(() => { pressing = false; if (pending) maybeMain(); }, 0);
document.addEventListener('pointerup', release); document.addEventListener('pointercancel', release); document.addEventListener('focusout', release);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);

/* ---------- sfondo: stelle fisse e discrete ---------- */
function stars() {
  const cv = $('#stars'), x = cv.getContext('2d');
  const draw = () => {
    const W = Math.ceil(innerWidth / 3), Hh = Math.ceil(innerHeight / 3); cv.width = W; cv.height = Hh;
    const gr = x.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#0b1226'); gr.addColorStop(1, '#070a14'); x.fillStyle = gr; x.fillRect(0, 0, W, Hh);
    let s = 12345; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 70; i++) { x.fillStyle = r() < .2 ? '#7f95d6' : '#3b4a78'; x.fillRect((r() * W) | 0, (r() * Hh) | 0, 1, 1); }
  };
  draw(); addEventListener('resize', draw);
}

boot(); stars();
setInterval(frame, 250);
window.__game = { st: () => st, E, ui, F, act, renderAll };
})();
