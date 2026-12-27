'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {asset,prefix}=require('./event-page');
const {ALL_LOCALES:langs}=require('./legal-shared');
const P=require('../assets/js/draw-prizes'),R=require('../assets/js/record-sheet');
const book=require('../assets/js/pick-workbook');
const read=f=>fs.readFileSync(f,'utf8');
const w={};
vm.runInNewContext(read('assets/js/pick-paste.js'),{window:w,document:{documentElement:{lang:'ko'}}});
const {rows}=w.RPickPaste;
const sample=(name='A',count=1)=>({name,count});
const invalid=[undefined,null,[],[{}],Array(41).fill(sample()),[sample('  ')],[sample('a\nb')],[sample('x'.repeat(32768))],
  ...['-1','-0',-5,'',0,'0.4',3.2,'+3','4e1','1/2','10,000',Number.MAX_SAFE_INTEGER+1,'兩','\t',null,false].map(v=>[sample('a',v)])];
for(const d of invalid)assert.equal(P.validate(d,10).error,'invalid');
for(const text of ['X\t3\tz','A','\n','A\t2\nB\t1\t3','B\t1\n'.repeat(41)])
  assert.equal(P.fromTable(rows(text),false),null);
const quote=P.fromTable(rows('Prize\tQty\r\n\r\n"Tea ""hot"""\t１\r\nA\t٣\r\nB\t๒\r\nC\t५\r\nD\t۴\r\n'),true);
assert.equal(quote[0].name,'Tea "hot"');
assert.equal(P.validate(quote,15).total,15);
assert.equal(P.validate(quote,14).error,'short');
assert.equal(P.validate([sample('Free',10000)],10000).tiers[0].count,10000);
const tsv=(matrix)=>matrix.map(row=>row.map(v=>/["\t\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v).join('\t')).join('\r\n');
const ledgers=langs.map(l=>JSON.parse(read('.'+prefix(l)+'guides/winner-records/index.html').match(/id="rec-copy">(.+?)<\/script>/)[1]));
const history=[{time:'09:01',prize:'=2+2',results:['004']},{time:'09:06',prize:'Tea "hot"',results:['<다온>','001','=1+1']},
  {time:'09:10',prize:'',results:['006']}];
const lotto=read('assets/js/lotto.js'),i18n=vm.runInNewContext(lotto.slice(lotto.indexOf('const i18n ='),lotto.indexOf('const LANG_OPTIONS'))+'\ni18n');
let cases=0,paths=0;
for(const l of langs){
  const html=read('.'+prefix(l)+'luckydraw/index.html');
  const t=JSON.parse(html.match(/id="pdraw-labels">(.+?)<\/script>/)[1]);
  assert.equal(t.lang,l);
  for(const id of ['open','apply','excel','dialog','replace','text','sheet','progress','status','help'])
    assert.equal(html.split('id="pdraw-'+id+'"').length,2);
  for(const url of ['js/pick-workbook.js','js/draw-prizes.js','js/lotto.js','css/draw-prizes.css'])
    assert.equal(html.split(asset('/assets/'+url)).length,2);
  assert(html.indexOf('draw-prizes.js')<html.indexOf('/lotto.js'));
  assert.equal(t.columns.length,5);
  assert(t.columns.every(Boolean));
  assert(html.includes('id="faq3-a"')&&i18n[l].faq3A.includes('Excel')&&i18n[l].faq3A.includes('CSV'));
  if(l!=='en')assert(!html.includes('Click Me!')&&!html.includes('Total Balls (1~100)')&&!html.includes('How do I save the history?'));
  for(let left=1;left<=100;left++){
    const def=P.validate(P.example(t,left),left);
    assert.equal(def.total,Math.min(4,left));
    for(const n of [1,2,4,10,40]){
      const plan=Array.from({length:n},(_,i)=>sample(t.prize+(i+1),1+((i+left)%3)));
      const count=plan.reduce((a,r)=>a+r.count,0);
      const result=P.validate(plan,left);
      assert.equal(result.total,count);
      if(count>left)assert.equal(result.error,'short');
      else{assert.deepEqual(result.tiers,plan);assert.notStrictEqual(result.tiers[0],plan[0])}
      cases++;
    }
  }
  const data=P.workbook(history,t);
  assert.equal(data.sheets.length,2);assert.equal(data.sheets[0].rtl,l==='ar');
  assert.deepEqual(data.sheets[1].rows.map(r=>r[3]),[1,3,1]);assert(book.write(data).size>3000);
  const from=rows(tsv([data.sheets[0].columns,...data.sheets[0].rows]));
  for(const target of ledgers){assert.deepEqual(R.parse(from,target),P.entries(history));paths++}
}
console.log('Prize plans:',cases,'validity checks,',invalid.length,'invalid cases,',paths,'ledger language pairs,',langs.length,'workbooks');
