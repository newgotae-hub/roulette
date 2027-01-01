'use strict';
// Check the content a crawler can read, independently of the page generators.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {ALL_LOCALES}=require('./legal-shared');
const {enrich}=require('./local-search');
const origin='https://randomly-pick.com';
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8').replace(/\r\n/g,'\n');
const urls=new Set([...(read('sitemap-main.xml')+read('sitemap-locales.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const {routes,overrides}=require('./sitemap-dates.json');
const dates=new Map([...(read('sitemap-main.xml')+read('sitemap-locales.xml')).matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m=>[m[1],m[2]]));
const labels=new Map(),trails=[];
const stats={sites:0,homes:0,pages:0,apps:0,articles:0,faqs:0,steps:0};
for(const url of urls){
  const route=new URL(url).pathname;
  const html=read(route+'index.html'),head=html.split('</head>')[0];
  const lang=head.match(/<html lang="([^"]+)"/)[1];
  const base=origin+(lang==='ko'?'/':'/'+lang+'/');
  A.equal(dates.get(url),overrides[route]||routes['/'+url.slice(base.length)],url);
  A.ok(ALL_LOCALES.includes(lang)&&url.startsWith(base),url);
  A.equal(head.match(/rel="canonical" href="([^"]+)"/)[1],url,url);
  A.equal(head.match(/property="og:url" content="([^"]+)"/)[1],url,url);
  A.equal((head.match(/property="og:site_name" content="Randomly Pick"/g)||[]).length,1,url);
  const desc=head.match(/name="description" content="([^"]+)"/)[1];
  for(const m of head.matchAll(/(?:name|property)="(?:og|twitter):description" content="([^"]*)"/g))A.equal(m[1],desc,url);
  const label=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1].trim();
  labels.set(url,label);
  const records=[...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  const types=new Set(records.map(r=>r['@type']));
  A.equal(types.size,records.length,url);
  A.equal(types.has('BreadcrumbList'),base!==url,url);
  A.equal(types.has('WebSite'),url===origin+'/',url);
  A.ok(!types.has('ItemList'),url);
  if(base===url){
    stats.homes++;
    A.ok((desc.includes('Excel')||desc.includes('엑셀'))&&desc.includes('CSV'),url);
    const copy=JSON.parse(html.match(/id="rp-copy">(.+?)<\/script>/)[1]);
    const home=require('./home-search-intent.json')[lang];
    const pageTitle=home.title+' | Randomly Pick';
    A.equal(desc,esc(home.description),url);
    A.equal(head.match(/<title[^>]*>([^<]+)<\/title>/)[1],esc(pageTitle),url);
    A.equal(label,esc(copy.heroTitle),url);
    A.ok(copy.multiLead.includes(copy.series.title),url);
    for(const key of ['title','metaOgTitle','metaTwitterTitle'])A.equal(copy[key],pageTitle,url);
    for(const key of ['metaDescription','metaOgDescription','metaTwitterDescription'])A.equal(esc(copy[key]),desc,url);
    A.ok(copy.faq3A.includes('007')&&copy.faq3A.includes('CSV'),url);
    A.ok(html.includes('id="faq3-a"')&&html.includes(esc(copy.faq3A)),url);
  }
  let documents=0;
  for(const record of records){
    const type=record['@type'];
    A.equal(record['@context'],'https://schema.org',url);
    if(type==='WebSite'){
      stats.sites++;
      A.equal(record.name,'Randomly Pick');
      A.deepEqual(record.inLanguage,ALL_LOCALES);
      A.equal(record.url,origin+'/');
    }else if(type==='BreadcrumbList'){
      const items=record.itemListElement;
      trails.push(items);
      A.ok(items.length>=2,url);
      A.equal(new Set(items.map(i=>i.item)).size,items.length,url);
      A.equal(items[0].item,base,url);
      A.equal(items[0].name,'Randomly Pick',url);
      A.equal(items.at(-1).item,url,url);
      items.forEach((item,i)=>{
        A.equal(item.position,i+1,url);
        A.equal(item['@type'],'ListItem',url);
        A.ok(item.item.startsWith(base)&&urls.has(item.item),url);
      });
      stats.steps+=items.length;
    }else if(type==='FAQPage'){
      A.ok(record.mainEntity.length,url);
      for(const q of record.mainEntity){
        const shown=s=>html.split('</head>')[1].includes('>'+esc(s)+'</');
        A.ok(shown(q.name)&&shown(q.acceptedAnswer.text),url+' '+q.name);
      }
      stats.faqs++;
    }else{
      A.ok(['Article','SoftwareApplication','WebPage','AboutPage','ContactPage','CollectionPage'].includes(type),type);
      documents++;
      A.equal(record.inLanguage,lang,url);
      A.equal(record.url||record.mainEntityOfPage,url,url);
      A.equal(esc(record.name||record.headline),label,url);
      A.equal(esc(record.description),desc,url);
      if(type==='SoftwareApplication'){
        A.equal(Number(record.offers.price),0,url);
        stats.apps++;
      }else if(type==='Article')stats.articles++;
      else stats.pages++;
    }
  }
  A.equal(documents,1,url);
  A.ok(html===enrich(html),'Stale search data on '+url);
  A.ok(!/ui\.meta(?:Og|Twitter)?Description\.setAttribute/.test(html),url);
}
for(const items of trails)for(const entry of items.slice(1))A.equal(esc(entry.name),labels.get(entry.item),entry.item);
A.equal(stats.sites,1);
A.equal(stats.homes,ALL_LOCALES.length);
A.equal(trails.length,urls.size-stats.homes);
A.equal(stats.faqs,4);
A.ok(!read('assets/js/team-generator-i18n.js').includes('el.setAttribute(\'content\', data[key])'));
console.log('Public search signals',{urls:urls.size,breadcrumbs:trails.length,...stats});
