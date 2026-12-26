const {generate,esc,icon,button,roster,columns,confirmDialog,fileControls,guideSections}=require('./event-page');
const bracket=require('./bracket-copy.json'),league=require('./league-copy.json'),presentation=require('./presentation-copy.json');
const seats=require('./seating-copy.json');
const copy={};
for(const [lang,labels] of Object.entries(presentation)){
  const {members,teamLink,original}=bracket[lang],{start,end}=league[lang];
  copy[lang]={...labels,members,teamLink,original,start,end,exampleTeams:seats[lang].names.slice(0,8)};
}
const numeric=(id,min,max)=>`<input type="number" id="pt-${id}" inputmode="numeric" min="${min}" max="${max}" required>`;
generate({
  slug:'presentation-order',copy,category:'EducationalApplication',css:['pick-presentation'],scripts:['presentation-engine','pick-presentation'],
  view(ctx){
    const {t}=ctx;
    const controls=`<div class="ev-options pt-order">${button('pt-shuffle',t.shuffle,'shuffle',false,'ev-main')}\n${button('pt-original',t.original,'rows-3',false,'ev-quiet')}</div>`;
    return `${roster(ctx,controls)}
<section class="ev-panel pt-panel" aria-label="${esc(t.title)}">
<div class="ev-toolbar"><h2>${icon('timer',20)}${esc(t.nav)}<span id="pt-count"></span></h2>
<div class="ev-actions">${button('pt-undo',t.undo,'rotate-ccw',true)}${button('pt-reset',t.reset,'history',true)}${fileControls(t)}</div></div>
<div id="pt-plan">
<label>${esc(t.start)}<input id="pt-start" type="time" required step="60"></label>
<fieldset><legend id="pt-slot">${esc(t.talk)}</legend><div dir="ltr">
${numeric('minutes',0,90).replace('<input','<input aria-label="mm"')}<span>:</span>${numeric('seconds',0,59).replace('<input','<input aria-label="ss"')}</div></fieldset>
<label>${esc(t.gap)}${numeric('gap',0,30)}</label>
<label>${esc(t.budget)}${numeric('budget',1,1440)}</label>
</div>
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
<div id="pt-board" tabindex="0"><table><thead><tr><th scope="col">#</th>
<th scope="col">${esc(t.roster)}</th><th scope="col">${esc(t.start)}</th><th scope="col">${esc(t.end)}</th><th scope="col">${esc(t.elapsed)}</th>
<th scope="col" class="pt-edit">${esc(t.lock)}</th></tr></thead><tbody></tbody></table></div>
</section>
${columns(t)}
${confirmDialog(t)}`;
  },
  guide:({t})=>guideSections([[t.shuffle,t.ordering],[t.fit,t.planning],[t.go,t.hosting]]),
  related:({teams,lang,seats})=>[['team-generator/',teams],['random-order/',require('./search-copy.json')[lang].titles[10]],['seating-chart/',seats]]
});
