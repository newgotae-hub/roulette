const assert=require('node:assert/strict');
const {limit,firstRound,build,record}=require('../assets/js/bracket-engine');
const range=n=>Array.from({length:n},(_,id)=>id);
assert.throws(()=>build([0]));
assert.throws(()=>build(range(limit+1)));
assert.throws(()=>build([0,0]));
assert.throws(()=>build([NaN,1]));
assert.deepEqual(firstRound(range(8),true),[0,7,3,4,1,6,2,5]);
assert.deepEqual(firstRound(range(5)),[0,null,1,2,3,null,4,null]);
assert.deepEqual(firstRound(range(6),true),[0,null,3,4,1,null,2,5]);
let runs=0;
for(let n=2;n<=limit;n++)for(const seed of [false,true])for(const bronze of [false,true]){
  const ids=range(n);
  if(n%2)ids.reverse();
  const start=build(ids,seed,bronze),byes=2**Math.ceil(Math.log2(n))-n;
  assert.equal(start.byes,byes);
  assert.equal(start.count,n-1+Number(bronze&&n>=4));
  assert.equal(start.played,0);
  assert.deepEqual(start.matches.filter(m=>!m.bye).map(m=>m.label),range(start.count).map(i=>i+1));
  const entrants=start.rounds[0].flatMap(m=>m.pair).filter(id=>id!==null);
  assert.deepEqual([...entrants].sort((a,b)=>a-b),range(n));
  if(!seed)assert.deepEqual(entrants,ids);
  if(seed)assert.deepEqual(new Set(start.matches.filter(m=>m.bye).map(m=>m.winner)),new Set(ids.slice(0,byes)));
  let board=start;
  for(let i=0;i<board.matches.length;i++){
    const match=board.matches[i];
    if(match.bye){assert.notEqual(match.winner,null);assert.throws(()=>record(board,i+1,0));continue}
    assert(match.ready);
    assert.notEqual(match.pair[0],match.pair[1]);
    const choice=(i+n)%2;
    board=build(ids,seed,bronze,record(board,i+1,choice,choice?[0,1]:[3,2]));
  }
  assert.equal(board.played,board.count);
  assert(ids.includes(board.champion));
  const eliminated=board.matches.filter(m=>!m.third&&!m.bye).map(m=>m.loser);
  assert.equal(new Set([...eliminated,board.champion]).size,n);
  if(board.third){
    assert(![board.champion,board.final.loser].includes(board.third.winner));
    const semi=board.rounds.at(-2)[0];
    const updated=build(ids,seed,true,record(board,semi.number,1-board.results[semi.number].choice));
    assert.equal(updated.champion,null);
    assert.equal(updated.third.winner,null);
    assert.equal(updated.played,board.played-2);
  }
  const first=board.rounds[0].find(m=>!m.bye);
  const cleared=build(ids,seed,bronze,record(board,first.number,null));
  assert.equal(cleared.champion,null);
  assert.equal(cleared.played,board.played-board.rounds.length-Number(!!board.third));
  runs++;
}
const two=build([0,1]);
for(const wrong of [[-1,0],[9,10],[1,0.5],[10000,5],[NaN,1],[],{},''])assert.throws(()=>record(two,1,0,wrong));
assert.equal(build([0,1],false,false,record(two,1,0,[2,2])).champion,0);
assert.equal(build([0,1],false,false,record(two,1,1,[2,2])).champion,1);
assert.equal(build([0,1],false,false,{1:{a:0,b:1,choice:1,score:[200,1]}}).champion,null);
console.log('Single elimination:',runs,'complete tournaments from 2 to',limit,'with byes, scores, reversals and bronze.');

const {defaultPlan,validPlan,schedule,time}=require('../assets/js/bracket-engine');
const sample={...defaultPlan,rest:5};
assert.equal(time(schedule(build(range(8)),sample).end),'10:10');
assert.equal(time(schedule(build(range(8),false,true),sample).end),'10:10');
assert.equal(time(schedule(build(range(8),false,true),{...sample,solo:true}).end),'10:25');
assert.equal(time(schedule(build(range(6)),defaultPlan).end),'09:45');
assert.equal(time(schedule(two,{...sample,start:1439}).end),'00:14 (+1)');
assert.equal(time(2900),'00:20 (+2)');
for(const field of [{minutes:0},{minutes:361},{courts:0},{courts:17},{start:1440},{start:-1},{rest:181},{rest:-1},{solo:1},{minutes:1.5}]){
  assert(!validPlan({...defaultPlan,...field}));
  assert.throws(()=>schedule(two,{...defaultPlan,...field}));
}
let scheduled=0;
for(let n=2;n<=limit;n++)for(const bronze of [true,false]){
  const board=build(range(n),true,bronze);
  for(let courts=1;courts<=16;courts++)for(const solo of [true,false]){
    const {rows,end,slots}=schedule(board,{...sample,courts,solo});
    assert.equal(rows.length,board.count);
    assert.equal(new Set(rows.map(r=>r.match.number)).size,rows.length);
    assert.equal(new Set(rows.map(r=>[r.start,r.court].join('/'))).size,rows.length);
    let prev=-1,depth=0;
    for(const {match,court,start} of rows){
      assert(!match.bye&&court>=1&&court<=courts);
      assert(start>=prev);
      if(match.depth!==depth){
        assert(start>=prev+sample.minutes+sample.rest);
        depth++;
      }
      prev=start;
    }
    if(board.third)assert.equal(rows.at(-1).start-rows.at(-2).start,courts===1||solo?sample.minutes:0);
    assert.equal(end,prev+sample.minutes);
    assert.equal(end,sample.start+slots*sample.minutes+sample.rest*(board.rounds.length-1));
    scheduled++;
  }
}
console.log('Bracket schedules:',scheduled,'plans with rest, byes, medal matches, courts and rollover.');
