'use strict';
const {generate,esc,icon,button,roster,columns,confirmDialog,tournamentFiles,guideSections}=require('./event-page');
const bracket=require('./bracket-copy.json'),league=require('./league-copy.json'),pools=require('./pools-copy.json');
const copy={};
for(const [lang,words] of Object.entries(pools)){
  const keys=['roster','teamLink','members','match','matches','reset','next','storageError','scoreError','seed','original','bye','exampleTeams'];
  const common=Object.fromEntries(keys.map(k=>[k,bracket[lang][k]]));
  const fields=['court','courts','start','end','interval','round','timetable','standings','rank','played','wins','draws','losses','for','against','diff','points','rest','top','confirm'];
  copy[lang]={...common,...Object.fromEntries(fields.map(k=>[k,league[lang][k]])),...words};
}
generate({
  slug:'group-stage',copy,css:['tournament-sheets','pick-league','pick-pools'],scripts:['tournament-names','pick-workbook','tournament-sheets','bracket-engine','league-engine','pools-engine','pick-pools'],
  view(ctx){
    const {t}=ctx;
    const options=`<div class="ev-options po-options">
<div class="po-numbers">
<label class="lg-points">${esc(t.groups)}<select id="po-groups"></select></label>
<label class="lg-points">${esc(t.advance)}<select id="po-advance"><option value="1">1</option><option value="2">2</option></select></label>
</div>
<label class="lg-points">${esc(t.points)}<select id="po-points">${[3,2].map(n=>`<option value="${n}">${esc(t.wins)} ${n} · ${esc(t.draws)} 1 · ${esc(t.losses)} 0</option>`).join('')}</select></label>
<div class="ev-choice">${button('po-list',t.original)}${button('po-seed',t.seed)}</div>
${button('po-draw',t.draw,'shuffle',false,'ev-main')}</div>`;
    return `${roster(ctx,options)}
<section class="ev-panel" id="po-panel" aria-label="${esc(t.title)}">
<div class="ev-toolbar"><h2>${icon('trophy',20)}<span>${esc(t.matches)}</span> <bdi id="po-score" aria-live="polite"></bdi></h2>
<div class="ev-actions">${button('po-undo',t.undo,'rotate-ccw',true)}${button('po-reset',t.reset,'trash-2',true)}${tournamentFiles(t,ctx.lang)}</div></div>
<div id="po-body">
<div class="ev-line po-tabs">
<div class="ev-choice" role="group" aria-label="${esc(t.nav)}">${['poolTab','timetable','standings','knockout'].map((k,i)=>button('po-tab-'+i,t[k])).join('')}</div>
<select id="po-filter" aria-label="${esc(t.allGroups)}"></select>
</div>
<div id="po-view-0">
<div class="ev-line po-hint"><span id="po-help" role="status"></span><span id="po-mode"></span></div>
<div id="po-split"></div>
</div>
<div id="po-view-1" hidden>
<div class="lg-setup">
<label>${esc(t.courts)}<select id="po-courts"></select></label>
<label>${esc(t.start)}<input type="time" id="po-start" step="60" required></label>
<label>${esc(t.interval)}<input type="number" inputmode="numeric" min="1" max="360" id="po-min" required></label>
<div class="lg-end"><span>${esc(t.end)}</span><output id="po-end" dir="ltr" for="po-courts po-start po-min"></output></div>
</div>
<div class="ev-line po-foot"><span id="po-left"></span>${button('po-next',t.next,'arrow-right',false,'ev-quiet')}</div>
<p id="po-error" role="alert" hidden>${esc(t.scoreError)}</p>
<section id="po-games" aria-label="${esc(t.timetable)}" tabindex="0"></section>
</div>
<div id="po-view-2" hidden>
<p class="po-hint" id="po-rules"></p>
<div id="po-tables"></div>
</div>
<div id="po-view-3" hidden>
<div class="ev-line po-hint"><span>${esc(t.playHint)}</span></div>
<div id="po-finals"></div>
<div id="po-ties"></div>
<div class="ev-line po-send"><span id="po-ready" role="status"></span>${button('po-open',t.launch,'arrow-up-right',false,'ev-main')}</div>
</div>
<div class="ev-line po-bottom"><bdi id="po-summary"></bdi>${button('po-step',t.timetable,'arrow-right')}</div>
</div>
<div class="ev-print"><h2 id="po-page"></h2><div id="po-paper"></div></div>
</section>
${columns(t)}
${confirmDialog(t)}`;
  },
  guide:({t})=>guideSections([[t.poolTab,t.placement],[t.timetable,t.clock],[t.knockout,t.finish]]),
  related:({lang,teams})=>[['guides/tournament-format/',require('./format-copy.json')[lang].title],['round-robin/',league[lang].title],['bracket-maker/',bracket[lang].title],['team-generator/',teams]]
});
