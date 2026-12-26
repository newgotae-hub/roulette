/* Deterministic ticket sheets, no participant data on the network. */
(function(factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./ticket-range'));
  else window.PickSheet=factory(window.PickTickets);
})(function(tickets){
  'use strict';
  const perSheet=10, batch=1000, ttl=90000;
  const keys={out:'rp:luckydraw:sheet',incoming:'rp:raffle-tickets:sheet'};
  const good=x=>typeof x==='string'&&x===x.trim()&&x.length>0&&Array.from(x).length<=24&&
    !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(x)&&/[\p{L}\p{N}\p{S}\p{P}]/u.test(x);
  function source(cfg){
    if(cfg.mode==='range')return tickets.build(cfg);
    if(typeof cfg.codes!=='string')return {error:'invalidIDs'};
    const all=cfg.codes.split(/[\r\n\t]/g).map(v=>v.trim()).filter(Boolean);
    if(!all.length)return {error:'noIDs'};
    if(all.length>tickets.limit||!all.every(good))return {error:'invalidIDs'};
    const names=Array.from(new Set(all));
    return {names,size:all.length,excluded:all.length-names.length,history:0,error:null};
  }
  function paginate(names,page=1){
    const pages=Math.ceil(names.length/perSheet);
    const n=Math.max(1,Math.min(pages,Number.isSafeInteger(page)?page:1));
    return {page:n,pages,ids:names.slice((n-1)*perSheet,n*perSheet)};
  }
  function batches(names){
    const cuts=[];
    for(let i=0;i<names.length;i+=batch)cuts.push({start:i+1,end:Math.min(i+batch,names.length)});
    return cuts;
  }
  function handoff(raw,now){
    if(typeof raw!=='string'||raw.length>1500000)return null;
    try{
      const {names,created}=JSON.parse(raw);
      if(!Number.isSafeInteger(now)||!Number.isSafeInteger(created)||created>now||now-created>ttl||
        !Array.isArray(names)||!names.length||names.length>tickets.limit||
        !names.every(good)||new Set(names).size!==names.length)return null;
      return names;
    }catch{return null}
  }
  function transfer(names,key,storage,now){
    const raw=JSON.stringify({names,created:now});
    if(!handoff(raw,now)||!Object.values(keys).includes(key))return false;
    try{storage.setItem(key,raw);return true}catch{return false}
  }
  function receive(key,storage,now){
    try{const raw=storage.getItem(key);if(raw)storage.removeItem(key);return handoff(raw,now)}
    catch{return null}
  }
  return {perSheet,batch,ttl,keys,source,good,paginate,batches,transfer,receive,handoff};
});
