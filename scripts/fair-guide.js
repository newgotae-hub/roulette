'use strict';
const {esc,asset,prefix}=require('./event-page');
const {compare,percent,MAX,MAX_DRAWS}=require('../assets/js/draw-odds');
const copy=require('./fair-copy.json'),texts=require('./weighted-copy.json');
function guide(lang){
  const base=prefix(lang),t=copy[lang],demo=compare(10,2,3);
  const number=new Intl.NumberFormat(lang,{maximumFractionDigits:4});
  const field=(key,v,max)=>`<label>${esc(t[key])}<input type="number" id="odds-${key}" value="${v}" min="1" max="${max}" step="1" inputmode="numeric" required></label>`;
  const row=(key,label=key)=>`<tr class="odds-${key}"><th scope="row">${esc(t[label])}</th>${['removed','returned'].map(mode=>{
    const x=demo[mode],val=['draws','mean'].includes(key)?number.format(x[key]):percent(x,key,lang);
    const bar=key==='any'?`<span aria-hidden="true" class="odds-rail"><span style="width:${x.any*100}%"></span></span>`:'';
    return `<td><bdi dir="ltr" data-odds="${mode}.${key}">${esc(val)}</bdi>${bar}</td>`;
  }).join('')}</tr>`;
  const pct=new Intl.NumberFormat(lang,{style:'percent'});
  const math=esc(t.math).replace(/1 − \(8\/10(?: × 7\/9 × 6\/8)?\)³?/g,s=>'<bdi dir="ltr">'+s+'</bdi>');
  return `<p class="gp-lead">${esc(t.intro)}</p>
<section id="odds" class="gp-box" data-clarity-mask="true" aria-labelledby="odds-heading">
<div class="gp-bar" id="odds-30"><h2 id="odds-heading">${esc(t.any)}</h2><button id="odds-demo" type="button">${esc(texts[lang].example)}</button></div>
<div id="odds-fields">${field('total',10,MAX)}${field('mine',2,10)}${field('draws',3,MAX_DRAWS)}</div>
<p id="odds-invalid" role="alert" hidden>${esc(t.invalid)}</p>
<div id="odds-result">
<label id="odds-target"><span>${esc(t.goal)}</span><select id="odds-goal">${[50,80,90,95,99].map(n=>'<option value="'+n+'">'+pct.format(n/100)+'</option>').join('')}</select></label>
<div class="odds-table"><table aria-labelledby="odds-heading">
<thead><tr><td></td><th scope="col">${esc(t.remove)}</th><th scope="col">${esc(t.replace)}</th></tr></thead>
<tbody>${row('any')}${row('zero')}${row('one')}${row('two')}${row('mean')}${row('draws','until')}</tbody>
</table></div>
<p id="odds-excess" hidden>${esc(t.excess)}</p>
<output class="odds-live" id="odds-live" for="odds-total odds-mine odds-draws odds-goal" aria-live="polite" aria-atomic="true"></output>
</div>
<p>${esc(t.rule)}</p>
<details id="odds-explanation"><summary>${esc(texts[lang].example)} · 2 / 10</summary><p>${esc(t.example)}</p><p>${math}</p></details>
<div class="odds-links"><a href="${base}weighted-wheel/">${esc(texts[lang].nav)} ↗</a><a href="${base}luckydraw/">${esc(require('./search-copy.json')[lang].titles[1])} ↗</a></div>
</section>
<script defer src="${asset('/assets/js/draw-odds.js')}"></script>
<script defer src="${asset('/assets/js/pick-odds.js')}"></script>
<h2 class="odds-guide">${esc(t.guide)}</h2>`;
}
function workedExample(page,lang){
  const lead=/(<!--\/practice-panel-->\s*)(?:<p>[^<]+<\/p>|<p id="odds-threshold">[\s\S]*?<\/p>)(?=\s*<h2)/;
  if(!lead.test(page))throw Error('Missing odds introduction '+lang);
  const values={goal:0.5,low:compare(30,1,20).returned.any,high:compare(30,1,21).returned.any};
  const fmt=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2});
  const example=esc(require('./fair-threshold.json')[lang]).replace(/\{(\w+)\}/g,(_,k)=>'<bdi>'+fmt.format(values[k])+'</bdi>');
  return page.replace(lead,(_,marker)=>marker+'<p id="odds-threshold">'+example+'</p>');
}
module.exports={guide,copy,workedExample,style:'draw-odds'};
