/* Score balancing targets the same average, even when one team has an extra player.
   This is a bounded heuristic, not a promise of a globally optimal partition. */
(function(factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.TeamPlan=api;
})(function(){
  'use strict';
  const sum=members=>members.reduce((v,p)=>v+p.score,0);
  function compose(groups){
    return groups.map((members,id)=>({id,capacity:members.length,members,total:sum(members)}));
  }
  // Sorted lists allow finding the nearest possible difference in linear time.
  // Moving d points from a to b improves weighted variance by
  // 2*d*(a.mean-b.mean) - d*d*(1/a.size+1/b.size).
  function improve(groups,target,cap,passes){
    const delta=groups.map((g,i)=>sum(g)-target[i]);
    groups.forEach(g=>g.sort((x,y)=>x.score-y.score));
    for(let turn=0;turn<passes;turn++){
      let move,best=1e-12;
      for(let i=0;i<groups.length-1;i++)for(let j=i+1;j<groups.length;j++){
        const a=groups[i],b=groups[j];
        const gap=delta[i]/cap[i]-delta[j]/cap[j];
        const scale=1/cap[i]+1/cap[j],aim=gap/scale;
        if(gap*aim<=best)continue;
        let x=0,y=0;
        while(x<a.length&&y<b.length){
          const d=a[x].score-b[y].score;
          const gain=d*(2*gap-d*scale);
          if(gain>best){best=gain;move={i,j,x,y,d}}
          if(d===aim)break;
          if(d<aim)x++;else y++;
        }
      }
      if(!move)break;
      const {i,j,x,y,d}=move,a=groups[i],b=groups[j];
      [a[x],b[y]]=[b[y],a[x]];
      delta[i]-=d;delta[j]+=d;
      a.sort((l,r)=>l.score-r.score);b.sort((l,r)=>l.score-r.score);
    }
    return delta.reduce((v,d,i)=>v+d*d/cap[i],0);
  }
  function balanced(players,capacities,random){
    const n=players.length,k=capacities.length;
    const shortest=Math.min(...capacities);
    if(!k||shortest<1||!capacities.every(c=>c===shortest||c===shortest+1)||
       capacities.reduce((a,b)=>a+b,0)!==n)throw Error('Teams need a place for each player');
    const extra=n-shortest*k;
    const mean=sum(players)/n;
    const targets=capacities.map(c=>c*mean);
    const desc=(a,b)=>b.score-a.score;
    const attempts=n>2000?4:n>300?8:n>80?14:30;
    const passes=n>2000?12:n>300?24:48;
    let best=null,ties=0;
    for(let draw=0;draw<attempts;draw++){
      const pool=random.shuffle(players).sort(desc);
      const groups=capacities.map(()=>[]);
      const balance=capacities.map(()=>0);
      const order=capacities.map((_,i)=>i);
      const add=(i,p)=>{groups[i].push(p);balance[i]+=(p.score-mean)/capacities[i]};
      // Spare places start near the roster average. This prevents always
      // assigning the very lowest scores to the bigger teams.
      if(extra){
        const nearby=pool.slice().sort((a,b)=>Math.abs(a.score-mean)-Math.abs(b.score-mean));
        const spare=random.shuffle(nearby.slice(0,draw===0?extra:Math.min(n,extra+k))).slice(0,extra);
        const ids=new Set(spare.map(p=>p.id));
        for(const i of order)if(capacities[i]>shortest)add(i,spare.pop());
        let next=0;
        for(const p of pool)if(!ids.has(p.id))pool[next++]=p;
        pool.length=next;
      }
      // Different starts vary the partners while keeping each score band small.
      if(draw>0){
        const band=k*(1+draw%3);
        for(let start=0;start<pool.length;start+=band){
          const part=random.shuffle(pool.slice(start,start+band));
          for(let i=0;i<part.length;i++)pool[start+i]=part[i];
        }
      }
      for(let start=0;start<pool.length;start+=k){
        const rank=random.shuffle(order).sort((a,b)=>balance[a]-balance[b]);
        for(let i=0;i<k;i++)add(rank[i],pool[start+i]);
      }
      const value=improve(groups,targets,capacities,passes);
      if(!best||value<best.value-1e-10){best={groups,value};ties=1}
      else if(Math.abs(value-best.value)<=1e-10&&random.float()<1/(++ties))best={groups,value};
      if(draw>=2&&best.value<1e-12)break;
    }
    return compose(best.groups);
  }

  function titles(names){
    if(!Array.isArray(names)||!names.every(x=>typeof x==='string'&&x.trim()&&x.length<=64&&!/[\u0000-\u001f\u007f]/.test(x)))return null;
    const values=names.map(x=>x.trim());
    return new Set(values.map(x=>x.normalize('NFC').toLowerCase())).size===names.length?values:null;
  }
  function edit(teams){
    return teams.map(team=>team.members.map(member=>member.id));
  }
  function swap(groups,a,b){
    if(a===b)return false;
    const i=groups.findIndex(g=>g.includes(a)),j=groups.findIndex(g=>g.includes(b));
    if(i<0||j<0||i===j)return false;
    const left=groups[i],right=groups[j];
    left[left.indexOf(a)]=b;right[right.indexOf(b)]=a;
    return true;
  }
  function resolve(groups,players,capacities){
    if(!Array.isArray(groups)||groups.length!==capacities.length)return null;
    const byId=new Map(players.map(p=>[p.id,p])),seen=new Set();
    for(let i=0;i<groups.length;i++){
      const g=groups[i];if(!Array.isArray(g)||g.length!==capacities[i])return null;
      for(const id of g){
        if(!byId.has(id)||seen.has(id))return null;
        seen.add(id);
      }
    }
    if(seen.size!==players.length)return null;
    return compose(groups.map(g=>g.map(id=>byId.get(id))));
  }
  function scoreMap(teams,values){
    const index=new Map();
    teams.forEach((t,i)=>t.members.forEach((m,j)=>index.set(m.id,values[i]?.[j]??'')));
    return index;
  }
  function relocate(teams,scores){
    return teams.map(t=>t.members.map(m=>scores.get(m.id)??''));
  }
  function capture(result,names,values,exchanged=false){
    if(!result)return null;
    const points=scoreMap(result.teams,values);
    return {version:1,exchanged,names:names.slice(),groups:edit(result.teams),created:result.generatedAt,
      scores:result.parsed.players.map(p=>points.get(p.id)||'')};
  }
  function read(data,players,capacities,defaults){
    if(!data||data.version!==1||!Array.isArray(data.names)||data.names.length!==capacities.length||
        !data.names.every(v=>typeof v==='string')||!titles(data.names.map((x,i)=>x||defaults[i]))||
        typeof data.created!=='string'||data.created.length>160||!Array.isArray(data.scores)||
        data.scores.length!==players.length||!data.scores.every(x=>typeof x==='string'&&x.length<=32767))return null;
    const teams=resolve(data.groups,players,capacities);
    if(!teams)return null;
    const scores=new Map(players.map((p,i)=>[p.id,data.scores[i]]));
    return {teams,names:data.names.slice(),exchanged:data.exchanged===true,created:data.created,values:relocate(teams,scores)};
  }
  // Match Excel's name lookup while preserving the spelling and row ID of each player.
  function labels(players){
    const names=new Set(),repeated=new Set(),used=new Set(),byId=new Map();
    for(const p of players){
      const key=p.name.normalize('NFC');
      if(names.has(key))repeated.add(key);
      names.add(key);
    }
    for(const p of players){
      let label=p.name;
      if(repeated.has(label.normalize('NFC'))){
        // A real name can already contain our disambiguating suffix.
        do{label+=' · #'+p.id}while(names.has(label.normalize('NFC'))||used.has(label.normalize('NFC')));
      }
      used.add(label.normalize('NFC'));byId.set(p.id,label);
    }
    return byId;
  }
  function rows(teams,names,values,include){
    return teams.flatMap((team,i)=>team.members.map((p,j)=>{
      const row=[names[i],p.id,p.name];
      if(include)row.push(p.hasScore?p.score:'',values[i]?.[j]??'');
      return row;
    }));
  }
  function csvField(value){
    let s=String(value??'');
    if(typeof value==='string'&&/^[\s]*[=+@-]/.test(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  }
  return {balanced,titles,edit,swap,resolve,scoreMap,relocate,capture,read,labels,rows,csvField};
});
