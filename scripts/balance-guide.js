'use strict';
const {esc,asset,prefix}=require('./event-page');
const copy=require('./balance-copy.json'),sheet=require('./record-copy.json'),seating=require('./seating-copy.json');
function guide(lang){
  const r=sheet[lang],s=seating[lang],base=prefix(lang),bracket=require('./bracket-copy.json')[lang];
  const t={...copy[lang],blocked:bracket.storageError};
  const btn=(k,txt,option='')=>`<button type="button" id="bal-${k}"${option?' '+option:''}>${esc(txt)}</button>`;
  const codes=['pick-paste','pick-workbook','team-balance','pick-balance'];
  return `<p class="gp-lead">${esc(t.intro)}</p>
<section class="gp-box" id="balance" data-clarity-mask="true" aria-labelledby="bal-title">
<div class="gp-bar"><h2 id="bal-title">${esc(t.send)}</h2><a href="${base}team-generator/">${esc(bracket.teamLink)} ↗</a></div>
<details id="bal-import" open>
<summary>${esc(s.paste)}</summary>
<p id="bal-format">${esc(t.format)}</p>
<textarea id="bal-sheet" rows="4" aria-label="${esc(s.roster)}" dir="auto" aria-describedby="bal-format" spellcheck="false" autocomplete="off" placeholder="A&#9;01&#9;90&#10;A&#9;02&#9;80&#10;B&#9;03&#9;60&#10;B&#9;04&#9;50"></textarea>
<div class="gp-actions"><label><input type="checkbox" id="bal-skip">${esc(s.skip)}</label>${btn('paste',s.paste)}${btn('sample',r.sample)}${btn('use',s.apply,'class="gp-primary"')}</div>
</details>
<p id="bal-error" role="alert" hidden></p>
<div id="bal-panel" hidden>
<div class="gp-bar" id="bal-toolbar">
<label><span>${esc(t.gap)}</span>
<select id="bal-metric"><option value="avg">${esc(t.mean)}</option><option value="sum">${esc(t.sum)}</option></select></label>
${btn('undo',s.undo,'disabled')}</div>
<div id="bal-proposal"><div id="bal-data" aria-live="polite" aria-atomic="true"><span id="bal-status"></span>
<strong id="bal-change" dir="ltr"></strong><div id="bal-pair" hidden></div></div>
${btn('swap',t.apply,'class="gp-primary" hidden')}</div>
<div id="bal-groups"></div>
<div class="gp-actions" id="bal-footer">${btn('save',r.export)}
<a href="${base}bracket-maker/">${esc(bracket.send)}</a>
<a href="${base}round-robin/">${esc(require('./league-copy.json')[lang].send)}</a>
</div>
</div>
<p class="gp-tip">${esc(t.tip)}</p><p>${esc(t.method)}</p>
</section>
<script type="application/json" id="bal-copy">${JSON.stringify(t).replaceAll('<','\\u003c')}</script>
${codes.map(k=>'<script defer src="'+asset('/assets/js/'+k+'.js')+'"></script>').join('\n')}`;
}
function prepare(html){
  return html.replace(/(<p class="meta">[^<]*)2026-03-18/,(_,prefix)=>prefix+'2026-12-27');
}
module.exports={guide,copy,prepare,style:'team-balance'};
