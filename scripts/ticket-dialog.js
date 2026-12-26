'use strict';
const copy=require('./ticket-copy.json'),seating=require('./seating-copy.json');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function ticketDialog(page,lang){
  const c=copy[lang],w=key=>esc(c[key]);
  const {asset,prefix}=require('./event-page');
  const paper=require('./raffle-copy.json')[lang];
  const keep=Object.fromEntries(['finish','bounds','limit','invalid','prefixError','empty'].map(key=>[key,c[key]]));
  const wrap=(name,body)=>`<!--ticket-${name}-->${body}<!--/ticket-${name}-->`;
  const launch=wrap('start',`<button type="button" aria-haspopup="dialog" aria-controls="ticket-dialog" id="ticket-open">${w('open')}<span aria-hidden="true">↗</span></button>`);
  const guide=wrap('guide',`<article class="ticket-guide"><h2>${w('how')}</h2><p>${w('example').replace(/([AB]-[0-9]{4}|108-110|A-)/g,'<bdi dir="ltr">$1</bdi>')}</p></article>`);
  const markup=wrap('ui',`<dialog id="ticket-dialog" aria-labelledby="ticket-title" data-clarity-mask="true" dir="${lang==='ar'?'rtl':'ltr'}">
<h2 id="ticket-title">${w('open')}</h2>
<p id="ticket-tip">${w('tip')}</p>
<div class="ticket-fields">
<label>${w('first')}<input type="text" dir="ltr" id="ticket-first" inputmode="numeric" autocomplete="off" spellcheck="false" value="0101" autofocus></label>
<label>${w('last')}<input type="text" dir="ltr" id="ticket-last" inputmode="numeric" autocomplete="off" spellcheck="false" value="0120"></label>
<label>${w('prefix')}<input type="text" dir="auto" id="ticket-prefix" placeholder="A-" autocomplete="off" spellcheck="false"></label>
</div>
<label>${w('skip')}<textarea id="ticket-skip" rows="2" dir="ltr" autocomplete="off" spellcheck="false" placeholder="104, 108-110"></textarea></label>
<label id="ticket-check"><input type="checkbox" id="ticket-history">${w('previous')}</label>
<div id="ticket-preview" role="status" aria-atomic="true">
<div id="ticket-counts"><span>${w('ready')} <b id="ticket-ready"></b></span><span>${w('omitted')} <b id="ticket-omitted"></b></span></div>
<p id="ticket-sample" dir="ltr"></p>
<p id="ticket-error" hidden></p>
</div>
<button type="button" id="ticket-print" data-target="${prefix(lang)}raffle-tickets/" data-error="${esc(paper.failure)}">${esc(paper.open)} ↗</button>
<p id="ticket-warn" hidden>${w('warn')}</p>
<div class="ticket-actions"><button type="button" id="ticket-cancel">${esc(seating[lang].cancel)}</button><button type="button" id="ticket-apply">${w('apply')}</button></div>
</dialog>
<script id="ticket-errors" type="application/json">${JSON.stringify(keep).replaceAll('<','\\u003c')}</script>
<script src="/assets/js/ticket-range.js"></script>
<script src="${asset('/assets/js/raffle-sheet.js')}"></script>
`);
  const result=page.replace(/<!--ticket-(\w+)-->[\s\S]*?<!--\/ticket-\1-->/g,'')
    .replace('</head>',()=>wrap('style','<link rel="stylesheet" href="/assets/css/pick-tickets.css">')+'</head>')
    .replace(/(<span id="rp-sheet-duplicates" role="status" data-label=")([^"]+)"/,(_,tag,label)=>tag+label+' · '+w('unique')+'"')
    .replace('<textarea id="custom-list"',()=>wrap('unique','<p id="ticket-unique" role="status" hidden>'+w('unique')+' '+w('ready')+' <b></b></p>')+'<textarea id="custom-list"')
    .replace('<div id="tab-basic"',()=>launch+'<div id="tab-basic"')
    .replace('<h2 id="guide-title"',()=>guide+'<h2 id="guide-title"')
    .replace('<script src="/assets/js/lotto.js',()=>markup+'<script src="/assets/js/lotto.js');
  if(!['ticket-apply','ticket-open','ticket-guide'].every(term=>result.includes(term)))throw Error('Missing ticket controls '+lang);
  return result;
}
module.exports={ticketDialog};
