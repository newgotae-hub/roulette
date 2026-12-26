// Keep the original articles and examples. Append only relevant destinations.
const {esc,prefix}=require('./event-page');
const format=require('./format-copy.json');
const topics={
  'which-random-tool-to-use':['weighted','bracket','league','seating','presentation','bingo'],
  'classroom-random-picker':['seating','jobs','presentation','bingo'],
  'balanced-team-generator':['format','bracket','league','pools'],
  'fair-random-draw':['weighted'],
  'event-draw-checklist':['presentation','bingo'],
  'winner-records':['bracket','league']
};
const routes={pools:'group-stage',jobs:'classroom-jobs',format:'guides/tournament-format',weighted:'weighted-wheel',bracket:'bracket-maker',league:'round-robin',seating:'seating-chart',presentation:'presentation-order',bingo:'bingo-card-generator'};
function enhance(html,lang,slug){
  if(slug==='tournament-format')return html;
  const base=prefix(lang),t=format[lang];
  const strip=html.replace(/<!--guide-next-->[\s\S]*?<!--\/guide-next-->/g,'');
  const marker=s=>'<!--guide-next-->'+s+'<!--/guide-next-->';
  if(!slug){
    const action=strip.match(/<a class="btn" href="[^"]*guides\/which-random-tool-to-use\/">([^<]+)</)?.[1];
    if(!action||!strip.includes('<section class="grid">'))throw Error('guide list '+lang);
    const card=`<article class="card">
        <h2>${esc(t.title)}</h2>
        <p>${esc(t.intro)}</p>
        <a class="btn" href="${base}${routes.format}/">${action}</a>
      </article>`;
    return require('./guide-practice').enhance(strip.replace('<section class="grid">',s=>s+marker(card)),lang,'');
  }
  if(!topics[slug])return html;
  const links=topics[slug].map(k=>{
    const label=k==='format'?t.title:require('./'+k+'-copy.json')[lang].title;
    return `<a class="btn" href="${base+routes[k]}/">${esc(label)}</a>`;
  }).join('\n        ');
  if(!strip.includes('<div class="links">'))throw Error('missing guide links '+lang+' '+slug);
  return require('./guide-practice').enhance(strip.replace('<div class="links">',s=>s+marker(links)),lang,slug);
}
module.exports={enhance};
