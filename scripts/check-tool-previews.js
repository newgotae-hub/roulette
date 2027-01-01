'use strict';
// Social previews are static. A crawler sees the public tool, not a user's
// private options. Verify the published tags and their real image dimensions.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {routes,guideRoutes,languages,info,attach}=require('./tool-preview');
const guideImages=new Map();
const unique=new Set();
function verify(page,lang,route){
  const {file,alt}=info(page,lang,route);
  const url='https://randomly-pick.com/'+file;
  const head=page.split('</head>')[0];
  const meta=field=>Array.from(head.matchAll(/<meta\b[^>]*>/gi),m=>m[0])
    .filter(s=>s.includes('="'+field+'"')).map(s=>s.match(/content="([^"]+)"/)?.[1]);
  for(const [key,value] of Object.entries({
    'og:image':url,'twitter:image':url,'og:image:alt':alt,'twitter:image:alt':alt,
    'og:image:width':'1200','og:image:height':'630','og:image:type':'image/png','twitter:card':'summary_large_image'
  }))assert.deepEqual(meta(key),[value],file+' '+key);
  const locale=meta('og:locale');
  assert.equal(locale.length,1,file);
  assert.equal(locale[0].split('_')[0],lang.split('-')[0],file);
  assert(!meta('og:locale:alternate').includes(locale[0]),file);
  assert(!head.replace(/<script\b[\s\S]*?<\/script>/g,'').includes('#rp1-'));
  assert(attach(page,lang,route)===page,'Rebuild preview: '+file);
  const png=fs.readFileSync(file);
  assert(png.length>1000&&png.length<150000,file);
  assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),1200);
  assert.equal(png.readUInt32BE(20),630);
  assert(png.toString('ascii',png.length-8,png.length-4)==='IEND');
  // Different localized guide headings must not ship with the same rendered image.
  if(guideRoutes.includes(route)){
    const digest=require('node:crypto').createHash('sha256').update(png).digest('hex');
    assert(!guideImages.has(digest),file+' duplicates '+guideImages.get(digest));
    guideImages.set(digest,file);
  }
  return url;
}
for(const lang of languages)for(const route of routes){
  const file=[lang==='ko'?'':lang,route,'index.html'].filter(Boolean).join('/');
  const page=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
  const url=verify(page,lang,route);
  assert(!unique.has(url),file);
  unique.add(url);
  if(lang==='ko'&&!route){
    assert.throws(()=>verify(page.replace(url,url+'#rp1-bad'),lang,route),/og:image/);
    assert.throws(()=>verify(page.replace('</head>','<meta property="og:image" content="other"></head>'),lang,route),/og:image/);
  }
}
console.log(unique.size+' localized social previews, duplicate and URL fixtures passed');
