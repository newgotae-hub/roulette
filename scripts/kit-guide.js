'use strict';
const fs=require('node:fs'),path=require('node:path');
const {esc,asset,prefix,icon}=require('./event-page');
const copy=require('./kit-copy.json');
const activities=require('./activity-guide');
const layouts={
  school:['/seating-chart/','/guides/classroom-random-picker/','/presentation-order/','/classroom-jobs/'],
  draw:['/raffle-tickets/','/luckydraw/','/','/guides/winner-records/'],
  sport:['/team-generator/','/bracket-maker/','/round-robin/','/group-stage/'],
  game:['/bingo-card-generator/','/pinball-picker/','/duck-race/','/circle-escape/']
};
const locale=(file,lang)=>require('./'+file+'-copy.json')[lang];
const labels={
  '/seating-chart/':['seating','title'],'/guides/classroom-random-picker/':['partner','nav'],
  '/presentation-order/':['presentation','nav'],'/classroom-jobs/':['jobs','nav'],
  '/raffle-tickets/':['raffle','nav'],'/guides/winner-records/':['record','send'],
  '/team-scoreboard/':['scoreboard','nav'],'/bracket-maker/':['bracket','title'],'/round-robin/':['league','nav'],
  '/group-stage/':['pools','nav'],'/bingo-card-generator/':['bingo','nav'],
  '/weighted-wheel/':['weighted','nav'],'/guides/balanced-team-generator/':['balance','title'],
  '/guides/tournament-format/':['format','title'],'/guides/fair-random-draw/':['fair','title'],
  '/guides/event-draw-checklist/':['runplan','setup'],'/guides/which-random-tool-to-use/':['chooser','title']
};
function catalog(lang){
  const base=prefix(lang),matrix=require('../assets/public-qr/'+lang+'.json');
  const routes=new Set([...Object.values(layouts).flat(),...Object.keys(matrix)]);
  routes.delete('/guides/');
  return Array.from(routes,route=>{
    const dest=base+route.slice(1);
    const key=labels[route];
    let label;
    if(key)label=locale(key[0],lang)[key[1]];
    else{
      const html=fs.readFileSync(path.join(__dirname,'..',dest,'index.html'),'utf8');
      label=html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g,'').trim()
        .replace(/&amp;/g,'&').replace(/&#0?39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ');
    }
    if(!label||!matrix[route])throw Error('QR label missing '+dest);
    return {route,label,path:dest,code:matrix[route]};
  });
}
function kit(lang){
  const c=copy[lang],s=locale('seating',lang),v=locale('presentation',lang),r=locale('raffle',lang);
  const items=catalog(lang);
  const data={lang,items,layouts,words:c};
  const template=(name,i)=>`<button type="button" data-kit="${name}" aria-pressed="${i===0}">${esc(c[name])}</button>`;
  const link=(route,i)=>{
    const item=items.find(a=>a.route===route);
    return `<div class="kt-line"><label for="kt-choice-${i}"><span aria-hidden="true">0${i+1}</span>
<select id="kt-choice-${i}" aria-label="${esc(c.tools)} ${i+1}"><option value="${route}">${esc(item.label)}</option></select></label>
<a href="${item.path}" aria-label="${esc(item.label)}" title="${esc(item.label)}"><span aria-hidden="true">${lang==='ar'?'↖':'↗'}</span></a></div>`;
  };
  const pkg=['kit-paper','kit-art','pick-kit'].map(k=>'<script defer src="'+asset('/assets/js/'+k+'.js')+'"></script>').join('\n');
  return `<section class="kt" id="handouts" aria-labelledby="kt-heading" data-clarity-mask="true" dir="${lang==='ar'?'rtl':'ltr'}">
<div class="kt-panel">
<h2 id="kt-heading">${esc(c.make)}</h2>
<div class="kt-templates" role="group" aria-label="${esc(c.make)}">${Object.keys(layouts).map(template).join('')}</div>
<label class="kt-caption" for="kt-title">${esc(c.caption)}
<input id="kt-title" autocomplete="off" dir="auto" type="text" maxlength="48" placeholder="${esc(c.school)}" aria-describedby="kt-extra"></label>
<small id="kt-extra">${esc(c.extra)}</small>
<fieldset id="kt-links"><legend>${esc(c.tools)}</legend>
${layouts.school.map(link).join('\n')}</fieldset>
<div class="kt-actions">
<select aria-label="${esc(r.paper)}" id="kt-paper"><option value="A4">A4</option><option value="Letter">US Letter</option></select>
<button type="button" id="kt-pdf" disabled>${icon('download',17)} PDF</button><button id="kt-png" type="button" disabled>${icon('download',17)} PNG</button>
<button id="kt-print" type="button" disabled>${icon('print',17)} ${esc(s.print)}</button></div>
<p role="alert" id="kt-error" hidden></p>
<p id="kt-privacy">${esc(c.privacy)} <a href="${prefix(lang)}#wd-guide">${esc(require('./wheel-privacy.json')[lang].guide[0])}</a></p>
</div>
<div class="kt-view">
<button id="kt-enlarge" type="button" aria-label="${esc(c.preview)}" disabled>
<canvas id="kt-poster" width="1600" height="2263" aria-hidden="true"></canvas>
<span>${esc(c.preview)} <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M8 3H3v5m9-5h5v5M3 12v5h5m4 0h5v-5"/></svg></span></button>
<p id="kt-tip" aria-live="polite">${esc(c.schoolTip)}</p>
</div>
<dialog id="kt-large" aria-label="${esc(c.preview)}"><form method="dialog"><button>${esc(v.close)} ×</button></form>
<div class="kt-full"><canvas id="kt-viewer" width="1" height="1" aria-label="${esc(c.preview)}" role="img"></canvas></div></dialog>
</section>
<h2 id="kt-guides">${esc(c.links)}</h2>
<script id="kt-copy" type="application/json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
${pkg}`;
}
function enhance(source,lang){
  const c=copy[lang];
  let html=source.replace(/<!--kit-(\w+)-->[\s\S]*?<!--\/kit-\1-->/g,'');
  const title=esc(c.title),intro=esc(c.intro);
  const style='<!--kit-style--><link rel="stylesheet" href="'+asset('/assets/css/kit.css')+'">'+activities.style()+'<noscript><style>#handouts{display:none!important}</style></noscript><!--/kit-style-->';
  const panel='<!--kit-panel-->'+activities.hub(lang)+kit(lang)+'<!--/kit-panel-->';
  const introSection=`<section class="hero">
      <h1>${title}</h1>
      <p>${intro}</p>
      <div class="kt-index"><a href="#activities">${esc(activities.copy[lang].heading)} ↓</a><a href="#handouts">${esc(c.make)} ↓</a><a href="#kt-guides">${esc(c.links)} ↓</a></div>
    </section>`;
  html=html.replace(/<title>[^<]*<\/title>/,()=>'<title>'+title+' | Randomly Pick</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g,(_,lead)=>lead+intro+'"')
    .replace(/(<meta property="og:title" content=")[^"]*"/g,(_,lead)=>lead+title+' | Randomly Pick"')
    .replace('</head>',()=>style+'</head>')
    .replace(/<section class="hero">[\s\S]*?<\/section>/,()=>introSection)
    .replace(/<span class="eyebrow">Trust<\/span>/g,'')
    .replace('<section class="grid">',tag=>panel+tag)
    .replace(/^[ \t]+$/gm,'');
  if(!html.includes('<!--kit-panel-->')||!html.includes('<h1>'+title+'</h1>'))throw Error('Guide hub missing '+lang);
  return html;
}
module.exports={enhance,catalog,layouts,copy};
