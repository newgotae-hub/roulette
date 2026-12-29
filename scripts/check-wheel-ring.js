'use strict';
// Run the same grouping, visual layout and pointer functions as the browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('assets/js/pick-wheel.js','utf8');
function extract(name,next){
  const from=source.indexOf('  function '+name+'(');
  const end=source.indexOf('  function '+next+'(',from);
  assert(from>=0&&end>from,name);
  return source.slice(from,end);
}
const dial=vm.runInNewContext(`let sectors=[],ticketOrder=[],state={};
  ${source.slice(source.indexOf('  const graphemes='),source.indexOf('  function color('))}
  ${extract('ringLayout','draw')}
  ${extract('atPointer','physicalSpin')}
  ${source.slice(source.indexOf('  function nameAt('),source.indexOf('  canvas.onclick='))}
  ({fit:fitRingLabel,marks:dialMarks,hit(x,y,ring,rotation){return nameAt(x,y,ring,rotation,state.entries,sectors,ticketOrder)},load(entries,unique=false){
    const counts=new Map();
    for(const name of entries)counts.set(name,(counts.get(name)||0)+1);
    state.entries=entries;groupDial(entries,unique,counts);
    if(sectors.length>165)return {sectors,ticketOrder,radius:493,marks:dialMarks(sectors,2*Math.PI/entries.length)};
    return {sectors,ticketOrder,...ringLayout(2*Math.PI/entries.length)};
  },pick(rotation){state.rotation=rotation;return atPointer()}})`);
const sample=['체육대회 청팀 참가자 001','체육대회 청팀 참가자 002',
  'Classroom 2026 01','Classroom 2026 02','123456789AA-2026','123456789BB-2026',
  '👩‍🚀👩‍🚀👩‍🚀👩‍🚀','12345…6789','12345----6789','مدرسة الربيع ٠٠١','مدرسة الربيع ٠٠٢'];
const labels=Array.from(dial.load(sample).sectors,s=>s.label);
assert.equal(new Set(labels).size,sample.length);
assert(labels[0].endsWith('001')&&labels[1].endsWith('002'));
assert(labels[2].endsWith('…01')&&labels[3].endsWith('…02'));
assert.equal(labels[6],sample[6]);
assert.equal(labels[7],sample[7]);
let cases=0,tickets=0;
function verify(entries){
  const {positions,sectors,ticketOrder,radial,radius}=dial.load(entries);
  const n=entries.length,k=positions.length,turn=Math.PI*2;
  assert.equal(k,new Set(entries).size);
  assert.equal(new Set(ticketOrder).size,n);
  for(let i=0;i<k;i++){
    const gap=(positions[i+1]??positions[0]+turn)-positions[i];
    assert(gap>=Math.min(turn/k,radial ? .16 : .26)-1e-9);
    if(radial)assert(1.42*(radius+20)*Math.tan(Math.min(Math.PI/4,gap/2))>=10);
    const {start,count,name}=sectors[i];
    for(let j=start;j<start+count;j++){
      for(const delta of [-.499,0,.499]){
        const index=dial.pick(720-(j+delta)*360/n);
        assert.equal(index,ticketOrder[j]);
        assert.equal(entries[index],name);
      }
      tickets++;
    }
  }
  cases++;
  return radius;
}
// Every ticket must refer to its original row, even when duplicate rows are
// interleaved. This is also the row removed by the single-ticket action.
for(const entries of [['C','A','C','B','B','A','C'],['007','7','007','7','٧','007'],
  ['__proto__','constructor','__proto__','🚀','constructor'],
  Array.from({length:10000},(_,i)=>'X'+(i===9999?3:i)),
  Array.from({length:10000},(_,i)=>'X'+(i*17%111))]){
  const expected=new Map();
  entries.forEach((name,i)=>{
    if(!expected.has(name))expected.set(name,[]);
    expected.get(name).push(i);
  });
  const {sectors,ticketOrder}=dial.load(entries);
  assert.deepEqual(Array.from(ticketOrder),[...expected.values()].flat());
  let cursor=0;
  const segments=[...expected].map(([name,indices])=>{
    const start=cursor;cursor+=indices.length;return [name,start,indices.length];
  });
  assert.deepEqual(Array.from(sectors,s=>[s.name,s.start,s.count]),segments);
}
const people=Array.from({length:165},(_,i)=>'P'+i);
assert.equal(verify(people.slice(0,16)),verify(people.slice(0,17)));
verify([...people.slice(0,10),...people.slice(0,4)]);
verify([...Array(200).fill('A'),'B']);
verify(['A',...Array(500).fill('B'),'C']);
for(let k=1;k<=165;k++){
  const names=people.slice(0,k);
  verify(names);
  verify([...names,...Array(1000).fill(names[Math.floor(k/2)])]);
}
console.log('Wheel spacing and pointer checks passed:',cases,'rosters,',tickets,'entries');

// The left half of the dial can wrap below zero after a clockwise turn.
// Test both physical wedges and displaced labels with the wheel at rest.
let hits=0;
for(const items of [people.slice(0,8),[...Array(500).fill('A'),'B','C'],people,Array.from({length:5000},(_,i)=>'N'+i)]){
  const ring=dial.load(items);
  for(const rotation of [0,90,180,270,359.9,721]){
    const hit=(a,r)=>{
      const theta=a+rotation*Math.PI/180;
      return dial.hit(r*Math.sin(theta),-r*Math.cos(theta),ring,rotation);
    };
    ring.ticketOrder.forEach((index,j)=>{
      assert.equal(hit(2*Math.PI*j/items.length,300),items[index]);
      hits++;
    });
    if(items.length<5000)ring.positions.forEach((a,i)=>{
      assert.equal(hit(a,550),ring.sectors[i].name);
      hits++;
    });
  }
}
console.log('Wheel wedge and label hit tests:',hits);

// Repeated names give neighboring wedges different widths. In the paint
// outside the text, a click must match the physical sector at the pointer.
const uneven=['A','A','A','A','B','C','D'];
const rim=dial.load(uneven);
rim.labels=rim.positions.map(()=>({distance:550,width:45,half:.12}));
for(const rotation of [0,32,172,300,621]){
  for(let j=0;j<uneven.length;j++)for(const delta of [-.49,0,.49]){
    const a=2*Math.PI*((j+delta)/uneven.length+rotation/360);
    assert.equal(dial.hit(622*Math.sin(a),-622*Math.cos(a),rim,rotation),uneven[rim.ticketOrder[j]]);
  }
}
const labelInk=vm.runInNewContext('('+extract('labelInk','drawDial').trim()+')');
assert.equal(labelInk('#4549A7'),'#fff');
assert.equal(labelInk('#FACC32'),'#131c2d');

// Use the renderer's actual canvas calls, including both label layouts.
const summarize=vm.runInNewContext(source.slice(source.indexOf('  function entrySummary('),source.indexOf('  app.innerHTML='))+';entrySummary',{
  lang:'ko',entryLabel:'이름',ticketLabel:'응모권',copy:{count:'총 {count}명'},renderString:(s,key,n)=>s.replace('{'+key+'}',n)
});
assert.equal(summarize(7,10),'이름 7 · 응모권 10');
assert.equal(summarize(7,7),'총 7명');
assert.equal(summarize(1,10000),'이름 1 · 응모권 10,000');
const paintRadii=vm.runInNewContext(`
  (n)=>{
    const radii=[],trial=false,innerWidth=390,purpose=false,collection=null,state={entries:Array(n),palette:1,rotation:0};
    const sectors=Array.from({length:n},(_,i)=>({name:''+i,label:''+i,start:i,count:1}));
    const ctx=new Proxy({arc(x,y,r){if(!x&&!y)radii.push(r)},measureText(){return {width:30}}},{get:(o,k)=>o[k]||(()=>{})});
    const palettes=[[],['#766bfa','#ffa98a','#ffda69','#79dfbd']],stage={classList:{toggle(){}}};
    const hidePeek=()=>{},canvas={clientWidth:310,setAttribute(){}},$=()=>({}),renderString=()=>'',copy={},lang='en';
    ${source.slice(source.indexOf('  function entrySummary('),source.indexOf('  app.innerHTML='))}
    let drawnRing;
    ${extract('color','drawDial')}
    ${extract('ringLayout','draw')}
    ${extract('draw','showSingleWinner').split('  const nextTools=')[0]}
    draw();
    return radii.filter(r=>r===639).length;
  }`);
for(const n of [1,8,16,32,77,195])assert.equal(paintRadii(n),n);
console.log('Full wheel fill, label contrast, repeated-name edge taps OK');

const numbered=['수…001','수요일 실습 참가자 001','수요일 실습 참가자 002','수요일 실습 참가자 000010','팀원 1','👩‍🚀🌕🚀🌕🌕🌕🌕🌕🌕🌕 002'];
const measured={measureText(text){return {width:Array.from(text).length*10}}};
const entries=dial.load(numbered).sectors;
const reserved=new Set(entries.flatMap(s=>[s.name,s.label]));
const fitted=entries.map(s=>dial.fit(measured,s,45,reserved));
assert.equal(new Set(fitted).size,entries.length);
assert.equal(fitted[0],numbered[0]);
assert.equal(fitted[4],numbered[4]);
assert(fitted[2].length<=5);
assert(fitted[3].endsWith('000010'));
assert(fitted[5].startsWith('👩‍🚀'));

let markHits=0;
for(const n of [166,199,200,240,499,999,1000,3098,6000,10000]){
  const names=Array.from({length:n},(_,i)=>'Slot'+i);
  const plain=dial.load(names,true);
  const copy=dial.load(names);
  assert.deepEqual([...plain.sectors],[...copy.sectors]);
  assert.deepEqual([...plain.ticketOrder],[...copy.ticketOrder]);
  for(const values of [names,names.concat(Array(n).fill(names[31])),names.concat(Array(4*n).fill(names[0]))]){
    const {sectors,ticketOrder}=dial.load(values);
    const size=values.length,tau=Math.PI*2;
    const marks=dial.marks(sectors,tau/size);
    assert(marks.length>0&&marks.length<=16);
    for(const rotation of [0,27.88,213,359.999]){
      const ring={radius:493,marks};
      for(const mark of marks){
        const a=mark.angle+rotation*Math.PI/180;
        assert.equal(dial.hit(564*Math.sin(a),-564*Math.cos(a),ring,rotation),names[mark.index]);
        markHits++;
      }
      for(let i=0;i<size;i+=13){
        const a=tau*i/size+rotation*Math.PI/180;
        assert.equal(dial.hit(407*Math.sin(a),-407*Math.cos(a),ring,rotation),values[ticketOrder[i]]);
        markHits++;
      }
    }
  }
}
console.log('Dense marks and ticket checks:',markHits);

// A stale animation callback or a second activation must never record another winner.
const launch=vm.runInNewContext(`(seconds,sample,skip,series=false,reduced=false,demoCount=0)=>{
  const state={entries:Array(57).fill('T'),rotation:123.45},ticketOrder=state.entries.map((_,i)=>i);
  const reveal={hidden:true},canvas={style:{}},pointerName={},performance={now:()=>0};
  let next,calls=0,winner=null,results=0;
  const RLTRandom={float(){calls++;return sample}};
  function requestAnimationFrame(fn){next=fn;return 1}
  function cancelAnimationFrame(){}
  function setTimeout(fn){fn()}
  ${extract('atPointer','physicalSpin')}
  ${extract('physicalSpin','revealDial')}
  physicalSpin(seconds,reduced,i=>{winner=i;results++},demoCount);
  const visible=!reveal.hidden;
  if(!reduced){
    next(seconds*300);
    const press=reveal.onclick;
    if(skip&&press){press();press()}
    next(seconds*1100);
  }
  return {winner,angle:state.rotation,visible,hidden:reveal.hidden,calls,results};
}`);
for(const seconds of [1,4,7,12,15])for(let i=0;i<200;i++){
  const normal=launch(seconds,i/200,false);
  const trial=launch(seconds,i/200,false,false,false,8);
  assert.equal(trial.winner,Math.floor((360-trial.angle)/45+.5)%8);
  assert.deepEqual(launch(seconds,i/200,true,false,false,8),trial);
  assert.equal(trial.angle,normal.angle);
  assert(normal.visible&&normal.hidden&&normal.calls===1&&normal.results===1);
  assert.deepEqual(launch(seconds,i/200,true),normal);
  assert.deepEqual({...launch(seconds,i/200,true,true)},{...normal,visible:false});
  assert.deepEqual({...launch(seconds,i/200,false,false,true)},{...normal,visible:false});
}
console.log('Single spin reveal: 1000 speeds across real and practice modes OK');
