'use strict';
const {asset,esc,icon}=require('./event-page');
const copy=require('./team-editor-copy.json'),seats=require('./seating-copy.json'),balance=require('./balance-copy.json');
function add(page,lang){
  const t=copy[lang],b=balance[lang],s=seats[lang],w=k=>esc(t[k]);
  const strings={...t,undoPaste:require('./wheel-undo-paste.json')[lang],mean:b.mean,team:b.team,name:b.name,score:b.score,
    textRange:b.textRange,scoreRange:b.scoreRange,
    number:require('./party-report-copy.json')[lang].row};
  delete strings.how;delete strings.guide;
  const wrap=(k,v)=>'<!--tmedit-'+k+'-->'+v+'<!--/tmedit-'+k+'-->';
  const open=wrap('open',`<button id="tm-edit" type="button" aria-haspopup="dialog" aria-controls="tm-dialog" disabled>${w('edit')}</button>`);
  const save=wrap('save',`<button id="tm-save" type="button" aria-haspopup="dialog" aria-controls="tm-out" disabled>${w('output')}</button>`);
  const dir=lang==='ar'?'rtl':'ltr';
  const how=wrap('guide',`<article class="tm-guide"><h2>${w('how')}</h2><p>${w('guide')}</p></article>`);
  const info=wrap('info',`<p id="tm-edited" hidden>${w('edited')}</p>`);
  const markup=wrap('dialogs',`<dialog id="tm-dialog" class="tm-dialog" data-clarity-mask="true" dir="${dir}" aria-labelledby="tm-title" aria-describedby="tm-hint">
<header><h2 id="tm-title" tabindex="-1" autofocus>${w('edit')}</h2><p id="tm-hint">${w('hint')}</p></header>
<div class="tm-controls"><p id="tm-picked" role="status" aria-atomic="true"></p>
<button id="tm-undo" type="button" disabled>${esc(s.undo)}</button></div>
<div id="tm-board"></div>
<div class="tm-bottom"><p id="tm-invalid" role="alert" hidden>${w('invalid')}</p>
<div class="tm-row"><button id="tm-cancel" type="button">${esc(s.cancel)}</button><button id="tm-apply" type="button" class="tm-primary">${esc(s.apply)}</button></div></div></dialog>
<dialog id="tm-out" class="tm-dialog" dir="${dir}" aria-labelledby="tm-heading" data-clarity-mask="true">
<h2 id="tm-heading">${w('output')}</h2>
<p id="tm-summary"></p>
<label for="tm-scores"><input type="checkbox" id="tm-scores"> ${w('scores')}</label>
<div id="tm-range" dir="ltr"></div><div id="tm-preview" tabindex="0" role="region" aria-labelledby="tm-heading tm-summary tm-range"></div>
<div class="tm-row"><button type="button" id="tm-close">${esc(s.cancel)}</button>
<button type="button" id="tm-print">${icon('print',16)}${esc(s.print)}</button>
<button type="button" id="tm-excel" class="tm-primary">${icon('download',16)}Excel</button></div>
</dialog>
<section id="tm-paper" hidden data-clarity-mask="true" dir="${dir}"></section>
<script type="application/json" id="tm-copy">${JSON.stringify(strings).replaceAll('<','\\u003c')}</script>
<script src="${asset('/assets/js/pick-workbook.js')}"></script>
<script src="${asset('/assets/js/team-scores.js')}"></script>
<script src="${asset('/assets/js/team-plan.js')}"></script>
<script src="${asset('/assets/js/pick-feedback.js')}"></script>
<script src="${asset('/assets/js/team-editor.js')}"></script>`);
  const result=page.replace(/<!--tmedit-(\w+)-->[\s\S]*?<!--\/tmedit-\1-->/g,'')
    .replace('</head>',()=>wrap('style','<link rel="stylesheet" href="'+asset('/assets/css/team-editor.css')+'">')+'</head>')
    .replace('<button id="reroll-btn"',()=>open+'<button id="reroll-btn"')
    .replace(/<button id="export-btn"[^>]*>[\s\S]*?<\/button>/,m=>m+save)
    .replace('<div id="team-grid"',()=>info+'<div id="team-grid"')
    .replace(/<section [^>]*id="guide-section"[^>]*>\s*<div [^>]*>/,m=>m+how)
    .replace('<script src="/assets/js/team-generator.js',()=>markup+'<script src="/assets/js/team-generator.js');
  for(const k of ['guide','save','open','info','style','dialogs'])
    if(result.split('<!--tmedit-'+k+'-->').length!==2)throw Error(lang+' '+k);
  return result;
}
module.exports={add};
