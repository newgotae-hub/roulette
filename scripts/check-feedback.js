'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('assets/js/pick-feedback.js','utf8');
function setup(reduced=false){
  const listeners={},events=[];
  const listen=(evt,fn)=>{listeners[evt]=fn};
  const preference={matches:reduced,addEventListener:listen};
  const document={hidden:false,addEventListener:listen};
  const window={innerHeight:760,addEventListener:listen,matchMedia(query){
    assert.equal(query,'(prefers-reduced-motion: reduce)');return preference;
  }};
  vm.runInNewContext(source,{window,document});
  const rect=(left,top)=>({left,top,width:115,height:42,bottom:top+42});
  function label(left,top){
    return {
      box:rect(left,top),isConnected:true,
      getBoundingClientRect(){return this.box},
      animate(frames,opts){
        assert.ok(!preference.matches&&!document.hidden);
        assert.ok(opts.duration>=0&&opts.duration<=300);
        const anim={frames,opts,canceled:false,cancel(){this.canceled=true}};
        events.push(anim);
        return anim;
      }
    };
  }
  return {fx:window.PickFeedback,events,document,preference,listeners,label};
}
const head={getBoundingClientRect:()=>({bottom:98})};
const foot={getBoundingClientRect:()=>({top:676})};
function exchange(session,from,to){
  const {fx}=session;
  const run=fx.capture([from,to],head,foot);
  [from.box,to.box]=[to.box,from.box];
  run?.();
}
{
  const s=setup(true),{fx,events,label}=s;
  const a=label(100,150),b=label(340,310);
  let reads=0;
  a.getBoundingClientRect=()=>{reads++;return a.box};
  exchange(s,a,b);fx.reveal(a);
  assert.equal(reads,0);assert.equal(events.length,0);
  s.preference.matches=false;s.document.hidden=true;
  exchange(s,a,b);fx.reveal(b);
  assert.equal(reads,0);assert.equal(events.length,0);
}
{
  const s=setup(),{fx,events,label}=s;
  const a=label(110,200),b=label(350,400);
  exchange(s,a,b);
  assert.equal(events.length,2);
  assert.equal(events[0].frames[0].transform,'translate(-240px,-200px)');
  assert.equal(events[1].frames[0].transform,'translate(240px,200px)');
  for(const e of events){
    assert.equal(e.frames.length,3);
    assert.equal(e.frames[2].transform,'translate(0,0)');
    assert.equal(e.frames[1].offset,.5);
  }
  const offsets=events.map(e=>e.frames[1].transform.match(/-?\d+/g).map(Number));
  assert.ok(offsets[0][0]!==-120&&offsets[0][1]!==-100);
  assert.ok(offsets[0].every((n,i)=>n===-offsets[1][i]));
  const first=events[0];fx.reveal(a,-1);
  assert.ok(first.canceled);
  first.oncancel();
  assert.equal(events.at(-1).frames[0].transform,'translateY(-5px)');
  s.preference.matches=true;s.listeners.change();
  assert.ok(events.every(e=>e.canceled));
  fx.reveal(b);assert.equal(events.length,3);
  s.preference.matches=false;
  for(const name of ['resize','pagehide','visibilitychange']){
    fx.reveal(a);s.listeners[name]();assert.ok(events.at(-1).canceled);
  }
  fx.reveal(a);events.at(-1).onfinish();fx.cancel();
  assert.equal(events.at(-1).canceled,false);
}
{
  const s=setup(),{fx,events,label}=s;
  exchange(s,label(100,-600),label(350,222));
  assert.equal(events.length,1);
  assert.equal(events[0].opts.duration,180);
  exchange(s,label(100,161),label(890,333));
  assert.equal(events.length,3);
  assert.ok(events.every(e=>e.frames.length===2));
  const a=label(150,315),b=label(400,410);
  const draw=fx.capture([a,b],head,foot);
  b.isConnected=false;draw();
  assert.equal(events.length,3);
  fx.reveal({});fx.reveal(null);
  assert.equal(fx.capture([a,{}],head,foot),undefined);
  fx.reveal({animate(){throw Error('timeline unavailable')}});
  assert.equal(events.length,3);
}
console.log('Change feedback passed: offsets, interruption, reduced motion, hidden pages, detached labels, unavailable timelines.');
