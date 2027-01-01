const translations=require('./outcome-copy.json');
const {esc,asset,icon}=require('./event-page');
const outcomes=require('../assets/js/outcome-model');

function outcomeSection(page,lang,kind){
  const t=translations[lang],dice=kind==='dice';
  const count=dice?2:3,at=dice?7:2;
  const model=outcomes.distribution(kind,count);
  const result=outcomes.measure(model,'eq',at);
  const pct=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2});
  const num=new Intl.NumberFormat(lang);
  const max=Math.max(...model.ways);
  const opt=(value,label,selected)=>`<option value="${value}"${selected?' selected':''}>${label}</option>`;
  const options=(n,initial,start)=>Array.from({length:n},(_,i)=>opt(i+start,num.format(i+start),i+start===initial)).join('');
  const bar=(r,i)=>{
    const label=num.format(r.value)+' · '+pct.format(r.ways/model.total);
    return `<button type="button" class="oc-bar" aria-label="${label}" title="${label}" aria-pressed="${r.included}" data-value="${r.value}"><i style="height:${100*r.ways/max}%"></i><b>${num.format(r.value)}</b></button>`;
  };
  const markup=`<!--outcome--><section class="oc-lab" id="outcome-lab" data-kind="${kind}" aria-labelledby="oc-title" dir="${lang==='ar'?'rtl':'ltr'}">
<div class="oc-header"><h2 id="oc-title">${esc(t[kind])}</h2>
<div class="oc-actions"><button type="button" id="oc-use">${icon('arrow-up-right',17)}${esc(t.use)}</button><button type="button" id="oc-export" data-hits="${esc(t.hits)}" data-total="${esc(t.total)}" data-trials="${esc(t.trials)}">${icon('download',17)}${esc(t.csv)}</button></div></div>
<div class="oc-main">
<div class="oc-controls">
<div class="oc-fields">
<label><span>${esc(t[kind+'Count'])}</span><select id="oc-n">${options(outcomes.limits[kind],count,1)}</select></label>
<label><span>${esc(t.condition)}</span><select id="oc-op">${['eq','ge','le'].map(k=>opt(k,esc(t[k]),k==='eq')).join('')}</select></label>
<label><span id="oc-value-label">${esc(dice?t.sum:t.heads)}</span><select id="oc-target">${options(model.ways.length,at,model.low)}</select></label>
</div>
<div class="oc-values" role="status" aria-atomic="true">
<div class="oc-top"><span>${esc(t.chance)}</span><strong id="oc-prob" dir="ltr">${pct.format(result.probability)}</strong></div>
<div><span>${esc(t.ways)}</span><bdi id="oc-ways" dir="ltr">${result.hits} / ${model.total}</bdi></div>
<div><span id="oc-observed-label">${esc(dice?t.observedDice:t.observed)}</span><bdi id="oc-observed" dir="ltr">—</bdi></div>
</div></div>
<div class="oc-chart"><div class="oc-key"><span id="oc-label" dir="ltr">${esc(dice?t.sum:t.heads)} = ${num.format(at)}</span><bdi dir="ltr" id="oc-frac">${result.fraction.join(' / ')}</bdi></div>
<div id="oc-graph" dir="ltr" role="group" aria-labelledby="oc-value-label">${result.rows.map(bar).join('')}</div></div>
</div>
<div class="oc-notes"><p>${esc(t[kind+'Example'])}</p><p>${esc(t.compare)}</p></div>
</section><!--/outcome-->`;
  const assets=`<link rel="stylesheet" href="${asset('/assets/css/pick-outcome.css')}"><script defer src="${asset('/assets/js/outcome-model.js')}"></script><script defer src="${asset('/assets/js/pick-outcome.js')}"></script>`;
  const original=page.replace(/<!--outcome-->[\s\S]*?<!--\/outcome-->/g,'')
    .replace(/<!--outcome-deps-->[\s\S]*?<!--\/outcome-deps-->/g,'');
  const resultPage=original.replace(/<section\b[^>]*data-adsense-content[^>]*>/,tag=>markup+tag)
    .replace('</head>',()=>`<!--outcome-deps-->${assets}<!--/outcome-deps--></head>`);
  if(!resultPage.includes('id="outcome-lab"'))throw Error(kind+' '+lang+' intro missing');
  return resultPage;
}
module.exports={outcomeSection};
