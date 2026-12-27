import json
#!/usr/bin/env python3
"""Test dell'interfaccia nel browser (Playwright): schede, scorciatoie, luna, riciclaggio, minacce, slot, tema, nessuno scorrimento orizzontale a 400 px.
Uso: python3 tests/ui.py   (serve `pip install playwright` e un Chromium; prima lancia python3 build.py)"""
import os, sys
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page = next(p for p in (os.path.join(root, 'docs', 'index.html'), os.path.join(root, 'index.html')) if os.path.exists(p))
fail = 0
def ok(c, m):
    global fail; print(('OK   ' if c else 'FAIL ') + m); fail += (not c)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(viewport={'width': 1280, 'height': 900}).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + page); pg.wait_for_timeout(500); pg.click('[data-act=close]'); pg.click('[data-act=pause]')
    pg.evaluate("""()=>{const st=__game.st(),h=st.planets[0];st.tech.thy=7;h.res.m=9e6;h.res.c=3e6;h.res.d=5e5;h.b.br=10;h.b.by=5;h.fleet.n_rc=5;st.debris['1:25:3']={m:12000,c:5000};__game.renderAll()}""")
    pg.click('[data-act=moon]'); pg.evaluate("()=>{const E=__game.E,st=__game.st();E.advance(st,st.t+7*3600);__game.renderAll()}")
    ok(pg.evaluate("__game.st().planets.some(p=>p.moon)"), 'Luna costruita dalla Panoramica')
    pg.evaluate("__game.act('fpre',{type:'recycle'},null)"); pg.evaluate("__game.act('tab',{id:'fleet'})")
    pg.select_option('#f-pick', value='1:25:3:d'); pg.click('[data-act=fpre][data-type=recycle]'); pg.click('[data-act=send]')
    ok(pg.evaluate("__game.st().missions.some(m=>m.type==='recycle')"), 'Missione di riciclaggio lanciata dall\'interfaccia')
    for k, t in [('7', 'map'), ('8', 'thr'), ('9', 'rep'), ('0', 'emp'), ('1', 'over')]:
        pg.keyboard.press(k); ok(pg.evaluate("__game.ui.tab") == t, f'Scorciatoia {k} apre {t}')
    pg.evaluate("__game.st().planets[0].b.bm=1;__game.st().stats.kills=1"); pg.wait_for_timeout(1300); pg.evaluate("__game.act('tab',{id:'ach'})")
    ok(pg.evaluate("document.querySelectorAll('.card.ach').length") == 85 and pg.evaluate("document.querySelectorAll('.card.ach.done').length") >= 2, 'Scheda Achievement: 50 carte e sblocchi in tempo reale')
    ok(pg.evaluate("document.querySelectorAll('.abar .seg').length") == 4, 'Barra di completamento con 4 gradi')
    m0 = pg.evaluate("__game.st().planets[0].res.m"); pg.click('[data-act=achall]')
    ok(pg.evaluate("__game.st().planets[0].res.m") >= m0 + 5000 and pg.evaluate("document.querySelector('[data-act=achall]')") is None, 'Riscossione dei premi dalla scheda Achievement')
    pg.evaluate("__game.act('tab',{id:'over'})")
    ok(pg.evaluate("document.documentElement.dataset.theme") == 'dark', 'Grafica sempre scura')
    pg.click('[data-act=menu]'); pg.click('[data-act=slotsave][data-i="1"]'); ok(pg.evaluate("!!localStorage.getItem('frontiera-stellare-v1-s1')"), 'Slot di salvataggio')
    pg.click('[data-act=close]')
    pg.evaluate("__game.act('tab',{id:'col'})"); pg.click('.crow input[type=checkbox]'); ok(pg.evaluate("Object.values(__game.ui.cs).some(Boolean)"), 'Selezione di una colonia nella vista Colonie')
    pg.evaluate("__game.ui.cs={}")
    pg.set_viewport_size({'width': 400, 'height': 800})
    for t in ['over', 'build', 'res', 'yard', 'def', 'fleet', 'map', 'thr', 'rep', 'emp', 'col', 'rte', 'rel', 'ctr', 'mkt', 'camp', 'ach']:
        pg.evaluate(f"__game.act('tab',{{id:'{t}'}})"); ok(pg.evaluate("document.documentElement.scrollWidth") <= 400, f'Nessuno scorrimento orizzontale a 400px: {t}')
    pg.evaluate("()=>{const h=__game.st().planets[0];h.b.bm=5;h.res={m:9e5,c:5e5,d:3e5};__game.act('tab',{id:'build'})}")
    ok('Tutte' not in pg.evaluate("[...document.querySelectorAll('#main button')].map(b=>b.textContent).join('|')"), 'Edifici: bottone Tutte rimosso')
    pg.evaluate("__game.act('dis',{id:'bm'},null)"); ok(pg.evaluate("__game.st().planets[0].b.bm") == 5, 'Smantella: serve la conferma')
    pg.evaluate("__game.act('dis',{id:'bm'},null)"); ok(pg.evaluate("__game.st().planets[0].b.bm") == 4, 'Smantella: livello ridotto dopo conferma')
    pg.evaluate("__game.act('tab',{id:'ctr'})"); ok('BACHECA' in pg.inner_text('#main'), 'Scheda Contratti visibile')
    pg.evaluate("()=>{const st=__game.st(),h=st.planets[0];h.fleet.n_cl=20;h.res={m:9e6,c:9e6,d:9e6};__game.act('tab',{id:'fleet'});__game.F.ships={n_cl:20};__game.F.cargo={m:0,c:0,d:0};__game.F.type='transport';__game.act('fcargomax',{k:'d'},null)}")
    r = pg.evaluate("()=>{const st=__game.st(),F=__game.F,E=__game.E,h=st.planets[0];const fi=E.flightInfo(st,{n_cl:20},h,{g:F.g,s:F.s,p:F.p},F.spd);__game.act('fcargomax',{k:'m'},null);return [fi.cap,F.cargo.d,F.cargo.m,fi.fuel]}")
    ok(r[1] + r[2] <= r[0] and r[1] > 0 and r[2] == r[0] - r[1], 'Carico: MAX per risorsa riempie fino alla capacità ' + str(r))
    ok(pg.evaluate("document.querySelectorAll('#main [data-act=fcargomax]').length") == 3, 'Carico: tre bottoni MAX, uno per risorsa')
    pg.evaluate("()=>{const st=__game.st(),h=st.planets[0];h.fleet.n_cl=20;h.fleet.n_cr=10;h.res.d=1e6;__game.act('tab',{id:'fleet'});__game.act('fpre',{type:'expedition'},null)}")
    pg.fill('#f-s', '28'); pg.fill('#f-p', '3'); pg.wait_for_timeout(100)
    ok('Spedizioni in corso' in pg.inner_text('#f-sum'), 'Scheda Flotte: riepilogo della spedizione')
    pg.click('[data-act=send]'); ok(pg.evaluate("__game.st().missions.some(m=>m.type==='expedition')"), 'Spedizione lanciata dall\'interfaccia')
    pg.evaluate("()=>{const st=__game.st();__game.E.advance(st,st.t+10*86400);__game.act('tab',{id:'rep'});__game.ui.repF='exp';__game.renderAll()}")
    ok(pg.evaluate("document.querySelectorAll('.rep').length") >= 1, 'Rapporto di spedizione nella scheda Rapporti')
    pg.evaluate("()=>{const st=__game.st(),E=__game.E,h=st.planets[0];h.b.sm=4;h.b.sc=4;h.res={m:9e5,c:5e5,d:3e5};h.fleet.n_cp=20;const c=JSON.parse(JSON.stringify(h));Object.assign(c,{id:77,p:9,name:'Beta',b:{},bq:[],sq:[],res:{m:0,c:0,d:0},fleet:{},def:{}});st.planets.push(c);__game.act('tab',{id:'rte'})}")
    pg.select_option('#rt-to', '77'); pg.fill('#rt-every', '2'); pg.click('[data-act=rtadd]')
    ok(pg.evaluate("__game.st().routes.length") == 1 and 'ATTIVA' in pg.inner_text('#main'), 'Rotte: creazione dall\'interfaccia')
    pg.evaluate("()=>{const st=__game.st();__game.E.advance(st,st.t+3*3600);__game.renderAll()}")
    ok(pg.evaluate("__game.st().routes[0].trips") >= 1 and 'Beta' in pg.inner_text('#main'), 'Rotte: partenza automatica registrata')
    pg.click('[data-act=rttog]'); ok('IN PAUSA' in pg.inner_text('#main'), 'Rotte: pausa'); pg.click('[data-act=rtdel]'); ok(pg.evaluate("__game.st().routes.length") == 0, 'Rotte: eliminazione')
    # salvataggio di una versione precedente (senza eventi, campagna, storico, comandanti ecc.)
    old = pg.evaluate("""()=>{const st=JSON.parse(JSON.stringify(__game.st()));for(const k of ['ev','camp','hist','hnext','hint','goals','cleared','respawn','ach','achClaimed'])delete st[k];
      for(const p of st.planets){delete p.cmd;delete p.kind;}
      return JSON.stringify({v:2,speed:100,paused:true,sel:1,seen:0,st})}""")
    pg2 = b.new_context(viewport={'width': 1280, 'height': 900}).new_page(); errs2 = []; pg2.on('pageerror', lambda e: errs2.append(str(e)))
    pg2.add_init_script('if(!sessionStorage.getItem("seeded")){sessionStorage.setItem("seeded","1");localStorage.setItem("frontiera-stellare-v1",' + json.dumps(old) + ')}'); pg2.goto('file://' + page); pg2.wait_for_timeout(600)
    ok(pg2.evaluate("__game.st().t") > 1000, 'Salvataggio vecchio: caricato davvero (non una nuova partita)')
    pg2.evaluate("()=>{const E=__game.E,st=__game.st();E.advance(st,st.t+86400);__game.renderAll()}")
    for t in ['over', 'build', 'emp', 'col', 'rte', 'rel', 'ctr', 'camp', 'mkt', 'map']:
        pg2.evaluate(f"__game.act('tab',{{id:'{t}'}})")
    pg2.evaluate("__game.act('tab',{id:'over'})")
    ok(not errs2, 'Salvataggio vecchio: nessun errore JavaScript ' + str(errs2))
    ok('nessun effetto' in pg2.inner_text('#main') or 'metallo' in pg2.inner_text('#main'), 'Salvataggio vecchio: effetto del tipo di pianeta visibile')
    ok(not errs, 'Nessun errore JavaScript ' + str(errs)); b.close()
sys.exit(1 if fail else 0)
