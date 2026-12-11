const E=require(require('path').join(__dirname,'../src/engine.js'));
const st=E.newGame(5); const home=st.planets[0];
home.res={m:5e6,c:5e6,d:1e6}; Object.assign(home.b,{by:8,br:5,bl:8,bm:5,bs:10,sd:5});
Object.assign(st.tech,{tco:5,tim:5,tsp:5,tla:5,ten:5,tcm:3,twe:2,tar:3});
E.advance(st,10);
console.log('enqueue',JSON.stringify([E.enqueueUnit(st,1,'n_fp',10),E.enqueueUnit(st,1,'n_sp',5),E.enqueueUnit(st,1,'n_col',1),E.enqueueUnit(st,1,'n_cl',5),E.enqueueUnit(st,1,'d_rl',10)]));
E.advance(st,3600*20);
console.log('fleet',JSON.stringify(home.fleet),JSON.stringify(home.def));
const o=Object.values(st.outposts).filter(o=>o.g===1).sort((a,b)=>E.dist(home,a)-E.dist(home,b))[0];
console.log('nearest',o.key,'lvl',o.level);
console.log(JSON.stringify(E.sendFleet(st,1,{n_sp:3},o,'spy',100)).slice(0,80));
E.advance(st,st.t+3600*3);
console.log('intel',JSON.stringify(st.intel[o.key]));
const r=E.sendFleet(st,1,{n_fp:10},o,'attack',100); console.log('attack',r.ok,r.err);
E.advance(st,st.t+3600*5);
console.log(st.reports[0].lines.join(' | '));
console.log('outposts left',Object.keys(st.outposts).length,'respawn',st.respawn.length, 'home res m',Math.round(home.res.m));
// colonize
let tgt; for(let p=1;p<=15&&!tgt;p++) if(E.tileState(st,1,25,p)==='free') tgt={g:1,s:25,p};
console.log('colonize->',JSON.stringify(tgt),JSON.stringify(E.sendFleet(st,1,{n_col:1},tgt,'colonize',100,{m:100,c:100,d:0})).slice(0,60));
E.advance(st,st.t+3600*30);
console.log('planets',st.planets.length, st.planets.map(p=>p.name+'@'+p.g+':'+p.s+':'+p.p).join(', '));
// transport and recall
const c=st.planets[1]; const tr=E.sendFleet(st,1,{n_cl:3},{g:c.g,s:c.s,p:c.p},'transport',50,{m:1000,c:500,d:0}); console.log('transport',tr.ok,tr.err, tr.m&&Math.round(tr.m.dur));
E.advance(st,st.t+tr.m.dur+1); console.log('colony res',JSON.stringify(c.res));
E.advance(st,st.t+3600*400); console.log('after 400h: reports',st.reports.length,'outposts',Object.keys(st.outposts).length,'log0',st.log[0].txt);
// determinism: serialize and compare
const ser=JSON.stringify(st,(k,v)=>k[0]==='_'?undefined:v); const st2=JSON.parse(ser); E.advance(st2,st2.t+3600*100); E.advance(st,st.t+3600*100);
console.log('determinism after reload:',JSON.stringify(st,(k,v)=>k[0]==='_'?undefined:v)===JSON.stringify(st2,(k,v)=>k[0]==='_'?undefined:v));
// huge offline catch-up
const t0=Date.now(); E.advance(st,st.t+3600*24*30); console.log('30d catch-up ms',Date.now()-t0);
