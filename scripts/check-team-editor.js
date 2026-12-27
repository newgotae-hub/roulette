'use strict';
const assert=require('node:assert/strict');
const {ALL_LOCALES}=require('./legal-shared'),{asset,prefix,esc}=require('./event-page');
const P=require('../assets/js/team-plan'),book=require('../assets/js/pick-workbook'),copy=require('./team-editor-copy.json');
const fs=require('fs');let seed=21;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const R={float:rnd,shuffle(l){let a=l.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor((i+1)*rnd());[a[i],a[j]]=[a[j],a[i]]}return a}};

let runs=0,count=0;
const range=n=>Array.from({length:n},(_,i)=>i);
function run(n,k,simple=false){
  const caps=range(k).map(i=>Math.floor(n/k)+(i<(n%k)));
  const players=range(n).map(i=>({id:i+1,name:'Team '+(i%11),score:simple?(i*71)%103:(i*43%n)/4-15,hasScore:true}));
  const input=JSON.stringify(players);
  const teams=P.balanced(players,caps,R);
  assert.deepEqual(teams.map(t=>t.capacity),caps);
  assert.deepEqual(teams.flatMap(t=>t.members.map(m=>m.id)).sort((a,b)=>a-b),players.map(p=>p.id));
  assert.equal(JSON.stringify(players),input);
  for(const t of teams){
    assert.equal(t.total,t.members.reduce((s,p)=>s+p.score,0));
    assert.equal(t.capacity,t.members.length);
  }
  assert.deepEqual(P.resolve(P.edit(teams),players,caps),teams);
  count+=n;runs++;
  return teams.map(t=>t.total);
}
for(const n of [...range(99).map(i=>i+2),120,300,600,1200,2501])
  for(let k=2;k<=Math.min(n,12);k++)run(n,k);
for(const n of [120,300,600]){
  const sums=run(n,6,true);assert.ok(Math.max(...sums)-Math.min(...sums)<=3,sums);
}
const players=['001','=1+2','A','A','B'].map((name,i)=>({id:i+1,name,score:[30,12.5,0,-2,10.125][i],hasScore:i!==4}));
const caps=[3,2],titles=['한강 <A>','달 & 별'],groups=[[1,2,3],[4,5]];
const teams=P.resolve(groups,players,caps),values=[['12','14.5','-3'],['0','']];
const owned=P.scoreMap(teams,values);
assert.equal(P.swap(groups,3,3),false);
assert.equal(P.swap(groups,2,3),false);
assert.equal(P.swap(groups,3,6),false);
assert.ok(P.swap(groups,3,4));
const moved=P.resolve(groups,players,caps);
assert.equal(moved[0].total,40.5);
const relocated=P.relocate(moved,owned);
assert.deepEqual(relocated,[['12','14.5','0'],['-3','']]);
assert.ok(P.swap(groups,3,4));
assert.deepEqual(P.resolve(groups,players,caps),teams);
const current=P.capture({teams:moved,parsed:{players},generatedAt:'2026-12-27'},titles,relocated,true);
const restore=data=>P.read(data,players,caps,['Team 1','Team 2']);
assert.deepEqual(restore(current),{teams:moved,values:relocated,names:titles,exchanged:true,created:'2026-12-27'});
for(const bad of [{groups:[[1,2,3],[3,5]]},{groups:[[1,2,3],[]]},{groups:[[],[]]},{names:['Team 2','']},
  {names:['A','\u000b']},{names:['a',' A ']},{names:['a','b'.repeat(65)]},{version:2},{scores:[1,2,3,4,5]}])
  assert.equal(restore({...current,...bad}),null);
assert.deepEqual(P.titles(['  Sky  ','Sea']),['Sky','Sea']);
assert.equal(P.titles(['e\u0301','É']),null);
assert.throws(()=>P.balanced(players,[4,1],R));
assert.equal(P.csvField('a"b'),'"a""b"');
assert.equal(P.csvField(-3),'"-3"');
for(const x of ['=2+2',' \t+2','-1','@x'])assert.equal(P.csvField(x),'"\''+x+'"');
const numbers=relocated.map(row=>row.map(v=>v===''?null:Number(v)));
const rows=P.rows(moved,titles,numbers,true),publicRows=P.rows(moved,titles,numbers,false);
assert.deepEqual(publicRows,rows.map(row=>row.slice(0,3)));
assert.deepEqual(rows.map(r=>r.slice(3)),[[30,12],[12.5,14.5],[-2,0],[0,-3],['','']]);
for(const lang of ALL_LOCALES){
  const page=fs.readFileSync('.'+prefix(lang)+'team-generator/index.html','utf8');
  for(const name of ['js/pick-feedback.js','js/team-editor.js','js/team-plan.js','js/team-generator.js','js/pick-workbook.js','css/team-editor.css'])
    assert.ok(page.includes(asset('/assets/'+name)),lang+' '+name);
  assert.ok(page.includes(esc(copy[lang].guide)),lang);
  const t=JSON.parse(page.match(/id="tm-copy">([\s\S]+?)<\/script>/)[1]);
  for(const k of ['fail','edit','output','scores','teamName','jump','invalid','reroll','match'])assert.ok(t[k]&&t[k]===copy[lang][k]);
  assert.ok(page.includes('id="tm-title" tabindex="-1" autofocus'),lang);
  assert.equal(page.split('id="tm-edit"').length,2);
}
(async()=>{
  const columns=['Team','No','Player','Level','Points'];
  const src=Buffer.from(await book.write({columns,rows,numericColumns:[1,3,4]}).arrayBuffer()).toString('utf8');
  assert.ok(src.includes('<c r="B2" s="4" t="n"><v>1</v>'));
  assert.ok(src.includes('<c r="E3" s="5" t="n"><v>14.5</v>'));
  assert.ok(src.includes('>001</t>')&&src.includes('>=1+2</t>')&&src.includes('한강 &lt;A&gt;')&&!src.includes('<f>'));
  const old=Buffer.from(await book.write({columns,rows}).arrayBuffer()).toString('utf8');
  assert.ok(!old.includes('t="n"'));
  console.log('Team balance, member identity, edits, localized previews and numeric workbook columns',{runs,count,locales:ALL_LOCALES.length});
})().catch(err=>{console.error(err);process.exitCode=1});
