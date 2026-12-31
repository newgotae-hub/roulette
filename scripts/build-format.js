'use strict';
const {ALL_LOCALES,FOOTER_LABELS}=require('./legal-shared');
const {asset,prefix,write,esc,icon}=require('./event-page');
const F=require('../assets/js/format-engine');
const copy=require('./format-copy.json');
const tag='guides/tournament-format/';
const origin='https://randomly-pick.com';
const sample=F.compare(F.defaults);
const text=(s,n)=>s.replace('{n}',n);
function page(lang){
  const [byeTip,byeLink]=require('./format-byes.json')[lang];
  const base=prefix(lang),url=origin+base+tag;
  const t=copy[lang],b=require('./bracket-copy.json')[lang],l=require('./league-copy.json')[lang];
  const labels=FOOTER_LABELS[lang],title=esc(t.title)+' | Randomly Pick';
  const canonical=url;
  const meta={'@context':'https://schema.org','@type':'Article',headline:t.title,description:t.intro,
    mainEntityOfPage:canonical,inLanguage:lang,author:{'@type':'Organization',name:'Randomly Pick',url:origin+'/'}};
  const numberInput=(id,label,min,max)=>`<label>${esc(label)}<input type="number" inputmode="numeric" min="${min}" max="${max}" value="${F.defaults[id]}" id="fmt-${id}" required></label>`;
  const metric=(label,key,value)=>`<div><dt>${esc(label)}</dt><dd data-field="${key}">${esc(String(value))}</dd></div>`;
  const minutes=n=>text(t.minutes,n);
  function row(key,target,action){
    const s=sample[key];
    return `<section class="fmt-result" data-format="${key}" aria-labelledby="fmt-${key}-title">
<div class="fmt-heading"><h2 id="fmt-${key}-title">${esc(t[key])}</h2><bdi data-field="left" data-over="${s.left<0}">${esc(text(s.left<0?t.short:t.extra,Math.abs(s.left)))}</bdi></div>
<div class="fmt-scale" aria-hidden="true"><div></div><i></i></div>
<dl class="fmt-metrics">
${metric(b.matches,'games',s.games)}
${metric(t.rounds,'rounds',s.rounds.length)}
${metric(t.slots,'slots',s.slots)}
${metric(t.total,'duration',minutes(s.duration))}
${metric(l.end,'end',F.time(s.end))}
</dl>
<dl class="fmt-details">
${metric(t.minCourts,'courts',s.minCourts||t.cannot)}
${metric(t.maxLength,'max',minutes(s.maxLength))}
</dl>
<div class="fmt-actions">
<a class="fmt-start" href="${base+target}/">${esc(action)}${icon('arrow-up-right',16)}</a>
<button type="button" class="fmt-fit" hidden></button>
</div>
</section>`;
  }
  return `<!doctype html>
<html lang="${lang}"${lang==='ar'?' dir="rtl"':''}>
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script src="${asset('/assets/js/pick-language.js')}"></script>
<title>${title}</title>
<meta name="description" content="${esc(t.intro)}">
<link rel="canonical" href="${url}">
${[...ALL_LOCALES,'x-default'].map(k=>`<link rel="alternate" hreflang="${k}" href="${origin+prefix(k==='x-default'?'en':k)+tag}">`).join('\n')}
<meta property="og:image" content="${origin}/og/rp.png">
<meta property="og:title" content="${title}"><meta property="og:type" content="article">
<meta property="og:description" content="${esc(t.intro)}"><meta property="og:url" content="${url}">
<link rel="icon" href="/assets/rp-mark.svg">
${['pick-font','pick-core','pick-format'].map(s=>`<link rel="stylesheet" href="${asset('/assets/css/'+s+'.css')}">`).join('\n')}
<script type="application/ld+json">${JSON.stringify(meta).replaceAll('<','\\u003c')}</script>
</head>
<body data-rp-page="guides" id="format-guide">
<main>
<header class="fmt-intro"><a href="${base}guides/">${esc(t.guide)}</a>
<h1>${esc(t.title)}</h1><p>${esc(t.intro)}</p></header>
<section data-lab="tournament-format" class="fmt-paper" aria-label="${esc(t.title)}">
<div class="fmt-form">
<div class="fmt-inputs">
${numberInput('teams',t.teams,2,32)}
${numberInput('courts',l.courts,1,16)}
<label>${esc(l.start)}<input type="time" id="fmt-start" value="09:00" required></label>
${numberInput('minutes',l.interval,1,360)}
${numberInput('budget',t.budget,1,10080)}
</div>
<label class="fmt-switch"><input type="checkbox" id="fmt-bronze">${esc(b.bronze)}</label>
<label class="fmt-switch"><input type="checkbox" id="fmt-double">${esc(l.double)}</label>
<p>${esc(t.notice)}</p>
</div>
<div class="fmt-board">
<p id="fmt-storage" hidden role="alert">${esc(b.storageError)}</p>
<p role="alert" id="fmt-error" hidden>${esc(t.invalid)}</p>
<div id="fmt-results">
<p class="fmt-key">${esc(t.budget)} <strong id="fmt-limit">90</strong></p>
${row('bracket','bracket-maker',b.send)}
${row('league','round-robin',l.send)}
</div>
<div id="fmt-status" role="status" aria-atomic="true"></div>
</div></section>
<div class="fmt-story">
<section><h2>${esc(t.why)}</h2><p>${esc(t.example)}</p></section>
<section><h2>${esc(t.bracket)}</h2><p>${esc(t.out)}</p><p>${esc(byeTip)} <a href="${base}">${esc(byeLink)}</a></p></section>
<section><h2>${esc(t.league)}</h2><p>${esc(t.all)}</p></section>
<section><h2>${esc(t.check)}</h2><p>${esc(t.tips)}</p></section>
</div>
<nav class="fmt-related" aria-label="${esc(t.guide)}">
<a href="${base}team-generator/">${esc(b.teamLink)}</a>
<a href="${base}bracket-maker/">${esc(b.title)}</a>
<a href="${base}group-stage/">${esc(require('./pools-copy.json')[lang].title)}</a>
<a href="${base}round-robin/">${esc(l.title)}</a>
</nav>
<footer><a href="${base}">Randomly Pick</a><a href="${base}guides/">${esc(t.guide)}</a>${['about','privacy','terms','contact'].map(k=>`<a href="${base+k}/">${esc(labels[k])}</a>`).join('')}</footer>
</main>
<script type="application/json" id="fmt-copy">${JSON.stringify(Object.fromEntries(['minutes','extra','short','cannot','fit','team'].map(k=>[k,t[k]]))).replaceAll('<','\\u003c')}</script>
${['pick-core','format-engine','pick-format'].map(k=>`<script src="${asset('/assets/js/'+k+'.js')}"></script>`).join('\n')}
</body></html>
`;
}
for(const lang of ALL_LOCALES)write(prefix(lang)+tag+'index.html',page(lang));
console.log('Tournament planning guides:',ALL_LOCALES.length);
