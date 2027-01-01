'use strict';
// Public metadata comes only from the static localized tool heading. Never
// build the social image from the current session, URL fragment or saved list.
const assert=require('node:assert/strict');
const guideRoutes=['guides/which-random-tool-to-use','guides/fair-random-draw'];
const routes=[...guideRoutes,'',...require('./wheel-routes.json'),'weighted-wheel','luckydraw','dice','coinflip'];
const languages=require('./legal-shared').ALL_LOCALES;
// Match the site's existing regional language choices, including both Chinese scripts.
const locales={ko:'ko_KR',en:'en_US',ja:'ja_JP','zh-cn':'zh_CN','zh-tw':'zh_TW',es:'es_ES',fr:'fr_FR',de:'de_DE',
  'pt-br':'pt_BR',hi:'hi_IN',ar:'ar_AE',ru:'ru_RU',id:'id_ID',tr:'tr_TR',it:'it_IT',vi:'vi_VN',th:'th_TH',nl:'nl_NL'};
function info(html,lang,route){
  assert(languages.includes(lang)&&routes.includes(route));
  const title=route==='weighted-wheel'?require('./weighted-copy.json')[lang].nav:
    html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g,'').trim();
  assert(title&&!/[<>"\n]/.test(title),lang+' '+route);
  const file='og/tools/'+lang+'/'+(route||'wheel')+'.png';
  return {file,title,alt:'Randomly Pick · '+title};
}
function attach(html,lang,route){
  const {file,alt}=info(html,lang,route);
  const url='https://randomly-pick.com/'+file;
  const tags=[
    ['og:locale',locales[lang]],['og:locale:alternate',lang==='en'?locales.ko:locales.en],
    ['og:image',url],['og:image:type','image/png'],['og:image:width',1200],['og:image:height',630],['og:image:alt',alt],
    ['twitter:card','summary_large_image'],['twitter:image',url],['twitter:image:alt',alt]
  ].map(([k,value])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+value+'">').join('\n');
  const image=/([ \t]*)<meta property="og:image" content="[^"]+"\s*\/?>/;
  assert(image.test(html),'Expected a preview in '+lang+'/'+route);
  return html.replace(/[ \t]*<meta (?:property="og:(?:locale(?::alternate)?|image:(?:width|height|alt|type))"|name="twitter:(?:card|image|image:alt)") content="[^"]*"\s*\/?>[ \t]*\n?/g,'')
    .replace(image,(_,indent)=>indent+tags.replaceAll('\n','\n'+indent));
}
module.exports={routes,guideRoutes,languages,info,attach};
