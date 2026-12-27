'use strict';
// Three fixed exercises use the regular tools. Their links never serialize a live session.
const {asset,prefix,esc,icon}=require('./event-page');
const copy=require('./activity-copy.json'),qr=require('./activity-qr.json');
const presets=require('../assets/js/activity-presets');
const mark=(slot,html)=>`<!--activity-${slot}-->${html}<!--/activity-${slot}-->`;
const style=()=>'<link rel="stylesheet" href="'+asset('/assets/css/pick-activities.css')+'">';
const openIcon=icon('arrow-up-right',16);
const send='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="M12 15V3m-5 5 5-5 5 5M7 10H4v11h16V10h-3"/></svg>';
function detail(lang,key){
  return {...copy[lang][key],code:qr[lang][key]};
}
function source(lang,key){
  const c=copy[lang],guide=!key;
  const keys=guide?Object.keys(presets.paths):[key];
  const items=Object.fromEntries(keys.map(k=>[k,detail(lang,k)]));
  const data={guide,privacy:c.privacy,items};
  const content=JSON.stringify(data).replaceAll('<','\\u003c');
  return `<script id="rp-activities-data" type="application/json">${content}</script>
<script src="${asset('/assets/js/activity-presets.js')}"${guide?' defer':''}></script>`;
}
const share=(c,key)=>`<button type="button" data-activity-share="${key}" aria-haspopup="dialog" aria-label="${esc(c.share+' · '+c[key].title)}" hidden>${send}<span>${esc(c.share)}</span></button>`;
function hub(lang){
  const c=copy[lang],kit=require('./kit-copy.json')[lang];
  const print=require('./seating-copy.json')[lang].print,paper=require('./raffle-copy.json')[lang].paper;
  const rows=Object.keys(presets.paths).map((key,i)=>{
    const t=c[key];
    return `<li><div class="ac-title"><span aria-hidden="true">0${i+1}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.meta)}</p></div></div>
<div class="ac-steps"><p>${esc(t.first)}</p><p>${esc(t.second)}</p></div>
<div class="ac-actions"><a href="${presets.path(lang,key)}" target="_blank" rel="noopener" aria-label="${esc(c.open+' · '+t.title)}">${esc(c.open)}${openIcon}</a>${share(c,key)}</div></li>`;
  }).join('\n');
  return `<section id="activities" aria-labelledby="ac-heading" dir="${lang==='ar'?'rtl':'ltr'}">
<div class="ac-header"><h2 id="ac-heading">${esc(c.heading)}</h2><div id="ac-print-tools" hidden>
<select id="ac-size" aria-label="${esc(paper+' · '+c.heading)}"><option value="A4">A4</option><option value="Letter">US Letter</option></select>
<button type="button" id="ac-pdf">${icon('download',17)}${esc(c.pdf)}</button>
<button type="button" id="ac-print">${icon('print',17)}${esc(print)}</button>
</div></div>
<p id="ac-failure" role="alert" hidden>${esc(kit.fail)}</p>
<ol>${rows}</ol>
<p id="ac-help">${icon('lock',16)}<span>${esc(c.privacy)}</span></p>
</section>
${source(lang)}
<script defer src="${asset('/assets/js/activity-paper.js')}" data-scan="${esc(kit.scan)}"></script>`;
}
function enhance(page,lang,key){
  const c=copy[lang],t=c[key],url=presets.path(lang,key);
  if(!url)throw Error('Missing activity '+lang+' '+key);
  const guide=prefix(lang)+'guides/#activities';
  const strip=`<div id="rp-session-demo" dir="${lang==='ar'?'rtl':'ltr'}" hidden>
<div class="ac-inside"><details><summary><strong>${esc(c.sample+' · '+t.title)}</strong> <span>${esc(t.meta)}</span></summary>
<p>${esc(t.first)} ${esc(t.second)}</p><div class="ac-more"><a href="${guide}" target="_blank" rel="noopener">${esc(c.heading)}${openIcon}</a>
<a href="${url.split('#')[0]}" target="_blank" rel="noopener">${esc(c.normal)}${openIcon}</a></div></details>
${share(c,key)}</div></div>`;
  const invite=`<a id="rp-activity-invite" href="${url}" target="_blank" rel="noopener">${esc(t.title+' · '+c.open)}${openIcon}</a>`;
  // Regenerate exactly once even when other panels move around these anchors.
  let html=page.replace(/<!--activity-(\w+)-->[\s\S]*?<!--\/activity-\1-->/g,'')
    .replace('</head>',()=>mark('css',style())+'</head>')
    .replace(/<section (?:data-rp-heading|id="hero-section")[\s\S]*?<\/section>/,m=>m+mark('demo',strip))
    .replace(/<script src="\/assets\/js\/pick-paste\.js/,m=>mark('script',source(lang,key))+m);
  if(key!=='talk'){
    const anchor=key==='quiz'?'<!--/draft-ui-->':'<!--/draw-extras-->';
    html=html.replace(anchor,m=>m+mark('link',invite));
    if(!html.includes('id="rp-activity-invite"'))throw Error('Missing invite '+lang+' '+key);
  }
  if(!html.includes('id="rp-session-demo"')||!html.includes('id="rp-activities-data"'))throw Error('Activity mount '+lang+' '+key);
  return html;
}
module.exports={copy,style,hub,enhance};
