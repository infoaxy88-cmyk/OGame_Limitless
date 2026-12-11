const E=require(require('path').join(__dirname,'../src/engine.js'));
const seed=+process.argv[2]||7, HOURS=+process.argv[3]||1500, mode=process.argv[4]||'full';
const st=E.newGame(seed);
const order=['bs','bm','bc','bd','br','bl','by','sm','sc','sd','bf'];
let t0=Date.now(), err=0;
function plan(pl){
  // pick cheapest-ratio building: level-balance
  let best=null,bs=1e18;
  for(const id of order){ const i=E.buildInfo(st,pl,id); if(!i.ok) continue; const w=(i.lvl+1)*(id==='bm'?0.7:id==='bc'?0.9:id==='bs'?0.6:id==='bd'?1.2:id==='bf'?3:1.6)*1+i.cost[0]/1e6; if(w<bs){bs=w;best=id;} }
  if(best&&pl.bq.length<2) E.enqueueBuild(st,pl.id,best);
}
const techOrder=['ten','tco','tcm','tar','tim','tsp','tla','twe','tsh','tas'];
let T=0;
while(T<HOURS){
  T++; E.advance(st,T*3600);
  for(const pl of st.planets){ plan(pl);
    { const th=E.threats(st,pl); const mx=Math.max(0,...th.map(o=>o.level)); const want=Math.min(60,5*mx+4); if(th.length&&(pl.def.d_rl||0)<want&&(pl.b.by||0)>0&&pl.sq.length<2){const id=(E.unitInfo(st,pl,'d_ll',1).ok&&(pl.def.d_ll||0)<want/2)?'d_ll':'d_rl'; const n=Math.max(1,Math.min(10,E.maxAffordable(st,pl,id)));E.enqueueUnit(st,pl.id,id,n);} }
    if(mode==='full'&&(pl.b.by||0)>0){ for(const id of ['n_cr','n_bs','n_fp','n_fl','n_cl','n_sp']){ const n=Math.min(E.maxAffordable(st,pl,id),20); if(n>0&&pl.sq.length<3&&E.unitInfo(st,pl,id,1).ok){E.enqueueUnit(st,pl.id,id,Math.ceil(n/3)); break;} }
      for(const id of ['d_gc','d_hl','d_ll','d_rl']){ const n=Math.min(E.maxAffordable(st,pl,id),10); if(n>0&&pl.sq.length<3&&E.unitInfo(st,pl,id,1).ok&&(pl.res.m>pl.res.c*3)){E.enqueueUnit(st,pl.id,id,Math.ceil(n/3)); break;} } }
  }
  const home=st.planets[0];
  if(st.rq.length<1) for(const id of techOrder){ const i=E.researchInfo(st,id,home); if(i.ok){E.enqueueResearch(st,home.id,id);break;} }
  if(mode==='full'&&T%6===0){
    for(const pl of st.planets){
      const th=E.threats(st,pl);
      const fl=pl.fleet; const strength=(fl.n_cr||0)*5+(fl.n_bs||0)*10+(fl.n_fp||0)*2+(fl.n_fl||0);
      // spy+attack nearest outpost
      for(const o of th){ if(E.usedSlots(st)>=E.maxSlots(st)) break;
        if(!st.intel[o.key]&&fl.n_sp>0){E.sendFleet(st,pl.id,{n_sp:Math.min(fl.n_sp,3)},o,'spy',100);continue;}
        const it=st.intel[o.key]; if(it&&it.fleet){ const b=E.pirateBase(it.level); const need=E.valueOf(Object.assign({},it.fleet,it.def||b.def))*1.8; const mine=E.valueOf(Object.fromEntries(Object.entries(fl).filter(([k])=>k!=='n_sp'&&k!=='n_cl'&&k!=='n_cp'&&k!=='n_col'))); if(mine>need){ const f=Object.fromEntries(Object.entries(fl).filter(([k])=>k!=='n_sp'&&k!=='n_cl'&&k!=='n_cp'&&k!=='n_col')); E.sendFleet(st,pl.id,f,o,'attack',100);} }
      }
      // colonize
      if(st.planets.length<(+process.argv[5]||12)&&(fl.n_col||0)>0&&E.usedSlots(st)<E.maxSlots(st)){
        outer: for(let ds=1;ds<10;ds++) for(const sg of[1,-1]) for(let p=1;p<=15;p++){ const s=pl.s+ds*sg; if(E.tileState(st,pl.g,s,p)==='free'){ const r=E.sendFleet(st,pl.id,{n_col:1},{g:pl.g,s,p},'colonize',100); if(r.ok) break outer; } }
      }
      if(st.planets.length<(+process.argv[5]||12)&&E.unitInfo(st,pl,'n_col',1).ok&&!pl.sq.some(q=>q.id==='n_col')&&pl===home) E.enqueueUnit(st,pl.id,'n_col',1);
    }
  }
  if(T%250===0){ const tot=E.empireTotals(st); console.log('h',T,'planets',st.planets.length,'score',E.score(st),'cap',E.pirateCap(st),'outposts',Object.keys(st.outposts).length,'kills',st.stats.kills,'raidOK/lost',st.stats.raidsRepelled,st.stats.raidsLost,'m/h',Math.round(tot.rate.m),'tech',JSON.stringify(st.tech)); }
}
console.log('ms',Date.now()-t0,'reports',st.reports.length,'log',st.log.length);
console.log('home',JSON.stringify(st.planets[0].b),JSON.stringify(st.planets[0].fleet),JSON.stringify(st.planets[0].def));
const j=JSON.stringify(st,(k,v)=>k[0]==='_'?undefined:v); console.log('save KB',Math.round(j.length/1024));
