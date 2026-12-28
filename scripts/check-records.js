'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {crc32}=require('node:zlib');
const {ALL_LOCALES:locales}=require('./legal-shared'),{asset,prefix}=require('./event-page');
const R=require('../assets/js/record-sheet'),book=require('../assets/js/pick-workbook');
const read=f=>fs.readFileSync(f,'utf8');
const window={};
vm.runInNewContext(read('assets/js/pick-paste.js'),{window,document:{documentElement:{lang:'ko'}}});
const {rows}=window.RPickPaste;
const data=[[1,'004','09:48','책 & 카드',1],[1,'=A1+2','09:48','<x>',2],[2,'004','09:50','B',0]];
const opts={},sources=['','luckydraw/','ladder/','party/','pinball-picker/','random-group-game/','duck-race/','random-order/','circle-escape/','marble-race/','weighted-wheel/'];
for(const lang of locales){
  const home=prefix(lang),path=home+'guides/winner-records/',page=read('.'+path+'index.html');
  const copy=opts[lang]=JSON.parse(page.match(/id="rec-copy">(.+?)<\/script>/)[1]);
  assert.equal(new Set(copy.states).size,3);
  assert(!Object.values(copy).includes('undefined'));
  assert.equal(page.split('id="records"').length,2);
  for(const js of ['pick-paste','pick-workbook','record-sheet','pick-records'])
    assert(page.includes(asset('/assets/js/'+js+'.js')));
  for(const slug of sources){
    const source=read('.'+home+slug+'index.html');
    const pos=source.indexOf('<!--record-entry-->');
    assert(pos!==-1&&source.lastIndexOf('<!--record-entry-->')===pos);
    assert(source.includes('data-href="'+path+'#records"'));
    assert(source.indexOf(asset('/assets/js/record-transfer.js'))>pos);
    assert(source.search(/<script src="\/assets\/js\/(pick-wheel|pick-party|lotto|ladder|pick-weighted)\.js/)>pos);
  }
}
let paths=0;
for(const source of Object.values(opts)){
  const tsv=[source.headers,...R.exportRows(data,source.states)].map(row=>row.join('\t')).join('\r\n');
  for(const target of Object.values(opts)){
    assert.deepEqual(R.parse(rows(tsv),target),data);
    const block=[target.headers,...R.exportRows(data,target.states)];
    assert.deepEqual(R.parse([...rows(tsv),...block],target),[...data,...data]);
    paths++;
  }
}
const c={...opts.ko,round:4};
assert.deepEqual(R.parse(rows('001\t사탕\r\n\r\n루 루'),c),[[4,'001','','사탕',0],[4,'루 루','','',0]]);
assert.deepEqual(R.parse(rows('CODE\tGift\n0001\t🎁'),{...c,skip:true}),[[4,'0001','','🎁',0]]);
for(const raw of ['','\tA','\r','1\t2\t3','0\tA\t3\t4\t대기','1\tA\t3\t4\t???',
  '1\tA\t3\t4\t대기\nONE','ONE\n1\tA\t3\t4\t대기','x'.repeat(32768)]){
  assert.equal(R.parse(rows(raw),c),null);
}
const stacked=[['code','gift'],['007','X'],[''],['code','gift'],['007','X']];
const imported=R.parse(stacked,{...c,skip:true});
assert.deepEqual(imported,[[4,'007','','X',0],[4,'007','','X',0]]);
assert.equal(R.parse(stacked,c).length,4);
let bad=0;
assert.equal(R.parse(stacked,{...c,skip:true,capacity:1,onError:i=>bad=i}),null);
assert.equal(bad,5);
assert.equal(R.parse([...stacked,['','A']],{...c,skip:true,onError:i=>bad=i}),null);
assert.equal(bad,6);
assert.deepEqual(R.filter([...imported,[4,'1007','','X',0]],'007',0,'ko',true,true),[0,1]);
const {counts,duplicates,next}=R.count(data);
assert.deepEqual(counts,[1,1,1]);assert.deepEqual([...duplicates],['004']);assert.equal(next,3);
assert.deepEqual(R.filter(data,'004',-1,'ko'),[0,2]);
assert.deepEqual(R.filter(data,'004',0,'ko'),[2]);
assert.deepEqual(R.filter(data,'카드',1,'ko'),[0]);
assert.deepEqual(R.filter(data,'a1',2,'en'),[1]);
const payload=JSON.stringify({created:100,rows:data});
assert.deepEqual(R.receive(payload,90099),data);
for(const raw of [null,'{',JSON.stringify({created:100,rows:[[1,'','t','',0]]})])assert.equal(R.receive(raw,101),null);
for(const when of [99,90100,91100])assert.equal(R.receive(payload,when),null);
const many=Array.from({length:R.limit},(_,i)=>[String(i+1)]);
assert.equal(R.parse(many,c).length,20000);many.push(['x']);assert.equal(R.parse(many,c),null);
const memory=new Map(),location={assign(url){this.href=url}},runtime={},alerts=[];
vm.runInNewContext(read('assets/js/record-transfer.js'),{
  window:Object.assign(runtime,{alert:s=>alerts.push(s)}),location,
  document:{currentScript:{dataset:{href:'/guides/winner-records/#records',blocked:'storage',limit:'limit'}}},
  sessionStorage:{setItem:(key,val)=>memory.set(key,val)}
});
runtime.RPRecords.send(data);
assert.deepEqual(R.receive(memory.get(R.key),Date.now()),data);
assert.equal(location.href,'/guides/winner-records/#records');
runtime.RPRecords.send(Array(20001).fill(data[0]));
assert.deepEqual(alerts,['limit']);
(async()=>{
  for(const [lang,t] of Object.entries(opts)){
    const blob=book.write({columns:t.headers,rows:R.exportRows(data,t.states),rtl:lang==='ar'});
    const buf=Buffer.from(await blob.arrayBuffer()),parts={};
    let i=0;
    while(buf.readUInt32LE(i)===0x04034b50){
      const length=buf.readUInt32LE(i+18),head=i+30+buf.readUInt16LE(i+26);
      const name=buf.toString('utf8',i+30,head),bytes=buf.subarray(head,head+length);
      if(crc32)assert.equal(crc32(bytes),buf.readUInt32LE(i+14));
      parts[name]=bytes.toString();i=head+length;
    }
    assert.equal(Object.keys(parts).length,6);
    assert.equal(buf.readUInt32LE(i),0x02014b50);
    assert.equal(buf.readUInt32LE(buf.length-22),0x06054b50);
    const xml=parts['xl/worksheets/sheet1.xml'];
    assert.equal(xml.split('t="inlineStr"').length-1,20);
    assert(xml.includes('>004</t>')&&xml.includes('>=A1+2</t>')&&!xml.includes('<f>'));
    assert(xml.includes('책 &amp; 카드')&&xml.includes('&lt;x&gt;'));
    assert(xml.includes('rightToLeft="'+Number(lang==='ar')+'"'));
  }
  console.log('Prize records:',paths,'workbook language pairs,',locales.length*sources.length,'entry points, 20000 rows, status, filters, duplicate codes, handoff and XLSX OK');
})().catch(e=>{console.error(e);process.exitCode=1});
