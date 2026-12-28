/* Seat numbers follow the board. Reversing the view never moves a student. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else window.SeatPlan=factory();
})(function(){
  'use strict';
  const valid=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  const places=(rows,cols)=>Array.from({length:rows*cols},(_,i)=>Math.floor(i/cols)*10+i%cols);
  function roster(names){
    const counts=new Map(),students=new Map();
    for(const raw of names){
      const name=raw.trim();
      if(!name)continue;
      const n=(counts.get(name)||0)+1;
      counts.set(name,n);students.set(JSON.stringify([name,n]),name);
    }
    return students;
  }
  function labels(students,hidden){
    const seen=new Set(),repeated=new Set(),labels=new Map();
    let count=0;
    for(const name of students.values()){
      if(seen.has(name))repeated.add(name);
      seen.add(name);
    }
    for(const [id,name] of students){
      const code='#'+String(++count).padStart(2,'0');
      labels.set(id,hidden?code:repeated.has(name)?name+' · '+code:name);
    }
    return labels;
  }
  // Reject complete samples that retain an old seat or an immediate horizontal
  // neighbor. A bounded local search handles especially tight small classrooms.
  function mix({rows,cols,slots,fixed,blocked,move,apart,separate=[]},shuffle){
    const keys=places(rows,cols).filter(k=>!blocked.has(k));
    const open=keys.filter(k=>!fixed.has(k));
    const original=new Map(keys.filter(k=>slots[k]).map(k=>[slots[k],k]));
    const people=open.map(k=>slots[k]).filter(Boolean);
    const previous=(a,b)=>a&&b&&Math.floor(original.get(a)/10)===Math.floor(original.get(b)/10)&&
      Math.abs(original.get(a)-original.get(b))===1;
    const neighbors=k=>[k%10?k-1:-1,k%10<9?k+1:-1];
    const edges=Object.fromEntries(keys.map(k=>[k,neighbors(k)]));
    const pairs=new Map();
    for(const [a,b] of separate){
      if(!pairs.has(a))pairs.set(a,new Set());
      if(!pairs.has(b))pairs.set(b,new Set());
      pairs.get(a).add(b);pairs.get(b).add(a);
    }
    function conflicts(a,b){
      return b&&((apart&&previous(a,b))||pairs.get(a)?.has(b));
    }
    function matches(k,id,plan){
      if(move&&original.get(id)===k)return false;
      return (!apart&&!pairs.size)||!edges[k].some(j=>conflicts(id,plan[j]));
    }
    const locked={};
    for(const k of fixed){
      if(edges[k].some(j=>conflicts(slots[k],locked[j])))return null;
      locked[k]=slots[k];
    }
    if(!people.length)return null;
    if(move&&open.length===1)return null;
    for(let i=0;i<96;i++){
      const order=shuffle(open),trial={...locked};
      let ok=true;
      for(let j=0;j<people.length;j++){
        if(!matches(order[j],people[j],trial)){ok=false;break}
        trial[order[j]]=people[j];
      }
      if(ok)return trial;
    }
    // Rotating the entire set of open desks is always valid for "move" alone.
    if(!apart&&!pairs.size){
      const cycle=shuffle(open),trial={...locked};
      cycle.forEach((k,i)=>{if(slots[k])trial[cycle[(i+1)%cycle.length]]=slots[k]});
      return trial;
    }
    const trial={...locked},order=shuffle(open),pending=shuffle(people);
    let budget=240000;
    function search(){
      if(!pending.length)return true;
      let who=0,options=null;
      for(let i=0;i<pending.length;i++){
        if((budget-=order.length)<0)return false;
        const list=order.filter(k=>!trial[k]&&matches(k,pending[i],trial));
        if(!list.length)return false;
        if(!options||list.length<options.length){who=i;options=list}
        if(list.length===1||pending.length>16)break;
      }
      const [person]=pending.splice(who,1);
      for(const k of options){
        trial[k]=person;
        if(search())return true;
        delete trial[k];
        if(budget<0)break;
      }
      pending.splice(who,0,person);
      return false;
    }
    return search()?trial:null;
  }
  const format='randomly-pick/seating-chart';
  const maxBytes=8*1024*1024;
  const fail=()=>{throw Error('Invalid seating chart')};
  function write({rows,cols,names,flipped,slots,fixed,blocked,move,apart},empty=false){
    const ids=empty?[]:[...roster(names).keys()];
    const data={format,version:1,rows,cols,flipped,move,apart,blocked:[...blocked],
      names:empty?[]:names,fixed:empty?[]:[...fixed],
      desks:places(rows,cols).map(k=>empty||!slots[k]?null:ids.indexOf(slots[k]))};
    read(data); // No silent truncation when the roster or an entry is too long.
    const json=JSON.stringify(data);
    if(new TextEncoder().encode(json).byteLength>maxBytes)fail();
    return json;
  }
  function read(data){
    if(data?.format!==format||data.version!==1||!valid(data.rows,1,12)||!valid(data.cols,1,10))fail();
    const {rows,cols,names,desks,fixed,blocked,flipped,move,apart}=data;
    const keys=places(rows,cols);
    if(![flipped,move,apart].every(v=>typeof v==='boolean'))fail();
    if(![names,desks,fixed,blocked].every(a=>Array.isArray(a)&&a.length<=keys.length))fail();
    if(desks.length!==keys.length||names.some(s=>typeof s!=='string'||!s||s.trim()!==s||s.length>32767||/[\r\n]/u.test(s)))fail();
    for(const set of [fixed,blocked])if(new Set(set).size!==set.length||!set.every(k=>keys.includes(k)))fail();
    const ids=[...roster(names).keys()],seen=new Set(),slots={};
    for(const [i,k] of keys.entries()){
      const n=desks[i];
      if(n===null){if(fixed.includes(k))fail();continue}
      if(!valid(n,0,names.length-1)||seen.has(n)||blocked.includes(k))fail();
      seen.add(n);slots[k]=ids[n];
    }
    if(seen.size!==names.length)fail();
    return {rows,cols,slots,fixed,blocked,flipped,move,apart,example:false,text:names.join('\n')};
  }
  function sheets({rows,cols,slots,students,fixed,blocked,flipped,numbers},t,rtl=false){
    const ids=[...students.keys()],show=labels(students,numbers);
    const keys=places(rows,cols),at=new Map(keys.map((k,i)=>[slots[k],i]));
    const colsOnScreen=keys.slice(0,cols).map(k=>k+1);
    if(flipped)colsOnScreen.reverse();
    const room=[];
    for(let r=0;r<rows;r++){
      const row=[t.rows+' '+(r+1)];
      for(const c of colsOnScreen){
        const n=r*cols+c,k=keys[n-1],person=show.get(slots[k]);
        row.push(blocked.has(k)?'×':String(n).padStart(2,'0')+(fixed.has(k)?' *':'')+'\n'+(person||'—'));
      }
      room.push(row);
    }
    const board=['',...Array.from({length:cols},(_,i)=>i===Math.floor((cols-1)/2)?t.board:'')];
    room.unshift(board);
    if(flipped)room.reverse();
    const plan={sheetName:t.nav,columns:[t.seat,...colsOnScreen.map(n=>t.cols+' '+n)],rows:room,grid:true,
      widths:[17,...colsOnScreen.map(()=>22)]};
    const rowFor=id=>{
      const i=at.get(id);
      return [i+1,Math.floor(i/cols)+1,i%cols+1,fixed.has(keys[i])?'✓':''];
    };
    const detail={sheetName:t.roster,rtl,columns:['#',...(numbers?[]:[t.name]),t.seat,t.rows,t.cols,t.lock],
      rows:ids.map((id,i)=>[i+1,...(numbers?[]:[students.get(id)]),...rowFor(id)]),
      widths:[11,...(numbers?[]:[32]),15,15,15,25],numericColumns:numbers?[0,1,2,3]:[0,2,3,4]};
    return {sheets:[plan,detail]};
  }
  return {roster,labels,places,mix,write,read,maxBytes,sheets};
});
