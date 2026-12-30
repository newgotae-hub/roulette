'use strict';
const A=require('node:assert/strict'),fs=require('node:fs');
const {encodeWeighted:encode,decodeWeighted:decode,decode:plain}=require('../assets/js/wheel-invite');
const W=require('../assets/js/weighted-engine'),{ALL_LOCALES}=require('./legal-shared');
const {prefix,asset,esc}=require('./event-page');
const rows=[{name:'A',weight:'7.50'},{name:'ع',weight:'٠٫٠١'},{name:'A',weight:'2,49'},{name:'OFF',weight:'0'},{name:'茶 🍵',weight:'10000'}];
const {readStyle}=require('../assets/js/wheel-invite');
const presentation={title:'Prize 🏆',palette:3,background:2};
A.deepEqual(readStyle({...presentation,extra:true,rows},true),presentation);
for(const patch of [{title:'\n'},{title:1},{title:'x'.repeat(61)},{background:3},{palette:5},{palette:false}]){
  A.equal(readStyle({...presentation,...patch},true),undefined);
}
const original={rows,background:1,title:'테스트',settings:{palette:4,seconds:12}};
const source={...original,history:[{label:'secret',units:1,total:1}],landed:.5,results:'hidden'};
const publicLink=encode(source,true,W);
A.equal(plain(publicLink),null);
A.ok(!/hidden|secret|history|landed/.test(Buffer.from(publicLink.slice(5),'base64url').toString('utf8')));
A.deepEqual(W.compile(decode(publicLink,W).rows),W.compile(rows));
const noList={...original,rows:[],title:''};
for(const opt of [undefined,null,false,1,'true',{}]){
  const link=encode(source,opt,W);
  A.deepEqual(decode(link,W),noList);
}
let runs=0;
for(const seconds of [3,5,8,12])for(let palette=0;palette<5;palette++)for(let background=0;background<3;background++){
  for(const weight of ['0','0.01','0.10','2.5','10000','１２.３％','๐.๐๒']){
    const values=[...rows,{name:'new',weight}],input={...source,rows:values,background,settings:{seconds,palette}};
    const output=decode(encode(input,true,W),W);
    A.deepEqual(W.compile(output.rows),W.compile(values));A.equal(output.rows.length,6);
    A.deepEqual(output.settings,input.settings);A.equal(output.background,background);A.equal(output.title,input.title);
    runs++;
  }
}
const invalid=[
  ['w',0,2,1,'',[]],['w',8,3,1,'',[]],['w',0,5,-1,'',[]],['w',0,5,1,'A'.repeat(61),[]],
  ['w',0,5,1,'', [['A',0]]], ['w',0,5,1,'', [['A',-1]]],['w',0,5,1,'', [['B',.8]]],
  ['w',0,5,1,'', [['A',1000001]]], ['w',0,5,1,'', [['A',100,'extra']]],
  ['w',0,5,1,'', [['A\nB',3]]],['w',0,5,1,'', [['',20]]],['w',0,5,1,'', [] , true],
  ['w',0,5,1,'', [['A','1']]],['w',0,5,1,'', [['A'.repeat(81),1]]],
  ['w',0,5,1,'', [['\u202eA',1]]],['w',0,5,1,'', [['\ud800',1]]],['w',0,5,1,'', {}],
  [0,4,1,0,0,'',['A']],null,[],{}
];
for(const bad of invalid)A.equal(decode('#rp1-'+Buffer.from(JSON.stringify(bad)).toString('base64url'),W),null);
// Legacy links stay byte-identical. Compact representations are a fallback
// only for oversize lists, and must recover all labels AND all integer ticks.
const wire=value=>'#rp1-'+Buffer.from(JSON.stringify(value)).toString('base64url');
const unpack=token=>JSON.parse(Buffer.from(token.slice(5),'base64url').toString());
A.equal(publicLink,wire(['w',4,12,1,source.title,rows.map(r=>[r.name,W.ticks(r.weight)])]));
const crowded=Array(150).fill({name:'6-letter',weight:'1'});
const cases=[
  crowded,
  Array.from({length:200},(_,i)=>({name:'행운'+String(i).padStart(3,'0'),weight:['0','1','0.01','10000','١٫٢٥'][i%5]})),
  Array.from({length:200},(_,i)=>({name:['A|B','C','가','가','🍕'][i%5],weight:['1','0','0,01','10000'][i%4]})),
  Array.from({length:115},(_,i)=>({name:'ID '+i,weight:String(i)})),
  Array.from({length:100},(_,i)=>({name:(i%2?'A':'B')+'|'+i,weight:'1'}))
];
for(const values of cases){
  const prefs={...source,rows:values};
  A.ok(wire(['w',4,12,1,source.title,values.map(r=>[r.name,W.ticks(r.weight)])]).length>1500);
  const hash=encode(prefs,true,W);
  A.ok(hash&&hash.length<=1500);
  A.equal(plain(hash),null);
  A.equal(encode(prefs,false,W),encode(noList,false,W));
  const result=decode(hash,W);
  A.deepEqual(result.rows.map(r=>[r.name,W.ticks(r.weight)]),values.map(r=>[r.name,W.ticks(r.weight)]));
  A.deepEqual(W.compile(result.rows),W.compile(values));
}
const sample=unpack(encode({...source,rows:cases[1]},true,W)),{names,units,order}=sample[5];
const broken=[
  {names:null},{names:[]},{names:{...names,body:'x|'.repeat(200)}},{names:{...names,tail:[]}},
  {order:order.slice(1)},{order:'?'+order.slice(1)},{order:[]},{order:order+'0'},
  {units:[]},{units:[0]},{units:units.concat(123)},{units:units.map(()=>-1)},{units:units.map(()=>0)},
  {units:units.map(()=>1.5)},{units:units.map(()=>1000001)},{units:units.map(()=>null)},
  {order:undefined},{extra:'ignored'}
];
for(const patch of broken)A.equal(decode(wire([...sample.slice(0,5),{...sample[5],...patch}]),W),null);
A.equal(encode({...source,rows:Array(201).fill(crowded[0])},true,W),null);
A.equal(encode({...source,rows:Array.from({length:150},(_,i)=>({name:i+'-long-label-'+i,weight:'1'}))},true,W),null);
console.log({compact:cases.length,malformed:broken.length});
if(!process.argv.includes('--codec')){
  for(const lang of ALL_LOCALES){
    const page=fs.readFileSync('.'+prefix(lang)+'weighted-wheel/index.html','utf8');
    const mark=page.indexOf('rp:invite-ready');
    A.ok(mark>0&&mark<page.indexOf('pick-language.js'),lang+' early fragment guard');
    const data=JSON.parse(page.split('id="wd-data">')[1].split('</script>')[0]);
    const tools=JSON.parse(page.split('id="ev-copy">')[1].split('</script>')[0]);
    A.ok(tools.apply&&tools.duration&&data.ui[3]&&data.ui[14]);
    A.ok(tools.review&&page.includes('aria-controls="ww-probabilities" aria-expanded="false">'+esc(tools.review)+'</button>'),lang+' Excel odds');
    A.ok(page.includes('id="ww-probabilities" data-clarity-mask="true" hidden'),lang+' private preview');
    A.equal(data.edit,require('./wheel-design.json')[lang].edit);
    const guide=page.split('<section class="ev-guide"')[1].split('</section>')[0];
    A.ok(!/[{}]|undefined/.test(guide));
    A.ok(guide.includes('<span id="wd-how-label">'+esc(data.edit)+'</span>'),lang+' weighted guide shortcut');
    for(const name of ['edit','titleLabel','items','link'])A.ok(guide.includes(esc(data[name])),lang+' '+name);
    A.ok(guide.includes(esc(require('./wheel-privacy.json')[lang].guide[2])));
    A.ok(data.large?.trim());A.equal(data.large,require('./share-copy')[lang].large);
    for(const file of ['css/pick-weighted.css','css/wheel-design.css','js/wheel-design.js','js/wheel-invite.js','js/pick-weighted.js','js/weighted-engine.js']){
      A.equal(page.split(asset('/assets/'+file)).length,2,lang+' '+file);
    }
  }
}
console.log({weightedCombinations:runs,rejected:invalid.length,pages:process.argv.includes('--codec')?0:ALL_LOCALES.length});
