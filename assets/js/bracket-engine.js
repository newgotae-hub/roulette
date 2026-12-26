/* Single elimination. IDs are zero-based roster positions. A null is a bye only
   in round one. Later nulls always mean "waiting for the previous match". */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RPBracket = factory();
})(typeof window === 'object' ? window : globalThis, function() {
  'use strict';
  const limit=128;
  const integer=x=>Number.isInteger(x)&&x>=0&&x<=9999;
  function seedOrder(size){
    let seeds=[1,2];
    while(seeds.length<size) {
      const sum=seeds.length*2+1;
      seeds=seeds.flatMap(x=>[x,sum-x]);
    }
    return seeds;
  }
  function firstRound(order,seeded=false){
    const n=order.length;
    if(n<2||n>limit||!order.every(i=>Number.isInteger(i)&&i>=0&&i<n)||new Set(order).size!==n){
      throw new RangeError('Expected 2–128 unique roster indices');
    }
    // Reserve bye positions first so two empty slots never meet.
    let cursor=0;
    return seedOrder(n).map(seed=>seed>n?null:order[seeded?seed-1:cursor++]);
  }
  function validScore(score,choice){
    if(score==null)return true;
    return Array.isArray(score)&&score.length===2&&integer(score[0])&&integer(score[1])&&score[choice]>=score[1-choice];
  }
  // Replay the saved decisions. Keep an outcome only when BOTH participants
  // are still the same. Changing one semifinal also invalidates the bronze match.
  function build(order,seeded=false,bronze=false,decisions={}){
    const rounds=[],matches=[],results={};
    let slots=firstRound(order,seeded),playedNumber=0;
    function match(a,b,depth,position,third=false){
      const number=matches.length+1;
      const pair=[a,b],ready=a!==null&&b!==null,bye=!depth&&!third&&!ready;
      const m={number,label:bye?null:++playedNumber,depth,position,third,pair,ready,bye,winner:null,loser:null,score:null};
      const r=decisions?.[number];
      if(bye)m.winner=a??b;
      if(ready&&r&&r.a===a&&r.b===b&&(r.choice===0||r.choice===1)&&validScore(r.score,r.choice)){
        m.winner=pair[r.choice];
        m.loser=pair[1-r.choice];
        m.score=r.score?[...r.score]:null;
        results[number]={a,b,choice:r.choice,score:m.score};
      }
      matches.push(m);
      return m;
    }
    while(slots.length>1){
      const round=[];
      for(let i=0;i<slots.length;i+=2)round.push(match(slots[i],slots[i+1],rounds.length,round.length));
      rounds.push(round);
      slots=round.map(m=>m.winner);
    }
    const final=rounds[rounds.length-1][0],semi=rounds[rounds.length-2];
    const third=bronze&&order.length>=4?match(semi[0].loser,semi[1].loser,rounds.length-1,1,true):null;
    return {rounds,matches,results,final,third,champion:final.winner,
      count:order.length-1+Number(!!third),played:Object.keys(results).length,byes:rounds[0].length*2-order.length};
  }
  function record(board,number,choice,score=null){
    const match=board.matches[number-1];
    if(!match?.ready||match.number!==number)throw new Error('Match not available');
    const entries={...board.results};
    if(choice===null)delete entries[number];
    else {
      if((choice!==0&&choice!==1)||!validScore(score,choice))throw new Error('Invalid result');
      const [a,b]=match.pair;
      entries[number]={a,b,choice,score:score?[...score]:null};
    }
    return entries;
  }
  const defaultPlan=Object.freeze({courts:2,start:540,minutes:15,rest:0,solo:false});
  const within=(v,min,max)=>Number.isInteger(v)&&min<=v&&v<=max;
  function validPlan(plan){
    return !!plan&&within(plan.courts,1,16)&&within(plan.start,0,1439)&&
      within(plan.minutes,1,360)&&within(plan.rest,0,180)&&typeof plan.solo==='boolean';
  }
  // Reserve full slots, including changeovers. No team can be called twice at
  // the same time, even before the participants in later rounds are known.
  function schedule(board,plan=defaultPlan){
    if(!validPlan(plan))throw RangeError('Invalid time or court count');
    const {courts,start,minutes,rest,solo}=plan;
    const rows=[];
    let slots=0,end=start;
    for(const [depth,round] of board.rounds.entries()){
      if(depth)end+=rest;
      const live=round.filter(m=>!m.bye);
      const medals=!!board.third&&live[0]===board.final;
      if(medals)live.unshift(board.third);
      const capacity=medals&&solo?1:courts;
      for(let i=0;i<live.length;i++){
        const slot=Math.floor(i/capacity);
        rows.push({match:live[i],court:i%capacity+1,start:end+slot*minutes,slot:slots+slot});
      }
      const waves=Math.ceil(live.length/capacity);
      slots+=waves;
      end+=waves*minutes;
    }
    return {rows,end,slots};
  }
  function time(value){
    const two=n=>String(n).padStart(2,'0');
    return two(Math.floor(value/60)%24)+':'+two(value%60)+(value>=1440?' (+'+Math.floor(value/1440)+')':'');
  }
  return {limit,firstRound,build,record,defaultPlan,validPlan,schedule,time};
});
