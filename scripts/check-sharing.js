'use strict';
// Refresh the static QR references, then rebuild the versioned language loader.
// The QR and dialog resources are first requested when a visitor opens Share.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {ALL_LOCALES:langs}=require('./legal-shared');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const stamp=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,10);
const check=process.argv.includes('--check'),loader='assets/js/pick-language.js',dialog='assets/js/pick-share.js';
function update(f,s){
  if(read(f)===s)return;
  if(check)throw Error('Rebuild '+f+' with node scripts/check-sharing.js');
  fs.writeFileSync(f,s);
}
const maps={},versions={},presetVersions={},labels={};
const {datasets}=require('./wheel-catalog');
const words=JSON.parse(read(dialog).split('/* share-copy */')[1].split('/* /share-copy */')[0]);
const urls=name=>Array.from(read(name).matchAll(/<loc>(https:\/\/randomly-pick\.com[^<]+)<\/loc>/g),m=>m[1]);
const allUrls=new Set([...urls('sitemap-main.xml'),...urls('sitemap-locales.xml')]);
const routes=urls('sitemap-main.xml').map(url=>new URL(url).pathname)
  .filter(k=>!['/terms/','/privacy/','/about/','/contact/'].includes(k)).sort();
assert.ok(routes.length>=44);
let checked=0;
for(const lang of langs){
  const file=read('assets/public-qr/presets/'+lang+'.json'),presets=JSON.parse(file);
  presetVersions[lang]=stamp(file);
  const allowed=datasets(lang).flatMap(w=>w.sets.slice(1).map((_,i)=>'/'+w.slug+'/#set-'+(i+1)));
  assert.deepEqual(Object.keys(presets).sort(),allowed.sort(),'Run python scripts/public-qr.py --presets');
  for(const key of allowed){
    const bytes=Buffer.from(presets[key],'base64'),n=bytes[0];
    assert.ok(n>=21&&n<=61&&n%4===1&&bytes.length===1+Math.ceil(n*n/8),key);
  }
  const data=read('assets/public-qr/'+lang+'.json');
  versions[lang]=stamp(data);labels[lang]=words[lang].share;
  assert.deepEqual(Object.keys(words[lang]),Object.keys(words.ko));
  assert.ok(Object.values(words[lang]).every(s=>typeof s==='string'&&s.trim()));
  const map=maps[lang]=JSON.parse(data);
  assert.deepEqual(Object.keys(map).sort(),routes,'Run python scripts/public-qr.py');
  for(const route of routes){
    const path=(lang==='ko'?'':'/'+lang)+route;
    const expected='https://randomly-pick.com'+path;
    assert.ok(allUrls.has(expected),path);
    const html=read('.'+path+'index.html');
    assert.equal(html.match(/<link rel="canonical" href="(.*?)"/)?.[1],expected);
    assert.equal(html.match(/<html[^>]* lang="(.*?)"/)?.[1],lang);
    const bytes=Buffer.from(map[route],'base64'),n=bytes[0];
    assert.ok(n>=21&&n<=61&&n%4===1&&bytes.length===1+Math.ceil(n*n/8));
    assert.ok(!html.includes('src="/assets/js/pick-share.js')&&!html.includes('/assets/public-qr/'));
    if(check)assert.ok(html.includes('/assets/js/pick-language.js?v='+stamp(read(loader))),path+' language loader');
    checked++;
  }
}
const render=read(dialog)
  .replace(/\/\* preset-versions \*\/.*?\/\* \/preset-versions \*\//,()=>'/* preset-versions */'+JSON.stringify(presetVersions)+'/* /preset-versions */')
  .replace(/\/\* qr-versions \*\/.*?\/\* \/qr-versions \*\//,()=>'/* qr-versions */'+JSON.stringify(versions)+'/* /qr-versions */');
update(dialog,render);
assert.ok(render.includes('/* preset-versions */'+JSON.stringify(presetVersions)+'/* /preset-versions */'));
const entry=read(loader).replace(/\/\* public-labels \*\/.*?\/\* \/public-labels \*\//,()=>'/* public-labels */'+JSON.stringify(labels)+'/* /public-labels */')
  .replace(/(\/assets\/(?:js|css)\/pick-share\.(?:js|css))\?v=[a-z0-9]+/g,(_,file)=>file+'?v='+stamp(read('.'+file)));
assert.ok(entry.includes('pick-share.js?v='+stamp(render)));
assert.ok(entry.includes('pick-share.css?v='+stamp(read('assets/css/pick-share.css'))));
update(loader,entry);
console.log('Public links: '+checked+' canonical destinations, '+langs.length+' QR sets and lazy dialog references.');
