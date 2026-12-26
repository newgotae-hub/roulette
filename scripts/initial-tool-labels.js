'use strict';
// Keep the first paint in the same language as the scripts that take over.
// The ladder dictionary is a self-contained assignment to window.RLTI18N.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {esc}=require('./event-page');
function source(name){return fs.readFileSync(path.join(__dirname,'../assets/js/',name+'.js'),'utf8')}
const context={window:{}};
vm.runInNewContext(source('i18n'),context,{timeout:2000,filename:'i18n.js'});
const ladder=context.window.RLTI18N;
const lottery=source('lotto').match(/const drawLabels = \{([\s\S]*?)\n  \};/)[1];
const reset=Object.fromEntries(Array.from(lottery.matchAll(/^\s*'?([a-z-]+)'?:\s*\['([^']+)'/gm),m=>[m[1],m[2]]));
function apply(html,lang,suffix){
  if(suffix!=='ladder/'&&suffix!=='luckydraw/')return html;
  const t=ladder[lang];
  const labels=suffix==='ladder/'?{
    'count-participants':t.countPeople.replace('{n}','0'),
    'label-playall-footer':t.playAll,
    'label-playall':t.playAll,
    'progress-text':'0 / 0'
  }:{'label-btn-reset-mobile':reset[lang]};
  for(const [id,label] of Object.entries(labels)){
    const tag=new RegExp('(<(?:span|div) id="'+id+'"[^>]*>)[^<]*(</(?:div|span)>)');
    if(!label||!tag.test(html))throw Error('Initial label missing '+lang+' '+id);
    html=html.replace(tag,(_,a,b)=>a+esc(label)+b);
  }
  if(suffix==='luckydraw/'){
    html=html.replace(/<button id="btn-reset"(?: aria-label="[^"]*")?/,()=>'<button id="btn-reset" aria-label="'+esc(reset[lang])+'"');
  }
  return html;
}
module.exports={apply};
