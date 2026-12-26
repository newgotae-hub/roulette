'use strict';
const {asset,esc,prefix}=require('./event-page');
const copies=require('./draft-copy.json');
function add(page,lang,isTeam){
  const t=copies[lang],id=isTeam?'roster-input':'input-participants';
  const anchor=new RegExp('<textarea id="'+id+'"[^>]*>[\\s\\S]*?<\\/textarea>');
  const block=`<!--draft-ui--><div id="draft-box" data-confirm="${esc(t.confirm)}" data-restore="${esc(t.restore)}" hidden>
<label id="draft-label"><input type="checkbox" autocomplete="off" id="draft-remember" aria-describedby="draft-help">${esc(t.label)}</label>
<button type="button" id="draft-open" hidden>${esc(t.open)}</button>
<button type="button" id="draft-remove" hidden>${esc(t.remove)}</button>
<a id="draft-help" href="${prefix(lang)}privacy/#storage">${esc(t.device)}</a>
<span id="draft-error" hidden role="alert">${esc(t.error)}</span>
</div><!--/draft-ui-->`;
  const css='<!--draft-css--><link rel="stylesheet" href="'+asset('/assets/css/roster-draft.css')+'"><!--/draft-css-->';
  const script='<!--draft-js--><script src="'+asset('/assets/js/roster-draft.js')+'"></script><!--/draft-js-->';
  const clean=page.replace(/<!--draft-(ui|js|css)-->[\s\S]*?<!--\/draft-\1-->/g,'');
  const changed=clean.replace(anchor,m=>m+block)
    .replace(/<textarea id="(roster-input|input-participants|input-results)"(?! autocomplete="off")/g,'<textarea id="$1" autocomplete="off"')
    .replace('</head>',()=>css+'</head>')
    .replace(/<script src="\/assets\/js\/(?:team-generator|ladder)\.js/,s=>script+s);
  if(!changed.includes('id="draft-box"')||!changed.includes('<!--draft-js-->'))throw Error('Draft mount '+lang);
  return changed;
}
module.exports={add};
