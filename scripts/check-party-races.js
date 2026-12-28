/* Node-only checks for the two physics courses. No DOM or external packages. */
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const scope=vm.createContext({});
scope.window=scope;
for(const game of ['physics','bus','orbit']){
  const filename=path.join(__dirname,'../assets/js/party-'+game+'.js');
  vm.runInContext(fs.readFileSync(filename,'utf8'),scope,{filename});
}
for(const rule of ['bus','escape','survival','triple']){
  const create=scope.PartyGames[rule==='bus'?'bus':'orbit'];
  let runs=0,longest=0;
  for(const n of [2,8,20,60])for(let seed=1;seed<=6;seed++){
    const entries=Array.from({length:n},(_,id)=>({id,name:String(id+1)}));
    const config={entries,lang:'ko',seed,ring:rule,count:n,capacities:[1,n-1],teams:['A','B']};
    const sim=create(config);
    assert.equal(sim.arrivals.length,0);
    while(!sim.done&&sim.time<40){
      const angle=sim.paddle?.angle;
      sim.step();
      if(rule==='bus'&&sim.time>.46&&sim.time<sim.closedAt){
        assert.equal(sim.paddle.arms.length,4);
        assert.notEqual(angle,sim.paddle.angle);
      }
    }
    assert.ok(sim.done,rule+' stalled for '+n+' entrants, seed '+seed);
    assert.equal(new Set(sim.arrivals.map(a=>a.entry.id)).size,n);
    for(const [i,a] of sim.arrivals.entries()){
      const b=sim.bodies.find(b=>b.entry===a.entry);
      if(i)assert.ok(a.time>=sim.arrivals[i-1].time);
      if(rule==='bus'){
        assert.equal(a.lane,i?1:0);
        assert.ok(b.y>=486&&Math.abs(b.x-400)<=25-b.r);
      }else assert.ok(Math.hypot(b.x-400,b.y-320)>=278+b.r);
    }
    if(seed===1){
      const replay=create(config);
      while(!replay.done&&replay.time<40)replay.step();
      assert.deepEqual(replay.arrivals,sim.arrivals);
    }
    longest=Math.max(longest,sim.time);runs++;
  }
  console.log(rule,runs+' rounds, longest '+longest.toFixed(2)+'s');
}
