// Common static shell for event tools. Names and results never enter the generated copy.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {ALL_LOCALES}=require('./legal-shared');
const seating=require('./seating-copy.json');
const search=require('./search-copy.json');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const safeJson=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const asset=file=>file+'?v='+crypto.createHash('sha256').update(read(file)).digest('hex').slice(0,10);
const prefix=lang=>lang==='ko'?'/':'/'+lang+'/';
const paths={
  print:'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 11.5h1',
  open:'M3 19V5h7l2 3h9v3M3 19l3-8h16l-3 8H3z',
  save:'M4 3h12l5 5v13H3V3h1 M8 3v6h8V3 M7 21v-7h10v7',
  upload:'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
  lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3'
};
const icon=(id,size=18)=>`<svg class="rp-icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${paths[id]?'<path d="'+paths[id]+'"/>':'<use href="/assets/rp-icons.svg#'+id+'"/>'}</svg>`;
const button=(id,label,symbol,iconOnly=false,cls='')=>`<button type="button" class="ev-button ${cls}" id="${id}"${iconOnly?' aria-label="'+esc(label)+'" title="'+esc(label)+'"':''}>${symbol?icon(symbol):''}${iconOnly?'':'<span>'+esc(label)+'</span>'}</button>`;
function write(file,html){
  if(file.endsWith('index.html'))html=require('./local-search').enrich(require('./tool-finish').finish(html));
  const target=path.join(root,file);
  if(fs.existsSync(target)&&read(file)===html)return;
  if(process.argv.includes('--check'))throw Error('Regenerate '+file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,html);
}
function generate({slug,copy,css=[],scripts=[],beforeLanguage="",view,guide,related,sheet=false,records=false,category='SportsApplication'}){
  for(const lang of ALL_LOCALES){
    const base=prefix(lang),dir=base+slug+'/',href='https://randomly-pick.com'+dir;
    const shared=['paste','example','clear','hint','undo','print','column','skip','all','apply','cancel','privacy'];
    const t={...Object.fromEntries(shared.map(k=>[k,seating[lang][k]])),...copy[lang]};
    if(['bracket-maker','round-robin','group-stage'].includes(slug)){
      [t.editNames,t.keepScores,t.namesError]=require('./tournament-names.json')[lang];
      t.replaceRoster=require('./column-copy.json')[lang].replace;
      [t.renameOnly,t.renameCount,t.replaceTeams]=require('./team-rename-copy.json')[lang];
      t.renameLocked=t.editNames+' · '+t.keepScores;
    }
    const ctx={lang,base,dir,t,home:search[lang].titles[0],teams:search[lang].titles[3],seats:seating[lang].title};
    if(!t.title||!t.intro)throw new Error('Missing copy '+lang);
    const title=esc(t.title)+' | Randomly Pick';
    const schema={'@context':'https://schema.org','@type':'SoftwareApplication',name:t.title,inLanguage:lang,
      applicationCategory:category,operatingSystem:'Any',description:t.intro,
      url:href,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}};
    const links=related(ctx);
    const footer=read(base+'party/index.html').match(/<footer[\s\S]*?<\/footer>/)[0].replace('party-footer','ev-footer');
    const html=`<!doctype html>
<html lang="${lang}" data-third-party="ads"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="google-adsense-account" content="ca-pub-1010168647313500">
${beforeLanguage}<script src="${asset('/assets/js/pick-language.js')}"></script>
<script defer src="${asset('/assets/js/third-party-loader.js')}"></script>
<title>${title}</title><meta name="description" content="${esc(t.intro)}">
<link rel="canonical" href="${href}">
${[...ALL_LOCALES,'x-default'].map(k=>`<link rel="alternate" hreflang="${k}" href="https://randomly-pick.com${prefix(k==='x-default'?'en':k)}${slug}/">`).join('\n')}
<meta property="og:title" content="${title}"><meta property="og:description" content="${esc(t.intro)}">
<meta property="og:type" content="website"><meta property="og:url" content="${href}">
<meta property="og:image" content="https://randomly-pick.com/og/rp.png">
<link rel="icon" href="/assets/rp-mark.svg">
${['pick-base','pick-font','pick-core','draw-links','pick-events',...css].map(k=>`<link rel="stylesheet" href="${asset('/assets/css/'+k+'.css')}">`).join('\n')}
<script type="application/ld+json">${safeJson(schema)}</script>
</head><body data-rp-page="${slug}">
<a class="ev-skip" href="#ev-tool">${esc(t.title)}</a>
<main${lang==='ar'?' dir="rtl"':''}>
<section data-rp-heading><h1 id="hero-title">${esc(t.title)}</h1><p id="hero-subtitle">${esc(t.intro)}</p></section>
<div class="ev-app" id="ev-tool" tabindex="-1" data-clarity-mask="true">
${view(ctx)}
</div>
<section class="ev-guide" data-adsense-content="${slug}" data-ad-after>
${guide(ctx)}
</section>
<nav class="draw-links" aria-label="Randomly Pick">${links.map(([route,label])=>`<a href="${base+route}">${esc(label)}</a>`).join('')}</nav>
</main>
${footer}
<script type="application/json" id="ev-copy">${safeJson(t)}</script>
${['random','pick-paste','pick-core','pick-events',...scripts].map(k=>`<script src="${asset('/assets/js/'+k+'.js')}"></script>`).join('\n')}
</body></html>
`;
    let page=sheet?require('./column-dialog').columnPrompt(html,lang):html;
    if(records)page=require('./record-transfer').transfer(page,lang);
    if(slug==='weighted-wheel')page=require('./tool-preview').attach(page,lang,slug);
    write(dir+'index.html',slug==='presentation-order'?require('./activity-guide').enhance(page,lang,'talk'):page);
  }
  console.log(slug,ALL_LOCALES.length,'languages');
}
function columns(t){
  return `<dialog class="ev-dialog" id="ev-columns" aria-labelledby="ev-choose">
<h2 id="ev-choose">${esc(t.column)}</h2>
<select aria-labelledby="ev-choose" id="ev-column"></select>
<label class="ev-check"><input type="checkbox" id="ev-skip-row"> ${esc(t.skip)}</label>
${t.replaceRoster?'<label class="ev-check" hidden><input type="checkbox" id="ev-replace"> '+esc(t.replaceRoster)+'</label>':''}
<div class="ev-actions">${button('ev-cancel',t.cancel)}${button('ev-apply',t.apply,'check',false,'ev-main')}</div>
</dialog>`;
}
function confirmDialog(t){
  return `<dialog class="ev-dialog" id="ev-confirm" aria-labelledby="ev-confirm-text">
<h2 id="ev-confirm-text">${esc(t.confirm)}</h2>
<form method="dialog" class="ev-actions"><button class="ev-button" value="no" autofocus>${esc(t.cancel)}</button><button class="ev-button ev-main" value="yes">${esc(t.apply)}</button></form>
</dialog>`;
}
function nameEditor(t){
  if(!t.editNames)return '';
  return button('ev-rename',t.editNames).replace('<button ','<button hidden aria-haspopup="dialog" ')+`
<dialog class="ev-dialog" id="ev-names" aria-labelledby="ev-name-title" aria-describedby="ev-name-info">
<form id="ev-name-form">
<h2 id="ev-name-title">${esc(t.editNames)}</h2>
<p id="ev-name-info">${esc(t.keepScores)}</p>
<div id="ev-name-list"></div>
<p id="ev-name-error" hidden role="alert">${esc(t.namesError)}</p>
<div class="ev-actions">${button('ev-name-cancel',t.cancel).replace('<button ','<button autofocus ')}<button class="ev-button ev-main" id="ev-name-apply" type="submit" disabled>${esc(t.apply)}</button></div>
</form></dialog>`;
}
function roster({t,base},options){
  return `<section class="ev-roster ev-panel">
<div class="ev-line"><h2><label for="ev-roster">${esc(t.roster)}</label> <span id="ev-count" aria-live="polite"></span></h2>
${button('ev-clear',t.clear,'trash-2',true,'ev-quiet')}</div>
<div class="ev-source">${button('ev-paste',t.paste,'clipboard-list')}${button('ev-example',t.example,'',false,'ev-quiet')}${nameEditor(t)}</div>
<textarea id="ev-roster" dir="auto" spellcheck="false" autocomplete="off" autocorrect="off" aria-describedby="ev-validation" placeholder="${esc(t.hint)}"></textarea>
<div id="ev-team-input" hidden></div>
<p id="ev-validation" role="alert" hidden></p>
<details id="ev-members" hidden><summary>${esc(t.members)}</summary><div></div></details>
<a class="ev-team-link" href="${base}team-generator/">${icon('users-round',16)}${esc(t.teamLink)}${icon('arrow-up-right',14)}</a>
${options}
<div class="ev-private">${icon('lock',14)}<small>${esc(t.privacy)}</small></div>
</section>`;
}
function fileControls(t,extra=''){
  return `<div class="ev-files">${button('ev-open',t.load,'open',true)}${button('ev-save',t.save,'save',true)}${extra}${button('ev-csv','CSV','download')}${button('ev-print',t.print,'print')}</div>
<input type="file" id="ev-file" accept=".json,application/json" hidden>`;
}
function tournamentFiles(t,lang){
  const failure=esc(require('./team-editor-copy.json')[lang].fail);
  const excel=button('ev-excel','Excel','download').replace('<button ','<button data-error="'+failure+'" ');
  return fileControls(t,excel);
}
function guideSections(entries){
  return entries.map(([label,p])=>`<div><h2>${esc(label)}</h2><p>${esc(p)}</p></div>`).join('\n');
}
module.exports={generate,icon,button,esc,columns,confirmDialog,roster,fileControls,tournamentFiles,guideSections,write,asset,prefix};
