'use strict';
const fs=require('node:fs'),path=require('node:path'),{esc,asset,prefix}=require('./event-page');
const tools={'winner-records':require('./record-guide')};
function enhance(html,lang,topic){
  if(!Object.hasOwn(tools,topic))return html;
  const {guide,copy}=tools[topic];
  const title=esc(copy[lang].title),description=esc(copy[lang].intro);
  const clean=html.replace(/<!--practice-(\w+)-->[\s\S]*?<!--\/practice-\1-->/g,'');
  const section='<!--practice-panel-->'+guide(lang)+'<!--/practice-panel-->';
  const styles='<!--practice-style--><link rel="stylesheet" href="'+asset('/assets/css/guide-practice.css')+'"><!--/practice-style-->';
  const page=clean.replace(/<title>[^<]*<\/title>/,()=>'<title>'+title+' | Randomly Pick</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g,(_,lead)=>lead+description+'"')
    .replace(/(<meta property="og:title" content=")[^"]*"/g,(_,lead)=>lead+title+' | Randomly Pick"')
    .replace('<link rel="stylesheet" href="/assets/css/pick-core.css">','<link rel="stylesheet" href="'+asset('/assets/css/pick-core.css')+'">')
    .replace('</head>',()=>styles+'</head>')
    .replace(/<h1>[^<]*<\/h1>/,()=>'<h1>'+title+'</h1>'+section);
  if(!page.includes('<!--practice-panel-->'))throw Error('Guide marker missing '+lang+' '+topic);
  return page;
}
if(require.main===module){
  let changed=0,tested=0;
  for(const lang of require('./legal-shared').ALL_LOCALES){
    for(const topic of Object.keys(tools)){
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
