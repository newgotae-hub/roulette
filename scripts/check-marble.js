/* Exercise physical arrivals and live timing, independent of the canvas. */
'use strict';
const A=require('node:assert/strict');
global.window=global;
require('../assets/js/party-physics');
require('../assets/js/party-marble');
const nset=[2,8,16,30,60],runs=process.argv.includes('--wide')?40:12;
let remixes=0;
let boosts=0,lateChanges=0;
let tests=0,finishers=0,replays=0,longest=0,changes=0,contacts=0;
const firstTime=[];
for(const n of nset){
  let first=0,overtakes=0;
  const entries=Array.from({length:n},(_,id)=>({id,row:id+1,name:id%3?'Guest '+id:'Duplicate'}));
  for(let seed=1;seed<=runs;seed++){
    const config={entries,seed};
    const w=PartyGames.marble(config);
    A.equal(w.arrivals.length,0);
    const stamps=new Map();
    let last=0,leader,firstIn;
    while(!w.done&&w.time<44){
      w.step();
      for(const p of w.paths)for(const b of w.bodies){
        if(b.y<p.start||b.y>=p.end)continue;
        for(const e of p.edges){
          if(b.y<e.y||b.y>=e.Y)continue;
          const edge=e.x+(e.X-e.x)*(b.y-e.y)/(e.Y-e.y);
          A.ok((b.x-edge)*e.side<=0,'Escaped the canyon');
        }
      }
      if(!firstIn && w.lock.entered)firstIn=w.bodies.find(b=>b.inBowl)?.entry;
      if(w.time<w.lock.openAt){
        A.equal(w.lock.half,0);
        A.ok(!w.bodies.some(b=>b.y>=3680),'Marble bypassed the sealed gate');
      }
      if (!leader) leader=w.bodies.filter(b=>b.y>=2810).sort((a,b)=>b.y-a.y)[0]?.entry;
      if(w.time>8&&Math.round(w.time/w.dt)%24===0){
        const {gate,bumpers,jets}=w.obstacles();
        A.equal(bumpers.length,2);A.equal(jets.length,2);
        A.ok(gate[1][0]-gate[0][0]-22>2*w.bodies[0].r);
      }
      for(let i=last;i<w.arrivals.length;i++){
        const {entry,time}=w.arrivals[i];
        const b=w.bodies.find(x=>x.entry===entry);
        A.ok(!stamps.has(entry.id)&&b.oy<w.end&&b.y>=w.end);
        A.equal(b.arrival,time);A.ok(b.half>0&&b.half<time);
        A.ok(Math.abs((w.time-w.dt+(w.end-b.oy)/(b.y-b.oy)*w.dt)-time)<1e-9);
        if(i)A.ok(w.arrivals[i-1].time<=time);
        stamps.set(entry.id,time);
      }
      A.ok(w.camera>=0&&w.camera<=w.end);
      last=w.arrivals.length;
    }
    A.ok(w.done,'Stalled at '+n+' / '+seed);
    A.equal(w.arrivals.length,n);A.equal(stamps.size,n);A.equal(w.progress,1);
    A.equal(w.lock.entered,n);
    A.ok(w.lock.openAt-w.lock.start>=4.2-1e-8&&w.lock.openAt-w.lock.start<=7.5+1e-8);
    A.ok(w.arrivals[0].time>w.lock.openAt);
    if(firstIn!==w.arrivals[0].entry)remixes++;
    if(leader!==w.arrivals[0].entry)lateChanges++;
    boosts+=w.bodies.filter(b=>b.boost).length;
    const early=w.bodies.slice().sort((a,b)=>a.half-b.half);
    A.notEqual(early[0].half,Infinity);
    contacts+=w.bodies.reduce((s,b)=>s+b.snow,0);
    if(early[0].entry!==w.arrivals[0].entry)overtakes++;
    first+=w.arrivals[0].time;longest=Math.max(longest,w.time);tests++;finishers+=n;
    if(seed<=3){
      const replay=PartyGames.marble(config);
      let step=0;
      while(!replay.done&&replay.time<44){
        if(step++%83===0)replay.follow=step%n;
        replay.step();
      }
      A.deepEqual(replay.arrivals,w.arrivals,'Camera affected physical results');
      A.deepEqual(replay.bodies.map(b=>[b.half,b.snow]),w.bodies.map(b=>[b.half,b.snow]));
      replays++;
    }
  }
  firstTime.push([n,Number((first/runs).toFixed(2)),overtakes]);changes+=overtakes;
}
A.ok(remixes>0&&remixes<tests);
A.ok(boosts>0&&lateChanges>0&&lateChanges<tests);
A.ok(contacts>0&&changes>0&&changes<tests);
console.log('Alpine course',{tests,finishers,replays,changes,contacts,boosts,lateChanges,remixes,longest,firstTime});
