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
