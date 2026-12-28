'use strict';
const {esc,asset}=require('./event-page');
const translations=require('./marble-copy.json');
const badge='<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="#1c385b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+
  '<path fill="#bfeafa" d="m2 32 13-23 8 13 5-7 10 17z"/><path d="m10 18 5-9 5 9-5-2z" fill="#fff"/>'+
  '<circle cx="24" cy="25" r="11" fill="#f47c55"/><circle cx="24" cy="25" r="6" fill="#fff"/>'+
  '<path d="m23 23 2-1v6M5 7h5M7.5 4.5v5"/></svg>';
function panel(source,lang){
  const t=translations[lang];
  const btn='<!--alpine--><button type="button" data-game="marble" aria-pressed="true">'+badge+
    '<span>'+esc(t.nav)+'<small>'+esc(t.mini)+'</small></span></button><!--/alpine-->';
  const scripts='<!--alpine-deps--><script src="'+asset('/assets/js/party-marble.js')+'"></script><script src="'+
    asset('/assets/js/pick-workbook.js')+'"></script><!--/alpine-deps-->';
  const page=clean(source)
    .replace(/<button type="button" data-game="bus" aria-pressed="\w+">/,()=>btn+'<button type="button" data-game="bus" aria-pressed="false">')
    .replace(/(<script src="\/assets\/js\/party-orbit.js[^"]*"><\/script>)/,m=>m+scripts);
  if(!page.includes('data-game="marble"')||!page.includes('/assets/js/party-marble.js?v='))throw Error('Missing course '+lang);
  return page;
}
function clean(source){
  return source.replace(/<!--alpine-->[\s\S]*?<!--\/alpine-->/g,'').replace(/<!--alpine-deps-->[\s\S]*?<!--\/alpine-deps-->/g,'');
}
module.exports={panel,clean};
