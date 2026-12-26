/* Counts of ordered, equally likely outcomes. 6^12 and 2^20 are exact JS integers. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RPOutcomes=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const valid=(n,low,high)=>Number.isInteger(n)&&n>=low&&n<=high;
  const limits={dice:12,coin:20};
  const cache=new Map();
  function distribution(kind,count){
    if(!Object.hasOwn(limits,kind)||!valid(count,1,limits[kind]))throw RangeError('Invalid count');
    const key=kind+count;
    if(cache.has(key))return cache.get(key);
    const faces=kind==='dice'?6:2,low=kind==='dice'?count:0;
    let ways=[1];
    for(let i=1;i<=count;i++){
      const next=Array(ways.length+faces-1).fill(0);
      for(let j=0;j<ways.length;j++)for(let f=0;f<faces;f++)next[j+f]+=ways[j];
      ways=next;
    }
    const total=faces**count,high=low+ways.length-1;
    const model=Object.freeze({kind,count,faces,low,high,ways:Object.freeze(ways),total});
    cache.set(key,model);return model;
  }
  function fraction(x,y){
    let a=x,b=y;
    while(b){const r=a%b;a=b;b=r}
    return [x/a,y/a];
  }
  const match=(v,mode,target)=>mode==='eq'?v===target:mode==='ge'?v>=target:v<=target;
  function measure(model,mode,target,rolls=[]){
    if(!valid(target,model.low,model.high)||!['eq','ge','le'].includes(mode))throw RangeError('Invalid event');
    let hits=0,observed=0,sampleSize=0;
    const rows=model.ways.map((ways,i)=>{
      const value=model.low+i,included=match(value,mode,target),seen=rolls[i]||0;
      if(included){hits+=ways;observed+=seen}
      sampleSize+=seen;
      return {value,ways,included,seen};
    });
    return {hits,observed,sampleSize,rows,fraction:fraction(hits,model.total),probability:hits/model.total};
  }
  function record(kind,detail,byCount){
    let n,value;
    if(kind==='coin'){
      const {heads,tails}=detail||{};
      if(!valid(heads,0,20)||!valid(tails,0,20))return;
      n=heads+tails;value=heads;
    }else if(kind==='dice'){
      const rolls=detail?.rolls;
      if(!Array.isArray(rolls)||!rolls.every(d=>valid(d,1,6)))return;
      n=rolls.length;value=rolls.reduce((a,b)=>a+b,0);
    }else return;
    if(!valid(n,1,limits[kind]))return;
    const model=distribution(kind,n);
    if(!byCount.has(n))byCount.set(n,model.ways.map(()=>0));
    byCount.get(n)[value-model.low]++;
    return {n,value};
  }
  return {limits,distribution,measure,record};
});
