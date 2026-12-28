'use strict';
const {asset,esc,icon}=require('./event-page');
const copy=require('./ladder-plan-copy.json'),seating=require('./seating-copy.json');
const records=require('./record-copy.json'),bingo=require('./bingo-copy.json');
const L=require('../assets/js/ladder-plan');
function add(page,lang){
  const t=copy[lang],s=seating[lang],r=records[lang],w=k=>esc(t[k]);
  const wrap=(k,body)=>'<!--ladplan-'+k+'-->'+body+'<!--/ladplan-'+k+'-->';
  const launch=wrap('open',`<div class="lp-entry"><button type="button" id="lp-open" aria-haspopup="dialog" aria-controls="lp-plan">${icon('users-round',16)}<span>${w('open')}</span><span aria-hidden="true">›</span></button></div>`);
  const reveal=wrap('reveal',`<button type="button" id="lp-reveal" disabled>${w('reveal')}</button>`);
  const exports=wrap('export',`<div id="lp-actions" hidden><button type="button" id="lp-excel">${icon('download',16)}Excel</button><button type="button" id="lp-print">${icon('print',16)}${esc(s.print)}</button><button type="button" aria-haspopup="dialog" aria-controls="lp-choose" id="lp-send">${esc(r.send)} ${icon('arrow-right',15)}</button></div>`);
  const how=wrap('how',`<article class="lp-guide"><h2>${w('how')}</h2><p>${w('guide')}</p></article>`);
  const strings={...t,trace:require('./ladder-trace-copy.json')[lang],del:r.del,dups:bingo[lang].repeats,exportError:r.error};
  delete strings.how;delete strings.guide;
  const direction=lang==='ar'?'rtl':'ltr';
  const markup=wrap('ui',`<dialog class="lp-dialog" id="lp-trace" dir="${direction}" aria-labelledby="lp-caption" data-clarity-mask="true">
<div class="lp-head"><h2 id="lp-caption">${esc(strings.trace)}</h2><form method="dialog"><button type="submit" autofocus>${esc(require('./presentation-copy.json')[lang].close)}</button></form></div>
<div aria-live="polite" aria-atomic="true"><bdi id="lp-person"></bdi>
<svg viewBox="-20 -22 1040 844" preserveAspectRatio="none" aria-hidden="true"></svg>
<bdi id="lp-prize"></bdi><time id="lp-time"></time></div>
<div class="lp-travel"><button type="button" id="lp-prev">${esc(r.prev)}</button><button type="button" id="lp-next">${esc(r.next)}</button></div></dialog>
<dialog class="lp-dialog" id="lp-plan" dir="${direction}" aria-labelledby="lp-title" data-clarity-mask="true">
<div class="lp-head"><h2 id="lp-title">${w('open')}</h2><b id="lp-total"></b></div>
<div class="lp-templates"><button type="button" id="lp-prizes">${w('prize')}</button><button type="button" id="lp-list">${w('current')}</button></div>
<p id="lp-table-hint">${w('tableHint')}</p>
<button type="button" id="lp-undo-table" hidden>${w('undo')}</button>
<p id="lp-table-error" role="alert" hidden></p>
<div class="lp-row lp-heading" aria-hidden="true"><span>${w('label')}</span><span>${w('count')}</span></div>
<div id="lp-rows"></div>
<button type="button" id="lp-add"><span aria-hidden="true">＋</span> ${w('add')}</button>
<div class="lp-rest"><label for="lp-rest">${w('rest')}</label><div class="lp-row"><input type="text" autocomplete="off" dir="auto" id="lp-rest" value="${w('again')}"><output id="lp-left" aria-live="polite"></output></div></div>
<p id="lp-note" role="status" hidden></p>
<div class="lp-foot"><button type="button" id="lp-cancel">${esc(s.cancel)}</button><button type="button" class="lp-main" id="lp-apply">${esc(s.apply)}</button></div>
</dialog>
<dialog class="lp-dialog" id="lp-choose" dir="${direction}" aria-labelledby="lp-send-title" data-clarity-mask="true">
<h2 id="lp-send-title">${esc(r.send)}</h2><p>${w('select')}</p>
<div id="lp-targets"></div>
<div class="lp-foot"><button type="button" id="lp-back">${esc(s.cancel)}</button><button type="button" class="lp-main" id="lp-go">${esc(s.apply)} <span></span> ${icon('arrow-right',15)}</button></div>
</dialog>
<section id="lp-paper" dir="${direction}" hidden data-clarity-mask="true"></section>
<script type="application/json" id="lp-strings">${JSON.stringify(strings).replaceAll('<','\\u003c')}</script>
<script src="${asset('/assets/js/pick-workbook.js')}"></script>
<script src="${asset('/assets/js/quantity-table.js')}"></script>
<script src="${asset('/assets/js/ladder-plan.js')}"></script>
<script src="${asset('/assets/js/ladder-panel.js')}"></script>`);
  const result=page.replace(/<!--ladplan-(\w+)-->[\s\S]*?<!--\/ladplan-\1-->/g,'')
    .replace('</head>',()=>wrap('style','<link rel="stylesheet" href="'+asset('/assets/css/ladder-panel.css')+'">')+'</head>')
    .replace(/(<p id="participants-limit-hint"[^>]*>)([^<]*)(<\/p>)/,(_,a,b,c)=>a+b.replace(/\b15\b/g,L.max)+c)
    .replace(/<textarea id="input-participants"/,()=>wrap('dup','<p id="lp-dup" role="status" hidden></p>')+'<textarea id="input-participants"')
    .replace('<div id="mismatch-alert"',()=>launch+'<div id="mismatch-alert"')
    .replace(/(<h2 id="label-result-title"[^>]*>[^<]*<\/h2>)/,m=>m+reveal)
    .replace(/(<div id="results-list"[\s\S]*?<\/div>\s*<\/div>)/,m=>m+exports)
    .replace('<h2 id="guide-title"',()=>how+'<h2 id="guide-title"')
    .replace('<script src="/assets/js/ladder.js',()=>markup+'<script src="/assets/js/ladder.js');
  for(const id of ['lp-open','lp-plan','lp-dup','lp-reveal','lp-send','lp-paper','lp-strings']){
    if(result.split('id="'+id+'"').length!==2)throw Error('Incomplete ladder controls '+lang+' '+id);
  }
  return result;
}
module.exports={add};
