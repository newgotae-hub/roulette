'use strict';
// Check the published, script-free HTML rather than only the source lists.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {ALL_LOCALES}=require('./legal-shared'),{prefix,asset,esc}=require('./event-page');
const packs=require('./word-rounds.json');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const extract=(html,id)=>JSON.parse(html.split('id="'+id+'">')[1].split('</script>')[0]);

function checkPage(lang,html,origins){
  const t=packs[lang],route=prefix(lang)+'challenge-wheel/';
  const canonical='https://randomly-pick.com'+route;
  const copy=extract(html,'rp-copy');
  A.ok(html.includes('rel="canonical" href="'+canonical+'"'),lang);
  A.equal(html.split('content="'+esc(t.description)+'"').length,4,lang+' search and social descriptions');
  for(const k of ['metaDescription','metaOgDescription','metaTwitterDescription'])A.equal(copy[k],t.description);
  const schema=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m=>JSON.parse(m[1])).find(d=>d['@type']==='SoftwareApplication');
  A.equal(schema.description,t.description,lang+' schema');
  for(const [id,key] of [['letters','letters'],['charades','prompts']]){
    A.equal(html.split('id="'+id+'"').length,2,lang+' heading');
    A.ok(html.includes('id="'+id+'">'+esc(t[key])+'</h2>'),lang);
    A.ok(html.includes('value="'+canonical+'#'+id+'"'),lang+' share destination');
    for(const page of origins)A.equal(page.split('href="'+route+'#'+id+'">'+esc(t[key])+'</a>').length,2,lang+' localized link');
  }
  A.equal(html.split('data-copy-round ').length,4);
  const words=require('./word-picker.json')[lang];
  A.ok(html.includes('value="'+canonical+'#random-words"'),lang+' word draw share');
  for(const page of origins)A.equal(page.split('href="'+route+'#random-words">'+esc(words.title)+'</a>').length,2,lang+' word generator link');
  A.equal(html.split('data-round ').length,7);
  const chunk=html.split('id="wc-rounds"')[1].split('<details class="wc-reference"')[0];
  const groups=Array.from(chunk.matchAll(/<div class="wc-set">(.*?)<\/div>/g),m=>m[1]);
  A.equal(groups.length,6);
  const topics=new Set();
  for(const [i,[name,text]] of [...t.starts,...t.topics].entries()){
    const words=text.split('|');
    A.equal(new Set(words).size,words.length,lang+' duplicate entry');
    A.ok(words.every(s=>s===s.trim()&&s&&!/[\t\r\n]/.test(s)));
    A.ok(words.length>=4&&words.length<=60);
    A.ok(chunk.includes('<summary>'+esc(name)+' <bdi>('+words.length+')</bdi></summary>'),lang);
    A.equal(groups[i],words.map(s=>'<bdi>'+esc(s)+'</bdi>').join(' · '),lang+' visible choices');
    if(i>=3){A.equal(words.length,12);words.forEach(s=>topics.add(s))}
  }
  A.equal(topics.size,36,lang+' distinct prompts');
  for(const file of ['js/wheel-challenge.js','css/wheel-challenge.css'])A.ok(html.includes(asset('/assets/'+file)));
}

A.deepEqual(Object.keys(packs).sort(),[...ALL_LOCALES].sort());
for(const lang of ALL_LOCALES){
  const from=dir=>read(prefix(lang).slice(1)+dir+'index.html');
  const html=from('challenge-wheel/'),origins=[from(''),from('student-picker/')];
  checkPage(lang,html,origins);
  if(lang==='ko'){
    A.throws(()=>checkPage(lang,html.replace('<bdi>ㄱ</bdi> · <bdi>ㄴ</bdi>','<bdi>ㄱ</bdi> · <bdi>ㄱ</bdi>'),origins),/visible choices/);
    A.throws(()=>checkPage(lang,html,[origins[0].replace('/challenge-wheel/#letters','/en/challenge-wheel/#letters'),origins[1]]),/localized link/);
  }
}
console.log('Word rounds:',ALL_LOCALES.length,'languages, 6 lists and 36 prompts each. Duplicate and misdirected link fixtures rejected.');
