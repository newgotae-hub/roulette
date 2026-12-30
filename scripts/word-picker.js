'use strict';

const {asset,esc}=require('./event-page');
const rounds=require('./word-rounds.json');
const labels=require('./word-picker.json');
const {heading}=require('./word-rounds');

// Keep the original classroom sets intact. Each topic has space for two
// disjoint draws of ten words, even if none of the first ten are pinned.
function groups(lang){
  const t=labels[lang];
  const topics=[...rounds[lang].topics,[t.food,''],[t.places,'']];
  const all=new Set();
  return topics.map(([title,words],i)=>{
    const pool=[words,t.extra[i]].filter(Boolean).join('|').split('|');
    if(pool.length!==20)throw Error('Expected 20 words in '+lang+' '+title);
    for(const word of pool){
      const key=word.toLocaleLowerCase(lang).normalize('NFC');
      // One literal cell per line, safe to paste directly into a spreadsheet.
      if(!word||word!==word.trim()||/^[=+@-]|[\t\n\r]/u.test(word)||all.has(key))
        throw Error('Invalid classroom word in '+lang+' '+title+' '+word);
      all.add(key);
    }
    return {title,pool};
  });
}

function enhance(html,lang){
  const t=labels[lang],data=groups(lang);
  const slot='<section class="wc-round" aria-labelledby="charades">';
  const intro='<h2 tabindex="-1" id="letters">'+esc(rounds[lang].letters)+'</h2>';
  if(!html.includes(slot)||!html.includes(intro)||html.includes('id="random-words"'))
    throw Error('Expected one challenge wheel with word rounds for '+lang);
  const choices=[t.mix,...data.map(g=>g.title)].map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>');
  const numbers=new Intl.NumberFormat(lang);
  const counts=[1,3,5,10].map(n=>'<option value="'+n+'"'+(n===3?' selected':'')+'>'+numbers.format(n)+'</option>');
  const json=JSON.stringify(data.map(g=>g.pool)).replaceAll('<','\\u003c');
  const picker=`<section class="wc-round" id="random-words" aria-labelledby="wp-title" tabindex="-1">
  ${heading('wp-title',t.title,lang,'random-words')}
  <p>${esc(t.example)}</p>
  <div id="wp-panel" hidden>
    <div class="wp-controls">
      <label>${esc(t.topic)}<select id="wp-topic">${choices.join('')}</select></label>
      <label>${esc(t.count)}<select id="wp-count">${counts.join('')}</select></label>
      <button id="wp-draw" type="button" aria-controls="wp-list" data-again="${esc(t.again)}">${esc(t.draw)}</button>
    </div>
    <div id="wp-results" hidden>
      <p id="wp-keep">${esc(t.keep)}</p>
      <div id="wp-list" role="group" aria-labelledby="wp-keep"></div>
      <div class="wp-actions">
        <button type="button" id="wp-unlock" hidden>${esc(t.unlock)}</button>
        <button type="button" id="wp-copy" data-copied="${esc(t.copied)}">${esc(t.copy)}</button>
        <button type="button" id="wp-send" aria-controls="participant-list" hidden>${esc(t.send)}</button>
      </div>
      <textarea id="wp-manual" hidden rows="4" readonly dir="auto" aria-label="${esc(t.manual)}"></textarea>
    </div>
    <div role="status" id="wp-status" aria-atomic="true"></div>
    <div role="status" id="wp-read" class="wp-sr" aria-atomic="true"></div>
  </div>
  <script type="application/json" id="wp-pool">${json}</script>
</section>`;
  return html
    .replace(intro,()=>intro+'<a class="wp-jump" href="#random-words">'+esc(t.title)+' <span aria-hidden="true">↓</span></a>')
    .replace(slot,()=>picker+slot)
    .replace('</head>','<link rel="stylesheet" href="'+asset('/assets/css/word-picker.css')+'"></head>')
    .replace('</body>','<script defer src="'+asset('/assets/js/word-picker.js')+'"></script></body>');
}

module.exports={enhance,groups};
