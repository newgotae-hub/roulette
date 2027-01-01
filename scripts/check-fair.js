'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {compare,percent}=require('../assets/js/draw-odds');
function choose(n,k){
  if(k<0||k>n)return 0;
  let r=1;
  for(let i=1;i<=k;i++)r=r*(n+1-i)/i;
  return Math.round(r);
}
function near(value,expected,limit=2e-11){
  assert.ok(Number.isFinite(value)&&Math.abs(value-expected)<=limit, value+' vs '+expected);
}
let cases=0,limits=0;
for(let n=1;n<=32;n++){
  for(let a=1;a<=n;a++){
    const p=a/n;
    for(let d=1;d<=n+1;d++){
      const goal=[.5,.8,.9,.95,.99][(n+d+a)%5],result=compare(n,a,d,goal);
      for(const reuse of [false,true]){
        const col=reuse?result.returned:result.removed;
        if(!reuse&&d===n+1){assert.equal(col,null); continue;}
        const hit=(k,t)=>reuse?choose(t,k)*(p**k)*((1-p)**(t-k)):choose(a,k)*choose(n-a,t-k)/choose(n,t);
        near(col.zero,hit(0,d));near(col.one,hit(1,d));near(col.any,1-hit(0,d));
        near(col.two,1-hit(0,d)-hit(1,d));near(col.zero+col.one+col.two,1);
        let avg=0;
        for(let k=1;k<=d;k++)avg+=k*hit(k,d);
        near(col.mean,avg);
        assert.ok(col.draws>=1);
        assert.ok(1-hit(0,col.draws)>=goal-1e-12);
        assert.ok(1-hit(0,col.draws-1)<goal-1e-13);
        cases++;
      }
    }
  }
}
for(const values of [[0,1,2],[1,2,1],[20,0,1],[23,1,0],[21,2.5,3],[10001,1,2],[10,1,1e6],[3,3,2,1],[3,3,2,0],[3,3,NaN]])assert.equal(compare(...values),null);
for(const n of [1,2,10,500,9999,10000]){
  for(const a of new Set([1,Math.ceil(n/2),Math.max(1,n-1),n])){
    for(const d of new Set([1,2,Math.ceil(n/2),n,n+1,100000])){
      for(const goal of [.5,.8,.9,.95,.99]){
        const x=compare(n,a,d,goal);
        for(const [k,col] of Object.entries(x)){
          if(!col)continue;
          for(const stat of ['any','one','zero','two'])assert.ok(col[stat]>=0&&col[stat]<=1);
          near(col.one+col.zero+col.two,1);
          assert.ok(compare(n,a,col.draws)[k].any>=goal-1e-10);
          if(col.draws>1)assert.ok(compare(n,a,col.draws-1)[k].any<goal-1e-12);
          if(a===1&&k==='removed')near(col.any,d/n);
          limits++;
        }
      }
    }
  }
}
const demo=compare(10,2,3);
near(demo.removed.any,8/15);near(demo.returned.any,.488);
assert.equal(demo.removed.draws,3);assert.equal(demo.returned.draws,4);
assert.equal(percent(compare(10000,1,2).removed,'two','en'),'0%');
assert.equal(percent(compare(10000,1,2).returned,'two','en'),'< 0.01%');
assert.equal(percent(compare(10000,9999,9000).returned,'any','en'),'> 99.99%');
assert.equal(percent(compare(10000,9999,9000).removed,'any','en'),'100%');
assert.equal(compare(10000,1,1,.99).returned.draws,46050);
console.log('Ticket odds',{cases,limits});
assert.equal(percent(compare(10000,9999,1).removed,'zero','en'),'0.01%');
const {prefix,asset,esc}=require('./event-page'),copy=require('./fair-copy.json');
for(const lang of require('./legal-shared').ALL_LOCALES){
  const route=prefix(lang)+'guides/';
  const html=fs.readFileSync('.'+route+'fair-random-draw/index.html','utf8');
  const list=fs.readFileSync('.'+route+'index.html','utf8');
  const numbers=fs.readFileSync('.'+prefix(lang)+'luckydraw/index.html','utf8');
  const note=numbers.match(/<div class="tc-probability"[^>]*>([\s\S]+?)<\/div>/)?.[1];
  assert.ok(note&&note.includes('href="'+route+'fair-random-draw/#odds-30" target="_blank" rel="noopener"'),lang);
  assert.ok(note.includes(esc(require('./wheel-design.json')[lang].openTab)),lang);
  assert.ok(html.includes('id="odds-30"')&&numbers.includes(asset('/assets/css/number-probability.css')),lang);
  const fmt=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2});
  const sample=html.match(/<p id="odds-threshold">([\s\S]*?)<\/p>/)?.[1];
  assert.ok(sample&&['30','15','20','21'].every(v=>sample.includes(v)),lang);
  assert.deepEqual([...sample.matchAll(/<bdi>([^<]+)<\/bdi>/g)].map(m=>m[1]),
    [0.5,1-(29/30)**20,1-(29/30)**21].map(v=>fmt.format(v)),lang);
  assert.equal(compare(30,1,3).removed.draws,15);
  assert.equal(compare(30,1,3).returned.draws,21);
  for(const p of [3/30,1-(29/30)**3])assert.ok(note.includes('<bdi>'+fmt.format(p)+'</bdi>'),lang);
  assert.doesNotMatch(note,/\{[ab]\}|undefined|NaN/);
  const {title,intro}=copy[lang];
  for(const x of [esc(title),esc(intro)])assert.ok(html.includes(x)&&list.includes(x),lang+' '+x);
  assert.deepEqual(Object.keys(copy[lang]),Object.keys(copy.ko));
  for(const file of ['js/draw-odds.js','js/pick-odds.js','css/draw-odds.css'])assert.ok(html.includes(asset('/assets/'+file)));
  assert.equal((html.match(/id="odds"/g)||[]).length,1);
  assert.equal((html.match(/data-odds="/g)||[]).length,12);
  for(const k of ['removed','returned'])assert.ok(html.includes(esc(percent(demo[k],'any',lang))));
  assert.ok(html.includes('data-lab="fair-random-draw"')&&html.includes('href="'+prefix(lang)+'weighted-wheel/"'));
}
