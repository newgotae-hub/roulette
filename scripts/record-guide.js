'use strict';
const {esc,asset}=require('./event-page');
const record=require('./record-copy.json'),seating=require('./seating-copy.json'),examples=require('./guide-examples.json');
function format(lang){
  const [title,draw,code,time]=examples[lang].record,t=record[lang];
  return {headers:[draw,code,time,t.prize,t.claim],states:[t.pending,t.paid,t.miss]};
}
function guide(lang){
  const t=record[lang],s=seating[lang],r=examples[lang].record;
  const data={...t,line:require("./raffle-copy.json")[lang].lines[0],print:s.print,...format(lang),books:Object.keys(record).filter(k=>k!==lang).map(format)};
  const options=data.states.map((text,i)=>`<option value="${i}">${esc(text)}</option>`).join('');
  const meter=data.states.map((text,i)=>`<span>${esc(text)} <b id="rec-n${i}">0</b></span>`).join('');
  const button=(id,text,primary=false)=>`<button type="button" id="rec-${id}"${primary?' class="gp-primary"':''}>${esc(text)}</button>`;
  const scripts=['pick-paste','pick-workbook','record-sheet','pick-records'];
  return `<p class="gp-lead">${esc(t.intro)}</p>
<section class="gp-box" id="records" aria-labelledby="rec-title" data-clarity-mask="true">
<div class="gp-bar"><h2 id="rec-title">${esc(t.send)}</h2><div class="gp-actions">${button('print',s.print)}${button('export',t.export,true)}</div></div>
<div class="gp-summary" aria-live="polite">${meter}</div>
<details id="rec-edit" open>
<summary>${esc(t.add)}</summary>
<p id="rec-info">${esc(t.format)}</p>
<textarea rows="3" id="rec-data" dir="auto" aria-label="${esc(t.add)}" aria-describedby="rec-info" spellcheck="false" autocomplete="off" placeholder="A007&#10;A012&#10;A004"></textarea>
<div class="gp-actions"><label><input id="rec-skip" type="checkbox">${esc(s.skip)}</label>${button('paste',s.paste)}${button('example',t.sample)}${button('add',s.apply,true)}</div>
</details>
<p id="rec-warning" role="alert" hidden></p>
<div id="rec-panel" hidden>
<div class="rec-filter">
<input type="search" id="rec-search" placeholder="${esc(t.search)}" aria-label="${esc(t.search)}" autocomplete="off" spellcheck="false">
<select id="rec-state" aria-label="${esc(t.claim)}"><option value="-1">${esc(t.all)}</option>${options}</select>
</div>
<div class="gp-actions rec-options"><label><input id="rec-exact" type="checkbox">${esc(require("./exact-match.json")[lang])}</label><label id="rec-dups" hidden><input id="rec-only" type="checkbox"><span id="rec-repeat"></span></label><button type="button" id="rec-filtered" hidden></button></div>
<div class="rec-head" aria-hidden="true"><span>${esc(r[1])} · ${esc(r[3])}</span><span>${esc(r[2])}</span><span>${esc(t.prize)}</span><span>${esc(t.claim)}</span></div>
<ol id="rec-rows"></ol>
<p id="rec-none" hidden>${esc(t.empty)}</p>
<div id="rec-pager" class="gp-actions">${button('prev',t.prev)}<output id="rec-page"></output>${button('next',t.next)}</div>
</div>
<div class="gp-actions" id="rec-footer">${button('clear',s.clear)}${button('undo',s.undo)}</div>
<p class="gp-tip">${esc(t.tip)}</p>
</section>
<script type="application/json" id="rec-copy">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
${scripts.map(name=>'<script defer src="'+asset('/assets/js/'+name+'.js')+'"></script>').join('\n')}`;
}
module.exports={guide,copy:record,style:"record-print"};
