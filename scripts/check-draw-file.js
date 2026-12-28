'use strict';
const fs=require('node:fs'),A=require('node:assert/strict');
const {asset,prefix}=require('./event-page');
const {ALL_LOCALES}=require('./legal-shared');
const F=require('../assets/js/draw-file'),P=require('../assets/js/draw-prizes');
const copy=require('./draw-file-copy.json');
const directory=new Map([['007','Same person'],['008','Same person'],['009','=1+1'],['A-010','<img>']]);
const base={pool:[...directory.keys()],directory,mode:'custom',speed:2,order:'asc',drawCount:1,
  used:new Set(['008']),history:[{time:'10:33:00',results:['008'],prize:'Coffee',people:['Same person']}],
  last:['008'],prize:'Coffee',prizes:[{name:'Tea',count:3}]};
const numbered={...base,lastDraw:12,history:[{...base.history[0],draw:3},{...base.history[0],draw:11}]};
for(const privateNames of [true,false]){
  const data=F.unpack(F.pack(numbered,privateNames));
  A.equal(data.lastDraw,12);
  A.deepEqual(P.entries(data.history).map(r=>r[0]),[3,11]);
  A.equal(F.linked(data),privateNames);
}
for(const draw of [undefined,1,3,-1,4.1,'10',null,13]){
  A.equal(F.pack({...numbered,history:[numbered.history[0],{...base.history[0],draw}]}),null);
}
const raw=F.pack(base),privateRaw=F.pack(base,true);
const anonymous=F.unpack(raw),named=F.unpack(privateRaw);
A.equal(F.linked(anonymous),false);A.equal(F.linked(named),true);
for(const text of directory.values())A.ok(!raw.includes(text));
A.deepEqual(F.recover(named).directory,directory);
A.equal(F.recover(anonymous).directory,null);
A.deepEqual(F.recover(anonymous).currentResult,[{label:'008',id:1}]);
A.deepEqual(F.recover(named).availableIds,[0,2,3]);
A.deepEqual(P.entries(anonymous.history),P.entries(named.history));
A.deepEqual(F.unpack('\uFEFF'+raw),anonymous);
const priorOnly=F.unpack(F.pack({...base,directory:null},true));
A.ok(F.linked(priorOnly));A.equal(priorOnly.directory,undefined);
A.deepEqual(priorOnly.history[0].people,['Same person']);
A.deepEqual(F.unpack(F.pack({...base,prizes:[]},false)).prizes,[]);
A.equal(F.unpack(F.pack({...base,prizes:null},false)).prizes,null);
A.equal(F.unpack(F.pack({...base,history:[]},true)).history.length,0);
A.deepEqual(F.unpack(JSON.stringify({...named,winner:'009',future:['009'],seed:'seed'})),named);
for(const value of [null,{},[],0,1,'text','','{}','null', '{oops', 'x'.repeat(F.LIMIT+1), 'あ'.repeat(F.LIMIT/2)])A.equal(F.unpack(value),null);
const row=named.history[0];
const invalid=[
  {version:3},{type:'randomly-pick/wheel'},{mode:'lotto'},{mode:'basic'},{pool:[]},{pool:['A','A']},
  {pool:['007','008','009',' 001 ']},{pool:['007','008','009','B\nA']},{used:['008','008']},{used:[1]},
  {used:['X']},{last:['009']},{last:['008','008']},{last:[]},{order:'bad'},{order:null},{drawCount:0},
  {speed:4},{speed:1.5},{drawCount:Infinity},{drawCount:'1'},{prize:[]},{prize:' '},{prize:1},
  {prizes:{}},{prizes:[{name:'1st',count:4}]},{prizes:[{name:'',count:2}]},{prizes:Array(41).fill({name:'A',count:1})},
  {directory:{}},{directory:['X']},{directory:['A','B','','D']},{directory:['A','B',10,'D']},
  {history:[{...row,people:[]}]},{history:[{...row,results:['008','008']}]},{history:[{...row,results:[]}]},
  {history:[{...row,people:['N\nP']}]},{history:[{...row,time:'x'.repeat(81)}]},{history:[{...row,results:[' ']}]},
  {history:[{...row,prize:undefined}]},{history:[null]},{used:null},{last:null},{prizes:null,pool:['008',null]}
];
for(const patch of invalid)A.equal(F.unpack(JSON.stringify({...named,...patch})),null,JSON.stringify(patch).slice(0,90));
const scale=Array.from({length:10000},(_,i)=>String(i+1));
const big={...base,directory:null,pool:scale,used:new Set(scale),history:[{time:'08:30',prize:'All',results:scale}],last:scale,prize:'All',prizes:[]};
A.equal(F.recover(F.unpack(F.pack(big))).availableIds.length,0);
A.equal(F.pack({...big,pool:scale.concat('extra')}),null);
A.equal(F.pack({...big,history:[...big.history,row]}),null);
A.equal(F.pack({...big,pool:scale.map(s=>s+'X'.repeat(440))}),null);
let tested=0;
for(let total=1;total<=100;total++){
  const pool=scale.slice(0,total);
  for(let drawn=0;drawn<=total;drawn++){
    const last=pool.slice(total-drawn).reverse(),used=new Set(last);
    const history=drawn?[{time:'15:47',prize:'',results:last}]:[];
    const data=F.unpack(F.pack({mode:'basic',pool,used,drawCount:1,speed:2,order:'order',last,prize:'',history,prizes:null}));
    const restored=F.recover(data);
    A.deepEqual(restored.availableIds.map(id=>pool[id]),pool.slice(0,total-drawn));
    A.deepEqual(restored.currentResult.map(x=>pool[x.id]),last);
    const edited=[...pool].reverse().concat('New');
    A.deepEqual(F.eligible(edited,restored.used).map(i=>edited[i]),pool.slice(0,total-drawn).reverse().concat('New'));
    tested++;
  }
}
for(const l of ALL_LOCALES){
  const page=fs.readFileSync('.'+prefix(l)+'luckydraw/index.html','utf8');
  A.ok(Object.values(copy[l]).every(v=>typeof v==='string'&&v.trim()));
  for(const id of ['dialog','file','toggle','save','actions','close','hint','open','include','opt','preview','names','apply','warning','cancel','rounds','ready','prizes','error']){
    A.equal(page.split('id="draw-file-'+id+'"').length,2,id+' '+l);
  }
  for(const name of ['js/draw-file.js','css/draw-file.css','js/lotto.js','js/draw-prizes.js'])A.equal(page.split(asset('/assets/'+name)).length,2,name+' '+l);
  A.ok(page.includes('id="draw-file-dialog" data-clarity-mask="true"'));
  A.ok(page.indexOf('draw-prizes.js')<page.indexOf('draw-file.js')&&page.indexOf('draw-file.js')<page.indexOf('/lotto.js'));
  A.equal(page.split('id="resume-draw"').length,2);
}
console.log('Draw files:',tested,'eligibility and edit scenarios,',invalid.length,'malformed states, 10k winners, opt-in names and',ALL_LOCALES.length,'languages OK');
