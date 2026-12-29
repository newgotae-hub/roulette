'use strict';

const {esc}=require('./event-page');
const words=require('./wheel-series-copy.json');

// Keep the visible guide and the runtime dictionary aligned. The search
// builder derives FAQ schema from the resulting questions, where present.
function refine(html,lang){
  const {title,count,rule,stop,stopping,restore,excel,pause,next,finish,resume,review,restoreSeries,...guide}=words[lang];
  const series={...require('./wheel-count-copy.json')[lang].people,title,count,rule,stop,stopping,restore,excel,pause,next,finish,resume,review,restoreSeries};
  const obsolete=[2,7];
  let page=html.replace(/<script type="application\/json" id="rp-copy">([^<]+)<\/script>/,(_,raw)=>{
    const {prev:previousSlice,next:nextSlice}=require('./record-copy.json')[lang];
    const copy=Object.assign(JSON.parse(raw),guide,{exactMatch:require("./exact-match.json")[lang],series,previousSlice,nextSlice,enlarge:require('./wheel-enlarge.json')[lang],locate:require('./wheel-locate.json')[lang],undoPaste:require('./wheel-undo-paste.json')[lang],excludeName:require('./wheel-exclude-name.json')[lang],matchesOnly:require('./wheel-matches-copy.json')[lang],historyScope:require('./wheel-history-copy.json')[lang],clearLog:require('./wheel-clear-copy.json')[lang],odds:require('./wheel-odds-copy.json')[lang]});
    copy.dial=require('./wheel-ui-copy.json')[lang];
    const duplicates={hi:'एक ही नाम की हर एंट्री गिनें',it:'Consenti duplicati',vi:'Cho phép trùng lặp',th:'อนุญาตรายการซ้ำ',nl:'Dubbele invoer toestaan'};
    if(duplicates[lang])copy.allowDuplicatesLabel=duplicates[lang];
    if(lang==='es'){copy.durationLabel='Duración del giro';copy.autoExcludeLabel='Excluir ganadores automáticamente'}
    if(lang==='fr')copy.durationLabel='Durée du tirage';
    const remove={de:'Gewinner automatisch ausschließen',hi:'विजेता को अपने आप हटाएँ',ru:'Убирать победителя после розыгрыша',id:'Otomatis hapus pemenang','zh-cn':'自动移除中奖者','zh-tw':'自動移除中選者'};
    if(remove[lang])copy.autoExcludeLabel=remove[lang];
    delete copy.guideSubtitle;
    for(const i of obsolete){
      delete copy['faq'+i+'Q'];
      delete copy['faq'+i+'A'];
    }
    return '<script type="application/json" id="rp-copy">'+JSON.stringify(copy).replaceAll('<','\\u003c')+'</script>';
  });
  page=page.replace(/<p id="guide-subtitle"[^>]*>[\s\S]*?<\/p>/,'')
    .replace(/<details\b[^>]*>\s*<summary id="faq[27]-q"[\s\S]*?<\/details>/g,'')
    .replace(/^[ \t]+$/gm,'');
  for(const [key,value] of Object.entries(guide)){
    const id=key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase());
    const pattern=new RegExp('(<(?:summary|h2|h3|p) id="'+id+'"[^>]*>)[\\s\\S]*?(</(?:summary|h2|h3|p)>)');
    if(!pattern.test(page))throw Error(lang+' missing wheel field '+id);
    page=page.replace(pattern,(_,open,end)=>open+esc(value)+end);
  }
  if((page.match(/id="faq\d+-q"/g)||[]).length!==6)throw Error(lang+' wheel FAQ');
  return page;
}

module.exports={refine};
