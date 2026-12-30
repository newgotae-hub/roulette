'use strict';
// Only deliberate public snapshots can include entries or a title. Results
// must never appear, even when an older caller passes an entire wheel state.
const fs=require('node:fs'),A=require('node:assert/strict'),vm=require('node:vm');
const {encode,decode}=require('../assets/js/wheel-invite');
const {ALL_LOCALES}=require('./legal-shared');
const routes=['',...require('./wheel-routes.json')];
const design=require('./wheel-design.json'),privacy=require('./wheel-privacy.json');
const {asset,esc}=require('./event-page');
const catalog=require('./wheel-catalog.json');
const read=file=>fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const names=['Cup 🍵','잔','잔','0007','漢字','<b>','باب'];
const example={title:'Class 3',names,background:2,tone:1,confetti:true,
  settings:{seconds:10,palette:4,duplicates:true,exclude:true}};
const history=[{name:'DO-NOT-SHARE'}],state={...example,history,seed:42,lastDraw:8};
const secret=encode(state,true);
const settings=encode(state);
A.deepEqual(decode(secret),example);
A.deepEqual(decode(settings),{...example,title:'',names:[]});
for(const arg of [undefined,false,1,{},'true'])A.equal(encode(state,arg),settings);
A.ok(!Buffer.from(secret.slice(5),'base64url').toString().includes(history[0].name));
A.deepEqual(decode(encode({...state,names:Array(200).fill('X')},true)).names.length,200);
A.equal(encode({...state,names:Array(201).fill('X')},true),null);
A.equal(encode({...state,names:['🌏'.repeat(295)]},true),null);
A.equal(encode({...state,names:['🌏'.repeat(295)]}),settings);

// A raffle desk often pastes a list of ticket IDs with a common prefix
// or suffix. Unissued tickets, repeat tickets and leading zeros must survive.
{
  const samples=['A-','참가번호 ','Group ','参加者','طالب ','A'];
  const p={...example,title:'공개 행사',settings:{palette:0,seconds:4,duplicates:true,exclude:false},background:1,tone:0,confetti:false};
  let before=0,after=0;
  for(const stem of samples)for(const size of [75,120,200]){
    const names=Array.from({length:size},(_,i)=>stem+String(i+1).padStart(4,'0'));
    const prior='#rp1-'+Buffer.from(JSON.stringify([0,4,1,1,0,p.title,names])).toString('base64url');
    const wheel={...p,names},token=encode(wheel,true);
    if(prior.length<=1500){before++;A.equal(token,prior)}
    if(token){after++;A.deepEqual(decode(token),wheel)}
    A.deepEqual(decode(encode(wheel)).names,[]);
  }
  console.log({ticketCodes:18,before,after});A.equal(after,18);
  const codes=Array.from({length:200},(_,i)=>String(i===0?17:i*2).padStart(4,'0'));
  codes[119]=codes[120];codes.reverse();
  let compact;
  for(const [a,b] of [['','번 · 1부'],['행사🎯-','🌿'],['🐳',''],['إيصال ',''],['Group|A-',' seat']]){
    const wheel={...p,names:codes.map(n=>a+n+b)};
    compact=encode(wheel,true);A.ok(compact&&compact.length<=1500,a+b);
    A.deepEqual(decode(compact),wheel);
    A.equal(decode(encode({...wheel,names:wheel.names.concat('201')},true)),null);
  }
  const wire=JSON.parse(Buffer.from(compact.slice(5),'base64url').toString());
  const {head,body,tail}=wire[6];A.ok(body.includes('|')&&head&&tail);
  const invalid=[{head,body,tail,more:4},{head:null,body,tail},{head,body:[],tail},
    {head,body:body+'|5',tail},{head,body:'',tail:''},{head:'',body,tail:''},
    {head,body,tail:'\n'},{head,body,tail:4},{head:'\ud83d',body,tail}];
  for(const v of invalid){
    const raw=wire.slice();raw[6]=v;
    A.equal(decode('#rp1-'+Buffer.from(JSON.stringify(raw)).toString('base64url')),null);
  }
}

// Repeated Excel tickets keep the original row order, even if duplicate
// entries are temporarily disabled on the receiving wheel. Never truncate.
{
  const stems=['팀','별빛','별빛반','Blue Class ','مقعد ','चयन '];
  let accepted=0,previous=0;
  for(const [distinct,tickets] of [[30,4],[60,2],[20,10],[100,2],[50,3],[100,1]])for(const stem of stems){
    const roster=Array.from({length:distinct*tickets},(_,i)=>stem+String(i%distinct+1).padStart(2,'0'));
    const p={...example,title:'연말 추첨',settings:{...example.settings,seconds:4,palette:0,exclude:false},
      names:roster,background:0,tone:0,confetti:false};
    const raw='#rp1-'+Buffer.from(JSON.stringify([0,4,1,0,0,p.title,roster])).toString('base64url');
    const token=encode(p,true);
    if(raw.length<=1500){
      previous++;A.equal(raw,token);
    }
    A.deepEqual(decode(encode(p)),{...p,names:[],title:''});
    if(!token)continue;
    accepted++;
    A.ok(token.length<=1500);A.deepEqual(decode(token),p);
    const noDuplicates={...p,settings:{...p.settings,duplicates:false}};
    A.deepEqual(decode(encode(noDuplicates,true)),noDuplicates);
  }
  console.log({ticketCases:36,previous,accepted});
  A.ok(accepted>=25);
  const uneven=Array.from({length:200},(_,i)=>['🔹 A','<tag>','009','팀_0','A B','<tag>'][i%6]);
  const publicWheel={...example,names:uneven};
  A.deepEqual(decode(encode(publicWheel,true)),publicWheel);
  const sample=encode(publicWheel,true);
  const wire=JSON.parse(Buffer.from(sample.slice(5),'base64url').toString());
  const {keys,order}=wire[6];
  A.ok(Array.isArray(keys)&&typeof order==='string');
  const forged=[
    null,42,{keys,order:[]},{keys,order:'_bad'},{keys,order:'x'},{keys:[],order},
    {keys:['ok'],order},{keys,order:Buffer.alloc(201).toString('base64')},
    {keys,order:Buffer.alloc(200,255).toString('base64')},{keys,order,extra:true},
    {keys:keys.concat('unused'),order},{keys:keys.map(()=>''),order},
    {keys:[null,...keys.slice(1)],order},{keys:keys.map(()=>'X'),order},
    {keys,order:'AQ=='}
  ];
  for(const value of forged){
    const modified=wire.slice();modified[6]=value;
    const token='#rp1-'+Buffer.from(JSON.stringify(modified)).toString('base64url');
    A.equal(decode(token),null,'invalid compact list accepted');
  }
  console.log({malformedTicketLists:forged.length});
}
const changed=(index,value)=>{
  const a=[1,2,3,0,2,'',[]];a[index]=value;
  return '#rp1-'+Buffer.from(JSON.stringify(a)).toString('base64url');
};
const invalid=[null,[],{},123,'#rp1-','#rp1-&foo','#set-1',secret+'=',secret+' ',
  '#rp1-'+Buffer.from('[0,5,1,1,0,"",[],[]]').toString('base64url'),
  '#rp1-'+Buffer.from('{"palette":0}').toString('base64url'),
  '#rp1-'+Buffer.from([255,255,226]).toString('base64url'),
  '#rp1-'+'A'.repeat(1496),changed(0,5),changed(0,-1),changed(1,0),changed(1,11),
  changed(1,2.5),changed(2,8),changed(2,-1),changed(3,3),changed(4,true),
  changed(5,'x'.repeat(61)),changed(5,'\ud800'),changed(5,'A\u2066B'),changed(5,[]),
  changed(6,'A'),changed(6,['A','']),changed(6,[null]),changed(6,[10]),
  changed(6,['A\nB']),changed(6,['\u202e123']),changed(6,Array(201).fill('A'))];
for(const hash of invalid)A.equal(decode(hash),null,'malformed link accepted');
let combinations=0;
for(let flags=0;flags<8;flags++)for(let palette=0;palette<5;palette++)for(let seconds=2;seconds<=10;seconds++){
  const view={...example,confetti:!!(flags&4),background:seconds%3,tone:palette%3,
    settings:{duplicates:!!(flags&1),exclude:!!(flags&2),palette,seconds}};
  const stored=encode(view,true);
  A.deepEqual(decode(stored),view);
  combinations++;
}
for(const file of ['assets/js/wheel-invite.js','assets/js/wheel-design.js']){
  const js=read(file);
  A.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|sendBeacon|innerHTML|localStorage|sessionStorage|gtag|dataLayer|postMessage|eval)\b/);
  new vm.Script(js);
}
function visit(first,hash){
  const location=new URL('https://randomly-pick.com/en/?qa=1'+hash);
  let ready,received;
  const history={state:{},replaceState:(_state,_title,url)=>{location.href=new URL(url,location).href}};
  const document={addEventListener:(name,fn)=>{if(name==='rp:invite-ready')ready=fn}};
  const window={RPWheelDesign:{receive:value=>{received=value}},addEventListener(){}};
  vm.runInNewContext(first,{location,history,document,window});
  const early=location.hash;
  if(ready)ready();
  A.equal(location.pathname+location.search,'/en/?qa=1');
  return {early,hash:location.hash,received};
}
let pages=0,lists=0,compactLists=0;
const hooks=new Set();
const assets=['css/wheel-design.css','js/wheel-invite.js','js/wheel-design.js','js/pick-wheel.js'].map(file=>asset('/assets/'+file));
for(const lang of ALL_LOCALES){
  const [loading,failed]=require('./wheel-loading.json')[lang];
  A.ok(loading&&failed&&loading!==failed,lang+' loading and recovery');
  A.ok(design[lang].edit.startsWith(design[lang].compact));
  const themes=design[lang].themes.split('|');
  A.ok(themes.length===5&&themes.every(s=>s.trim())&&new Set(themes).size===5,lang+' distinct themes');
  A.ok(design[lang].size.includes(design[lang].items)&&design[lang].long.includes('200'),lang+' recovery actions');
  const keys=Object.keys(design.en).sort();
  A.deepEqual(Object.keys(design[lang]).sort(),keys);
  for(const k of keys)A.ok(design[lang][k].trim(),lang+' '+k);
  const prefix=lang==='ko'?'':lang+'/';
  A.ok(read(prefix+'privacy/index.html').includes(privacy[lang].notice),lang+' privacy');
  const tips=privacy[lang].tips;
  A.equal(new Set(Object.values(tips)).size,routes.length,lang+' distinct examples');
  for(const route of routes){
    const path=prefix+(route?route+'/':'')+'index.html',h=read(path);
    const first=h.match(/<script>([\s\S]*?)<\/script>/)?.[1];
    A.ok(first&&first.includes('rp:invite-ready')&&h.indexOf(first)<h.indexOf('<script src='),path);
    hooks.add(first);
    const {wheel}=JSON.parse(h.split('id="wc-data">')[1].split('</script>')[0]);
    if(wheel){
      const codes=wheel.codes;
      if(codes){
        A.equal(new Set(Object.values(codes)).size,195);
        A.equal(Object.keys(codes).length,195);
        for(const bad of ['cc:','cc:AA','cc:ZZ','cc:DKX','cc:DKDK_','cc:dk'])A.equal(decode(changed(6,bad),codes),null);
        const test={...example,names:[wheel.sets[0][1],wheel.sets[0][0],wheel.sets[0][1]]};
        const packed=encode(test,true,codes);
        A.equal(decode(packed),null);
        A.deepEqual(decode(packed,codes),test);
        A.deepEqual(decode(encode(test,true),codes),test);
        A.equal(encode(test,false,codes),settings);
        A.deepEqual(decode(encode(example,true,codes),codes),example);
      }
      for(const [i,names] of wheel.sets.entries()){
        const test={...example,names,title:wheel.titles[i]};
        const hash=encode(test,true,codes);
        A.ok(hash&&hash.length<=1500,path+' set '+i);
        A.deepEqual(decode(hash,codes),test);
        if(codes)compactLists++;
        lists++;
      }
    }
    if(route)A.ok(h.includes('<p>'+esc(catalog[lang].ui[10])+'</p>'),path+' default link notice');
    A.equal(h.split('id="wd-data">').length,2,path);
    A.equal(h.split('id="wd-guide"').length,2,path);
    const help=h.split('id="wd-guide">')[1].split('</section>')[0];
    A.ok(!/[{}]|undefined/.test(help),path+' sharing instructions');
    A.ok(help.includes(esc(tips[route||'home'])),path+' matching use case');
    A.ok(help.includes('<span id="wd-how-label">'+esc(design[lang].edit)+'</span>'),path+' share action');
    for(const name of ['edit','titleLabel','items','link'])A.ok(help.includes(esc(design[lang][name])),path+' '+name);
    A.ok(!help.includes(esc(privacy[lang].guide[2])),path+' plain wheel');
    A.equal(h.split('id="wd-wait"').length,2,path);
    A.ok(h.includes('data-error="'+esc(failed)+'">'+esc(loading)+'</div>'),path+' load');
    A.ok(h.includes('<noscript><p data-nosnippet>'+esc(failed)+'</p></noscript>'),path+' disabled scripts');
    A.equal(h.split('class="wd-slot"').length,2,path+' toolbar');
    const t=JSON.parse(h.split('id="wd-data">')[1].split('</script>')[0]);
    A.ok(t.large?.trim());
    A.deepEqual(t,{...design[lang],large:require('./share-copy')[lang].large});
    let pos=h.indexOf(first);
    for(const url of assets){
      A.equal(h.split(url).length,2,path+' '+url);
      A.ok(h.indexOf(url)>pos,path+' load order');pos=h.indexOf(url);
    }
    pages++;
  }
}
A.equal(hooks.size,1);
const first=[...hooks][0];
A.deepEqual(visit(first,secret),{early:'#rp-open',hash:'',received:secret});
A.deepEqual(visit(first,'#rp1-'+'x'.repeat(1496)),{early:'#rp-open',hash:'',received:''});
for(const hash of ['','#set-3','#wheel-1-50','#random-words']){
  A.deepEqual(visit(first,hash),{early:hash,hash,received:undefined});
}
// A same-document link never reloads the first script. Preserve only an
// existing public preset. Missing invitation code must not look like success.
function checkArrival(first){
  const address='https://randomly-pick.com/en/?qa=1';
  const exercise=(from,initial,ready)=>{
    const location=new URL(address+initial),handlers={},shown=[],offered=[];
    const history={state:{},replaceState:(_,title,url)=>{location.href=new URL(url,location)}};
    const listen=(k,fn)=>{handlers[k]=fn};
    const document={
      addEventListener:listen,
      getElementById:id=>id==='wd-data'?{textContent:'{"unavailable":"unavailable","skip":"close"}'}:null,
      createElement:()=>({append(){},setAttribute(){},showModal(){shown.push(this.id)}}),
      body:{append(){}}
    };
    const window={addEventListener:listen};
    if(ready)window.RPWheelDesign={receive:code=>offered.push(code),offer:code=>offered.push(code)};
    vm.runInNewContext(first,{window,document,location,history,URL});
    if(ready)handlers['rp:invite-ready']();
    handlers.DOMContentLoaded();
    if(from!==null){
      let intercepted=false;
      location.hash=secret;
      handlers.hashchange({oldURL:address+from,stopImmediatePropagation(){intercepted=true}});
      A.ok(intercepted);
    }
    A.equal(location.pathname+location.search,'/en/?qa=1');
    return {offered,shown,hash:location.hash};
  };
  for(const old of ['','#set-2','#wheel-001-050',secret,'#other']){
    const hash=old.startsWith('#set-')||old.startsWith('#wheel-')?old:'';
    A.deepEqual(exercise(old,'',true),{offered:[secret],shown:[],hash});
    A.deepEqual(exercise(old,'',false),{offered:[],shown:['wd-invalid'],hash});
  }
  A.deepEqual(exercise(null,secret,false),{offered:[],shown:['wd-invalid'],hash:''});
  A.deepEqual(exercise(null,'#letters',false),{offered:[],shown:[],hash:'#letters'});
}
checkArrival(first);

// A legacy language query must carry the invitation through the redirect
// without handing the token to the language router or to other listeners.
{
  const base='https://randomly-pick.com',origin='https://www.randomly-pick.com';
  function redirect(host,override){
    const location=new URL(host+'/en/number-wheel/?lang=ko'+secret);
    const handlers={},out=[],events=[];
    location.replace=url=>out.push(url);
    const history={state:{},replaceState:(_,title,path)=>{location.href=new URL(path,location)}};
    const document={documentElement:{lang:'en'},addEventListener:(name,fn)=>{handlers[name]=fn},
      dispatchEvent:e=>{events.push(e.detail);handlers[e.type](e);return !e.defaultPrevented}};
    const context={window:{addEventListener(){}},document,URL,location,history,performance:{getEntriesByType:()=>[]},
      navigator:{language:'en'},CustomEvent:class{
        constructor(type,{detail,cancelable}){Object.assign(this,{type,detail,cancelable})}
        preventDefault(){this.defaultPrevented=this.cancelable}
      }};
    vm.runInNewContext(first,context);
    A.equal(location.hash,'#rp-open');
    if(override)handlers['rp:invite-redirect']({detail:override,preventDefault(){A.fail('Unsafe redirect')}});
    else vm.runInNewContext(read('assets/js/pick-language.js'),context);
    A.ok(events.every(url=>!url.includes(secret)));
    return out;
  }
  for(const host of [base,origin])A.deepEqual(redirect(host),[base+'/number-wheel/?lang=ko'+secret]);
  for(const bad of ['https://example.org/number-wheel/',base+'/en/dice/','https://u:p@randomly-pick.com/number-wheel/','http://randomly-pick.com/number-wheel/']){
    A.deepEqual(redirect(base,bad+'#rp-open'),[]);
  }
}

// The preview must protect local edits before showing its primary action.
// The separate tab must not inherit an opener, query string or source hash.
function checkProtectedWork(){
  const source=read('assets/js/wheel-design.js');
  const start=source.indexOf('    const protectedWork='),end=source.indexOf('    function protect()',start);
  A.ok(start>0&&end>start);
  const calls=[],location=new URL('https://randomly-pick.com/ko-test/?private=1#set-3');
  let state={history:[],names:[]},preset=false,busy=false,ready=false;
  const scope={current:{},weighted:false,token:secret,location,
    window:{open:(...args)=>calls.push(args)},
    t:{openTab:'new tab'},button:(name,onclick)=>({onclick}),
    io:{read:()=>state,isPreset:()=>preset,locked:()=>busy,canImport:()=>ready}};
  const {protectedWork,separate}=vm.runInNewContext(source.slice(start,end)+'\n({protectedWork,separate})',scope);
  A.ok(!protectedWork());state.names=['A'];A.ok(protectedWork());
  preset=true;A.ok(!protectedWork());
  for(const data of [{history:[1]},{before:{}},{lastDraw:1}]){
    state={history:[],names:[],...data};A.ok(protectedWork());
  }
  scope.weighted=true;A.ok(protectedWork());ready=true;A.ok(!protectedWork());
  busy=true;A.ok(protectedWork());busy=false;
  scope.current.title='unsaved';A.ok(protectedWork());
  A.deepEqual(calls,[]);
  separate.onclick();
  A.deepEqual(calls,[['https://randomly-pick.com/ko-test/'+secret,'_blank','noopener,noreferrer']]);
}
checkProtectedWork();
console.log({pages,lists,compactLists,combinations,invalid:invalid.length});
