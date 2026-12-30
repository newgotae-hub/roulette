'use strict';
// Run on a preview or use --built to require the generated site files.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {prefix,asset,esc}=require('./event-page');
const {ALL_LOCALES}=require('./legal-shared');
const {draw}=require('../assets/js/word-picker');
const {groups,enhance}=require('./word-picker');
const labels=require('./word-picker.json');
const rounds=require('./word-rounds.json');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const host={};
vm.runInNewContext(read('assets/js/random.js'),{window:host});
const {shuffle}=host.RLTRandom;
A.deepEqual(Object.keys(labels).sort(),[...ALL_LOCALES].sort());
A.doesNotMatch(read('assets/js/word-picker.js'),/\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|postMessage|gtag|dataLayer|location|innerHTML)\b/);
let scenarios=0;
for(const lang of ALL_LOCALES){
  const t=labels[lang],sets=groups(lang);
  const source=read(prefix(lang).slice(1)+'challenge-wheel/index.html');
  const html=process.argv.includes('--built')||source.includes('id="random-words"')?source:enhance(source,lang);
  A.equal(html.split('id="random-words"').length,2,lang);
  A.equal(html.split('href="#random-words"').length,2,lang);
  A.ok(html.includes('id="wp-title">'+esc(t.title)+'</h2>'));
  A.ok(html.includes('<p>'+esc(t.example)+'</p>'),lang+' activity');
  A.deepEqual(Object.keys(t),Object.keys(labels.ko));
  A.ok(Object.values(t).every(s=>s&&s.length>0));
  A.match(html,/id="letters"[\s\S]+id="random-words"[\s\S]+id="charades"/);
  for(const file of ['js/word-picker.js','css/word-picker.css','js/wheel-challenge.js'])A.ok(html.includes(asset('/assets/'+file)),lang+' '+file);
  const bank=JSON.parse(html.split('id="wp-pool">')[1].split('</script>')[0]);
  A.deepEqual(bank,sets.map(s=>s.pool));
  A.equal(bank.length,5);
  A.equal(new Set(bank.flat()).size,100);
  for(const [i,[name,row]] of rounds[lang].topics.entries()){
    A.equal(sets[i].title,name);
    A.deepEqual(bank[i].slice(0,12),row.split('|'));
  }
  for(const pool of [bank.flat(),...bank]){
    for(const size of [1,3,5,10]){
      const before=draw(pool,size,[],[],shuffle);
      A.equal(new Set(before).size,size);
      A.ok(before.every(w=>pool.includes(w)));
      for(const pins of [[],before.map(()=>true),before.map((_,i)=>i%2===0)]){
        const after=draw(pool,size,before,pins,shuffle);
        A.equal(new Set(after).size,size);
        after.forEach((w,i)=>{
          A.ok(pool.includes(w));
          if(pins[i])A.equal(w,before[i]);else A.ok(!before.includes(w));
        });
        scenarios++;
      }
    }
  }
}
console.log('Classroom words verified',{languages:ALL_LOCALES.length,wordsPerLanguage:100,scenarios});
