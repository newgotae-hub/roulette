'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const L=require('../assets/js/ladder-plan'),R=require('../assets/js/record-sheet');
const copy=require('./ladder-plan-copy.json');
const {prefix,esc,asset}=require('./event-page');
const {ALL_LOCALES:langs}=require('./legal-shared');
const read=file=>fs.readFileSync(file,'utf8');
const foreign=/[\u3400-\u9fff\uac00-\ud7a3]/u;
let seed=624713;
const float=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const random={float,bool:()=>float()>=.5};
let layouts=0,paths=0;
for(let n=2;n<=L.max;n++){
  const people=Array.from({length:n},(_,i)=>String(i+1).padStart(3,'0'));
  for(let c=0;c<=6;c++)for(let k=0;k<10;k++){
    const x=L.make(n,c,k<=1?{float:()=>k*.999,bool:()=>!!k}:random);
    assert.equal(x.n,n);assert.equal(x.routes.length,n);
    assert.equal(new Set(x.routes.map(r=>r.end)).size,n);
    const lanes=people.slice(),busy=new Set();
    for(const {row,col} of x.rungs){
      for(const i of [col,col+1]){
        const key=row+'/'+i;assert(!busy.has(key));busy.add(key);
      }
      [lanes[col],lanes[col+1]]=[lanes[col+1],lanes[col]];
    }
    for(const {start,end,pathNodes} of x.routes){
      assert.equal(lanes[end],people[start]);
      assert(pathNodes.length>x.rows+1);
      assert.deepEqual(pathNodes.at(-1),{col:end,row:x.rows});
      assert.deepEqual(pathNodes[0],{col:start,row:0});
      for(let i=1;i<pathNodes.length;i++){
        const p=pathNodes[i-1],q=pathNodes[i];
        assert.equal(Math.abs(p.col-q.col)+(q.row-p.row),1);
      }
      paths++;
    }
    if(k===5){
      assert.deepEqual(L.restore(JSON.parse(JSON.stringify(x)),n),x);
      const copy=JSON.parse(JSON.stringify(x));copy.routes[0].end=copy.routes[1].end;
      assert.equal(L.restore(copy,n),null);
      copy.routes[0].end=x.routes[0].end;copy.rungs.push(copy.rungs[0]);
      assert.equal(L.restore(copy,n),null);
    }
    layouts++;
  }
}
assert(!L.make(1,3,random));assert(!L.make(41,4,random));
assert(!L.trace(3,4,[{col:0,row:1},{col:1,row:1}]));
assert(!L.trace(3,4,[{col:2,row:1}]));
for(const count of [0,-1,.5,NaN,Infinity,null]){
  assert.equal(L.plan(5,[{label:'G',count}],'R').error,'check');
}
assert.equal(L.plan(6,[{label:'a',count:2},{label:' a ',count:1}],'r').error,'same');
assert.equal(L.plan(6,[{label:'a',count:2}],'a').error,'same');
assert.equal(L.plan(6,[{label:'a',count:7}],'a').error,'over');
assert.equal(L.plan(6,[{label:'a',count:6}],'a').remainder,'');
assert.equal(L.plan(6,[{label:'\t',count:1}],'b').error,'check');
assert.equal(L.plan(6,[{label:'a',count:2}],'  ').error,'check');
assert.equal(L.plan(6,[{label:'a,b (2026)',count:1}],'b').names[0],'a,b (2026)');
assert.equal(L.plan(1,[],'').error,'bound');
assert.equal(L.plan(41,[],'').error,'bound');
const context={window:{}};
vm.runInNewContext(read('assets/js/i18n.js'),context);
let plans=0;
for(const lang of langs){
  const t=copy[lang],dict=context.window.RLTI18N[lang];
  const path='.'+prefix(lang)+'ladder/index.html',doc=read(path);
  assert.deepEqual(Object.keys(t),Object.keys(copy.ko));
  const table=[[t.count,t.label],['١',t.first],[t.count,t.label],['３',t.second]];
  assert.deepEqual(L.table(table,t).items,[{label:t.first,count:1},{label:t.second,count:3}]);
  assert.equal(L.table([['Test','1.5']],t).error,'check');
  assert.equal(L.table([['Test','²']],t).error,'check');
  assert.equal(L.table([['Test','1'],['Test','3']],t).error,'same');
  assert(t.over.includes('{n}')&&t.bound.includes('40'));
  assert(Object.values(t).every(v=>v.trim().length));
  if(!['ja','ko','zh-cn','zh-tw'].includes(lang))assert(!foreign.test(JSON.stringify(t)),lang);
  assert(doc.includes(esc(t.guide)),lang);
  assert(doc.includes(esc(t.open)));
  assert.equal(doc.split('id="lp-plan"').length,2);
  assert(doc.includes('href="'+asset('/assets/css/ladder-panel.css')+'"'));
  for(const f of ['ladder-plan','ladder-panel','pick-workbook','record-transfer','ladder'])
    assert(doc.includes('src="'+asset('/assets/js/'+f+'.js')+'"'),lang+' '+f);
  assert(!doc.match(/<p id="participants-limit-hint"[^>]*>[^<]*15/));
  assert.equal(new Set([t.first,t.second,t.again]).size,3);
  assert(dict.maxEntries&&dict.labelParticipants);
  for(let n=2;n<=L.max;n++){
    const model=L.plan(n,L.example(n,t),t.again);
    assert.equal(model.names.length,n);
    assert.equal(model.names.filter(k=>k===t.first).length,1);
    assert.equal(model.names.filter(k=>k===t.second).length,Math.min(3,n-2));
    assert.equal(model.names.filter(k=>k===t.again).length,model.left);
    const labels=L.group(model.names).filter(item=>item.label!==model.remainder);
    assert.deepEqual(L.plan(n,labels,t.again),model);
    for(const type of ['team','seat','class']){
      const names=L.preset(type,n,t);
      assert.equal(names.length,n);
      if(type==='class')assert.equal(new Set(names).size,n);
      else assert.deepEqual(L.group(names).map(row=>row.count),[Math.ceil(n/2),Math.floor(n/2)]);
    }
    const data=L.make(n,3,random);
    const s={participants:Array.from({length:n},(_,i)=>String(i+1)),results:model.names,
      ladderData:data,completedRoutes:new Set([1]),times:{1:'11:05'}};
    const first=L.revealed(s);
    assert.equal(first.length,1);assert.equal(first[0].name,'2');assert.equal(first[0].time,'11:05');
    for(let i=0;i<n;i++)s.completedRoutes.add(i);
    const all=L.revealed(s);assert.equal(all.length,n);assert.deepEqual(first[0],all[0]);
    const records=L.ledger(all,new Set([t.first,t.second]));
    assert.equal(records.length,model.used);assert.equal(new Set(records.map(r=>r[1])).size,model.used);
    assert(R.ready(records));assert.deepEqual(L.ledger(all,new Set()),[]);
    plans++;
  }
}
console.log('Verified ladder layouts, routes, localized allocations and prize transfers',{layouts,paths,plans});
