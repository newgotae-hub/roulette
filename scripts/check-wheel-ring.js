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
  ${extract('groupDial','color')}
  ${extract('ringLayout','draw')}
  ${extract('atPointer','physicalSpin')}
  ({load(entries){
    state.entries=entries;groupDial(entries);
    return {sectors,ticketOrder,...ringLayout(2*Math.PI/entries.length)};
  },pick(rotation){state.rotation=rotation;return atPointer()}})`);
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
