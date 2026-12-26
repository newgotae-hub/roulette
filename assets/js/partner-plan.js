/* IDs follow the initial roster, never the spelling of a name. Build a schedule
   for positions and shuffle the people just once. A group of three uses 3 edges. */
(function(factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.PartnerPlan=api;
})(function(){
  'use strict';
  const max=200;
  function limit(n,trio){
    if(!Number.isInteger(n)||n<2||n>max)return 0;
    if(n%2===0)return n-1;
    if(!trio)return n;
    // With five pupils the first trio and pair hit every possible next trio twice.
    return n===5?1:(n-1)/2;
  }
  function circle(n,count){
    const order=Array.from({length:n},(_,i)=>i);
    if(n%2)order.push(-1);
    const rows=[];
    for(let i=0;i<count;i++){
      const row=[];
      for(let k=0;k<order.length/2;k++){
        const a=order[k],b=order[order.length-1-k];
        if(a===-1||b===-1)row.push([Math.max(a,b)]);
        else row.push([a,b]);
      }
      row.sort((g,h)=>h.length-g.length);
      rows.push(row);
      order.splice(1,0,order.pop());
    }
    return rows;
  }
  function triples(n,count){
    if(n===3)return [[[0,1,2]]];
    if(n===5)return [[[0,1,2],[3,4]]];
    if(n===7)return [
      [[0,1,2],[3,4],[5,6]],
      [[0,3,5],[1,4],[2,6]],
      [[2,4,5],[0,6],[1,3]]
    ].slice(0,count);
    // First give each person one turn in a trio. Read the second run down the
    // columns of the first run so no two people enter the same trio twice.
    const span=Math.floor(n/3),ids=Array.from({length:n},(_,i)=>i),cycle=ids.slice();
    for(let col=0;col<3;col++)for(let r=0;r<span;r++)cycle.push(3*r+col);
    const trios=Array.from({length:limit(n,true)},(_,i)=>cycle.slice(i*3,i*3+3));
    const used=ids.map(()=>new Uint8Array(n));
    function visit(a,b){
      if(a===b||used[a][b])throw Error('Repeated pairing');
      used[a][b]=used[b][a]=1;
    }
    // Reserve ALL trio edges before the pair search. This also makes extending
    // the requested timetable keep every earlier round unchanged.
    for(const [a,b,c] of trios){visit(a,b);visit(a,c);visit(b,c)}
    return trios.slice(0,count).map((three,round)=>{
      const pool=ids.filter(i=>!three.includes(i));
      const pairs=[];
      while(pool.length){
        const a=pool.pop();
        const available=pool.findIndex(b=>!used[a][b]);
        if(available>=0){pairs.push([a,pool.splice(available,1)[0]]);continue}
        // If a direct pairing fails, split one free pair and use both endpoints.
        const b=pool.pop();
        let ok=false;
        for(let j=0;j<pairs.length&&!ok;j++){
          const [x,y]=pairs[j];
          for(const [u,v] of [[x,y],[y,x]])if(!used[a][u]&&!used[b][v]){
            pairs[j]=[a,u];pairs.push([b,v]);ok=true;break;
          }
        }
        // A second pair opens a five-edge augmenting path in sparse late rounds.
        for(let j=0;j<pairs.length&&!ok;j++)for(let k=0;k<pairs.length&&!ok;k++){
          if(j===k)continue;
          const [x,y]=pairs[j],[w,z]=pairs[k];
          for(const [u,v,p,q] of [[x,y,w,z],[x,y,z,w],[y,x,w,z],[y,x,z,w]]){
            if(used[a][u]||used[v][p]||used[q][b])continue;
            pairs[j]=[a,u];pairs[k]=[v,p];pairs.push([q,b]);ok=true;break;
          }
        }
        if(!ok)throw Error('Incomplete template '+n+' / '+round);
      }
      for(const [a,b] of pairs)visit(a,b);
      return [three,...pairs];
    });
  }
  function build(order,count,trio=false){
    const n=order.length;
    if(!Number.isInteger(count)||count<1||count>limit(n,trio)||new Set(order).size!==n||
       !order.every(i=>Number.isInteger(i)&&i>=0&&i<n))throw RangeError('Invalid group size or round count');
    const template=n%2&&trio?triples(n,count):circle(n,count);
    return template.map(row=>row.map(group=>group.map(i=>order[i])));
  }
  function stats(rows,n){
    const peers=Array.from({length:n},()=>new Set()),observers=Array(n).fill(0),thirds=Array(n).fill(0);
    let unique=0,repeat=0;
    for(const row of rows){
      for(const group of row){
        if(group.length===1)observers[group[0]]++;
        if(group.length===3)for(const id of group)thirds[id]++;
        for(let i=0;i<group.length;i++)for(let j=0;j<i;j++){
          const a=group[i],b=group[j];
          if(peers[a].has(b))repeat++;else unique++;
          peers[a].add(b);peers[b].add(a);
        }
      }
    }
    return {unique,repeat,partners:peers.map(p=>p.size),observers,thirds};
  }

  function receive(data,now){
    if(!data||!Number.isFinite(now)||!Number.isFinite(data.created)||now<data.created||now-data.created>90000||
       !Array.isArray(data.roster)||!limit(data.roster.length,false)||
       !data.roster.every(v=>typeof v==='string'&&v.trim()&&v.length<=10000&&!/[\r\n\t]/.test(v)))return null;
    return data.roster.map(v=>v.trim());
  }
  function labels(names,anonymous){
    const key=v=>v.trim().normalize('NFC').toLowerCase();
    const counts=new Map();
    for(const v of names)counts.set(key(v),(counts.get(key(v))||0)+1);
    const numbers=names.map((_,i)=>String(i+1).padStart(String(names.length).length,'0'));
    if(anonymous)return numbers;
    const list=names.map((v,i)=>counts.get(key(v))===1?v:v+' ('+numbers[i]+')');
    if(new Set(list.map(key)).size!==names.length)return names.map((v,i)=>numbers[i]+' · '+v);
    return list;
  }
  function meetings(rows,id=-1){
    const result=[];
    rows.forEach((row,step)=>row.forEach((group,index)=>{
      if(id===-1||group.includes(id))result.push({step,index,group});
    }));
    return result;
  }
  function sheet(rows,names,id,anonymous,t,round=-1){
    const shown=labels(names,anonymous);
    const slots=rows[0].some(g=>g.length===3)?3:2;
    const columns=[t.roundLabel,t.groupLabel];
    for(let i=0;i<slots;i++)columns.push((anonymous?t.number:t.name)+' '+(i+1));
    const items=round===-1?meetings(rows,id):meetings([rows[round]],id).map(m=>({...m,step:round}));
    const content=items.map(({step,index,group})=>{
      const line=[step+1,group.length===1?t.observer:index+1];
      for(let i=0;i<slots;i++)line.push(shown[group[i]]??'');
      return line;
    });
    return {columns,rows:content,numericColumns:[0,1],widths:[15,23,30,30,30]};
  }
  // Transfer the minimum needed to reconstruct the schedule. No rendered HTML,
  // clock timestamps or derived statistics are accepted from the browser.
  function resume(data,now,path){
    if(!data||data.version!==1||typeof path!=='string'||data.path!==path)return null;
    const list=receive(data,now);
    if(!list||typeof data.trio!=='boolean'||!Array.isArray(data.order)||data.order.length!==list.length||
       !Number.isInteger(data.cursor)||data.cursor<0||data.cursor>=data.rounds||
       !Number.isInteger(data.person)||data.person< -1||data.person>=list.length)return null;
    let rows;
    try{rows=build(data.order,data.rounds,data.trio)}catch{return null}
    const minutes=Number.isInteger(data.minutes*2)&&data.minutes>=0.5&&data.minutes<=60?Number(data.minutes):2;
    return {drawn:{order:data.order.slice(),list,trio:data.trio,rows,data:stats(rows,list.length)},
      person:data.person,cursor:data.cursor,private:data.private===true,current:data.current===true,minutes};
  }
  return {build,stats,limit,max,receive,labels,meetings,sheet,resume};
});
