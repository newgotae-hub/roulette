'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {pack,unpack,validate,rosterSummary,languageCopy,parseSnapshot,TTL,MAX_BYTES,KEY}=require('../assets/js/wheel-file');
const {readRange}=require('../assets/js/ticket-range');
const {ALL_LOCALES:langs}=require('./legal-shared'),{prefix,asset,esc}=require('./event-page');
const strings=require('./wheel-file-copy.json');
const {readStyle}=require('../assets/js/wheel-invite');
const names=['001','김 민준','A, B','A / B','B & C','01','001','Élise','أحمد','=SUM(1,2)','צ','🦉','<img src=x>'];
const times=langs.map(lang=>new Date(1000000).toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',second:'2-digit'}));
const history=times.map((time,i)=>({time,name:names[i%names.length]}));
const storage={getItem:k=>k===KEY?storage.v:null,removeItem:k=>{assert.equal(k,KEY);delete storage.v}};
let runs=0;
for(const seconds of [2,3,4,5,6,7,8,9,10])for(const duplicates of [true,false]){
  for(const exclude of [true,false])for(let palette=0;palette<5;palette++){
    const settings={seconds,duplicates,exclude,palette};
    for(const include of [true,false]){
      const raw=pack({settings,names,history},include),file=unpack(raw);
      assert.ok(raw);
      const source=['A','A','B','C','A','D'];
      assert.deepEqual(rosterSummary(unpack(pack({names:source,history:[],settings},false))),
        {distinct:4,tickets:duplicates?6:4,sample:['A','B','C']});
      assert.deepEqual(rosterSummary({names:[],settings}),{distinct:0,tickets:0,sample:[]});
      assert.deepEqual(file.names,names);assert.deepEqual(file.settings,settings);
      assert.deepEqual(file.history,include?history:[]);
      assert.equal(pack(file,include),raw);runs++;
    }
  }
}
const settings={seconds:4,duplicates:true,exclude:true,palette:2};
const data={settings,names,history};
// A local file may carry colors and the effect switch, but no device
// preference, title, angle or instruction on whom to draw.
for(const background of [0,1,2])for(const confetti of [true,false]){
  const visual={background,confetti};
  for(const full of [false,true]){
    const raw=pack({...data,visual:{...visual,title:'private',sound:true,tone:1,angle:2,seed:7}},full);
    assert.ok(!raw.includes('private'));
    const valid=unpack(raw);
    assert.deepEqual(valid.visual,visual);
    assert.equal(pack(valid,full),raw);
    assert.deepEqual(valid.history,full?history:[]);
  }
}
for(const visual of [true,null,{background:1,confetti:1},{background:'1',confetti:true},{background:3,confetti:false}]){
  assert.equal(pack({...data,visual},true),pack(data,true));
}

const awarded={...data,history:[{...history[0],prize:'=Gold'},history[1]]};
assert.deepEqual(unpack(pack(awarded,true)).history,awarded.history);
assert.ok(!pack(awarded,false).includes('=Gold'));
for(const prize of [12,null,{},'','a'.repeat(32768)])assert.equal(pack({...data,history:[{...history[0],prize}]},true),null);
// Preserve historical draw numbers across deleted rows, never in roster-only files.
const sparse={...data,history:[{...history[0],draw:2},{...history[1],draw:8}],lastDraw:10};
const restored=unpack(pack(sparse,true));
assert.deepEqual(restored.history,sparse.history);assert.equal(restored.lastDraw,10);
assert.equal(unpack(pack(sparse,false)).lastDraw,undefined);
for(const draw of [2,1,0,1.23,'8',null,undefined,1000000000]){
  assert.equal(pack({...sparse,history:[sparse.history[0],{...sparse.history[1],draw}]},true),null);
}
assert.equal(pack({...sparse,lastDraw:7},true),null);
assert.equal(pack({...sparse,lastDraw:8.5},true),null);
const raw=pack(data,true),init=unpack(raw);
assert.deepEqual(unpack('\uFEFF'+raw),init);
for(const patch of [{version:2},{type:'different'},{names:null},{history:'string'},
    {names:['']},{names:['\tBad']},{names:[37]},{names:['x'.repeat(1025)]},{names:new Array(10001).fill('A')},
    {settings:null},{settings:{...settings,duplicates:'false'}},{settings:{...settings,exclude:0}},
    {settings:{...settings,palette:5}},{settings:{...settings,seconds:1.2}},
    {settings:{...settings,seconds:11}},{history:[{name:'a',time:'\r'}]},
    {names:[],history:[]},{history:[null]}]){
  assert.equal(unpack(JSON.stringify({...init,...patch})),null);
}
for(const x of [null,undefined,[],{},'{}','[1]','none','x'.repeat(MAX_BYTES+1)])assert.equal(unpack(x),null);
assert.equal(pack({settings,names:[],history},false),null);
assert.deepEqual(unpack(pack({settings,names:[],history},true)).history,history);
assert.equal(pack({settings,names:Array(5000).fill('한'.repeat(410)),history},false),null);
const wide=Array.from({length:10000},(_,i)=>'😀'+String(i).padStart(5,'0'));
assert.deepEqual(unpack(pack({settings,names:wide,history},true)).names,wide);
assert.deepEqual(validate({...init,chosen:0,angle:43,winner:'001',settings:{...settings,seed:7}}),init);
for(const lang of langs){
  const t=strings[lang],base=prefix(lang);
  const html=fs.readFileSync('.'+base+'index.html','utf8');
  assert.deepEqual(Object.keys(t),Object.keys(strings.ko));
  for(const text of Object.values(t))assert.ok(html.includes(esc(text)),lang+' '+text);
  for(const key of ['rpf-dialog','rpf-toggle','wheel-file-ui','rpf-tickets','rpf-next-tickets'])assert.equal(html.split('id="'+key+'"').length,2);
  for(const file of ['css/pick-wheel.css','js/wheel-file.js','js/pick-wheel.js'])assert.ok(html.includes(asset('/assets/'+file)));
  assert.ok(html.indexOf('js/wheel-file.js')<html.indexOf('js/pick-wheel.js'));
  const route=base+'food-wheel/#set-2';
  const preset={locale:lang,saved:100,preset:route,settings,sound:false};
  for(const patch of [{},{json:raw,before:{names},example:true},{settings:{...settings,foo:1}}]){
    storage.v=JSON.stringify({...preset,...patch});
    assert.deepEqual(languageCopy(storage,lang,101,route),{preset:true,settings,sound:false});
    assert.equal(languageCopy(storage,lang,101,route),null);
  }
  for(const patch of [{preset:base+'food-wheel/'},{preset:null},{saved:102},{sound:'false'},{settings:{...settings,seconds:60}}]){
    storage.v=JSON.stringify({...preset,...patch});
    assert.equal(languageCopy(storage,lang,101,route),null);
  }
  storage.v=JSON.stringify(preset);
  assert.equal(languageCopy(storage,lang,101+TTL,route),null);
  const source={locale:lang,saved:100,json:raw};
  // Presentation is a one-use companion to the selected destination. Saved
  // wheel files, exports and history traversal cannot supply this heading.
  const presentation={title:'Classroom 🏁',background:1,tone:2,confetti:false};
  const packet={...source,presentation,destination:base};
  for(const [transfer,destination] of [[packet,base],[{...preset,presentation},route]]){
    storage.v=JSON.stringify({...transfer,presentation:{...presentation,names:['ignore'],history:[1]}});
    const restored=languageCopy(storage,lang,101,destination,null,readStyle);
    assert.deepEqual(restored.presentation,presentation);
    assert.equal(languageCopy(storage,lang,101,destination,null,readStyle),null);
    if(!restored.preset)assert.equal(pack(restored,true),raw);
    else assert.equal(restored.names,undefined);
    for(const patch of [{title:'x'.repeat(61)},{title:'A\nB'},{tone:3},{background:-1},{confetti:1}]){
      storage.v=JSON.stringify({...transfer,presentation:{...presentation,...patch}});
      const valid=languageCopy(storage,lang,101,destination,null,readStyle);
      assert.equal(valid.presentation,undefined);
      if(!valid.preset)assert.deepEqual(valid.names,unpack(raw).names);
    }
    for(const [dest,now] of [[destination+'?other',101],[destination,101+TTL]]){
      storage.v=JSON.stringify(transfer);
      assert.equal(languageCopy(storage,lang,now,dest,null,readStyle),null);
    }
  }
  assert.equal(parseSnapshot(JSON.stringify({...source,presentation}),lang,101,undefined,null,readStyle).presentation,undefined);
  assert.equal(unpack(JSON.stringify({...JSON.parse(raw),presentation})).presentation,undefined);
  for(const linked of [true,false]){
    const numbers={hash:'#wheel-001-003',linked},destination=base+(linked?numbers.hash:'');
    const numeric={names:['001','002','003'],history:[],lastDraw:1,settings};
    const json=pack({...numeric,numbers},true);
    assert.equal(unpack(json).numbers,undefined);
    assert.equal(unpack(JSON.stringify({...JSON.parse(json),numbers})).numbers,undefined);
    const send=(patch={})=>{
      const packet={...source,json,destination,numbers,...patch};
      storage.v=JSON.stringify(packet);
      const copy=languageCopy(storage,lang,101,packet.destination,readRange);
      assert.equal(storage.v,undefined);
      return copy;
    };
    const kept=send();
    assert.equal(kept.lastDraw,1);
    assert.deepEqual(kept.numbers,numbers);
    const played=pack({...numeric,history:[{name:'002',draw:1,time:'10:00'}]},true);
    assert.deepEqual(send({json:played}).numbers,numbers);
    for(const patch of [
      {numbers:undefined},{numbers:{...numbers,linked:!linked}},{numbers:{...numbers,hash:'#wheel-1-3'}},
      {numbers:{hash:42,linked}},{example:true},{before:{names:[...numeric.names,'004']}},
      {destination:base+'food-wheel/'},{destination:base+'#wheel-010-013'},
      ...[['001','003'],['001','X','003'],['003','002','001'],['001','001','003']].map(names=>({json:pack({...numeric,names},true)}))
    ])assert.equal(send(patch).numbers,undefined);
    assert.equal(parseSnapshot(JSON.stringify({...source,json,numbers}),lang,101,undefined,readRange).numbers,undefined);
  }
  const destinations=[base,base+'#wheel-021-034',base+'food-wheel/',route,base+'food-wheel/#set-3'];
  for(const from of [...destinations,null,undefined])for(const to of [...destinations,undefined]){
    storage.v=JSON.stringify({...source,destination:from});
    assert.deepEqual(languageCopy(storage,lang,101,to),to&&to===from?init:null);
    assert.equal(storage.v,undefined);
  }
  assert.deepEqual(parseSnapshot(JSON.stringify(source),lang,101),init); // exact Back return
  assert.equal(parseSnapshot(JSON.stringify({...source,destination:route}),lang,101),null);
  for(const at of [0,TTL,TTL+1,-1]){
    storage.v=JSON.stringify({locale:lang,destination:base,json:raw,saved:100});
    assert.deepEqual(languageCopy(storage,lang,100+at,base),at>=0&&at<=TTL?init:null);
    assert.equal(languageCopy(storage,lang,100+at,base),null);
  }
  storage.v=JSON.stringify({locale:lang,destination:base,json:raw,saved:100,sound:false});
  const handoff=languageCopy(storage,lang,101,base);
  assert.equal(handoff.sound,false);assert.equal(pack(handoff,true),raw);
  assert.equal(unpack(JSON.stringify({...init,sound:true})).sound,undefined);
  storage.v=JSON.stringify({locale:lang,destination:base,json:null,saved:100,sound:false});
  assert.deepEqual(languageCopy(storage,lang,101,base),{sound:false});
  for(const angle of [0,42.12345,359.999,null,-1,360,'42']){
    storage.v=JSON.stringify({locale:lang,destination:base,json:raw,saved:100,angle});
    const result=languageCopy(storage,lang,101,base);
    assert.equal(result.angle,angle===null||typeof angle==='number'&&angle>=0&&angle<360?angle:undefined);
    assert.equal(pack(result,true),raw);
  }
  const batch={start:1,size:2,goal:3};
  for(const value of [batch,{...batch,start:-1},{...batch,size:0},{...batch,goal:1},{...batch,start:history.length},{...batch,size:1.5}]){
    storage.v=JSON.stringify({locale:lang,destination:base,json:raw,saved:100,batch:value});
    const current=languageCopy(storage,lang,101,base);
    assert.deepEqual(current.batch,value===batch?batch:undefined);
    assert.equal(pack(current,true),raw);
  }
  const before={names:[...names,'Excluded entry'],example:false};
  storage.v=JSON.stringify({locale:lang,destination:base,json:raw,saved:100,before});
  const restored=languageCopy(storage,lang,101,base);
  assert.deepEqual(restored.before,before);
  assert.equal(pack(restored,true),raw);
  assert.equal(pack(restored,false).includes('Excluded entry'),false);
  assert.equal(unpack(JSON.stringify({...init,before})).before,undefined);
  storage.v=JSON.stringify({locale:lang,destination:base,json:null,saved:100,settings,before});
  assert.deepEqual(languageCopy(storage,lang,101,base),{settings,names:[],history:[],before});
  storage.v=JSON.stringify({locale:lang,destination:base,json:raw,saved:100,before:{names:[...names,'  ']}});
  assert.equal(languageCopy(storage,lang,101,base).before,undefined);
  const run={manual:true,before:true,tiers:[{name:'Gold',count:1},{name:'Silver',count:2}]};
  const pausedRun={locale:lang,destination:base,saved:100,batch:{start:0,size:1,goal:3},before:{names:['A','B','A','C']},
    json:pack({settings,names:['B','C'],history:[{name:'A',time:'09:00',prize:'Gold'}]},true)};
  for(const candidate of [run,{...run,before:['A','C','B']},{...run,tiers:[]},{...run,tiers:[{name:'Other',count:3}]},{...run,manual:1},{...run,tiers:[{name:'Gold',count:1.5}]}]){
    storage.v=JSON.stringify({...pausedRun,run:candidate});
    const restoredRun=languageCopy(storage,lang,101,base);
    assert.equal(!!restoredRun.run,candidate===run);
    if(restoredRun.run)assert.equal(restoredRun.run.before,restoredRun.before.names);
    assert.equal(pack(restoredRun,true),pausedRun.json);
    assert.equal(storage.v,undefined);
  }
  storage.v=JSON.stringify({locale:'invalid',destination:base,json:raw,saved:100});
  assert.equal(languageCopy(storage,lang,100,base),null);assert.equal(storage.v,undefined);
}
console.log('Wheel session files',{runs,langs:langs.length,large:wide.length});
