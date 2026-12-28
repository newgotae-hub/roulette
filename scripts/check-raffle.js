'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const engine=require('../assets/js/raffle-sheet'),paper=require('../assets/js/ticket-paper');
const {prefix,asset,esc}=require('./event-page');
const {ALL_LOCALES}=require('./legal-shared');
const demo=engine.source({mode:'range',start:'0001',end:'0030',skip:'4,18-20',prefix:'A-'});
assert.equal(demo.names.length,26);
assert.deepEqual(engine.paginate(demo.names,9).ids,['A-0025','A-0026','A-0027','A-0028','A-0029','A-0030']);
const input=engine.source({mode:'custom',codes:'001\n002\n\n001\n행운-02\nA / B\n=1+2\n002\n'});
assert.deepEqual(input.names,['001','002','행운-02','A / B','=1+2']);
assert.equal(input.excluded,2);
for(const code of ['\r','\x00','\u200b','a'.repeat(25),'\u202e01','\t'])assert.equal(engine.good(code),false);
for(const s of ['A-09','😀','รางวัล','表 1','جائزة-01','A / B','A'.repeat(24)])assert.equal(engine.good(s),true);
let snapshots=0,slots=0;
const cache=new Map(),store={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)};
for(let n=1;n<=10000;n+=n<120?1:n<1100?13:137){
  const names=engine.source({mode:'range',start:'00001',end:String(n),prefix:'B-'}).names;
  const batches=engine.batches(names);let read=[];
  for(const {start,end} of batches){
    const part=names.slice(start-1,end);
    assert(part.length>0&&part.length<=1000);
    for(let i=1;i<=Math.ceil(part.length/10);i++){
      const p=engine.paginate(part,i);assert.equal(p.page,i);
      read.push(...p.ids);slots+=p.ids.length;
    }
  }
  assert.deepEqual(read,names);
  for(const key of Object.values(engine.keys)){
    assert(engine.transfer(names,key,store,100));
    assert.deepEqual(engine.receive(key,store,100+engine.ttl),names);
    assert.equal(engine.receive(key,store,100),null);snapshots++;
  }
}
assert(!engine.transfer(['A','A'],engine.keys.out,store,1));
assert(!engine.transfer(demo.names,'unrelated',store,1));
assert(!engine.transfer(demo.names,engine.keys.incoming,{setItem(){throw Error()}},1));
assert.equal(engine.ttl,90000);
for(const when of [0,engine.ttl+2,NaN,undefined])assert.equal(engine.handoff(JSON.stringify({created:1,names:input.names}),when),null);
for(const size of ['Letter','A4']){
  const {pw,ph,w,h,slots}=paper.box(size);assert.equal(slots.length,10);
  for(const [x,y] of slots){
    assert(x>=27.999&&y>=27.999&&x+w<=pw-27.999&&y+h<=ph-27.999);
    assert.equal(slots.filter(([a,b])=>a+w>x&&x+w>a&&b+h>y&&y+h>b).length,1);
  }
}
function decode(bytes){
  const out=[];let i=0;
  while(i<bytes.length){
    const v=bytes[i++];
    if(v===128)return Uint8Array.from(out);
    if(v<128){for(let n=0;n<=v;n++)out.push(bytes[i++])}
    else{const value=bytes[i++];for(let n=0;n<257-v;n++)out.push(value)}
  }
  throw Error('Missing end of stream');
}
for(let i=1;i<1100;i+=5){
  const raw=Uint8Array.from({length:i},(_,j)=>j%128<80?i%17:i*j%251);
  assert.deepEqual(decode(paper.rle(raw)),raw);
}
(async()=>{
  for(const n of [1,10,11,26,1000]){
    const names=Array.from({length:n},(_,i)=>'A('+i+')\\');
    if(n===11)names[10]='한글-11';
    const result=await paper.pdf({names,paper:'A4',background:new Uint8Array(4),encodeMask:()=>new Uint8Array(4)});
    const bytes=Buffer.from(await result.arrayBuffer()),text=bytes.toString('latin1');
    const xref=Number(text.match(/startxref\n(\d+)/)[1]);
    assert.equal(text.slice(xref,xref+4),'xref');
    const lines=text.slice(xref).split('\n');
    for(let k=1;k<Number(lines[1].split(' ')[1]);k++)assert.ok(text.slice(+lines[2+k].slice(0,10)).startsWith(k+' 0 obj'));
    assert.equal(text.match(/\/Type \/Page\b/g).length,Math.ceil(n/10));
    assert.equal((text.match(/ Tj ET|\/Serial\d+ Do/g)||[]).length,n*2);
  }
  if(!process.argv.includes('--engine-only')){
    const copy=require('./raffle-copy.json');
    for(const lang of ALL_LOCALES){
      const b='.'+prefix(lang),doc=fs.readFileSync(b+'raffle-tickets/index.html','utf8');
      const picker=fs.readFileSync(b+'luckydraw/index.html','utf8');
      assert(doc.includes('id="rp-sheet-dialog"')&&doc.includes('id="custom-list"'));
      assert(doc.includes(esc(copy[lang].title))&&picker.includes(esc(copy[lang].open)));
      assert.deepEqual(Object.keys(copy[lang]),Object.keys(copy.ko));
      assert.equal(copy[lang].lines.length,3);
      assert(copy[lang].lines.every(line=>line.includes('{n}')));
      assert(doc.includes('id="rt-jump"')&&doc.includes(esc(copy[lang].scope)));
      assert.equal(new Set(copy[lang].tones).size,4);
      for(const tone of copy[lang].tones)assert(doc.includes('title="'+esc(tone)+'"'));
      for(const f of ['ticket-range','raffle-sheet','ticket-paper','pick-raffle','pick-workbook','pick-columns']){
        assert.ok(doc.includes(asset('/assets/js/'+f+'.js')),lang+' '+f);
      }
      assert(picker.includes(asset('/assets/js/raffle-sheet.js')));
    }
  }
  console.log('Raffle batches, paper and transfers',{slots,snapshots});
})().catch(e=>{console.error(e);process.exitCode=1});
