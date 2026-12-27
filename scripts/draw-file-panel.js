'use strict';
const {asset,icon,esc}=require('./event-page');
const words=require('./draw-file-copy.json');
const wheel=require('./wheel-file-copy.json');
const ticket=require('./ticket-copy.json');
const seating=require('./seating-copy.json');

function add(page,lang){
  const t=words[lang],w=wheel[lang],cancel=seating[lang].cancel;
  const history=page.match(/id="label-history-title">([^<]+)</)?.[1];
  if(!history)throw Error('Draw history label '+lang);
  const wrap=(name,html)=>`<!--df-${name}-->${html}<!--/df-${name}-->`;
  const btn=(key,label,svg='',props='')=>`<button type="button" id="draw-file-${key}" ${props}>${svg?icon(svg,17):''}<span>${esc(label)}</span></button>`;
  const head=wrap('css',`<link rel="stylesheet" href="${asset('/assets/css/draw-file.css')}">`);
  const toggle=wrap('toggle',btn('toggle',w.toggle,'open','aria-controls="draw-file-dialog" aria-haspopup="dialog"'));
  const hint=wrap('hint',`<p id="draw-file-hint" hidden>${esc(t.hint)}</p>`);
  const body=wrap('body',`<dialog id="draw-file-dialog" data-clarity-mask="true" aria-labelledby="draw-file-title" dir="${lang==='ar'?'rtl':'ltr'}" data-loss="${esc(w.loss)}">
<div class="draw-file-header"><h2 id="draw-file-title">${esc(w.toggle)}</h2><button type="button" aria-label="${esc(cancel)}" id="draw-file-close">${icon('x',19)}</button></div>
<dl>
<div><dt>${esc(ticket[lang].ready)}</dt><dd id="draw-file-ready" dir="ltr"></dd></div>
<div><dt>${history}</dt><dd id="draw-file-rounds"></dd></div>
<div><dt>${esc(t.left)}</dt><dd id="draw-file-prizes"></dd></div>
</dl>
<section id="draw-file-actions">
<label id="draw-file-opt" hidden><input id="draw-file-include" type="checkbox" aria-describedby="draw-file-privacy">${esc(t.include)}</label>
<p id="draw-file-privacy">${esc(t.privacy)}</p>
${btn('save',t.save,'download','aria-describedby="draw-file-privacy"')}
${btn('open',t.open,'open')}
<input type="file" id="draw-file-file" hidden accept=".json,application/json">
</section>
<section id="draw-file-preview" hidden>
<p id="draw-file-names" hidden>${esc(t.names)}</p>
<p id="draw-file-warning">${esc(t.warning)}</p>
${btn('apply',w.replace,'open','aria-describedby="draw-file-warning"')}
${btn('cancel',cancel)}
</section>
<p id="draw-file-error" hidden role="alert" data-bad="${esc(t.bad)}" data-limit="${esc(w.limit)}"></p>
</dialog>
<script src="${asset('/assets/js/draw-file.js')}"></script>`);
  const help=wrap('help',`<article class="ticket-guide" id="resume-draw"><h2>${esc(t.heading)}</h2><p>${esc(t.steps)}</p></article>`);
  const result=page.replace(/<!--df-(\w+)-->[\s\S]*?<!--\/df-\1-->/g,'')
    .replace('</head>',()=>head+'</head>')
    .replace('<!--pdraw-book-->',s=>toggle+s)
    .replace('<!--/pdraw-start-->',s=>s+hint)
    .replace('<!--/pdraw-ui-->',s=>s+body)
    .replace('<!--/tn-guide-->',s=>s+help);
  for(const id of ['draw-file-toggle','draw-file-hint','draw-file-dialog','resume-draw']){
    if(result.split('id="'+id+'"').length!==2)throw Error('Draw files '+lang+' '+id);
  }
  return result;
}
module.exports={add};
