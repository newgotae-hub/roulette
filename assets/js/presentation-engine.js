/* A speaker is identified by the source row, even when names repeat.
   The published timetable remains a plan. The timer records actual speaking time separately. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RPPresentation=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const limit=200,cap=24*3600*1000;
  const range=n=>Array.from({length:n},(_,i)=>i);
  const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  const namesOK=names=>Array.isArray(names)&&names.length>0&&names.every(x=>typeof x==='string'&&x.trim()&&!/[\n\r]/.test(x));
  const validNames=names=>namesOK(names)&&names.length<=limit;
  const defaults={duration:300,gap:60,start:9*3600,budget:45*60};
  function initial(names,teams=null,example=false){
    return {names,teams,example,...defaults,order:range(names.length),absent:[],locked:[],done:[],elapsed:0};
  }
  function read(data){
    if(!data||!validNames(data.names))return null;
    const {names,teams,order,absent=[],locked,duration,gap,start,budget,done,elapsed,example}=data;
    const n=names.length;
    const ids=a=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length&&a.every(i=>integer(i,0,n-1));
    if(!(teams===null||Array.isArray(teams)&&teams.length===n&&teams.every(namesOK)))return null;
    if(!ids(order)||!order.length||!ids(absent)||order.length+absent.length!==n||
       new Set([...order,...absent]).size!==n||!ids(locked)||locked.some(i=>i>=order.length)||
       !integer(duration,1,5400)||!integer(gap,0,1800)||
       !integer(start,0,86399)||start%60!==0||!integer(budget,60,86400)||budget%60!==0||
       !Array.isArray(done)||done.length>order.length||!done.every(v=>integer(v,0,cap))||!integer(elapsed,0,cap)||
       done.length===order.length&&elapsed!==0)return null;
    return {names,teams,order,absent,locked,duration,gap,start,budget,done,elapsed,example:!!example};
  }
  function plan(s){
    const n=s.order.length,available=s.budget-Math.max(0,n-1)*s.gap;
    const rows=s.order.map((id,i)=>{
      const begin=s.start+i*(s.duration+s.gap);
      return {id,begin,end:begin+s.duration};
    });
    const end=n?rows[n-1].end:s.start;
    return {rows,end,balance:s.budget+s.start-end,fit:n?Math.min(5400,Math.floor(available/n)):0};
  }
  const pad=n=>String(n).padStart(2,'0');
  function span(seconds){
    const abs=Math.abs(seconds),h=Math.floor(abs/3600);
    return (seconds<0?'−':'')+(h?h+':':'')+pad(Math.floor(abs%3600/60))+':'+pad(abs%60);
  }
  function time(seconds){
    const day=Math.floor(seconds/86400);
    return pad(Math.floor(seconds/3600)%24)+':'+pad(Math.floor(seconds/60)%60)+(seconds%60?':'+pad(seconds%60):'')+(day?' (+'+day+')':'');
  }
  // Active turns and absent source rows form a partition. Names can repeat.
  function cannotRemove(s) {
    return s.order.slice(0,s.done.length+Number(s.elapsed>0));
  }
  function attendance(s,absent) {
    if(!Array.isArray(absent)||absent.length>=s.names.length||
       !absent.every(id=>integer(id,0,s.names.length-1)))return null;
    const off=new Set(absent);
    if(off.size!==absent.length||cannotRemove(s).some(x=>off.has(x)))return null;
    const pinned=new Set(s.locked.map(i=>s.order[i]));
    const order=s.order.filter(id=>!off.has(id));
    for(const id of s.absent)if(!off.has(id))order.push(id);
    const locked=order.flatMap((id,i)=>pinned.has(id)?[i]:[]);
    return {...s,order,locked,absent:Array.from(off)};
  }
  function classroom() {
    const group=range(30).map(i=>String(i+1).padStart(2,'0'));
    return {...initial(group,null,true),duration:50,gap:20,budget:35*60,start:9*3600+300,locked:[0]};
  }
  function report(s,t,rtl=false) {
    const timetable=plan(s);
    const summary={sheetName:t.nav,columns:[t.start,t.end,t.talk,t.transition,t.budget],
      rows:[[time(s.start),time(timetable.end),span(s.duration),span(s.gap),s.budget/60]],
      widths:[19,19,26,27,25],numericColumns:[4],rtl};
    const turns={sheetName:t.roster,columns:['#',t.roster,t.start,t.end,t.elapsed,t.lock],
      rows:timetable.rows.map(({id,begin,end},i)=>[i+1,label(s,id),time(begin),time(end),
        i<s.done.length?span(Math.floor(s.done[i]/1000)):'',s.locked.includes(i)?'✓':'']),
      widths:[10,32,17,17,22,26],numericColumns:[0],rtl};
    return {sheets:[turns,summary]};
  }
  function label(s,id) {
    const name=s.names[id];
    return s.names.indexOf(name)===s.names.lastIndexOf(name)?name:(id+1)+' · '+name;
  }
  function open(s){
    const fixed=new Set(s.locked);
    return range(s.order.length).filter(i=>i>=s.done.length+Number(s.elapsed>0)&&!fixed.has(i));
  }
  function rearrange(s,permutation){
    const positions=open(s),order=s.order.slice();
    const entries=permutation(positions.map(i=>order[i]));
    positions.forEach((p,i)=>{order[p]=entries[i]});
    return {...s,order};
  }
  function move(s,slot,delta){
    const positions=open(s),ix=positions.indexOf(slot);
    if(ix<0||!integer(ix+delta,0,positions.length-1))return s;
    return rearrange(s,ids=>{
      const [moving]=ids.splice(ix,1);
      ids.splice(ix+delta,0,moving);
      return ids;
    });
  }
  function lock(s,slot){
    if(!integer(slot,s.done.length,s.order.length-1))return s;
    return {...s,locked:s.locked.includes(slot)?s.locked.filter(i=>i!==slot):s.locked.concat(slot)};
  }
  function finish(s){
    if(s.done.length===s.order.length)return s;
    return {...s,done:s.done.concat(s.elapsed),elapsed:0};
  }
  function restart(s){
    return {...s,done:[],elapsed:0};
  }
  return {limit,cap,initial,attendance,cannotRemove,classroom,report,label,validNames,read,plan,span,time,open,rearrange,move,lock,finish,restart};
});
