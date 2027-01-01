'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {prepare,draw}=require('../assets/js/number-sets');
const {asset,prefix,esc}=require('./event-page');
const {ALL_LOCALES}=require('./legal-shared');
const labels=require('./number-sets.json');
const read=path=>readFileSync(join(__dirname,'..',path),'utf8');
const plan=options=>prepare({first:'1',last:'45',per:'6',sets:'5',unique:false,...options});

// Exhaust each possible pair of valid index choices. The two orders of a
// pair must produce the same ascending row, and every pair must occur twice.
const pairs=new Map();
for(let first=0;first<3;first++)for(let next=0;next<2;next++){
  const available=[3,2],indices=[first,next];
  const [row]=draw(plan({last:3,per:2,sets:1}),size=>{
    assert.equal(size,available.shift());return indices.shift();
  });
  const key=row.join(',');
  pairs.set(key,(pairs.get(key)||0)+1);
}
assert.deepEqual([...pairs].sort(),[['1,2',2],['1,3',2],['2,3',2]]);
const one=plan({first:'００７',last:'０１１',per:'٢',sets:'๒',skip:'००९',unique:true});
assert.deepEqual(draw(one,()=>0),[['007','011'],['008','010']]);
assert.deepEqual(one.names,['007','008','010','011']);
assert.deepEqual(draw({...one,unique:false},()=>0),[['007','011'],['007','011']]);
// Consecutive spreadsheet rows must exclude 2 and 3, never 23.
const missing=plan({skip:'2\r\n3\t7-9'}).names;
assert(missing.includes('23')&&missing.length===40&&['2','3','7','8','9'].every(n=>!missing.includes(n)));
assert.equal(plan({skip:'4\t8\n４６'}).ticket,'46');
assert.equal(plan({skip:'3, 12 – 9'}).ticket,'12–9');
for(const skip of ['Name', '<img>', '1234567890123', '4\tName\t46']){
  assert.deepEqual(plan({skip}),{error:'invalid',field:'skip'});
}
const ends=plan({first:'００１',last:'٥٠',skip:'1,25,50,25'});
assert.equal(ends.range,'001–050');
assert.equal(ends.excluded,3);
assert.equal(ends.names.length,47);
assert.equal(ends.names[0],'002');
assert.equal(ends.names.at(-1),'049');
assert.equal(plan({first:1,last:'0100',skip:'100'}).range,'0001–0100');
assert.equal(plan({first:1,last:100,skip:'1-10'}).range,'1–100');
const large=draw(plan({last:400,sets:20,per:20,unique:true}),n=>n-1);
assert.equal(new Set(large.flat()).size,400);
assert.deepEqual(plan({last:30,skip:'4,8-10',unique:true}),{error:'short',field:'sets',need:30,left:26});
for(const [options,field] of [
  [{first:''},'first'],[{first:'３x'},'first'],[{last:''},'last'],[{first:'１０',last:'９'},'last'],
  [{first:'٠٠٧',last:'x'},'last'],[{last:10001},'last'],[{skip:'?'},'skip']
])assert.equal(plan(options).field,field);
for(const [options,error] of [
  [{last:'x'},'bounds'],[{first:7,last:5},'bounds'],[{last:10001},'limit'],
  [{per:21},'count'],[{per:0},'count'],[{sets:'1e1'},'count'],[{sets:1.2},'count'],
  [{skip:'46'},'invalid'],[{skip:'4-1'},'invalid'],[{skip:'1-45'},'empty'],[{last:5},'short']
]){
  const bad=plan(options);
  assert.equal(bad.error,error);
  assert.throws(()=>draw(bad,()=>0),/Invalid range/);
}
function check(page,t){
  for(const token of [
    'href="#number-sets"','id="number-sets"','id="ns-draw"','id="ns-unique"',
    'role="alert"','id="ns-copy"','id="ns-file"','id="ns-manual"','<textarea id="ns-skip"',
    'content="'+esc(t.description)+'"',esc(t.title),esc(t.action),esc(t.example),esc(t.groups),
    asset('/assets/js/number-sets.js'),asset('/assets/css/number-sets.css')
  ])assert(page.includes(token),'Missing '+token);
  assert.equal(page.split('id="number-sets"').length,2);
  assert(page.includes('aria-describedby="ns-rules"')&&page.includes('id="ns-rules"'));
  assert(t.unavailable&&page.includes('data-unavailable="'+esc(t.unavailable)+'"'));
  assert(t.eligible.includes('{n}')&&t.repeatRows!==t.distinctRows);
  for(const s of [t.eligible,t.repeatRows,t.distinctRows])assert(page.includes(esc(s)));
  assert(t.short.includes('{need}')&&t.short.includes('{left}'));
}
for(const lang of ALL_LOCALES){
  const route=prefix(lang),page=read(route+'luckydraw/index.html'),home=read(route+'index.html');
  check(page,labels[lang]);
  assert(page.includes('data-omitted="'+esc(require('./ticket-copy.json')[lang].omitted)+'"'));
  assert.equal(page.includes('<section id="number-sets" dir="rtl"'),lang==='ar');
  assert.throws(()=>check(page.replace('id="ns-draw"','id="broken"'),labels[lang]),/Missing id="ns-draw"/);
  for(const path of ['luckydraw/#number-sets','guides/which-random-tool-to-use/#quick-wheels']){
    assert(home.includes('href="'+route+path+'"'),lang+' '+path);
  }
}
console.log('Number sets: choice paths, exclusions, local digits, limits and links in '+ALL_LOCALES.length+' languages');
