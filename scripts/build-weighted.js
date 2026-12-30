const {generate,esc,icon,button,confirmDialog,fileControls,guideSections}=require('./event-page');
const copy=require('./weighted-copy.json');
generate({
  slug:'weighted-wheel',records:true,copy,category:'EducationalApplication',
  beforeLanguage:require('./wheel-custom').first,css:['pick-weighted','wheel-design'],
  scripts:['pick-workbook','weighted-engine','wheel-invite','wheel-design','pick-weighted'],
  view({t,base,home,lang}){
    const {prev,next}=require('./record-copy.json')[lang];
    const {ui}=require('./wheel-catalog.json')[lang];
    const wd=JSON.stringify({...require('./wheel-design.json')[lang],large:require('./share-copy')[lang].large,ui:{3:ui[3],14:ui[14]}}).replaceAll('<','\\u003c');
    const {close}=require('./presentation-copy.json')[lang];
    return `<section class="ev-panel ww-input" aria-labelledby="ww-heading">
<div class="ev-line"><h2 id="ww-heading">${esc(t.item)}<span id="ev-count"></span></h2>
<div class="ev-actions">${button('ww-undo',t.undo,'rotate-ccw',true,'ev-quiet')}${button('ww-clear',t.clear,'trash-2',true,'ev-quiet')}</div></div>
<div class="ev-source">${button('ww-paste',t.paste,'clipboard-list')}${button('ww-example',t.example,'',false,'ev-quiet')}</div>
<div class="ww-row ww-captions"><span>${esc(t.item)}</span><span>${esc(t.weight)}</span><span>${esc(t.chance)}</span></div>
<div id="ww-rows"></div>
<p id="ev-validation" role="alert" hidden></p>
<div class="ww-mutate">${button('ww-add',t.add,'plus',false,'ev-quiet')}${button('ww-same',t.same,'',false,'ev-quiet')}</div>
<label class="ev-line ww-duration">${esc(t.duration)}
<select id="ww-duration">${[3,5,8,12].map(n=>`<option value="${n}">${n}</option>`).join('')}</select></label>
${button('ww-small-spin',t.spin,'play',false,'ev-main')}
<div class="ev-private">${icon('lock',14)}<small>${esc(t.privacy)}</small></div>
</section>
<section class="ww-center" aria-label="${esc(t.nav)}">
<div class="ww-disc" dir="ltr">
<div class="ww-clip"><canvas id="ww-wheel" width="1280" height="1280" aria-hidden="true"></canvas></div>
<svg aria-hidden="true" width="39" height="44" viewBox="0 0 40 44" class="ww-pointer"><path d="M4 1Q2-1 1 4L17 40Q20 45 23 40L39 4Q38-1 34 1L20 7Z"/></svg>
<button type="button" id="ww-inspect" class="ev-button" aria-haspopup="dialog" aria-controls="ww-detail" aria-label="${esc(t.item+' · '+t.chance)}" title="${esc(t.item+' · '+t.chance)}">${icon('list')}</button>
<button type="button" id="ww-spin" dir="auto">${esc(t.spin)}</button>
</div>
<div class="ww-outcome">
<output id="ww-status" aria-live="polite"></output>
<button type="button" id="ww-exclude" class="ev-button" hidden></button>
</div>
</section>
<section class="ev-panel ww-results" aria-labelledby="ww-heading-results">
<div class="ev-line"><h2 id="ww-heading-results">${icon('history')}\n${esc(t.history)} <small id="ww-draws"></small></h2>
${button('ww-clear-draws',t.clearHistory,'trash-2',true,'ev-quiet')}</div>
<ol id="ww-history" reversed></ol>
${button('ww-excel',t.history+' · Excel','download')}
${button('ww-records',require('./record-copy.json')[lang].send)}
<p id="ww-excel-error" role="alert" hidden>${esc(require('./team-editor-copy.json')[lang].fail)}</p>
<div class="ev-actions">${fileControls(t)}</div>
</section>
<section class="ev-panel ww-lab" aria-labelledby="ww-lab-heading">
<div class="ev-toolbar"><h2 id="ww-lab-heading">${esc(t.atLeast)}</h2><div class="ev-actions">
<label for="ww-times">${esc(t.trials)}</label><select id="ww-times">${[1,2,3,4,5,10,20,50,100].map(n=>`<option value="${n}">${n}</option>`).join('')}</select>
${button('ww-run',t.experiment,'shuffle')}</div></div>
<div class="ww-data" tabindex="0"><table><thead><tr>${['item','weight','chance','atLeast','observed'].map(key=>`<th scope="col">${esc(t[key])}</th>`).join('')}</tr></thead><tbody id="ww-stats"></tbody></table></div>
</section>
<dialog id="ww-detail" class="ev-dialog" aria-labelledby="ww-detail-title" aria-describedby="ww-detail-data" data-clarity-mask="true">
<div class="ev-line"><h2 id="ww-detail-title">${esc(t.item)} <bdi id="ww-detail-pos"></bdi></h2>${button('ww-close',close,'x',true,'ev-quiet')}</div>
<div id="ww-detail-data" aria-live="polite" aria-atomic="true">
<bdi id="ww-detail-name"></bdi>
<dl><dt>${esc(t.weight)}</dt><dd dir="ltr" id="ww-detail-weight"></dd><dt>${esc(t.chance)}</dt><dd dir="ltr" id="ww-detail-chance"></dd></dl>
</div>
<div class="ev-actions">${button('ww-prev',prev)}${button('ww-next',next)}</div></dialog>
<dialog class="ev-dialog" id="ww-choose" data-clarity-mask="true" aria-labelledby="ww-choose-title"><h2 id="ww-choose-title">${esc(t.paste)}</h2>
<textarea id="ww-bulk" dir="auto" aria-label="${esc(t.paste)}" spellcheck="false" placeholder="Ctrl + V / ⌘ V"></textarea>
<label>${esc(t.nameCol)}<select id="ww-name-col"></select></label><label>${esc(t.weightCol)}<select id="ww-weight-col"></select></label>
<label class="ev-check"><input type="checkbox" id="ww-skip">${esc(t.skip)}</label>
<label class="ev-check" hidden><input type="checkbox" id="ww-append">${esc(t.append)}</label>
<div class="ww-review-line"><p id="ww-help" role="status"></p>
<button id="ww-review" type="button" hidden aria-controls="ww-probabilities" aria-expanded="false">${esc(t.review)}</button></div>
<div id="ww-probabilities" data-clarity-mask="true" hidden></div>
<div class="ev-actions">${button('ww-cancel',t.cancel)}${button('ww-apply',t.apply,'check',false,'ev-main')}</div></dialog>
${confirmDialog(t)}
<script type="application/json" id="wd-data">${wd}</script>`;
  },
  guide:({t,lang})=>guideSections([[t.weight,t.setup],[t.paste,t.fair],[t.atLeast,t.learn]])+'\n'+require('./wheel-custom').shareGuide(lang,'weighted-wheel'),
  related:({home,lang})=>[['',home],['luckydraw/',require('./search-copy.json')[lang].titles[1]],['bingo-card-generator/',require('./bingo-copy.json')[lang].nav]]
});
