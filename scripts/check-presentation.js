const assert=require('node:assert/strict');
const P=require('../assets/js/presentation-engine');
const names=n=>Array.from({length:n},(_,i)=>'Team '+(i%8+1));
const original=P.initial(names(8));
assert.equal(P.plan(original).balance,-120);
const fitted={...original,duration:P.plan(original).fit};
assert.equal(fitted.duration,285);
assert.equal(P.time(P.plan(fitted).end),'09:45');
assert.equal(P.time(P.plan(fitted).rows[1].begin),'09:05:45');
assert.equal(P.span(285),'04:45');
assert.equal(P.span(-62),'−01:02');
assert.equal(P.time(89656),'00:54:16 (+1)');
assert.equal(P.time(172800),'00:00 (+2)');
assert.equal(P.plan({...original,budget:120,gap:120}).fit,-90);
assert.equal(P.plan(P.initial(['Solo'])).balance,2400);
const demo=P.classroom();
assert.equal(P.span(demo.gap),'00:20');
assert.equal(P.plan(demo).fit,50);
assert.equal(P.plan(demo).balance,20);
assert.equal(P.time(P.plan(demo).end),'09:39:40');
assert.equal(P.rearrange(demo,order=>order.reverse()).order[0],0);
assert.deepEqual(P.read(JSON.parse(JSON.stringify(demo))),demo);
const legacy={...original};delete legacy.absent;
assert.deepEqual(P.read(JSON.parse(JSON.stringify(legacy))),original);
for(const [absent,order] of [[[1],[1,2,3,4,5,6,7]],[[1,1],[0,2,3,4,5,6]],[[0],[1,2,3]],[[8],[0,1,2,3,4,5,6]],[[0,1,2,3,4,5,6,7],[]]]){
  assert.equal(P.read({...original,absent,order}),null);
}
assert.equal(P.read({...original,absent:[7],order:original.order.slice(0,7),locked:[7]}),null);
assert.equal(P.read({...original,absent:[7],order:original.order.slice(0,7),done:Array(8).fill(0)}),null);
let cases=0;
for(let n=1;n<=P.limit;n++){
  const list=names(n),s=P.initial(list,list.map(name=>[name,name+' 2']));
  for(const gap of [0,1,20,32,59,60,90,300,1799,1800])for(const duration of [1,60,285,301,5400]){
    const x={...s,gap,duration,start:23*3600+59*60};
    const plan=P.plan(x);
    assert.deepEqual(P.read(JSON.parse(JSON.stringify(x))),x);
    assert.equal(plan.end,x.start+n*duration+(n-1)*gap);
    assert.equal(plan.balance,x.budget-(plan.end-x.start));
    for(let i=1;i<n;i++)assert.equal(plan.rows[i].begin,plan.rows[i-1].end+gap);
    if(plan.fit>0){
      const balance=P.plan({...x,duration:plan.fit}).balance;
      assert.ok(balance>=0);
      if(plan.fit<5400)assert.ok(balance<n);
    }
    cases++;
  }
  if(n>1){
    const drop=Array.from({length:n},(_,i)=>i).filter(i=>i%2===1);
    const active=P.attendance(P.lock(s,0),drop);
    assert.equal(P.plan(active).rows.length,n-drop.length);
    assert.deepEqual(P.read(JSON.parse(JSON.stringify(active))),active);
    assert.equal(P.rearrange(active,ids=>ids.reverse()).order[0],0);
    const resumed=P.attendance(active,[]);
    assert.equal(resumed.order.length,n);
    assert.deepEqual(resumed.order,[...active.order,...drop]);
    assert.deepEqual(P.read(resumed),resumed);
    assert.equal(P.attendance({...s,elapsed:2},[0]),null);
    assert.equal(P.attendance(P.finish(s),[0]),null);
    assert.equal(P.attendance(s,[n]),null);assert.equal(P.attendance(s,[1,1]),null);
    assert.equal(P.attendance(s,s.order),null);
    if(n>2){
      const early=P.finish({...s,elapsed:39884});
      const off=P.attendance(early,[1]);
      assert.equal(off.done[0],39884);
      assert.equal(off.order[1],2);
      assert.equal(P.read(off).absent[0],1);
      assert.deepEqual(P.attendance(off,[]).order.slice(-1),[1]);
    }
  }
  const pivot=Math.floor(n/2);
  let a=P.lock(s,pivot);
  const b=P.rearrange(a,ids=>ids.reverse());
  assert.equal(b.order[pivot],pivot);
  assert.equal(new Set(b.order).size,n);
  assert.deepEqual(P.read(JSON.parse(JSON.stringify(b))),b);
  if(n>=3){
    const moved=P.move(b,0,1);
    assert.equal(moved.order[pivot],pivot);
    assert.equal(moved.order[pivot===1?2:1],b.order[0]);
    assert.deepEqual(P.move(moved,pivot,1),moved);
  }
  a=P.finish({...b,elapsed:1204});
  if(n>1)a={...a,elapsed:9999};
  const c=P.rearrange(a,ids=>ids.reverse());
  assert.deepEqual(c.order.slice(0,2),b.order.slice(0,2));
  assert.deepEqual(c.done,[1204]);
  assert.ok(P.read(c));
  for(let j=1;j<n;j++)a=P.finish(a);
  assert.equal(a.done.length,n);
  assert.equal(P.finish(a),a);
  assert.deepEqual(P.restart(a),b);
  assert.deepEqual(P.lock(b,pivot).locked,[]);
}
for(const invalid of [null,false,{}, {names:[]},{...original,order:[1,1]}, {...original,locked:[8]},
  {...original,teams:[[]]}, {...original,duration:0}, {...original,start:78009}, {...original,budget:20000},
  {...original,elapsed:-1}, {...original,done:[0,-1]}, {...original,gap:-1},{...original,gap:1801},{...original,gap:1.1},{...original,gap:"20"}, P.initial(names(201))])assert.equal(P.read(invalid),null);
console.log('Presentation:',cases,'timetables, movable and pinned turns, clock rollover, time fitting, pause/resume and invalid files passed.');
