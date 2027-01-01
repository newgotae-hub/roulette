'use strict';
// Enumerate legal score sequences independently of the randomized renderer.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const S=require('../assets/js/dice-series');
const {asset}=require('./event-page');
const {ALL_LOCALES}=require('./legal-shared');
const {write}=require('../assets/js/pick-workbook');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8').replace(/\r\n/g,'\n');
const players=['001', '=test()'];
const now='2026-12-27T00:00:00.000Z';
const firstRoll={rolls:[1,5,2],held:[],first:true,target:0,time:now,names:players};
const heldRoll={...firstRoll,rolls:[1,5,4],held:[0,1],first:false};
const game={target:2,rows:[firstRoll,heldRoll,{...firstRoll,target:2},{...firstRoll,target:2,first:false}]};
const replayed=S.replay(game);
assert.equal(replayed.score.even,2);
assert.equal(replayed.score.won,true);
assert.equal(S.replay({...game,fresh:true}).score.round,0);
assert.equal(S.replay({...game,rows:[...game.rows,game.rows.at(-1)]}),null);
assert.equal(S.replay({...game,rows:[firstRoll,{...heldRoll,rolls:[3,5,1]}]}),null);
assert.equal(S.replay({...game,rows:[{...firstRoll,time:'invalid'}]}),null);
let branches=0,finals=0;
assert.deepEqual(S.pair('001\tA Two\r\n'),['001','A Two']);
assert.deepEqual(S.pair('민 수\r\nנועה'),['민 수','נועה']);
assert.deepEqual(S.pair('A\tB\tC'),[]);
assert.deepEqual(S.pair('A\t'+'Z'.repeat(121)),[]);
assert.equal(S.pair('Sam Lee\n'),null);
assert.throws(()=>S.begin(4));
for(const bad of [[],[0],[1,2,7],['3'],[1.1],Array(13).fill(5),null,Array(3)]) {
  assert.throws(()=>S.finish(S.begin(2),bad,players));
}
function testTree(prev,left,right){
  if(left===prev.target||right===prev.target){
    finals++;
    assert(prev.won);
    assert.equal(prev.round,left+right);
    assert.throws(()=>S.finish(prev,[1],players));
    const other=S.begin(prev.target,prev);
    assert.equal(other.game,prev.game+1);
    assert(!other.won && !other.odd && !other.even && !other.round);
    return;
  }
  assert(!prev.won);
  for(const side of ['odd','even']){
    const rolls=side==='odd'?[2,5]:[1,5];
    const record=S.finish(prev,rolls,prev.round?['oops','late']:players);
    rolls[0]=6;
    assert.equal(record.side,side);
    assert.equal(record.total,side==='odd'?7:6);
    assert.equal(record.average,side==='odd'?3.5:3);
    assert.deepEqual(record.score.names,players);
    assert.equal(record.rolls[1],5);
    assert.equal(record.rolls[0],side==='odd'?2:1);
    assert.equal(record.score.odd,left+Number(side==='odd'));
    assert.equal(record.score.even,right+Number(side==='even'));
    assert.equal(prev.odd,left);
    assert.equal(prev.even,right);
    branches++;
    testTree(record.score,record.score.odd,record.score.even);
  }
}
for(const g of [2,3,5])testTree(S.begin(g),0,0);
assert.equal(finals,6+20+252);
let free=S.begin();
for(let i=1;i<=720;i++) {
  const rolls=Array.from({length:1+i%12},(_,j)=>1+(i+j)%6);
  const record=S.finish(free,rolls,[String(i),'']);
  assert.equal(record.total,rolls.reduce((v,n)=>v+n,0));
  free=record.score;
  assert.equal(free.names[0],String(i));
  assert.equal(free.odd+free.even,i);
  assert(!free.won);
}
const history=[];
let s=S.begin(2,free);
for(const rolls of [[2,5],[1,1],[6,6]]) {
  const row=S.finish(s,rolls,players);
  s=row.score;
  history.push({...row,time:now});
}
assert.equal(s.game,1);
assert.equal(S.begin(0,s).game,2);
assert.match(S.csv({columns:['Text'],rows:[[' =a,b"'],['@x'],['＋5']]}),/"' =a,b"""\r\n"'@x"\r\n"'＋5"/);
async function verify(){
  const titles=new Set();
  for(const lang of ALL_LOCALES) {
    const page=read((lang==='ko'?'':lang+'/')+'dice/index.html');
    const dict=JSON.parse(page.match(/id="ds-copy">(.+?)<\/script>/)[1]);
    const m=dict.series;
    const title=page.match(/<title[^>]*>([^<]+)<\/title>/)[1];
    titles.add(title);
    const intent=require('./dice-search-intent.json')[lang];
    const escape=require('./event-page').esc;
    assert.equal(title,escape(intent.title+' | Randomly Pick'),lang);
    assert.equal(m.desc,intent.description,lang);
    assert.equal(page.split('id="dice-probability"').length,2,lang);
    assert.ok(page.includes('id="dice-probability">'+escape(intent.heading)+'</h2>'),lang);
    assert.ok(page.includes('<p>'+escape(intent.example)+'</p>'),lang);
    const examples=[...page.matchAll(/data-dice="(\d)" data-op="(\w+)" data-sum="(\d+)"/g)];
    assert.deepEqual(examples.map(x=>[+x[1],x[2],+x[3]]),[[2,'eq',7],[2,'ge',10],[2,'eq',12],[3,'eq',10],[3,'ge',10]],lang);
    const third=require('./dice-third.json')[lang];
    assert.ok(page.includes('<p>'+escape(third)+'</p>')&&['216','135','27'].every(v=>third.includes(v)),lang);
    assert.ok(title.includes(m.keyword),lang);
    assert.ok(page.includes('content="'+m.desc.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"'),lang);
    assert.ok(!page.includes('const i18n = ') && !page.includes('function doRoll()'),lang);
    assert.ok(page.includes('data-model-src="/dice.glb"'));
    assert.ok(page.includes('id="ds-guide-title">'+m.lesson),lang);
    assert.equal(page.split('id="ds-target"').length,2);
    const modes=page.match(/id="ds-target"[^>]*>(.+?)<\/fieldset>/)[1];
    assert.deepEqual(Array.from(modes.matchAll(/name="ds-goal" value="(\d+)"/g),x=>Number(x[1])),S.goals);
    assert.equal(modes.split(' checked').length,2);
    assert.match(modes,/value="0" autocomplete="off" checked/);
    for(const n of S.goals)assert(modes.includes('>'+require('./event-page').esc(n?m.first.replace('{n}',new Intl.NumberFormat(lang).format(n)):m.free)+'</span>'),lang);
    for(const f of ['dice-roll','dice-series','pick-workbook','pick-tools'])assert(page.includes(asset('/assets/js/'+f+'.js')),f+' '+lang);
    assert(page.includes(asset('/assets/css/dice-series.css')));
    for(const word of Object.values(m))assert.equal(typeof word,'string');
    const copy=['','',dict.odd,dict.even,'',dict.countShort,dict.avgShort||'Avg',m.game];
    const anonymous=S.book(history,{t:dict,m,copy},lang==='ar');
    assert(anonymous.rows.every(row=>!row[10]&&!row[11]&&row[7]===row[6]&&(!row[14]||row[14]===row[6])));
    assert(!JSON.stringify(anonymous).includes('=test()'));
    const sh=S.book(history,{t:dict,m,copy},lang==='ar',true);
    assert(sh.columns.every(text=>typeof text==='string'&&text.length));
    assert.deepEqual(sh.rows[0].slice(7,15),['001',1,2,'001','=test()',1,0,'']);
    assert.deepEqual(sh.rows[2].slice(7,15),['=test()',1,2,'001','=test()',1,2,'=test()']);
    assert.equal(sh.rows[0].length,sh.columns.length);
    const kept={...S.finish(S.begin(),[2,5,5],players),held:[1,2],time:now};
    const reroll=S.book([kept],{t:dict,m,copy},lang==='ar');
    assert.equal(reroll.rows[0][3],'2 / [5] / [5]');
    assert.equal(reroll.rows[0][4],12);
    assert.ok(S.csv(reroll).includes('2 / [5] / [5]'));
    assert.ok(Buffer.from(await write(reroll).arrayBuffer()).toString('utf8').includes('2 / [5] / [5]'));
    for(const key of ['quick','skip','sound','hold','release','reroll'])assert.ok(dict.play[key]?.trim(),lang+' '+key);
    const plurals=new Intl.PluralRules(lang);
    const counts=new Set();
    for(let n=1;n<=12;n++){
      const key=plurals.select(n);
      const form=dict.play.count[key]||dict.play.count.other;
      assert.equal(form.split('{n}').length,2,lang+' '+key);
      counts.add(form.replace('{n}',String(n)));
    }
    assert.equal(counts.size,12,lang+' mobile count options');
    assert.ok(page.includes('2d6') && page.includes('3d6') && page.includes('[5]') && page.includes(dict.play.hold));
    const csv=S.csv(sh);
    assert.equal(csv.split('\r\n').length,4);
    assert(csv.includes('"\u0027=test()"') && !csv.includes('"=test()"'));
    const zip=Buffer.from(await write(sh).arrayBuffer()).toString('utf8');
    assert(!zip.includes('<f>')&&zip.includes('=test()')&&zip.includes('001'));
  }
  assert.equal(titles.size,18);
  assert.equal(read('assets/js/dice-roll.js').split("CustomEvent('rp:dice-result'").length,2);
  assert(!/\b(?:fetch|localStorage|sessionStorage|gtag|dataLayer|sendBeacon)\b/.test(read('assets/js/dice-series.js')));
  console.log('Dice matches:',finals,'finals,',branches,'recorded rolls, 720 free rolls,',titles.size,'localized pages, XLSX and CSV.');
}
verify().catch(e=>{console.error(e);process.exitCode=1});
