/* One duty per person each day. Keep roster IDs distinct, including identical names.
   UTC arithmetic on date-only strings avoids daylight-saving and local midnight shifts. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RPJobs=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const limit=200,maxDays=60,maxJobs=8,maxSkips=60;
  const range=n=>Array.from({length:n},(_,i)=>i);
  const positive=(v,max)=>Number.isInteger(v)&&v>=1&&v<=max;
  const index=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  const labels=(a,max)=>Array.isArray(a)&&positive(a.length,max)&&a.every(x=>typeof x==='string'&&x.trim()&&!/[\r\n\t]/.test(x));
  const validNames=a=>labels(a,limit);
  const date=s=>new Date(s+'T00:00:00Z');
  const iso=d=>d.toISOString().slice(0,10);
  function validDate(s){
    if(typeof s!=='string'||!/^(?:19|20|21|22)\d\d-\d\d-\d\d$/.test(s))return false;
    const d=date(s);return Number.isFinite(d.getTime())&&s===iso(d);
  }
  const canStart=s=>validDate(s)&&s<='2197-12-31';
  function dates({start,days,week,skip}){
    if(!canStart(start)||!positive(days,maxDays)||!Array.isArray(week)||!week.length||
       !week.every(d=>Number.isInteger(d)&&d>=0&&d<7)||new Set(week).size!==week.length||
       !Array.isArray(skip)||skip.length>maxSkips||!skip.every(validDate)||new Set(skip).size!==skip.length)return null;
    const result=[],d=date(start),except=new Set(skip);
    while(result.length<days){
      if(week.includes(d.getUTCDay())&&!except.has(iso(d)))result.push(iso(d));
      d.setUTCDate(d.getUTCDate()+1);
    }
    return result;
  }
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  // Fill consecutive groups from a cyclic roster. After n/g days the same group
  // recurs, so shift job columns by one. The g blocks cover every job for each
  // person exactly once in n days, even when the two sizes have common factors.
  function rotation({order,roles,days,offset}){
    const n=order.length,r=roles.length,g=gcd(n,r);
    return range(days).map(i=>{
      const d=i+offset,shift=Math.floor(d/(n/g))%g,row=[];
      for(let j=0;j<r;j++)row[(j+shift)%r]=order[(d*r+j)%n];
      return row;
    });
  }
  function presetRoles(key,n,p){
    if(!positive(n,limit))return null;
    if(key==='clean'&&n>=p.zones.length)return p.zones.slice();
    if(key==='exam'&&n>=p.rooms.length)return p.rooms.slice();
    if(key==='lunch'&&n>=2&&n<=maxJobs)return range(n).map(i=>p.turn.replace('{n}',i+1));
    return null;
  }
  function initial(names,roles,start,teams=null,example=false){
    return {names,roles,start,teams,example,caption:'',days:10,week:[1,2,3,4,5],skip:[],offset:0,order:range(names.length),changes:[]};
  }
  function build(s){
    const calendar=dates(s);
    if(!calendar||!validNames(s.names)||!labels(s.roles,maxJobs)||s.roles.length>s.names.length||
       (s.preset==='lunch'&&(s.names.length<2||s.names.length!==s.roles.length))||
       !Array.isArray(s.changes)||s.changes.length>s.days*s.roles.length)return null;
    const n=s.names.length,r=s.roles.length;
    if(!(Array.isArray(s.order)&&s.order.length===n&&new Set(s.order).size===n&&s.order.every(id=>index(id,n)))||
      !index(s.offset,n))return null;
    const base=rotation(s),rows=base.map(row=>row.slice()),seen=new Set(),remaining=range(n).map(()=>0);
    for(const c of s.changes){
      if(!Array.isArray(c)||c.length!==2)return null;
      const [idx,id]=c;
      if(!index(idx,s.days*r)||seen.has(idx)||!index(id,n))return null;
      const row=rows[Math.floor(idx/r)],col=idx%r;
      remaining[row[col]]++;remaining[id]--;
      row[col]=id;seen.add(idx);
    }
    if(remaining.some(x=>x!==0)||rows.some(row=>new Set(row).size!==r))return null;
    const counts=range(n).map(()=>Array(r).fill(0));
    rows.forEach(row=>row.forEach((id,i)=>counts[id][i]++));
    const totals=counts.map(list=>list.reduce((a,b)=>a+b,0));
    return {calendar,base,rows,counts,totals,low:Math.min(...totals),high:Math.max(...totals)};
  }
  function swap(s,first,second){
    const plan=build(s);
    if(!plan||first===second)return null;
    const a=plan.rows.flat(),b=plan.base.flat();
    if(!index(first,a.length)||!index(second,a.length)||a[first]===a[second])return null;
    [a[first],a[second]]=[a[second],a[first]];
    const changes=a.flatMap((id,i)=>id===b[i]?[]:[[i,id]]);
    const next={...s,changes};
    return build(next)?next:null;
  }
  function advance(s){
    const plan=build(s);
    if(!plan)return null;
    const first=date(plan.calendar.at(-1));
    first.setUTCDate(first.getUTCDate()+1);
    const start=iso(first);
    if(!canStart(start))return null;
    const next={...s,start,skip:s.skip.filter(day=>day>=start),offset:(s.offset+s.days)%s.names.length,changes:[]};
    const day=dates(next)[0];
    return canStart(day)?{...next,start:day}:null;
  }
  function read(data){
    if(!data||!validNames(data.names))return null;
    const {names,roles,teams,example,days,week,skip,offset,order,start,changes}=data;
    if(!(teams===null||Array.isArray(teams)&&teams.length===names.length&&teams.every(group=>labels(group,10000))))return null;
    if(typeof data.caption!=='string'||data.caption.length>100||/[\n\r]/.test(data.caption))return null;
    const s={names,roles,teams,example:!!example,caption:data.caption,days,week,skip,offset,order,start,changes};
    if(['clean','exam','lunch'].includes(data.preset))s.preset=data.preset;
    return build(s)?s:null;
  }
  return {limit,maxDays,maxJobs,maxSkips,presetRoles,range,labels,validNames,validDate,canStart,dates,initial,rotation,build,swap,advance,read};
});
