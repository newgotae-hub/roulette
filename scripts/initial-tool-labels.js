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
// The draw page can render these controls before its JS downloads. Use the same copy for both.
const draw=require('../assets/js/number-copy.json');
function readyDraw(html,lang){
  const m=draw[lang];
  const words=JSON.stringify(m).replaceAll('<','\\u003c');
  const data='<script type="application/json" id="number-strings" data-lang="'+lang+'">'+words+'</script>';
  html=html.replace(/<script type="application\/json" id="number-strings"[^>]*>[\s\S]*?<\/script>/g,'')
    .replace('<div id="tab-basic"',()=>data+'<div id="tab-basic"');
  html=html.replace('<div id="draw-extras">','').replace('</div><!--/draw-extras-->','');
  const number=new Intl.NumberFormat(lang);
  const choices=[[45,6],[30,1],[100,1]].map(([n,k],i)=>{
    const label=m.quickFor.replace('{n}',number.format(n)).replace('{k}',number.format(k));
    const visible=lang==='ko'&&!i?'로또 6/45':label;
    return '<button type="button" data-pool="'+n+'" data-picks="'+k+'" aria-pressed="'+(!i)+'">'+esc(visible)+'</button>';
  }).join('');
  const picker='<!--range-presets--><div id="draw-presets" role="group" aria-label="'+esc(m.tabBasic)+'">'+choices+'</div><!--/range-presets-->';
  html=html.replace(/<!--range-presets-->[\s\S]*?<!--\/range-presets-->/g,'')
    .replace(/<div id="tab-basic"[^>]*>/,tag=>tag+picker);
  if(!html.includes('id="draw-presets"'))throw Error('Missing range presets '+lang);
  const {asset}=require('./event-page');
  const exact=esc(require('./exact-match.json')[lang]);
  html=html.replace(/id="history-list"(?: data-exact="[^"]*")?/,'id="history-list" data-exact="'+exact+'"');
  const css=asset('/assets/css/number-draw.css');
  html=html.replace(/<link rel="stylesheet" href="\/assets\/css\/number-draw\.css[^"]*">/g,'')
    .replace('</head>','<link rel="stylesheet" href="'+css+'"></head>');
  // Render the same input order before and after the draw script starts.
  const field=(id,label,value,caption,type)=>
    '<div><label for="'+id+'" id="'+label+'">'+esc(caption)+'</label>'+
    '<input type="'+type+'" id="'+id+'" inputmode="numeric" dir="ltr" autocomplete="off" '+
    (type==='text'?'pattern="[0-9０-９٠-٩۰-۹०-९๐-๙]{1,6}"':'min="1" max="10000"')+' value="'+value+'"></div>';
  const inputs=field('input-range-start','label-range-start','1',m.rangeFrom,'text')+
    field('input-total-balls','label-total-balls','45',m.labelTotalBalls,'text')+
    field('input-draw-count','label-draw-count','6',m.labelDrawCount,'number');
  html=html.replace(/(<!--\/range-presets-->)[\s\S]*?(?=<div id="tab-custom")/,(_,end)=>end+inputs+'</div>\n');
  if(!html.includes('id="input-range-start"'))throw Error('Missing start number '+lang);
  const text={
    'fullscreen-label':m.fullscreen,'fullscreen-hint-text':m.fullscreenHint,
    'tab-btn-basic':m.tabBasic,'tab-btn-custom':m.tabCustom,'custom-list-hint':m.tabCustom,
    'label-total-balls':m.labelTotalBalls,'label-draw-count':m.labelDrawCount,
    'label-custom-draw-count':m.labelCustomDrawCount,'label-sound':m.labelSound,
    'label-speed':m.labelSpeed,'label-speed-val':m.speed2,'label-btn-quick':m.btnQuick,
    'label-btn-draw':m.btnDraw,'label-btn-draw-mobile':m.btnDraw,'status-banner':m.statusReady,
    'label-history-title':m.historyTitle,'label-btn-export':m.btnExport,'guide-title':m.guideTitle
  };
  for(let i=1;i<=4;i++)for(const k of ['q','a'])text['faq'+i+'-'+k]=m['faq'+i+k.toUpperCase()];
  for(const [id,value] of Object.entries(text)){
    const tag=new RegExp('(<(?:span|div|button|label|p|summary|h2)\\b[^>]*\\bid="'+id+'"[^>]*>)[^<]*(</(?:span|div|button|label|p|summary|h2)>)');
    if(!value||!tag.test(html))throw Error('Missing draw control '+lang+' '+id);
    html=html.replace(tag,(_,a,b)=>a+esc(value)+b);
  }
  html=html.replace(/<textarea id="custom-list"[^>]*>/,tag=>tag.replace(/placeholder="[^"]*"/,()=>'placeholder="'+esc(m.customPlaceholder)+'"'));
  if(lang==='pt-br')html=html.replace('All rights reserved.','Todos os direitos reservados.');
  // Synchronize existing FAQ markup with the visible questions. No additional FAQ entities.
  html=html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,(block,open,content,close)=>{
    const data=JSON.parse(content);
    if(data['@type']!=='FAQPage')return block;
    data.mainEntity=[1,2,3,4].map(i=>({'@type':'Question',name:m['faq'+i+'Q'],
      acceptedAnswer:{'@type':'Answer',text:m['faq'+i+'A']}}));
    return open+'\n'+JSON.stringify(data,null,2).replaceAll('<','\\u003c')+'\n'+close;
  });
  return html;
}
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
    html=readyDraw(html,lang);
    html=html.replace(/<button id="btn-reset"(?: aria-label="[^"]*")?/,()=>'<button id="btn-reset" aria-label="'+esc(reset[lang])+'"');
  }
  return html;
}
// Keep the active tab and its inputs adjacent in visual and keyboard order.
function groupDraw(html) {
  const tools=html.match(/<!--ticket-start-->[\s\S]*?<!--\/ticket-start--><!--pdraw-start-->[\s\S]*?<!--\/pdraw-start--><!--df-hint-->[\s\S]*?<!--\/df-hint-->/);
  if(!tools)throw Error('Missing number draw controls');
  const tag='<div id="draw-extras">'+tools[0]+'</div><!--/draw-extras-->';
  const result=html.replace(tools[0],'').replace(/<input [^>]*id="input-custom-draw-count"[^>]*>\s*<\/div>\s*<\/div>/,s=>s+tag);
  if(result.split('id="draw-extras"').length!==2)throw Error('Missing draw action area');
  return result;
}
module.exports={apply,groupDraw};
