'use strict';
const {esc,asset,prefix}=require('./event-page');
const copy=require('./runplan-copy.json'),sheet=require('./record-copy.json'),seating=require('./seating-copy.json');
const examples=require('./guide-examples.json'),league=require('./league-copy.json');
const {plan,clock,announce}=require('../assets/js/raffle-schedule');
function guide(lang){
  const r=sheet[lang],s=seating[lang],e=examples[lang],base=prefix(lang);
  const t={...copy[lang],entries:e.odds[2],start:league[lang].start,prize:r.prize,remove:r.del};
  const button=(id,msg,attr='')=>`<button type="button" id="run-${id}" ${attr}>${esc(msg)}</button>`;
  const defaultTiers=[[t.prize+' A',1,1],[t.prize+' B',3,2]];
  const sample=plan({entries:60,seconds:20,start:'14:00',tiers:defaultTiers});
  const row=(name,w,a,n)=>`<li>
    <label><span>${esc(t.prize)} <b>${n}</b></span><input type="text" dir="auto" maxlength="120" autocomplete="off" spellcheck="false" required value="${esc(name)}"></label>
    <label><span>${esc(t.win)}</span><input type="number" min="1" max="10000" required inputmode="numeric" value="${w}"></label>
    <label><span>${esc(t.alt)}</span><input type="number" min="0" max="10000" required inputmode="numeric" value="${a}"></label>
    <button class="run-remove" type="button" aria-label="${esc(r.del)} ${n}">×</button>
  </li>`;
  const summary=(k,id,n)=>`<div><dt>${esc(k)}</dt><dd id="run-${id}">${n}</dd></div>`;
  const actions=['pick-paste','pick-workbook','raffle-schedule','pick-runplan'];
  return `<p class="gp-lead">${esc(t.intro)}</p>
<section id="runplan" class="gp-box" data-clarity-mask="true" aria-labelledby="run-title">
<div class="gp-bar"><h2 id="run-title">${esc(t.setup)}</h2>
<div class="gp-actions">${button('save',r.export)}${button('print',s.print,'class="gp-primary"')}</div></div>
<div class="run-inputs">
<label>${esc(t.entries)}<input id="run-entries" type="number" min="1" max="10000" value="60" inputmode="numeric" required></label>
<label>${esc(t.start)}<input id="run-start" type="time" value="14:00" required></label>
<label>${esc(t.seconds)}<input id="run-seconds" type="number" min="1" max="600" value="20" inputmode="numeric" required></label>
</div>
<p>${esc(t.hint)}</p>
<div class="run-form">
<ol id="run-items">${defaultTiers.map(([name,w,a],i)=>row(name,w,a,i+1)).join('')}</ol>
<div class="gp-actions">${button('add',require('./weighted-copy.json')[lang].add)}${button('undo',s.undo,'disabled')}</div>
<details id="run-bulk"><summary>${esc(s.paste)}</summary>
<p id="run-bulkinfo">${esc(t.bulk)}</p>
<textarea rows="3" id="run-sheet" dir="auto" aria-label="${esc(s.paste)}" aria-describedby="run-bulkinfo" spellcheck="false" placeholder="${esc(t.prize)} A&#9;1&#9;1&#10;${esc(t.prize)} B&#9;3&#9;2"></textarea>
<div class="gp-actions"><label><input type="checkbox" id="run-header">${esc(s.skip)}</label>${button('paste',s.paste)}${button('apply',s.apply,'class="gp-primary"')}</div>
<p id="run-paste-warning" role="alert" hidden>${esc(t.bad)}</p></details>
</div>
<p id="run-error" role="alert" hidden></p>
<div id="run-result">
<dl id="run-counts" aria-live="polite">${summary(t.win,'wins',4)}${summary(t.alt,'alts',3)}${summary(t.left,'remaining',53)}</dl>
<table id="run-times">
<thead><tr>${[t.prize,t.no,t.yes].map(text=>'<th scope="col">'+esc(text)+'</th>').join('')}</tr></thead>
<tbody>${sample.rows.map(m=>`<tr><th scope="row">${esc(m.name)}</th><td dir="ltr">${clock(m.finish)}</td><td dir="ltr">${clock(m.last)}</td></tr>`).join('')}</tbody></table>
<p id="run-wrap" hidden>${esc(t.wrap)}</p>
<div id="run-announcement"><div class="gp-bar"><h3>${esc(t.script)}</h3>${button('copy',t.copy)}</div>
<p id="run-words" tabindex="0">${esc(announce(sample,t))}</p>
<textarea id="run-copybox" aria-label="${esc(t.script)}" rows="4" readonly hidden></textarea></div>
</div>
<aside class="run-more">
<p class="gp-tip">${esc(t.example)}</p>
<div class="gp-actions"><a href="#run-check">${esc(e.check[0])}</a><a href="${base}luckydraw/">${esc(require('./search-copy.json')[lang].titles[1])}</a><a href="${base}guides/winner-records/#records">${esc(r.send)}</a></div>
</aside></section>
<script type="application/json" id="run-copytext">${JSON.stringify(t).replaceAll('<','\\u003c')}</script>
${actions.map(k=>'<script defer src="'+asset('/assets/js/'+k+'.js')+'"></script>').join('\n')}`;
}
function prepare(html){
  return html.replace(/class="guide-lab" data-lab="event-draw-checklist"(?: id="run-check")?/,
    'class="guide-lab" data-lab="event-draw-checklist" id="run-check"');
}
module.exports={guide,copy,prepare,style:'raffle-schedule'};
