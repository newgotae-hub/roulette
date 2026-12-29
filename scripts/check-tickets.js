'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {build,take,limit,rangeHash,readRange}=require('../assets/js/ticket-range');
for(const value of ['','#wheel-3-3','#wheel-06-6','#wheel-12-11','#wheel-1-10000',
    '#wheel-A-1-3','#wheel-1-3&skip=2','#wheel-1-3#x','#wheel-1-3?qa=1','#wheel-1-3\n',
    '#wheel-1.0-2','#wheel-1-٣','#wheel---2','#wheel- 1-3','#wheel-1-3-5',null,{}]){
  assert.equal(readRange(value),null);
}
for(const args of [['9','9'],['99','90'],[1,2],['1','2,3'],['A1','A2'],['00','00000']]){
  assert.equal(rangeHash(...args),'');
}
assert.deepEqual(readRange('#wheel-7-009'),{names:['007','008','009'],hash:'#wheel-007-009'});
assert.equal(readRange('#wheel-0000-9999').names.length,limit);
for(let first=0;first<60;first++)for(let digits=1;digits<=4;digits++){
  const start=String(first).padStart(digits,'0'),end=String(first+12).padStart(digits,'0');
  const result=readRange(rangeHash(start,end));
  assert.deepEqual(result.names,build({start,end}).names);
  assert.deepEqual(readRange(result.hash),result);
}
const data={start:'0101',end:'0120',prefix:'A-',skip:'104, 108-110'};
const base=build(data);
assert.equal(base.excluded,4);
assert.equal(base.names.length,16);
assert.equal(base.names[0],'A-0101');
assert.equal(base.names.at(-1),'A-0120');
for(const skip of ['A-0104\t108-110\n0109','0104,0108–0110,109-110','A-104, A-108 - A-110',
  '۱۰۴ ۱۰۹ ۱۰۸ ۱۱۰','१०४、१०८～११०','๑๐๔ ๑๐๘–๑๑๐','١٠٤،١٠٨-١١٠','１０４，１０８〜１１０']){
  assert.deepEqual(build({...data,skip}),base);
}
const rebuild=build({...data,previous:['A-0101','A-0101','B-0102','A-0120','A-0104']});
assert.equal(rebuild.history,2);assert.equal(rebuild.names.length,14);
assert(rebuild.names.includes('A-0102'));
assert.deepEqual(build({start:'0',end:2}).names,['0','1','2']);
assert.deepEqual(build({start:'0',end:'002'}).names,['000','001','002']);
assert.deepEqual(build({start:'098',end:101,prefix:'팀.'}).names,['팀.098','팀.099','팀.100','팀.101']);
for(const [patch,reason] of [[{skip:'104-99'},'invalid'],[{skip:'A-0103 B-0110'},'invalid'],
 [{skip:'B-0101'},'invalid'],[{skip:'104-121'},'invalid'],[{skip:'101-120'},'empty'],
 [{start:'-1'},'bounds'],[{end:'101.5'},'bounds'],[{start:'1e3'},'bounds'],[{start:12,end:10},'bounds'],
 [{prefix:'=BAD'},'prefixError'],[{prefix:'A'+'b'.repeat(12)},'prefixError'],[{start:0,end:limit},'limit']]){
  assert.equal(build({...data,...patch}).error,reason);
}
const full=build({start:'00001',end:limit}).names;
assert.equal(full.length,limit);
assert.equal(full.at(-1),String(limit));
const sparse=build({start:1,end:limit,skip:('2-'+(limit-1)+'\n').repeat(5000)});
assert.deepEqual(sparse.names,['1',String(limit)]);
let cases=0;
for(let i=0;i<120;i++)for(let n=1;n<=50;n++){
  const source=Array.from({length:n},(_,k)=>String(i+k));
  const skip=source.filter(num=>Number(num)%7===0);
  const previous=source.filter(num=>Number(num)%5===0);
  const expected=source.filter(num=>!skip.includes(num)&&!previous.includes(num));
  const result=build({start:i,end:i+n-1,skip:skip.join('\t'),previous});
  assert.deepEqual(result.names,expected);assert.equal(result.excluded+result.history+result.names.length,n);cases++;
}
const sequences=new Set();
function everyOrder(pool,labels){
  if(!pool.length){sequences.add(labels.join(''));return}
  for(let i=0;i<pool.length;i++){
    const remaining=pool.slice(),chosen=take(remaining,i);
    assert.equal(chosen,pool[i]);assert(!remaining.includes(chosen));
    everyOrder(remaining,[...labels,chosen]);
  }
}
everyOrder([0,1,2,3,4,5,6],[]);
assert.equal(sequences.size,5040);
console.log('Ticket selection:',cases,'ranges,',sequences.size,'unique draw paths, up to',limit,'tickets');
if(!process.argv.includes('--engine-only')){
 const locales=require('./legal-shared').ALL_LOCALES,copy=require('./ticket-copy.json');
 for(const l of locales){
  const html=fs.readFileSync(path.join(__dirname,'..',l==='ko'?'':l,'luckydraw/index.html'),'utf8');
  assert.deepEqual(Object.keys(copy[l]),Object.keys(copy.ko));
  assert(html.includes(copy[l].open));
  assert(html.includes('A-0104')&&html.includes('B-0104'));
  assert.equal((html.match(/id="ticket-open"/g)||[]).length,1);
  assert(html.indexOf('/ticket-range.js?v=')>=0&&html.indexOf('/ticket-range.js?v=')<html.indexOf('/lotto.js?v='));
  assert(html.includes('id="ticket-dialog"')&&html.includes('id="ticket-error"'));
 }
 console.log('Localized ticket ranges:',locales.length);
}
