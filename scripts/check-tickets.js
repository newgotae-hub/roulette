'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {build,take,limit}=require('../assets/js/ticket-range');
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
