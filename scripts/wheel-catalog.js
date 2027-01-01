'use strict';
// One search intent per tool. All 18 variants use the same drawing engine as the home wheel.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {prefix,asset,esc,icon}=require('./event-page');
const catalog=require('./wheel-catalog.json'),routes=require('./wheel-routes.json');
const origin='https://randomly-pick.com';
const json=o=>JSON.stringify(o).replaceAll('<','\\u003c');
const regions=[
  "AF AM AZ BH BD BT BN KH CN CY GE IN ID IR IQ IL JP JO KZ KW KG LA LB MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TJ TH TL TR TM AE UZ VN YE",
  "AL AD AT BY BE BA BG HR CZ DK EE FI FR DE GR VA HU IS IE IT LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB",
  "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW",
  "AG BS BB BZ CA CR CU DM DO SV GD GT HT HN JM MX NI PA KN LC VC TT US",
  "AR BO BR CL CO EC GY PY PE SR UY VE",
  "AU FJ KI MH FM NR NZ PW PG WS SB TO TV VU"
].map(s=>s.split(' '));
const hex=['#DF4141','#F47B20','#FACC32','#27A05B','#0D9488','#3277E3','#8B50C9','#ED79A5','#955C40','#86919E','#4549A7','#A1CA38'];
const seq=n=>Array.from({length:n},(_,i)=>String(i+1));
const tag=source=>'<!--wheels-->'+source+'<!--/wheels-->';
function datasets(lang){
  const {ui,modes:m,items,dinner,guess}=catalog[lang];
  assert.equal(ui.length,16);assert.equal(m.length,14);assert.equal(items.length,routes.length);
  const country=new Intl.DisplayNames([lang],{type:'region',fallback:'none'});
  const split=i=>items[i][3].split(',');
  const all=regions.map(arr=>arr.map(code=>country.of(code)).sort(new Intl.Collator(lang).compare));
  const answers=split(0),menu=split(2),colors=split(4),tasks=split(6);
  const sets=[
    [answers.slice(0,2),answers],
    [10,30,100].map(seq),
    // Keep preset 2 unchanged for previously shared links.
    [menu.slice(0,6),menu.slice(6),menu,dinner.choices,[...menu,...dinner.choices]],
    [24,30,36].map(seq),
    [colors,colors.slice(0,6),colors.slice(6)],
    [all.flat().sort(new Intl.Collator(lang).compare),...all],
    // Keep the three original sets at indices 0–2 for shared links.
    [tasks,tasks.slice(0,6),tasks.slice(6),guess.act,guess.draw]
  ];
  const titles=[
    [answers.slice(0,2).join(' / '),'+ '+answers[2]],
    ['1 – 10','1 – 30','1 – 100'],
    [dinner.lunch+' A',dinner.lunch+' B',dinner.lunch+' (12)',dinner.label+' (6)',m[2]+' (18)'],
    ['1 – 24','1 – 30','1 – 36'],
    [m[2],colors[0]+' – '+colors[5],colors[6]+' – '+colors.at(-1)],
    m.slice(2,9),[m[0]+' (12)',m[9],m[10],...guess.topics]
  ];
  return items.map(([short,name,tip],i)=>{
    assert.equal(sets[i].length,titles[i].length);
    assert.equal(sets[i][0].length,[2,10,6,24,12,195,12][i]);
    for(const pool of sets[i]){
      assert.equal(new Set(pool).size,pool.length,lang+name);
      assert(pool.every(s=>s&&s.trim()===s));
    }
    return {short,name,tip,slug:routes[i],titles:titles[i],sets:sets[i],exclude:i===3,
      clock:i===6?guess.clock:undefined,
      week:i===2?catalog[lang].week:undefined,
      attendance:i===3?catalog[lang].attendance:undefined,
      filter:i===5?catalog[lang].countryPicker:undefined,
      codes:i===5?Object.fromEntries(regions.flat().map(code=>[country.of(code),code])):undefined,
      colors:i===4?Object.fromEntries(colors.map((s,j)=>[s,hex[j]])):undefined};
  });
}
function toolbar(lang,wheels,selected,home){
  const {ui,modes}=catalog[lang],base=prefix(lang);
  const wheel=wheels[selected];
  const links=[{short:ui[15],name:home,slug:''},...wheels].map(({short,name,slug},j)=>
    '<a href="'+base+(slug?slug+'/':'')+'" title="'+esc(name)+'"'+(j===selected+1?' aria-current="page"':'')+'>'+esc(short)+'</a>');
  const weighted=require('./weighted-copy.json')[lang].nav;
  const extraLink='<a href="'+base+'weighted-wheel/">'+esc(weighted)+'</a>';
  const menuLabel=wheel?.week?'<span class="wc-wheel-word">'+esc(ui[0])+'</span><span class="wc-wheel-icon" aria-hidden="true">'+icon('loader-pinwheel',19)+'</span>':esc(ui[0]);
  const picker=wheel?'<select id="wc-variant" aria-label="'+esc(wheel.name)+'">'+wheel.titles.map((title,i)=>'<option value="'+i+'"'+(lang==='ar'&&/^\d/.test(title)?' dir="ltr"':'')+'>'+esc(title)+'</option>').join('')+'</select>':'';
  return '<div id="wc-tools"'+(wheel?' class="wc-purpose"':'')+'>'+
    '<details id="wc-menu"><summary>'+(wheel?.attendance?'<span class="wc-roll-wide">'+esc(ui[0])+'</span><span aria-hidden="true" class="wc-roll-short">'+esc(wheel.attendance[10])+'</span>':menuLabel)+icon('chevron-down',15)+'</summary><nav aria-label="'+esc(ui[0])+'">'+links.join('')+extraLink+'</nav></details>'+
    (picker||'<nav class="wc-fast" aria-label="'+esc(modes[12])+'">'+links.slice(1).join('')+extraLink+'</nav>')+
    (wheel?.attendance?'<button type="button" id="wc-attendance-open" aria-haspopup="dialog" aria-controls="wc-attendance" hidden>'+esc(wheel.attendance[0])+'</button>':'')+
    (wheel?.week?'<button type="button" id="wc-week-open" aria-haspopup="dialog" aria-controls="wc-week" hidden>'+esc(wheel.week[0])+'</button>':'')+
    (wheel?.codes?'<button type="button" id="wc-country-open" aria-haspopup="dialog" aria-controls="wc-countries" hidden>'+esc(wheel.filter[0])+'</button>':'')+
    (wheel?.colors?'<button type="button" id="wc-color-open" aria-label="'+esc(catalog[lang].colorTable.label)+' · '+esc(catalog[lang].spectrum[0])+'" title="'+esc(catalog[lang].spectrum[0])+'" aria-haspopup="dialog" aria-controls="wc-spectrum" hidden>'+esc(catalog[lang].colorTable.label)+'</button>':'')+
    '<button id="wc-library" type="button" aria-haspopup="dialog">'+icon('open',17)+'<span>'+esc(ui[1])+'</span></button></div>';
}
function attendanceDialog(w,lang){
  const [,title,reset,,,search]=w.attendance;
  const apply=catalog[lang].countryPicker[5];
  return '<dialog class="wc-modal" id="wc-attendance" data-clarity-mask="true" aria-labelledby="wc-roll-title" aria-describedby="wc-roll-hint">'+
    '<header><h2 id="wc-roll-title">'+esc(title)+'</h2><button type="button" class="wc-close" id="wc-roll-close">×</button></header>'+
    '<p id="wc-roll-hint"></p><input type="search" id="wc-roll-search" placeholder="'+esc(search)+'" aria-label="'+esc(search)+'" autocomplete="off" spellcheck="false">'+
    '<div id="wc-roll-list" role="group" aria-labelledby="wc-roll-title"></div>'+
    '<div id="wc-roll-footer"><button type="button" id="wc-roll-clear">'+esc(reset)+'</button><output id="wc-roll-count"></output>'+
    '<button type="button" id="wc-roll-apply">'+esc(apply)+'</button></div></dialog>';
}
function menuDialog(w){
  const [,title,,draw,,copy]=w.week;
  return '<dialog class="wc-modal" id="wc-week" data-clarity-mask="true" aria-labelledby="wc-week-title">'+
    '<header><h2 id="wc-week-title">'+esc(title)+'</h2><button class="wc-close" type="button">×</button></header>'+
    '<select id="wc-week-source" aria-label="'+esc(w.name)+'"></select>'+
    '<ol id="wc-week-days"></ol><p id="wc-week-tip" role="status" hidden></p>'+
    '<div id="wc-week-actions"><button id="wc-week-draw" type="button">'+esc(draw)+'</button>'+
    '<button id="wc-week-copy" type="button">'+esc(copy)+'</button></div>'+
    '<span id="wc-week-status" role="status" aria-atomic="true"></span></dialog>';
}
function paletteDialog(lang){
  const {spectrum:[title,draw,lock,selected,save,tip,allHeld]}=catalog[lang];
  const pin='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'+
    '<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M12 15v2"/>'+
    '<path class="wc-held" d="M7 10V7a5 5 0 0 1 10 0v3"/><path class="wc-free" d="M7 10V7a5 5 0 0 1 9-3"/></svg>';
  const tone='<div class="wc-tone"><button type="button"></button><button type="button" title="'+esc(lock)+'">'+pin+'</button></div>';
  return '<dialog class="wc-modal" id="wc-spectrum" data-manual="'+esc(catalog[lang].colorTable.manual)+'" aria-labelledby="wc-spectrum-title" data-selected="'+esc(selected)+'" data-help="'+esc(tip)+'" data-unlock="'+esc(allHeld)+'">'+
    '<header><h2 id="wc-spectrum-title">'+esc(title)+'</h2><button class="wc-close" type="button">×</button></header>'+
    '<div id="wc-palette" dir="ltr">'+tone.repeat(5)+'</div>'+
    '<button class="wc-code" type="button" id="wc-hex-copy" dir="ltr"></button><button class="wc-code" type="button" id="wc-rgb-copy" dir="ltr"></button>'+
    '<output id="wc-color-status" aria-live="polite" aria-atomic="true"></output>'+
    '<div class="wc-commands"><button type="button" id="wc-regenerate">'+esc(draw)+'</button>'+
    '<button type="button" id="wc-palette-save">'+esc(save)+'</button></div></dialog>';
}
function quickChoices(wheel,lang,copy){
  const {terms,binaryGuide}=catalog[lang],numbered=wheel.slug==='number-wheel';
  const apply=copy.applyLabel;
  const rows=wheel.sets.map((list,i)=>{
    const title=numbered?wheel.titles[i]:list.join(' / ');
    const chance=list.length===2?'50%':'1 / '+list.length;
    return '<tr><th scope="row"><bdi>'+esc(title)+'</bdi></th><td><bdi dir="ltr">'+chance+'</bdi></td>'+
      '<td><button type="button" hidden data-wc-apply="'+i+'" aria-label="'+esc(apply+' · '+title)+'">'+esc(apply)+'</button></td></tr>';
  });
  return '<table class="wc-probabilities"><thead><tr><th scope="col">'+esc(terms[0])+'</th><th scope="col">'+esc(binaryGuide[2])+'</th><td></td></tr></thead><tbody>'+rows.join('')+'</tbody></table>';
}
function choices(wheel,lang,source){
  const {ui,searchTitles,examples,numberGuide,binaryGuide}=catalog[lang];
  const index=routes.indexOf(wheel.slug)-2;
  const guide=wheel.slug==='number-wheel'?numberGuide:wheel.slug==='yes-no-wheel'?binaryGuide:null;
  const example=guide?guide[1]:examples[index];
  const presets=wheel.week||wheel.clock;
  const copy=guide||presets?JSON.parse(source.split('id="rp-copy">')[1].split('</script>')[0]):null;
  const apply=copy?.applyLabel;
  return '<section class="wc-examples" data-adsense-content="wheel" data-ad-after><h2>'+esc(guide?guide[0]:searchTitles[index]||wheel.name)+'</h2>'+
    (wheel.colors?'<button type="button" hidden id="wc-color-from-list" aria-controls="wc-spectrum" aria-haspopup="dialog">'+esc(catalog[lang].spectrum[0])+'</button><output id="wc-list-status" aria-atomic="true" role="status"></output>':'')+
    (example?'<p>'+esc(example).replace('012, 020-022','<bdi dir="ltr">012, 020-022</bdi>')+'</p>':'')+
    (wheel.week?'<p>'+esc(catalog[lang].weekExample)+'</p>':'')+
    (presets?'<ul id="wc-presets" role="list">':'')+
    (guide?quickChoices(wheel,lang,copy):wheel.titles.map((title,i)=>{
      const list=wheel.sets[i], summary=wheel.exclude;
      const preview=summary?[list[0],list[1],list[2],'…',list.at(-1)]:list;
      const option=label=>{
        if(wheel.codes)return '<bdi>'+esc(label)+'</bdi> <bdi>('+wheel.codes[label]+')</bdi>';
        if(!wheel.colors)return esc(label);
        const hex=wheel.colors[label],rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ');
        return '<div class="wc-color-item"><b><i aria-hidden="true" style="background:'+hex+'"></i><bdi>'+esc(label)+'</bdi></b>'+
          '<bdi dir="ltr" data-color="hex">'+hex+'</bdi><bdi dir="ltr" data-color="rgb">rgb('+rgb+')</bdi></div>';
      };
      if(wheel.colors&&i)return '';
      if(wheel.slug==='country-wheel'&&!i||wheel.slug==='food-wheel'&&list.length>=12||wheel.clock&&!i)return '';
      const summaryTitle=wheel.week?title.replace(/ \(6\)$/,''):title;
      const info='<details'+(wheel.colors?' open':'')+'><summary>'+esc(summaryTitle)+' <bdi>('+list.length+')</bdi></summary><div class="'+(wheel.colors?'wc-colors':'wc-set')+'">'+preview.map(option).join(wheel.colors?'':' · ')+'</div></details>';
      if(!presets)return info;
      return '<li class="wc-clue">'+info+'<button type="button" hidden aria-controls="participant-list" data-wc-apply="'+i+'" aria-label="'+
        esc(apply+' · '+title)+'">'+esc(apply)+'</button></li>';
    }).join(''))+(presets?'</ul>':'')+'<p>'+esc(ui[10])+'</p></section>';
}
// Keep the shared file, privacy, export and recovery reference. The
// home-only prize walkthrough and duplicate-name example are irrelevant
// on the preset wheels (the weight rule is already covered by the FAQ).
function purposeHelp(html){
  const start=html.indexOf('<section id="guide"');
  const end=html.indexOf('<!-- adsense-content-start -->',start);
  assert(start!==-1&&end>start);
  const section=html.slice(start,end);
  const heading=section.match(/<h2 id="guide-title"[^>]*>[^<]+<\/h2>/)?.[0];
  const names=html.slice(end).match(/<div data-tool-editorial="1" data-editorial-tool="roulette">[\s\S]*?<\/div>/)?.[0];
  assert(heading&&names,'Missing shared wheel instructions');
  const reference=section.replace(heading,'')
    .replace(/<div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">\s*<article [\s\S]*?<\/div>(?=<!--wheel-file-help-->)/,'')
    .replace(/^[ \t]+$/gm,'');
  assert(!reference.includes('id="guide-step2-body"') && reference.includes('id="faq8-a"') &&
    reference.includes('<!--wheel-file-help-->'),'Check specialty wheel help');
  return html.slice(0,start)+'<details class="wc-reference"><summary>'+heading+'</summary>'+
    reference+'</details>'+html.slice(end).replace(names,'').replace(/^[ \t]+$/gm,'');
}
function build(page,lang,write,meta){
  const {ui,modes,terms}=catalog[lang],base=prefix(lang),wheels=datasets(lang);
  // These pages share the home template. Set document direction so dialogs
  // appended to body and lists outside main follow the Arabic reading order.
  if(lang==='ar')page=page.replace(/<html lang="ar"(?![^>]*\bdir=)/,'<html lang="ar" dir="rtl"');
  const clean=require('./wheel-custom').strip(page).replace(/<!--wheels-->[\s\S]*?<!--\/wheels-->/g,'');
  const home=clean.match(/<h1\b[^>]*>([^<]+)/)[1];
  function make(selected){
    const w=wheels[selected],slug=w?.slug;
    let h=clean;
    if(w){
      const url=origin+base+slug+'/';
      const searchTitle=slug==='number-wheel'?catalog[lang].numberGuide[0]:slug==='yes-no-wheel'?catalog[lang].binaryGuide[0]:catalog[lang].searchTitles[selected-2]||w.name;
      h=meta(h,searchTitle+' | Randomly Pick',w.name,w.tip)
        .replace(/(<link rel="(?:canonical|alternate)"[^>]*href="https:\/\/randomly-pick\.com\/(?:[a-z-]+\/)?)"/g,'$1'+slug+'/"')
        .replace(/property="og:url" content="[^"]+"/,'property="og:url" content="'+url+'"')
        .replace(/<meta name="keywords"[^>]+>/,'')
        .replace(/(<p id="hero-subtitle"[^>]*>)[\s\S]*?(<\/p>)/,(_,a,b)=>a+esc(w.tip)+b)
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,s=>s.includes('"FAQPage"')?'':s)
        .replace('<section id="guide"',s=>choices(w,lang,clean)+s)
        .replace(/(<script type="application\/json" id="rp-copy">)([\s\S]*?)(<\/script>)/,(_,a,data,b)=>{
          const copy=JSON.parse(data);
          // Keep the smaller trial on specialist wheels, independent of the home demo.
          copy.dial.sample=require('./wheel-ui-copy.json')[lang].sample;
          delete copy.multiLead;
          Object.assign(copy,{winner:'{name}',rosterTitle:terms[0],count:terms[0]+' · {count}',
            historyTitle:terms[1],historyEmpty:terms[4],autoExcludeLabel:terms[3]});
          if(w.attendance){
            copy.rosterTitle=w.attendance[8];
            copy.count=w.attendance[8]+' · {count}';
            copy.autoExcludeLabel=w.attendance[9];
          }else{
            copy.odds[2]=terms[0];
            Object.assign(copy.series,require('./wheel-count-copy.json')[lang].items);
          }
          for(const k of ['title','metaOgTitle','metaTwitterTitle'])copy[k]=searchTitle+' | Randomly Pick';
          if(w.week)copy.textareaPlaceholder=catalog[lang].dinner.entry;
          copy.heroTitle=w.name;
          for(const k of ['heroSubtitle','metaDescription','metaOgDescription','metaTwitterDescription'])copy[k]=w.tip;
          return a+json(copy)+b;
        });
      h=purposeHelp(h);
      if(w.attendance){
        h=h.replace('</head>','<link rel="stylesheet" href="'+asset('/assets/css/wheel-attendance.css')+'"></head>')
          .replace('<script src="/assets/js/pick-wheel.js',s=>attendanceDialog(w,lang)+'<script src="'+asset('/assets/js/wheel-attendance.js')+'"></script>'+s);
      }
      if(w.clock){
        h=h.replace('</head>','<link rel="stylesheet" href="'+asset('/assets/css/wheel-challenge.css')+'"></head>')
          .replace('<script src="/assets/js/pick-wheel.js',s=>'<script src="'+asset('/assets/js/wheel-prompt.js')+'"></script>'+s)
          .replace('</body>','<script src="'+asset('/assets/js/wheel-challenge.js')+'"></script></body>');
      }
      if(w.week){
        h=h.replace('</head>','<link rel="stylesheet" href="'+asset('/assets/css/wheel-week.css')+'"></head>')
          .replace('</body>',menuDialog(w)+'<script src="'+asset('/assets/js/wheel-week.js')+'"></script></body>');
      }
      if(w.codes){
        h=h.replace('</head>','<link rel="stylesheet" href="'+asset('/assets/css/wheel-countries.css')+'"></head>')
          .replace('<script src="/assets/js/pick-wheel.js',s=>'<script src="'+asset('/assets/js/wheel-countries.js')+'"></script>'+s);
      }
      if(w.colors){
        h=h.replace('</head>','<link rel="stylesheet" href="'+asset('/assets/css/wheel-spectrum.css')+'"></head>')
          .replace('</body>',paletteDialog(lang)+'<script src="'+asset('/assets/js/wheel-spectrum.js')+'"></script></body>');
      }
      h=h.replace(/(<script type="application\/json" id="wheel-actions-copy">)([\s\S]*?)(<\/script>)/,(_,a,data,b)=>{
        const c=JSON.parse(data);
        c.copyNames=c.copyOrder=terms[5];
        return a+json(c)+b;
      });
      assert(h.includes('rel="canonical" href="'+url+'"'),url);
    }
    const data={ui,modes,terms,wheel:w,lang,saveImage:catalog[lang].saveImage,picture:catalog[lang].picture,shelf:catalog[lang].shelf,presetPrivacy:w?catalog[lang].presetPrivacy:undefined,embed:asset('/assets/wheels/'+lang+'.html')+'#'+(slug||'names')};
    const controls=toolbar(lang,wheels,selected,home);
    h=h.replace('</head>',tag('<link rel="stylesheet" href="'+asset('/assets/css/wheel-library.css')+'">')+'</head>')
      .replace('<section id="roulette"',s=>tag(controls)+s)
      .replace('<script src="/assets/js/pick-wheel.js',s=>tag('<script type="application/json" id="wc-data">'+json(data)+'</script><script src="'+asset('/assets/js/wheel-library.js')+'"></script>')+s);
    assert(h.includes('id="wc-tools"')&&h.includes('id="wc-data"'));
    return require('./wheel-custom').add(h,lang,slug);
  }
  widget(lang,wheels,clean);
  wheels.forEach((w,i)=>write(base+w.slug+'/',make(i)));
  return make(-1);
}
function widget(lang,wheels,html){
  const copy=JSON.parse(html.match(/id="rp-copy">([\s\S]*?)<\/script>/)[1]);
  const sample=require('./wheel-ui-copy.json')[lang].sample;
  const data={base:prefix(lang),spin:copy.spinButtonLabel,trial:copy.trial[0],again:copy.revealSpin,
    items:{names:{name:catalog[lang].ui[15],list:sample},...Object.fromEntries(wheels.map(w=>[w.slug,{name:w.name,list:w.sets[0],
      variants:w.sets.slice(1).map((list,i)=>({list,title:w.titles[i+1]})),colors:w.colors,exclude:w.exclude}]))}};
  const h='<!doctype html><html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Randomly Pick</title><link rel="stylesheet" href="'+asset('/assets/css/wheel-embed.css')+'"></head><body>'+
    '<h1></h1><button id="roll" type="button"><canvas width="800" height="800"></canvas><span></span></button><output aria-live="polite"></output><a target="_blank" rel="noopener noreferrer">Randomly Pick ↗</a>'+
    '<script type="application/json" id="public-wheels">'+json(data)+'</script><script src="'+asset('/assets/js/random.js')+'"></script><script src="'+asset('/assets/js/wheel-prompt.js')+'"></script><script src="'+asset('/assets/js/ticket-range.js')+'"></script><script src="'+asset('/assets/js/wheel-embed.js')+'"></script></body></html>\n';
  const dest=path.join(__dirname,'../assets/wheels',lang+'.html');
  if(fs.existsSync(dest)&&fs.readFileSync(dest,'utf8').replace(/\r\n/g,'\n')===h)return;
  if(process.argv.includes('--check'))throw Error('Rebuild widget '+lang);
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,h);
}
module.exports={build,datasets};
