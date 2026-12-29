'use strict';
const {asset,icon,esc}=require('./event-page');
const copy=require('./wheel-file-copy.json');
function add(html,lang){
  const clean=html.replace(/<!--wheel-file-(\w+)-->[\s\S]*?<!--\/wheel-file-\1-->/g,'');
  const t=copy[lang];
  // Cancel returns to the file options. Only the X closes the window.
  const cancel=esc(({fr:'Annuler',it:'Annulla'})[lang]||require('./seating-copy.json')[lang].cancel);
  const labels=JSON.parse(clean.match(/<script[^>]*id="rp-copy"[^>]*>([\s\S]*?)<\/script>/)[1]);
  const button=(id,txt,svg='',props='')=>`<button type="button" id="rpf-${id}" ${props}>${svg?icon(svg,17):''}<span>${esc(txt)}</span></button>`;
  const counts=(key='')=>`<dl class="rpf-counts"><div><dt>${esc(labels.rosterTitle)}</dt><dd id="rpf-${key}count"></dd></div><div hidden><dt></dt><dd id="rpf-${key}tickets"></dd></div><div><dt>${esc(labels.historyTitle)}</dt><dd id="rpf-${key}wins"></dd></div></dl>`;
  const panel=`<!--wheel-file-panel--><template id="wheel-file-ui">
${button('toggle',t.toggle,'open','aria-haspopup="dialog" aria-controls="rpf-dialog"')}
<dialog id="rpf-dialog" data-clarity-mask="true" aria-labelledby="rpf-title" data-loss="${esc(t.loss)}">
<div class="rp-dialog-top"><h2 id="rpf-title">${esc(t.toggle)}</h2><button type="button" class="rp-close" id="rpf-close" aria-label="${cancel}">${icon('x')}</button></div>
<div id="rpf-controls">
${counts()}
${button('roster',t.list,'download')}
${button('all',t.all,'download')}
<p>${esc(t.private)}</p>
${button('browse',t.open,'open','class="rp-primary"')}
<input id="rpf-file" type="file" hidden accept=".json,application/json">
</div>
<div id="rpf-preview" hidden>
${counts('next-')}
<div id="rpf-sample" data-clarity-mask="true"></div>
<p id="rpf-warning">${esc(t.warning)}</p>
${button('apply',t.replace,'open','class="rp-primary" aria-describedby="rpf-warning"')}
${button('cancel',cancel)}
</div>
<p id="rpf-error" role="alert" hidden data-invalid="${esc(t.bad)}" data-limit="${esc(t.limit)}"></p>
</dialog>
</template><script src="${asset('/assets/js/wheel-file.js')}"></script><!--/wheel-file-panel-->`;
  const guide=`<!--wheel-file-help--><section class="rpf-help"><h3>${esc(t.help)}</h3><p>${esc(t.steps)}</p></section><!--/wheel-file-help-->`;
  const page=clean.replace(/<script src="\/assets\/js\/pick-wheel\.js/,s=>panel+s)
    .replace(/(<p id="guide-step3-body"[^>]*>[\s\S]*?<\/p>\s*<\/article>\s*<\/div>)/,s=>s+guide);
  if(!page.includes('<!--wheel-file-panel-->')||!page.includes('<!--wheel-file-help-->'))throw Error('Missing file action on '+lang);
  return page;
}
module.exports={add};
