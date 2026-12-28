'use strict';
const {generate,esc,icon,button,confirmDialog,guideSections}=require('./event-page');
const copy=require('./scoreboard-copy.json');
for(const [lang,t] of Object.entries(copy)){
  const presentation=require('./presentation-copy.json')[lang],league=require('./league-copy.json')[lang];
  const record=require('./record-copy.json')[lang];
  for(const key of ['go','pause','close','large','minuteUnit','secondUnit'])t[key]=presentation[key];
  t.rank=league.rank;t.teamLink=require('./bracket-copy.json')[lang].teamLink;
  t.set=require('./bracket-copy.json')[lang].score;
  t.previous=record.prev;t.next=record.next;t.empty=record.empty;
  t.copyStandings=require('./standings-copy.json')[lang];
  const {copyPrompt,copied}=require('./ladder-plan-copy.json')[lang];
  Object.assign(t,{copyPrompt,copied});
  t.source=require('./column-copy.json')[lang].source;
}
generate({
  slug:'team-scoreboard',copy,category:'EducationalApplication',
  css:['pick-scoreboard'],scripts:['pick-workbook','scoreboard-engine','pick-feedback','pick-scoreboard'],
  view({t,base}){
    const e=esc,b=(id,label,symbol='',cls='')=>button('sb-'+id,label,symbol,false,cls);
    const small=(id,label,symbol)=>button('sb-'+id,label,symbol,true);
    const name=(id,label,extra='')=>`<label class="sb-field"><span>${e(label)}</span><input id="sb-${id}" dir="auto" type="text" maxlength="64" autocomplete="off" spellcheck="false" ${extra}></label>`;
    const unit=(id,label,min,max)=>`<label class="sb-field"><span>${e(label)}</span><input id="sb-${id}" type="number" required inputmode="numeric" min="${min}" max="${max}" step="1" dir="ltr"></label>`;
    function modal(id,label,content,form=true){
      const header=`<div class="sb-modal-head"><h2 id="sb-${id}-label">${e(label)}</h2>${small(id+'-x',t.close,'x')}</div>`;
      const actions=`<p class="sb-error" id="sb-${id}-error" role="alert" hidden></p>
<div class="ev-actions">${b(id+'-cancel',t.cancel)}<button class="ev-button ev-main" type="submit" id="sb-${id}-apply">${e(t.apply)}</button></div>`;
      return `<dialog class="ev-dialog" id="sb-${id}" aria-labelledby="sb-${id}-label" data-clarity-mask="true">
${header}${form?'<form autocomplete="off" novalidate>'+content+actions+'</form>':content}</dialog>`;
    }
    return `<div id="sb-live">
<header class="sb-intro">
<button id="sb-title" type="button" class="sb-plain"><bdi>${e(t.sample)}</bdi>${icon('pencil',16)}</button>
<div class="ev-actions">${b('paste',t.paste,'clipboard-list')}${b('setup',t.settings,'users-round')}${b('wide',t.large,'maximize')}</div>
</header>
<section class="sb-table" aria-label="${e(t.nav)}">
<div class="sb-tools">
<div class="sb-stage">
<button id="sb-clock-settings" type="button" class="sb-plain" title="${e(t.timeSettings)}" aria-label="${e(t.timeSettings)}"><bdi id="sb-stage">${e(t.round)} 1 / 6</bdi>${icon('settings-2',16)}</button>
<div class="sb-clock-line"><span role="timer" id="sb-clock" dir="ltr">05:00</span><strong id="sb-end" role="status" hidden>${e(t.expired)}</strong></div></div>
<div class="sb-time-actions">${b('play',t.go,'play','ev-main')}${small('reset-clock',t.resetClock,'rotate-ccw')}${b('advance',t.advance,'chevron-right')}</div>
</div>
<div id="sb-cards"></div>
<div class="sb-actions"><div class="sb-last"><span>${e(t.last)}</span><bdi id="sb-note" tabindex="-1" role="status" aria-atomic="true">${e(t.hintScore)}</bdi></div>
<div class="ev-actions">${b('undo',t.undo,'rotate-ccw')}${b('results',t.standings,'trophy','ev-main')}</div></div>
</section>
<p id="sb-warning" class="sb-error" role="alert" hidden></p>
<div class="sb-bottom">
<div class="ev-actions">${b('save',t.save,'save')}${b('load',t.load,'open')}${b('clear',t.reset,'trash-2','ev-quiet')}</div>
<div class="ev-actions">${b('ledger',t.history,'history')}${b('excel','Excel','download')}${b('print',t.print,'print')}</div>
<input id="sb-file" type="file" accept=".json,application/json" hidden>
</div>
<div class="sb-private"><span>${icon('lock',15)}${e(t.privacy)}</span><a href="${base}team-generator/">${e(t.teamLink)}${icon('arrow-right',16)}</a></div>
</div>
<div id="sb-paper"></div>
${modal('teams',t.settings,`
${name('event',t.event,'placeholder="'+e(t.sample)+'"')}
<label class="sb-field"><span>${e(t.count)}</span><select id="sb-count">${Array.from({length:11},(_,k)=>'<option>'+(k+2)+'</option>').join('')}</select></label>
<div id="sb-names"></div>
<p class="sb-help">${e(t.teamNote)}</p>`)}
${modal('edit',t.set,`
<strong id="sb-current" dir="auto"></strong>
<label class="sb-field"><span>${e(t.score)}</span><input id="sb-input" type="text" inputmode="decimal" dir="ltr" required maxlength="6" autocomplete="off" spellcheck="false"></label>
<div id="sb-sign">${b('negative','±')}<span dir="ltr">−9999 … 9999</span></div>`)}
${modal('time',t.timeSettings,`
<div id="sb-presets" dir="ltr">${[30,60,180,300].map(n=>'<button class="ev-button" type="button" data-seconds="'+n+'">'+(n===30?'00:30':'0'+(n/60)+':00')+'</button>').join('')}</div>
<div class="sb-pair">${unit('minutes',t.minuteUnit,0,99)}${unit('seconds',t.secondUnit,0,59)}</div>
${unit('rounds',t.rounds,1,99)}
<p class="sb-help">${e(t.timeNote)}</p>`)}
${modal('import',t.paste,`
<label class="sb-field"><span>${e(t.pasteHint)}</span>
<textarea spellcheck="false" autocomplete="off" dir="auto" id="sb-clip" rows="3" placeholder="Ctrl + V / ⌘ V"></textarea></label>
<div id="sb-columns" hidden>
<label class="sb-field" id="sb-field-column"><span>${e(t.source)}</span><select id="sb-column"></select></label>
<label class="ev-check"><input type="checkbox" id="sb-skip"> ${e(t.skip)}</label>
<div id="sb-preview" role="status"></div>
</div>
<p class="sb-help">${e(t.privacy)}</p>`)}
${modal('final',t.standings,`
<h3 class="sb-summary" dir="auto"></h3>
<div id="sb-ranks"></div>
<label class="sb-field" id="sb-manual-box" hidden><span>${e(t.copyPrompt)}</span><textarea id="sb-manual" readonly rows="4" dir="auto" spellcheck="false"></textarea></label>
<div id="sb-copied" role="status"></div>
<div class="ev-actions">${b('copy',t.copyStandings,'clipboard-list')}${b('final-print',t.print,'print')}${b('final-excel','Excel','download','ev-main')}</div>`,false)}
${modal('log',t.history,`
<div id="sb-entries"></div>
<div class="ev-actions">${b('back',t.previous)}<bdi id="sb-page" aria-live="polite"></bdi>${b('more',t.next)}${b('log-excel','Excel','download','ev-main')}</div>`,false)}
${confirmDialog(t)}`;
  },
  guide({t}){return guideSections(t.guide)},
  related({lang,t}){
    return [['team-generator/',t.teamLink],['bracket-maker/',require('./bracket-copy.json')[lang].title],
      ['round-robin/',require('./league-copy.json')[lang].title],['presentation-order/',require('./presentation-copy.json')[lang].title]];
  }
});
