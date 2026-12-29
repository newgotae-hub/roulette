'use strict';
const {esc,asset,icon,prefix}=require('./event-page');
const copy=require('./wheel-actions-copy.json'),weighted=require('./weighted-copy.json');
const talk=require('./presentation-copy.json'),records=require('./record-copy.json');
const {data:prizeData}=require('./prize-panel');

function add(page,lang){
  const t=copy[lang],w=weighted[lang],p=talk[lang],r=records[lang];
  const {columns,winner,pending}=prizeData(lang);
  const base=prefix(lang);
  const wrap=(id,source)=>`<!--wa-${id}-->${source}<!--/wa-${id}-->`;
  let html=page.replace(/<!--wa-(\w+)-->[\s\S]*?<!--\/wa-\1-->/g,'');
  const expr=/(<script type="application\/json" id="rp-copy">)([\s\S]*?)(<\/script>)/;
  const data=JSON.parse(html.match(expr)[2]);
  const description=require('./search-copy.json')[lang].copy[0];
  data.trial=require('./wheel-trial.json')[lang];
  data.revealSpin=require('./dice-play-copy.json')[lang].skip;
  data.undoRecord=require('./chance-copy.json')[lang].undo;
  const guide=require('./entry-help.json')[lang];
  data.textareaPlaceholder=guide.placeholder;
  data.faq1A=guide.answer;
  data.guideStep3Body=t.save;
  data.faq3A=t.save;
  for(const key of ['metaDescription','metaOgDescription','metaTwitterDescription','heroSubtitle'])data[key]=description;
  html=html.replace(expr,(_,start,body,end)=>start+JSON.stringify(data).replaceAll('<','\\u003c')+end)
    .replace(/(<p id="(?:guide-step3-body|faq3-a)"[^>]*>)[\s\S]*?(<\/p>)/g,(_,begin,end)=>begin+esc(t.save)+end);
  html=html.replace(/(<p id="faq1-a"[^>]*>)[\s\S]*?(<\/p>)/,(_,start,end)=>start+esc(data.faq1A)+end)
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,(all,start,json,end)=>{
      const graph=JSON.parse(json);
      if(graph['@type']!=='FAQPage')return all;
      for(const entry of graph.mainEntity){
        for(let i=1;i<=8;i++)if(entry.name===data['faq'+i+'Q']&&data['faq'+i+'A'])entry.acceptedAnswer.text=data['faq'+i+'A'];
      }
      return start+'\n'+JSON.stringify(graph,null,2).replaceAll('<','\\u003c')+'\n'+end;
    });
  const {open,invalid,short,first,second,prize,count,del}=prizeData(lang);
  const {sheet:pasteTiers,add:addPrize,total}=require('./prize-copy.json')[lang];
  const tiers={skip:require('./seating-copy.json')[lang].skip,open,invalid,short,first,second,prize,count,del,sheet:pasteTiers,add:addPrize,total};
  const [numberTitle,use]=require('./wheel-number-copy.json')[lang];
  const {first:from,last,prefix:head,skip,previous,omitted,ready,bounds,limit,prefixError,invalid:badNumber,empty}=require('./ticket-copy.json')[lang];
  const range={open:numberTitle,use,first:from,last,prefix:head,skip,previous,omitted,ready,bounds,limit,prefixError,invalid:badNumber,empty};
  const split=[...require('./wheel-split-copy.json')[lang],require('./seating-copy.json')[lang].apply,t.keepOne,t.appendList];
  const weightSheet=Object.fromEntries(['weight','item','chance','range','invalid','invalidName','sameColumn','zero'].map(k=>[k,w[k]]));
  const ui={lang,tiers,range,split,weightSheet,withWeights:t.withWeights,withoutWeights:t.withoutWeights,leaveSheet:t.leaveSheet,editWeights:t.editWeights,stay:require('./seating-copy.json')[lang].cancel,leaveWeights:t.leaveWeights,weightedName:w.nav,copyNames:t.copyNames,copied:t.copied,copyOrder:t.copyOrder,copyPrompt:t.copyPrompt,winner,columns,pending,replaceFirst:t.replaceFirst,openWithout:t.openWithout,csv:data.exportLabel,excel:r.export,error:r.error,
    weightLimit:w.invalid,nameLimit:w.invalidName,'weighted-wheel':w.range,'presentation-order':p.range};
  const jump=(route,symbol,name)=>`<a href="${base}${route}/">${icon(symbol,17)}<span>${esc(name)}</span>${icon('arrow-right',16)}</a>`;
  const nav=wrap('nav',`<nav id="rp-next-tools" aria-label="${esc(t.next)}">${jump('weighted-wheel','loader-pinwheel',w.nav)}${jump('presentation-order','timer',p.nav)}</nav>`);
  const js=wrap('js',`<script type="application/json" id="wheel-actions-copy">${JSON.stringify(ui).replaceAll('<','\\u003c')}</script>
${['pick-workbook','ticket-range','weighted-engine','draw-prizes','wheel-prizes','wheel-actions'].map(name=>`<script src="${asset('/assets/js/'+name+'.js')}"></script>`).join('\n')}`);
  const odds=wrap('weighttable',`<button type="button" id="rp-jump-weights" hidden>${esc(t.jumpWeights)}</button><div id="rp-sheet-weights" hidden><table><thead><tr><th scope="col">${esc(w.item)}</th><th scope="col" id="rp-weight-col">${esc(w.weight)}</th><th scope="col">${esc(w.chance)}</th></tr></thead><tbody id="rp-weight-rows"></tbody></table></div>`);
  const sheet=wrap('sheet',`<p role="status" id="rp-sheet-weighted-error" hidden></p><button type="button" id="rp-sheet-weighted" hidden>${icon('loader-pinwheel',17)}<span>${esc(t.withWeights)}</span>${icon('arrow-right',16)}</button>`);
  const out=html.replace('<section id="guide"',s=>nav+s)
    .replace('<div id="rp-sheet-values"></div>',s=>s+odds)
    .replace('<div class="rp-sheet-actions">',s=>sheet+s)
    .replace('<script src="/assets/js/pick-wheel.js',s=>js+s);
  for(const id of ['rp-next-tools','rp-sheet-weighted','rp-sheet-weights','wheel-actions-copy']){
    if(out.split('id="'+id+'"').length!==2)throw Error('Wheel actions '+id+' '+lang);
  }
  if(!ui.csv||!ui.nameLimit||!p.range||!ui.excel)throw Error('Wheel labels '+lang);
  return out;
}
module.exports={add};
