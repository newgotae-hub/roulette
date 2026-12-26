'use strict';
const assert=require('node:assert/strict');
const P=require('../assets/js/pools-engine'),B=require('../assets/js/bracket-engine');
const roster=n=>P.range(n).map(i=>'Team '+(i+1));
let checks=0,fixtures=0,ties=0;
for(let groups=2;groups<=8;groups++){
  for(const qualify of [1,2]){
    const {seeds,slots}=P.playoff(groups,qualify);
    const actual=B.firstRound(P.range(groups*qualify),true).map(id=>id===null?null:seeds[id]);
    assert.deepEqual(actual,slots);
    assert.equal(seeds.length,groups*qualify);
    for(let g=0;g<groups;g++){
      const first=slots.findIndex(q=>q?.g===g&&q.place===1);
      assert.ok(first>=0);
      if(qualify===1)continue;
      const second=slots.findIndex(q=>q?.g===g&&q.place===2);
      assert.ok(second>=0);
      assert.notEqual(first<slots.length/2,second<slots.length/2);
    }
    for(let i=0;i<slots.length;i+=2)assert.notEqual(slots[i]?.g,slots[i+1]?.g);
  }
}
assert.deepEqual(P.distribute(12,4,'seed'),[0,1,2,3,7,6,5,4,8,9,10,11]);
for(let n=4;n<=P.limit;n++)for(let groups=2;groups<=P.maxPools(n);groups++){
  for(const mode of ['list','seed','draw']){
    const s={...P.initial(roster(n)),groups,mode,start:1436,minutes:7,qualify:n%2?1:2};
    s.order=P.distribute(n,groups,mode,list=>list.reverse());
    const d=P.draw(s),ids=d.pools.flatMap(p=>p.ids),sizes=d.pools.map(p=>p.ids.length);
    assert.ok(Math.max(...sizes)-Math.min(...sizes)<=1&&Math.min(...sizes)>=2);
    assert.deepEqual(ids.slice().sort((a,b)=>a-b),P.range(n));
    const matches=d.pools.reduce((v,p)=>v+p.ids.length*(p.ids.length-1)/2,0);
    assert.equal(matches,d.matches.length);
    const pairs=new Set(d.matches.map(m=>[m.a,m.b].sort((a,b)=>a-b).join(',')));
    assert.equal(pairs.size,matches);
    for(const m of d.matches){
      assert.ok(m.a!==m.b&&d.pools[m.g].ids.includes(m.a)&&d.pools[m.g].ids.includes(m.b));
      s.values[m.key]=m.a<m.b?['2','0']:['1','3'];
    }
    const stats=P.summary(d,s);
    assert.equal(stats.completed,matches);
    assert.ok(stats.ready);
    assert.equal(new Set(stats.qualifiers).size,groups*s.qualify);
    for(const [g,p] of d.pools.entries()){
      const table=stats.tables[g];
      assert.deepEqual(table.rows.map(t=>t.id),p.ids.slice().sort((a,b)=>a-b));
      assert.ok(table.rows.every(r=>r.played===p.ids.length-1));
      assert.equal(table.places[0].picked,Math.min(...p.ids));
    }
    for(const courts of [1,2,4,16]){
      const plan=P.schedule(d,{...s,courts}),seen=new Set(),places=new Set(),order=new Set();
      let latest=-1;
      for(const {matches:list} of plan.rounds)for(const m of list){
        assert.ok(m.start>=latest);latest=m.start;
        assert.ok(m.court>=1&&m.court<=courts);
        for(const id of [m.a,m.b]){
          const key=m.start+':'+id;
          assert.ok(!seen.has(key));seen.add(key);
        }
        const pair=m.start+':'+m.court;
        assert.ok(!places.has(pair));places.add(pair);order.add(m.key);fixtures++;
      }
      assert.equal(plan.end,latest+7);
      assert.equal(order.size,matches);
    }
    assert.deepEqual(P.read(JSON.parse(JSON.stringify(s))),s);
    if(mode==='seed'){
      s.qualify=2;
      for(const m of d.matches)s.values[m.key]=['0','0'];
      const tied=P.summary(d,s);
      assert.equal(tied.completed,matches);assert.ok(!tied.ready);
      for(const p of d.pools){
        const [first,second]=p.ids.slice().reverse();
        const choices=s.choices;
        choices[P.key(p.g,1)]=first;
        if(p.ids.length>2)choices[P.key(p.g,2)]=second;
        const ranked=P.standings(p,s);
        assert.deepEqual(ranked.places.map(x=>x.picked),[first,second]);
        ties++;
      }
      assert.ok(P.summary(d,s).ready);assert.deepEqual(P.read(s),s);
    }
    checks++;
  }
}
const example={...P.initial(roster(12)),groups:3,courts:3,minutes:12};
const sample=P.draw(example);
assert.equal(sample.matches.length,18);
assert.equal(P.schedule(sample,example).end,612);
const a=P.initial(['A','A','B','C'],[['a'],['b'],['c'],['d']]);
const d=P.draw(a);
a.values[d.matches[0].key]=['','1'];
assert.equal(P.summary(d,a).completed,0);
assert.deepEqual(P.read(a),a);
for(const bad of [{teams:[['x']]},{order:[0,1,0,2]},{groups:3},{groups:1},{qualify:3},{names:roster(65)},
  {courts:0},{start:1440},{choices:{'0:1':2}},{choices:{'4:1':0}},{minutes:0},{values:{'0:1':['10','A']}},
  {values:{'0:1':['2',1]}},{values:{'1:2':['2','1']}},{mode:'x'},{names:['a','b','c','']}])assert.equal(P.read({...a,...bad}),null);
console.log('Group stage:',checks,'draws,',fixtures,'court/slot allocations,',ties,'tied tables. Cross-group finals, save validation and byes verified.');
