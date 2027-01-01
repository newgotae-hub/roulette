'use strict';
const fs=require('node:fs'),path=require('node:path'),{esc,asset,prefix}=require('./event-page');
const tools={'fair-random-draw':require('./fair-guide'),'winner-records':require('./record-guide'),'event-draw-checklist':require('./runplan-guide'),'balanced-team-generator':require('./balance-guide'),'classroom-random-picker':require('./partner-guide'),'which-random-tool-to-use':require('./chooser-guide')};
function index(html,lang){
  return html.replace(/<article class="card">[\s\S]*?<\/article>/g,card=>{
    const slug=card.match(/href="\/(?:[a-z-]+\/)?guides\/([a-z-]+)\/"/)?.[1];
    if(!Object.hasOwn(tools,slug))return card;
    const {title,intro}=tools[slug].copy[lang];
    return card.replace(/<h2>[\s\S]*?<\/h2>/,()=>'<h2>'+esc(title)+'</h2>')
      .replace(/<p>[\s\S]*?<\/p>/,()=>'<p>'+esc(intro)+'</p>');
  });
}
function next(html,lang,topic){
  const titles=require('./search-copy.json')[lang].titles;
  const routes={
    'winner-records':[['guides/event-draw-checklist/',tools['event-draw-checklist'].copy[lang].title],['pinball-picker/',titles[7]]],
    'event-draw-checklist':[['luckydraw/',titles[1]],['pinball-picker/',titles[7]]]
  };
  if(!Object.hasOwn(routes,topic))return html;
  const links=routes[topic].map(([slug,title])=>'<a class="btn" href="'+prefix(lang)+slug+'">'+esc(title)+'</a>');
  return html.replace(/<!--guide-next-->[\s\S]*?<!--\/guide-next-->/,()=>'<!--guide-next-->'+links.join('\n        ')+'<!--/guide-next-->');
}
function enhance(html,lang,topic){
  if(!topic)return require('./kit-guide').enhance(index(html,lang),lang);
  html=next(html,lang,topic);
  if(!Object.hasOwn(tools,topic))return html;
  const {guide,copy,prepare,style}=tools[topic];
  if(prepare)html=prepare(html,lang);
  const title=esc(copy[lang].title),description=esc(copy[lang].intro);
  const clean=html.replace(/<!--practice-(\w+)-->[\s\S]*?<!--\/practice-\1-->/g,'');
  const ops=require('./guide-operations').operations(lang,topic);
  const panel=guide(lang);
  const content=ops?panel.replace('</p>',()=>'</p>'+ops.jump)+ops.guide:panel;
  const section='<!--practice-panel-->'+content+'<!--/practice-panel-->';
  const wheelLinks=topic==='classroom-random-picker'||topic==='which-random-tool-to-use';
  const styles='<!--practice-style-->'+['guide-practice',style,wheelLinks&&'guide-wheel-links',ops&&'guide-operations'].filter(Boolean)
    .map(name=>'<link rel="stylesheet" href="'+asset('/assets/css/'+name+'.css')+'">').join('')+'<!--/practice-style-->';
  const article=ops?clean.replace(/(<p class="meta">.*?)(2026-12-27)(.*?<\/p>)/,(_,a,date,b)=>a+'2026-12-31'+b):clean;
  const page=article.replace(/<title>[^<]*<\/title>/,()=>'<title>'+title+' | Randomly Pick</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g,(_,lead)=>lead+description+'"')
    .replace(/(<meta property="og:title" content=")[^"]*"/g,(_,lead)=>lead+title+' | Randomly Pick"')
    .replace('<link rel="stylesheet" href="/assets/css/pick-core.css">','<link rel="stylesheet" href="'+asset('/assets/css/pick-core.css')+'">')
    .replace('</head>',()=>styles+'</head>')
    .replace(/<h1>[^<]*<\/h1>/,()=>'<h1>'+title+'</h1>'+section);
  if(!page.includes('<!--practice-panel-->'))throw Error('Guide marker missing '+lang+' '+topic);
  const result=tools[topic].workedExample?.(page,lang)??page;
  const previews=require('./tool-preview'),route='guides/'+topic;
  return previews.guideRoutes.includes(route)?previews.attach(result,lang,route):result;
}
if(require.main===module){
  let changed=0,tested=0;
  for(const lang of require('./legal-shared').ALL_LOCALES){
    for(const topic of ['',...Object.keys(tools)]){
      const file=path.join(__dirname,'..',prefix(lang),'guides',topic,'index.html');
      const html=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
      const page=enhance(html,lang,topic);
      if(page!==html){
        if(process.argv.includes('--check'))throw Error('Run node scripts/guide-practice.js for '+file);
        fs.writeFileSync(file,page);changed++;
      }
      tested++;
    }
  }
  console.log('Guide activities',{tested,changed});
}
module.exports={enhance};
