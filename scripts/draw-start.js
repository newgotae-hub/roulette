'use strict';
const {asset,esc,prefix}=require('./event-page');
const text=require('./draw-start.json');

function strip(page){
  return page.replace(/<!--start-(\w+)-->[\s\S]*?<!--\/start-\1-->/g,'');
}
const wrap=(id,html)=>'<!--start-'+id+'-->'+html+'<!--/start-'+id+'-->';
function add(page,lang,i,meta){
  const t=text[lang],base=prefix(lang);
  const link=(route,label,tab=false)=>'<a href="'+base+route+'"'+(tab?' target="_blank" rel="noopener"':'')+'>'+esc(label)+'</a>';
  const titles=require('./search-copy.json')[lang].titles;
  if(i===3){
    page=meta(page,t.team+' | Randomly Pick',titles[3],t.description);
    const cap=wrap('capacity',`<details id="team-cap" data-min="${esc(t.minimum)}">
<summary>${esc(t.limit)}</summary>
<div><input type="number" min="1" step="1" inputmode="numeric" value="4" aria-label="${esc(t.limit)}" aria-describedby="cap-plan" id="cap-size"><button type="button" id="cap-apply">${esc(t.apply)}</button></div>
<output for="cap-size" id="cap-plan" aria-live="polite"></output></details>`);
    const marker=/<button [^>]*data-team-count="6"[^>]*>6<\/button><\/div><\/div>/;
    if(!marker.test(page))throw Error('Missing team selector '+lang);
    page=page.replace(marker,m=>m+cap);
  }else{
    let content;
    if(i===0){
      // Keep the specialist wheel templates independent of the home page.
      const intent=require('./home-search-intent.json')[lang];
      const example=require('./large-wheel-copy.json')[lang];
      const food=require('./guide-quick-wheels.json')[lang];
      const title=intent.title+' | Randomly Pick',desc=intent.description;
      const label=lang==='en'?'Random Name Picker':titles[0].split(/ · | – /)[0];
      page=meta(page,title,label,desc);
      page=page.replace(/(<script type="application\/json" id="rp-copy">)([^<]+)(<\/script>)/,(_,a,json,b)=>{
        const copy=JSON.parse(json);
        copy.dial.sample=example.names;
        Object.assign(copy,{heroTitle:label,title,metaOgTitle:title,metaTwitterTitle:title,
          metaDescription:desc,metaOgDescription:desc,metaTwitterDescription:desc});
        return a+JSON.stringify(copy).replaceAll('<','\\u003c')+b;
      });
      const wheel=n=>link('#wheel-1-'+n,'1–'+n,true);
      const guide=require('./chooser-copy.json')[lang];
      const menu=require('./wheel-catalog').datasets(lang).find(w=>w.slug==='food-wheel');
      const size=example.names.length;
      const odds=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2}).format(1/size);
      content='<h2>'+esc(example.heading)+'</h2><div>'+link('guides/which-random-tool-to-use/',guide.chance,true)+
        '<bdi dir="ltr">1 / '+size+' ≈ '+esc(odds)+'</bdi></div>';
      // Use the same localized choices as the food wheel. Opening a preset must not replace the active list.
      content+='<h2>'+esc(menu.name)+'</h2><div>'+[food[2],food[3],menu.titles[4]].map((label,index)=>
        link('food-wheel/#set-'+(index+2),label,true)).join('')+'</div>';
      content+='<h2>'+esc(t.numbers)+'</h2><div>'+[wheel(10),wheel(30),wheel(100),link('luckydraw/',lang==='ko'?'무작위 번호 추첨기':titles[1]),link('luckydraw/#number-sets',require('./number-sets').copy[lang].title,true),link('team-generator/',titles[3])].join('')+'</div>';
      content+='<div>'+link('guides/which-random-tool-to-use/#quick-wheels',require('./guide-quick-wheels.json')[lang][0],true)+'</div>';
      page=page.replace('</body>',()=>wrap('save','<script defer src="'+asset('/assets/js/home-shelf.js')+'" data-saved="'+esc(t.saved)+'" data-save="'+esc(t.save)+'"></script>')+'</body>');
      page=require('./mobile-wheel-start').add(page,lang,wrap);
    }else{
      const title=lang==='ko'?'무작위 번호 추첨기 · 로또 랜덤 뽑기 6/45':titles[1];
      page=meta(page,title+' | Randomly Pick',titles[1],require('./number-sets').copy[lang].description);
      content='<h2>'+esc(t.question)+'</h2><p>'+esc(t.answer)+'</p><div>'+link('#wheel-1-45',t.numbers+' · 1–45',true)+link('team-generator/',titles[3])+'</div>';
    }
    const marker='<div data-tool-editorial="1"';
    if(!page.includes(marker))throw Error('Missing editorial '+lang);
    page=page.replace(marker,()=>wrap('links','<section class="draw-start">'+content+'</section>')+marker);
  }
  if(i===1)page=require('./number-sets').attach(page,lang,wrap);
  return page.replace('</head>',()=>wrap('style','<link rel="stylesheet" href="'+asset('/assets/css/draw-start.css')+'">')+'</head>');
}
module.exports={strip,add};
