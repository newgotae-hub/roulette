'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../assets/js/chooser-plan'),partners=require('../assets/js/partner-plan');
const presentations=require('../assets/js/presentation-engine'),brackets=require('../assets/js/bracket-engine'),leagues=require('../assets/js/league-engine');
const {asset,prefix,esc}=require('./event-page'),{copy}=require('./chooser-guide');
const config=(goal,n,params={})=>({...P.defaults,goal,n,...params});
const range=n=>Array.from({length:n},(_,i)=>i);
const store=new Map(),storage={getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k)};
const w={};
let runs=0;
const now=12345678;
vm.runInNewContext(fs.readFileSync('assets/js/pick-paste.js','utf8'),{window:w,document:{documentElement:{lang:'en'}},sessionStorage:storage,Date:{now:()=>now}});
for(const goal of P.goals){
  const [lo,hi]=P.limits[goal];
  for(const n of [lo-1,hi+1,NaN,null,3.1,Infinity,'6']){
    A.equal(P.inspect(config(goal,n)).error,'n');
    A.equal(P.prepare(config(goal,n),[],goal,now),null);
  }
  for(const n of [lo,hi,32]){
    let c=config(goal,n,{rounds:1,teams:2,cols:10});
    A.ok(P.inspect(c).options.includes(goal),goal+' '+n);
    for(const option of P.inspect(c).options){
      const hand=P.prepare(c,[],option,now);
      A.ok(hand);
      A.equal((hand.data.names||hand.data.roster).at(-1),String(n));
      A(!hand.path.includes('?'));
      if(['draw','team','wheel'].includes(option)){
        const take=()=>w.RPickPaste.fromChooser(option);
        store.set(hand.key,JSON.stringify(hand.data));
        A.equal(take().names.length,n);
        A.equal(take(),null);
        for(const created of [now-90000,now+1,0,'1']){
          store.set(hand.key,JSON.stringify({...hand.data,created}));
          A.equal(take(),null);
        }
        store.set(hand.key,JSON.stringify({...hand.data,names:['123','abc\txyz']}));
        A.equal(take(),null);
      }
    }
  }
  for(const bad of [['A','B','C'],[' ','B'],['A\nA','B'],['A\tA','B'],['A',null]]){
    A.equal(P.prepare(config(goal,2,{teams:2,rounds:1}),bad,goal,now),null);
  }
  const literal=['01 · 김 민지','02 · 김 민지','工 3','Alex Rivera','007'];
  const c=config(goal,5);
  A.deepEqual((({names,roster})=>names||roster)(P.prepare(c,literal,goal,now).data),literal);
  A.equal(P.prepare(c,literal,'__proto__',now),null);
}
A.equal(P.prepare(config('draw',2),['John Smith','John Smith'],'draw',now),null);
A.equal(P.prepare(config('draw',3,{winners:2}),[],'wheel',now),null);
A.equal(P.prepare(config('draw',61),[],'wheel',now),null);
for(let n=1;n<=10000;n++){
  for(const winners of new Set([1,Math.ceil(n/2),n])){
    const r=P.inspect(config('draw',n,{winners}));
    A.equal(r.chance,winners/n);runs++;
  }
  if(n===1)continue;
  for(let teams=2;teams<=Math.min(12,n);teams++){
    const {sizes}=P.inspect(config('team',n,{teams}));
    A.equal(sizes.reduce((sum,num)=>sum+num,0),n);
    A.equal(sizes.length,teams);
    A.ok(Math.max(...sizes)-Math.min(...sizes)<=1);
    runs++;
  }
}
for(let n=1;n<=120;n++)for(let cols=1;cols<=10;cols++){
  const r=P.inspect(config('seat',n,{cols}));
  if(n>cols*12)A.equal(r.error,'cols');
  else{
    A.equal(n+r.empty,r.rows*r.cols);
    A.ok(r.rows<=12&&r.empty>=0&&r.empty<cols);
  }
  runs++;
}
for(let n=2;n<=128;n++){
  const r=P.inspect(config('cup',n)),b=brackets.build(range(n),false,false);
  A.equal(r.games,b.count);A.equal(r.byes,b.byes);
  if(n<=leagues.limit)A.equal(r.league,leagues.draw(range(n),1).matches.length);
  else A.equal(r.league,null);
  runs++;
}
for(let n=1;n<=200;n++){
  const names=range(n).map(String);
  for(const budget of [1,8,35,45,90,720,1440])for(const total of [0,1,20,32,59,60,61,180,181,1799,1800]){
    const c=config('talk',n,{budget,gap:Math.floor(total/60),gapExtra:total%60}),r=P.inspect(c);
    const source=presentations.initial(names),oracle=presentations.plan({...source,budget:budget*60,gap:total});
    if(oracle.fit>0){
      const data=P.prepare(c,names,'talk',now).data;
      A.equal(r.duration,oracle.fit);A.equal(r.transition,total);A.equal(data.gap,total);
      A.ok(presentations.read({...source,...data}));
      A.equal(presentations.plan({...source,...data}).balance,r.spare);
    }else{
      A.equal(r.error,'time');
      A.ok(r.min>budget);A.ok(r.min*60-(n-1)*total>=n);A.ok((r.min-1)*60-(n-1)*total<n);
    }
    runs++;
  }
  if(n<2)continue;
  for(const trio of [false,true]){
    const max=partners.limit(n,trio),rounds=Math.min(5,max),c=config('pair',n,{rounds,trio});
    const r=P.inspect(c);
    A.equal(r.max,max);
    const imported=P.prepare(c,names,'pair',now).data;
    A.deepEqual(partners.receive(imported,now),names);
    const result=partners.build(range(n),rounds,imported.trio);
    const rows=result.map(row=>Array.isArray(row)?row:row.groups);
    const total=rows.flat().reduce((v,group)=>v+group.length*(group.length-1)/2,0);
    A.equal(r.unique,total);
    A.equal(P.inspect({...c,rounds:max+1}).error,'rounds');
    runs++;
  }
}
const demo=config('talk',30,{gapExtra:20,budget:35});
A.deepEqual(P.inspect(demo),{duration:50,transition:20,spare:20,options:['talk']});
A.equal(P.prepare(demo,[],'talk',now).data.gap,20);
A.equal(P.inspect({goal:'talk',n:30,gap:1,budget:35}).transition,60);
for(const p of [{gap:30,gapExtra:1},{gapExtra:-1},{gapExtra:0.5},{gapExtra:60},{gapExtra:'10'},{gapExtra:null}]){
  A.equal(P.inspect({...demo,...p}).error,'gapExtra');
  A.equal(P.prepare({...demo,...p},[],'talk',now),null);
}
// Preview and both destinations must use the exact same remaining numbers.
const original=config('draw',30);
for(const skip of ['4, 8-10','４、８〜１０','٤، ٨-١٠','4\r\n8\t9-10,10','4,4,8-9,9-10']){
  const {params,list,excluded}=P.pool(original,[],skip);
  A.equal(original.n,30);
  A.equal(excluded,4);
  A.equal(P.inspect(params).chance,1/26);
  A.deepEqual(list,range(30).map(i=>i+1).filter(n=>![4,8,9,10].includes(n)).map(String));
  for(const target of ['wheel','draw']){
    const hand=P.prepare(params,list,target,now);
    store.set(hand.key,JSON.stringify(hand.data));
    A.deepEqual([...w.RPickPaste.fromChooser(target).names],list);
  }
}
A.equal(P.pool(original,[],'4\tSampleContact\t9').token,'');
A.equal(P.pool(original,[],'4\t３３\t9').token,'33');
for(const skip of ['0','31','1-31','5-2','oops'])A.equal(P.pool(original,[],skip).error,'invalid');
A.equal(P.pool(original,[],'1-30').error,'empty');
A.equal(P.inspect(P.pool(config('draw',30,{winners:3}),[],'1-28').params).error,'winners');
A.deepEqual(P.pool(config('draw',2),['00','01'],'1').list,['00','01']);
A.equal(P.pool(config('team',31),[],'4').params.n,31);
A.deepEqual(P.inspect(P.pool(config('draw',61),[],'1').params).options,['draw','wheel']);
const all=require('./legal-shared').ALL_LOCALES;
for(const lang of all){
  const c=copy[lang],dir='.'+prefix(lang)+'guides/',page=fs.readFileSync(dir+'which-random-tool-to-use/index.html','utf8');
  A.ok(fs.readFileSync(dir+'index.html','utf8').includes(esc(c.title)),lang);
  A.deepEqual(Object.keys(c),Object.keys(copy.ko));
  for(const k of Object.keys(c)){
    A.equal(c[k].trim(),c[k]);
    A.ok(c[k]&&!/undefined|�/.test(c[k]));
    A.equal(c[k].includes('{n}'),copy.ko[k].includes('{n}'));
  }
  A.equal((page.match(/id="ch-copy"/g)||[]).length,1);
  A.equal((page.match(/name="ch-goal"/g)||[]).length,6);
  A.ok(page.includes('id="rp-sheet-dialog"'));
  const state=JSON.parse(page.match(/id="ch-copy">([^<]*)</)[1]);
  A.equal(state.base,prefix(lang));
  const demo=require('./large-wheel-copy.json')[lang];
  A.equal(demo.names.length,12);
  const worked=P.pool({...P.defaults,winners:3},[],'4, 8');
  A.equal(P.inspect(worked.params).chance,3/10);
  A.ok(page.includes('<bdi dir="ltr">4, 8</bdi>')&&page.includes('<bdi>'+new Intl.NumberFormat(lang,{style:'percent'}).format(3/10)+'</bdi>'),lang);
  A.equal(P.defaults.n,demo.names.length);
  A.equal(P.defaults.winners,1);
  A.ok(page.includes('id="ch-n" min="1" max="10000" step="1" value="12"'),lang);
  A.ok(page.includes('>1 / 12</dd>'),lang);
  const odds=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2}).format(1/12);
  const home=fs.readFileSync('.'+prefix(lang)+'index.html','utf8');
  A.ok(home.includes(esc(c.chance)+'</a><bdi dir="ltr">1 / 12 ≈ '+esc(odds)+'</bdi>'),lang);
  A.equal(new Set(demo.names).size,12);
  A.deepEqual(state.sample,demo.names);
  A.equal(state.unavailable,require('./number-sets.json')[lang].unavailable);
  A.deepEqual(state.ticketExample.split('\n'),Array.from({length:50},(_,i)=>String(i+101)).filter(s=>s!=='120'&&s!=='135'));
  A.ok(state.wheelLimit.includes('60')&&!state.wheelLimit.includes('undefined'),lang);
  A.ok(page.includes('<p id="ch-tip">'+esc(c.noRepeat)+'</p>'),lang);
  A.ok(page.includes('id="ch-sample"')&&page.includes(esc(demo.tryList)));
  A.ok(page.includes('id="ch-skip"')&&page.includes('<title>'+esc(c.title)+' | Randomly Pick</title>'),lang);
  for(const source of ['', 'luckydraw/']){
    const html=fs.readFileSync('.'+prefix(lang)+source+'index.html','utf8');
    const fragment=source?'tickets-101':'choose';
    A.ok(page.includes('id="'+fragment+'"'),lang);
    const hint=require('./wheel-design.json')[lang].openTab;
    A.ok(html.includes('href="'+prefix(lang)+'guides/which-random-tool-to-use/#'+fragment+'" target="_blank" rel="noopener" aria-label="'+esc(c.link+' · '+hint)+'"'),lang+source);
    A.ok(html.includes('>'+esc(c.link)+'&nbsp;<span aria-hidden="true">↗</span></a>'),lang+source);
  }
  A.equal(state.labels.gapExtra,require('./presentation-copy.json')[lang].gapExtra);
  A.ok(page.includes('id="ch-gapExtra"'));
  const tasks=page.split('<div class="lab-grid">')[1].split('</div>')[0];
  const next=[...tasks.matchAll(/<a href="([^"]+)">/g)].map(m=>m[1]);
  A.deepEqual(next,['','luckydraw/','number-wheel/','yes-no-wheel/','food-wheel/','color-wheel/','ladder/','team-generator/','coinflip/','dice/'].map(path=>prefix(lang)+path),lang);
  const presets=page.split('<div class="lab-grid" data-quick-wheels>')[1].split('</div>')[0];
  const links=[...presets.matchAll(/<a href="([^"]+)"[^>]*>/g)];
  A.deepEqual(links.map(m=>m[1]),['food-wheel/#set-2','food-wheel/#set-3','challenge-wheel/#set-3','challenge-wheel/#set-4'].map(path=>prefix(lang)+path),lang);
  A.ok(links.every(m=>m[0].includes('target="_blank" rel="noopener"')),lang+' new tabs');
  A.ok(page.includes(asset('/assets/css/guide-wheel-links.css')),lang);
  const wheel=page.split('<li id="ch-wheel">');
  A.equal(wheel.length,2,lang);
  A.deepEqual([...wheel[1].split('</li>')[0].matchAll(/<bdi dir="ltr">([^<]+)<\/bdi>/g)].map(m=>m[1]),
    ['A, A, B, C','2/4','1/3','A1, A2','1/4'],lang);
  const example=page.split('<h2 id="ch-dice">');
  A.equal(example.length,2,lang);
  const comparison=example[1].split('</p>')[0];
  const sums=Array.from({length:36},(_,i)=>2+Math.floor(i/6)+i%6);
  const ways=n=>sums.filter(s=>s===n).length+'/36';
  A.deepEqual([...comparison.matchAll(/<bdi dir="ltr">([^<]+)<\/bdi>/g)].map(m=>m[1]),['1/11',ways(7),ways(12)],lang);
  A.ok(comparison.includes('href="'+prefix(lang)+'dice/#outcome-lab"'),lang);
  A.ok(fs.readFileSync('.'+prefix(lang)+'dice/index.html','utf8').includes('id="outcome-lab"'),lang);
  const labels=require('./guide-wheel-links.json')[lang];
  A.ok(labels.length===5&&labels.every(label=>label.trim()===label&&label&&!/[�<>]/.test(label)),lang);
  for(const label of labels.slice(1))A.ok(tasks.includes(esc(label)),lang);
  for(const k of [...P.goals,'wheel','league'])A.ok(state.destinations[k]);
  for(const f of ['css/chooser.css','js/pick-chooser.js','js/chooser-plan.js','js/ticket-range.js','js/pick-paste.js','js/pick-columns.js','js/partner-plan.js']){
    A.ok(page.includes(asset('/assets/'+f)),lang+' '+f);
  }
}
console.log('Chooser',runs,'plans in',all.length,'languages');
