'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {plan,parse,clock,announce,workbook}=require('../assets/js/raffle-schedule');
const copy=require('./runplan-copy.json'),{prefix,esc}=require('./event-page');
const sample={entries:60,seconds:20,start:'14:00',tiers:[['A',1,1],['B',3,2]]};
assert.deepEqual(parse([['title','w','a'],[' A ','01','1'],['B','3','2']],true),sample.tiers);
assert.deepEqual(parse([['A','3'],['B','1','']]),[['A',3,0],['B',1,0]]);
for(const bad of [[],[['A']],[['A','-1','0']],[['A','1','1.2']],[['A','1','2','3']],[['','2','0']],[['A','2e2']],Array(13).fill(['A','1'])]){
  assert.equal(parse(bad),null);
}
for(const patch of [{start:'24:00'},{start:'9:00'},{seconds:0},{seconds:601},{seconds:1.5},{entries:10001},{entries:0},
  {tiers:[]},{tiers:[[' ',1,0]]},{tiers:[['B',0,1]]},{tiers:[['B',2,-1]]},{tiers:[['B',0.5,3]]}]){
  assert.equal(plan({...sample,...patch}),null);
}
const samplePlan=plan(sample);
assert.equal(clock(samplePlan.finish),'14:01:20');
assert.equal(clock(samplePlan.last),'14:02:20');
assert.equal(samplePlan.left,53);
assert.equal(plan({...sample,entries:6}).left,-1);
assert.equal(announce(plan({...sample,entries:6}),copy.en),'');
assert.equal(clock(plan({...sample,start:'23:59'}).last),'+1 00:01:20');
assert.equal(clock(plan({...sample,start:'23:59',entries:10000,tiers:[['A',10000,0]],seconds:600}).last),'+70 10:39:00');
let checks=0;
for(let n=1;n<=12;n++){
  for(const start of ['00:00','07:45','14:00','23:50','23:59']){
    for(const seconds of [1,20,45,60,180,600]){
      for(let k=0;k<12;k++){
        const tiers=Array.from({length:n},(_,i)=>['A'+i,(i+1)*(k+1),i*k%5]);
        const result=plan({entries:10000,tiers,start,seconds});
        const begin=Date.parse('2026-10-01T'+start+':00Z');
        const expected=count=>{
          const time=new Date(begin+count*seconds*1000),day=time.getUTCDate()-1;
          return (day?'+'+day+' ':'')+time.toISOString().slice(11,19);
        };
        let a=0,b=0;
        for(const row of result.rows){
          assert.equal(clock(row.early),expected(a));
          assert.equal(clock(row.late),expected(b));
          a+=row.w;b+=row.w+row.a;
          assert.equal(clock(row.finish),expected(a));assert.equal(clock(row.last),expected(b));
        }
        assert.equal(result.wins,a);
        assert.equal(result.left,10000-b);
        assert.equal(clock(result.last),expected(b));checks++;
      }
    }
  }
}
for(const lang of require('./legal-shared').ALL_LOCALES){
  const base=prefix(lang),t=copy[lang];
  const index=fs.readFileSync('.'+base+'guides/index.html','utf8');
  const page=fs.readFileSync('.'+base+'guides/event-draw-checklist/index.html','utf8');
  const records=fs.readFileSync('.'+base+'guides/winner-records/index.html','utf8');
  assert(index.includes(esc(t.title))&&index.includes(esc(t.intro)),lang+' directory');
  assert(page.includes('id="run-check"')&&page.includes('href="#run-check"')&&page.includes('id="runplan"'),lang+' checklist');
  assert(page.includes(base+'guides/winner-records/#records')&&records.includes(base+'guides/event-draw-checklist/'),lang+' links');
  assert(page.includes('14:02:20')&&page.includes('14:01:20'),lang+' example');
  const words=announce(samplePlan,t);
  assert(words.includes('60')&&words.includes('4')&&!words.includes('{')&&words.includes(t.altScript));
  assert(!announce(plan({...sample,tiers:[['A',1,0]]}),t).includes(t.altScript));
  const d=JSON.parse(page.match(/id="run-copytext">(.+?)<\/script>/)[1]);
  const xlsx=workbook(samplePlan,d,lang==='ar');
  assert(xlsx.columns.every(Boolean)&&xlsx.rows.length===2&&xlsx.rows[1][4]==='14:02:20');
}
console.log('Raffle schedules:',checks,'plans across midnight, 18 scripts, XLSX, checklist and localized guide links');
