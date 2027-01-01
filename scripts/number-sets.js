'use strict';
const {esc,asset}=require('./event-page');
const copy=require('./number-sets.json');
function attach(page,lang,wrap){
  const t=copy[lang],ticket=require('./ticket-copy.json')[lang],m=require('../assets/js/number-copy.json')[lang];
  const field=(key,label,value,limit)=>`<label>${esc(label)}${limit?' <bdi>1–20</bdi>':''}<input id="ns-${key}" type="text" dir="ltr" inputmode="numeric" autocomplete="off" value="${value}" required></label>`;
  const attrs={omitted:ticket.omitted,unavailable:t.unavailable,bounds:ticket.bounds,limit:ticket.limit,invalid:ticket.invalid,empty:ticket.empty,short:t.short,copied:m.copied,eligible:t.eligible,repeat:t.repeatRows,distinct:t.distinctRows};
  const messages=Object.entries(attrs).map(([k,v])=>'data-'+k+'="'+esc(v)+'"').join(' ');
  const panel=`<section id="number-sets"${lang==='ar'?' dir="rtl"':''} tabindex="-1" aria-labelledby="ns-title" ${messages}>
<h2 id="ns-title">${esc(t.title)}</h2><p>${esc(t.example)}</p>
<form id="ns-form" novalidate autocomplete="off">
<div class="ns-actions"><button type="button" id="ns-six"><bdi dir="ltr">6/45 × 5</bdi></button><button type="button" id="ns-class">${esc(t.groups)}</button></div>
<div class="ns-fields">${field('first',ticket.first,1)}${field('last',ticket.last,45)}${field('per',t.per,6,true)}${field('sets',t.sets,5,true)}</div>
<details><summary>${esc(ticket.skip)}</summary><p id="ns-hint">${esc(ticket.tip)}</p><textarea id="ns-skip" aria-label="${esc(ticket.skip)}" aria-describedby="ns-hint" rows="2" dir="ltr" autocomplete="off" placeholder="4, 8-10"></textarea></details>
<label class="ns-rule"><input type="checkbox" id="ns-unique">${esc(t.unique)}</label>
<p id="ns-error" role="alert"></p>
<button type="submit" id="ns-draw" aria-controls="ns-result">${esc(t.action)}</button>
</form>
<div id="ns-result" hidden>
<h3 id="ns-summary" tabindex="-1" aria-describedby="ns-rules">${esc(m.resultTitle)} · <bdi id="ns-conditions" dir="ltr"></bdi></h3>
<p id="ns-rules"></p>
<ol id="ns-rows" dir="ltr" aria-labelledby="ns-summary"></ol>
<div class="ns-actions"><button id="ns-copy" type="button">${esc(m.btnCopy)}</button><button id="ns-file" type="button">Excel</button><span id="ns-feedback" role="status"></span></div>
<label id="ns-manual" hidden>${esc(m.copyPrompt)}<textarea readonly dir="ltr" rows="4"></textarea></label>
</div></section><script defer src="${asset('/assets/js/number-sets.js')}"></script>`;
  const jump='<a id="ns-jump" href="#number-sets" dir="auto">'+esc(t.action)+' <span aria-hidden="true">↓</span></a>';
  return page.replace(/<p id="hero-subtitle"[^>]*>[\s\S]*?<\/p>/,p=>p+wrap('jump',jump))
    .replace('<!--start-links-->',()=>wrap('sets',panel)+'<!--start-links-->')
    .replace('</head>',()=>wrap('setstyle','<link rel="stylesheet" href="'+asset('/assets/css/number-sets.css')+'">')+'</head>');
}
module.exports={copy,attach};
