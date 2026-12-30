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
      if(lang==='en'){
        // Preserve existing search titles and use the task as the on-page heading.
        const label='Random Name Picker';
        const desc=require('./search-copy.json').en.copy[0];
        page=meta(page,titles[0]+' | Randomly Pick',label,desc);
        page=page.replace(/(<script type="application\/json" id="rp-copy">)([^<]+)(<\/script>)/,(_,a,json,b)=>{
          const copy=JSON.parse(json);
          Object.assign(copy,{heroTitle:label,metaDescription:desc,metaOgDescription:desc,metaTwitterDescription:desc});
          return a+JSON.stringify(copy).replaceAll('<','\\u003c')+b;
        });
      }
      const wheel=n=>link('#wheel-1-'+n,'1–'+n,true);
      content='<h2>'+esc(t.numbers)+'</h2><div>'+[wheel(10),wheel(30),wheel(100),link('luckydraw/',lang==='ko'?'무작위 번호 추첨기':titles[1]),link('team-generator/',titles[3])].join('')+'</div>';
      page=page.replace('</body>',()=>wrap('save','<script defer src="'+asset('/assets/js/home-shelf.js')+'" data-saved="'+esc(t.saved)+'" data-save="'+esc(t.save)+'"></script>')+'</body>');
    }else{
      if(lang==='ko')page=meta(page,'무작위 번호 추첨기 · 로또 랜덤 뽑기 6/45 | Randomly Pick',titles[1],
        '1부터 45까지 로또 번호 6개를 무작위로 뽑거나 원하는 범위에서 번호를 추첨하세요. 경품 추첨은 엑셀 명단에서 이름을 가리고 당첨 번호만 공개할 수 있습니다.');
      content='<h2>'+esc(t.question)+'</h2><p>'+esc(t.answer)+'</p><div>'+link('#wheel-1-45',t.numbers+' · 1–45',true)+link('team-generator/',titles[3])+'</div>';
    }
    const marker='<div data-tool-editorial="1"';
    if(!page.includes(marker))throw Error('Missing editorial '+lang);
    page=page.replace(marker,()=>wrap('links','<section class="draw-start">'+content+'</section>')+marker);
  }
  return page.replace('</head>',()=>wrap('style','<link rel="stylesheet" href="'+asset('/assets/css/draw-start.css')+'">')+'</head>');
}
module.exports={strip,add};
