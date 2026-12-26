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
  return {limit,firstRound,build,record};
});
