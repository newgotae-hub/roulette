'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),vm=require('node:vm');
const {asset,prefix}=require('./event-page');
const {ALL_LOCALES:langs}=require('./legal-shared');
const T=require('../assets/js/ticket-names'),P=require('../assets/js/draw-prizes');
const W=require('../assets/js/pick-workbook'),C=require('../assets/js/pick-columns');
const copy=require('./ticket-names-copy.json');
const read=f=>fs.readFileSync(f,'utf8');
const w={};
vm.runInNewContext(read('assets/js/pick-paste.js'),{window:w,document:{documentElement:{lang:'ko'}}});
const {rows}=w.RPickPaste;
const invalid=[
  [[],0,1,'missing'],[[['001','A']],0,0,'missing'],[[['001','A']],-1,1,'missing'],
  [[['002',' ']],0,1,'missing'],[[['002','A'],['','A']],0,1,'missing'],
  [[['002','A'],[' 002 ','B']],0,1,'repeat'],[[['A\n','A\tA']],0,1,'missing'],
  [[['A'.repeat(32768),'B']],0,1,'limit'],[[['1','a'.repeat(32768)]],0,1,'limit']
];
for(const [table,a,b,error] of invalid)A.equal(T.read(table,a,b).error,error);
A.deepEqual(T.read([['Code','Name'],['007','A'],['7','B'],['007','C']],0,1,true),{error:'repeat',first:1,at:3});
A.deepEqual(T.read([['1','A'],['2','']],0,1),{error:'missing',at:1});
const big=Array.from({length:10000},(_,i)=>[String(i),'one']);
A.equal(T.read(big,0,1).pairs.size,10000);
A.equal(T.read([...big,['x','B']],0,1).error,'limit');
A.equal(T.read([['A','X'.repeat(32767)]],0,1).pairs.get('A').length,32767);
A.equal(T.match(null,['007']),undefined);
A.equal(T.match(new Map([['007','A']]),['007','999']),undefined);
A.equal(T.listed([{results:['009']}]),false);
A.deepEqual(Array.from(T.read([[' zero ',' Guest  '],['',''],['__proto__','S']],0,1).pairs),[['zero','Guest'],['__proto__','S']]);
for(const head of ['ID','Ticket No.','Student ID','참가 번호','응모권 번호','출석번호','학번']){
  const d=C.inspect([['Name',head],['Name 1','RP-100']],'tickets');
  A.equal(d.column,'1');A.equal(d.skip,true);
}
async function run(){
  for(const l of langs){
    const html=read('.'+prefix(l)+'luckydraw/index.html'),m=copy[l];
    const t=JSON.parse(html.match(/id="pdraw-labels">(.+?)<\/script>/)[1]);
    const e=JSON.parse(html.match(/id="tn-copy">(.+?)<\/script>/)[1]);
    for(const id of ['mode','choose','person','ask','copy','note','linked','error','count','unlink','export','help']){
      A.equal(html.split('id="tn-'+id+'"').length,2,id+' '+l);
    }
    A.equal(html.split('id="number-and-name"').length,2);
    A.ok(html.match(/<dialog[^>]*id="rp-sheet-dialog"[\s\S]+?<\/dialog>/)[0].includes('id="tn-mode"'));
    for(const key of ['repeat','limit','replace','missing','connected','code'])A.ok(e[key]);
    A.equal(t.linked.sheet,m.sheet);A.equal(t.linked.name,m.name);A.equal(t.linked.code,m.code);
    for(const name of ['js/ticket-names.js','css/ticket-names.css','js/pick-columns.js']){
      A.equal(html.split(asset('/assets/'+name)).length,2,name+' '+l);
    }
    A.ok(html.indexOf('ticket-names.js')<html.indexOf('draw-prizes.js'));
    A.ok(html.indexOf('draw-prizes.js')<html.indexOf('/lotto.js'));
    const input=rows('\uFEFF'+m.name+'\t'+m.code+'\tClass\r\nGhost Person\t007\t1\r\nGhost Person\t008\t2\r\n=1+1\t009\t3\r\n"Lee, ""Q"""\tA-010\t4\r\n');
    A.equal(C.inspect(input,'tickets').column,'1',l+' ID');
    A.equal(C.inspect(input,'tickets').skip,true);
    A.equal(C.inspect(input,'names').column,'0',l+' name');
    const {pairs}=T.read(input,1,0,true);
    A.deepEqual([...pairs.keys()],['007','008','009','A-010']);
    const history=[{results:['007'],time:'12:01',prize:'A'},{results:['A-010','009','008'],time:'12:05',prize:'B'}];
    const ordinary=P.workbook(history,t),publicEntries=P.entries(history);
    A.equal(ordinary.sheets.length,2);
    for(const row of history)row.people=T.match(pairs,row.results);
    A.equal(T.listed(history),true);
    A.deepEqual(history[1].people,['Lee, "Q"','=1+1','Ghost Person']);
    const book=P.workbook(history,t);
    A.equal(book.sheets.length,3);
    A.deepEqual(book.sheets.slice(0,2),ordinary.sheets);
    A.deepEqual(P.entries(history),publicEntries);
    const s=book.sheets[2];
    A.equal(s.rtl,l==='ar');
    A.equal(s.sheetName,m.sheet);
    A.deepEqual(s.rows,[[1,'007','Ghost Person','A','12:01'],[2,'A-010','Lee, "Q"','B','12:05'],
      [2,'009','=1+1','B','12:05'],[2,'008','Ghost Person','B','12:05']]);
    const xml=await W.write(book).text();
    A.ok(xml.includes('t="inlineStr"><is><t xml:space="preserve">=1+1</t>'));
    A.ok(!xml.includes('<f>'));
    A.throws(()=>T.winners([{results:['007','008'],people:['A']}],t),/mismatch/);
    history.unshift({results:['A'],time:'11:59',prize:'Before'});
    A.equal(T.winners(history,t).rows[0][0],2);
  }
  console.log('Private tickets:',langs.length,'localized reversed headers, public ledger parity, separate XLSX name sheets, 10k tickets and malformed inputs passed.');
}
run().catch(e=>{console.error(e);process.exitCode=1});
