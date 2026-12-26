/* Tournament planning by whole rounds. Only counts and time go in. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.RPFormats=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const defaults=Object.freeze({teams:8,courts:2,minutes:15,budget:90,start:540,bronze:false,double:false});
  const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  function valid(p){
    return p&&int(p.teams,2,32)&&int(p.courts,1,16)&&int(p.minutes,1,360)&&
      int(p.budget,1,10080)&&int(p.start,0,1439)&&typeof p.bronze==='boolean'&&typeof p.double==='boolean';
  }
  function compare(p){
    if(!valid(p))throw new RangeError('Out of range');
    const {teams:n,courts,minutes,budget,start}=p;
    function result(rounds){
      const required=c=>rounds.reduce((s,m)=>s+Math.ceil(m/c),0);
      const games=rounds.reduce((a,b)=>a+b,0);
      const slots=required(courts),duration=slots*minutes;
      const lots=Math.floor(budget/minutes);
      let minCourts=null;
      for(let c=1;c<=Math.max(...rounds);c++)if(required(c)<=lots){minCourts=c;break}
      return {rounds,games,slots,duration,minCourts,end:start+duration,left:budget-duration,maxLength:Math.floor(budget/slots)};
    }
    const size=2**Math.ceil(Math.log2(n)),ko=[n-size/2];
    for(let count=size/4;count>=1;count/=2)ko.push(count);
    if(p.bronze&&n>=4)ko[ko.length-1]++;
    const all=Array((n%2?n:n-1)*(p.double?2:1)).fill(Math.floor(n/2));
    return {bracket:result(ko),league:result(all)};
  }
  // Match both existing restore formats so the destination still validates the
  // snapshot. These names are numbered examples, never a copy of a visitor's list.
  function draft(key,p,teamLabel){
    if(!valid(p)||!['bracket','league'].includes(key))throw RangeError('Bad format');
    const order=Array.from({length:p.teams},(_,i)=>i);
    const names=order.map(n=>teamLabel.replace('{n}',n+1));
    const field={order,names,teams:null,example:true};
    const timing={start:p.start,courts:Math.min(p.courts,Math.floor(p.teams/2)),minutes:p.minutes};
    if(key==='league')return {...field,...timing,legs:p.double?2:1,win:3,values:{}};
    return {...field,mode:'list',results:{},bronze:p.bronze&&p.teams>=4,timed:true,
      plan:{...timing,courts:p.courts,rest:0,solo:false}};
  }
  function time(value){
    const two=n=>String(n).padStart(2,'0');
    return two(Math.floor(value/60)%24)+':'+two(value%60)+(value>=1440?' (+'+Math.floor(value/1440)+')':'');
  }
  return {defaults,valid,compare,draft,time};
});
