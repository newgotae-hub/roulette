'use strict';

const {esc,asset}=require('./event-page');
const labels=require('./coin-labels.json');
const play=require('./dice-play-copy.json');
const copy=require('./chance-copy.json');
const pair=require('./dice-series-copy.json');
const errors=require('./team-editor-copy.json');
const lab=require('./outcome-copy.json');

const models={
  coin:['/stylized_pirate_coin.glb','3.44','Stylized Pirate Coin','stylized-pirate-coin-9135d081eaa74842a121fc3c81291aa3','DaveNiam','daveniam'],
  dice:['/dice.glb','1.49','Dice','dice-c2fed9621cbe43f786c5c5667f731a64','OZU','ozukawa']
};
const viewer='https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
const icons={'maximize':'maximize','settings':'settings-2','dice-3':'dices','history':'history','download-minimalistic':'download'};
const icon=name=>`<svg class="rp-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" viewBox="0 0 24 24"><use href="/assets/rp-icons.svg#${name}"></use></svg>`;
const script=name=>`<script src="${asset('/assets/js/'+name+'.js')}"></script>`;

function add(page,lang,coin) {
  const kind=coin?'coin':'dice',m=copy[lang],num=new Intl.NumberFormat(lang);
  const [path,size,name,href,author,profile]=models[kind];
  const look=`<!--chance-toggle--><div id="rp-appearance" data-model="${path}" data-viewer="${viewer}">
    <button type="button" id="rp-detail" role="switch" aria-checked="false" title="${esc(m[kind])} · ${num.format(+size)} MB"><span>${esc(m[kind])}</span><i aria-hidden="true"></i></button>
    <p role="status" id="rp-model-note" hidden>${esc(m.failed)}</p>
  </div><!--/chance-toggle-->`;
  const credit=`<!--chance-credit--><p class="rp-credit" dir="ltr">3D · <a href="https://sketchfab.com/3d-models/${href}">${name}</a> · <a href="https://sketchfab.com/${profile}">${author}</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">CC BY 4.0</a></p><!--/chance-credit-->`;
  const css=`<!--chance-css--><link rel="stylesheet" href="${asset('/assets/css/chance-stage.css')}"><!--/chance-css-->`;
  const common=['chance-table','chance-shapes','chance-stage'].map(script).join('\n  ');
  let out=page
    .replace(/<script>[\s\S]*?<\/script>/g,part=>part.includes('function createCoinElement')?'<!--coin-controller-->':part)
    .replace(/<!--chance-(css|credit|js|lesson|help|notes)-->[\s\S]*?<!--\/chance-\1-->/g,'')
    .replace(/<!--chance-toggle-->[\s\S]*?<!--\/chance-toggle-->|<span id="asset-status"[^>]*>[^<]*<\/span>/,()=>look)
    .replace(/<script[^>]*src="https:\/\/(?:code\.iconify\.design\/iconify-icon\/|unpkg\.com\/@google\/model-viewer@)[^"]*"[^>]*><\/script>/g,'')
    .replace(/<link[^>]*href="https:\/\/flagcdn\.com"[^>]*>|<img id="lang-current-flag"[^>]*>/g,'')
    .replace(/<iconify-icon [^>]*icon="solar:([\w-]+)-linear"[^>]*><\/iconify-icon>/g,(tag,key)=>{
      if(!icons[key])throw Error('Missing symbol '+key);
      return icon(icons[key]);
    })
    .replace(/src="\/assets\/js\/pick-tools\.js(?:\?v=\w+)?"/,'src="'+asset('/assets/js/pick-tools.js')+'"')
    .replace(/<!--toolcompare-->(?=<link )|<\/head>/,tag=>css+tag)
    .replace('</main>',()=>credit+'</main>');
  if(coin){
    const t=labels[lang];
    const json=JSON.stringify({...t,skip:play[lang].skip,two:m.two,remove:m.remove,fail:errors[lang].fail}).replaceAll('<','\\u003c');
    const exports=`<!--cn-exports--><div class="cn-exports"><button type="button" id="cn-excel" disabled>${icon('download')}Excel</button><button type="button" id="export-history" disabled><span id="export-label">CSV</span></button></div><!--/cn-exports-->`;
    const help=`<!--chance-help--><p id="cn-help">${esc(pair[lang].pair)}</p><p id="cn-notice" role="status"></p><!--/chance-help-->`;
    const notes=`<!--chance-notes--><div class="cn-file"><label hidden><input type="checkbox" id="cn-names" autocomplete="off">${esc(m.include)}</label><button type="button" id="cn-undo" hidden>${icon('rotate-ccw')}${esc(m.undo)}</button></div><p role="status" id="cn-file-error"></p><!--/chance-notes-->`;
    const lesson=`<!--chance-lesson--><section class="cn-lesson" dir="${lang==='ar'?'rtl':'ltr'}" aria-labelledby="cn-guide-title"><h2 id="cn-guide-title">${esc(m.lesson)}</h2><p>${esc(m.example)}</p><button id="cn-three" type="button"><bdi>3 ×</bdi> ${esc(lab[lang].use)}</button></section><!--/chance-lesson-->`;
    const controller=`<!--cn-flip--><script type="application/json" id="cn-copy">${json}</script>
  ${common}
  ${script('pick-workbook')}
  ${script('coin-flip')}<!--/cn-flip-->`;
    out=out.replace(/<!--cn-flip-->[\s\S]*?<!--\/cn-flip-->/,'<!--coin-controller-->')
      .replace('<!--coin-controller-->',()=>controller)
      .replace(/(<textarea id="(?:odd|even)-player"[^>]*) placeholder="[^"]*"/g,'$1')
      .replace(/<textarea id="even-player"[^>]*><\/textarea>\s*<\/div>/,part=>part+help)
      .replace(/<button id="flip-button-mobile"[^>]*>[\s\S]*?<\/button>/,'')
      .replace(/<!--cn-exports-->[\s\S]*?<!--\/cn-exports-->|<button id="export-history"[^>]*>[\s\S]*?<\/button>/,()=>exports)
      .replace(/<div id="history-list"[^>]*>/,()=>notes+'<div id="history-list" class="flex-grow overflow-y-auto" role="region" aria-labelledby="history-title">')
      .replace('<!--/outcome-->',key=>key+lesson);
    for(const [id,value] of Object.entries({
      'controls-title':t.controlsTitle,'count-label':lang==='ko'?'동전 개수':t.countLabel,
      'duration-label':t.durationLabel,'motion-note-text':t.motionNote,
      'banner':'','flip-label':t.flip,'heads-label':t.heads,
      'tails-label':t.tails,'history-title':t.historyTitle
    })){
      out=out.replace(new RegExp('(<(?:span|p) id="'+id+'"[^>]*>)[^<]*'),(_,start)=>start+esc(value));
    }
  }else{
    out=out.replace('<!--ds-roll-->',key=>'<!--chance-js-->'+common+'<!--/chance-js-->'+key);
  }
  const fields=coin?['cn-copy','cn-undo','cn-names','cn-excel','cn-three','cn-help','cn-notice','export-history','history-list','flip-button']:['ds-copy','ds-target','roll-button'];
  for(const marker of [...fields,'rp-detail','rp-appearance','rp-model-note']){
    if(out.split('id="'+marker+'"').length!==2)throw Error(kind+' '+lang+' missing or duplicate '+marker);
  }
  return out.replace(/^[ \t]+$/gm,'');
}
module.exports={add};
