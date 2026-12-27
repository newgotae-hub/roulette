const {generate,esc,icon,button,roster,columns,confirmDialog,fileControls,guideSections}=require('./event-page');
const bracket=require('./bracket-copy.json'),league=require('./league-copy.json'),presentation=require('./presentation-copy.json');
const seats=require('./seating-copy.json');
const validation=require('./chooser-copy.json');
const errors=require('./team-editor-copy.json');
const copy={};
for(const [lang,labels] of Object.entries(presentation)){
  const {members,teamLink,original}=bracket[lang],{start,end}=league[lang];
  copy[lang]={...labels,inputError:validation[lang].bad,exportError:errors[lang].fail,members,teamLink,original,start,end,exampleTeams:seats[lang].names.slice(0,8)};
}
const numeric=(id,min,max)=>`<input type="number" id="pt-${id}" inputmode="numeric" min="${min}" max="${max}" required>`;
const durationInputs=(t,label,m,s,limit)=>`<fieldset><legend>${esc(label)}</legend><div dir="ltr">
${numeric(m,0,limit).replace('<input','<input aria-label="'+esc(t.minuteUnit)+'"')}<span aria-hidden="true">:</span>${numeric(s,0,59).replace('<input','<input aria-label="'+esc(t.secondUnit)+'"')}</div></fieldset>`;
const attendanceDialog=t=>`<dialog class="ev-dialog" id="pt-people" aria-labelledby="pt-heading" aria-describedby="pt-tips">
<h2 id="pt-heading" tabindex="-1" autofocus>${esc(t.attendance)}</h2>
<p id="pt-tips">${esc(t.attendanceHint)}</p>
<input id="pt-filter" type="search" dir="auto" autocomplete="off" spellcheck="false" aria-label="${esc(t.findSpeaker)}" placeholder="${esc(t.findSpeaker)}" />
<div id="pt-checks"></div><p id="pt-empty" role="status" hidden>${esc(t.noMatches)}</p>
<div class="ev-actions"><bdi id="pt-off" role="status"></bdi>${button('pt-cancel',t.cancel)}${button('pt-apply',t.apply,'check',false,'ev-main')}</div>
</dialog>`;
generate({
  slug:'presentation-order',copy,category:'EducationalApplication',css:['pick-presentation'],scripts:['pick-workbook','presentation-engine','pick-presentation'],
  view(ctx){
    const {t}=ctx;
    const controls=`<div class="ev-options pt-order">${button('pt-shuffle',t.shuffle,'shuffle',false,'ev-main')}\n${button('pt-original',t.original,'rows-3',false,'ev-quiet')}</div>`;
    return `${roster(ctx,controls)}
<section class="ev-panel pt-panel" aria-label="${esc(t.title)}">
<div class="ev-toolbar"><h2>${icon('timer',20)}${esc(t.nav)}<span id="pt-count"></span></h2>
<div class="ev-actions">${button('pt-undo',t.undo,'rotate-ccw',true)}${button('pt-reset',t.reset,'history',true)}${fileControls(t,button('pt-excel','Excel','download'))}</div></div>
<p id="pt-file-notice" role="alert" hidden></p>
<div id="pt-plan">
<label>${esc(t.start)}<input id="pt-start" type="time" required step="60"></label>
${durationInputs(t,t.talk,'minutes','seconds',90).replace('<legend>','<legend id="pt-slot">')}
${durationInputs(t,t.transition,'gap','gap-seconds',30)}
<label>${esc(t.budget)}${numeric('budget',1,1440)}</label>
</div>
<p id="pt-error" role="alert" hidden>${esc(t.timingError)}</p>
<div class="ev-line pt-summary"><span>${esc(t.end)} <bdi id="pt-end"></bdi> <bdi id="pt-balance" role="status"></bdi></span>
${button('pt-fit',t.fit,'timer')}</div>
<div id="pt-normal">
<div id="pt-stage">
<div class="pt-speaker" aria-live="polite"><div><span id="pt-current"></span> <span id="pt-position"></span></div><bdi id="pt-name"></bdi>
<div id="pt-after">${esc(t.upNext)} <bdi></bdi></div></div>
<div class="pt-countdown">
<div id="pt-clock" role="timer" dir="ltr">05:00</div>
<div class="pt-meter"><div></div></div>
</div>
<div class="pt-actions">${button('pt-go',t.go,'play',false,'ev-main')}${button('pt-done',t.finish,'check')}</div>
${button('pt-enlarge',t.large,'maximize',true,'ev-quiet')}
</div>
</div>
<dialog class="ev-dialog" id="pt-large" aria-label="${esc(t.large)}"></dialog>
<div class="pt-manage">
  <div>${button('pt-attendance',t.attendance,'users-round')}<bdi id="pt-absences" role="status" hidden></bdi></div>
  <a id="pt-demo" href="${ctx.dir}#class-30" target="_blank" rel="noopener">${esc(t.demo)}${icon('arrow-up-right',16)}</a>
</div>
${attendanceDialog(t)}
<div id="pt-board" tabindex="0"><table><thead><tr><th scope="col">#</th>
<th scope="col">${esc(t.roster)}</th><th scope="col">${esc(t.start)}</th><th scope="col">${esc(t.end)}</th><th scope="col">${esc(t.elapsed)}</th>
<th scope="col" class="pt-edit">${esc(t.lock)}</th></tr></thead><tbody></tbody></table></div>
</section>
${columns(t)}
${confirmDialog(t)}`;
  },
  guide:({t})=>guideSections([[t.shuffle,t.ordering],[t.fit,t.planning+' '+t.demoText],[t.go,t.hosting]]),
  related:({teams,lang,seats})=>[['team-generator/',teams],['random-order/',require('./search-copy.json')[lang].titles[10]],['seating-chart/',seats]]
});
