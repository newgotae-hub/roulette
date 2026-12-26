const assert=require('node:assert/strict');
const L=require('../assets/js/league-engine');
const order=n=>Array.from({length:n},(_,i)=>n-1-i);
let plans=0;
for(let n=2;n<=L.limit;n++)for(const legs of [1,2]){
  const draw=L.draw(order(n),legs);
  assert.equal(draw.matches.length,n*(n-1)/2*legs);
  assert.equal(draw.rounds.length,(n-1+n%2)*legs);
  const pair=new Map(),sides=Array(n).fill(0),byes=Array(n).fill(0);
  for(const round of draw.rounds){
    const present=new Set();
    for(const match of round.matches){
      assert.equal(match.round,round.number);
      const {a,b}=match;
      assert(!present.has(a)&&!present.has(b)&&a!==b);
      present.add(a);present.add(b);sides[a]++;sides[b]--;
      const key=[a,b].sort((a,b)=>a-b).join('-');
      if(round.leg===1){assert(!pair.has(key));pair.set(key,[a,b])}
      else assert.deepEqual(pair.get(key),[b,a]);
    }
    if(n%2===1){assert(!present.has(round.bye));byes[round.bye]++;present.add(round.bye)}
    else assert.equal(round.bye,null);
    assert.equal(present.size,n);
  }
  assert.equal(pair.size,n*(n-1)/2);
  assert(byes.every(k=>k===legs*(n%2)));
  assert(sides.every(k=>Math.abs(k)<=(legs===2?0:1)));
  for(let courts=1;courts<=16;courts++){
    const opt={courts,start:1425,minutes:17};
    const plan=L.schedule(draw,opt);
    const seen=new Set(),played=new Set();
    for(const r of plan.rounds)for(const m of r.matches){
      assert(m.court>=1&&m.court<=courts&&!seen.has(m.start+'-'+m.court));
      seen.add(m.start+'-'+m.court);
      assert(!played.has(m.number));
      played.add(m.number);
      assert.equal(m.a,draw.matches[m.number-1].a);
      assert.equal(m.b,draw.matches[m.number-1].b);
    }
    assert.equal(played.size,draw.matches.length);
    assert.equal(plan.end,opt.start+Math.ceil(Math.floor(n/2)/courts)*draw.rounds.length*opt.minutes);
    plans++;
  }
  const scores=Object.fromEntries(draw.matches.map((m,i)=>[m.number,[i%4,i%5]]));
  const stats=L.table(draw,scores);
  const total=key=>stats.rows.reduce((s,r)=>s+r[key],0);
  assert.equal(stats.completed,draw.matches.length);
  assert.equal(total('wins'),total('losses'));
  assert.equal(total('for'),total('against'));
  assert.equal(total('diff'),0);
  assert.equal(total('played'),2*draw.matches.length);
  assert(stats.rows.every(r=>r.played===(n-1)*legs&&r.points===r.wins*3+r.draws));
  const allTied=L.table(draw,Object.fromEntries(draw.matches.map(m=>[m.number,[0,0]])),2);
  assert(allTied.rows.every(r=>r.rank===1&&r.points===(n-1)*legs));
  if(n>2)assert.equal(L.qualifying(allTied.rows,2).needed,2);
}
assert.equal(L.time(60),'01:00');
assert.equal(L.time(1445),'00:05 (+1)');
assert.equal(L.time(2895),'00:15 (+2)');
assert.throws(()=>L.draw([0,0]));
assert.throws(()=>L.draw(order(33)));
assert.throws(()=>L.schedule(L.draw([0,1]),{start:600,minutes:0,courts:2}));
const league=L.draw([0,1,2]);
assert.deepEqual(league.rounds.map(r=>r.bye),[0,1,2]);
assert.deepEqual(L.table(league,{1:[2,0],2:[0,3],3:[1,1]}).rows.map(r=>[r.id,r.points,r.diff,r.rank]),[[0,4,3,1],[1,4,2,2],[2,0,-5,3]]);
assert.deepEqual(L.qualifying([{rank:1,id:1},{rank:2,id:2},{rank:2,id:0}],2),{fixed:[1],tied:[2,0],needed:1});
console.log('League:',plans,'venue plans, pair coverage, balanced sides, rest, ties, standings and cutoffs passed.');
