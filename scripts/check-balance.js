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
const after=R.swap(sample,0,4);
assert.deepEqual(R.groups(after).map(g=>g.avg),[70,70]);
assert.equal(R.check(after).choice,null);
assert.equal(R.score('３５．５'),35.5);
assert.equal(R.score('٣٥٫٥'),35.5);
assert.equal(R.score('−0,7'),-0.7);
assert.equal(R.score(''),null);
assert(Number.isNaN(R.score('12xx')));
for(const bad of [[],[['A','X']], [['A','One'],['A','Two']], [['A',''],['B','Two']],
    [['A','X','=3'],['B','Y','4']],[['A','X','1','???'],['B','Y','0']],Array.from({length:13},(_,i)=>[String(i),'1'])]){
  assert.equal(R.parse(bad),null);
}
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
  state:{result:{teams:[{members:[{name:'A',hasScore:false,score:76}]},{members:[{name:'B',hasScore:true,score:76}]}]}},
  location:{origin:'https://randomly-pick.com',assign(url){this.target=url}},
  sessionStorage:{setItem:(k,v)=>mem.set(k,v)},
  formatTeamLabel:i=>'T'+i
};
vm.runInNewContext(segment,ctx);
const hand=route=>ctx.openTeamTool({target:{closest:()=>({pathname:'/'+route+'/',href:route,origin:ctx.location.origin})},preventDefault(){}});
hand('guides/balanced-team-generator');
const handoff=mem.get(R.key);
assert(handoff);
assert.deepEqual(R.receive(handoff,Date.now()).map(p=>p.score),[null,76]);
assert.equal(R.receive(handoff,Date.now()+90001),null);
hand('bracket-maker');
assert(!mem.get('rp:bracket-maker:teams').includes('scores'));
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
  assert(teams.includes('href="'+p+'#balance"')&&page.includes('id="balance"'),lang+' handoff');
  assert(page.includes('href="'+base+'round-robin/"')&&page.includes('href="'+base+'bracket-maker/"'));
}
console.log('Team balance:',cases,'plans,',exchanges,'unlocked pairs exhaustively checked, 18 locales, 300 players, duplicates and score handoffs');
