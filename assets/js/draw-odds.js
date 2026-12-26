/* One outcome per ticket, not per person. Counts are integers, never names. */
(function (root, factory) {
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.PickDrawOdds=api;
})(typeof window==='undefined'?null:window,()=>{
  'use strict';
  const MAX=10000, MAX_DRAWS=100000;
  const unit=x=>Math.max(0,Math.min(1,x));
  const count=(x,max)=>Number.isInteger(x)&&x>=1&&x<=max;

  // The logarithm of the miss probability stays accurate for small chances.
  // Equality is inclusive, including when a ratio is exactly at a target.
  function threshold(n,owned,goal,reuse){
    if(owned===n)return 1;
    const limit=Math.log1p(-goal), step=Math.log1p(-owned/n);
    if(reuse){
      const k=limit/step;
      return Math.ceil(k-Number.EPSILON*8*Math.max(k,1));
    }
    let log=0;
    for(let i=0;i<n-owned;i++){
      log+=Math.log1p(-owned/(n-i));
      if(log<=limit+Number.EPSILON*16*(i+1))return i+1;
    }
    return n-owned+1;
  }
  function column(n,owned,d,goal,reuse){
    if(!reuse&&d>n)return null;
    const min=reuse?(owned===n?d:0):Math.max(0,d-(n-owned));
    const max=reuse?d:Math.min(owned,d);
    let logZero=0, logOne=Math.log(d*owned/n);
    if(min===0){
      if(reuse)logZero=d*Math.log1p(-owned/n);
      else for(let i=0;i<d;i++)logZero+=Math.log1p(-owned/(n-i));
    }
    // P(exactly one) = d * P(first is a hit) * P(other d-1 are misses | hit).
    if(min<=1&&d>1){
      if(reuse)logOne+=(d-1)*Math.log1p(-owned/n);
      else for(let i=1;i<d;i++)logOne+=Math.log1p(-(owned-1)/(n-i));
    }
    const any=min?1:unit(-Math.expm1(logZero));
    const one=min>1?0:min===1&&max===1?1:unit(Math.exp(logOne));
    const two=max<2?0:min>1?1:unit(any-one);
    return {any,zero:min?0:Math.exp(logZero),one,two,mean:d*owned/n,
      draws:threshold(n,owned,goal,reuse),min,max};
  }
  function compare(n,owned,d,goal=0.5){
    if(!count(n,MAX)||!count(owned,n)||!count(d,MAX_DRAWS)||!(goal>0&&goal<1&&Number.isFinite(goal)))return null;
    return {removed:column(n,owned,d,goal,false),returned:column(n,owned,d,goal,true)};
  }
  // Preserve the difference between very rare and impossible outcomes.
  function percent(result,key,lang){
    const {min,max}=result;
    const bounds={
      zero:[min>0,max===0],
      any:[max===0,min>0],
      one:[min>1||max<1,min===1&&max===1],
      two:[max<2,min>=2]
    }[key];
    const fmt=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2});
    if(bounds[0])return fmt.format(0);
    if(bounds[1])return fmt.format(1);
    if(result[key]<.0001-1e-13)return '< '+fmt.format(.0001);
    if(result[key]>.9999+1e-13)return '> '+fmt.format(.9999);
    return fmt.format(result[key]);
  }
  return {compare,percent,MAX,MAX_DRAWS};
});
