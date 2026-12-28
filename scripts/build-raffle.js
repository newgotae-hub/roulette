'use strict';
const {generate,esc,button,icon,guideSections}=require('./event-page');
const copy=require('./raffle-copy.json'),tickets=require('./ticket-copy.json');
const labels=require('./record-copy.json'),search=require('./search-copy.json');
for(const [lang,t] of Object.entries(copy)){
  t.ids=tickets[lang];t.preview=require('./column-copy.json')[lang].preview;
  t.blocked=require('./party-report-copy.json')[lang].blocked;
  t.next=labels[lang].next;t.prev=labels[lang].prev;
}
generate({
  slug:'raffle-tickets',copy,category:'DesignApplication',sheet:true,
  css:['pick-raffle'],scripts:['ticket-range','raffle-sheet','ticket-paper','pick-workbook','pick-raffle'],
  view({t,lang}){
    const input=(id,label,attr)=>`<label><span>${esc(label)}</span><input type="text" autocomplete="off" spellcheck="false" dir="auto" id="rt-${id}" ${attr}></label>`;
    const b=(id,label,ico,cls='')=>button('rt-'+id,label,ico,false,cls);
    return `<section class="ev-panel ev-roster rt-form" aria-label="${esc(t.nav)}">
<div class="ev-choice" role="group" aria-label="${esc(t.ticket)}">${b('range',t.range)}${b('codes',t.codes)}</div>
<div id="rt-range-fields">
<div class="rt-pair">${input('start',t.ids.first,'value="0001" inputmode="numeric" maxlength="16"')}${input('end',t.ids.last,'value="0030" inputmode="numeric" maxlength="16"')}</div>
${input('prefix',t.ids.prefix,'value="A-" maxlength="24"')}
<label><span>${esc(t.ids.skip)}</span><textarea id="rt-skip" rows="2" autocomplete="off" dir="auto" spellcheck="false" placeholder="4, 18-20"></textarea></label>
</div>
<div id="rt-paste-fields" hidden>
<div class="ev-line"><label for="custom-list">${esc(t.ticket)}</label>${button('rt-clear',t.clear,'trash-2',true,'ev-quiet')}</div>
<div id="rt-paste"></div>
<textarea id="custom-list" wrap="off" rows="6" autocomplete="off" dir="auto" spellcheck="false" placeholder="A-0001&#10;A-0002&#10;B-0001"></textarea>
<div id="rt-review" hidden><button type="button" id="rt-jump"></button><span id="rt-progress" dir="ltr"></span><button type="button" id="rt-another">${esc(t.next)}</button></div>
<p>${esc(t.ids.unique)}</p></div>
<div class="rt-art">
${input('title',t.event,'maxlength="40" placeholder="'+esc(t.sample)+'"')}
${input('note',t.note,'maxlength="36"')}
<div class="rt-pair">
<label><span>${esc(t.paper)}</span><select id="rt-paper"><option>A4</option><option>Letter</option></select></label>
<fieldset><legend>${esc(t.ink)}</legend><div id="rt-colors">${[0,1,2,3].map(i=>`<button type="button" aria-label="${esc(t.ink)} · ${esc(t.tones[i])}" title="${esc(t.tones[i])}" data-tone="${i}" aria-pressed="${i===0}">${icon('check',16)}</button>`).join('')}</div></fieldset>
</div>
</div>
<div class="ev-private">${icon('lock',14)}<small>${esc(t.privacy)}</small></div>
</section>
<section class="ev-panel rt-body" aria-labelledby="rt-label">
<div class="rt-overview">
<div class="ev-line rt-top"><h2 id="rt-label">${esc(t.preview)}</h2>
<p id="rt-stats" aria-live="polite" aria-atomic="true">${esc(t.ids.ready)} <b id="rt-count"></b> <span id="rt-omit" hidden>${esc(t.ids.omitted)} <b></b></span></p></div>
<div id="rt-show"><canvas id="rt-card" role="img" width="1080" height="552"></canvas><p id="rt-invalid" role="alert" hidden></p></div>
</div>
<div class="rt-options">
<div class="rt-final">
<label id="rt-batch" hidden><span>${esc(t.part)}</span><select id="rt-part"></select></label>
<label hidden id="rt-scope"><input type="checkbox" id="rt-subset"><span>${esc(t.scope)}</span></label>
<div class="ev-actions">
${b('pdf','PDF','download','ev-main') }${b('xlsx','Excel','download') }
${b('send',t.toDraw,'arrow-right') }
</div>
<p id="rt-busy" role="status" hidden></p><p id="rt-error" role="alert" hidden></p>
</div>
<div id="rt-nav" class="ev-line">
<label>${esc(t.page)} <input type="number" inputmode="numeric" min="1" value="1" id="rt-page"> / <b id="rt-pages"></b></label>
<div class="ev-actions">${b('prev',t.prev)}${b('next',t.next)}</div></div>
<div id="rt-slots" dir="ltr" role="group" aria-label="${esc(t.ticket)}"></div>
</div></section>`;
  },
  guide({t,lang}){
    return guideSections([[t.how,t.exampleIDs],[t.paper+' · A4 / Letter',t.printHelp],[t.toDraw,t.handoff]]);
  },
  related({lang}){
    return [['luckydraw/',search[lang].titles[1]],['guides/winner-records/#records',labels[lang].title],
      ['guides/fair-random-draw/#odds',require('./fair-copy.json')[lang].title],
      ['guides/event-draw-checklist/#runplan',require('./runplan-copy.json')[lang].title]];
  }
});
