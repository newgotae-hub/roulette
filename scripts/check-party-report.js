'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const asset=file=>path.join(__dirname,'../assets/js/party-'+file+'.js');
function setup(games,first=null){
  // The duck course caches background sprites before the first simulation step.
  const pen=new Proxy({measureText:()=>({width:20})},{get(target,k){return target[k]||(()=>pen)}});
  const s=vm.createContext({document:{createElement:()=>({getContext:()=>pen})}});
  s.window=s;
  for(const key of games)vm.runInContext(first||fs.readFileSync(asset(key),'utf8'),s,{filename:asset(key)});
  return s.PartyGames;
}
const games=setup(['physics','bus','market','race','orbit','marble']);
const historyOf=s=>JSON.stringify(s.arrivals.map(a=>[a.entry.id,a.lane,a.time]));
function run(game,config){
  const sim=game(config);
  sim.config=config;
  assert(!sim.arrivals.length);
  while(!sim.done&&sim.time<45)sim.step();
  assert(sim.done,'unfinished game, n='+config.entries.length+', seed='+config.seed);
  return sim;
}

const report=require(asset('report')),copy=require('./party-report-copy.json');
assert.equal(Object.keys(copy).length,18);
assert.equal(report.clipboard([['1','=2+3'],['@slot','A "B"']]),"1\t'=2+3\r\n'@slot\t\"A \"\"B\"\"\"");
assert.equal(report.clipboard([['Round 2','A\nB\tC']]),'Round 2\tA B C');
for(const [locale,labels] of Object.entries(copy)){
  assert.deepEqual(Object.keys(labels),Object.keys(copy.ko));
  assert(labels.left.includes('{n}'));
  const root=path.join(__dirname,'..',locale==='ko'?'':locale);
  for(const route of ['party',...Object.values(require('./draw-routes.json'))]){
    const html=fs.readFileSync(path.join(root,route,'index.html'),'utf8');
    assert(!html.includes('party-bridge.js')&&!html.includes('data-game="bridge"'));
    assert.deepEqual(Array.from(html.matchAll(/data-game="(\w+)"/g),m=>m[1]),['marble','bus','market','race','orbit']);
    if(route==='random-order')assert(html.includes('data-entry="marble"'));
    const data=JSON.parse(html.match(/id="party-report-copy" type="application\/json">([^<]+)<\/script>/)[1]);
    for(const key of Object.keys(labels))assert.deepEqual(data[key],labels[key]);
    for(const key of ['label','next','off','winner'])assert(data.cut[key]?.trim());
    assert(html.indexOf('/party-report.js?v=')<html.indexOf('/pick-party.js?v='));
  }
}
assert.deepEqual(report.labels(['A','A','B'],[6,9,10]),['#6 · A','#9 · A','B']);
assert.equal(report.encode('  =1+2'),'"\'  =1+2"');
assert.equal(report.encode('＝4+8'),'"\'＝4+8"');
assert.equal(report.encode('"Hi"'), '"""Hi"""');
assert.equal(report.summary('race',{done:false}),null);
for(const grouped of [true,false]){
  const cols=grouped?['Rank','Team','Name','Time','Row']:['Rank','Name','Time','Row'];
  const row=grouped?['1','008','=4+4','13.1623',6]:['1','=4+4','13.1623',6];
  const sheet=report.workbook([cols,row],grouped,true);
  assert.deepEqual(sheet.rows[0],grouped?[1,'008','=4+4',13.1623,6]:[1,'=4+4',13.1623,6]);
  assert.equal(sheet.rtl,true);
}
let runs=0,count=0,snow=0,gains=0;
for(const mode of ['bus','market','race','orbit','marble']){
 for(const n of [2,8,17,60])for(let seed=1;seed<=3;seed++){
  const names=report.labels(Array.from({length:n},(_,id)=>id%3?'Alex':'Lee'));
  const entries=names.map((name,id)=>({name,id,row:id+1})).reverse();
  const k=mode==='market'?Math.min(4,n):2;
  const seats=mode==='bus'?Math.min(n,4):n;
  const capacities=Array.from({length:k},(_,i)=>Math.floor(seats/k)+(i<seats%k?1:0));
  const config={entries,lang:'ko',seed,ring:['escape','survival','triple'][seed-1],capacities,
    count:mode==='market'?k:seats,teams:capacities.map((_,i)=>'T'+i)};
  const sim=run(games[mode],config);
  const before=historyOf(sim);
  assert.equal(sim.arrivals.length,seats);
  assert.equal(new Set(sim.arrivals.map(a=>a.entry.id)).size,seats);
  const data=report.summary(mode,sim);
  if(mode==='bus'){
    assert.deepEqual(Array.from(data.next,p=>p.name),names.filter(name=>!sim.arrivals.some(a=>a.entry.name===name)));
  }else if(mode==='market'){
    assert.deepEqual(data.teams.map(a=>a.length),capacities);
    assert.deepEqual(data.teams.flat().sort(),names.slice().sort());
  }else{
    const order=Array.from(sim.arrivals,o=>o.entry.name);
    if(mode==='orbit'&&seed===2)order.reverse();
    assert.deepEqual(Array.from(data.names),order);
    if(mode==='marble'){
      const byHalf=Array.from(sim.bodies).sort((a,b)=>a.half-b.half);
      for(const [idx,a] of sim.arrivals.entries()){
        const b=byHalf[data.change[idx].half-1];
        assert.equal(b.entry.id,a.entry.id);
        assert(b.half>0&&b.half<a.time);
      }
      assert.equal(data.change.reduce((n,x)=>n+x.rise,0),0);
      if(data.gained)gains++;
      snow+=data.snow;assert.equal(data.snow,sim.bodies.reduce((sum,b)=>sum+b.snow,0));
    }else{
      const times=order.map(name=>sim.arrivals.find(a=>a.entry.name===name).time);
      assert.equal(data.gap,Math.abs(times[0]-times[1]));
      assert.equal(data.span,Math.abs(times[0]-times.at(-1)));
    }
  }
  assert.equal(historyOf(sim),before);
  assert.equal(historyOf(run(games[mode],config)),before);
  count+=seats;runs++;
 }
}
assert(snow&&gains);
console.log('Party result checks',{runs,replays:runs,arrivals:count,snow,comebacks:gains,pages:18*(1+Object.keys(require('./draw-routes.json')).length)});
