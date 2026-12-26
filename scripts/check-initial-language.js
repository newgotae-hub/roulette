'use strict';
// Scan initial body text, metadata and accessible control labels, excluding the
// language picker's own native endonyms. Detect obvious cross-script leftovers.
// This does not check the quality of translations within the same script.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const routes=Array.from((read('sitemap-main.xml')+read('sitemap-locales.xml')).matchAll(/<loc>https:\/\/randomly-pick\.com\/([^<]*)<\/loc>/g),m=>m[1]);
const native=new Set(['한국어','中文','简体中文','繁體中文','简体','繁體','日本語','العربية','हिन्दी','Русский','ไทย']);
const scripts={Arabic:/\p{Script=Arabic}+/gu,Hangul:/\p{Script=Hangul}+/gu,Cyrillic:/\p{Script=Cyrillic}+/gu,Thai:/\p{Script=Thai}+/gu,Han:/\p{Script=Han}+/gu,Kana:/[\p{Script=Hiragana}\p{Script=Katakana}]+/gu,Devanagari:/\p{Script=Devanagari}+/gu};
const allowed={ar:['Arabic'],ko:['Hangul'],ru:['Cyrillic'],th:['Thai'],ja:['Han','Kana'],'zh-cn':['Han'],'zh-tw':['Han'],hi:['Devanagari']};
const errors=[];
let labels=0;
for(const route of routes){
  const html=read(route+'index.html');
  const lang=html.match(/<html[^>]*\blang="([^"]+)"/)?.[1];
  assert.ok(lang,'Missing language for /'+route);
  const initial=html.replace(/<(script|style|svg|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/g,' ')
    .replace(/<!--[\s\S]*?-->/g,' ').replace(/<a[^>]*hreflang="[^"]*"[^>]*>[\s\S]*?<\/a>/g,' ');
  const attrs=Array.from(initial.matchAll(/\s(?:aria-label|placeholder|alt|title|content|value)="([^"]*)"/gi),m=>m[1]);
  labels+=attrs.length;
  const plain=initial.replace(/<[^>]+>/g,' ')+' '+attrs.join(' ');
  for(const [name,re] of Object.entries(scripts)){
    if(allowed[lang]?.includes(name))continue;
    const words=Array.from(new Set(plain.match(re)||[])).filter(x=>!native.has(x));
    if(words.length)errors.push([route,name,words.slice(0,6)]);
  }
}
if(errors.length){
  console.log(errors.length,errors.slice(0,5));
  throw Error('Review language mismatch');
}
console.log('Static language check',{routes:routes.length,labels});
