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
    return {names,teams,example,...defaults,order:range(names.length),locked:[],done:[],elapsed:0};
  }
  function read(data){
    if(!data||!validNames(data.names))return null;
    const {names,teams,order,locked,duration,gap,start,budget,done,elapsed,example}=data;
    const n=names.length;
    const ids=a=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length&&a.every(i=>integer(i,0,n-1));
    if(!(teams===null||Array.isArray(teams)&&teams.length===n&&teams.every(namesOK)))return null;
    if(!ids(order)||order.length!==n||!ids(locked)||!integer(duration,1,5400)||!integer(gap,0,1800)||gap%60!==0||
       !integer(start,0,86399)||start%60!==0||!integer(budget,60,86400)||budget%60!==0||
       !Array.isArray(done)||done.length>n||!done.every(v=>integer(v,0,cap))||!integer(elapsed,0,cap)||
       done.length===n&&elapsed!==0)return null;
    return {names,teams,order,locked,duration,gap,start,budget,done,elapsed,example:!!example};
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
  return {limit,cap,initial,validNames,read,plan,span,time,open,rearrange,move,lock,finish,restart};
});
