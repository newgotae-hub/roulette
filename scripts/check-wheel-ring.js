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
  ({fit:fitRingLabel,hit(x,y,ring,rotation){return nameAt(x,y,ring,rotation,state.entries,sectors,ticketOrder)},load(entries){
    state.entries=entries;groupDial(entries);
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
