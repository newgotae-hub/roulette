'use strict';
const manuals=require('./draw-manuals.json');
const {specs,result}=require('../assets/js/party-example');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function exercise(mode,lang,labels){
  const {fields,caption}=specs[mode];
  const timed=mode==='race'||mode==='marble';
  if(mode==='marble'){
    const c=require('./marble-copy.json')[lang];
    labels[6]=c.mid;labels[7]=c.finish;labels[8]=c.second;
  }
  const text=i=>esc(labels[i]);
  const inputs=fields.map(([key,n,min,max],i)=>{
    const id='example-'+i;
    const view=timed?new Intl.NumberFormat(lang,{maximumFractionDigits:4,useGrouping:false}).format(n):n;
    const suffix=timed?' (s)':'';
    const range=mode==='orbit'?'':` <span dir="ltr">${min}–${max}</span>`;
    const control=mode==='orbit'
      ?`<select id="${id}"><option value="0">${text(13)}</option><option value="1">${text(14)}</option></select>`
      :`<input type="${timed?'text':'number'}" value="${esc(view)}" id="${id}" autocomplete="off" `+
        (timed?'maxlength="8" inputmode="decimal"':`min="${min}" max="${max}" inputmode="numeric"`)+'>';
    return `<label for="${id}"><strong>${text(key)}${suffix}${range}</strong>${control}</label>`;
  });
  const value=result(mode,fields.map(f=>f[1]),lang);
  const ids=fields.map((_,i)=>'example-'+i).join(' ');
  return `<fieldset class="party-exercise" data-clarity-mask="true" data-exercise="${mode}" data-error="${text(16)}">
<legend>${text(0)}</legend>
<div>${inputs.join('')}<div class="exercise-result"><strong id="exercise-caption">${text(caption)}</strong><output aria-labelledby="exercise-caption" for="${ids}" dir="ltr">${esc(value)}</output></div></div>
</fieldset>`;
}
function render(page,lang,mode,tip){
  const {labels:words,[mode]:parts}=manuals[lang];
  const translate=require('../assets/js/party-i18n')(lang);
  const rules=lang==='ko'?['먼저 탈출','최후 생존']:['First out','Last survivor'].map(key=>translate(key));
  const labels=[...words.slice(0,13),...rules,...words.slice(13)];
  if(labels.length!==17||parts.length!==7||!parts.every(Boolean))throw Error('Check '+lang+' '+mode);
  const [title,...body]=parts.map(esc);
  const paragraph=i=>`<article><h3>${body[i*2]}</h3><p>${body[i*2+1]}</p></article>`;
  const content=`<section class="party-notes party-manual" data-adsense-content="party" data-ad-after aria-labelledby="party-guide-title">
<h2 id="party-guide-title">${title}</h2>
<p class="draw-tip">${esc(tip)}</p>
${paragraph(0)}
${exercise(mode,lang,labels)}
${paragraph(1)}
${paragraph(2)}
</section>`;
  const base=lang==='ko'?'/':'/'+lang+'/';
  const links=mode==='market'?[['bracket','bracket-maker'],['jobs','classroom-jobs']]:
    mode==='bus'?[['weighted','weighted-wheel']]:[['presentation','presentation-order']];
  const tools=links.map(([tool,route])=>`<a href="${base}${route}/">${esc(require('./'+tool+'-copy.json')[lang].nav)}</a>`);
  return page.replace(/<section class="party-notes"[\s\S]*?<\/section>/,()=>content)
    .replace('<div class="party-reading">',()=>'<div class="party-reading">'+tools.join(''))
    .replace('</body>','<script src="/assets/js/party-example.js"></script>\n</body>');
}
module.exports={render};
