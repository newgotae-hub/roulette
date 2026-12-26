'use strict';
const {esc,asset,prefix,icon}=require('./event-page');
const copy=require('./partner-copy.json');
const {columnPrompt}=require('./column-dialog');
const prepare=(html,lang)=>columnPrompt(html,lang).replace(/(<p class="meta">[^<]*)2026-03-18/,(_,s)=>s+'2026-12-27');
function guide(lang){
  const c=copy[lang],s=require('./seating-copy.json')[lang],v=require('./presentation-copy.json')[lang];
  const b=require('./bracket-copy.json')[lang],r=require('./party-report-copy.json')[lang];
  const t={...c,name:require('./balance-copy.json')[lang].name,number:r.row,
    fail:require('./team-editor-copy.json')[lang].fail,go:v.go,pause:v.pause,large:v.large,close:v.close};
  delete t.lesson;delete t.how;delete t.intro;
  const w=k=>esc(c[k]);
  const btn=(k,text,opts='')=>`<button type="button" id="pr-${k}"${opts?' '+opts:''}>${esc(text)}</button>`;
  const meter=(k,txt)=>`<span>${esc(txt)}<b id="pr-${k}">0</b></span>`;
  const scripts=['random','pick-paste','pick-workbook','partner-plan','pick-partners'];
  return `<p class="gp-lead">${w('intro')}</p>
<section id="pairs" class="gp-box" data-clarity-mask="true" aria-labelledby="pr-title" dir="${lang==='ar'?'rtl':'ltr'}">
<div class="gp-bar"><h2 id="pr-title">${w('nav')}</h2>
<a href="${prefix(lang)}team-generator/">${esc(b.teamLink)} ↗</a></div>
<details id="pr-edit" open>
<summary>${esc(s.roster)} <span id="pr-size" dir="ltr">0 / 200</span></summary>
<p id="pr-instruction">${w('method')}</p>
<textarea id="pr-names" rows="4" aria-label="${esc(s.roster)}" aria-describedby="pr-instruction" autocomplete="off" spellcheck="false" dir="auto" placeholder="01&#10;02&#10;03"></textarea>
<div class="gp-actions" id="pr-actions"><span id="pr-paste"></span>${btn('example',s.example)}${btn('clear',s.clear)}</div>
<div class="pr-setup"><label for="pr-count">${w('rounds')} <span id="pr-limit" dir="ltr"></span>
<input id="pr-count" type="number" inputmode="numeric" min="1" max="199" step="1" value="3" required></label>
<label id="pr-rule" for="pr-odd">${w('odd')}
<select id="pr-odd"><option value="observer">${w('observer')}</option><option value="trio">${w('trio')}</option></select></label></div>
<p id="pr-five" hidden>${w('five')}</p>
<div class="gp-actions"><span>${esc(s.privacy)}</span>${btn('cancel',s.cancel,'hidden')}${btn('build',c.build,'class="gp-primary"')}</div>
</details>
<p id="pr-error" hidden role="alert"></p>
<div id="pr-results" hidden>
<div class="gp-summary" id="pr-metrics">${meter('total',c.rounds)}${meter('unique',c.unique)}${meter('repeat',c.repeat)}</div>
<div id="pr-stage">
<div class="pr-bar"><label for="pr-private"><input type="checkbox" id="pr-private">${w('private')}</label>
${btn('large',v.large,'aria-pressed="false"')}</div>
<div class="pr-filter"><label for="pr-who">${w('person')}</label><select id="pr-who"><option value="">${w('whole')}</option></select></div>
<div id="pr-pager"><button type="button" id="pr-prev" aria-label="${w('less')}" title="${w('less')}"><span aria-hidden="true">‹</span></button>
<select id="pr-select" aria-label="${w('roundLabel')}"></select><button type="button" id="pr-next" aria-label="${w('more')}" title="${w('more')}"><span aria-hidden="true">›</span></button></div>
<div id="pr-mine" hidden></div>
<div id="pr-clock"><label for="pr-minutes">${w('time')}<input type="number" min="0.5" max="60" step="0.5" inputmode="decimal" id="pr-minutes" value="2" required></label>
<span id="pr-time" dir="ltr" role="timer" aria-live="off">02:00</span>
${btn('go',v.go,'class="gp-primary"')}<button type="button" id="pr-reset" title="${w('reset')}" aria-label="${w('reset')}"><span aria-hidden="true">↺</span></button></div>
<div id="pr-feedback" role="status" aria-atomic="true"></div>
<ul id="pr-groups"></ul>
</div>
<div class="pr-bar" id="pr-scope"><label id="pr-one"><input type="checkbox" id="pr-current">${w('current')}</label><span id="pr-length" role="status"></span></div>
<div class="pr-bar" id="pr-export">${btn('again',c.again)}
<button type="button" id="pr-print">${icon('print',16)}${esc(s.print)}</button>
<button type="button" id="pr-xlsx" class="gp-primary">${icon('download',16)}Excel</button></div>
<p id="pr-note">${w('output')}</p>
</div>
</section>
<section class="pr-example"><h2>${w('how')}</h2><p>${w('lesson')}</p></section>
<script type="application/json" id="pr-copy">${JSON.stringify(t).replaceAll('<','\\u003c')}</script>
${scripts.map(k=>'<script defer src="'+asset('/assets/js/'+k+'.js')+'"></script>').join('\n')}`;
}
module.exports={guide,copy,prepare,style:'partners'};
