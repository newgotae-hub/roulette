'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const shape=require('../assets/js/chance-shapes');
const table=require('../assets/js/chance-table');
const labels=require('./coin-labels.json');
const copy=require('./chance-copy.json');
const {asset}=require('./event-page');
const {add}=require('./chance-panel');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8').replace(/\r\n/g,'\n');

for(let i=1;i<=6;i++){
  const pose=shape.pose('dice',i);
  assert.equal(shape.faceValue(shape.axesAt(...pose)),i);
  for(const turns of [1,-3,6]){
    const axes=shape.axesAt(...pose.map(a=>a+turns*2*Math.PI));
    assert.equal(shape.faceValue(axes),i);
    for(const row of axes)assert.ok(Math.abs(Math.hypot(...row)-1)<1e-10);
  }
}
assert.deepEqual(table.pair('007\tTeam A\r\n'),['007','Team A']);
assert.deepEqual(table.pair('두 글자\nB'),['두 글자','B']);
assert.deepEqual(table.pair('X\tY\tZ'),[]);
assert.deepEqual(table.pair('x'.repeat(121)+'\tB'),[]);
assert.equal(table.pair('One name'),null);
assert.deepEqual(table.pair('"Blue\nTeam"\t"Red ""A"""\r\n'),['Blue Team','Red "A"']);
assert.equal(table.pair('"A\nB"\r\n'),null);
assert.deepEqual(table.pair('\uFEFF"01\tA"\r\n"A, B"\r\n'),['01 A','A, B']);
assert.deepEqual(table.pair('Blue\tBlue'),['Blue','Blue']);
const names=['007','=2+3'];
const data=[0,1,2,3].map(heads=>({heads,tails:3-heads,players:names,time:'2026-01-01T00:00:00Z'}));
const langs=Object.keys(copy);
assert.equal(langs.length,18);
for(const lang of langs){
  const base=lang==='ko'?'':lang+'/';
  const home=read(base+'index.html');
  assert(home.includes(asset('/assets/js/pick-wheel.js')));
  assert(home.includes(asset('/assets/css/pick-wheel.css')));
  assert(home.includes(asset('/assets/js/wheel-actions.js')));
  assert.equal(JSON.parse(home.match(/id="rp-copy">([^<]+)<\/script>/)[1]).undoRecord,copy[lang].undo);
  for(const tool of ['dice','coinflip']){
    const coin=tool==='coinflip';
    const file=base+tool+'/index.html';
    const page=read(file);
    assert(page.includes('data-tool-editorial="1"')&&page.includes('href="/'+base+'guides/"'),file+' missing editorial or guide hub');
    assert(page.includes(require('./entry-help.json')[lang].privacy),file+' missing export guidance');
    assert.equal(add(page,lang,coin)===page,true,'repeatable build '+file);
    assert.doesNotMatch(page,/<script[^>]+src="https:\/\/(?:unpkg\.com|code\.iconify)|<model-viewer|<link[^>]+href="[^"]+\.glb|flagcdn\.com/);
    assert.match(page,/id="rp-detail" role="switch" aria-checked="false"/);
    assert(page.includes('CC BY 4.0')&&page.includes('data-viewer="https://unpkg.com/@google/model-viewer@3.5.0/'));
    assert(page.includes(asset('/assets/css/chance-stage.css')));
    let prev=-1;
    for(const file of ['chance-table','chance-shapes','chance-stage','pick-workbook',coin?'coin-flip':'dice-roll']){
      const tag=asset('/assets/js/'+file+'.js');
      assert.equal(page.split(tag).length,2,tag+' '+lang);
      assert(page.indexOf(tag)>prev);prev=page.indexOf(tag);
    }
    const text=JSON.parse(page.match(/id="(?:cn|ds)-copy">([^<]+)<\/script>/)[1]);
    assert.equal((coin?text:text.series).two,copy[lang].two);
    if(coin)assert(page.includes('id="cn-names" autocomplete="off"'));
    else assert.equal(text.series.include,copy[lang].include);
  }
  const t=labels[lang];
  const anonymous=table.coinBook(data,t,lang==='ar');
  assert.equal(anonymous.columns.length,6);
  assert(!JSON.stringify(anonymous).includes(names[0]));
  assert(!JSON.stringify(anonymous).includes(names[1]));
  const named=table.coinBook(data,t,lang==='ar',true);
  assert.deepEqual(named.rows.map(row=>row[8]),[names[1],names[0],names[1],names[0]]);
  assert(table.csv(named).includes('"\'=2+3"'));
  assert(!table.csv(named).includes('"=2+3"'));
}
console.log('18 homepages and 36 chance pages. Draw orientation, lazy models, two-cell paste, opt-in exports and formula handling passed.');
