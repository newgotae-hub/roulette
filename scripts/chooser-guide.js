'use strict';
const {esc,asset,prefix}=require('./event-page');
const {columnPrompt}=require('./column-dialog');
const copy=require('./chooser-copy.json');
const {goals,defaults,limits}=require('../assets/js/chooser-plan');
const strokes={
  draw:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C10 1 4 2 5 6c.5 2 3 2 7 2Zm0 0c2-7 8-6 7-2-.5 2-3 2-7 2Z',
  team:'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8 1a3.5 3.5 0 0 1 0 7m1 3c2 0 4 2 4 4v2',
  pair:'M2 7h4c5 0 7 10 12 10h4m-3-3 3 3-3 3M2 17h4c1.5 0 2.6-1.2 3.6-2.4M14.4 9.4C16 7.8 16.5 7 18 7h4m-3-3 3 3-3 3',
  seat:'M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z',
  talk:'M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM9 2h6M18 7l2-2M12 9v4l3 2',
  cup:'M3 3h6v6H3M3 15h6v6H3M9 6h6v12H9M15 12h6'
};
const updated=require('./sitemap-dates.json').routes['/guides/which-random-tool-to-use/'];
const prepare=(html,lang)=>columnPrompt(html,lang).replace(/(<p class="meta">(?:<a [^>]+>[^<]*<\/a>)?[^<]*)\d{4}-\d{2}-\d{2}/,(_,s)=>s+updated);
function workedExample(page,lang){
  const chance=new Intl.NumberFormat(lang,{style:'percent'}).format(3/10);
  const text=esc(require('./chooser-exclusion.json')[lang])
    .replace('{skip}','<bdi dir="ltr">4, 8</bdi>').replace('{pct}','<bdi>'+chance+'</bdi>');
  // Replace just the old introductory paragraph, never the instructions or the exercise.
  const lead=/(<!--\/practice-panel-->\s*)(?:<p>[^<]+<\/p>|<p id="ch-exclusion">[\s\S]*?<\/p>)(?=\s*<h2)/;
  if(!lead.test(page))throw Error('Missing chooser introduction '+lang);
  page=page.replace(lead,(_,marker)=>marker+'<p id="ch-exclusion">'+text+'</p>');
  // Replace the generic recommendation in each edition, keeping the other tools intact.
  const numbered=lang==='ko'||lang==='en';
  // Distinguish two tickets for one entrant from two entrants with the same name.
  const values={list:'A, A, B, C',on:'2/4',off:'1/3',ids:'A1, A2',each:'1/4'};
  const wheel=esc(require('./chooser-wheel.json')[lang]).replace(/\{(\w+)\}/g,(_,key)=>'<bdi dir="ltr">'+values[key]+'</bdi>');
  const start=page.indexOf('<ul>',page.indexOf('id="ch-exclusion"'));
  const end=page.indexOf('</ul>',start);
  const items=page.slice(start,end).match(/<li(?: id="ch-wheel")?>.*?<\/li>/g);
  if(start<0||end<0||items?.length!==3)throw Error('Missing tool list '+lang);
  page=page.slice(0,start)+page.slice(start,end).replace(items[numbered?2:0],()=>'<li id="ch-wheel">'+wheel+'</li>')+page.slice(end);
  const slot=numbered?/<h2(?: id="ch-dice")?>6\. [^<]+<\/h2>\s*<p>[\s\S]*?<\/p>(?=\s*<ul>)/:
    /<h2(?: id="ch-dice")?>[^<]+<\/h2>\s*<p>(?:[^<]|<bdi [^>]+>[^<]+<\/bdi>|<a [^>]+>[^<]+<\/a>)*<\/p>(?=\s*<section class="guide-lab")/;
  if(!slot.test(page))throw Error('Missing dice comparison '+lang);
  const [title,body]=require('./chooser-dice.json')[lang];
  const fractions={uniform:'1/11',seven:'6/36',twelve:'1/36'};
  const example=esc(body).replace(/\{(\w+)\}/g,(_,k)=>'<bdi dir="ltr">'+fractions[k]+'</bdi>');
  const label=esc(require('./outcome-copy.json')[lang].dice);
  return page.replace(slot,()=>'<h2 id="ch-dice">'+(numbered?'6. ':'')+esc(title)+'</h2>\n      <p>'+example+' <a href="'+prefix(lang)+'dice/#outcome-lab">'+label+'</a></p>');
}
function guide(lang){
  const c=copy[lang],s=require('./seating-copy.json')[lang],v=require('./presentation-copy.json')[lang];
  const b=require('./bracket-copy.json')[lang],p=require('./partner-copy.json')[lang];
  const l=require('./league-copy.json')[lang],f=require('./format-copy.json')[lang],r=require('./runplan-copy.json')[lang];
  const {skip,omitted,ready,invalid,empty:allSkipped}=require('./ticket-copy.json')[lang];
  const names={draw:c.draw,team:b.teamLink,pair:p.nav,seat:s.nav,talk:v.nav,cup:c.cup};
  const labels={n:c.people,winners:r.win,teams:f.teams,rounds:p.rounds,cols:s.cols,budget:v.budget,gap:v.gap,gapExtra:v.gapExtra};
  const titles=require('./search-copy.json')[lang].titles;
  const destinations={draw:titles[1],wheel:titles[0],team:titles[3],seat:s.title,talk:v.title,cup:b.send,league:l.send,pair:p.build};
  const example=require('./large-wheel-copy.json')[lang];
  const ticketExample=require('../assets/js/ticket-range').build({start:101,end:150,skip:'120,135'}).names.join('\n');
  const unavailable=require('./number-sets.json')[lang].unavailable;
  const settings={...c,ticketExample,unavailable,sample:example.names,omitted,ready,invalid,allSkipped,labels,destinations,base:prefix(lang),rows:s.rows,empty:s.empty,
    unique:p.unique,bye:b.bye,bracket:f.bracket,league:f.league,matches:b.matches,left:v.left};
  delete settings.intro;delete settings.title;delete settings.link;delete settings.finder;
  const field=(k,min,max,goal='')=>`<label class="ch-field" for="ch-${k}"${goal?' data-mode="'+goal+'"'+(goal==='draw'?'':' hidden'):''}>
<span id="ch-${k}-label">${esc(labels[k])}</span>
<input type="number" inputmode="numeric" id="ch-${k}" min="${min}" max="${max}" step="1" value="${defaults[k]}" required aria-labelledby="ch-${k}-label" aria-describedby="ch-${k}-limits">
<small id="ch-${k}-limits" dir="ltr">${min} – ${max}</small></label>`;
  const radio=k=>`<label class="ch-choice">
<input type="radio" name="ch-goal" value="${k}"${k===defaults.goal?' checked':''}>
<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[k]}"/></svg>
<span>${esc(names[k])}</span></label>`;
  const scripts=['pick-paste','partner-plan','ticket-range','chooser-plan','pick-chooser'];
  const initial=require('../assets/js/chooser-plan').inspect(defaults);
  const odds=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:3}).format(initial.chance);
  const start=initial.options.map((key,i)=>'<button type="button"'+(i?'':' class="gp-primary"')+' disabled><span>'+esc(destinations[key])+'</span><span aria-hidden="true">'+(lang==='ar'?'←':'→')+'</span></button>').join('');
  return `<p class="gp-lead">${esc(c.intro)}</p>
<noscript><style>#choose{display:none}</style></noscript>
<section id="choose" class="gp-box" dir="${lang==='ar'?'rtl':'ltr'}" aria-labelledby="ch-legend" data-clarity-mask="true" inert>
<fieldset id="tickets-101"><legend id="ch-legend">${esc(c.goal)}</legend><div class="ch-goals">${goals.map(radio).join('\n')}</div></fieldset>
<div class="ch-split">
<div class="ch-form">
<div class="ch-fields">
${field('n',...limits.draw)}${field('winners',1,defaults.n,'draw')}
${field('teams',2,12,'team')}${field('rounds',1,defaults.n-1,'pair')}
${field('cols',1,10,'seat')}${field('budget',1,1440,'talk')}${field('gap',0,30,'talk')}${field('gapExtra',0,59,'talk')}
</div>
<label id="ch-odd-label" for="ch-odd" hidden>${esc(p.odd)}
<select id="ch-odd"><option value="observer">${esc(p.observer)}</option><option value="trio">${esc(p.trio)}</option></select></label>
<div class="ch-sources">
<button type="button" id="ch-sample" aria-controls="ch-edit">${esc(example.tryList)}</button>
<details id="ch-omit"><summary id="ch-omit-label">${esc(skip)} <b id="ch-skipped" dir="ltr"></b></summary>
<label for="ch-skip"><bdi id="ch-range" dir="ltr">1 – ${defaults.n}</bdi></label>
<textarea id="ch-skip" rows="1" dir="ltr" autocomplete="off" spellcheck="false" placeholder="4, 8-10" aria-labelledby="ch-omit-label ch-range" aria-describedby="ch-results"></textarea></details>
<details id="ch-edit"><summary>${esc(s.paste)} <b id="ch-total" dir="ltr"></b></summary>
<textarea id="ch-list" dir="auto" rows="4" autocomplete="off" spellcheck="false" aria-label="${esc(s.roster)}" placeholder="01&#10;02&#10;03"></textarea>
<div class="ch-tools"><span id="ch-paste"></span><button type="button" id="ch-clear">${esc(s.clear)}</button></div>
<p>${esc(s.privacy)}</p></details></div>
</div>
<div class="ch-output">
<div id="ch-results" role="status" aria-atomic="true">
<dl class="ch-draw"><div class="ch-major"><dt>${esc(c.chance)}</dt><dd dir="ltr">${esc(odds)}</dd></div>
<div><dt>${esc(r.win)}</dt><dd dir="ltr">${defaults.winners} / ${defaults.n}</dd></div></dl>
<p class="ch-summary">${esc(c.num.replace('{n}',defaults.n))}</p></div>
<div id="ch-buttons" role="group" aria-label="${esc(c.launch)}">${start}</div>
<p id="ch-tip">${esc(c.noRepeat)}</p>
<p id="ch-warning" role="alert" hidden></p>
</div>
</div>
</section>
<script type="application/json" id="ch-copy">${JSON.stringify(settings).replaceAll('<','\\u003c')}</script>
${scripts.map(k=>'<script defer src="'+asset('/assets/js/'+k+'.js')+'"></script>').join('\n')}`;
}
module.exports={guide,copy,prepare,workedExample,style:'chooser'};
