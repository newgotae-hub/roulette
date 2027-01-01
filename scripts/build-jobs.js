'use strict';
const {generate,esc,icon,button,roster,columns,confirmDialog,fileControls,guideSections}=require('./event-page');
const bracket=require('./bracket-copy.json'),presentation=require('./presentation-copy.json');
const seats=require('./seating-copy.json'),labels=require('./jobs-copy.json');
const copy={};
for(const [lang,text] of Object.entries(labels)){
  const {members,teamLink,original}=bracket[lang],{shuffle,range}=presentation[lang];
  const {prev,next}=require('./record-copy.json')[lang];
  copy[lang]={...text,presets:require('./duty-presets.json')[lang],adjacent:{prev,next},fail:require('./team-editor-copy.json')[lang].fail,members,teamLink,original,shuffle,range,roster:seats[lang].roster,exampleTeams:seats[lang].names.slice(0,12)};
}
generate({
  slug:'classroom-jobs',copy,category:'EducationalApplication',css:['pick-jobs'],scripts:['pick-workbook','jobs-engine','pick-jobs'],
  view(ctx){
    const {t}=ctx;
    const controls=`<div class="ev-options jb-roles">
<select id="jb-preset" aria-label="${esc(t.presets.choose)}" aria-describedby="jb-preview">
<option value="">${esc(t.presets.choose)}</option>
${['clean','lunch','exam'].map(key=>`<option value="${key}">${esc(t.presets[key])}</option>`).join('')}
</select>
<p id="jb-preview" role="status" hidden></p>
<button type="button" class="ev-button" id="jb-apply-preset" hidden>${esc(t.presets.apply)}</button>
<label for="jb-roles">${esc(t.roles)}</label>
<textarea id="jb-roles" rows="3" spellcheck="false" autocomplete="off" dir="auto" aria-describedby="jb-error"></textarea>
<div class="ev-actions">${button('jb-shuffle',t.shuffle,'shuffle',false,'ev-main')}${button('jb-original',t.original,'rows-3',false,'ev-quiet')}</div></div>`;
    return `${roster(ctx,controls)}
<section id="jb-panel" class="ev-panel" aria-label="${esc(t.title)}">
<div class="ev-toolbar">
<label class="jb-title">${icon('pencil-line',17)}<input id="jb-caption" dir="auto" maxlength="100" autocomplete="off" placeholder="${esc(t.caption)}" aria-label="${esc(t.caption)}"></label>
<div class="ev-actions">${button('jb-undo',t.undo,'rotate-ccw',true)}${fileControls(t,button('jb-excel','Excel','download'))}</div>
</div>
<div id="jb-settings">
<label>${esc(t.start)}<input id="jb-start" type="date" required min="1900-01-01" max="2197-12-31"></label>
<label>${esc(t.days)}<input id="jb-days" aria-describedby="jb-error" type="number" required inputmode="numeric" min="1" max="60"></label>
<div role="group" aria-labelledby="jb-week-label"><div id="jb-week-label">${esc(t.week)}</div><div id="jb-week"></div></div>
</div>
<div id="jb-excluded"></div>
<p id="jb-error" role="alert" hidden></p>
<div id="jb-result">
<div class="ev-line jb-stats"><div class="ev-choice">
${button('jb-schedule',t.schedule,'clipboard-list') }${button('jb-counts',t.counts,'users')}${button('jb-day',t.day,'maximize')}${button('jb-byName',t.byName,'users')}</div>
<div class="jb-balance" role="status"><span id="jb-unit">${esc(t.perPerson)}</span> <bdi id="jb-balance"></bdi></div></div>
<div class="ev-line jb-help"><span id="jb-hint" role="status"></span>${button('jb-cancel',t.cancel,'x',false,'ev-quiet')}</div>
<div id="jb-scroll" tabindex="0" role="region" aria-label="${esc(t.schedule)}"><table id="jb-table"></table></div>
<div id="jb-single" hidden>
<div class="jb-switch">${button('jb-prev',t.previousDay,'chevron-right',true)}
<select id="jb-index" aria-label="${esc(t.date)}"></select>${button('jb-forward',t.nextDay,'chevron-right',true)}</div>
<p id="jb-person" role="status" hidden></p>
<dl id="jb-detail"></dl>
</div>
<div class="ev-line jb-bottom"><bdi id="jb-dates"></bdi>${button('jb-advance',t.next,'arrow-right')}</div>
</div>
<div class="ev-print"><h2 id="jb-print-title"></h2><table id="jb-print-table"></table></div>
</section>
${columns(t)}
${confirmDialog(t)}`;
  },
  guide:({t})=>guideSections([[t.send,t.setup],[t.presets.lunch,t.presets.rule],[t.counts,t.fair],[t.next,t.carry]]),
  related:({teams,lang,seats})=>[['seating-chart/',seats],['team-generator/',teams],['presentation-order/',presentation[lang].title]]
});
