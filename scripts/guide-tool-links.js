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
  // Keep the localized exercises in the original articles and generated versions in sync.
  if(['classroom-random-picker','which-random-tool-to-use','fair-random-draw',
      'winner-records','balanced-team-generator'].includes(slug)){
    const example=require('./guide-examples').example(lang,slug);
    const slot=/<section class="guide-lab" data-lab="[^"]+"[^>]*>[\s\S]*?<\/section>/;
    if(!slot.test(html))throw Error('missing exercise '+lang+' '+slug);
    html=html.replace(slot,()=>example);
    if(slug==='which-random-tool-to-use'){
      // Do not repeat tool links directly under the task list.
      const tasks=new Set([...example.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]));
      html=html.replace(/<div class="links">[\s\S]*?<\/div>/,links=>
        links.replace(/\n[ \t]*<a class="btn" href="([^"]+)">[^<]*<\/a>/g,(a,href)=>tasks.has(href)?'':a));
    }
    if(slug==='classroom-random-picker'||slug==='balanced-team-generator'){
      const file=require('./event-page').asset('/assets/js/guide-examples.js');
      html=html.replace(/src="\/assets\/js\/guide-examples\.js[^"]*"/,()=>'src="'+file+'"');
    }
  }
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
