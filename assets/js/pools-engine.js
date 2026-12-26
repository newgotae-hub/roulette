/* Group play over the same league and knockout rules used by the standalone tools.
   Scores belong to (group, local fixture), independent of venue and kickoff changes. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./league-engine'),require('./bracket-engine'));
  else root.RPPools=factory(root.RPLeague,root.RPBracket);
})(typeof window==='object'?window:globalThis,function(L,B){
  'use strict';
  const limit=64;
  const range=n=>Array.from({length:n},(_,i)=>i);
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const list=a=>Array.isArray(a)&&a.length>0&&a.every(x=>typeof x==='string'&&x.trim()&&!/[\r\n]/.test(x));
  const validNames=a=>list(a)&&int(a.length,4,limit);
  const maxPools=n=>Math.min(8,Math.floor(n/2));
  const key=(group,number)=>group+':'+number;
  const fieldOK=v=>typeof v==='string'&&/^[0-9]{0,4}$/.test(v);
  const pairOK=v=>Array.isArray(v)&&v.length===2&&v.every(fieldOK);
  const complete=v=>pairOK(v)&&v.every(Boolean);
  const dict=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  function initial(names,teams=null,example=false){
    const n=names.length,groups=Math.min(8,Math.max(2,Math.round(n/4)));
    return {names,teams,example,groups,qualify:n<6?1:2,order:range(n),mode:'list',win:3,
      courts:2,start:540,minutes:15,values:{},choices:{}};
  }
  function distribute(n,k,mode,shuffle){
    const ids=range(n);
    if(mode==='draw')return shuffle(ids);
    if(mode!=='seed')return ids;
    // A snake in ranking order keeps adjacent pots balanced with uneven groups.
    for(let i=k;i<n;i+=2*k){
      const width=Math.min(k,n-i);
      ids.splice(i,width,...ids.slice(i,i+width).reverse());
    }
    return ids;
  }
  function split(s){
    const {order,groups}=s;
    if(!Array.isArray(order)||!int(order.length,4,limit)||!int(groups,2,maxPools(order.length))||
       new Set(order).size!==order.length||!order.every(x=>int(x,0,order.length-1)))throw RangeError('Invalid groups');
    const lists=range(groups).map(()=>[]);
    order.forEach((id,i)=>lists[i%groups].push(id));
    return lists;
  }
  function draw(s){
    const pools=split(s).map((ids,g)=>({g,ids,league:L.draw(range(ids.length))}));
    const rounds=[],matches=[];
    const max=Math.max(...pools.map(p=>p.league.rounds.length));
    for(let r=0;r<max;r++){
      const round={number:r+1,matches:[],byes:[]};
      for(const {g,ids,league} of pools){
        const part=league.rounds[r];
        if(!part)continue;
        if(part.bye!==null)round.byes.push({g,id:ids[part.bye]});
        for(const m of part.matches){
          const match={g,key:key(g,m.number),number:matches.length+1,a:ids[m.a],b:ids[m.b],round:r+1};
          matches.push(match);round.matches.push(match);
        }
      }
      rounds.push(round);
    }
    return {pools,rounds,matches};
  }
  function schedule(draw,{courts,start,minutes}){
    if(!int(courts,1,16)||!int(start,0,1439)||!int(minutes,1,360))throw RangeError('Invalid time or courts');
    const last=Array(limit).fill(-1),rounds=[];
    const latest=m=>Math.max(last[m.a],last[m.b]);
    let wave=0;
    for(const round of draw.rounds){
      const list=round.matches.slice().sort((a,b)=>latest(a)-latest(b)||a.number-b.number);
      const matches=list.map((m,i)=>{
        const slot=wave+Math.floor(i/courts);
        last[m.a]=last[m.b]=slot;
        return {...m,court:1+i%courts,slot,start:start+slot*minutes};
      });
      rounds.push({...round,matches});
      wave+=Math.ceil(matches.length/courts);
    }
    return {rounds,slots:wave,end:start+wave*minutes};
  }
  function standings(p,s){
    const scores={};
    for(const m of p.league.matches){
      const pair=s.values[key(p.g,m.number)];
      if(complete(pair))scores[m.number]=pair.map(Number);
    }
    const stats=L.table(p.league,scores,s.win);
    const rows=stats.rows.map(row=>({...row,id:p.ids[row.id]}));
    const done=stats.completed===p.league.matches.length;
    const places=[];
    const selected=new Set();
    for(let i=0;i<s.qualify;i++){
      const options=done?rows.filter(row=>row.rank===rows[i].rank&&!selected.has(row.id)).map(row=>row.id):[];
      const choice=s.choices[key(p.g,i+1)];
      const picked=options.length===1?options[0]:options.includes(choice)?choice:null;
      places.push({options,picked,place:i+1});
      if(picked!==null)selected.add(picked);
    }
    return {...stats,rows,done,places,ready:done&&places.every(place=>place.picked!==null)};
  }
  // Start with the seeded draw. Every group winner occupies a top seed. For two
  // qualifiers, always put a runner-up in the opposite half to its group winner.
  // Each half has exactly k non-empty seats. This also works for 3, 5, 6 and 7 groups.
  function playoff(groups,qualify){
    if(!int(groups,2,8)||![1,2].includes(qualify))throw RangeError('Invalid qualification');
    const size=groups*qualify,slots=B.firstRound(range(size),true),seeds=Array(size);
    for(let i=0;i<groups;i++)seeds[i]={g:i,place:1};
    if(qualify===2){
      const half=slots.length/2;
      for(const side of [0,1]){
        const where=slots.slice(side*half,side*half+half);
        const available=range(groups).filter(g=>!where.includes(g));
        for(const [idx,seed] of where.entries()){
          if(seed===null||seed<groups)continue;
          const opponent=where[idx^1];
          const preferred=opponent!==null&&opponent<groups?available.indexOf(opponent^1):-1;
          const g=available.splice(preferred<0?0:preferred,1)[0];
          seeds[seed]={g,place:2};
        }
      }
    }
    return {seeds,slots:slots.map(id=>id===null?null:seeds[id])};
  }
  function summary(d,s){
    const tables=d.pools.map(p=>standings(p,s));
    const completed=tables.reduce((acc,t)=>acc+t.completed,0);
    const shape=playoff(s.groups,s.qualify);
    const qualifiers=shape.seeds.map(({g,place})=>tables[g].places[place-1].picked);
    return {tables,completed,qualifiers,shape,ready:tables.every(t=>t.ready)};
  }
  function read(data){
    if(!data||!validNames(data.names))return null;
    const {names,teams,example,groups,qualify,order,mode,win,courts,start,minutes}=data;
    if(!(teams===null||Array.isArray(teams)&&teams.length===names.length&&teams.every(list))||
       !Array.isArray(order)||order.length!==names.length||!['list','seed','draw','custom'].includes(mode)||
       ![1,2].includes(qualify)||![2,3].includes(win)||!dict(data.values)||!dict(data.choices))return null;
    const s={names,teams,example:!!example,groups,qualify,order,mode,win,courts,start,minutes,values:{},choices:{}};
    let d;
    try{d=draw(s);schedule(d,s)}catch{return null}
    const keys=new Set(d.matches.map(m=>m.key));
    for(const [k,pair] of Object.entries(data.values)){
      if(!keys.has(k)||!pairOK(pair))return null;
      if(pair.some(Boolean))s.values[k]=pair.slice();
    }
    for(const p of d.pools){
      for(let i=1;i<=qualify;i++){
        const k=key(p.g,i);
        if(!Object.hasOwn(data.choices,k))continue;
        const row=standings(p,s).places[i-1];
        if(!row.options.includes(data.choices[k])||row.options.length<2)return null;
        s.choices[k]=data.choices[k];
      }
    }
    return Object.keys(data.choices).length===Object.keys(s.choices).length?s:null;
  }
  return {limit,range,key,fieldOK,complete,validNames,maxPools,initial,distribute,split,draw,schedule,standings,playoff,summary,read};
});
