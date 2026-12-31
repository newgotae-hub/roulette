'use strict';
const {asset,esc}=require('./event-page');
const {ALL_LOCALES}=require('./legal-shared');
const fs=require('node:fs');
const terms=require('./wheel-design.json');
const tag=s=>'<!--wheel-custom-->'+s+'<!--/wheel-custom-->';
const strip=s=>s.replace(/<!--wheel-custom-->[\s\S]*?<!--\/wheel-custom-->/g,'');
// Clear any private fragment before the language picker, measurement or ad scripts
// can read the address. The inert marker also keeps direct visits in the shared locale.
function guardInvitation(){
  const match=()=>location.hash.startsWith('#rp1-');
  const value=()=>location.hash.length<=1500?location.hash:'';
  const clear=hash=>history.replaceState(history.state,'',location.pathname+location.search+hash);
  let code=match()?value():null;
  if(code!==null){
    clear('#rp-open');
    // Only the language router runs here, before any third-party code.
    // Pass the destination in the event, never the invitation.
    document.addEventListener('rp:invite-redirect',event=>{
      if(code===null||location.hash!=='#rp-open')return;
      const to=new URL(event.detail);
      const canonical=location.origin==='https://www.randomly-pick.com'&&to.origin==='https://randomly-pick.com';
      if((to.origin!==location.origin&&!canonical)||to.username||to.password||to.hash!=='#rp-open')return;
      const route=path=>path.replace(/\/index\.html$/,'/').replace(/^\/[a-z]{2}(?:-[a-z]{2})?\//,'/');
      if(route(to.pathname)!==route(location.pathname))return;
      event.preventDefault();
      to.hash=code||'#rp1-invalid';
      code=null;
      location.replace(to.href);
    },{once:true});
  }
  // Keep failure handling independent of the two optional sharing scripts.
  function unavailable(){
    if(document.getElementById('wd-invalid'))return;
    const t=JSON.parse(document.getElementById('wd-data').textContent);
    const d=document.createElement('dialog'),p=document.createElement('p'),b=document.createElement('button');
    d.id='wd-invalid';
    p.id='wd-error-text';p.textContent=t.unavailable;
    d.setAttribute('aria-labelledby',p.id);
    b.textContent=t.skip;b.type='button';b.onclick=()=>d.close();
    d.onclose=()=>d.remove();
    d.append(p,b);document.body.append(d);d.showModal();
  }
  function start(){
    const pending=code;code=null;
    if(pending===null||location.hash!=='#rp-open')return;
    clear('');
    if(window.RPWheelDesign)window.RPWheelDesign.receive(pending);
    else unavailable();
  }
  document.addEventListener('rp:invite-ready',start,{once:true});
  document.addEventListener('DOMContentLoaded',()=>{
    if(code===null)return;
    code=null;
    if(location.hash==='#rp-open'){clear('');unavailable()}
  },{once:true});
  // Keep the original public preset, never another private fragment.
  window.addEventListener('hashchange',event=>{
    if(!match())return;
    const pending=value(),previous=new URL(event.oldURL).hash;
    clear(/^#(?:wheel-\d{1,4}-\d{1,4}|set-\d+)$/.test(previous)?previous:'');
    event.stopImmediatePropagation();
    if(window.RPWheelDesign)window.RPWheelDesign.offer(pending);
    else unavailable();
  },true);
}
const first='<script>('+guardInvitation.toString()+')()</script>';
const waitForWheel='<script>document.documentElement.setAttribute("data-rp-starting","");document.addEventListener("DOMContentLoaded",()=>{document.documentElement.removeAttribute("data-rp-starting");const status=document.getElementById("wd-wait");if(status){status.textContent=status.dataset.error;status.className="wd-error"}},{once:true})</script>';
function shareGuide(lang,route){
  const {guide,tips}=require('./wheel-privacy.json')[lang];
  const [title,steps,weight,history]=guide;
  const weighted=route==='weighted-wheel';
  const tip=weighted?weight:tips[route||'home'];
  if(!tip||steps.split('{edit}').length!==2)throw Error('Incomplete guide '+lang+' '+route);
  const body=[tip,steps,history,terms[lang].note].join(/^ja$|^zh-/.test(lang)?'':' ');
  const content=esc(body).replace(/\{(\w+)\}/g,(_,key)=>{
    if(!Object.hasOwn(terms[lang],key))throw Error('Missing wheel guide action '+key);
    const text=esc(terms[lang][key]);
    return key==='edit'?'<span id="wd-how-label">'+text+'</span>':text;
  });
  const heading=weighted?'h2':'h3',box=weighted?'div':'section';
  return '<'+box+(weighted?'':' class="rpf-help"')+' id="wd-guide"><'+heading+'>'+esc(title)+'</'+heading+'><p>'+content+'</p></'+box+'>';
}
function add(html,lang,route){
  const [loading,failed]=require('./wheel-loading.json')[lang];
  const ui=terms[lang];
  if(!ui||Object.keys(terms.en).some(key=>!ui[key]?.trim()))throw Error('Missing design translation '+lang);
  if(!ui.edit.startsWith(ui.compact))throw Error('Wheel button label '+lang);
  const compact='<span class="wd-text">'+esc(ui.compact)+'<span class="wd-extra">'+esc(ui.edit.slice(ui.compact.length))+'</span></span>';
  const labels=JSON.stringify({...ui,large:require('./share-copy')[lang].large}).replaceAll('<','\\u003c');
  const js=name=>'<script src="'+asset('/assets/js/'+name+'.js')+'"></script>';
  const privacy=require('./wheel-privacy.json')[lang];
  const result=strip(html)
    .replace('<!--/wheel-file-help-->',m=>m+tag(shareGuide(lang,route)))
    .replace(/(<p id="faq8-a"[^>]*>)[^<]*(<\/p>)/,(_,a,b)=>a+esc(privacy.notice)+b)
    .replace(/(<script type="application\/json" id="(?:rp-copy|wc-data)">)([\s\S]*?)(<\/script>)/g,(_,open,json,end)=>{
      const data=JSON.parse(json);
      if(data.ui)data.ui[10]=privacy.embed;
      else data.faq8A=privacy.notice;
      return open+JSON.stringify(data).replaceAll('<','\\u003c')+end;
    })
    .replace('<section id="roulette" class="rp-wheel-layout">',m=>m+tag(
      '<div id="wd-wait" role="status" data-nosnippet data-error="'+esc(failed)+'">'+esc(loading)+'</div>'+
      '<noscript><p data-nosnippet>'+esc(failed)+'</p></noscript>'))
    .replace(/(<div id="wc-tools"(?: class="wc-purpose")?>[\s\S]*?id="wc-library"[^>]*>[\s\S]*?<\/button>)(<\/div>)/,
      (_,tools,end)=>tools+tag('<span class="wd-slot" aria-hidden="true">'+compact+'</span>')+end)
    .replace(/<meta charset="UTF-8"\s*\/?>/i,s=>s+tag(first))
    .replace(/<!--start-style-->|<link rel="stylesheet" href="\/assets\/css\/word-picker\.css[^>]*>|<\/head>/,m=>tag(waitForWheel+'<link rel="stylesheet" href="'+asset('/assets/css/wheel-design.css')+'">')+m)
    .replace(/<script src="\/assets\/js\/pick-wheel\.js[^"]*"><\/script>/,()=>tag('<script type="application/json" id="wd-data">'+labels+'</script>'+js('wheel-invite')+js('wheel-design'))+js('pick-wheel'))
    .replace(/\/assets\/js\/wheel-library\.js(?:\?v=[\w-]+)?/g,()=>asset('/assets/js/wheel-library.js'));
  if(!result.includes('id="wd-guide"')||!result.includes('id="wd-wait"')||!result.includes(first)||!result.includes('id="wd-data"')||result.indexOf(first)>result.indexOf('pick-language.js'))throw Error('Wheel hook missing '+lang);
  return result;
}
if(require.main===module){
  let changed=0;
  for(const lang of ALL_LOCALES)for(const slug of ['',...require('./wheel-routes.json')]){
    const file=[lang==='ko'?'':lang,slug,'index.html'].filter(Boolean).join('/');
    const raw=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),page=add(raw,lang,slug);
    if(page!==raw){
      if(process.argv.includes('--check'))throw Error('Stale custom wheel '+file);
      fs.writeFileSync(file,page);changed++;
    }
  }
  console.log({changed});
}
module.exports={add,strip,first,shareGuide};
