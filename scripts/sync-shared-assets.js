'use strict';
// Refresh references on pages maintained by more than one generator, including
// archived pages. Only the explicitly named browser assets can change here.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),check=process.argv.includes('--check');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
const names=['pick-language','pick-core','pick-paste','pick-events','pick-columns'];
const stamp=contents=>crypto.createHash('sha256').update(contents).digest('hex').slice(0,10);
const stamps=new Map(names.map(name=>[name,stamp(read('assets/js/'+name+'.js'))]));
const templates=new Set(['scripts/generate-legal-pages.js','scripts/generate-localized-guides.js']);
const files=new Set(templates);
const maps=read('sitemap-main.xml')+read('sitemap-locales.xml');
for(const [,route] of maps.matchAll(/<loc>https:\/\/randomly-pick\.com\/([a-z0-9\/-]*)<\/loc>/g))files.add(route+'index.html');
const stale=[];
let checked=0;
for(const file of files){
  const current=read(file);
  // Only the two source templates interpolate a versioned URL. Every
  // generated page must still carry its own literal, current loader URL.
  let found=templates.has(file)
    &&current.includes("const localeLoader = require('./event-page').asset('/assets/js/pick-language.js');")
    &&current.includes('<script src="${localeLoader}"></script>');
  const next=current.replace(/(\/assets\/js\/(pick-(?:language|core|paste|events|columns))\.js\?v=)[0-9a-f]+(?=")/g,(_,prefix,key)=>{
    if(key==='pick-language')found=true;
    checked++;
    return prefix+stamps.get(key);
  });
  if(!found)throw Error('Missing language loader in '+file);
  if(next!==current){
    stale.push(file);
    if(!check)fs.writeFileSync(path.join(root,file),next);
  }
}
if(check&&stale.length)throw Error('Run node scripts/sync-shared-assets.js for '+stale.length+' files, including '+stale.slice(0,3).join(', '));
console.log({checked, refreshed:stale.length});
