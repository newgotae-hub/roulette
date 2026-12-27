'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../assets/js/presentation-engine');
const labels=require('./presentation-copy.json');
const {asset,prefix,esc}=require('./event-page');
const {write}=require('../assets/js/pick-workbook');
const sample=P.initial(['007','A','A','=SUM(1,2)','Missing person'],[['private!'],['p2'],['p3'],['p4'],['p5']]);
const started=P.finish({...P.lock(sample,0),elapsed:61500,gap:20});
const active=P.attendance(started,[2,4]);
assert.equal(P.label(active,1),'2 · A');
async function test(){
  for(const lang of require('./legal-shared').ALL_LOCALES){
    const dir=prefix(lang)+'presentation-order/';
    const html=fs.readFileSync('.'+dir+'index.html','utf8');
    const t=JSON.parse(html.match(/id="ev-copy">(.+?)<\/script>/)[1]);
    const rtl=lang==='ar';
    for(const k of Object.keys(labels.ko)){
      assert.ok(t[k]&&!/undefined|�/.test(t[k]),lang+k);
      assert.equal(t[k].includes('{n}'),labels.ko[k].includes('{n}'),lang+k);
    }
    for(const id of ['pt-gap','pt-gap-seconds','pt-minutes','pt-seconds','pt-attendance','pt-people','pt-demo','pt-excel']){
      assert.equal(html.split('id="'+id+'"').length,2,lang+id);
    }
    for(const tag of ['pick-workbook','pick-presentation','presentation-engine']){
      assert.ok(html.includes(asset('/assets/js/'+tag+'.js')),lang);
    }
    assert(html.includes('href="'+dir+'#class-30" target="_blank" rel="noopener"'));
    for(const text of [t.demoText,t.attendance,t.transition,t.attendanceHint])assert(html.includes(esc(text)));
    assert.ok(t.exportError&&t.inputError);
    const data=P.report(active,t,rtl);
    const [turns,summary]=data.sheets;
    assert.deepEqual(turns.rows.map(r=>r[1]),['007','2 · A','=SUM(1,2)']);
    assert.equal(turns.rows[0][4],'01:01');assert.equal(turns.rows[0][5],'✓');
    assert.equal(summary.rows[0][3],'00:20');
    const zip=Buffer.from(await write(data).arrayBuffer()).toString('utf8');
    for(const required of ['sheet2.xml','00:20','=SUM(1,2)','007','rightToLeft="'+Number(rtl)+'"'])assert(zip.includes(required),lang);
    for(const hidden of ['private!','Missing person','3 · A','<f>'])assert(!zip.includes(hidden),lang);
  }
  console.log('Presentation reports: 18 languages, 2 sheets, absences, equal names, member privacy, text IDs and safe cell types.');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
