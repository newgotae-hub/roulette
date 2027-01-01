'use strict';
// node scripts/check-wheel-library.js — check the shipped pages, not just the source dictionaries.
const fs=require('node:fs'),A=require('node:assert/strict');
const {ALL_LOCALES}=require('./legal-shared');
const {asset,prefix,esc}=require('./event-page');
const routes=require('./wheel-routes.json');
const words=require('./wheel-catalog.json');
const read=file=>fs.readFileSync(file,'utf8');
const origin='https://randomly-pick.com';
function data(html,id){
  const marker='id="'+id+'">';
  A.equal(html.split(marker).length,2,id);
  return JSON.parse(html.split(marker)[1].split('</script>')[0]);
}
// A manual copy of a public set must never gain the "replace on paste"
// or "show on image" defaults. Exercise the actual chooser and sync code.
{
  const lib=read('assets/js/wheel-library.js');
  const between=(start,end)=>{
    const a=lib.indexOf(start),b=lib.indexOf(end,a+1);
    A.ok(a>=0&&b>a,start);return lib.slice(a,b);
  };
  // Both missing means a new name. All other comparisons must include
  // style as well as payload, even for writes in the same millisecond.
  const same=require('node:vm').runInNewContext(between('    const current=(a,b)=>', '    function changed(')+'\ncurrent');
  const saved={title:'Class A',list:'A,B',updated:101,appearance:{background:1}};
  A.equal(same(undefined,undefined),true);
  A.equal(same(undefined,saved),false);
  A.equal(same(saved,undefined),false);
  A.equal(same(saved,JSON.parse(JSON.stringify(saved))),true);
  A.equal(same({...saved,appearance:undefined},{...saved,appearance:undefined}),true);
  for(const change of [{title:'Class B'},{list:'B,A'},{updated:102},{appearance:{background:2}}]){
    A.equal(same(saved,{...saved,...change}),false);
  }
  A.equal(lib.match(/if\(!current\(/g)?.length,3,'open, delete and overwrite all check the version');
  const w={sets:[[1,2],[1,2,3],[4,5,6]].map(list=>list.map(String)),exclude:false};
  const roster={dataset:{}};
  let names=[];
  const flow=require('node:vm').runInNewContext([
    'let sharedIndex=0;',
    between('    let publicIndex=', '    const confirmReplace='),
    between('    function sync(names','    function updateLinks('),
    between('    function choose(i,','    const countries='),
    '({choose,sync,pristine,shared:()=>sharedIndex})'
  ].join('\n'),{w,roster,note:{},lead:'',defaultList:'',variant:null,countryOdds:null,
    read:()=>({names,history:[],settings:{}}),apply:data=>{names=data.names.slice()},
    updateLinks(){},absentCount:()=>0});
  for(let i=0;i<w.sets.length;i++){
    flow.choose(i);
    A.equal(flow.pristine(),true);A.equal(flow.shared(),i);A.equal(roster.dataset.example,'1');
    const previous=names;names=names.slice();flow.sync(names,previous);
    A.equal(flow.pristine(),true);A.equal(flow.shared(),i);
    names=w.sets[i].slice();flow.sync(names);
    A.equal(flow.pristine(),false);A.equal(flow.shared(),0);A.equal(roster.dataset.example,undefined);
  }
}
// Build a share draft directly from a saved wheel, without the active editor,
// then check that private labels and stored draw records cannot be inherited.
{
  const source=read('assets/js/wheel-design.js'),RPWheelFile=require('../assets/js/wheel-file');
  const a=source.indexOf('  function shareSaved('),b=source.indexOf('  function edit(',a);
  A.ok(a>0&&b>a);
  const RPInvite=require('../assets/js/wheel-invite');
  let draft=null;
  const share=require('node:vm').runInNewContext(source.slice(a,b)+'\nshareSaved',{RPWheelFile,RPInvite,edit:v=>draft=v});
  const names=['05','A B','05'],settings={seconds:5,palette:3,duplicates:true,exclude:false};
  const list=RPWheelFile.pack({names,settings,history:[{name:'A B',time:'09:40'}]},true);
  const style={heading:false,tone:2,background:1,confetti:false};
  const hidden='Private filing label';
  for(const appearance of [undefined,style,{...style,heading:1},{...style,heading:true,tone:9},{...style,heading:true}]){
    const ok=()=>true,changed=()=>{};
    share({title:hidden,list,appearance},ok,changed);
    A.deepEqual(draft.names,names);A.deepEqual(draft.settings,settings);
    A.equal(draft.stillCurrent,ok);A.equal(draft.onStale,changed);
    A.ok(!('history' in draft)&&!JSON.stringify(draft).includes('09:40'));
    const visible=appearance?.heading===true&&appearance.tone===2;
    A.equal(draft.prefs.title,visible?hidden:'');
    const payload={...draft.prefs,names:draft.names,settings:draft.settings};
    A.equal(RPInvite.decode(RPInvite.encode(payload,true)).title,visible?hidden:'');
    const privateDraft=RPInvite.decode(RPInvite.encode(payload,false));
    A.equal(privateDraft.title,'');A.deepEqual(privateDraft.names,[]);
  }
}
let count=0,sets=0;
const widgetJS=read('assets/js/wheel-embed.js');
A.ok(!/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|postMessage|gtag|dataLayer)\b/.test(widgetJS));
A.ok(!/\b(?:fetch|XMLHttpRequest|sendBeacon|postMessage|gtag|dataLayer)\b/.test(read('assets/js/wheel-library.js')));
A.ok(!/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|postMessage|gtag|dataLayer)\b/.test(read('assets/js/wheel-countries.js')));
new (require('node:vm').Script)(read('assets/js/wheel-countries.js'));
const prompts=read('assets/js/wheel-prompt.js');
new (require('node:vm').Script)(prompts);
A.ok(!/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|postMessage|gtag|dataLayer)\b/.test(prompts));
const challenge=read('assets/js/wheel-challenge.js');
new (require('node:vm').Script)(challenge);
A.ok(!/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|postMessage|gtag|dataLayer|Math\.random|RLTRandom)\b/.test(challenge));
const planner=read('assets/js/wheel-week.js');
new (require('node:vm').Script)(planner);
A.ok(!/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|postMessage|gtag|dataLayer|Math\.random)\b/.test(planner));
// A failed wheel request must not break independent tools or static guidance.
for(const script of [challenge,planner]){
  const absent=['participant-list','spin-button','rp-award','rp-round','rp-step','rp-step-winner'];
  const missing={document:{getElementById:id=>absent.includes(id)?null:{}}};
  new (require('node:vm').Script)(script).runInNewContext(missing);
}
const share=read('assets/js/pick-share.js'),router=read('assets/js/pick-language.js');
const stamps=JSON.parse(share.split('/* qr-versions */')[1].split('/* /qr-versions */')[0]);
A.ok(router.includes(asset('/assets/js/pick-share.js')));
A.ok(router.includes(asset('/assets/css/pick-share.css')));
A.ok(share.includes(asset('/assets/js/wheel-qr.js').replace('/assets/js/','./')));
A.ok(!/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|postMessage|gtag|dataLayer)\b/.test(read('assets/js/wheel-qr.js')));
for(const lang of ALL_LOCALES){
  const base=prefix(lang),seen=new Set(),descriptions=new Set();
  const qrFile='/assets/public-qr/'+lang+'.json',codes=JSON.parse(read('.'+qrFile));
  A.equal(asset(qrFile),qrFile+'?v='+stamps[lang]);
  const frame='/assets/wheels/'+lang+'.html';
  const widget=read('.'+frame),publicWheels=data(widget,'public-wheels');
  A.equal(publicWheels.base,base);
  A.ok(widget.includes(asset('/assets/js/wheel-prompt.js')));
  A.ok(widget.includes(asset('/assets/js/ticket-range.js')));
  A.ok(widget.includes('content="noindex"'));
  A.ok(!/(analytics|adsbygoogle|third-party-loader|pick-language|<input|<textarea)/i.test(widget));
  A.equal(Object.keys(publicWheels.items).length,8);
  A.equal(publicWheels.items.names.list.length,8);
  for(const suffix of ['',...routes]){
    const route=base+(suffix?suffix+'/':''),html=read('.'+route+'index.html');
    const config=data(html,'wc-data'),copy=data(html,'rp-copy'),publicWheel=publicWheels.items[suffix||'names'];
    if(lang==='ar')A.match(html,/<html\b[^>]*\bdir="rtl"/,route);
    if(lang==='ar'&&['number-wheel','student-picker'].includes(suffix))A.ok(html.includes('<option value="0" dir="ltr">'),route);
    A.ok(html.includes('rel="canonical" href="'+origin+route+'"'),route);
    A.ok(html.includes('data-clarity-mask="true"'),route);
    A.equal(config.embed,asset(frame)+'#'+(suffix||'names'));
    A.deepEqual(config.terms,words[lang].terms);
    A.equal(config.saveImage,words[lang].saveImage);A.match(config.saveImage,/PNG/);
    A.deepEqual(config.picture,words[lang].picture);A.ok(config.picture.length===3&&config.picture.every(s=>s.trim()));
    A.deepEqual(config.shelf,words[lang].shelf);A.ok(config.shelf.length===4&&config.shelf.every(s=>s.trim()));
    A.equal(config.lang,lang);A.ok(codes['/'+(suffix?suffix+'/':'')]);
    for(const name of ['wheel-library','pick-wheel','wheel-file']){
      A.ok(html.includes(asset('/assets/js/'+name+'.js')),route+' '+name);
    }
    for(const file of ['/assets/js/wheel-challenge.js','/assets/css/wheel-challenge.css','/assets/js/wheel-prompt.js'])A.equal(html.includes(asset(file)),suffix==='challenge-wheel',route);
    const ui=require('./wheel-ui-copy.json')[lang];
    const homeNames=require('./large-wheel-copy.json')[lang].names;
    A.equal(homeNames.length,12,route+' full home sample');
    A.deepEqual(homeNames.slice(0,8),ui.sample,route+' original names in order');
    A.deepEqual(copy.dial,suffix?ui:{...ui,sample:homeNames},route+' wheel UI');
    A.deepEqual(ui.sample,publicWheels.items.names.list,route+' wheel samples');
    A.ok(ui.excludeTicket?.trim()&&ui.excludeTicket!==copy.autoExcludeLabel,route);
    A.ok(ui.rangePrivacy.trim()&&ui.keepDraw.trim(),route+' number links');
    A.ok(ui.remaining.includes('{count}')&&ui.repeats.every(t=>t.includes('#')),route);
    const {people,items}=require('./wheel-count-copy.json')[lang];
    const expected=suffix&&suffix!=='student-picker'?{...people,...items}:people;
    for(const [key,value] of Object.entries(expected)){
      A.ok(value.trim(),lang+' '+key);
      A.equal(copy.series[key],value,route+' '+key);
    }
    for(const key of ['cap','fix','drawCount'])A.equal(copy.series[key].split('{n}').length,2,route+' '+key);
    A.ok(copy.series.weightedRule.trim()&&copy.series.rule!==copy.series.weightedRule,route);
    if(lang!=='en')A.notEqual(copy.allowDuplicatesLabel,'Allow duplicates');
    for(const file of ['/assets/js/wheel-countries.js','/assets/css/wheel-countries.css']){
      A.equal(html.includes(asset(file)),suffix==='country-wheel',route+' '+file);
    }
    A.equal(html.includes('id="wc-country-open"'),suffix==='country-wheel');
    A.equal(html.includes('id="wc-attendance"'),suffix==='student-picker');
    for(const file of ['/assets/js/wheel-attendance.js','/assets/css/wheel-attendance.css'])A.equal(html.includes(asset(file)),suffix==='student-picker');
    if(suffix==='student-picker'){
      const roll=words[lang].attendance;
      A.deepEqual(config.wheel.attendance,roll);
      A.ok(roll.length===11&&roll.every(s=>s.trim()),route);
      A.equal(copy.rosterTitle,roll[8]);A.equal(copy.autoExcludeLabel,roll[9]);
      A.ok(html.includes('id="wc-attendance-open"')&&html.includes('id="wc-roll-apply"'),route);
    }
    A.equal(html.includes('id="wc-week"'),suffix==='food-wheel');
    for(const file of ['/assets/js/wheel-week.js','/assets/css/wheel-week.css'])A.equal(html.includes(asset(file)),suffix==='food-wheel');
    if(!suffix){
      for(const slug of routes)A.ok(html.includes('href="'+base+slug+'/"'),slug);
      A.ok(!config.wheel);continue;
    }
    const w=config.wheel;
    A.ok(config.presetPrivacy&&config.presetPrivacy===words[lang].presetPrivacy);
    A.equal(w.slug,suffix);A.equal(publicWheel.name,w.name);A.deepEqual(publicWheel.list,w.sets[0]);
    A.deepEqual(publicWheel.variants,w.sets.slice(1).map((list,i)=>({list,title:w.titles[i+1]})));
    A.equal(publicWheel.exclude,w.exclude);
    A.deepEqual(publicWheel.colors,w.colors);A.equal(w.exclude,suffix==='student-picker');
    A.equal(copy.winner,'{name}');A.equal(copy.historyTitle,config.terms[1]);
    A.equal(copy.heroTitle,w.name);A.ok(!seen.has(w.name));seen.add(w.name);
    A.ok(!descriptions.has(w.tip));descriptions.add(w.tip);
    A.ok(w.sets.length>=2);A.equal(w.titles.length,w.sets.length);
    for(const pool of w.sets){
      A.equal(new Set(pool).size,pool.length,route);
      A.ok(pool.every(n=>n&&n.trim()===n&&!/[\r\n]/.test(n)));
      sets++;
    }
    if(w.colors)A.ok(Object.values(w.colors).every(hex=>/^#[A-F0-9]{6}$/.test(hex)));
    A.ok(html.includes('href="'+base+'weighted-wheel/"'),route);
    const guide=suffix==='number-wheel'?words[lang].numberGuide:suffix==='yes-no-wheel'?words[lang].binaryGuide:null;
    const target=guide?guide[0]:words[lang].searchTitles[routes.indexOf(suffix)-2]||w.name;
    if(guide){
      // Check the exact visible example once, including bidi isolation for
      // the number range. A match in embedded JSON cannot satisfy the gate.
      let example=esc(guide[1]);
      if(suffix==='number-wheel'){
        A.equal(example.split('012, 020-022').length,2,route+' range');
        example=example.replace('012, 020-022','<bdi dir="ltr">012, 020-022</bdi>');
      }
      A.equal(html.split('<p>'+example+'</p>').length,2,route+' visible example');
      A.ok(html.includes(words[lang].binaryGuide[2]),route);
      A.equal(html.split('data-wc-apply=').length,w.sets.length+1);
      for(const pool of w.sets)A.ok(html.includes('dir="ltr">'+(pool.length===2?'50%':'1 / '+pool.length)+'</bdi>'),route);
    }
    if(suffix==='number-wheel'){
      A.ok(w.tip.includes(require('./wheel-number-copy.json')[lang][0]),route);
    }
    A.equal(html.match(/<title[^>]*>(.*?)<\/title>/)[1],target+' | Randomly Pick',route);
    A.equal(html.split('class="wc-reference"').length,2);
    A.ok(html.indexOf('data-ad-after')<html.indexOf('class="wc-reference"'));
    A.ok(html.includes('data-adsense-content="wheel" data-ad-after'));
    if(routes.indexOf(suffix)>=2)A.ok(html.includes(words[lang].examples[routes.indexOf(suffix)-2]),route);
    A.equal(copy.title,target+' | Randomly Pick',route);
    if(suffix==='color-wheel'){
      A.ok(html.includes(asset('/assets/js/wheel-spectrum.js'))&&html.includes(asset('/assets/css/wheel-spectrum.css')));
      A.equal(html.split('class="wc-tone"').length,6);
      const {label,manual}=words[lang].colorTable;
      A.ok(html.includes('id="wc-color-from-list"')&&html.includes('hidden>'+label+'</button>')&&html.includes('data-manual="'+manual+'"'),route);
      A.equal(html.split('class="wc-color-item"').length,13);
      A.equal(html.split('data-color="').length,25);
      for(const name of w.sets[0]){
        const hex=w.colors[name],n=parseInt(hex.slice(1),16),rgb=[n>>16,n>>8&255,n&255].join(', ');
        A.ok(html.includes('<bdi>'+name+'</bdi></b><bdi dir="ltr" data-color="hex">'+hex+'</bdi><bdi dir="ltr" data-color="rgb">rgb('+rgb+')</bdi>'),route+' '+name);
      }
      for(const label of words[lang].spectrum)A.ok(label.trim().length&&html.includes(label),route+' '+label);
      A.equal(copy.heroSubtitle,w.tip);A.ok(w.tip.includes('HEX'));
      A.ok(html.includes('id="wc-color-open"')&&html.includes('id="wc-spectrum"'));
    }else A.ok(!html.includes('wheel-spectrum.')&&!html.includes('id="wc-color-open"'));
    if(suffix==='challenge-wheel'){
      const {topics,act,draw,clock}=words[lang].guess;
      A.deepEqual(w.clock,clock);A.ok(clock.length===8&&clock.every(c=>c.trim()));
      A.deepEqual(w.titles.slice(3),topics);
      A.deepEqual(w.sets.map(s=>s.length),[12,6,6,12,12]);
      A.deepEqual(w.sets[0],[...w.sets[1],...w.sets[2]]);
      A.deepEqual(w.sets.slice(3),[act,draw]);
      A.equal(new Set(w.sets.flat()).size,36);
      A.equal(html.split('data-wc-apply=').length,5);
      A.ok(html.indexOf('wheel-challenge.js')>html.indexOf('pick-wheel.js'));
      A.ok(w.tip.includes('30')&&w.tip.includes('60'));
    }
    if(suffix==='food-wheel'){
      A.deepEqual(w.week,words[lang].week);A.ok(w.week.length===8&&w.week.every(s=>s.trim()));
      A.ok(html.includes('id="wc-week-open"')&&html.includes(words[lang].weekExample),route);
      A.ok(html.indexOf('wheel-week.js')>html.indexOf('pick-wheel.js'),route);
      A.deepEqual(w.sets.map(pool=>pool.length),[6,6,12,6,18]);
      const {lunch,label,entry}=words[lang].dinner;
      A.deepEqual(w.titles.slice(0,4),[lunch+' A',lunch+' B',lunch+' (12)',label+' (6)']);
      A.ok(entry.includes(lang==='ko'?'엑셀':'Excel'),route);A.equal(copy.textareaPlaceholder,entry);
      A.ok(!html.includes('(6) <bdi>(6)</bdi>'),route);
      for(const i of [0,1,3])A.ok(html.includes('data-wc-apply="'+i+'"'),route);
      A.deepEqual(w.sets[2],[...w.sets[0],...w.sets[1]]);
      A.deepEqual(w.sets[4],[...w.sets[2],...w.sets[3]]);
    }
    if(suffix==='country-wheel'){
      A.deepEqual(w.filter,words[lang].countryPicker);A.ok(w.filter.length===7&&w.filter.every(s=>s.trim()));
      A.ok(html.indexOf('wheel-countries.js')<html.indexOf('pick-wheel.js'));
      A.equal(copy.heroSubtitle,w.tip);A.ok(w.tip.includes('195'));
      A.equal(new Set(Object.values(w.codes)).size,195);
      A.ok(w.sets[0].every(name=>/^[A-Z]{2}$/.test(w.codes[name])));
      A.equal(w.sets[0].length,195);A.deepEqual(w.sets.slice(1).flat().sort(),w.sets[0].slice().sort());
    }
    count++;
  }
}
A.equal(count,126);
console.log({languages:ALL_LOCALES.length,wheels:count,sets,widgets:ALL_LOCALES.length});
