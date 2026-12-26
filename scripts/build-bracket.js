const {generate,icon,button,esc,columns,confirmDialog,roster,fileControls,guideSections}=require('./event-page');
const copy=require('./bracket-copy.json');
generate({
  slug:'bracket-maker', copy,css:['pick-bracket'],scripts:['bracket-engine','pick-bracket'],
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
<div class="ev-actions">${button('undo',t.undo,'rotate-ccw',true)}${button('reset',t.reset,'trash-2',true)}${fileControls(t)}</div></div>
<div class="draw-info"><p id="draw-tip">${esc(t.tip)}</p><span id="draw-meta"></span></div>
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
  guide:({t})=>guideSections([[t.bye,t.how],[t.seed,t.seeds],[t.score,t.record]]),
  related:({lang,teams,home,seats})=>[['round-robin/',require('./league-copy.json')[lang].title],['team-generator/',teams],['seating-chart/',seats],['',home]]
});
