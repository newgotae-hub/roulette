/* Ticket labels are strings. Only the numeric portion is used for range checks. */
(function(factory){
  const tickets=factory();
  if(typeof module==='object'&&module.exports)module.exports=tickets;
  else window.PickTickets=tickets;
})(function(){
  'use strict';
  const limit=10000;
  function digits(s){
    const bases=[0x660,0x6f0,0x966,0xe50,0xff10];
    return String(s??'').trim().replace(/[٠-٩۰-۹०-९๐-๙０-９]/g,v=>{
      const n=v.charCodeAt(0);
      return String(n-bases.find(b=>b<=n&&n<b+10));
    });
  }
  function build({start,end,prefix='',skip='',previous=[]}){
    const first=digits(start),last=digits(end);
    if(!/^\d{1,12}$/.test(first)||!/^\d{1,12}$/.test(last)||+last<+first)return {error:'bounds'};
    const min=Number(first),max=Number(last),size=max-min+1;
    if(size>limit)return {error:'limit'};
    const head=digits(prefix);
    if(head&&!/^\p{L}[\p{L}\p{N}\p{M}._-]{0,11}$/u.test(head))return {error:'prefixError'};
    const width=Math.max(/^0./.test(first)?first.length:1,/^0./.test(last)?last.length:1);
    const optional=head?'(?:'+head.replaceAll('.','\\.')+')?':'';
    const endpoint=optional+'([0-9]{1,12})';
    const match=new RegExp('^'+endpoint+'(?:[-~–—〜～]'+endpoint+')?$','u');
    const exclusions=digits(skip).replace(/[ \u00a0]+/gu,' ').replace(/ ?([-~–—〜～]) ?/gu,'$1')
      .split(/[\s,;、，،؛]+/u).filter(Boolean);
    // A difference array handles overlapping exclusion ranges in linear time.
    const ranges=new Int32Array(size+1);
    for(const token of exclusions){
      const item=match.exec(token);
      if(!item)return {error:'invalid',token:token.slice(0,42)};
      const from=Number(item[1]),to=Number(item[2]??item[1]);
      if(from>to||from<min||to>max)return {error:'invalid',token:token.slice(0,42)};
      ranges[from-min]++;ranges[to-min+1]--;
    }
    const past=new Set(previous),names=[];
    let blocked=0,excluded=0,history=0;
    for(let i=0;i<size;i++){
      blocked+=ranges[i];
      if(blocked){excluded++;continue}
      const name=head+String(min+i).padStart(width,'0');
      if(past.has(name)){history++;continue}
      names.push(name);
    }
    return {size,names,excluded,history,error:names.length?null:'empty'};
  }
  // Swap with the last slot after each pick. Even a full list draw stays linear.
  function take(available,index){
    const id=available[index];
    available[index]=available[available.length-1];available.pop();
    return id;
  }
  // Only short, consecutive, ascending public endpoints can travel in a link.
  function rangeHash(first,last){
    if(typeof first!=='string'||typeof last!=='string'||
       !/^\d{1,4}$/.test(first)||!/^\d{1,4}$/.test(last)||Number(first)>=Number(last))return '';
    return '#wheel-'+first+'-'+last;
  }
  function readRange(hash){
    if(typeof hash!=='string')return null;
    const parts=/^#wheel-(\d{1,4})-(\d{1,4})$/.exec(hash);
    if(!parts||!rangeHash(parts[1],parts[2]))return null;
    const {names,error}=build({start:parts[1],end:parts[2]});
    if(error)return null;
    return {hash:rangeHash(names[0],names.at(-1)),names};
  }
  return {build,limit,take,rangeHash,readRange};
});
