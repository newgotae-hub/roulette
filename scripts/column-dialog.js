const {esc,asset}=require('./event-page');
const copy=require('./column-copy.json'),shared=require('./seating-copy.json');
function columnPrompt(html,lang){
  const t=copy[lang],c=shared[lang];
  const markup=`<!--sheet-choice--><dialog id="rp-sheet-dialog" aria-labelledby="rp-sheet-title" data-clarity-mask="true" dir="${lang==='ar'?'rtl':'ltr'}">
<h2 id="rp-sheet-title">${esc(c.paste)}</h2>
<div id="rp-sheet-primary-row"><label for="rp-sheet-primary">${esc(t.source)}</label><select id="rp-sheet-primary" data-all="${esc(c.all)}"></select></div>
<div id="rp-sheet-extra"><label for="rp-sheet-prefix">${esc(t.prefix)}</label><select id="rp-sheet-prefix" data-none="${esc(t.none)}"></select></div>
<label class="rp-sheet-check"><input id="rp-sheet-skip" type="checkbox">${esc(c.skip)}</label>
<label class="rp-sheet-check"><input id="rp-sheet-replace" type="checkbox">${esc(t.replace)}</label>
<div id="rp-sheet-preview"><div class="rp-sheet-label"><span>${esc(t.preview)}</span><span id="rp-sheet-duplicates" role="status" data-label="${esc(t.duplicates)}" hidden></span></div>
<div id="rp-sheet-values"></div></div>
<p>${esc(c.privacy)}</p>
<div class="rp-sheet-actions">
<button type="button" id="rp-sheet-cancel">${esc(c.cancel)}</button>
<button type="button" id="rp-sheet-apply" data-label="${esc(c.apply)}">${esc(c.apply)}</button></div>
</dialog><!--/sheet-choice-->`;
  const deps=`<!--sheet-deps--><link rel="stylesheet" href="${asset('/assets/css/pick-columns.css')}"><script defer src="${asset('/assets/js/pick-columns.js')}"></script><!--/sheet-deps-->`;
  const result=html.replace(/<!--sheet-choice-->[\s\S]*?<!--\/sheet-choice-->/g,'')
    .replace(/<!--sheet-deps-->[\s\S]*?<!--\/sheet-deps-->/g,'')
    .replace('</head>',()=>deps+'</head>')
    .replace('</body>',()=>markup+'</body>');
  if(!result.includes('id="rp-sheet-dialog"'))throw Error('Missing import dialog '+lang);
  return result;
}
module.exports={columnPrompt};
