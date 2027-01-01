'use strict';
// Exercise the real publisher loader in a small offline DOM. Never load
// Google's script or render an impression while checking empty units.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/js/third-party-loader.js'),'utf8');
function page(options={}){
  const location={hostname:options.hostname||'randomly-pick.com',search:options.search||''};
  const requests=[],slots=[],pending=[],changes=[],frames=[],events=new Map();
  let top=options.top??950;
  const element=tag=>({
    tag,style:{},children:[],attrs:{},hidden:false,clientWidth:options.width??320,
    getBoundingClientRect:()=>({top,height:172,bottom:top+172}),
    setAttribute(k,v){this.attrs[k]=String(v)},
    hasAttribute(k){return Object.hasOwn(this.attrs,k)},
    getAttribute(k){return this.attrs[k]??null},
    appendChild(n){this.children.push(n);n.parentElement=this},
  });
  const root=element('html');
  root.lang=options.lang||'ko';
  if(!options.disabled)root.setAttribute('data-third-party','ads');
  if(options.qa)root.setAttribute('data-team-generator-qa','true');
  root.matches=selector=>!options.disabled&&selector==='[data-third-party~="ads"]';
  const content={textContent:options.copy??'x'.repeat(400)};
  const article={insertAdjacentElement(position,slot){
    assert.equal(position,'afterend');slots.push(slot);
  }};
  const document={
    documentElement:root,
    querySelectorAll:s=>s==='[data-adsense-content]'?[content]:[],
    querySelector:s=>{
      if(s==='[data-ad-after]'&&!options.noIntro)return article;
      if(s==='.rp-ad')return slots[0]||null;
      if(s.includes('googlesyndication'))return requests.find(x=>x.src.includes('googlesyndication'));
      return null;
    },
    createElement:element,head:{appendChild(n){requests.push(n)}}
  };
  class Observer{
    constructor(fn){this.fn=fn;this.closed=false}
    observe(n){this.node=n}
    disconnect(){this.closed=true}
    run(){if(!this.closed)this.fn()}
  }
  class MutationObserver extends Observer{constructor(fn){super(fn);changes.push(this)}}
  const window={
    navigator:{globalPrivacyControl:options.gpc||false},
    innerHeight:750,
    requestIdleCallback:fn=>pending.push(fn),
    requestAnimationFrame:fn=>frames.push(fn),
    addEventListener(type,fn,opts){
      if (type==='scroll') assert.equal(opts.passive,true);
      assert.ok(!events.has(type));events.set(type,fn);
    },
    removeEventListener(type,fn){assert.equal(events.get(type),fn);events.delete(type)}
  };
  const context=vm.createContext({window,location,document,URLSearchParams,MutationObserver});
  vm.runInContext(source,context);
  const aside=slots[0],unit=aside?.children[1];
  for(const idle of pending)idle();
  return {root,aside,unit,requests,events,slots,window,changes,frames,
    move(y,event='scroll'){
      top=y;
      events.get(event)?.();events.get(event)?.();
      assert.ok(frames.length<=1,'at most once per frame');
      frames.shift()?.();
    },
    status(value){unit.setAttribute('data-ad-status',value);changes.forEach(v=>v.run())}
  };
}
for(const opts of [{disabled:true},{gpc:true},{qa:true},{search:'?qa=1'},{search:'?qa_headless=1'},{copy:'가'.repeat(199)},{hostname:'staging.example.org'},{hostname:'localhost'}]){
  const p=page(opts);
  assert.equal(p.slots.length,0);
  assert.equal(p.requests.length,0);
  assert.equal(p.window.adsbygoogle,undefined);
}
{
  const p=page({hostname:'127.0.0.1',search:'?ad-preview=1',lang:'ar'});
  assert.equal(p.requests.length,0);
  assert.equal(p.aside.getAttribute('aria-label'),'إعلان');assert.equal(p.unit.tag,'div');
  assert.equal(p.window.adsbygoogle,undefined);
}
{
  const p=page({copy:'가'.repeat(200),search:'?ad-preview=1'});
  assert.equal(p.unit.tag,'ins');assert.equal(p.slots.length,1);
  assert.equal(p.requests.length,1);assert.equal(p.window.adsbygoogle.length,1);
  assert.equal(p.requests[0].crossOrigin??p.requests[0].attrs.crossorigin,'anonymous');
  assert.match(p.unit.attrs['data-ad-slot'],/^\d{6,15}$/);
  assert.equal(p.root.getAttribute('data-adsense-units'),'400');
  p.status('unfilled');assert.equal(p.aside.hidden,true);
  assert.equal(p.events.size,0);
}
for(const status of ['filled','unfill-optimized']){
  const p=page({top:215});
  p.status(status);p.move(1200);
  assert.equal(p.aside.hidden,false);assert.equal(p.aside.hasAttribute('aria-hidden'),false);
  assert.equal(p.events.size,0);assert.equal(p.changes[0].closed,true);
}
for(const top of [-720,-42,0,431,749]){
  for(const fail of [false,true]){
    const p=page({top});
    if(fail)p.requests[0].onerror();else p.status('unfilled');
    assert.equal(p.aside.hidden,false);assert.equal(p.aside.style.visibility,'hidden');
    assert.equal(p.aside.getAttribute('aria-hidden'),'true');
    assert.equal(p.events.size,2);
    p.move(-2000);assert.equal(p.aside.hidden,false);
    p.move(749);assert.equal(p.aside.hidden,false);
    p.move(751);assert.ok(p.aside.hidden);assert.equal(p.events.size,0);
    assert.equal(p.requests.length,1);assert.equal(p.window.adsbygoogle.length,1);
  }
}
{
  const p=page({top:420});
  p.status('unfilled');assert.equal(p.aside.hidden,false);
  p.window.innerHeight=400;
  p.move(420,'resize');
  assert.equal(p.aside.hidden,true);assert.equal(p.events.size,0);
}
{
  const p=page({top:-1300});
  p.status('unfilled');p.move(1700);
  assert.ok(p.aside.hidden);assert.equal(p.events.size,0);
}
for(const options of [{width:0},{noIntro:true},{gpc:true}]){
  const p=page(options);
  assert.equal(p.window.adsbygoogle,undefined);
  assert.equal(p.requests.length,0,'no ad script without a usable placement');
  assert.equal(p.root.getAttribute('data-adsense-state'),options.gpc?'suppressed-privacy':'suppressed-position');
  assert.ok(!p.aside || p.aside.hidden);
}
console.log('Guide ad checks passed: 400-unit boundary, QA, previews, no-fill, no script, optimized and filled states.');

// Exercise the published guide markup too. The previous template moved
// the first child from a div to an article, silently bypassing the slot.
const {ALL_LOCALES}=require('./legal-shared');
const {prefix}=require('./event-page');
const routes=['luckydraw','dice','coinflip',...require('./wheel-routes.json')];
let pages=0;
for(const lang of ALL_LOCALES)for(const slug of routes){
  const file='..'+prefix(lang)+slug+'/index.html';
  const html=fs.readFileSync(require.resolve(file),'utf8');
  const blocks=html.match(/<section\b[^>]*\bdata-ad-after\b[^>]*>/g)||[];
  assert.equal(blocks.length,1,file+' must have one explicit guide position');
  assert.ok(blocks[0].includes('data-adsense-content='),file+' must follow publisher content');
  assert.ok(html.indexOf(blocks[0])>html.indexOf('<main'),file);
  assert.ok(html.indexOf(blocks[0])<html.indexOf('</main>'),file);
  pages++;
}
console.log('Published guide positions:',pages);
