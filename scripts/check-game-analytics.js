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
  const scripts = [], listeners = {};
  let loader;
  const document = {
    documentElement: {lang, getAttribute: () => null},
    body: {getAttribute: key => key==='data-clarity-mask'&&!opts.unmasked?'true':null},
    head: {appendChild: element => {
      scripts.push(element.src);
      if(element.src.startsWith('/assets/js/pick-analytics.js?'))loader=element;
    }},
    referrer: opts.direct ? '' : 'https://example.org/private?name=PRIVATE',
    createElement: () => ({}),
    querySelector: selector => scripts.some(src => selector.includes(src)),
    addEventListener: (name, fn) => {listeners[name] = fn;},
    removeEventListener: (name,fn) => {if(!fn||listeners[name]===fn)delete listeners[name];}
  };
  const context = vm.createContext({
    document, URL, location: new URL(url), navigator: {languages:[lang], ...opts},
    localStorage: {getItem: key => key === 'rlt-lang' ? opts.saved : null},
    performance: {getEntriesByType: () => [{type:'navigate'}]}
  });
  context.window = context;
  context.location.replace = next => {context.redirected = next;};
  route.runInContext(context);
  if (scripts.includes('/assets/js/pick-analytics.js?v=event13')) {
    const poison=new Proxy({},{get(){throw Error('Read a private early event')}});
    for (const key of opts.early || []) {
      listeners[key](poison);
      listeners[key](poison);
    }
    document.currentScript=loader;
    analytics.runInContext(context);
    loader.onload?.();
    assert.equal(loader.rpSeen,undefined);
    delete document.currentScript;
    analytics.runInContext(context);
  }
  return {context, scripts, queue: context.dataLayer || [], listeners, redirected: context.redirected};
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
  if(languages[0]!=='ko')assert(fresh.listeners.DOMContentLoaded,'Offer language choice');
}
assert.equal(visit(home,'ko',{direct:true,saved:'en'}).redirected,home+'en/');
assert(!visit(home,'ko',{saved:'en'}).redirected);
assert(!visit(home+'ja/','ja',{direct:true,saved:'en'}).redirected);
assert.equal(visit(home+'?lang=fr','ko',{direct:true,saved:'en'}).redirected,home+'fr/');
