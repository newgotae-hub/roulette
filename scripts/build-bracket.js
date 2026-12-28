const {generate,icon,button,esc,columns,confirmDialog,roster,tournamentFiles,guideSections}=require('./event-page');
const bracket=require('./bracket-copy.json'),league=require('./league-copy.json');
const plans=require('./bracket-schedule-copy.json');
const copy={};
for(const [lang,labels] of Object.entries(bracket)){
  const {court,courts,start,end,interval,timetable}=league[lang];
  copy[lang]={...labels,court,courts,start,end,interval,timetable:lang==='ko'?'경기 시간표':timetable,...plans[lang]};
}
generate({
  slug:'bracket-maker', copy,css:['tournament-sheets','pick-bracket'],scripts:['tournament-names','pick-workbook','tournament-sheets','bracket-engine','pick-bracket'],
  view(ctx){
    const {t}=ctx;
    const settings=`<div class="ev-options">
<div class="ev-choice" role="group" aria-label="${esc(t.roster)}">
${button('list-order',t.original,'list')}${button('seed-order',t.seed,'rows-3')}
</div>
<label class="ev-check"><input type="checkbox" id="bronze">${esc(t.bronze)}</label>
${button('draw',t.draw,'shuffle',false,'ev-main')}
</div>`;
    return `${roster(ctx,settings)}
<section id="bracket" class="ev-panel" aria-labelledby="ev-progress">
<div class="ev-toolbar"><h2 id="ev-progress">${icon('trophy',20)}<span aria-live="polite"></span></h2>
<div class="ev-actions">${button('undo',t.undo,'rotate-ccw',true)}${button('reset',t.reset,'trash-2',true)}${tournamentFiles(t,ctx.lang)}</div></div>
<div class="br-navigation">
<div class="ev-choice" role="group" aria-label="${esc(t.title)}">
${button('br-tree-mode',t.nav,'trophy')}${button('br-time-mode',t.timetable,'timer')}
</div>
<div class="draw-info"><p id="draw-tip">${esc(t.tip)}</p><span id="draw-meta"></span></div>
<div id="br-end" role="status" hidden>${esc(t.end)} <bdi id="br-end-time" dir="ltr"></bdi></div>
</div>
<div id="br-timing" hidden>
<div class="br-fields">
<label>${esc(t.courts)}<input type="number" inputmode="numeric" id="br-courts" min="1" max="16" step="1" required></label>
<label>${esc(t.start)}<input type="time" id="br-start" required></label>
<label>${esc(t.interval)}<input type="number" inputmode="numeric" id="br-minutes" min="1" max="360" step="1" required></label>
<label>${esc(t.rest)}<input type="number" inputmode="numeric" id="br-rest" min="0" max="180" step="1" required></label>
</div>
<label class="ev-check" hidden id="br-standalone"><input id="br-solo" type="checkbox">${esc(t.solo)}</label>
<p id="br-invalid" hidden role="alert">${esc(t.invalidPlan)}</p>
<p class="br-note" id="br-rule">${esc(t.rule)}</p>
<div class="br-fixtures" role="region" tabindex="0" aria-label="${esc(t.timetable)}"></div>
</div>
<div class="br-view" tabindex="0" role="region" aria-label="${esc(t.title)}" dir="ltr"><div id="tree"></div></div>
<div class="ev-line br-footer">
<select id="round-picker" aria-label="${esc(t.matches)}"></select>
${button('next-match',t.next,'arrow-right')}
</div>
<div class="ev-print" id="br-print"></div>
</section>
${columns(t)}
${confirmDialog(t)}
<dialog class="ev-dialog" id="score-dialog" aria-labelledby="score-title">
<h2 id="score-title"></h2>
<form id="score-form" novalidate>
<div id="score-inputs">${[0,1].map(i=>`<label><bdi></bdi><input type="number" inputmode="numeric" min="0" max="9999" step="1" required id="points-${i}"></label>`).join('')}</div>
<fieldset id="tiebreak" hidden><legend>${esc(t.tie)}</legend>
${[0,1].map(i=>`<label class="ev-check"><input type="radio" name="choice" value="${i}"><bdi></bdi></label>`).join('')}</fieldset>
<p id="score-error" role="alert" hidden>${esc(t.scoreError)}</p>
<div class="ev-actions">${button('clear-score',t.reset,'trash-2',true)}${button('close-score',t.cancel)}<button type="submit" class="ev-button ev-main" id="enter-score">${esc(t.apply)}</button></div>
</form>
</dialog>`;
  },
  guide:({t})=>guideSections([[t.bye,t.how],[t.seed,t.seeds],[t.score,t.record],[t.timetable,t.examplePlan]]),
  related:({lang,teams,home,seats})=>[['guides/tournament-format/',require('./format-copy.json')[lang].title],['round-robin/',require('./league-copy.json')[lang].title],['group-stage/',require('./pools-copy.json')[lang].title],['team-generator/',teams],['seating-chart/',seats],['',home]]
});
