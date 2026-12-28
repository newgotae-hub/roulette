'use strict';
const {esc,asset}=require('./event-page');
const copy=require('./ticket-names-copy.json');
const columnCopy=require('./column-copy.json');

function add(html,lang){
  const m=copy[lang];
  const wrap=(k,s)=>`<!--tn-${k}-->${s}<!--/tn-${k}-->`;
  const {code,connected,confirm,missing,repeat,limit}=m;
  const t={line:require('./raffle-copy.json')[lang].lines[0],code,connected,confirm,missing,repeat,limit,replace:columnCopy[lang].replace};
  const head=wrap('style',`<link rel="stylesheet" href="${asset('/assets/css/ticket-names.css')}">`);
  const inp=wrap('inputs',`<div id="tn-ask" hidden>
<label class="rp-sheet-check"><input id="tn-mode" type="checkbox" aria-controls="tn-choose">${esc(m.mode)}</label>
<div id="tn-choose" hidden>
<label for="tn-person">${esc(m.name)}</label><select id="tn-person" aria-describedby="tn-note"></select>
<p id="tn-note">${esc(m.help)}</p>
<p id="tn-error" role="status" hidden></p>
</div></div>`);
  const box=wrap('block',`<div id="tn-info" dir="${lang==='ar'?'rtl':'ltr'}">
<p id="tn-help">${esc(m.hint)}</p>
<div id="tn-linked" hidden><span id="tn-count" role="status"></span><button type="button" id="tn-unlink">${esc(m.detach)}</button></div>
</div>`);
  const warning=wrap('export',`<p id="tn-export" role="status" hidden>${esc(m.excel)}</p>`);
  const script=wrap('script',`<script type="application/json" id="tn-copy">${JSON.stringify(t).replaceAll('<','\\u003c')}</script>
<script src="${asset('/assets/js/ticket-names.js')}"></script>`);
  const guide=wrap('guide',`<article class="ticket-guide" id="number-and-name"><h2>${esc(m.heading)}</h2><p>${esc(m.guide)}</p></article>`);
  const out=html.replace(/<!--tn-(\w+)-->[\s\S]*?<!--\/tn-\1-->/g,'')
    .replace('</head>',()=>head+'</head>')
    .replace('<div id="rp-sheet-extra"',p=>inp+p)
    .replace(/<textarea id="custom-list"[^>]*><\/textarea>/,p=>p+box)
    .replace('<div id="history-list"',p=>warning+p)
    .replace('<script src="/assets/js/draw-prizes.js',p=>script+p)
    .replace('<!--/pdraw-example-->',p=>p+guide);
  for(const key of ['tn-person','tn-ask','tn-copy','tn-info','tn-export','number-and-name']){
    if(out.split('id="'+key+'"').length!==2)throw Error(key+' '+lang);
  }
  return out;
}
module.exports={add};
