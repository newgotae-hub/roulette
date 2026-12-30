'use strict';
// Execute the real routing + GA snippets against every sitemap URL without sending hits.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const js = name => new vm.Script(read('assets/js/' + name + '.js'), {filename: name});
const route = js('pick-language'), analytics = js('pick-analytics');
const id = 'G-9415RVEK2W';
function visit(url, lang, opts = {}) {
  const scripts = [], listeners = {}, bindings = new Map();
  // The loader and the installed script can listen to the same signal at once.
  function add(name,fn,options){
    const handlers=bindings.get(name)||new Map();
    handlers.set(fn,!!options?.once);
    bindings.set(name,handlers);
    listeners[name]=arg=>{
      for(const [callback,once] of [...handlers]){
        if(!handlers.has(callback))continue;
        if(once)remove(name,callback);
        callback(arg);
      }
    };
  }
  function remove(name,fn){
    const handlers=bindings.get(name);
    handlers?.delete(fn);
    if(!handlers?.size){bindings.delete(name);delete listeners[name]}
  }
  let loader, gaTag, pageshow;
  const attributes = new Map();
  const document = {
    visibilityState:opts.hidden?'hidden':'visible',
    prerendering: !!opts.prerendering,
    documentElement: {lang,
      getAttribute: key => attributes.get(key) ?? null,
      setAttribute: (key,value) => attributes.set(key,String(value)),
      removeAttribute: key => attributes.delete(key)
    },
    body: {getAttribute: key => key==='data-clarity-mask'&&!opts.unmasked?'true':null},
    head: {appendChild: element => {
      scripts.push(element.src);
      if(element.src.endsWith('/gtag/js?id='+id))gaTag=element;
      if(element.src.startsWith('/assets/js/pick-analytics.js?'))loader=element;
    }},
    referrer: opts.direct ? '' : 'https://example.org/private?name=PRIVATE',
    createElement: () => ({}),
    querySelector: selector => scripts.some(src => selector.includes(src)),
    addEventListener:add,
    removeEventListener:remove
  };
  const context = vm.createContext({
    document, URL, location: new URL(url), navigator: {languages:[lang], ...opts},
    addEventListener:(n,fn)=>{if(n==='pageshow')pageshow=fn},
    Date:opts.clock?class extends Date {static now(){return opts.clock()}}:Date,
    localStorage: opts.storage||{getItem: key => key === 'rlt-lang' ? opts.saved : null},
    performance: {getEntriesByType: () => [{type:'navigate'}]}
  });
  context.window = context;
  context.location.replace = next => {context.redirected = next;};
  route.runInContext(context);
  if (scripts.includes('/assets/js/pick-analytics.js?v=event18')) {
    const poison=new Proxy({},{get(){throw Error('Read a private early event')}});
    for (const key of opts.early || []) {
      listeners[key](poison);
      listeners[key]?.(poison); // A once-only early listener may already have been removed.
    }
    if(opts.clearMarker)context.location.hash='';
    document.currentScript=loader;
    analytics.runInContext(context);
    loader.onload?.();
    assert.equal(loader.rpSeen,undefined);
    delete document.currentScript;
    analytics.runInContext(context);
  }
  return {loaded:gaTag?.onload, pageshow:e=>pageshow?.(e), context, scripts, queue: context.dataLayer || [], listeners, redirected: context.redirected};
}
const wheels=require('./wheel-routes.json'), additions=wheels.length*18;
let purpose=0,starts=0,handoffs=0;
let milestones = 0, games = 0, teams = 0, seating = 0, brackets = 0, leagues = 0, bingo = 0, talks = 0, weighted = 0, jobs = 0, pools = 0, raffles = 0, boards = 0, legacy = 0, other = 0;
const xml = read('sitemap-main.xml') + read('sitemap-locales.xml');
for (const [,url] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const file = new URL(url).pathname.slice(1) + 'index.html';
  const html = read(file);
  const lang = html.match(/<html lang="([^"]+)"/)[1];
  const page = file.replace(/index\.html$/, '').slice(lang === 'ko' ? 0 : lang.length + 1);
  const {scripts, queue, listeners} = visit(url + '?name=PRIVATE#PRIVATE', lang);
  const old = /^(?:(?:luckydraw|ladder|coinflip|dice)\/)?$/.test(page);
  const purposeWheel=wheels.some(s=>page===s+'/');
  if (!old && !purposeWheel && !/^(games|party|seating-chart|bracket-maker|round-robin|bingo-card-generator|presentation-order|weighted-wheel|classroom-jobs|group-stage|raffle-tickets|team-scoreboard|team-generator|pinball-picker|random-group-game|duck-race|random-order|circle-escape|marble-race)\//.test(page)) {
    assert.equal(scripts.length, 0, file);
    assert(!html.includes(id),file);
    other++;
    continue;
  }
  assert(html.includes('/assets/js/pick-language.js'), file);
  assert(!html.includes(id), 'Duplicate GA tag: ' + file);
  assert.equal(scripts.filter(s => s.endsWith(id)).length, 1, file);
  assert.equal(queue.length, 2, file);
  assert.equal(queue[1][0], 'config');
  assert.equal(queue[1][1], id);
  assert.equal(queue[1][2].page_location, url);
  if (/^(party|pinball-picker|random-group-game|duck-race|random-order|circle-escape|marble-race)\/$/.test(page)) {
    for (const mode of ['bus','market','orbit','bridge','race','marble','PRIVATE']) {
      for (const action of ['start','complete','replay','PRIVATE']) {
        listeners['rp:round']({detail:{mode,action,name:'PRIVATE',result:'PRIVATE'}});
      }
    }
    assert.equal(queue.length, 20);
  } else if (page !== 'games/' && page.startsWith('games/')) {
    assert(/<main class="[^"]*pg-main/.test(html),file);
    const click = {type:'click',isTrusted:true,target:{closest: selector => selector.startsWith('main')}};
    listeners.click({...click,isTrusted:false});
    listeners.click(click);
    listeners.click?.(click);
    assert.equal(queue.length, 3);
    assert.equal(queue[2][1], 'game_interaction');
  } else if (page!=='games/') {
    const signal=page==='coinflip/'?'rp:coin-result':page==='dice/'?'rp:dice-result':'rp:tool-result';
    const group=page?page.slice(0,-1):'wheel';
    assert.equal(typeof listeners[signal],'function',file);
    // This signal is only a milestone. An event object must never be inspected.
    const poison=new Proxy({},{get(){throw Error('Result payload exposed '+file)}});
    const declined=visit(url,lang,{unmasked:true});
    declined.context['ga-disable-'+id]=true;
    declined.listeners[signal](poison);
    assert.equal(declined.queue.length,2);
    for(let i=0;i<5;i++)listeners[signal](poison);
    assert.equal(queue.length,3,file);
    const a=queue[2];
    assert.deepEqual([a[0],a[1]],['event','tool_result']);
    assert.equal(a.length,3);
    assert.deepEqual({...a[2]},{send_to:id,content_group:group});
    assert.equal(visit(url,lang,{globalPrivacyControl:true}).scripts.length,0);
    assert.equal(visit(url+'?qa=1',lang).scripts.length,0);
    assert.equal(visit(url+'?qa_headless=1',lang).scripts.length,0);
    assert.equal(visit(url.replace('https://randomly-pick.com','http://127.0.0.1:48871'),lang).scripts.length,0);
    const tool=purposeWheel?'wheel/':page||'wheel/';
    if(page==='dice/'){
      assert.ok(html.includes('/assets/js/dice-roll.js?v='),file);
      assert.equal(read('assets/js/dice-roll.js').split("CustomEvent('"+signal+"'").length,2,file);
    }else if(page==='coinflip/'){
      assert.ok(html.includes('/assets/js/coin-flip.js?v='),file);
      assert.equal(read('assets/js/coin-flip.js').split("CustomEvent('"+signal+"'").length,2,file);
    }else{
      const module={
        'wheel/':'pick-wheel','team-generator/':'team-generator','luckydraw/':'lotto','ladder/':'ladder',
        'seating-chart/':'pick-seating','bracket-maker/':'pick-bracket','round-robin/':'pick-league','group-stage/':'pick-pools',
        'presentation-order/':'pick-presentation','bingo-card-generator/':'pick-bingo','weighted-wheel/':'pick-weighted',
        'classroom-jobs/':'pick-jobs','raffle-tickets/':'pick-raffle','team-scoreboard/':'pick-scoreboard'
      }[tool];
      assert(module,file);
      assert(html.includes('/assets/js/'+module+'.js'),file);
      const src=read('assets/js/'+module+'.js');
      assert.ok(src.includes("new Event('rp:tool-result')"),module);
      assert.equal(src.match(/rp:tool-result/g).length,src.split("new Event('rp:tool-result')").length-1);
    }
    const acceptsList=!['ladder/','dice/','coinflip/','bingo-card-generator/'].includes(page);
    const keys=[['rp:tool-start','tool_start']];
    if(acceptsList)keys.unshift(['rp:tool-handoff','tool_handoff']);
    else assert.equal(listeners['rp:tool-handoff'],undefined,file);
    const source=page==='coinflip/'?read('assets/js/coin-flip.js'):read('assets/js/'+({
      'wheel':'pick-wheel','team-generator':'team-generator','luckydraw':'lotto','ladder':'ladder','dice':'dice-roll',
      'seating-chart':'pick-seating','bracket-maker':'pick-bracket','round-robin':'pick-league','group-stage':'pick-pools',
      'presentation-order':'pick-presentation','bingo-card-generator':'pick-bingo','weighted-wheel':'pick-weighted',
      'classroom-jobs':'pick-jobs','raffle-tickets':'pick-raffle','team-scoreboard':'pick-scoreboard'
    })[purposeWheel?'wheel':group]+'.js');
    for(const [key,name] of keys){
      assert.ok(source.includes("new Event('"+key+"')"),file+' no action '+key);
      assert.equal(typeof listeners[key],'function',key+' '+file);
      const before=queue.length;
      for(let j=0;j<5;j++)listeners[key](poison);
      assert.equal(queue.length,before+1,file);
      assert.deepEqual(JSON.parse(JSON.stringify([...queue[before]])),['event',name,{send_to:id,content_group:group}],file);
      declined.listeners[key](poison);
      assert.equal(declined.queue.length,2,file);
    }
    // Simulate the tool receiving data before the asynchronous module loads.
    const actions=keys.concat([[signal,'tool_result']]);
    const race=visit(url+'?customer=PRIVATE#PRIVATE',lang,{early:actions.map(([k])=>k)});
    for(const [key] of actions)race.listeners[key](poison);
    assert.deepEqual(Array.from(race.queue).slice(2).map(q=>q[1]),actions.map(([,name])=>name),file);
    assert.ok(!JSON.stringify(race.queue).includes('PRIVATE'),file);
    assert.equal(race.context.document.currentScript,undefined,file);
    const gpc=visit(url,lang);
    const before=gpc.queue.length;
    gpc.context.navigator.globalPrivacyControl=true;
    for(const [key] of actions)gpc.listeners[key](poison);
    assert.equal(gpc.queue.length,before,file);
    starts++;if(acceptsList)handoffs++;
    milestones++;
  }
  assert(!JSON.stringify(queue).includes('PRIVATE'));
  assert(!html.includes('GTM-P4JDC9CR')&&!html.includes('googletagmanager.com/gtag/'),file);
  if (old || page === 'team-generator/') {
    assert(/<body[^>]*data-clarity-mask="true"/.test(html),file);
    const plain=visit(url,lang);
    assert.equal(plain.scripts.filter(x=>x.includes('/gtm.js?')).length,1,file);
    assert.equal(plain.scripts.filter(x=>x.endsWith(id)).length,1,file);
    assert.equal(plain.queue.filter(x=>x[0]==='config').length,1,file);
    assert.equal(plain.queue[1][2].page_referrer,'https://example.org/');
    assert(!visit(url,lang,{unmasked:true}).scripts.some(x=>x.includes('/gtm.js?')));
    for(const address of [url.replace('https://randomly-pick.com','http://127.0.0.1:8080'),url+'?qa=1',url+'?qa_headless=1']){
      assert.equal(visit(address,lang).scripts.length,0,address);
    }
    assert.equal(visit(url,lang,{globalPrivacyControl:true}).scripts.length,0);
  }
  if(purposeWheel)purpose++;
  else if(old)legacy++;
  else if (page === 'team-generator/') teams++; else if (page === 'seating-chart/') seating++; else if (page === 'bracket-maker/') brackets++; else if (page === 'round-robin/') leagues++; else if (page === 'bingo-card-generator/') bingo++; else if (page === 'presentation-order/') talks++; else if (page === 'weighted-wheel/') weighted++; else if (page === 'classroom-jobs/') jobs++; else if (page === 'group-stage/') pools++; else if (page === 'raffle-tickets/') raffles++; else if (page === 'team-scoreboard/') boards++; else games++;
}
assert.deepEqual([games,teams,seating,brackets,leagues,bingo,talks,weighted,jobs,pools,raffles,boards,legacy,other],[396,18,18,18,18,18,18,18,18,18,18,18,90,216]);
const prod = 'https://randomly-pick.com/party/';
assert.equal(visit(prod, 'ko', {globalPrivacyControl:true}).queue.length,0);
assert.equal(visit('http://localhost:8080/party/', 'ko').queue.length,0);
const redirect = visit(prod + '?lang=en','ko');
assert(redirect.redirected && !redirect.queue.length);
assert.equal(purpose,additions);
assert.equal(milestones,288+additions);
assert.equal(starts,288+additions);
assert.equal(handoffs,216+additions);
console.log({starts,handoffs});
console.log({milestones,games,teams,seating,brackets,leagues,bingo,talks,weighted,jobs,pools,raffles,boards,legacy,other});

for(const locale of require('./legal-shared').ALL_LOCALES){
  const page=read((locale==='ko'?'':locale+'/')+'privacy/index.html').replace(/\r\n/g,'\n');
  const message=require('./clarity-notice').notice(locale);
  assert.equal(page.split(message).length,2,'Missing milestone notice '+locale);
}
const home='https://randomly-pick.com/';
for(const languages of [['en-US'],['ja-JP'],['de'],['ko'],[]]){
  const fresh=visit(home,'ko',{languages,direct:true});
  assert(!fresh.redirected,'Browser language must not redirect the Korean home');
  const root=fresh.context.document.documentElement;
  const pending=()=>root.getAttribute('data-rp-hint-pending');
  assert.equal(pending(),languages[0]==='ko'?null:'','Reserve a row only for a language offer');
  if(languages[0]!=='ko')assert(fresh.listeners.DOMContentLoaded,'Offer language choice');
  fresh.listeners.DOMContentLoaded?.();
  assert.equal(pending(),null,'Release reserved space even without an available menu');
}
assert.equal(visit(home,'ko',{direct:true,saved:'en'}).redirected,home+'en/');
assert(!visit(home,'ko',{saved:'en'}).redirected);
assert(!visit(home+'ja/','ja',{direct:true,saved:'en'}).redirected);
assert.equal(visit(home+'?lang=fr','ko',{direct:true,saved:'en'}).redirected,home+'fr/');

const sharedHome=visit(home+'#rp-open','ko',{direct:true,saved:'en',clearMarker:true});
assert(!sharedHome.redirected,'Keep the shared language');
assert(!sharedHome.scripts.some(url=>url.includes('/gtm.js?')),'Do not initialize replay on invite landings');
assert(!JSON.stringify(sharedHome.queue).includes('rp-open'),'Strip invite markers');
// Use a synthetic clock and a GA loader stub. No requests, cookies or real lists.
const minute=60000, day=1440*minute;
let now=1800000000000;
const marker='rp:wheel-activity:v1';
const tracked=['wheel','weighted-wheel',...wheels];
const set=new Map();
const browser={
  getItem(k){if(k==='rlt-lang')return null;assert.equal(k,marker);return set.get(k)??null;},
  setItem(k,v){assert.equal(k,marker);set.set(k,v);}
};
function measure(path,lang='ko',opts={}) {
  const r=visit(home+path,lang,{...opts,storage:opts.storage||browser,clock:()=>now});
  r.loaded?.();
  assert(!JSON.stringify(r.queue).includes('PRIVATE'));
  r.hits=()=>Array.from(r.queue).filter(a=>a[1]==='wheel_visit').map(a=>({...a[2]}));
  return r;
}
let visits=0;
for(const locale of require('./legal-shared').ALL_LOCALES)for(const slug of tracked){
  set.clear();
  const path=(locale==='ko'?'':locale+'/')+(slug==='wheel'?'':slug+'/');
  const url=path+'?roster=PRIVATE#PRIVATE';
  const hit=repeat=>({send_to:id,content_group:slug,rp_wheel_visits:1,rp_wheel_returns:repeat});
  const first=measure(url,locale);
  assert.deepEqual(first.hits(),[hit(0)],url);
  assert.deepEqual(JSON.parse(set.get(marker)),{[slug]:now});
  first.pageshow?.({persisted:true});
  assert.deepEqual(first.hits(),[hit(0)]);
  now+=29*minute;
  const same=measure(slug==='wheel'?'':slug+'/', 'ko');
  assert.deepEqual(same.hits(),[]);
  now+=minute;
  assert.deepEqual(measure(url,locale).hits(),[]);
  now+=30*minute;
  const again=measure(url,locale);
  assert.deepEqual(again.hits(),[hit(1)]);
  now+=90*day;
  again.pageshow({persisted:true});
  assert.deepEqual(again.hits(),[hit(1),hit(1)]);
  now+=90*day+1;
  assert.deepEqual(measure(url,locale).hits(),[hit(0)]);
  visits++;
}
assert.equal(visits,162);set.clear();
for(const url of ['food-wheel/?qa=1','?qa_headless=1','team-generator/','dice/','games/']){
  assert.deepEqual(measure(url).hits(),[]);
}
assert.deepEqual(measure('color-wheel/','ko',{globalPrivacyControl:true}).hits(),[]);
const denied=visit(home,'ko',{storage:browser,clock:()=>now});
denied.context['ga-disable-'+id]=true;denied.loaded();
assert.equal(set.size,0);
const blocked=measure('food-wheel/','ko',{storage:{getItem:()=>null,setItem(){throw Error('blocked')}}});
assert.deepEqual(blocked.hits(),[]);
assert.equal(blocked.queue.length,2);
set.set(marker,JSON.stringify({PRIVATE:now,wheel:now+1,'country-wheel':now-91*day}));
assert.equal(measure('').hits()[0].rp_wheel_returns,0);
assert.deepEqual(JSON.parse(set.get(marker)),{wheel:now});
assert.equal(measure('student-picker/').hits()[0].rp_wheel_returns,0);
now+=31*minute;
const delayed=measure('en/','en',{prerendering:true});
assert.deepEqual(delayed.hits(),[]);
delayed.context.document.prerendering=false;delayed.listeners.prerenderingchange();
assert.equal(delayed.hits()[0].rp_wheel_returns,1);
console.log({wheelVisitPaths:visits,gapMinutes:30,windowDays:90});

const activityCases=[];
for(const locale of require('./legal-shared').ALL_LOCALES){
  const prefix=locale==='ko'?'':locale+'/';
  for(const slug of tracked){
    const url=prefix+(slug==='wheel'?'':slug+'/');
    set.clear();
    const hidden=measure(url,locale,{hidden:true});
    hidden.pageshow({persisted:true});
    assert.deepEqual(hidden.hits(),[],url+' unseen background tab');
    assert.equal(set.size,0);
    now+=31*minute;
    hidden.context.document.visibilityState='visible';
    hidden.listeners.visibilitychange();
    hidden.listeners['rp:tool-start']();
    assert.deepEqual(hidden.hits().map(e=>e.rp_wheel_returns),[0],url+' initial foreground');
    // A passive background completion does not open a new visible visit.
    hidden.context.document.visibilityState='hidden';
    hidden.listeners.visibilitychange();
    now+=31*minute;
    hidden.listeners['rp:tool-result']();
    assert.equal(hidden.hits().length,1);
    hidden.context.document.visibilityState='visible';
    hidden.listeners.visibilitychange();
    hidden.pageshow({persisted:true});
    assert.deepEqual(hidden.hits().map(e=>e.rp_wheel_returns),[0,1],url+' restored tab');
    const signal=slug==='food-wheel'?'rp:wheel-menu':slug==='color-wheel'?'rp:wheel-palette':
      slug==='country-wheel'?'rp:wheel-country':slug==='weighted-wheel'?'rp:wheel-copy-link':'rp:wheel-paste';
    const poison=new Proxy({},{get(){throw Error('Unexpected user data access')}});
    now+=20*minute;hidden.listeners[signal](poison);
    now+=20*minute;hidden.listeners['rp:tool-start'](poison);
    now+=20*minute;hidden.listeners[signal](poison);
    assert.equal(hidden.hits().length,2,url+' active without a 30 minute gap');
    now+=30*minute;hidden.listeners[signal](poison);
    assert.deepEqual(hidden.hits().map(e=>e.rp_wheel_returns),[0,1,1],url+' feature-only return');
    // Visits span tabs. Starts, results and successful actions stay once per document.
    assert.equal(Array.from(hidden.queue).filter(a=>a[0]==='event'&&a[1]!=='wheel_visit').length,3);
    assert.deepEqual(JSON.parse(set.get(marker)),{[slug]:now});
    activityCases.push(url);
  }
}
set.clear();
const noConsent=measure('food-wheel/','ko',{hidden:true});
noConsent.context.document.visibilityState='visible';
noConsent.context['ga-disable-'+id]=true;
noConsent.listeners.visibilitychange();
noConsent.listeners['rp:wheel-menu']();
assert.equal(set.size,0);
assert.equal(noConsent.hits().length,0);
const pending=[];
const active=measure('en/','en',{locks:{request(key,fn){assert.equal(key,marker);pending.push(fn);return Promise.resolve()}}});
active.context.document.visibilityState='hidden';pending.shift()();
assert.equal(set.size,0);
active.context.document.visibilityState='visible';
active.listeners.visibilitychange();pending.shift()();
assert.equal(active.hits().length,1);
console.log({wheelActivityPaths:activityCases.length});


// Model both orders (feature before/after the analytics loader) on every
// localized wheel. A denied or failed operation does not add a queued event.
const features=[
  ["rp:invite-share","wheel_invite_shared","all","wheel-design"],
  ["rp:invite-preview","wheel_invite_preview","all","wheel-design"],
  ["rp:invite-apply","wheel_invite_applied","all","wheel-design"],
  ["rp:invite-result","wheel_result_after_invite","all","wheel-design"],
  ["rp:words-draw","wheel_words_drawn","challenge-wheel","word-picker"],
  ["rp:words-apply","wheel_words_applied","challenge-wheel","word-picker"],
  ["rp:wheel-copy-link","wheel_link_copied","all","pick-share"],
  ["rp:wheel-send-link","wheel_share_handoff","all","pick-share"],
  ["rp:wheel-paste","wheel_list_pasted","all","pick-wheel"],
  ["rp:wheel-save","wheel_list_saved","normal","wheel-library"],
  ["rp:wheel-open","wheel_list_opened","normal","wheel-library"],
  ["rp:wheel-try","wheel_demo_complete","wheel","pick-wheel"],
  ["rp:wheel-menu","wheel_menu_created","food-wheel","wheel-week"],
  ["rp:wheel-copy-menu","wheel_menu_copied","food-wheel","wheel-week"],
  ["rp:wheel-palette","wheel_palette_created","color-wheel","wheel-spectrum"],
  ["rp:wheel-copy-color","wheel_color_copied","color-wheel","wheel-spectrum"],
  ["rp:wheel-country","wheel_countries_applied","country-wheel","wheel-countries"]
];
assert.ok(read("assets/js/pick-weighted.js").includes("if(pasted)document.dispatchEvent(new Event('rp:wheel-paste'))"));
const stopRead=new Proxy({}, {get(){throw Error('Do not inspect the event')}});
let featureChecks=0;
for(const [signal,name,group,source] of features){
  const s=read('assets/js/'+source+'.js');
  assert.equal(s.split(signal).length,2,source+' '+signal);
  assert.ok(s.includes("new Event('"+signal+"')"));
  assert.match(name,/^wheel_[a-z_]{1,34}$/);
}
for(const lang of require('./legal-shared').ALL_LOCALES){
  for(const slug of tracked){
    const prefix=lang==='ko'?'':lang+'/';
    const path=prefix+(slug==='wheel'?'':slug+'/');
    const url=home+path+'?secret=PRIVATE#PRIVATE';
    const expected=features.filter(([,,g])=>g==='all'||g==='normal'&&slug!=='weighted-wheel'||g===slug);
    const ordered=expected.map(([,n])=>n).sort();
    const check=(r)=>{
      for(const [signal,,g] of features){
        const emit=r.listeners[signal];
        assert.equal(!!emit,g==='all'||g==='normal'&&slug!=='weighted-wheel'||g===slug,url);
        if(emit){emit(stopRead);emit(stopRead)}
      }
      const hits=Array.from(r.queue).filter(a=>a[0]==='event');
      assert.deepEqual(hits.map(a=>a[1]).sort(),ordered);
      for(const args of hits){
        assert.equal(args.length,3);
        assert.deepEqual({...args[2]},{send_to:id,content_group:slug});
        featureChecks++;
      }
      assert(!JSON.stringify(r.queue).includes('PRIVATE'));
    };
    check(visit(url,lang));check(visit(url,lang,{early:features.map(([signal])=>signal)}));
    const stopped=visit(url,lang);
    stopped.context['ga-disable-'+id]=true;
    for(const [signal] of expected)stopped.listeners[signal](stopRead);
    assert.equal(stopped.queue.length,2);
    assert.equal(visit(home+path+'?qa=1',lang).queue.length,0);
    assert.equal(visit(url,lang,{globalPrivacyControl:true}).queue.length,0);
  }
}
for(const path of ['luckydraw/','team-generator/','party/','games/','dice/','coinflip/']){
  const r=visit(home+path,'ko');
  for(const [signal] of features)assert.equal(r.listeners[signal],undefined,'wheel event outside a wheel');
}
console.log({wheelFeatureEvents:features.length,featureChecks});
