'use strict';
// Rebuild the search trail from public URLs and visible headings. Never use
// client state, tracking query strings, translated slugs or placeholder ratings.
const fs=require('node:fs');
const path=require('node:path');
const {ALL_LOCALES}=require('./legal-shared');
const draws=new Set(Object.values(require('./draw-routes.json')));
const origin='https://randomly-pick.com';
const brand='Randomly Pick';
const mime='<script type="application/ld+json">';
const schema='https://schema.org';
const headingCache=new Map();
const entities={'&amp;':'&','&quot;':'"','&#39;':"'",'&apos;':"'",'&lt;':'<','&gt;':'>','&nbsp;':' '};
const text=value=>value.replace(/<[^>]*>/g,'').replace(/&(?:amp|quot|#39|apos|lt|gt|nbsp);/g,s=>entities[s]).replace(/\s+/g,' ').trim();
const heading=html=>text(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1]);
const serialize=(obj,pretty=false)=>JSON.stringify(obj,null,pretty?2:0).replaceAll('<','\\u003c');
const generated=/<\!--rp-search-->[\s\S]*?<\!--\/rp-search-->/g;
function groupTitle(route){
  if(!headingCache.has(route)){
    const file=path.join(__dirname,'..',route,'index.html');
    headingCache.set(route,heading(fs.readFileSync(file,'utf8')));
  }
  return headingCache.get(route);
}
function breadcrumb(base,suffix,label){
  const key=suffix.split('/')[0];
  const entries=[[base,brand]];
  if(suffix.startsWith('guides/') && suffix!=='guides/' || suffix.startsWith('games/') && suffix!=='games/' || draws.has(key)){
    const group=base+(draws.has(key)?'party':key)+'/';
    entries.push([group,groupTitle(group)]);
  }
  entries.push([base+suffix,label]);
  return {'@context':schema,'@type':'BreadcrumbList',itemListElement:entries.map(([route,name],i)=>({
    '@type':'ListItem',position:i+1,name,item:origin+route
  }))};
}
function questions(html){
  const mainEntity=[];
  const answers=new Map([...html.matchAll(/<p\b[^>]*\bid="faq(\d+)-a"[^>]*>([\s\S]*?)<\/p>/g)].map(m=>[m[1],text(m[2])]));
  for(const [,id,name] of html.matchAll(/<summary\b[^>]*\bid="faq(\d+)-q"[^>]*>([\s\S]*?)<\/summary>/g)){
    if(!text(name)||!answers.get(id))throw Error('Unmatched visible FAQ '+id);
    mainEntity.push({'@type':'Question',name:text(name),acceptedAnswer:{'@type':'Answer',text:answers.get(id)}});
  }
  if(!mainEntity.length||mainEntity.length!==answers.size)throw Error('No complete FAQ section');
  return mainEntity;
}
function enrich(html){
  const cut=html.indexOf('</head>');
  if(cut===-1)throw Error('Expected a document head');
  const body=html.slice(cut);
  let head=html.slice(0,cut).replace(generated,'');
  const lang=head.match(/<html\b[^>]*\blang="([^"]+)"/)?.[1];
  const url=head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const base=lang==='ko'?'/':'/'+lang+'/';
  if(!ALL_LOCALES.includes(lang)||!url?.startsWith(origin+base)||!url.endsWith('/'))throw Error('Unknown page '+url);
  const suffix=url.slice((origin+base).length);
  const name=heading(body);
  const encoded=head.match(/<meta\b[^>]*\bname="description" content="([^"]+)"/)[1];
  const description=text(encoded);
  head=head.replace(/(<meta\b[^>]*(?:name|property)="(?:og|twitter):description" content=")[^"]*"/g,(_,start)=>start+encoded+'"');
  const records=[];
  if(url===origin+'/')records.push({'@context':schema,'@type':'WebSite',name:brand,url,inLanguage:ALL_LOCALES});
  if(suffix)records.push(breadcrumb(base,suffix,name));
  let hasDocument=false;
  head=head.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(raw,json)=>{
    const record=JSON.parse(json),type=record['@type'];
    // Legacy templates declared the service menu and per-tool WebSite in English.
    if(type==='WebSite'||type==='BreadcrumbList'||type==='ItemList'&&record.name==='Randomly Pick Services')return '';
    if(type==='Article')hasDocument=true;
    if(type==='SoftwareApplication'){
      hasDocument=true;
      Object.assign(record,{name,url,description,inLanguage:lang});
    }else if(type==='FAQPage'){
      record.mainEntity=questions(body);
    }else return raw;
    const pretty=json.includes('\n');
    const line=pretty?'\n':'';
    return mime+line+serialize(record,pretty)+line+'</script>';
  });
  head=head.replace(/^[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n');
  if(!hasDocument){
    const type=({'contact/':'ContactPage','about/':'AboutPage','games/':'CollectionPage','guides/':'CollectionPage'})[suffix]||'WebPage';
    records.push({'@context':schema,'@type':type,name,url,inLanguage:lang,description});
  }
  const tags=records.map(obj=>mime+serialize(obj)+'</script>');
  if(!head.includes('property="og:site_name"'))tags.unshift('<meta property="og:site_name" content="'+brand+'">');
  if(!tags.length)return head+body;
  // Insert at a stable point even when another generator appends tags to the head.
  const block='<!--rp-search-->'+tags.join('\n')+'<!--/rp-search-->';
  return head.replace(/<link rel="canonical"[^>]*>/,line=>line+block)+body;
}
module.exports={enrich};
