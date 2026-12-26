'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {result,specs}=require('../assets/js/party-example');
const manuals=require('./draw-manuals.json'),routes=require('./draw-routes.json');
const locales=require('./legal-shared').ALL_LOCALES;
let trials=0;
for(let n=2;n<=60;n++){
  for(let se=1;se<=60;se++){
    assert.equal(result('bus',[n,se],'en'),se<=n?String(n-se):null);
    const delta=n-se;
    assert.equal(result('bridge',[n,se],'en'),delta>0?'+'+delta:String(delta));
    trials+=2;
  }
  for(let k=2;k<=5;k++){
    const value=result('market',[n,k],'en');
    if(k>n)assert.equal(value,null);
    else{
      const groups=value.split(' · ').map(Number);
      assert.equal(groups.length,k);
      assert.equal(groups.reduce((a,b)=>a+b),n);
      assert.equal(groups[0],Math.ceil(n/k));
      assert.equal(groups.at(-1),Math.floor(n/k));
      for(let i=1;i<groups.length;i++)assert(groups[i-1]>=groups[i]);
    }
    trials++;
  }
}
for(const [mode,args] of [['market',[4,6]],['market',[2,0]],['bus',[2,'']],['race',['',3]],['race',['1.33333',1]],['bridge',[-1,1]],['orbit',[2]]]){
  assert.equal(result(mode,args,'en'),null);
}
for(const lang of locales){
  const format=new Intl.NumberFormat(lang,{style:'unit',unit:'second',unitDisplay:'short',minimumFractionDigits:4,maximumFractionDigits:4});
  for(const [a,b,sec] of [['12.1482','12,1571',.0089],['12,1571','12.1570',.0001],['٤٫٥','٠٫٥',4],[0,0,0],[45,0,45]]){
    assert.equal(result('race',[a,b],lang),format.format(sec));trials++;
  }
  assert.equal(result('marble',['14','10'],lang),null);
  assert.equal(result('marble',['8.7425','14.1309'],lang),result('race',['0','5.3884'],lang));
  trials+=2;
  assert.equal(result('orbit',[0],lang),'A → B → C');
  assert.equal(result('orbit',[1],lang),'C → B → A');
  trials+=2;
}
console.log('Checked',trials,'calculations across',locales.length,'locales');
if(!process.argv.includes('--math-only')){
  let checked=0;
  for(const lang of locales){
    const headings=new Set();
    const words=manuals[lang];
    assert.equal(words.labels.length,15);
    for(const [mode,slug] of Object.entries(routes)){
      const html=fs.readFileSync(path.resolve(__dirname,'..',lang==='ko'?'':lang,slug,'index.html'),'utf8');
      const section=html.match(/<section class="party-notes party-manual"[\s\S]*?<\/section>/)?.[0]||'';
      assert.equal((section.match(/<article>/g)||[]).length,3);
      assert(section.includes('data-exercise="'+mode+'"'));
      assert(!html.includes('class="party-classroom"'));
      assert(html.includes('/assets/js/party-example.js?v='));
      for(const [i,p] of words[mode].entries()){
        assert(section.includes(p.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')),lang+' '+mode+' paragraph '+i);
        assert(!headings.has(p),lang+' duplicate passage '+mode+' '+i);
        headings.add(p);
      }
      if(mode==='orbit'){
        const t=require('../assets/js/party-i18n')(lang);
        for(const term of lang==='ko'?['먼저 탈출','최후 생존']:[t('First out'),t('Last survivor')]){
          assert(section.includes('>'+term+'</option>'),lang+' '+term);
        }
      }
      const sample=specs[mode].fields.map(input=>input[1]);
      assert(section.includes('>'+result(mode,sample,lang)+'</output>'));
      checked++;
    }
  }
  console.log('Verified',checked,'unique game instructions and initial values.');
}
