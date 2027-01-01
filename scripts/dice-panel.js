'use strict';

const {esc,asset}=require('./event-page');
const {goals}=require('../assets/js/dice-series');
const labels=require('./dice-labels.json');
const copy=require('./dice-series-copy.json');
const play=require('./dice-play-copy.json');
const errors=require('./team-editor-copy.json');

function add(page,lang) {
  const intent=require('./dice-search-intent.json')[lang];
  const m={...copy[lang],desc:intent.description},t=labels[lang];
  const odds=require('./outcome-copy.json')[lang];
  const json=JSON.stringify({...t,play:play[lang],series:{...m,two:require('./chance-copy.json')[lang].two,include:require('./chance-copy.json')[lang].include,fail:errors[lang].fail}}).replaceAll('<','\\u003c');
  const num=new Intl.NumberFormat(lang);
  const options=goals.map(n=>`<label><input type="radio" name="ds-goal" value="${n}" autocomplete="off"${n?'':' checked'}><span>${esc(n?m.first.replace('{n}',num.format(n)):m.free)}</span></label>`).join('');
  const panel=`<!--ds-top--><div class="ds-top" data-model-src="/dice.glb" dir="${lang==='ar'?'rtl':'ltr'}">
  <div class="ds-format"><div class="ds-label"><span id="ds-title">${esc(m.title)}</span><button id="ds-new" type="button" hidden>${esc(m.reset)}</button></div>
    <fieldset id="ds-target" aria-labelledby="ds-title" aria-describedby="ds-description">${options}</fieldset>
  </div>
  <div id="ds-board" hidden>
    <div class="ds-score"><div class="ds-team"><small id="ds-odd-label"></small><bdi id="ds-odd"></bdi></div><span id="ds-odd-score">0</span><span class="ds-dash">–</span><span id="ds-even-score">0</span><div class="ds-team"><small id="ds-even-label"></small><bdi id="ds-even"></bdi></div></div>
  </div>
</div><!--/ds-top-->`;
  const help=`<!--ds-help--><p id="ds-help">${esc(m.pair)}</p><p role="status" id="ds-notice"></p><!--/ds-help-->`;
  const presets=(n,items)=>items.map(([op,value,sign])=>
    `<button type="button" aria-controls="outcome-lab" data-dice="${n}" data-op="${op}" data-sum="${value}" aria-label="${esc(n+'d6 · '+odds.sum+' '+odds[op]+' '+num.format(value))}"><bdi dir="ltr">${sign} ${num.format(value)}</bdi></button>`).join('');
  const lesson=`<!--ds-lesson--><section class="ds-lesson" dir="${lang==='ar'?'rtl':'ltr'}" aria-labelledby="ds-guide-title"><h2 id="dice-probability">${esc(intent.heading)}</h2>
<p>${esc(intent.example)}</p>
<div id="ds-sums">
<div role="group" aria-label="2d6"><span>${esc(odds.sum)} <bdi dir="ltr">(2d6)</bdi></span>${presets(2,[['eq',7,'='],['ge',10,'≥'],['eq',12,'=']])}</div>
<p>${esc(require('./dice-third.json')[lang])}</p>
<div role="group" aria-label="3d6"><span>${esc(odds.sum)} <bdi dir="ltr">(3d6)</bdi></span>${presets(3,[['eq',10,'='],['ge',10,'≥']])}</div>
</div>
<h2 id="ds-guide-title">${esc(m.lesson)}</h2><p id="ds-description">${esc(m.example)}</p></section><!--/ds-lesson-->`;
  const controller=`<!--ds-roll--><script type="application/json" id="ds-copy">${json}</script>
  <script src="${asset('/assets/js/pick-workbook.js')}"></script>
  <script src="${asset('/assets/js/dice-series.js')}"></script>
  <script src="${asset('/assets/js/dice-roll.js')}"></script><!--/ds-roll-->`;
  const css=`<!--ds-css--><link rel="stylesheet" href="${asset('/assets/css/dice-series.css')}"><!--/ds-css-->`;
  let out=page.replace(/<!--ds-(top|help|lesson|css)-->[\s\S]*?<!--\/ds-\1-->/g,'')
    .replace(/<!--ds-roll-->[\s\S]*?<!--\/ds-roll-->/,'<!--dice-controller-->')
    .replace('<!--dice-controller-->',()=>controller)
    .replace(/<div id="dice-stage-panel"[^>]*>/,tag=>tag+panel)
    .replace(/(<textarea id="(?:odd|even)-player"[^>]*) placeholder="[^"]*"/g,'$1')
    .replace(/<textarea id="even-player"[^>]*><\/textarea>\s*<\/div>/,part=>part+help)
    .replace(/(<input id="roll-duration"[^>]* value=")[^"]+"/,(_,tag)=>tag+'1.8"')
    .replace(/(<span id="duration-value"[^>]*>)[^<]*/,(_,tag)=>tag+(lang==='ko'?'1.8초':'1.8s'))
    .replace(/(<p id="banner"[^>]*>)[\s\S]*?<\/p>/,(_,tag)=>tag+'</p>')
    .replace('<!--/outcome-->',key=>key+lesson)
    .replace(/(<p id="hero-subtitle"[^>]*>)[\s\S]*?<\/p>/,(_,start)=>start+esc(m.desc)+'</p>')
    .replace(/src="\/assets\/js\/pick-tools\.js(?:\?v=\w+)?"/,'src="'+asset('/assets/js/pick-tools.js')+'"')
    .replace('</head>',css+'</head>');
  for(const marker of ['ds-copy','ds-target','ds-help','ds-guide-title','ds-new','roll-button']){
    if(out.split('id="'+marker+'"').length!==2)throw Error('Dice '+lang+' missing or duplicate '+marker);
  }
  return out;
}
module.exports={add,copy};
