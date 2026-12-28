'use strict';
const assert=require('node:assert/strict');
const S=require('../assets/js/scoreboard-engine');
const aliases=['새벽','바다','숲','노을'];
const board=S.create(aliases);
const ranks=q=>S.standings(q).map(r=>r.rank);
assert.deepEqual(ranks(board),[1,1,1,1]);
assert.equal(S.create(['유일']),null);
assert.equal(S.create(['A','a ']),null);
assert.equal(S.create(['A','\t']),null);
assert.equal(S.create(['A','a\nb']),null);
assert.equal(S.create(['A'.repeat(65),'나']),null);
assert.equal(S.create(['á','a\u0301']),null);
assert.equal(S.create(Array.from({length:13},(_,i)=>String(i))),null);
assert.equal(S.create([1,2]),null);
assert.equal(S.create(aliases,0),null);
assert.equal(S.create(aliases,100),null);
assert.equal(S.create(aliases,3,6000),null);
const amounts=[[5,5,1,1],[5,5,1,1],[5,1,1,1,1],[5]];
amounts.forEach((list,id)=>list.forEach(delta=>assert.ok(S.change(board,id,delta))));
assert.deepEqual(board.scores,[12,12,9,5]);
assert.deepEqual(ranks(board),[1,1,3,4]);
assert.ok(S.standings(board).every((row,i)=>row.tied===(i<2)));
const original=S.change(board,0,5);
assert.deepEqual(board.scores,[17,12,9,5]);
assert.deepEqual(ranks(board),[1,2,3,4]);
const undo=S.undo(board);
assert.equal(undo.reverses,original.seq);
assert.deepEqual(board.scores,[12,12,9,5]);
assert.deepEqual(ranks(board),[1,1,3,4]);
assert.deepEqual(board.names,aliases);
assert.equal(S.change(board,3,-7,'set').delta,-12);
assert.equal(S.change(board,3,-7,'set'),false);
assert.ok(S.advance(board));
assert.ok(S.undo(board));
assert.deepEqual(board.scores,[12,12,9,5]);
assert.equal(board.history.at(-1).round,2);
while(S.advance(board)){}
assert.equal(board.round,6);
for(const x of [1.5,Infinity,NaN,10000,-10000,'1',null,{},[]]){
  assert.equal(S.change(board,0,x,'set'),false);
  assert.equal(S.change(board,x,1),false);
}
let now=110;
const timer=new S.Timer(30000,()=>now);
assert.equal(S.clockText(timer.read()),'00:30');
timer.start();now+=555;timer.start();now+=446;
assert.equal(timer.read(),28999);
timer.pause();now+=5000;
assert.equal(S.clockText(timer.read()),'00:29');
timer.start();now+=27999;
assert.equal(timer.read(),1000);
assert.equal(S.clockText(timer.read()),'00:01');
now+=600000;
assert.equal(timer.read(),0);assert.equal(timer.running,false);
assert.deepEqual(board.scores,[12,12,9,5]);
timer.reset(board.seconds*1000);
assert.equal(S.clockText(timer.read()),'05:00');
timer.start();now+=20303;
const snap=S.snapshot(board,timer);
const restored=S.restore(JSON.parse(JSON.stringify(snap)));
assert.deepEqual(restored.board,board);
assert.equal(restored.remaining,279697);
for(const patch of [{round:0},{remaining:-1},{remaining:300001},{rounds:undefined},{title:null},
  {events:[[2,0,'add',5],[1,1,'set',2]]},{events:[[1,0,'undo',1]]},{events:[[1,0,'set',10],[1,0,'undo',5]]},
  {events:[[1,0,'add',2],[1,1,'add',3],[1,0,'undo',0]]},{events:[[1,0,'insert',1]]}]){
  assert.equal(S.restore({...snap,...patch}),null);
}
// Independent scoring model: mixed corrections, cross-round undo, saves and ties.
let seed=20261227;
function draw(limit){
  seed=(1664525*seed+1013904223)>>>0;
  return seed%limit;
}
for(let count=2;count<=12;count++){
  let model=S.create(Array.from({length:count},(_,i)=>'T'+i),99);
  const expected=model.scores.slice(),stack=[];
  for(let turn=0;turn<600;turn++){
    const id=draw(count),op=draw(7);
    if(op===0){
      const prev=stack.pop();
      assert.equal(!!S.undo(model),!!prev);
      if(prev)expected[prev.id]=prev.score;
    }else if(op===1){
      S.advance(model);
    }else{
      const before=expected[id],value=op===2?draw(200)-90:[-1,1,5][draw(3)];
      const after=op===2?value:before+value;
      assert.equal(!!S.change(model,id,value,op===2?'set':'add'),before!==after);
      if(before!==after)stack.push({id,score:before});
      expected[id]=after;
    }
    if(turn%49===0)model=S.restore(S.snapshot(model,timer)).board;
    assert.deepEqual(model.scores,expected);
    for(const r of S.standings(model)){
      assert.equal(r.rank,1+expected.filter(n=>n>expected[r.id]).length);
      assert.equal(r.tied,expected.filter(n=>n===r.score).length>1);
    }
  }
}
const edge=S.create(['007','=2+3']);
assert.ok(S.change(edge,0,-9999,'set'));
assert.ok(S.change(edge,0,9999,'set'));
assert.equal(S.change(edge,0,1),false);
assert.equal(S.undo(edge).after,-9999);
const [final,ledger]=S.sheets(board,{rank:'등수',score:'점수',team:'팀',undo:'취소'},true);
assert.equal(final.rtl,true);
assert.deepEqual(final.rows,[[1,'새벽',12],[1,'바다',12],[3,'숲',9],[4,'노을',5]]);
assert.equal(ledger.rows[undo.seq-1][3],'취소');
assert.equal(ledger.rows[undo.seq-1][7],original.seq);
assert.equal(ledger.rows.length,board.history.length);
console.log('Scoreboard · 6,600 changes across 2–12 teams, timer, undo, ties, exports and resume verified');

const fs=require('node:fs'),vm=require('node:vm');
const locales=require('./legal-shared').ALL_LOCALES;
const {asset,prefix,esc}=require('./event-page');
const dict=require('./scoreboard-copy.json');
const workbook=require('../assets/js/pick-workbook');
const read=path=>fs.readFileSync(path,'utf8').replace(/\r\n/g,'\n');
const generator=read('assets/js/team-generator.js');
const open=generator.slice(generator.indexOf('  function openTeamTool('),generator.indexOf('  function bindEvents()',generator.indexOf('  function openTeamTool(')));
assert.ok(open.includes('#team-next a[href$="/team-scoreboard/"]'));
let transfers=0,books=0;
function launch(n,lang,flags={}){
  const writes=[],navigations=[],origin='https://randomly-pick.com',pathname=prefix(lang)+'team-scoreboard/';
  const teamNames=['007','=1+2','North <West>','새벽',...Array.from({length:9},(_,i)=>'Team '+(i+5))].slice(0,n);
  const teams=teamNames.map((_,i)=>({get members(){throw Error('Team members read for scoreboard '+i)}}));
  const context={
    state:{result:{teams}},formatTeamLabel:i=>teamNames[i],
    location:{origin,assign:url=>navigations.push(url)},
    sessionStorage:{setItem:(k,v)=>writes.push([k,JSON.parse(v)])},
    e:{target:{closest:()=>({href:origin+pathname,origin,pathname})},preventDefault(){},...flags}
  };
  vm.runInNewContext(open+'\n  openTeamTool(e);',context);
  if(n<2||n>12||Object.keys(flags).length){
    assert.equal(writes.length,0);assert.equal(navigations.length,0);return;
  }
  assert.deepEqual(navigations,[origin+pathname]);
  assert.equal(writes.length,1);
  const [[key,entry]]=writes;
  assert.equal(key,'rp:team-scoreboard:teams');
  assert.deepEqual(Object.keys(entry).sort(),['created','names']);
  assert.deepEqual(entry.names,teamNames);
  assert.deepEqual(S.create(entry.names).scores,Array(n).fill(0));
  transfers++;
}
(async()=>{
  assert.deepEqual(Object.keys(dict).sort(),[...locales].sort());
  for(const lang of locales){
    const path='.'+prefix(lang),doc=read(path+'team-scoreboard/index.html'),teams=read(path+'team-generator/index.html');
    const copy=dict[lang],t=JSON.parse(doc.match(/id="ev-copy">([^<]+)<\/script>/)[1]);
    assert.deepEqual(Object.keys(copy),Object.keys(dict.ko));
    assert.equal(copy.guide.length,3);
    assert.ok(S.create(copy.examples),lang);
    assert.ok(copy.tied.includes('{n}')&&copy.place.includes('{n}')&&copy.invalidTime.includes('{n}'));
    for(const key of ['set','rank','previous','next','undo','go','pause','source','teamLink','minuteUnit','secondUnit','apply','cancel','close','large','paste','skip','print']){
      assert.ok(typeof t[key]==='string'&&t[key].trim().length,lang+' '+key);
    }
    assert.ok(!/undefined|�/.test(doc),lang);
    for(const file of ['css/pick-scoreboard.css','js/pick-feedback.js','js/pick-scoreboard.js','js/scoreboard-engine.js','js/pick-workbook.js'])
      assert.ok(doc.includes(asset('/assets/'+file)),lang+' '+file);
    const ids=[...doc.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,lang+' duplicate ID');
    assert.ok(teams.includes('<a href="'+prefix(lang)+'team-scoreboard/">'+esc(t.send)+'</a>'),lang);
    for(let n=1;n<=13;n++)launch(n,lang);
    for(const k of ['ctrlKey','metaKey','altKey','shiftKey','defaultPrevented'])launch(4,lang,{[k]:true});
    const a=S.sheets(edge,t,lang==='ar');
    const sampleBoard=S.create(['=1+2','B "team"','@SUM()']);
    [5,5,-3].forEach((v,i)=>S.change(sampleBoard,i,v));
    assert.deepEqual(S.standingsText(sampleBoard,t).split('\n'),[
      [t.rank,t.team,t.score].join('\t'),"1\t'=1+2\t5",'1\t"B ""team"""\t5',"3\t'@SUM()\t-3"
    ]);
    for(const key of ['copyStandings','copyPrompt','copied'])assert.ok(t[key]?.trim(),lang+' '+key);
    assert.equal(a[0].rtl,lang==='ar');
    assert.equal(a[0].rows[0][1],'=2+3');
    assert.equal(a[1].rows.at(-1)[3],t.undo);
    assert.equal(a[1].rows.at(-1)[7],2);
    const raw=Buffer.from(await workbook.write({sheets:a}).arrayBuffer()).toString('utf8');
    assert.ok(raw.includes('>007</t>')&&raw.includes('>=2+3</t>')&&!raw.includes('<f>'));
    assert.ok(raw.includes('t="n"><v>-9999</v>'));
    assert.equal((raw.match(/<sheet name="/g)||[]).length,2);
    assert.ok(!raw.includes('undefined')&&!raw.includes('�</t>'));
    books++;
  }
  console.log({locales:locales.length,transfers,books});
})().catch(e=>{console.error(e);process.exitCode=1});
