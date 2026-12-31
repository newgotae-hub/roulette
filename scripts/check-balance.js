'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const R=require('../assets/js/team-balance');
const {ALL_LOCALES}=require('./legal-shared'),{prefix,esc}=require('./event-page');
const read=f=>fs.readFileSync(f,'utf8');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
const sample=R.parse(R.sample);
assert.deepEqual(R.check(sample).choice,{x:0,y:4,gap:0});
assert.equal(R.check(sample).gap,20);
assert.equal(R.check(sample,'sum').gap,60);
const lockedExample=sample.map((p,i)=>({...p,locked:i===0}));
const suggestion=R.check(lockedExample).choice;
assert.deepEqual([lockedExample[suggestion.x].score,lockedExample[suggestion.y].score],[80,55]);
near(suggestion.gap,10/3);
const first=R.swap(lockedExample,suggestion.x,suggestion.y),second=R.check(first).choice;
assert.deepEqual([first[second.x].score,first[second.y].score],[70,65]);
const final=R.swap(first,second.x,second.y);
assert.deepEqual(R.groups(final).map(g=>g.avg),[70,70]);
assert.deepEqual(final[0],lockedExample[0]);
const after=R.swap(sample,0,4);
assert.deepEqual(R.groups(after).map(g=>g.avg),[70,70]);
assert.equal(R.check(after).choice,null);
assert.equal(R.score('３５．５'),35.5);
assert.equal(R.score('٣٥٫٥'),35.5);
assert.equal(R.score('−0,7'),-0.7);
assert.equal(R.score(''),null);
for(const [input,expected] of [['1,250',1250],['0,125',0.125],['1.234,5',1234.5],
    ['1,234.5',1234.5],['١٬٢٣٤٫٥',1234.5],['१२.५',12.5],['๑๒.๕',12.5],
    ['1 234,5',1234.5],['−2.5e-2',-0.025]]){
  assert.equal(R.score(input),expected,input);
}
for(const bad of ['1,00,0','1,2.3','0x10','1 2','1,000,001','1e309'])assert(Number.isNaN(R.score(bad)),bad);
assert(Number.isNaN(R.score('12xx')));
for(const bad of [[],[['A','X']], [['A','One'],['A','Two']], [['A',''],['B','Two']],
    [['A','X','=3'],['B','Y','4']],[['A','X','1','???'],['B','Y','0']],Array.from({length:13},(_,i)=>[String(i),'1'])]){
  assert.equal(R.parse(bad),null);
}
for(const pair of ['01','０１','०१','๐๑','٠١','۰۱','0X','０ｘ']){
  const flags=R.parse([['A','X','25',pair[1]],['B','Y','',pair[0]]]);
  assert.deepEqual(flags?.map(p=>p.locked),[true,false],pair);
  assert.deepEqual(R.exportRows(flags).map(r=>r[3]),['1','0']);
}
for(const [row,key] of [
  [['A','One','30','X','?'],'format'],[['A'],'format'],[['','One','30'],'team'],
  [['A','','30'],'name'],[['A','One','15?'],'score'],[['A','One','1000001'],'score'],
  ...['1.0','1%','maybe','2','-1'].map(flag=>[['A','One','30',flag],'lock'])
]){
  const errors=[];
  const list=R.parse([['Team','Name','Score'],['B','Two','17'],[''],row],true,
    (n,field)=>errors.push([n,field]));
  assert.equal(list,null);
  assert.deepEqual(errors,[[4,key]]);
}
// Exported lists are in team order, not roster order. A numeric name is not a rating.
const headers=ALL_LOCALES.map(lang=>{
  const src=read('.'+prefix(lang)+'team-generator/index.html');
  const t=JSON.parse(src.match(/id="tm-copy">([\s\S]+?)<\/script>/)[1]);
  return [t.team,t.number,t.name,t.score,t.match];
});
// Balance exports keep locks, unlike team-generator sheets with optional match scores.
const balanceHeaders=ALL_LOCALES.map(lang=>{
  const {team,name,score,lock}=require('./balance-copy.json')[lang];
  return [team,name,score,lock];
});
const resumedRows=[['A','007','0','1'],['B','007','','0'],['A','009','12.5','0'],['B','001','-2','1']];
for(const header of balanceHeaders){
  for(const skip of [true,false]){
    const restored=R.parse([[''],header,...resumedRows],skip,null,headers,balanceHeaders);
    assert.ok(restored,header.join('/')+' resume');
    assert.deepEqual(R.exportRows(restored),resumedRows);
    assert.equal(R.swap(restored,0,1),restored);
  }
  const errors=[];
  assert.equal(R.parse([header,...resumedRows,['B','002','55','11']],false,
    (row,key)=>errors.push([row,key]),headers,balanceHeaders),null);
  assert.deepEqual(errors,[[6,'lock']]);
}
// Even a literal player named Name on team Team stays in the list.
const literalTitle=['Team','Name','10','1'];
assert.deepEqual(R.exportRows(R.parse([literalTitle,...resumedRows],false,null,headers,balanceHeaders)),
  [literalTitle,...resumedRows]);
for(const header of headers){
  for(const width of [3,4,5])for(const skip of [false,true]){
    const matrix=[[''],header.slice(0,width),['Blue','2','007','80','1'].slice(0,width),
      ['Red','1','007','','9999'].slice(0,width)];
    const players=R.parse(matrix,skip,null,headers);
    assert.deepEqual(players?.map(p=>[p.id,p.name,p.score,p.locked]),[
      [2,'007',width===3?null:80,false],[1,'007',null,false]
    ],header.join('/'));
    assert.equal(R.labels(players).get(2),'007 · #2');
  }
}
for(const bad of ['1','301','0','3.5','?']){
  const errors=[];
  assert.equal(R.parse([headers[0],['A','1','x','23','1'],['B',bad,'y','0','1']],true,
    (row,key)=>errors.push([row,key]),headers),null);
  assert.deepEqual(errors,[[3,'number']]);
}
assert.equal(R.parse([headers[1].slice(0,3).concat(headers[1][4]),['A','1','23','1'],['B','2','20','0']],true,null,headers),null);
const literal=R.parse([['A','1','007'],['B','2','12']],false,null,headers);
assert.equal(literal[0].name,'1');
assert.equal(literal[0].score,7);
const same=R.parse([['Team','Name','Points'],['A','01','90','1'],['A','02','80','0'],['A','03','70'],['B','01','65'],['B','01 · #1','60'],['B','06','55']],true);
assert.equal(R.swap(same,0,5),same);
near(R.check(same).choice.gap,10/3);
assert.equal(new Set(R.labels(same).values()).size,same.length);
const changed=R.swap(same,1,5);
const fromSheet=R.parse(R.exportRows(changed));
assert.deepEqual([...R.labels(fromSheet)].sort(),[...R.labels(same)].sort());
assert.deepEqual(R.exportRows(fromSheet),R.exportRows(changed));
const missing=R.parse([['A','x'],['B','y','0']]);
assert.equal(R.check(missing).missing,1);assert.equal(R.check(missing).choice,null);
const src=read('assets/js/team-generator.js'),segment=src.slice(src.indexOf('function openTeamTool('),src.indexOf('function bindEvents('));
const mem=new Map(),ctx={
  state:{result:{teams:[{members:[{id:1,name:'A',hasScore:false,score:76}]},{members:[{id:2,name:'B',hasScore:true,score:76}]}]}},
  location:{origin:'https://randomly-pick.com',assign(url){this.target=url}},
  sessionStorage:{setItem:(k,v)=>mem.set(k,v)},
  formatTeamLabel:i=>'T'+i,
  window:{TeamScore:require('../assets/js/team-scores')('en')},
  editorText:{number:'List position',name:'Name',score:'Score',textRange:'1–300',scoreRange:'±1000000'},
  renderSummary(result,warning){ctx.warning=warning},
  document:{getElementById:id=>({scrollIntoView(){assert.equal(id,'team-result-note')}})}
};
vm.runInNewContext(segment,ctx);
const hand=route=>ctx.openTeamTool({target:{closest:()=>({pathname:'/'+route+'/',href:route,origin:ctx.location.origin,textContent:'Check'})},preventDefault(){}});
hand('guides/balanced-team-generator');
const handoff=mem.get(R.key);
assert(handoff);
assert.deepEqual(R.receive(handoff,Date.now()).map(p=>p.score),[null,76]);
assert.equal(R.receive(handoff,Date.now()+90001),null);
// If a worksheet could not accept the input, keep the current page and do not stage any roster.
for(const [name,score,warning] of [
  ['Test',1000001,'Score'],['Test',-1000001,'Score'],['A'.repeat(301),5,'Name']
]){
  mem.clear();ctx.location.target=null;ctx.warning=null;
  ctx.state.result.teams[0].members[0]={id:1,name,score,hasScore:true};
  hand('guides/balanced-team-generator');
  assert.equal(ctx.location.target,null);
  assert.equal(mem.size,0);
  assert(ctx.warning.includes('List position 1')&&ctx.warning.includes(warning));
  assert(!ctx.warning.includes(name));
}
ctx.state.result.teams[0].members[0]={id:1,name:'A'.repeat(300),score:-1000000,hasScore:true};
hand('guides/balanced-team-generator');
assert.equal(R.receive(mem.get(R.key),Date.now())[0].score,-1000000);
// An unsorted team handoff must keep the number printed for each namesake.
ctx.state.result.teams=[
  {members:[{id:4,name:'Twin',hasScore:true,score:90},{id:2,name:'Beta',hasScore:true,score:80}]},
  {members:[{id:3,name:'Delta',hasScore:true,score:30},{id:1,name:'Twin',hasScore:true,score:10}]}
];
hand('guides/balanced-team-generator');
const payload=JSON.parse(mem.get(R.key));
const roster=R.receive(JSON.stringify(payload),Date.now());
assert.deepEqual(roster.map(p=>p.id),[4,2,3,1]);
assert.equal(R.labels(roster).get(4),'Twin · #4');
assert.equal(R.labels(roster).get(1),'Twin · #1');
roster[0].locked=true;
const exchange=R.check(roster).choice;
assert.ok(exchange);
const edited=R.swap(roster,exchange.x,exchange.y);
assert.deepEqual(edited[0],roster[0]);
assert.deepEqual(R.exportRows(edited).map(r=>r.slice(1)),[
  ['Twin','10','0'],['Beta','80','0'],['Delta','30','0'],['Twin','90','1']
]);
assert.deepEqual(R.exportRows(R.parse(R.exportRows(edited))),R.exportRows(edited));
for(const ids of [null,[],[[],[]],[[1,2],[1,4]],[[4,2],[5,1]],[[4,2],['3',1]],[[4,2],[3,0]]]){
  assert.equal(R.receive(JSON.stringify({...payload,ids}),Date.now()),null);
}
const legacy={...payload};delete legacy.ids;
assert.deepEqual(R.receive(JSON.stringify(legacy),Date.now()).map(p=>p.id),[1,2,3,4]);
hand('bracket-maker');
assert(!mem.get('rp:bracket-maker:teams').includes('scores'));
assert(!Object.hasOwn(JSON.parse(mem.get('rp:bracket-maker:teams')),'ids'));
assert(!JSON.stringify(R.send(same,123)).includes('scores'));
// Independent exhaustive enumeration: recalculate every team from scratch for every possible exchange.
function measure(players,metric){
  const data=new Map();
  for(const p of players){
    const a=data.get(p.team)||[0,0];
    data.set(p.team,[a[0]+p.score,a[1]+1]);
  }
  const values=Array.from(data.values(),([s,n])=>metric==='avg'?s/n:s);
  return Math.max(...values)-Math.min(...values);
}
let cases=0,exchanges=0;
let seed=271828;
const next=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
for(let count=2;count<=12;count++){
  for(let rep=0;rep<70;rep++){
    const n=count+next(17),rows=Array.from({length:n},(_,i)=>[
      'T'+(i<count?i:next(count)),'#'+(i%7),String((next(1024)-400)/10),next(4)===1?'1':'0'
    ]);
    const players=R.parse(rows);
    assert(R.valid(players));
    for(const metric of ['avg','sum']){
      const check=R.check(players,metric);
      const gap=measure(players,metric);
      near(gap,check.gap);
      let best=gap;
      for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){
        const pa=players[a],pb=players[b];
        if(pa.locked||pb.locked||pa.team===pb.team)continue;
        const trial=players.slice();
        trial[a]={...pa,team:pb.team};trial[b]={...pb,team:pa.team};
        best=Math.min(best,measure(trial,metric));exchanges++;
      }
      near(best,check.choice?.gap??gap);
      if(check.choice){
        const {x,y}=check.choice;
        const swapped=R.swap(players,x,y);
        near(measure(swapped,metric),best);
        assert(best<gap);
        assert.deepEqual(swapped.map(p=>p.team),players.map(p=>p.team));
        assert.deepEqual(swapped.filter(p=>p.locked),players.filter(p=>p.locked));
        assert.deepEqual(R.swap(swapped,x,y),players);
      }
      cases++;
    }
  }
}
const full=Array.from({length:300},(_,i)=>['T'+i%12,'name'+i,String(i**2)]);
assert.equal(R.check(R.parse(full)).teams.length,12);
assert.equal(R.parse(full.concat([full[0]])),null);
for(const lang of ALL_LOCALES){
  const base=prefix(lang),p=base+'guides/balanced-team-generator/',copy=require('./balance-copy.json')[lang];
  const page=read('.'+p+'index.html'),teams=read('.'+base+'team-generator/index.html');
  assert(read('.'+base+'guides/index.html').includes(esc(copy.title)),lang);
  const labels=JSON.parse(page.match(/id="bal-copy">([\s\S]+?)<\/script>/)[1]);
  assert.deepEqual(labels.exportHeaders,headers,lang+' supported team exports');
  assert.deepEqual(labels.balanceHeaders,balanceHeaders,lang+' supported balance exports');
  assert(labels.numberRule&&page.includes(esc(labels.sheetTip)),lang+' spreadsheet instructions');
  assert(page.includes(esc(copy.tip))&&['90','60','70','80','55','65'].every(n=>copy.tip.includes(n)),lang+' locked example');
  const missingNote=page.match(/<h2 id="balance-missing">[^<]+<\/h2>\s*<p>([^<]+)<\/p>/);
  assert(missingNote&&['80','60','70','0'].every(n=>missingNote[1].includes(n)),lang+' missing score example');
  assert(page.includes('aria-describedby="bal-format bal-error"'),lang+' spreadsheet feedback');
  assert(page.includes(require('./event-page').asset('/assets/js/team-plan.js'))&&
    page.indexOf('/assets/js/team-plan.js?')<page.indexOf('/assets/js/team-balance.js?'),lang+' member labels');
  assert(page.includes(JSON.stringify(require('./weighted-copy.json')[lang].sheetRow)),lang+' sheet row label');
  assert(page.indexOf('/assets/js/team-scores.js?')>=0&&
    page.indexOf('/assets/js/team-scores.js?')<page.indexOf('/assets/js/team-balance.js?'),lang+' score parser');
  assert(teams.includes('href="'+p+'#balance"')&&page.includes('id="balance"'),lang+' handoff');
  assert(page.includes('href="'+base+'round-robin/"')&&page.includes('href="'+base+'bracket-maker/"'));
}
console.log('Team balance:',cases,'plans,',exchanges,'unlocked pairs exhaustively checked, 18 locales, 300 players, duplicates and score handoffs');
