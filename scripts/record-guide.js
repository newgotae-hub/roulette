'use strict';
const {esc,asset,prefix}=require('./event-page');
const record=require('./record-copy.json'),seating=require('./seating-copy.json'),examples=require('./guide-examples.json');
const fs=require('node:fs'),path=require('node:path');
// Home HTML supplies the editable wheel labels. Specialty wheels use two
// alternate entry labels from the same catalog as their page generator.
let wheelHeaders;
function wheelFormats(){
  if(wheelHeaders)return wheelHeaders;
  wheelHeaders=Object.keys(record).map(lang=>{
    const home=fs.readFileSync(path.join(__dirname,'..',prefix(lang),'index.html'),'utf8');
    const ui=JSON.parse(home.match(/<script[^>]*id="rp-copy"[^>]*>([\s\S]*?)<\/script>/)[1]);
    const catalog=require('./wheel-catalog.json')[lang];
    return [lang==='ko'?'순번':'#',[ui.rosterTitle,catalog.terms[0],catalog.attendance[8]],ui.dial.time,record[lang].prize];
  });
  return wheelHeaders;
}
function format(lang){
  const [title,draw,code,time]=examples[lang].record,t=record[lang];
  return {headers:[draw,code,time,t.prize,t.claim],states:[t.pending,t.paid,t.miss]};
}
function guide(lang){
  const t=record[lang],s=seating[lang],r=examples[lang].record;
  const data={...t,sheetRow:require('./weighted-copy.json')[lang].sheetRow,line:require("./raffle-copy.json")[lang].lines[0],print:s.print,...format(lang),wheelHeaders:wheelFormats(),books:Object.keys(record).filter(k=>k!==lang).map(format)};
  const options=data.states.map((text,i)=>`<option value="${i}">${esc(text)}</option>`).join('');
  const meter=data.states.map((text,i)=>`<span>${esc(text)} <b id="rec-n${i}">0</b></span>`).join('');
  const button=(id,text,primary=false)=>`<button type="button" id="rec-${id}"${primary?' class="gp-primary"':''}>${esc(text)}</button>`;
  const scripts=['pick-paste','pick-workbook','record-sheet','pick-records'];
  return `<p class="gp-lead">${esc(t.intro)}</p>
<section class="gp-box" id="records" aria-labelledby="rec-title" data-clarity-mask="true">
<div class="gp-bar"><h2 id="rec-title">${esc(t.send)}</h2><div class="gp-actions">${button('print',s.print)}${button('export',t.export,true)}</div></div>
<div class="gp-summary" aria-live="polite">${meter}</div>
<details id="rec-edit" open>
<summary>${esc(t.add)}</summary>
<p id="rec-info">${esc(t.format)}</p>
<textarea rows="3" id="rec-data" dir="auto" aria-label="${esc(t.add)}" aria-describedby="rec-info rec-warning" spellcheck="false" autocomplete="off" placeholder="A007&#10;A012&#10;A004"></textarea>
<div class="gp-actions"><label><input id="rec-skip" type="checkbox">${esc(s.skip)}</label>${button('paste',s.paste)}${button('example',t.sample)}${button('add',s.apply,true)}</div>
</details>
<p id="rec-warning" role="alert" hidden></p>
<div id="rec-panel" hidden>
<div class="rec-filter">
<input type="search" id="rec-search" placeholder="${esc(t.search)}" aria-label="${esc(t.search)}" autocomplete="off" spellcheck="false">
<select id="rec-state" aria-label="${esc(t.claim)}"><option value="-1">${esc(t.all)}</option>${options}</select>
</div>
<div class="gp-actions rec-options"><label><input id="rec-exact" type="checkbox">${esc(require("./exact-match.json")[lang])}</label><label id="rec-dups" hidden><input id="rec-only" type="checkbox"><span id="rec-repeat"></span></label><button type="button" id="rec-filtered" hidden></button></div>
<div class="rec-head" aria-hidden="true"><span>${esc(r[1])} · ${esc(r[3])}</span><span>${esc(r[2])}</span><span>${esc(t.prize)}</span><span>${esc(t.claim)}</span></div>
<ol id="rec-rows"></ol>
<p id="rec-none" hidden>${esc(t.empty)}</p>
<div id="rec-pager" class="gp-actions">${button('prev',t.prev)}<output id="rec-page"></output>${button('next',t.next)}</div>
</div>
<div class="gp-actions" id="rec-footer">${button('clear',s.clear)}${button('undo',s.undo)}</div>
<p class="gp-tip">${esc(t.tip)}</p>
</section>
<script type="application/json" id="rec-copy">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
${scripts.map(name=>'<script defer src="'+asset('/assets/js/'+name+'.js')+'"></script>').join('\n')}`;
}
// Only replace the explanatory prose. Keep the tool, CSV example and related links.
const walkthrough=require('./record-walkthrough.json');
function prepare(html,lang){
  const marker=html.includes('<!--/practice-panel-->')?'<!--/practice-panel-->':'</h1>';
  const start=html.indexOf(marker)+marker.length;
  const end=html.indexOf(html.includes('<!-- example -->')?'<!-- example -->':'<section class="guide-lab" data-lab="winner-records">',start);
  const old=html.slice(start,end);
  if(start<marker.length||end<=start||!old.includes('<h2>')||/<(?!\/?(?:p|h2|li|ul|strong|bdi)>)/.test(old))
    throw Error('Review winner guide boundaries: '+lang);
  const t=record[lang];
  const body=walkthrough[lang].map((line,i)=>{
    const tag=i<6&&i%2===0?'h2':'p';
    const copy=esc(line).replace(/A00[47]|A012|\b[AB]\b/g,code=>'<bdi>'+code+'</bdi>')
      .replace(/\{(\w+)\}/g,(_,key)=>{
        if(!Object.hasOwn(t,key))throw Error('Unknown record label '+key);
        return '<strong>'+esc(t[key])+'</strong>';
      });
    return '<'+tag+'>'+copy+'</'+tag+'>';
  });
  return html.slice(0,start)+'\n      '+body.join('\n      ')+'\n      '+html.slice(end);
}
module.exports={guide,prepare,copy:record,style:"record-print"};
