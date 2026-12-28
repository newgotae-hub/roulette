const {generate,esc,icon,button,roster,columns,confirmDialog,tournamentFiles,guideSections}=require('./event-page');
const bracket=require('./bracket-copy.json'),league=require('./league-copy.json');
const copy={};
for(const [lang,words] of Object.entries(league)){
  const common=bracket[lang];
  const keys=['roster','teamLink','members','matches','match','score','reset','next','storageError','scoreError'];
  copy[lang]={...Object.fromEntries(keys.map(key=>[key,common[key]])),...words,playoff:common.send,exampleTeams:common.exampleTeams.slice(0,5)};
}
generate({
  slug:'round-robin',copy,css:['tournament-sheets','pick-league'],scripts:['tournament-names','pick-workbook','tournament-sheets','league-engine','pick-league'],
  view(ctx){
    const {t}=ctx;
    const options=`<div class="ev-options">
<div class="ev-choice" role="group" aria-label="${esc(t.matches)}">
${button('league-one',t.single)}${button('league-two',t.double)}
</div>
<label class="lg-points">${esc(t.points)}<select id="league-points">${[3,2].map(n=>`<option value="${n}">${esc(t.wins)} ${n} · ${esc(t.draws)} 1 · ${esc(t.losses)} 0</option>`).join('')}</select></label>
${button('league-draw',t.draw,'shuffle',false,'ev-main')}</div>`;
    return `${roster(ctx,options)}
<section class="ev-panel" id="league" aria-labelledby="league-title">
<div class="ev-toolbar"><h2 id="league-title">${icon('trophy',20)}<span aria-live="polite"></span></h2>
<div class="ev-actions">${button('lg-undo',t.undo,'rotate-ccw',true)}${button('lg-reset',t.reset,'trash-2',true)}${tournamentFiles(t,ctx.lang)}</div></div>
<div class="lg-setup">
<label>${esc(t.courts)}<select id="lg-courts"></select></label>
<label>${esc(t.start)}<input type="time" id="lg-start" step="60" value="09:00" required></label>
<label>${esc(t.interval)}<input type="number" inputmode="numeric" min="1" max="360" step="1" value="15" id="lg-min" required></label>
<div class="lg-end"><span>${esc(t.end)}</span><output id="lg-finish" dir="ltr" for="lg-courts lg-start lg-min"></output></div>
</div>
<div class="ev-line lg-switch">
<div class="ev-choice" role="group" aria-label="${esc(t.nav)}">${button('show-fixtures',t.timetable,'rows-3')}${button('show-table',t.standings,'trophy')}</div>
${button('lg-next',t.next,'arrow-right',false,'ev-quiet')}
</div>
<p id="lg-error" role="alert" hidden>${esc(t.scoreError)}</p>
<section id="lg-fixtures" aria-label="${esc(t.timetable)}" tabindex="0"></section>
<section id="lg-standings" aria-label="${esc(t.standings)}" hidden>
<div class="lg-overflow" tabindex="0"><table><thead><tr>${['rank','roster','points','played','wins','draws','losses','for','against','diff'].map(key=>`<th scope="col">${esc(t[key])}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
<div class="lg-playoff">
<select id="lg-count" aria-label="${esc(t.playoff)}"></select>
${button('lg-send',t.playoff,'arrow-up-right',false,'ev-main')}
</div>
<p>${esc(t.points)} · <span id="lg-scale"></span></p>
</section>
</section>
${columns(t)}
${confirmDialog(t)}
<dialog class="ev-dialog" id="lg-tie" aria-labelledby="lg-decide"><h2 id="lg-decide"></h2><div id="lg-equal"></div>
<div class="ev-actions">${button('lg-cancel',t.cancel)}${button('lg-choose',t.playoff,'arrow-up-right',false,'ev-main')}</div></dialog>`;
  },
  guide:({t})=>guideSections([[t.single,t.how],[t.timetable,t.venues],[t.standings,t.tiebreak]]),
  related:({lang,teams,seats})=>[['guides/tournament-format/',require('./format-copy.json')[lang].title],['bracket-maker/',bracket[lang].title],['group-stage/',require('./pools-copy.json')[lang].title],['team-generator/',teams],['seating-chart/',seats]]
});
