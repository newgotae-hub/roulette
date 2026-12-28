const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const S=require('../assets/js/seat-plan'),W=require('../assets/js/pick-workbook');
let seed=25894112;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
function shuffle(list){
  const next=[...list];
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));[next[i],next[j]]=[next[j],next[i]];
  }
  return next;
}
const sameRow=(a,b)=>a!==b&&Math.abs(a-b)===1&&Math.floor(a/10)===Math.floor(b/10);
function fixture(rows,cols,states){
  const keys=S.places(rows,cols),names=[],fixed=new Set(),blocked=new Set(),slots={};
  A.equal(keys.length,rows*cols);
  for(const [i,k] of keys.entries()){
    if(states[i]===0)blocked.add(k);
    if(states[i]===3)fixed.add(k);
    if(states[i]>=2)names.push(i%4===1?'학교 A':'P '+i);
  }
  const students=S.roster(names),remaining=[...students.keys()];
  for(const [i,k] of keys.entries())if(states[i]>=2)slots[k]=remaining.shift();
  return {rows,cols,slots,fixed,blocked,students,names,move:false,apart:false,flipped:false};
}
const home=c=>new Map(Object.entries(c.slots).map(([k,id])=>[id,+k]));
function valid(c,trial){
  const original=home(c);
  if(c.separate){
    const pos=home({slots:trial});
    if(c.separate.some(([a,b])=>sameRow(pos.get(a),pos.get(b))))return false;
  }
  if(!trial)return false;
  for(const [key,id] of Object.entries(trial)){
    const k=+key;
    if(c.blocked.has(k))return false;
    if(c.fixed.has(k)?id!==c.slots[k]:c.move&&original.get(id)===k)return false;
    if(c.apart&&k%10&&trial[k-1]&&sameRow(original.get(trial[k-1]),original.get(id)))return false;
  }
  return true;
}
// Independent enumerator for small rooms. Place people one at a time, including
// sparse rooms where the only legal swap is into an empty desk.
function feasible(c){
  const open=S.places(c.rows,c.cols).filter(k=>!c.blocked.has(k)&&!c.fixed.has(k));
  const trial=Object.fromEntries([...c.fixed].map(k=>[k,c.slots[k]]));
  const people=open.map(k=>c.slots[k]).filter(Boolean);
  function walk(i){
    if(!valid(c,trial))return false;
    if(i===people.length)return true;
    for(const k of open)if(!trial[k]){
      trial[k]=people[i];
      if(walk(i+1))return true;
      delete trial[k];
    }
    return false;
  }
  return !!people.length&&walk(0);
}
let total=0,exact=0,charts=0,assignments=0;
function verify(c,enumerate=false,randomize=shuffle){
  const before=JSON.stringify(c.slots);
  const trial=S.mix(c,randomize);
  A.equal(JSON.stringify(c.slots),before);
  if(enumerate){A.equal(!!trial,feasible(c),JSON.stringify(c));exact++}
  if(trial){
    A.ok(valid(c,trial));
    A.deepEqual(Object.values(trial).sort(),[...c.students.keys()].sort());
    for(const k of c.fixed)A.equal(trial[k],c.slots[k]);
    for(const k of c.blocked)A.ok(!(k in trial));
    assignments+=Object.keys(trial).length;
  }
  total++;
  return trial;
}
for(const [r,c] of [[1,1],[1,2],[2,1],[1,3],[2,2],[1,4],[1,5],[2,3]]){
  for(let state=0;state<4**(r*c);state++){
    const shape=Array.from({length:r*c},(_,i)=>Math.floor(state/(4**i))%4);
    const a=fixture(r,c,shape);
    for(const move of [false,true])for(const apart of [false,true])verify({...a,move,apart},true);
  }
}
// Compare combinations of locked seats, aisles and selected pairs with full enumeration.
for(const shape of [[2,2,2,2,2,2],[3,2,2,2,0,2],[3,3,2,2,2,1],[3,2,0,2,1,2]]){
  const room=fixture(2,3,shape),ids=[...room.students.keys()];
  const links=ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b]));
  for(let k=0;k<128;k++){
    const separate=links.filter(()=>random()<.35);
    for(const move of [false,true])for(const apart of [false,true])verify({...room,move,apart,separate},true);
  }
  A.ok(!S.write({...room,separate:links}).includes('separate'));
}
function roundtrip(c){
  const restored=S.read(JSON.parse(S.write(c)));
  A.deepEqual(restored.slots,c.slots);
  A.deepEqual(restored.fixed,[...c.fixed]);A.deepEqual(restored.blocked,[...c.blocked]);
  A.equal(restored.text,c.names.join('\n'));
  for(const name of ['rows','cols','flipped','apart','move'])A.equal(restored[name],c[name]);
  const empty=S.read(JSON.parse(S.write(c,true)));
  A.equal(empty.text,'');A.deepEqual(empty.fixed,[]);A.deepEqual(empty.slots,{});
  A.deepEqual(empty.blocked,[...c.blocked]);charts++;
}
for(let r=1;r<=12;r++)for(let col=1;col<=10;col++)for(let i=0;i<6;i++){
  const a=fixture(r,col,Array.from({length:r*col},()=>i===0?2:random()<.12?0:random()<.24?1:random()<.1?3:2));
  a.move=!!(i%2);a.apart=i>1;a.flipped=i>=3;
  let trial=verify(a);
  if(trial)a.slots=trial;
  roundtrip(a);
  const open=r*col-a.fixed.size-a.blocked.size;
  if(open>=2&&a.fixed.size<a.names.length)A.ok(verify({...a,move:true,apart:false},false,x=>x.slice()));
}
for(const [r,c] of [[2,2],[4,6],[12,10]]){
  const a=fixture(r,c,Array(r*c).fill(2));
  A.ok(verify({...a,move:true,apart:true},false,x=>x.slice()));
}
const source=fixture(2,3,[3,2,0,2,2,2]);
const full=JSON.parse(S.write(source));
for(const change of [{version:4},{format:'invalid'},{fixed:[0,0]},{rows:13},{cols:0},{flipped:1},{move:'false'},{apart:null},
  {blocked:[0]},{blocked:[6]},{fixed:[2]},{desks:[0,0,1,2,3,4]},{desks:[0,0,null,2,3,4]},
  {desks:[0,1,null,2,3,null]},{desks:[0,1,null,2,3,'4']},{desks:[]},{names:['a\n','b','c','d','e']},
  {names:['','b','c','d','e']},{names:['a'.repeat(32768),'b','c','d','e']},{names:null}])A.throws(()=>S.read({...full,...change}));
async function sheets(){
  const languages=Object.keys(require('./seating-copy.json'));
  A.equal(languages.length,18);
  for(const lang of languages){
    const file=(lang==='ko'?'':lang+'/')+'seating-chart/index.html';
    const page=fs.readFileSync(file,'utf8');
    const t=JSON.parse(page.match(/id="seat-copy">([^<]+)<\/script>/)[1]);
    for(const key of [...Object.keys(require('./seat-plan-copy.json').ko),'name','numbers','fail'])A.ok(t[key],lang+' '+key);
    for(const id of ['move','apart','numbers','xlsx','save-room','save-chart','open-chart','rp-sheet-dialog'])A.equal(page.split('id="'+id+'"').length,2);
    for(const name of ['js/pick-workbook.js','js/seat-plan.js','js/pick-seating.js','css/pick-seating.css']){
      const sha=crypto.createHash('sha256').update(fs.readFileSync('assets/'+name,'utf8').replace(/\r\n/g,'\n')).digest('hex').slice(0,10);
      A.ok(page.includes(name+'?v='+sha),lang+' '+name);
    }
    const names=['=A1+1','J Café','J Café','<u>student','001'],students=S.roster(names);
    const ids=[...students.keys()];
    const a={...source,names,students,slots:{0:ids[0],1:ids[2],10:ids[1],11:ids[3],12:ids[4]}};
    roundtrip(a);
    const shown=[...S.labels(students,false).values()];
    A.notEqual(shown[1],shown[2]);
    for(const flipped of [true,false])for(const numbers of [true,false]){
      const book=S.sheets({...a,flipped,numbers},t,lang==='ar');
      const [map,list]=book.sheets;
      A.equal(map.rows[flipped?2:0][2],t.board);
      A.equal(map.rows[1][flipped?1:3],'×');
      A.ok(map.rows[1][2].includes('#03'));
      A.equal(list.rows.length,5);
      A.deepEqual(list.rows[1].slice(-4),[4,2,1,'']);
      A.deepEqual(list.rows[0].slice(-4),[1,1,1,'✓']);
      A.equal(list.rtl,lang==='ar');
      const raw=Buffer.from(await W.write(book).arrayBuffer()).toString('utf8');
      A.ok(raw.includes('sheet2.xml')&&raw.includes('sheetId="2"'));
      A.ok(!raw.includes('<f>'));
      A.equal(raw.includes('=A1+1'),!numbers);A.equal(raw.includes('J Café'),!numbers);
      if(numbers)for(const name of names.slice(0,-1))A.ok(!JSON.stringify(book).includes(name));
    }
  }
  console.log('Seating plans',{total,exact,assignments,charts,workbooks:languages.length*4});
}
sheets().catch(e=>{console.error(e);process.exitCode=1});
