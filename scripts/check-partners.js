'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const P=require('../assets/js/partner-plan');
const {ALL_LOCALES}=require('./legal-shared'),{esc,prefix,asset}=require('./event-page');
const copy=require('./partner-copy.json'),book=require('../assets/js/pick-workbook');
let layouts=0,rounds=0,edges=0,participants=0;
const range=n=>Array.from({length:n},(_,i)=>i);
for(let n=2;n<=P.max;n++)for(const trio of [false,true]){
  const limit=P.limit(n,trio);
  const ids=range(n).map(i=>(n+1-i)%n);
  const all=P.build(ids,limit,trio),stats=P.stats(all,n);
  assert.equal(all.length,limit);
  assert.equal(stats.repeat,0);
  const distinct=new Set(),observers=new Set(),three=trio&&n%2;
  const pairCount=three?(n-3)/2+3:Math.floor(n/2);
  const uses=Array(n).fill(0),counts=Array(n).fill(0);
  for(const row of all){
    const taken=new Set();
    assert.equal(row.filter(g=>g.length===3).length,Number(!!three));
    assert.equal(row.filter(g=>g.length===1).length,Number(!trio&&n%2===1));
    for(const g of row){
      assert.ok(g.length>=1&&g.length<=3);
      if(g.length===1){assert.ok(!observers.has(g[0]));observers.add(g[0])}
      for(const id of g){
        assert.ok(!taken.has(id)&&id>=0&&id<n);
        taken.add(id);participants++;
        if(g.length===3)uses[id]++;
        for(const peer of g)if(id<peer){
          const key=id*n+peer;
          assert.ok(!distinct.has(key),'repeated pair in '+n);
          distinct.add(key);counts[id]++;counts[peer]++;edges++;
        }
      }
    }
    if(three&&n!==7)assert.ok(Math.max(...uses)-Math.min(...uses)<=1);
    assert.equal(taken.size,n);
    rounds++;
  }
  assert.deepEqual(uses,stats.thirds);
  assert.deepEqual(counts,stats.partners);
  assert.equal(distinct.size,pairCount*limit);
  assert.equal(stats.unique,distinct.size);
  if(!three)assert.ok(stats.partners.every(c=>c===n-1));
  assert.equal(P.meetings(all,1).length,limit);
  for(const k of new Set([1,Math.ceil(limit/2),Math.max(1,limit-1)]))
    assert.deepEqual(P.build(ids,k,trio),all.slice(0,k));
  assert.throws(()=>P.build(ids,limit+1,trio));
  layouts++;
}
for(const n of [0,1,201,2.3,null,'20'])assert.equal(P.limit(n,true),0);
assert.equal(P.limit(5,true),1);
assert.throws(()=>P.build([0,0],1));
assert.throws(()=>P.build([0,3],1));
assert.throws(()=>P.build([0,1],0));
const sample=range(11);
assert.equal(P.stats(P.build(sample,3,true),11).unique,21);
assert.equal(P.stats(P.build(sample,3,false),11).unique,15);
const labels=['001','미소','미소','미소 (02)','=SUM(1,2)','Team 3','a&b','<c>','J', 'K','Jo'];
assert.equal(new Set(P.labels(labels,false)).size,labels.length);
const frame={created:5,roster:labels};
assert.deepEqual(P.receive(frame,90005),labels);
for(const forged of [null,{...frame,created:7},{...frame,roster:['one']},{...frame,roster:['A','\t']},{...frame,roster:['A','B\nC']},{...frame,roster:['z',1]}])
  assert.equal(P.receive(forged,6),null);
assert.equal(P.receive(frame,90006),null);
assert.equal(P.receive(frame,NaN),null);
const path='/en/guides/classroom-random-picker/';
const carry={...frame,version:1,path,trio:true,rounds:3,cursor:2,person:1,private:true,order:sample,minutes:0.5};
const resumed=P.resume(carry,90005,path);
assert.deepEqual(resumed.drawn.rows,P.build(sample,3,true));
assert.ok(resumed.private&&resumed.person===1&&resumed.cursor===2&&resumed.minutes===0.5);
assert.equal(P.resume(carry,90006,path),null);
assert.equal(P.resume(carry,10,path+'x'),null);
for(const change of [{person:11},{version:2},{cursor:-1},{order:[0,1,2]},{rounds:6},{order:sample.map(()=>0)}])
  assert.equal(P.resume({...carry,...change},9,path),null);
const files=['js/random.js','js/pick-workbook.js','js/partner-plan.js','js/pick-partners.js','js/pick-paste.js','js/pick-columns.js','css/partners.css','css/pick-columns.css','css/guide-practice.css'];
const read=path=>fs.readFileSync('.'+path+'index.html','utf8');
for(const lang of ALL_LOCALES){
  const base=prefix(lang),topic='guides/classroom-random-picker/',s=read(base+topic),t=copy[lang];
  assert.ok(read(base+'guides/').includes(esc(t.title)),lang);
  assert.ok(read(base+'team-generator/').includes('href="'+base+topic+'#pairs"'),lang);
  for(const file of files)assert.ok(s.includes(asset('/assets/'+file)),lang+' '+file);
  assert.ok(s.includes('<title>'+esc(t.title)+' | Randomly Pick</title>')&&s.includes(esc(t.lesson)));
  assert.ok(s.includes('data-lab="classroom-random-picker"'));
  const drawCount=require('./wheel-count-copy.json')[lang].people.drawCount;
  const student=require('./guide-wheel-links.json')[lang][0];
  assert.ok(s.includes('data-class-plan="'+esc(drawCount)+'" href="'+base+'student-picker/"><span>'+esc(student)+'</span>'),lang);
  assert.ok(s.includes(asset('/assets/js/guide-examples.js'))&&s.includes(asset('/assets/css/guide-wheel-links.css')),lang);
  for(const k of ['rp-sheet-dialog','pr-count','pr-odd','pr-names','pr-next','pairs','pr-private','pr-clock','pr-xlsx','pr-cancel'])
    assert.equal(s.split('id="'+k+'"').length,2,lang+' '+k);
  const text=JSON.parse(s.match(/id="pr-copy">(.+?)<\/script>/)[1]);
  assert.ok(Object.values(text).every(v=>typeof v==='string'&&v));
  for(const k of ['group','round'])assert.ok(text[k].includes('{n}'));
  const all=P.build(sample,3,true),pub=P.sheet(all,labels,-1,true,text);
  assert.equal(pub.rows.length,15);
  assert.equal(pub.columns.length,5);
  assert.ok(!JSON.stringify(pub).includes('미소'));
  assert.ok(!JSON.stringify(pub).includes('=SUM'));
  for(const id of sample){
    const mine=P.sheet(all,labels,id,false,text);
    assert.equal(mine.rows.length,3);
    assert.ok(mine.rows.every((r,i)=>r.includes(P.labels(labels,false)[id])&&r[0]===i+1));
  }
  const current=P.sheet(all,labels,-1,true,text,2);
  assert.deepEqual(current.rows,pub.rows.slice(-5));
  assert.ok(book.write(pub).size>1000);
}
console.log('Partner rotations, personal sheets, anonymous exports and full-prefix checks',{layouts,rounds,participants,edges,locales:ALL_LOCALES.length});
