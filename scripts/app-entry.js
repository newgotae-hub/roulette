'use strict';
// One app identity for the site. The language prefix determines the initial wheel and OS shortcuts.
const fs=require('node:fs'),path=require('node:path');
const {esc,asset,prefix}=require('./event-page');
const copy=require('./app-copy.json'),search=require('./search-copy.json');
const seats=require('./seating-copy.json');
function makeManifest(lang){
  const base=prefix(lang),t=search[lang].titles;
  const icon=(file,size,purpose='any')=>({src:'/assets/app/'+file+'.png',sizes:size+'x'+size,type:'image/png',purpose});
  const shortcuts=[['luckydraw',t[1]],['ladder',t[2]],['team-generator',t[3]],['seating-chart',seats[lang].nav]];
  return {
    id:'/',name:'Randomly Pick',short_name:'Randomly Pick',lang,dir:lang==='ar'?'rtl':'ltr',
    description:[t[0],t[1],t[2],t[3]].join(' · '),
    start_url:base,scope:'/',display:'standalone',background_color:'#ffffff',theme_color:'#f7f9fb',
    icons:[icon('icon-192',192),icon('icon-512',512),icon('maskable',512,'maskable')],
    shortcuts:shortcuts.map(([slug,name])=>({name,url:base+slug+'/'}))
  };
}
function saveManifest(lang){
  const url='/assets/app/'+lang+'.webmanifest',target=path.resolve(__dirname,'..'+url);
  const content=JSON.stringify(makeManifest(lang),null,2)+'\n';
  if(!fs.existsSync(target)||fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==content){
    if(process.argv.includes('--check'))throw Error('Update manifest '+url);
    fs.writeFileSync(target,content);
  }
  return url;
}
function attach(html,lang){
  const c=copy[lang],w=key=>esc(c[key]);
  const manifest=saveManifest(lang);
  const assets=`<!--rp-app-head--><link rel="manifest" href="${manifest}"><link rel="apple-touch-icon" sizes="180x180" href="/assets/app/touch.png"><meta name="theme-color" content="#f7f9fb"><link rel="stylesheet" href="${asset('/assets/css/shortcut.css')}"><!--/rp-app-head-->`;
  const launcher=`<!--rp-app-ui--><button type="button" id="add-shortcut-btn" aria-haspopup="dialog" aria-controls="rp-install-dialog" hidden>
<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="4"/><path d="M8 12h8m-4-4v8"/></svg>
<span>${w('title')}</span></button>
<dialog id="rp-install-dialog" aria-labelledby="rp-install-title" dir="${lang==='ar'?'rtl':'ltr'}">
<div class="rp-install-heading"><img src="/assets/rp-mark.svg" width="32" height="32" alt=""><h2 id="rp-install-title">${w('title')}</h2></div>
<p>${w('app')}</p>
<p id="rp-install-manual" hidden></p>
<p class="rp-install-note">${w('online')}</p>
<div class="rp-install-actions"><button id="rp-install-close" type="button" autofocus>${w('done')}</button><button id="rp-install-now" type="button" hidden>${w('install')}</button></div>
</dialog>
<script type="application/json" id="rp-install-copy">${JSON.stringify({desktop:c.desktop,ios:c.ios,mobile:c.mobile}).replaceAll('<','\\u003c')}</script>
<script src="${asset('/assets/js/shortcut.js')}"></script><!--/rp-app-ui-->`;
  let result=html.replace(/<!--rp-app-head-->[\s\S]*?<!--\/rp-app-head-->/g,'')
    .replace(/<!--rp-app-ui-->[\s\S]*?<!--\/rp-app-ui-->|<button id="add-shortcut-btn"[^>]*>[\s\S]*?<\/button>/,()=>launcher)
    .replace(/<script src="\/assets\/js\/shortcut\.js"><\/script>\s*/,'')
    .replace('</head>',()=>assets+'</head>')
    .replaceAll('All rights reserved.',w('rights'));
  if(result.split('id="add-shortcut-btn"').length!==2||result.split('rel="manifest"').length!==2)
    throw Error('Check shortcut markup '+lang);
  return result;
}
module.exports={makeManifest,attach};
