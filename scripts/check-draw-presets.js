'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {asset,prefix,esc}=require('./event-page');
const {ALL_LOCALES}=require('./legal-shared');
const source=fs.readFileSync('assets/js/lotto.js','utf8');
const segment=(a,b)=>{
  const start=source.indexOf(a),end=source.indexOf(b,start);
  assert(start>=0&&end>start,a);
  return source.slice(start,end);
};
const langMap=require('../assets/js/number-copy.json');
assert.deepEqual(Object.keys(langMap).sort(),[...ALL_LOCALES].sort());
const field=n=>({value:String(n),get valueAsNumber(){return Number(this.value)},validity:{valid:true}});
let passed=0;
for(const lang of ALL_LOCALES) {
  const html=fs.readFileSync('.'+prefix(lang)+'luckydraw/index.html','utf8');
  const m=langMap[lang];
  const locale=Array.from(html.matchAll(/<script type="application\/json" id="number-strings" data-lang="([^"]+)">([^<]+)<\/script>/g));
  assert.equal(locale.length,1,lang);
  assert.equal(locale[0][1],lang);
  assert.deepEqual(JSON.parse(locale[0][2]),m);
  assert(html.indexOf(locale[0][0])<html.indexOf('src="/assets/js/lotto.js'));
  assert.deepEqual(Object.keys(m).sort(),Object.keys(langMap.en).sort());
  assert(Object.values(m).every(v=>typeof v==='string'&&v.trim().length>0));
  assert(!source.includes(m.faq1A));
  assert(!html.includes(lang==='ko'?langMap.en.faq1A:langMap.ko.faq1A));
  assert.equal(html.split('id="draw-presets"').length,2);
  assert.equal(html.split(asset('/assets/js/lotto.js')).length,2);
  assert(html.includes('>'+esc(m.tabCustom)+'</button>')&&m.tabCustom.includes(lang==='ko'?'엑셀':'Excel'),lang);
  assert.equal(html.split('id="draw-extras"').length,2);
  assert(html.indexOf('id="input-custom-draw-count"')<html.indexOf('id="ticket-open"'),lang);
  assert(html.indexOf('id="pdraw-panel"')<html.indexOf('id="toggle-sound"'),lang);
  assert(html.includes('>'+esc(m.tabBasic)+'</button>'),lang);
  const box=html.match(/<!--range-presets-->(.*?)<!--\/range-presets-->/)[1];
  const choices=Array.from(box.matchAll(/data-pool="(\d+)" data-picks="(\d+)" aria-pressed="(\w+)">([^<]+)<\/button>/g),([_,pool,picks,initial,label])=>({
    dataset:{pool,picks},initial,label,setAttribute(key,value){this[key]=value}
  }));
  assert.deepEqual(choices.map(b=>[b.dataset.pool,b.dataset.picks,b.initial]),[['45','6','true'],['30','1','false'],['100','1','false']]);
  assert.equal(new Set(choices.map(c=>c.label)).size,3);
  const fmt=new Intl.NumberFormat(lang);
  for(const b of choices){
    const {pool,picks}=b.dataset;
    assert.equal(b.label,lang==='ko'&&pool==='45'?'로또 6/45':esc(m.quickFor.replace('{n}',fmt.format(pool)).replace('{k}',fmt.format(picks))),lang);
  }
  const used=new Set(['7','29','45','99']);
  const state={mode:'basic',history:[17],currentResult:['7'],used:{basic:used}};
  const ui={quickRanges:choices,inpFirst:field(1),inpTotal:field(45),inpDrawBasic:field(6)};
  let changes=0;
  const {chooseRange,syncRanges}=vm.runInNewContext(
    segment('function eligibleIds()', 'function syncCustomPoolSmooth')+
    segment('function readRange(', 'function switchTab(')+
    segment('function matchesRange(', 'function updateAvailability(')+
    '\n({chooseRange,syncRanges})',
    {state,ui,window:{PickDrawFile:require('../assets/js/draw-file')},initEngine(){changes++},renderSlots(){syncRanges()}}
  );
  syncRanges();
  chooseRange(choices[0]);
  assert.equal(changes,0);
  assert.deepEqual(state.currentResult,['7']);
  for(const key of ['drawing','prizes','directory','mode']) {
    state[key]=key==='mode'?'custom':key==='prizes'?[]:true;
    syncRanges();
    assert(choices.every(b=>b.disabled));
    chooseRange(choices[1]);
    assert.equal(changes,0);
    state[key]=key==='mode'?'basic':null;
  }
  syncRanges();
  for(const i of [1,2,0,2,1,0]){
    const b=choices[i];
    chooseRange(b);
    assert.equal(choices.filter(x=>x['aria-pressed']==='true').length,1);
    assert.equal(b['aria-pressed'],'true');
    assert.equal(state.pool.length,Number(b.dataset.pool));
    assert.equal(ui.inpDrawBasic.valueAsNumber,Number(b.dataset.picks));
    const remaining=Array.from(state.availableIds,i=>state.pool[i]);
    assert.deepEqual(remaining,Array.from({length:state.pool.length},(_,i)=>String(i+1)).filter(num=>!used.has(num)));
    assert.equal(used.size,4);
    assert.deepEqual(state.history,[17]);
    passed++;
  }
  ui.inpDrawBasic.value='3';
  syncRanges();
  assert(choices.every(b=>b['aria-pressed']==='false'));
}
console.log('Number presets:',ALL_LOCALES.length,'locales,',passed,'range changes keep history and exclusions, manual input and locks.');

// The printed range and the file loader must agree even across a width change.
const {readRange}=vm.runInNewContext(segment('function readRange(', 'function preparePool(')+'\n({readRange})');
const files=require('../assets/js/draw-file');
for(const [a,b,first,last,size] of [
  ['007','12','007','012',6],['0','0','0','0',1],['001','010','001','010',10],['90','0100','0090','0100',11],
  ['٠٠٧','٠١٠','007','010',4],['００７','010','007','010',4],['०१','३','01','03',3],
  ['๐๑','๓','01','03',3],['999','1002','999','1002',4],['990000','999999','990000','999999',10000]
]){
  const pool=Array.from(readRange(a,b).pool);
  assert.equal(pool.length,size);assert.equal(pool[0],first);assert.equal(pool.at(-1),last);
  const record={mode:'basic',pool,used:new Set([last]),drawCount:size,speed:2,order:'order',last:[last],prize:'',history:[],prizes:null};
  const loaded=files.unpack(files.pack(record));
  assert.deepEqual(loaded.pool,pool);assert.equal(files.recover(loaded).availableIds.length,size-1);
}
for(const [a,b] of [['1',''],['-1','0'],['1e4','10001'],['0','10000'],['100','99'],['1.5','5'],['1000000','1000000']]){
  assert(readRange(a,b).error);
}
for(const pool of [['01','3'],['1','1'],['999999','1000000'],['001','02'],['A'],['-1']]){
  assert.equal(files.pack({mode:'basic',pool,used:new Set(),drawCount:1,speed:1,order:'order',last:[],prize:'',history:[],prizes:null}),null);
}
console.log('Range padding, localized digits, file round trips, limits and invalid ranges OK');

// Check both next-draw controls against the actual exclusion set, including
// pools restored from a saved session with no visible history.
for(const locale of ALL_LOCALES){
  const ui={inpFirst:field(1),inpTotal:field(45),inpDrawBasic:field(6),inpDrawCustom:field(1)};
  const state={mode:'basic',locale,history:[{results:['1','2','3','4','5','6']}],
    used:{basic:new Set(['1','2','3','4','5','6'])},pool:[],availableIds:[]};
  const fields={};
  const {preparePool,resetPool,syncDrawActions,poolActions,undoResetLabels}=vm.runInNewContext(
    segment('const drawLabels =','const ballColors')+
    segment('function eligibleIds()', 'function syncCustomPoolSmooth')+
    segment('const poolActions=', 'function switchTab(')+
    segment('function getDrawCount()', 'function matchesRange(')+
    '\n({preparePool,resetPool,syncDrawActions,poolActions,undoResetLabels})',
    {state,ui,window:{},document:{getElementById:id=>fields[id]??={}},
      t:key=>langMap[locale][key],initEngine(){},renderSlots(){syncDrawActions()}});
  const [pick,reset]=poolActions[locale],fmt=n=>n.toLocaleString(locale);
  function check(n,button){
    assert.equal(state.availableIds.length,n);
    for(const suffix of ['','-mobile']){
      assert.equal(fields['label-btn-draw'+suffix].textContent,pick.replace('{n}',fmt(n)).replace('{k}',fmt(6)));
      assert.equal(fields['label-btn-reset'+suffix].textContent,button);
    }
  }
  preparePool();
  const restore=reset.replace('{n}',fmt(45));
  check(39,restore);
  resetPool();check(45,undoResetLabels[locale]);assert.equal(state.history.length,1);
  resetPool();check(39,restore);assert.equal(state.used.basic.size,6);
  state.history=[];syncDrawActions();check(39,restore);
  ui.inpDrawBasic.value='40';syncDrawActions();
  assert.equal(fields['label-btn-draw'].textContent,langMap[locale].btnDraw);
  state.prizes=[{count:1}];syncDrawActions();
  assert.equal(fields['label-btn-draw-mobile'].textContent,langMap[locale].btnDraw);
}
console.log('Next round labels, excluded numbers, undo reset and history independence:',ALL_LOCALES.length,'locales');
