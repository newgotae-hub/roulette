const {generate,esc,icon,button,columns,confirmDialog,fileControls,guideSections}=require('./event-page');
const copy=require('./bingo-copy.json');
const options=(arr,show=x=>x)=>arr.map(n=>`<option value="${n}">${show(n)}</option>`).join('');
generate({
  slug:'bingo-card-generator',copy,category:'EducationalApplication',css:['pick-bingo'],scripts:['bingo-engine','pick-bingo'],
  view({t}){
    return `<section class="ev-panel ev-roster bg-settings" aria-label="${esc(t.create)}">
<div class="ev-choice" role="group" aria-label="${esc(t.nav)}">${button('bg-numbers',t.numbers)}${button('bg-words',t.words)}</div>
<div id="bg-custom" hidden>
<div class="ev-line"><h2><label for="ev-roster">${esc(t.words)}</label> <span id="ev-count" aria-live="polite"></span></h2>
${button('ev-clear',t.clear,'trash-2',true,'ev-quiet')}</div>
<div class="ev-source">${button('ev-paste',t.paste,'clipboard-list')}${button('ev-example',t.example,'',false,'ev-quiet')}</div>
<textarea id="ev-roster" dir="auto" spellcheck="false" autocomplete="off" autocorrect="off" aria-describedby="ev-validation"></textarea>
<p id="bg-repeats" role="status" hidden></p>
</div>
<label class="bg-field" id="bg-pool">${esc(t.max)}<select id="bg-max" dir="ltr">${options([25,50,75,90],n=>'1 – '+n)}</select></label>
<div class="bg-options">
<label>${esc(t.size)}<select id="bg-size" dir="ltr">${options([3,4,5],n=>n+' × '+n)}</select></label>
<label>${esc(t.count)}<input id="bg-count" type="number" min="1" max="60" inputmode="numeric" required></label>
<label>${esc(t.goal)}<select id="bg-goal">${options([1,2,3,4,5])}</select></label>
<label>${esc(t.name)}<input id="bg-title" dir="auto" placeholder="BINGO" autocomplete="off" maxlength="48"></label>
</div>
<label class="ev-check"><input id="bg-free" type="checkbox">${esc(t.free)}</label>
<p id="ev-validation" role="alert" hidden></p>
${button('bg-create',t.create,'shuffle',false,'ev-main')}
${button('bg-revert',t.cancel,'',false,'ev-quiet')}
<div class="ev-private">${icon('lock',14)}<small>${esc(t.privacy)}</small></div>
</section>
<section class="ev-panel bg-table" aria-label="${esc(t.nav)}">
<div class="ev-toolbar">
<div class="ev-actions"><button type="button" class="ev-button" id="bg-prev" aria-label="−1">${icon('chevron-right')}</button>
<select id="bg-card" aria-label="${esc(t.card.replace('{n}','').trim())}"></select>
<button type="button" class="ev-button" id="bg-forward" aria-label="+1">${icon('chevron-right')}</button></div>
<div class="ev-actions">${fileControls(t)}</div>
</div>
<div class="bg-play" id="bg-play">
<div class="bg-paper"><div class="ev-line"><h2 id="bg-heading" dir="auto"></h2><span id="bg-lines"></span></div>
<div id="bg-grid"></div></div>
<div class="bg-caller">
<div class="ev-line"><h2>${esc(t.calls)}</h2><span id="bg-progress"></span></div>
<output id="bg-call" dir="auto" aria-live="polite"></output>
${button('bg-next',t.next,'play',false,'ev-main')}
<div class="ev-actions">${button('bg-undo',t.undo,'rotate-ccw',true)}${button('bg-reset',t.reset,'history')}</div>
<div id="bg-history"></div>
<div class="ev-line"><h2>${icon('trophy')}${esc(t.matched)}</h2><strong id="bg-total" aria-live="polite"></strong></div>
<div id="bg-winners"></div>
</div>
</div>
<details id="bg-list"><summary>${esc(t.allItems)}</summary><div id="bg-items"></div></details>
</section>
${columns(t)}
${confirmDialog(t)}
<div class="ev-print" id="bg-print"></div>`;
  },
  guide:({t})=>guideSections([[t.words,t.settings],[t.next,t.playing],[t.print,t.printing]]),
  related:({teams,seats,home})=>[['seating-chart/',seats],['team-generator/',teams],['',home]]
});
