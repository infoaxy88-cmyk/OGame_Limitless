(function () {
'use strict';
const E = Engine, S = Sprites, RES = E.RES, SAVE = 'frontiera-stellare-v1';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND = { terra: 'Terrestre', ocean: 'Oceanico', desert: 'Desertico', lava: 'Vulcanico', ice: 'Ghiacciato', gas: 'Gassoso' };
const TYPES = { attack: 'Attacco', spy: 'Spionaggio', colonize: 'Colonizzazione', transport: 'Trasporto', deploy: 'Schieramento' };
const TABS = [['over', 'Panoramica'], ['build', 'Edifici'], ['res', 'Ricerca'], ['yard', 'Cantiere'], ['def', 'Difese'], ['fleet', 'Flotte'], ['map', 'Mappa'], ['rep', 'Rapporti'], ['emp', 'Impero']];
const WAR = ['n_fl', 'n_fp', 'n_cr', 'n_bs'];

let st, last = Date.now(), lastVer = -1, saveAt = 0, pending = false, pressing = false;
const ui = { tab: 'over', sel: 1, speed: 100, paused: false, mapG: 1, mapS: 25, open: {}, qty: {}, seen: 0, massSel: 'bm', welcomed: false };
const F = { ships: {}, g: 1, s: 27, p: 5, type: 'attack', spd: 100, cargo: { m: 0, c: 0, d: 0 } };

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
function toast(msg, bad) { const d = document.createElement('div'); d.textContent = msg; if (bad) d.className = 'bad'; $('#toast').append(d); setTimeout(() => d.remove(), 3200); }
function shipList(o) { const a = Object.keys(o).filter(k => o[k] > 0); return a.length ? a.map(k => `${ico(k, 2)} ${fmt(o[k])}`).join(' &nbsp;') : '<span class="dim">nessuna</span>'; }
const dist2 = (a, b) => E.dist(a, b);

/* ---------- salvataggio ---------- */
function snapshot() { return JSON.stringify({ v: 1, real: Date.now(), speed: ui.speed, paused: ui.paused, sel: ui.sel, seen: ui.seen, st }, (k, v) => k[0] === '_' ? undefined : v); }
function save() { try { localStorage.setItem(SAVE, snapshot()); } catch (e) { } }
function parseSave(raw) { const d = JSON.parse(raw); if (!d || !d.st || !Array.isArray(d.st.planets) || !d.st.outposts) throw new Error('Salvataggio non valido'); return d; }
function apply(d) { st = d.st; ui.speed = d.speed || 100; ui.paused = !!d.paused; ui.sel = d.sel || 1; ui.seen = d.seen || 0; if (!E.planetById(st, ui.sel)) ui.sel = st.planets[0].id; const p = P(); ui.mapG = p.g; ui.mapS = p.s; }
function fresh() { st = E.newGame(); E.advance(st, 1); ui.sel = 1; ui.seen = 0; ui.mapG = 1; ui.mapS = 25; ui.tab = 'over'; F.ships = {}; }

/* ---------- consigli ---------- */
function hint() {
  const h = st.planets[0], b = h.b, T = st.tech;
  if (!(b.bs >= 1)) return 'Costruisci una Centrale solare: le miniere hanno bisogno di energia.';
  if (!(b.bm >= 3)) return 'Potenzia la Miniera di metallo, è la base di tutto.';
  if (!(b.bc >= 2)) return 'Costruisci la Miniera di cristallo.';
  if (!(b.bd >= 1)) return 'Costruisci un Sintetizzatore di deuterio: serve come carburante.';
  if (!(b.bl >= 1)) return 'Costruisci un Laboratorio di ricerca.';
  if (!(Object.keys(h.def).length)) return 'I pirati arriveranno presto: serve il Cantiere (Fabbrica di robot 2) per costruire Lanciamissili.';
  if (st.stats.kills === 0 && !(T.tco >= 1)) return 'Ricerca il Propulsore a combustione per costruire i primi caccia.';
  if (st.stats.kills === 0 && !Object.keys(st.intel).length) return 'Costruisci una Sonda spia (richiede Spionaggio 2) e spia un avamposto vicino, lo trovi nella Mappa.';
  if (st.stats.kills === 0) return 'Hai spiato un avamposto: confronta le sue forze con le tue, poi attacca per eradicarlo.';
  if (st.planets.length < 2) return 'Avamposto eradicato! Ora costruisci una Colonizzatrice (Propulsore a impulso 3) e fonda la prima colonia sul pianeta liberato.';
  return 'Non c\'è limite alle colonie, ma ogni colonia oltre la quarta riduce la produzione di tutto l\'impero. Ricerca Astrofisica per ridurre il malus.';
}

/* ---------- HUD, avvisi, laterale ---------- */
function renderHud() {
  const pl = P(), r = pl._r || E.rates(st, pl);
  const one = (k, nm) => { const cap = E.capOf(pl, k), v = pl.res[k], f = v / cap; return `<div class="res"><div class="l"><i class="dot ${k}"></i>${nm}</div><div class="v ${f >= 1 ? 'bad' : ''}">${fmt(v)}</div><div class="bar ${f >= 1 ? 'full' : f > .9 ? 'hi' : ''}"><i style="width:${Math.min(100, f * 100)}%"></i></div><div class="r">${r.ph[k] >= 0 ? '+' : ''}${fmt(r.ph[k])}/h · max ${fmt(cap)}</div></div>`; };
  const ef = Math.round(r.f * 100), lowE = r.f < 1;
  $('#hud').innerHTML = one('m', 'METALLO') + one('c', 'CRISTALLO') + one('d', 'DEUTERIO') +
    `<div class="res"><div class="l"><i class="dot e"></i>ENERGIA</div><div class="v ${lowE ? 'bad' : ''}">${fmt(r.genE)}/${fmt(r.useE)}</div><div class="bar ${lowE ? 'full' : ''}"><i style="width:${Math.min(100, ef)}%"></i></div><div class="r">${lowE ? 'Produzione al ' + ef + '%' : 'Produzione piena'}</div></div>` +
    `<div class="res"><div class="l">TEMPO</div><div class="v" style="font-size:9px;line-height:1.6">${clock(st.t)}</div><div class="r">Punti ${fmt(E.score(st))} · Colonie ${st.planets.length}</div></div>`;
}
function renderCtl() {
  const sp = [1, 10, 100, 1000].map(x => `<button class="btn sm ${!ui.paused && ui.speed === x ? 'on' : ''}" data-act="speed" data-v="${x}">x${x}</button>`).join('');
  $('#ctl').innerHTML = `<div class="grp"><button class="btn sm ${ui.paused ? 'on' : 'ghost'}" data-act="pause">${ui.paused ? 'PAUSA' : 'II'}</button>${sp}</div><div class="grp"><button class="btn sm ghost" data-act="help">AIUTO</button><button class="btn sm ghost" data-act="menu">MENU</button></div>`;
}
function renderAlerts() {
  const inc = st.missions.filter(m => m.side === 'e' && m.phase === 'out').sort((a, b) => a.tArr - b.tArr);
  $('#alerts').innerHTML = inc.slice(0, 3).map(m => { const pl = E.planetById(st, m.target); const n = Object.values(m.fleet).reduce((a, b) => a + b, 0); return `<div class="alert nx">${ico('alert', 3)}<span><b>INCURSIONE PIRATA</b> livello ${m.level} · ${n} navi → <u>${esc(pl ? pl.name : '?')}</u> · arrivo tra ${cd(m.tArr)}</span></div>`; }).join('') + (inc.length > 3 ? `<div class="alert nx"><span><b>+${inc.length - 3} ALTRE INCURSIONI IN ARRIVO</b> (vedi Flotte)</span></div>` : '');
}
function renderSide() {
  const inc = {}; for (const m of st.missions) if (m.side === 'e' && m.phase === 'out') inc[m.target] = 1;
  $('#side').innerHTML = `<h2>COLONIE (${st.planets.length})</h2>` + st.planets.map(p => {
    const th = E.threats(st, p).length;
    return `<button class="pl ${p.id === ui.sel ? 'sel' : ''}" data-act="sel" data-id="${p.id}">${plimg(p.kind, p.v, 36)}<span class="t"><span class="n">${esc(p.name)}</span><span class="c">${p.g}:${p.s}:${p.p}</span></span><span class="bd">${inc[p.id] ? '<span class="tag r">RAID</span>' : ''}${p.bq.length ? '<span class="tag">B</span>' : ''}${p.sq.length ? '<span class="tag y">C</span>' : ''}${th ? `<span class="tag" title="Avamposti pirata nel raggio">${th}☠</span>` : ''}</span></button>`;
  }).join('') + `<p class="dim" style="margin:6px 2px;font-size:18px">B edificio · C cantiere · ☠ pirati in zona</p>`;
}
function renderTabs() {
  const unseen = st.reports.filter(r => r.id > ui.seen).length;
  $('#tabs').innerHTML = TABS.map(([id, nm]) => `<button class="btn sm ${ui.tab === id ? 'on' : ''}" data-act="tab" data-id="${id}">${nm}${id === 'rep' && unseen ? `<span class="badge">${unseen}</span>` : ''}</button>`).join('');
}
function renderLog() {
  $('#logbox').innerHTML = '<h2>REGISTRO</h2>' + st.log.slice(0, 7).map(l => `<div class="${l.cls}">${clock(l.t).replace('GIORNO ', 'G')} › ${esc(l.txt)}</div>`).join('');
}

/* ---------- schede ---------- */
function threatRow(o, pl) {
  const it = st.intel[o.key];
  const info = it ? `Spiato ${dur(st.t - it.t)} fa: ${it.fleet ? 'flotta ' + shipList(it.fleet) : 'flotta ?'} · ${it.def ? 'difese ' + shipList(it.def) : 'difese ?'}` : 'Non ancora spiato';
  return `<div class="slot"><span class="ic">${ico('p_base', 3)}</span><span class="tx"><b class="px" style="font-size:9px">LIV ${o.level}</b> [${o.key}] · raggio ${E.reachOf(o)} sistemi · dist. ${fmt(dist2(pl, o))}<br><span class="dim">${info}</span></span><span class="ac"><button class="btn sm" data-act="goto" data-g="${o.g}" data-s="${o.s}" data-p="${o.p}" data-type="spy">SPIA</button><button class="btn sm red" data-act="goto" data-g="${o.g}" data-s="${o.s}" data-p="${o.p}" data-type="attack">ATTACCA</button></span></div>`;
}
function queuesHTML(pl) {
  let h = '';
  if (pl.bq.length) h += pl.bq.map((b, i) => `<div class="q">${ico(b.id, 2)}<div class="t">${E.BLD[b.id].n} → liv ${b.lvl}${i === 0 ? ' · ' + cd(b.end) + pb(b.start, b.end) : ' <span class="dim">in attesa</span>'}</div></div>`).join('');
  if (st.rq.length) h += st.rq.map((q, i) => `<div class="q">${ico(q.id, 2)}<div class="t">${E.TECH[q.id].n} → liv ${q.lvl}${i === 0 ? ' · ' + cd(q.end) + pb(q.start, q.end) : ' <span class="dim">in attesa</span>'}</div></div>`).join('');
  if (pl.sq.length) h += pl.sq.map((s, i) => `<div class="q">${ico(s.id, 2)}<div class="t">${E.UNITS[s.id].n} ${s.done}/${s.n}${i === 0 ? pb(s.us, s.us + s.ut) : ' <span class="dim">in attesa</span>'}</div></div>`).join('');
  return h || '<p class="dim">Nessuna costruzione in corso.</p>';
}
function overTab() {
  const pl = P(), r = pl._r || E.rates(st, pl), used = Object.values(pl.b).reduce((a, b) => a + b, 0), ef = E.empireFactor(st);
  const th = E.threats(st, pl).sort((a, b) => dist2(pl, a) - dist2(pl, b));
  const row = (k, nm) => { const cap = E.capOf(pl, k), f = pl.res[k] / cap; return `<span><i class="dot ${k}"></i> ${nm}</span><div class="bar ${f >= 1 ? 'full' : f > .9 ? 'hi' : ''}"><i style="width:${Math.min(100, f * 100)}%"></i></div><span>${r.ph[k] >= 0 ? '+' : ''}${fmt(r.ph[k])}/h</span>`; };
  return `<div class="hint nx">${ico('star', 2)}<span><b>MISSIONE</b>${esc(hint())}</span></div>
  <div class="cols"><div class="panel nx"><div class="planet-head">${plimg(pl.kind, pl.v, 128)}<div><input class="name" type="text" id="pname" data-in="rename" value="${esc(pl.name)}" maxlength="22" aria-label="Nome del pianeta"><p class="dim" style="margin:8px 0 2px">[${pl.g}:${pl.s}:${pl.p}] · ${KIND[pl.kind]} · ${pl.temp}°C</p><p style="margin:2px 0">Campi ${used}/${pl.fields}</p></div></div>
  <h2>PRODUZIONE</h2><div class="prod">${row('m', 'Metallo')}${row('c', 'Cristallo')}${row('d', 'Deuterio')}</div>
  <p style="margin:10px 0 0">${r.f < 1 ? `<span class="bad">Energia insufficiente: miniere al ${Math.round(r.f * 100)}%. Costruisci centrali.</span>` : '<span class="good">Energia sufficiente.</span>'}${ef < 1 ? `<br><span class="warn">Gestione impero: produzione e ricerca al ${Math.round(ef * 100)}%.</span>` : ''}</p></div>
  <div class="panel nx"><h2>PIRATI NEL RAGGIO (${th.length})</h2>${th.length ? th.map(o => threatRow(o, pl)).join('') : '<p class="dim">Nessun avamposto pirata minaccia questo pianeta.</p>'}</div></div>
  <div class="cols"><div class="panel nx"><h2>IN COSTRUZIONE</h2>${queuesHTML(pl)}</div><div class="panel nx"><h2>FLOTTA E DIFESE QUI</h2><p>${shipList(pl.fleet)}</p><p>${shipList(pl.def)}</p></div></div>`;
}
function buildCard(pl, id) {
  const d = E.BLD[id], i = E.buildInfo(st, pl, id), reqs = E.reqList(st, pl, d.req).filter(r => !r.ok), cur = pl.b[id] || 0, dyn = i.ok || i.why === 'Risorse insufficienti';
  return `<article class="card nx"><div class="ch">${ico(id, 4)}<div><h3>${d.n}</h3><div class="lv">LIV ${cur}${i.lvl > cur ? ` <em>(+${i.lvl - cur} in coda)</em>` : ''}</div></div></div><p class="dsc">${d.d}</p>
  ${reqs.length ? `<p class="req">Richiede: ${reqs.map(r => `${E.nameOf(r.id)} ${r.need} (hai ${r.have})`).join(', ')}</p>` : ''}
  <div class="costs">${chips(i.cost)}</div>${!dyn ? `<div class="why">${i.why}</div>` : ''}
  <div class="row"><span class="tm">${dur(i.time)}</span><button class="btn" data-act="build" data-id="${id}" ${dyn ? `data-cb="${i.cost.join(',')}"` : ''} ${i.ok ? '' : 'disabled'}>Costruisci</button><button class="btn sm ghost" data-act="mass" data-id="${id}" title="Accoda su tutte le colonie">Tutte</button></div></article>`;
}
function buildTab() {
  const pl = P();
  return `<div class="panel nx" style="margin-bottom:14px"><h2>CODA EDIFICI · ${esc(pl.name)}</h2>${pl.bq.length ? pl.bq.map((b, i) => `<div class="q">${ico(b.id, 2)}<div class="t">${E.BLD[b.id].n} → liv ${b.lvl}${i === 0 ? ' · ' + cd(b.end) + pb(b.start, b.end) : ' <span class="dim">in attesa</span>'}</div>${i === pl.bq.length - 1 ? '<button class="btn sm red" data-act="cbuild">Annulla</button>' : ''}</div>`).join('') : '<p class="dim">Coda vuota.</p>'}</div><div class="cards">${Object.keys(E.BLD).map(id => buildCard(pl, id)).join('')}</div>`;
}
function techCard(pl, id) {
  const d = E.TECH[id], i = E.researchInfo(st, id, pl), reqs = E.reqList(st, null, d.req).filter(r => !r.ok), cur = st.tech[id] || 0, dyn = i.ok || i.why === 'Risorse insufficienti';
  return `<article class="card nx"><div class="ch">${ico(id, 4)}<div><h3>${d.n}</h3><div class="lv">LIV ${cur}${i.lvl > cur ? ` <em>(+${i.lvl - cur} in coda)</em>` : ''}</div></div></div><p class="dsc">${d.d}</p>
  ${reqs.length ? `<p class="req">Richiede: ${reqs.map(r => `${E.nameOf(r.id)} ${r.need} (hai ${r.have})`).join(', ')}</p>` : ''}
  <div class="costs">${chips(i.cost)}</div>${!dyn ? `<div class="why">${i.why}</div>` : ''}
  <div class="row"><span class="tm">${dur(i.time)}</span><button class="btn" data-act="research" data-id="${id}" ${dyn ? `data-cb="${i.cost.join(',')}"` : ''} ${i.ok ? '' : 'disabled'}>Ricerca</button></div></article>`;
}
function resTab() {
  const pl = P();
  return `<div class="panel nx" style="margin-bottom:14px"><h2>CODA RICERCHE</h2><p class="dim" style="margin:0 0 8px">Le ricerche valgono per tutto l'impero. Il costo viene pagato dal pianeta selezionato (${esc(pl.name)}). Il laboratorio più alto accelera.</p>${st.rq.length ? st.rq.map((q, i) => `<div class="q">${ico(q.id, 2)}<div class="t">${E.TECH[q.id].n} → liv ${q.lvl}${i === 0 ? ' · ' + cd(q.end) + pb(q.start, q.end) : ' <span class="dim">in attesa</span>'}</div>${i === st.rq.length - 1 ? '<button class="btn sm red" data-act="crs">Annulla</button>' : ''}</div>`).join('') : '<p class="dim">Nessuna ricerca in corso.</p>'}</div><div class="cards">${Object.keys(E.TECH).map(id => techCard(pl, id)).join('')}</div>`;
}
function unitCard(pl, id) {
  const u = E.UNITS[id], n = Math.max(1, ui.qty[id] || 1), i = E.unitInfo(st, pl, id, n), reqs = E.reqList(st, pl, u.req).filter(r => !r.ok), own = u.kind === 'def' ? (pl.def[id] || 0) : (pl.fleet[id] || 0);
  const static_ = !i.ok && i.why !== 'Risorse insufficienti', ship = u.kind === 'ship';
  return `<article class="card nx"><div class="ch">${ico(id, 4)}<div><h3>${u.n}</h3><div class="lv">POSSEDUTE ${fmt(own)}</div></div></div><p class="dsc">${u.d}</p>
  <div class="stats"><span>ATT <b>${fmt(u.atk)}</b></span><span>SCUDO <b>${fmt(u.sh)}</b></span><span>STRUTT <b>${fmt(u.hull)}</b></span>${ship ? `<span>VEL <b>${fmt(E.shipSpeed(st, id))}</b></span><span>CARICO <b>${fmt(u.cg)}</b></span><span>FUEL <b>${fmt(u.fu)}</b></span>` : ''}</div>
  ${reqs.length ? `<p class="req">Richiede: ${reqs.map(r => `${E.nameOf(r.id)} ${r.need} (hai ${r.have})`).join(', ')}</p>` : ''}
  <div class="costs">${chips(i.unit)}</div>${static_ ? `<div class="why">${i.why}</div>` : ''}
  <div class="row"><span class="tm">${dur(i.time)} cad.</span><input type="number" min="1" max="5000" id="q-${id}" data-in="qty" data-id="${id}" value="${n}" aria-label="Quantità"><button class="btn sm ghost" data-act="max" data-id="${id}">MAX</button><button class="btn" data-act="unit" data-id="${id}" ${static_ ? 'disabled' : `data-uc="${i.unit.join(',')}"`}>Costruisci</button></div></article>`;
}
function unitTab(ids, title) {
  const pl = P();
  return `<div class="panel nx" style="margin-bottom:14px"><h2>${title} · ${esc(pl.name)}</h2>${(pl.b.by || 0) < 1 ? '<p class="warn">Serve un Cantiere spaziale (richiede Fabbrica di robot 2).</p>' : ''}${pl.sq.length ? pl.sq.map((s, i) => `<div class="q">${ico(s.id, 2)}<div class="t">${E.UNITS[s.id].n} ${s.done}/${s.n}${i === 0 ? pb(s.us, s.us + s.ut) : ' <span class="dim">in attesa</span>'}</div><button class="btn sm red" data-act="cunit" data-i="${i}">Annulla</button></div>`).join('') : '<p class="dim">Coda vuota.</p>'}</div><div class="cards">${ids.map(id => unitCard(pl, id)).join('')}</div>`;
}

/* ---------- flotte ---------- */
function selFleet() { const pl = P(), o = {}; for (const id in F.ships) { const n = Math.min(Math.floor(F.ships[id] || 0), pl.fleet[id] || 0); if (n > 0) o[id] = n; } return o; }
function prefill(type) {
  const pl = P(), av = id => pl.fleet[id] || 0; F.ships = {}; F.cargo = { m: 0, c: 0, d: 0 };
  if (type === 'spy') F.ships.n_sp = Math.min(av('n_sp'), 3);
  else if (type === 'attack') for (const id of WAR) F.ships[id] = av(id);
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
  const pl = P(), fl = selFleet(), to = { g: F.g, s: F.s, p: F.p }, ts = E.tileState(st, to.g, to.s, to.p), fi = E.flightInfo(st, fl, pl, to, F.spd);
  let tdesc = '<span class="dim">Coordinate non valide</span>';
  if (ts === 'own') { const t = E.planetAt(st, to.g, to.s, to.p); tdesc = `<span class="good">Tuo pianeta: ${esc(t.name)}</span>`; }
  else if (ts === 'pirate') { const o = st.outposts[E.key(to.g, to.s, to.p)]; tdesc = `<span class="bad">Avamposto pirata livello ${o.level}</span>`; }
  else if (ts === 'free') { const w = E.worldAt(st, to.g, to.s, to.p); tdesc = `<span class="cyan" style="color:var(--cyan)">Pianeta libero: ${KIND[w.kind]}, ${w.temp}°C, ${w.fields} campi</span>`; }
  else if (ts === 'void') tdesc = '<span class="dim">Spazio vuoto</span>';
  const cap = fi.cap, load = F.cargo.m + F.cargo.c + F.cargo.d, fuelBad = fi.fuel > pl.res.d;
  let sim = '';
  if (F.type === 'attack' && ts === 'pirate' && fi.count) { const r = simulate(fl, st.outposts[E.key(to.g, to.s, to.p)]); sim = r ? `<div>Simulazione (spionaggio di ${dur(r.age)} fa): vittoria <b class="${r.wins >= r.N * .8 ? 'good' : r.wins > 0 ? 'warn' : 'bad'}">${r.wins}/${r.N}</b> · perdite medie ${fmt(r.loss)} risorse</div>` : '<div class="warn">Nessun dato completo: spia prima l\'avamposto per simulare lo scontro.</div>'; }
  el.innerHTML = `<div>Destinazione: ${tdesc}</div>${fi.count ? `<div>Distanza ${fmt(fi.dist)} · durata ${dur(fi.dur)} (solo andata) · slot ${E.usedSlots(st)}/${E.maxSlots(st)}</div><div>Carburante <b class="${fuelBad ? 'bad' : ''}">${fmt(fi.fuel)}</b> deuterio (hai ${fmt(pl.res.d)}) · carico ${fmt(load)}/${fmt(cap)}</div>${sim}` : '<div class="dim">Seleziona almeno una nave.</div>'}`;
}
function missionsHTML() {
  const mine = st.missions.filter(m => m.side === 'p');
  if (!mine.length) return '<p class="dim">Nessuna flotta in volo.</p>';
  return mine.map(m => { const from = E.planetById(st, m.from); const out = m.phase === 'out'; return `<div class="q"><div class="t"><b class="px" style="font-size:8px;color:${m.type === 'attack' ? 'var(--red)' : 'var(--cyan)'}">${TYPES[m.type].toUpperCase()}</b> ${esc(from ? from.name : '?')} ${out ? '→' : '←'} [${m.to.g}:${m.to.s}:${m.to.p}]<br>${shipList(m.fleet)}<br><span class="dim">${out ? 'Arrivo' : 'Rientro'} tra ${cd(out ? m.tArr : m.tRet)}</span>${m.bounty ? ' <span class="good">· con bottino</span>' : ''}</div>${out ? `<button class="btn sm red" data-act="recall" data-id="${m.id}">Richiama</button>` : ''}</div>`; }).join('');
}
function fleetTab() {
  const pl = P(), ids = E.SHIP_IDS.filter(id => (pl.fleet[id] || 0) > 0);
  const near = Object.values(st.outposts).filter(o => o.g === pl.g).sort((a, b) => dist2(pl, a) - dist2(pl, b)).slice(0, 12);
  const opt = (g, s, p, nm) => `<option value="${g}:${s}:${p}">${nm}</option>`;
  const pick = `<option value="">Scegli una destinazione…</option><optgroup label="Pirati vicini">${near.map(o => opt(o.g, o.s, o.p, `Pirati liv ${o.level} [${o.key}]`)).join('')}</optgroup><optgroup label="Tue colonie">${st.planets.filter(p => p.id !== pl.id).map(p => opt(p.g, p.s, p.p, `${esc(p.name)} [${p.g}:${p.s}:${p.p}]`)).join('')}</optgroup>`;
  const hostile = st.missions.filter(m => m.side === 'e' && m.phase === 'out');
  return `<div class="cols"><div class="panel nx"><h2>NUOVA MISSIONE · da ${esc(pl.name)}</h2>
  ${ids.length ? `<div class="tw"><table><tr><th></th><th>NAVE</th><th>DISP.</th><th>INVIA</th><th></th></tr>${ids.map(id => `<tr><td>${ico(id, 2)}</td><td>${E.UNITS[id].n}</td><td>${fmt(pl.fleet[id])}</td><td><input type="number" min="0" max="${pl.fleet[id]}" id="fs-${id}" data-in="fship" data-id="${id}" value="${F.ships[id] || 0}" aria-label="${E.UNITS[id].n}"></td><td><button class="btn sm ghost" data-act="fmax" data-id="${id}">MAX</button></td></tr>`).join('')}</table></div>
  <div class="row" style="margin:8px 0"><button class="btn sm ghost" data-act="fpre" data-type="attack">Navi da guerra</button><button class="btn sm ghost" data-act="fpre" data-type="transport">Cargo</button><button class="btn sm ghost" data-act="fpre" data-type="none">Nessuna</button></div>` : '<p class="dim">Nessuna nave su questo pianeta. Costruiscile nel Cantiere.</p>'}
  <div class="fgrid"><label for="f-pick">Scorciatoia</label><select id="f-pick" data-in="fpick">${pick}</select>
  <label>Coordinate</label><span class="row"><input type="number" id="f-g" min="1" max="${E.NG}" data-in="ft" data-k="g" value="${F.g}" style="width:70px" aria-label="Galassia"><input type="number" id="f-s" min="1" max="${E.NS}" data-in="ft" data-k="s" value="${F.s}" style="width:80px" aria-label="Sistema"><input type="number" id="f-p" min="1" max="${E.NP}" data-in="ft" data-k="p" value="${F.p}" style="width:80px" aria-label="Posizione"></span>
  <label for="f-type">Missione</label><select id="f-type" data-in="ftype">${Object.keys(TYPES).map(k => `<option value="${k}" ${F.type === k ? 'selected' : ''}>${TYPES[k]}</option>`).join('')}</select>
  <label for="f-spd">Velocità</label><select id="f-spd" data-in="fspd">${[100, 90, 80, 70, 60, 50, 40, 30, 20, 10].map(v => `<option value="${v}" ${F.spd === v ? 'selected' : ''}>${v}%</option>`).join('')}</select>
  <label>Carico</label><span class="row">${RES.map(k => `<span><i class="dot ${k}"></i> <input type="number" min="0" id="fc-${k}" data-in="fcargo" data-k="${k}" value="${F.cargo[k]}" aria-label="${E.RN[k]}"></span>`).join('')}<button class="btn sm ghost" data-act="fcargomax">MAX</button></span></div>
  <div class="sum" id="f-sum"></div><button class="btn red" data-act="send">LANCIA FLOTTA</button></div>
  <div class="panel nx"><h2>FLOTTE IN VOLO (${E.usedSlots(st)}/${E.maxSlots(st)} SLOT)</h2>${hostile.map(m => { const t = E.planetById(st, m.target); return `<div class="alert nx" style="animation:none;margin-bottom:6px">${ico('p_ship', 2)}<span><b>PIRATI</b> liv ${m.level} → ${esc(t ? t.name : '?')} tra ${cd(m.tArr)}</span></div>`; }).join('')}${missionsHTML()}</div></div>`;
}

/* ---------- mappa ---------- */
function mapTab() {
  const g = ui.mapG, s = ui.mapS, pl = P(), own = new Set(), pir = {};
  for (const p of st.planets) if (p.g === g) own.add(p.s);
  for (const k in st.outposts) { const o = st.outposts[k]; if (o.g === g) pir[o.s] = (pir[o.s] || 0) + 1; }
  let strip = ''; for (let i = 1; i <= E.NS; i++) { const c = own.has(i) && pir[i] ? 'op' : own.has(i) ? 'o' : pir[i] ? 'p' : ''; strip += `<button class="cell ${c} ${i === s ? 'cur' : ''}" data-act="msys" data-s="${i}" title="Sistema ${i}${pir[i] ? ' · pirati ' + pir[i] : ''}" aria-label="Sistema ${i}"></button>`; }
  let slots = '';
  for (let p = 1; p <= E.NP; p++) {
    const ts = E.tileState(st, g, s, p), d = fmt(dist2(pl, { g, s, p })); let ic = '', tx = '', ac = '';
    if (ts === 'own') { const t = E.planetAt(st, g, s, p); ic = plimg(t.kind, t.v, 40); tx = `<b class="good">${esc(t.name)}</b> <span class="dim">· tua colonia</span>`; ac = `<button class="btn sm ghost" data-act="sel" data-id="${t.id}">APRI</button><button class="btn sm" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="transport">TRASPORTA</button>`; }
    else if (ts === 'pirate') { const o = st.outposts[E.key(g, s, p)], it = st.intel[o.key]; ic = ico('p_base', 3); tx = `<b class="bad">Avamposto pirata liv ${o.level}</b> <span class="dim">· dist. ${d}</span><br><span class="dim">${it ? `Spiato ${dur(st.t - it.t)} fa · flotta ${it.fleet ? shipList(it.fleet) : '?'} · difese ${it.def ? shipList(it.def) : '?'}` : 'Mai spiato'}</span>`; ac = `<button class="btn sm" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="spy">SPIA</button><button class="btn sm red" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="attack">ATTACCA</button>`; }
    else if (ts === 'free') { const w = E.worldAt(st, g, s, p); ic = plimg(w.kind, w.v, 40); tx = `Pianeta libero <span class="dim">· ${KIND[w.kind]} · ${w.temp}°C · ${w.fields} campi · dist. ${d}</span>${st.cleared[E.key(g, s, p)] ? ' <span class="good">· liberato</span>' : ''}`; ac = `<button class="btn sm grn" data-act="goto" data-g="${g}" data-s="${s}" data-p="${p}" data-type="colonize">COLONIZZA</button>`; }
    else { tx = '<span class="dim">Spazio vuoto</span>'; }
    slots += `<div class="slot"><span class="no">${p}</span><span class="ic">${ic}</span><span class="tx">${tx}</span><span class="ac">${ac}</span></div>`;
  }
  return `<div class="panel nx"><h2>MAPPA STELLARE</h2><div class="row">${[1, 2, 3].map(i => `<button class="btn sm ${i === g ? 'on' : 'ghost'}" data-act="mgal" data-g="${i}">Galassia ${i}</button>`).join('')}<span class="dim" style="margin-left:auto"><i class="dot" style="background:var(--grn)"></i> tue &nbsp;<i class="dot" style="background:var(--red)"></i> pirati &nbsp;<i class="dot" style="background:var(--yel)"></i> entrambi</span></div>
  <div class="map-strip">${strip}</div><div class="row" style="margin-bottom:6px"><button class="btn sm ghost" data-act="msys" data-s="${Math.max(1, s - 1)}">◀</button><h2 style="margin:0">SISTEMA ${g}:${s}</h2><button class="btn sm ghost" data-act="msys" data-s="${Math.min(E.NS, s + 1)}">▶</button></div>${slots}</div>`;
}

/* ---------- rapporti ---------- */
function battleTable(d) {
  const ids = [...new Set([...Object.keys(d.a0), ...Object.keys(d.d0)])]; if (!ids.length) return '';
  return `<div class="tw"><table><tr><th>UNITÀ</th><th>${d.who[0]}</th><th>${d.who[1]}</th></tr>${ids.map(id => `<tr><td>${ico(id, 2)} ${E.nameOf(id)}</td><td>${d.a0[id] || 0} → ${d.aL[id] || 0}</td><td>${d.d0[id] || 0} → ${d.dL[id] || 0}</td></tr>`).join('')}</table></div>`;
}
function repTab() {
  if (!st.reports.length) return '<div class="panel nx"><h2>RAPPORTI</h2><p class="dim">Nessun rapporto: spionaggi, battaglie e raid compariranno qui.</p></div>';
  return st.reports.map(r => { const o = ui.open[r.id]; return `<div class="rep ${r.ok === 'good' ? 'good' : r.ok === 'bad' ? 'bad' : ''}"><button data-act="rep" data-id="${r.id}">${ico(r.kind === 'spy' ? 'tsp' : r.kind === 'raid' ? 'p_ship' : 'twe', 2)}<span style="flex:1"><b class="px" style="font-size:9px">${esc(r.title)}</b> <span class="dim">· ${clock(r.t)}</span></span><span class="px" style="font-size:9px">${o ? '–' : '+'}</span></button>${o ? `<div class="bd">${r.lines.map(l => `<p>${esc(l)}</p>`).join('')}${r.det ? battleTable(r.det) : ''}${r.intel ? `<p>${r.intel.fleet ? 'Flotta: ' + shipList(r.intel.fleet) : ''}</p><p>${r.intel.def ? 'Difese: ' + shipList(r.intel.def) : ''}</p>` : ''}</div>` : ''}</div>`; }).join('');
}

/* ---------- impero ---------- */
function empTab() {
  const t = E.empireTotals(st), ef = E.empireFactor(st);
  return `<div class="cols"><div class="panel nx"><h2>STATO DELL'IMPERO</h2><div class="stats" style="grid-template-columns:repeat(2,1fr)"><span>Colonie <b>${st.planets.length}</b></span><span>Punti <b>${fmt(E.score(st))}</b></span><span>Efficienza <b class="${ef < 1 ? 'warn' : 'good'}">${Math.round(ef * 100)}%</b></span><span>Astrofisica <b>${st.tech.tas || 0}</b></span><span>Avamposti eradicati <b class="good">${st.stats.kills}</b></span><span>Raid respinti <b class="good">${st.stats.raidsRepelled}</b></span><span>Raid subiti <b class="bad">${st.stats.raidsLost}</b></span><span>Pirati noti <b>${Object.keys(st.outposts).length}</b></span><span>Livello pirati max <b>${E.pirateCap(st)}</b></span></div>
  <p class="dim">Ogni colonia oltre la quarta riduce la produzione e la ricerca di tutto l'impero. Non c'è un limite, ma serve Astrofisica per reggere un impero vasto. Più cresci, più i pirati si rafforzano.</p></div>
  <div class="panel nx"><h2>TOTALI</h2><div class="prod">${RES.map(k => `<span><i class="dot ${k}"></i> ${E.RN[k]}</span><b class="px" style="font-size:10px">${fmt(t.res[k])}</b><span>${t.rate[k] >= 0 ? '+' : ''}${fmt(t.rate[k])}/h</span>`).join('')}</div><p>Navi: ${shipList(t.fleet)}</p><p>Difese: ${shipList(t.def)}</p>
  <div class="row"><select id="mass-sel" data-in="masssel">${Object.keys(E.BLD).map(id => `<option value="${id}" ${ui.massSel === id ? 'selected' : ''}>${E.BLD[id].n}</option>`).join('')}</select><button class="btn sm" data-act="massgo">Accoda su tutte</button></div></div></div>
  <div class="panel nx"><h2>COLONIE</h2><div class="tw"><table><tr><th></th><th>NOME</th><th>COORD.</th><th>METALLO</th><th>CRISTALLO</th><th>DEUTERIO</th><th>CODE</th><th>FORZE</th><th></th></tr>${st.planets.map(p => { const r = p._r || E.rates(st, p); return `<tr><td>${plimg(p.kind, p.v, 28)}</td><td>${esc(p.name)}</td><td>${p.g}:${p.s}:${p.p}</td><td>${fmt(p.res.m)} <span class="dim">+${fmt(r.ph.m)}</span></td><td>${fmt(p.res.c)} <span class="dim">+${fmt(r.ph.c)}</span></td><td>${fmt(p.res.d)} <span class="dim">${r.ph.d >= 0 ? '+' : ''}${fmt(r.ph.d)}</span></td><td>${p.bq.length}E ${p.sq.length}C</td><td>${fmt(E.valueOf(p.fleet))} / ${fmt(E.valueOf(p.def))}</td><td><button class="btn sm ghost" data-act="sel" data-id="${p.id}" data-go="over">APRI</button></td></tr>`; }).join('')}</table></div></div>`;
}

/* ---------- render ---------- */
const TAB_FN = { over: overTab, build: buildTab, res: resTab, yard: () => unitTab(E.SHIP_IDS, 'CANTIERE SPAZIALE'), def: () => unitTab(E.DEF_IDS, 'DIFESE PLANETARIE'), fleet: fleetTab, map: mapTab, rep: repTab, emp: empTab };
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
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="box nx" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
const HELP = `<h2>COME SI GIOCA</h2>
<p><b class="good">Economia.</b> Miniere di metallo e cristallo, sintetizzatore di deuterio (carburante) e centrali per l'energia. Senza energia le miniere rallentano. I magazzini alzano il limite di scorta.</p>
<p><b class="good">Ricerca e cantiere.</b> Il laboratorio sblocca le tecnologie, valide per tutto l'impero. Il cantiere costruisce navi e difese e richiede la Fabbrica di robot.</p>
<p><b class="good">Colonie senza limiti.</b> Costruisci Colonizzatrici e invia una missione di colonizzazione su un pianeta libero. Dalla quinta colonia in poi la produzione e la ricerca di tutto l'impero calano un po' per ogni colonia. L'Astrofisica attenua il malus.</p>
<p><b class="bad">Pirati.</b> Sui pianeti non colonizzati ci sono avamposti pirata (rossi sulla mappa). Periodicamente lanciano raid contro le tue colonie nel loro raggio, con avviso in alto. Difenditi con difese e flotta. Per eliminarli spia l'avamposto, simula lo scontro e attaccalo: l'avamposto sparisce, ricevi bottino e taglia, e il pianeta torna libero. Col tempo ne compaiono altri, più forti quanto più cresci.</p>
<p><b class="good">Tempo.</b> Il gioco scorre anche a pagina chiusa, ma a velocità ridotta (x10, massimo 7 giorni). Salva da solo ogni pochi secondi.</p>
<div class="row" style="margin-top:12px"><button class="btn" data-act="close">CHIUDI</button></div>`;
function menuModal() {
  modal(`<h2>MENU</h2><div class="row"><button class="btn" data-act="savenow">SALVA ORA</button><button class="btn ghost" data-act="export">ESPORTA</button><button class="btn ghost" data-act="import">IMPORTA</button><button class="btn red" data-act="newask">NUOVA PARTITA</button><button class="btn ghost" data-act="close">CHIUDI</button></div><div id="mbody"></div>`);
}

/* ---------- eventi ---------- */
function setTab(t) { ui.tab = t; renderTabs(); renderMain(); tickDyn(); }
function act(a, d, el) {
  const pl = P(); let r;
  switch (a) {
    case 'tab': return setTab(d.id);
    case 'sel': ui.sel = +d.id; { const p = P(); ui.mapG = p.g; ui.mapS = p.s; } F.ships = {}; if (d.go) ui.tab = d.go; return renderAll();
    case 'build': r = E.enqueueBuild(st, pl.id, d.id); if (!r.ok) toast(r.err, 1); return renderAll();
    case 'cbuild': E.cancelBuild(st, pl.id); return renderAll();
    case 'mass': toast(`${E.BLD[d.id].n}: accodato su ${E.massBuild(st, d.id)} colonie`); return renderAll();
    case 'massgo': toast(`${E.BLD[ui.massSel].n}: accodato su ${E.massBuild(st, ui.massSel)} colonie`); return renderAll();
    case 'research': r = E.enqueueResearch(st, pl.id, d.id); if (!r.ok) toast(r.err, 1); return renderAll();
    case 'crs': E.cancelResearch(st); return renderAll();
    case 'unit': r = E.enqueueUnit(st, pl.id, d.id, ui.qty[d.id] || 1); if (!r.ok) toast(r.err, 1); return renderAll();
    case 'max': ui.qty[d.id] = Math.max(1, E.maxAffordable(st, pl, d.id)); return renderAll();
    case 'cunit': E.cancelUnit(st, pl.id, +d.i); return renderAll();
    case 'fmax': F.ships[d.id] = pl.fleet[d.id] || 0; { const i = $('#fs-' + d.id); if (i) i.value = F.ships[d.id]; } return updFleetSummary();
    case 'fpre': prefill(d.type === 'none' ? 'x' : d.type); return renderMain();
    case 'fcargomax': { let cap = E.flightInfo(st, selFleet(), pl, { g: F.g, s: F.s, p: F.p }, F.spd).cap; for (const k of ['d', 'c', 'm']) { const v = Math.max(0, Math.min(Math.floor(pl.res[k] - (k === 'd' ? 5000 : 0)), cap)); F.cargo[k] = v; cap -= v; } return renderMain(); }
    case 'send': r = E.sendFleet(st, pl.id, selFleet(), { g: F.g, s: F.s, p: F.p }, F.type, F.spd, F.cargo); if (!r.ok) return toast(r.err, 1); toast('Flotta lanciata!'); F.ships = {}; F.cargo = { m: 0, c: 0, d: 0 }; return renderAll();
    case 'recall': E.recall(st, +d.id); return renderAll();
    case 'goto': F.g = +d.g; F.s = +d.s; F.p = +d.p; F.type = d.type; prefill(d.type); ui.tab = 'fleet'; return renderAll();
    case 'mgal': ui.mapG = +d.g; return renderMain();
    case 'msys': ui.mapS = +d.s; return renderMain();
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
    case 'doimport': try { apply(parseSave($('#ibox').value)); E.advance(st, st.t + 1); closeModal(); renderAll(); save(); toast('Salvataggio caricato'); } catch (e) { toast('Salvataggio non valido', 1); } return;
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
  else if (k === 'fcargo') { F.cargo[t.dataset.k] = Math.max(0, Math.floor(+t.value) || 0); updFleetSummary(); }
  else if (k === 'rename') { pl.name = t.value.slice(0, 22) || pl.name; renderSide(); }
});
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset && t.dataset.in; if (!k) return;
  if (k === 'ftype') { F.type = t.value; updFleetSummary(); }
  else if (k === 'fspd') { F.spd = +t.value; updFleetSummary(); }
  else if (k === 'fpick') { if (!t.value) return; const [g, s, p] = t.value.split(':').map(Number); F.g = g; F.s = s; F.p = p; const ts = E.tileState(st, g, s, p); F.type = ts === 'pirate' ? (F.type === 'spy' ? 'spy' : 'attack') : ts === 'free' ? 'colonize' : 'transport'; prefill(F.type); renderMain(); }
  else if (k === 'masssel') ui.massSel = t.value;
  else if (k === 'rename') renderAll();
  if (t.tagName === 'SELECT') t.blur();
  if (k === 'ft') { const ts = E.tileState(st, F.g, F.s, F.p); const want = ts === 'pirate' ? (F.type === 'spy' ? 'spy' : 'attack') : ts === 'free' ? 'colonize' : ts === 'own' ? (F.type === 'deploy' ? 'deploy' : 'transport') : F.type; if (want !== F.type) { F.type = want; renderMain(); } }
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---------- avvio e ciclo ---------- */
function intro() {
  modal(`<h2>BENVENUTO, COMANDANTE</h2><p>Hai un pianeta, poche risorse e dei pirati nei dintorni. Costruisci un impero di colonie illimitate e ripulisci la frontiera.</p><p>1. Costruisci energia e miniere.<br>2. Ricerca e cantiere per navi e difese.<br>3. Spia gli avamposti pirata nella Mappa e eradicali.<br>4. Colonizza i pianeti liberati.</p><p class="dim">Il primo raid pirata arriva dopo almeno 60 ore di gioco: con la velocità predefinita x100 sono circa 40 minuti reali. Prepara le difese prima.</p><div class="row"><button class="btn" data-act="close">INIZIA</button><button class="btn ghost" data-act="help">REGOLE</button></div>`);
}
function boot() {
  $('#spcss').textContent = S.css(S.names());
  let d = null; try { const raw = localStorage.getItem(SAVE); if (raw) d = parseSave(raw); } catch (e) { d = null; }
  if (d) {
    apply(d); const t0 = st.t, rep0 = st.reports.length, away = (Date.now() - d.real) / 1000;
    if (!ui.paused && away > 5) E.advance(st, st.t + Math.min(away * Math.min(ui.speed, 10), 7 * 86400)); else E.advance(st, st.t + 0.001);
    renderAll();
    if (away > 60 && !ui.paused) { const ev = st.log.filter(l => l.t > t0).slice(0, 8); modal(`<h2>BENTORNATO</h2><p>Sei stato via ${dur(away)}. Nel frattempo sono passate ${dur(st.t - t0)} di gioco.</p>${ev.length ? ev.map(l => `<p class="${l.cls}">› ${esc(l.txt)}</p>`).join('') : '<p class="dim">Nessun evento.</p>'}<div class="row"><button class="btn" data-act="close">CONTINUA</button></div>`); }
  } else { fresh(); renderAll(); intro(); }
  last = Date.now();
}
function frame() {
  const now = Date.now(), dr = Math.min((now - last) / 1000, 3600); last = now;
  if (!ui.paused && dr > 0) E.advance(st, st.t + (dr > 5 ? dr * Math.min(ui.speed, 10) : dr * ui.speed));
  renderHud();
  if (st.ver !== lastVer) { renderAlerts(); renderSide(); renderTabs(); renderLog(); maybeMain(); lastVer = st.ver; }
  tickDyn();
  if (now - saveAt > 8000) { saveAt = now; save(); }
}
document.addEventListener('pointerdown', () => { pressing = true; });
const release = () => setTimeout(() => { pressing = false; if (pending) maybeMain(); }, 0);
document.addEventListener('pointerup', release); document.addEventListener('pointercancel', release); document.addEventListener('focusout', release);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);

/* ---------- grafica: campo stellare e schermata attract ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function stars() {
  const cv = $('#stars'), x = cv.getContext('2d'); let W, Hh, L = [];
  const size = () => { const sc = 3; W = Math.ceil(innerWidth / sc); Hh = Math.ceil(innerHeight / sc); cv.width = W; cv.height = Hh; L = []; for (let i = 0; i < 90; i++) L.push({ x: Math.random() * W, y: Math.random() * Hh, z: 1 + (i % 3), c: ['#6f7bd6', '#cfe4ff', '#ff4fd8', '#3de0ff'][i % 4], ph: Math.random() * 6 }); };
  size(); addEventListener('resize', size);
  let t = 0;
  (function loop() { t++; x.fillStyle = '#06060f'; x.fillRect(0, 0, W, Hh); for (const s of L) { if (!reduce) { s.y += s.z * 0.12; if (s.y > Hh) { s.y = 0; s.x = Math.random() * W; } } if (s.z === 1 && ((t >> 4) + (s.ph | 0)) % 5 === 0) continue; x.fillStyle = s.c; x.fillRect(s.x | 0, s.y | 0, 1, s.z > 2 ? 2 : 1); } if (!reduce) requestAnimationFrame(loop); })();
}
function attract() {
  const cv = $('#attract'), x = cv.getContext('2d'), SC = 2; let W, H;
  const size = () => { W = Math.max(60, Math.floor(cv.parentNode.clientWidth / SC)); H = 30; cv.width = W; cv.height = H; };
  size(); addEventListener('resize', size);
  const en = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) en.push({ r, i, alive: true, back: 0, spr: r ? 'p_big' : 'p_ship' });
  const bl = []; let px = 40, t = 0, fireAt = 0;
  const ex = [];
  (function loop() {
    t++; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const left = Math.max(Math.floor(W * 0.38), 112), span = W - left - 24, cols = Math.max(2, Math.min(9, Math.floor(span / 15))), sway = Math.sin(t / 70) * 6;
    for (const e of en) {
      if (!e.alive) { if (--e.back < 0) e.alive = true; continue; }
      if (e.i >= cols) continue; const sp = S.sheet(e.spr), ex0 = left + 10 + e.i * (span / cols) + sway, ey = 2 + e.r * 11 + (e.alive ? Math.sin(t / 25 + e.i) * 1 : 0);
      e.x = ex0; e.y = ey; x.drawImage(sp.cv, Math.round(ex0), Math.round(ey));
    }
    px += Math.sin(t / 90) * 0.9 + 0.35; if (px > W - 20) px = 20; const ps = S.sheet('n_fl'); x.drawImage(ps.cv, Math.round(px), H - ps.h - 1);
    if (t > fireAt) { bl.push({ x: px + 4, y: H - 13 }); fireAt = t + 26; }
    x.fillStyle = '#ffe14a';
    for (let i = bl.length - 1; i >= 0; i--) { const b = bl[i]; b.y -= 1.6; x.fillRect(Math.round(b.x), Math.round(b.y), 1, 3); let hit = false; for (const e of en) if (e.alive && b.x > e.x && b.x < e.x + 12 && b.y < e.y + 9 && b.y > e.y) { e.alive = false; e.back = 140; ex.push({ x: e.x + 5, y: e.y + 4, t: 0 }); hit = true; break; } if (hit || b.y < -4) bl.splice(i, 1); }
    for (let i = ex.length - 1; i >= 0; i--) { const e = ex[i]; e.t++; const r = e.t / 3; x.fillStyle = e.t < 6 ? '#fff' : e.t < 10 ? '#ffe14a' : '#ff4a5e'; for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r * .7, -r * .7], [r * .7, r * .7], [-r * .7, r * .7], [r * .7, -r * .7]]) x.fillRect(Math.round(e.x + dx), Math.round(e.y + dy), 1, 1); if (e.t > 14) ex.splice(i, 1); }
    if (!reduce) requestAnimationFrame(loop);
  })();
}

boot(); stars(); attract();
setInterval(frame, 250);
window.__game = { st: () => st, E, ui, F, act, renderAll };
})();
