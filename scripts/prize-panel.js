'use strict';
const {esc,asset}=require('./event-page');
const copy=require('./prize-copy.json'),records=require('./record-copy.json');
const seating=require('./seating-copy.json'),ladder=require('./ladder-plan-copy.json');
const examples=require('./guide-examples.json');

function data(lang){
  const {prize,claim,pending,del,error}=records[lang];
  const {first,second,count}=ladder[lang];
  const [,draw,code,time]=examples[lang].record;
  const {open,edit,up,order,winner,invalid,short,next,done}=copy[lang];
  const {code:ticket,name,sheet}=require('./ticket-names-copy.json')[lang];
  return {lang,prize,del,first,second,count,open,edit,up,order,winner,invalid,short,next,done,linked:{code:ticket,name,sheet},
    columns:[draw,code,time,prize,claim],pending,error};
}

function add(page,lang){
  const o=copy[lang],s=seating[lang],r=records[lang],d=data(lang);
  const t=k=>esc(o[k]),wrap=(name,v)=>`<!--pdraw-${name}-->${v}<!--/pdraw-${name}-->`;
  const button=(key,label,attrs='')=>`<button type="button" id="pdraw-${key}"${attrs}>${esc(label)}</button>`;
  const block=`<section id="pdraw-panel" aria-label="${t('open')}">
${button('open',o.open,' aria-haspopup="dialog" aria-controls="pdraw-dialog"')}
<div id="pdraw-progress" hidden>
<p role="status" aria-atomic="true" id="pdraw-status"></p>
<div id="pdraw-exit">
${button('leave',o.leave)}
<p id="pdraw-help">${t('help')}</p>
</div>
</div>
</section>`;
  const dialog=`<dialog id="pdraw-dialog" aria-labelledby="pdraw-title" aria-describedby="pdraw-tip" dir="${lang==='ar'?'rtl':'ltr'}" data-clarity-mask="true">
<h2 id="pdraw-title">${t('open')}</h2>
<p id="pdraw-tip">${t('tip')}</p>
<details id="pdraw-sheet">
<summary>${esc(s.paste)}</summary>
<label for="pdraw-text">${t('sheet')}</label>
<textarea id="pdraw-text" rows="3" dir="auto" autocomplete="off" spellcheck="false" placeholder="${esc(d.first)}&#9;1&#10;${esc(d.second)}&#9;3"></textarea>
<label class="pdraw-check"><input id="pdraw-header" type="checkbox">${esc(s.skip)}</label>
${button('replace',o.replace)}
<p id="pdraw-sheet-error" hidden role="alert"></p>
</details>
<div class="pdraw-row pdraw-labels" aria-hidden="true"><b>${esc(r.prize)}</b><b>${esc(d.count)}</b></div>
<div id="pdraw-list"></div>
${button('add','＋ '+o.add)}
<div class="pdraw-footer">
<div id="pdraw-summary"><span>${t('total')}</span><output id="pdraw-total"></output></div>
<p id="pdraw-error" hidden role="alert"></p>
<div class="pdraw-actions">${button('cancel',s.cancel)}${button('apply',s.apply)}</div>
</div>
</dialog>
<script type="application/json" id="pdraw-labels">${JSON.stringify(d).replaceAll('<','\\u003c')}</script>
<script src="${asset('/assets/js/pick-workbook.js')}"></script>
<script src="${asset('/assets/js/draw-prizes.js')}"></script>
`;
  const book=button('excel','Excel',' aria-label="'+esc(r.export)+'" disabled');
  const guide=`<article class="ticket-guide" id="prize-draw"><h2>${t('how')}</h2><p>${t('guide')}</p></article>`;
  const result=page.replace(/<!--pdraw-(\w+)-->[\s\S]*?<!--\/pdraw-\1-->/g,'')
    .replace('</head>',()=>wrap('css',`<link rel="stylesheet" href="${asset('/assets/css/draw-prizes.css')}">`)+'</head>')
    .replace('<!--/ticket-start-->',()=>'<!--/ticket-start-->'+wrap('start',block))
    .replace('<!--/ticket-guide-->',()=>'<!--/ticket-guide-->'+wrap('example',guide))
    .replace('<button id="btn-export"',()=>wrap('book',book)+'<button id="btn-export"')
    .replace('<!--/ticket-ui-->',()=> '<!--/ticket-ui-->'+wrap('ui',dialog));
  for(const id of ['pdraw-open','pdraw-dialog','pdraw-excel','prize-draw']){
    if(result.split('id="'+id+'"').length!==2)throw Error('Prize controls '+lang+' '+id);
  }
  return result;
}
module.exports={add,data};
