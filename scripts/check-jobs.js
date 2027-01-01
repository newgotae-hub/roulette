'use strict';
const J=require('../assets/js/jobs-engine');
const assert=require('node:assert/strict');
const roster=n=>J.range(n).map(i=>'Student '+(i+1));
const init=(n=12,r=3)=>J.initial(roster(n),roster(r),'2024-02-28');
let configs=0,prefixes=0;
for(let n=1;n<=J.limit;n++){
  for(let r=1;r<=Math.min(n,J.maxJobs);r++){
    const s=init(n,r);
    s.order.reverse();
    const all=J.rotation({...s,days:n+1});
    assert.deepEqual(all[0],all[n]);
    const totals=Array(n).fill(0),visits=s.order.map(()=>new Set());
    for(let i=0;i<n;i++){
      const row=all[i];
      assert.equal(new Set(row).size,r);
      row.forEach((id,job)=>{
        assert.ok(!visits[id].has(job));
        visits[id].add(job);
        totals[id]++;
      });
      assert.ok(Math.max(...totals)-Math.min(...totals)<=1);
      prefixes++;
    }
    assert.ok(visits.every(jobs=>jobs.size===r));
    const start={...s,days:Math.min(37,n),skip:['2024-03-01']};
    const next=J.advance(start);
    assert.deepEqual(J.build(start).rows.concat(J.build(next).rows),J.rotation({...s,days:start.days*2}));
    assert.deepEqual(J.read(JSON.parse(JSON.stringify(start))),start);
    configs++;
  }
}
const s=init(),h={...s,days:3,skip:['2024-02-29','2024-03-01']};
assert.deepEqual(J.dates(h),['2024-02-28','2024-03-04','2024-03-05']);
assert.deepEqual(J.dates({...h,week:[0]}),['2024-03-03','2024-03-10','2024-03-17']);
assert.deepEqual(J.build(h).rows,J.build({...h,skip:[]}).rows);
assert.deepEqual(J.dates({...h,start:'2026-12-31',week:[5,6,0],skip:['2027-01-01']}),['2027-01-02','2027-01-03','2027-01-08']);
assert.equal(J.dates({...h,start:'2023-02-29'}),null);
assert.equal(J.build({...s,days:60,week:[2]}).calendar.length,60);
const swapped=J.swap(s,0,3);
assert.deepEqual(J.build(swapped).rows[0],[3,1,2]);
assert.deepEqual(J.build(swapped).totals,J.build(s).totals);
assert.deepEqual(J.swap(swapped,0,3),s);
assert.equal(J.swap(s,0,13),null);
assert.equal(J.swap(s,1,13),null);
assert.ok(J.swap(s,1,0));
const teams=J.initial(['Blue','Blue'],['A','B'],'2026-12-25',[['Kim','Kim'],['Test']],false);
assert.equal(J.read(teams).teams[1][0],'Test');
for(const bad of [{names:[]},{roles:[' ']},{roles:roster(9)},{days:0},{week:[]},{week:[1,1]},{week:[7]},
  {week:[true]},{start:'2026-04-31'},{skip:['2025-02-29']},{skip:[null]},{offset:null},{offset:12},{offset:-1},
  {order:s.order.map(i=>i||false)},{order:[]},{teams:['bad']},{days:61},{changes:[[1,null]]},{changes:[[1,0]]},
  {changes:[[0,1],[1,1]]},{changes:[[0,0],[0,0]]},{changes:[[0,1],[13,0]]},{changes:[[9999,0]]},{changes:{}},
  {names:['A','B'],order:[0,1]},{names:roster(201),order:J.range(201)}])assert.equal(J.read({...s,...bad}),null,JSON.stringify(bad));
const presets=require('./duty-presets.json');
const {ALL_LOCALES}=require('./legal-shared');
assert.deepEqual(Object.keys(presets).sort(),[...ALL_LOCALES].sort());
for(const [locale,p] of Object.entries(presets)){
  for(const value of Object.values(p).flat())assert(value.trim(),locale);
  for(const [key,n] of [['clean',4],['exam',3]]){
    assert.equal(J.presetRoles(key,n-1,p),null);
    const roles=J.presetRoles(key,n,p);
    assert.equal(new Set(roles).size,n);
    const sample={...init(),roles,preset:key};
    assert.deepEqual(J.read(sample),sample);
    assert.deepEqual(J.build(sample).rows,J.build(init(12,n)).rows);
  }
  for(const invalid of [0,1,9,200])assert.equal(J.presetRoles('lunch',invalid,p),null);
  for(let n=2;n<=J.maxJobs;n++){
    const roles=J.presetRoles('lunch',n,p);
    const sample={...init(n),days:n,roles,preset:'lunch'};
    sample.order.reverse();
    const rows=J.build(sample).rows;
    assert.equal(new Set(roles).size,n);
    assert.equal(new Set(rows.map(row=>row[0])).size,n);
    assert.deepEqual(J.read(sample),sample);
    assert.equal(J.read({...sample,roles:null}),null);
    assert.equal(J.read({...sample,roles:roles.slice(1)}),null);
    assert.deepEqual(J.build(J.advance(sample)).rows,rows);
  }
}
console.log('Duty templates:',ALL_LOCALES.length,'languages, cleaning, exam supervision and 2–8 lunch groups.');
console.log('Duties:',configs,'roster/job combinations,',prefixes,'prefixes, date exclusions, rotation carry-over, swaps and file validation.');
