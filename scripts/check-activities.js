'use strict';
// Run with node scripts/check-activities.js. The Python QR audit decodes the
// pixels separately; this suite verifies public URLs, file contents and state.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A=require('../assets/js/activity-presets'),P=require('../assets/js/kit-paper');
const Render=require('../assets/js/activity-paper'),D=require('../assets/js/draw-file');
const S=require('../assets/js/scoreboard-engine'),T=require('../assets/js/presentation-engine');
const copy=require('./activity-copy.json'),matrices=require('./activity-qr.json');
const {ALL_LOCALES:langs}=require('./legal-shared'),{esc,asset,prefix}=require('./event-page');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const expected={quiz:'/team-generator/#quiz-32',talk:'/presentation-order/#class-30',draw:'/luckydraw/#prizes-50'};
const spec=html=>JSON.parse(html.match(/id="rp-activities-data" type="application\/json">([^<]+)</)[1]);
function draftChecks(){
  const key='test-autosave',roster='SAVED IN ANOTHER SESSION';
  const record=JSON.stringify({_rpRemember:1,roster});
  const data=new Map([[key,record],['rp:lang:'+key,JSON.stringify({time:Date.now(),value:{roster:'private'}})]]);
  const store={
    getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),setItem:(k,v)=>data.set(k,v)
  };
  const els={},listeners={};
  const doc={getElementById:id=>els[id]??=( {hidden:true,dataset:{}} ),addEventListener:(k,fn)=>listeners[k]=fn};
  const win={addEventListener:()=>{},confirm:()=>true};
  const location={pathname:'/team-generator/',origin:A.host,replace(url){this.after=url}};
  vm.runInNewContext(read('assets/js/roster-draft.js'),{document:doc,window:win,location,localStorage:store,sessionStorage:store});
  const draft=win.RosterDraft.connect(key,()=>({roster:'edited'}),undefined,null,A.quiz());
  assert.equal(draft.initial.roster,A.quiz().roster);
  assert(!els['draft-remember'].checked&&!els['draft-open'].hidden);
  draft.save();assert.equal(data.get(key),record);
  listeners.click({target:{closest:()=>({origin:A.host})}});
  const second=win.RosterDraft.connect(key,()=>({}),undefined,null,A.quiz());
  assert.equal(second.initial.roster,'edited');
  second.save();assert.equal(data.get(key),record);
  els['draft-open'].onclick();
  assert.equal(location.after,location.pathname);
  assert.equal(win.RosterDraft.connect(key,()=>({})).initial.roster,roster);
}
function session(labels){
  const clean=D.validate(A.draw(labels));
  assert(clean&&clean.directory.length===50&&clean.pool[0]==='001'&&clean.pool.at(-1)==='050');
  let record=clean;
  for(const [i,count] of [1,3,5].entries()){
    const {used,directory,availableIds}=D.recover(record);
    const tier=record.prizes.shift();
    assert.equal(tier.name,labels[i]);assert.equal(tier.count,count);
    const results=availableIds.slice(-count).map(index=>record.pool[index]);
    results.forEach(id=>used.add(id));
    record.history.push({prize:tier.name,time:'09:00',results,...(directory?{people:results.map(id=>directory.get(id))}:{})});
    const snapshot={...record,used,directory,prize:tier.name,last:results};
    const text=D.pack(snapshot);
    assert(text&&!/directory|people|P-0/.test(text));
    assert.equal(D.unpack(text).used.length,[1,4,9][i]);
    record=D.unpack(text);
    assert(!record.directory);
    assert.equal(new Set(record.history.flatMap(item=>item.results)).size,record.used.length);
    assert.equal(D.recover(record).availableIds.length,[49,46,41][i]);
    assert.equal(record.prizes.length,2-i);
  }
}
async function main(){
  draftChecks();
  assert.deepEqual(A.paths,expected);
  assert.deepEqual(Object.keys(copy).sort(),[...langs].sort());
  assert.deepEqual(Object.keys(matrices).sort(),[...langs].sort());
  const quiz=A.quiz(),names=quiz.roster.split('\n');
  assert.equal(quiz.teamCount,4);assert.equal(names.length,32);assert.equal(new Set(names).size,32);
  const board=S.create(['1','2','3','4']);
  assert(board.rounds===6&&board.seconds===300&&board.rounds*board.seconds+600===40*60);
  const talk=T.classroom(),schedule=T.plan(talk);
  assert.equal(talk.names.length,30);assert.deepEqual(talk.locked,[0]);assert.equal(talk.names[0],'01');
  assert.equal(T.time(talk.start),'09:05');assert.equal(T.time(schedule.end),'09:39:40');assert.equal(schedule.balance,20);
  for(const key of ['constructor','__proto__','toString',null,false,1,{},['quiz'],'quiz-32','quiz#abc','talk?foo=bar']){
    assert.equal(A.path('ko',key),null);
  }
  for(const lang of ['zz','ko/../en','ko?name','xx-en',null])assert.equal(A.path(lang,'quiz'),null);
  let paths=0,pdfs=0;
  for(const lang of langs){
    const hub=read('.'+prefix(lang)+'guides/index.html'),data=spec(hub),t=copy[lang];
    assert.deepEqual(Object.keys(t),Object.keys(copy.ko));
    assert.equal(data.guide,true);
    assert.equal(data.privacy,t.privacy);
    assert(hub.includes('id="activities"')&&hub.includes('id="ac-pdf"'));
    assert(hub.includes(asset('/assets/js/activity-paper.js')));
    const cards=[];
    for(const [key,suffix] of Object.entries(expected)){
      const path=prefix(lang)+suffix.slice(1),url=new URL(A.host+path);
      assert.equal(A.path(lang,key),path);
      assert.equal(A.identify(lang,url.pathname,url.hash),key);
      assert.equal(A.identify(lang,url.pathname+'index.html',url.hash),key);
      for(const fragment of [url.hash+'?x=a',url.hash+'&name=private',url.hash+'/',url.hash+'#',url.hash+' ','','#UNKNOWN']){
        assert.equal(A.identify(lang,url.pathname,fragment),null);
      }
      const html=read('.'+url.pathname+'index.html'),code=matrices[lang][key];
      assert.equal(P.address(path),null);
      assert(hub.includes('href="'+path+'" target="_blank" rel="noopener"'));
      assert.equal(html.split('id="rp-session-demo"').length,2);
      assert.equal(html.split('data-activity-share="'+key+'"').length,2);
      assert(html.includes('href="'+path+'" target="_blank" rel="noopener"'));
      for(const h of [html,hub]){
        assert(h.includes('href="'+prefix(lang)+'guides/#activities"')||h===hub);
        for(const value of ['title','meta','first','second']){
          assert(t[key][value]===t[key][value].trim()&&!/undefined|�/.test(t[key][value]));
          assert(h.includes(esc(t[key][value])));
        }
        for(const file of ['js/activity-presets.js','css/pick-activities.css'])assert.equal(h.split(asset('/assets/'+file)).length,2);
      }
      assert(html.indexOf('activity-presets.js')<html.indexOf('pick-paste.js'));
      assert.deepEqual(data.items[key],{...t[key],code});
      assert.deepEqual(spec(html).items,{[key]:data.items[key]});
      assert(P.unpack(code).bars.length>100);
      cards.push({key,path,lang,code,label:t[key].title});paths++;
    }
    // With an intentionally narrow line, don't split times or Korean counters.
    for(const k of Object.keys(expected))for(const part of ['first','second']){
      const original=t[k][part];
      const rows=Render.wrap(original,lang,v=>Array.from(v).length,99,32);
      assert(rows&&rows.join('').replace(/\s/g,'')===original.replace(/\s/g,''),lang+' '+k);
      for(const match of original.matchAll(/\d{2}:\d{2}(?::\d{2})?|\d{3}[~–-]\d{3}/g)){
        assert(rows.some(text=>text.includes(match[0])),lang+' '+match[0]);
      }
      if(lang==='ko')assert(!rows.slice(0,-1).some(r=>/\d$/.test(r)));
    }
    session(t.draw.prizes);
    for(const size of ['A4','Letter']){
      const page=Render.layout(size,lang==='ar');
      for(const [i,b] of page.slots.entries()){
        const q=P.tile(b,cards[i].code),end=q.cells*q.step;
        assert(q.step>=8&&q.x>=b.x&&q.x+end<=b.x+b.w&&q.y>=b.y&&q.y+end<=b.y+b.h);
        assert(page.rtl?q.x+end<=b.x+360:q.x>=b.x+b.w-360);
      }
      const jpeg=Uint8Array.of(255,216,255,217);
      const src=Buffer.from(await P.activityFile(page,cards,jpeg).arrayBuffer()).toString('latin1');
      assert.equal(src.match(/\/Subtype \/Link/g)?.length,3);
      for(const card of cards)assert(src.includes('/URI ('+A.host+card.path+')'));
      for(const bad of ['/wrong/','#other','/team-generator/#quiz-32?data=x','//host','/luckydraw/#prizes-50&name=test']){
        assert.throws(()=>P.activityFile(page,[{...cards[0],path:bad},...cards.slice(1)],jpeg));
      }
      assert.throws(()=>P.documentFile(page,cards,jpeg));
      pdfs++;
    }
  }
  console.log('Activity examples',{languages:langs.length,paths,pdfs,afterDraw:41,spareSeconds:schedule.balance});
}
main().catch(error=>{console.error(error);process.exitCode=1});
