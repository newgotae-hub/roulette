const assert=require('node:assert/strict');
const {distribution,limits,measure,record}=require('../assets/js/outcome-model');
let checks=0;
for(const [kind,limit] of Object.entries(limits)){
  for(let n=1;n<=limit;n++){
    const m=distribution(kind,n),mid=(m.low+m.high)/2;
    assert.equal(m.ways.reduce((a,b)=>a+b),m.total);
    assert.deepEqual(m.ways.slice().reverse(),m.ways);
    assert.equal(m.ways.length,m.high-m.low+1);
    assert.equal(m.ways[0],1);
    assert.equal(m.ways.reduce((a,b,i)=>a+b*(m.low+i),0),m.total*mid);
    if(m.total<100000){
      const brute=m.ways.map(()=>0);
      for(let i=0;i<m.total;i++){
        let acc=0,x=i;
        for(let j=0;j<n;j++){acc+=x%m.faces;x=Math.floor(x/m.faces)}
        brute[acc]++;
      }
      assert.deepEqual(m.ways,brute);
    }
    for(let v=m.low;v<=m.high;v++){
      const a=measure(m,'eq',v,m.ways),b=measure(m,'le',v),c=measure(m,'ge',v);
      assert.equal(a.hits+b.hits+c.hits,m.total+2*a.hits);
      assert.equal(a.observed,a.hits);
      assert.equal(a.sampleSize,m.total);
      assert.equal(a.fraction[0]*m.total,a.fraction[1]*a.hits);
      assert.equal(a.probability,m.ways[v-m.low]/m.total);checks+=3;
    }
  }
}
const dice=distribution('dice',2),coin=distribution('coin',3);
assert.deepEqual(measure(dice,'eq',7).fraction,[1,6]);
assert.deepEqual(measure(dice,'eq',12).fraction,[1,36]);
assert.deepEqual(measure(dice,'ge',10).fraction,[1,6]);
assert.deepEqual(measure(coin,'eq',2).fraction,[3,8]);
assert.deepEqual(measure(coin,'ge',2).fraction,[1,2]);
assert.equal(distribution('dice',12).total,2176782336);
assert.equal(distribution('coin',20).total,1048576);
const counts=new Map();
for(const rolls of [[6,1],[3,5],[1],[1,1],[2,6]])record('dice',{rolls},counts);
assert.equal(measure(dice,'eq',8,counts.get(2)).observed,2);
assert.equal(measure(dice,'le',7,counts.get(2)).sampleSize,4);
assert.equal(record('dice',{rolls:[1,7]},counts),undefined);
const coins=new Map();
record('coin',{heads:1,tails:2},coins);
record('coin',{heads:3,tails:0},coins);
assert.equal(measure(coin,'ge',2,coins.get(3)).observed,1);
assert.throws(()=>distribution('dice',13));
assert.throws(()=>measure(coin,'eq',4));
console.log('Dice and coin:',checks,'exact comparisons, direct enumeration of small sets, sums and separate live buckets passed.');
