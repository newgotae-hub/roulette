// Generate after build-search-pages.js to reuse the localized site shell.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const copy=require('./seating-copy.json'), search=require('./search-copy.json');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const asset=file=>file+'?v='+crypto.createHash('sha256').update(read(file)).digest('hex').slice(0,10);
const paths={
  print:'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 11.5h1',
  lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  swap:'M3 8h17l-4-4 M21 16H4l4 4',
  block:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12h8',
  flip:'M7 20V4L3 8 M17 4v16l4-4'
};
const icon=id=>'<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+(paths[id]?'<path d="'+paths[id]+'"/>':'<use href="/assets/rp-icons.svg#'+id+'"/>')+'</svg>';
for(const [lang,t] of Object.entries(copy)){
  const base=lang==='ko'?'/':'/'+lang+'/',dir=base+'seating-chart/';
  const src=read(base+'party/index.html').replace(/<!--sheet-deps-->[\s\S]*?<!--\/sheet-deps-->/g,'');
  const title=esc(t.title)+' | Randomly Pick';
  const head=src.split('</head>')[0].replaceAll('/party/', '/seating-chart/')
    .replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
    .replace(/(<meta (?:name|property)="(?:og:)?description" content=")[^"]*"/g,'$1'+esc(t.intro)+'"')
    .replace(/(<meta property="og:title" content=")[^"]*"/,'$1'+title+'"')
    .replace(/\/assets\/css\/pick-party.css[^"]*/,asset('/assets/css/pick-seating.css'));
  const schema={'@context':'https://schema.org','@type':'SoftwareApplication',name:t.title,inLanguage:lang,
    applicationCategory:'EducationalApplication',operatingSystem:'Any',description:t.intro,
    url:'https://randomly-pick.com'+dir,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}};
  const step=k=>`<div class="step"><label for="${k}">${t[k]}</label><div><button data-step="${k}" data-d="-1" aria-label="${t[k]} −">−</button><input type="number" inputmode="numeric" id="${k}" min="1" max="${k==='rows'?12:10}" value="${k==='rows'?4:6}"><button data-step="${k}" data-d="1" aria-label="${t[k]} +">+</button></div></div>`;
  const html=`${head}
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head><body data-rp-page="seating-chart"><main${lang==='ar'?' dir="rtl"':''}>
<section data-rp-heading><h1 id="hero-title">${t.title}</h1><p id="hero-subtitle">${t.intro}</p></section>
<div class="seat-app" data-clarity-mask="true">
<section class="roster seat-card">
<div class="seat-line"><h2><label for="roster">${t.roster}</label> <span id="total"></span></h2><button id="clear">${icon('trash-2')}${t.clear}</button></div>
<div class="source"><button id="paste">${icon('clipboard-list')}${t.paste}</button><button id="example">${t.example}</button></div>
<textarea id="roster" dir="auto" autocomplete="off" spellcheck="false" placeholder="${esc(t.hint)}" aria-describedby="hint"></textarea>
<p id="hint">${t.hint}</p>
<div class="size">${step('rows')}${step('cols')}</div>
<small>${icon('lock')}${t.privacy}</small>
</section>
<section class="plan seat-card">
<div class="seat-line toolbar"><div class="modes">${['swap','lock','block'].map(k=>`<button data-mode="${k}">${icon(k)}${t[k]}</button>`).join('')}</div>
<div class="tools"><button id="undo" title="${t.undo}" aria-label="${t.undo}">${icon('rotate-ccw')}</button><button id="flip" title="${t.flip}" aria-label="${t.flip}">${icon('flip')}</button></div></div>
<p id="tip" role="status"></p>
<div class="room"><div class="board">${t.board}</div><div class="view"><div id="desks" dir="ltr"></div></div></div>
<p id="waiting" role="alert" hidden></p>
<div class="seat-line bottom"><strong id="occupied" aria-live="polite"></strong><div class="exports"><button id="csv">${icon('download')}CSV</button><button id="print">${icon('print')}${t.print}</button><button id="shuffle">${icon('shuffle')}${t.shuffle}</button></div></div>
</section>
<dialog id="columns" aria-labelledby="choose"><h2 id="choose">${t.column}</h2><select aria-labelledby="choose" id="column"></select>
<label><input type="checkbox" id="skip"> ${t.skip}</label><div class="tools"><button id="cancel">${t.cancel}</button><button id="apply">${t.apply}</button></div></dialog>
</div>
<section class="seat-guide" data-adsense-content="seating-chart" data-ad-after>
${t.guide.map((p,i)=>`<div><h2>${[t.paste,t.shuffle,t.print][i]}</h2><p>${p}</p></div>`).join('\n')}
</section>
<nav class="draw-links" aria-label="Randomly Pick">${['','team-generator/','ladder/','pinball-picker/','bracket-maker/','bingo-card-generator/'].map((route,i)=>`<a href="${base+route}">${esc(i===5?require('./bingo-copy.json')[lang].title:i===4?require('./bracket-copy.json')[lang].title:search[lang].titles[[0,3,2,7][i]])}</a>`).join('')}</nav>
</main>${src.match(/<footer[\s\S]*?<\/footer>/)[0]}
<script src="/assets/js/random.js"></script>
<script src="${asset('/assets/js/pick-paste.js')}"></script>
<script src="${asset('/assets/js/pick-core.js')}"></script>
<script type="application/json" id="seat-copy">${JSON.stringify(t).replaceAll('<','\\u003c')}</script>
<script src="${asset('/assets/js/pick-seating.js')}"></script>
</body></html>
`;
  const file=dir+'index.html';
  if(fs.existsSync(path.join(root,file)) && read(file)===html)continue;
  if(process.argv.includes('--check'))throw Error('Regenerate '+dir);
  fs.mkdirSync(path.join(root,dir),{recursive:true});
  fs.writeFileSync(path.join(root,file),html);
}
console.log('Seating pages:',Object.keys(copy).length);
