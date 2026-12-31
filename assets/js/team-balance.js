/* A bounded one-for-one check on existing teams. This is not a global optimizer.
   Names are display text. The stable participant ID disambiguates repeated names. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./team-scores')('en'),require('./team-plan').labels);
  else window.TeamBalance=factory(window.TeamScore,window.TeamPlan.labels);
})(function(parseScore,labels){
  'use strict';
  const maxSize=300,maxTeams=12,key='rp:balanced-team-generator:teams',sample=[
    ['A','01',90],['A','02',80],['A','03',70],['B','04',65],['B','05',60],['B','06',55]
  ];
  const {plain,rating}=parseScore.balance;
  function score(text){
    const n=parseScore(text,true);
    return n===null||rating(n)?n:NaN;
  }
  function valid(players){
    if(!Array.isArray(players)||players.length<2||players.length>maxSize)return false;
    const ids=new Set(),teams=new Set();
    for(const p of players){
      if(!p||!plain(p.team)||!plain(p.name)||!Number.isInteger(p.id)||p.id<1||p.id>maxSize||
        (p.score!==null&&!rating(p.score))||typeof p.locked!=='boolean'||ids.has(p.id))return false;
      teams.add(p.team);ids.add(p.id);
    }
    return teams.size>=2&&teams.size<=maxTeams;
  }
  function parse(matrix,skip=false,onProblem,exportHeaders=[],balanceHeaders=[]){
    const list=[],ids=new Set();
    let first=true,exportWidth=0;
    for(const [i,row] of matrix.entries()){
      if(!row.some(c=>String(c??'').trim()))continue;
      // Use the original worksheet row, including the heading and empty lines.
      const fail=field=>{onProblem?.(i+1,field);return null};
      if(first){
        first=false;
        // Only skip an exact balance export header. Its fourth column is
        // the lock flag. Keep the ordinary team/name/score/lock order.
        if(balanceHeaders.some(h=>row.length===h.length&&row.every((v,j)=>v===h[j])))continue;
        // Only an explicit team export header changes the column order.
        // Never infer it from a numeric name or a column of scores.
        const header=exportHeaders.find(h=>row[0]===h[0]&&row[1]===h[1]);
        if(header){
          if(row.length<3||row.length>header.length||row.some((v,j)=>v!==header[j]))return fail('format');
          exportWidth=row.length;
          continue;
        }
        if(skip)continue;
      }
      let [team,name,value,flag]=row,id=list.length+1;
      if(exportWidth){
        if(row.length<3||row.length>exportWidth)return fail('format');
        const position=parseScore.normalizeDigits(row[1]);
        id=Number(position);
        if(!/^\d+$/.test(position)||id<1||id>maxSize||ids.has(id))return fail('number');
        ids.add(id);
        name=row[2];value=row[3];flag=''; // Match scores never become ratings or locks.
      }else if(row.length<2||row.length>4)return fail('format');
      if(!plain(team))return fail('team');
      if(!plain(name))return fail('name');
      const n=score(value);
      if(Number.isNaN(n))return fail('score');
      const lock=parseScore.normalizeDigits(flag);
      if(!/^(?:1|0|x)?$/i.test(lock))return fail('lock');
      list.push({team,name,score:n,locked:/^(?:1|x)$/i.test(lock),id});
    }
    return valid(list)?list:null;
  }
  function receive(raw,now){
    try{
      const {created,names,teams,scores,ids}=JSON.parse(raw);
      if(!Number.isFinite(created)||created>now||now-created>=90000||
         !Array.isArray(names)||!Array.isArray(teams)||!Array.isArray(scores)||
         names.length!==teams.length||names.length!==scores.length||new Set(names).size!==names.length||
         names.length>maxTeams)return null;
      // Older tabs sent no IDs. If present they must form the original roster permutation.
      if(ids!==undefined&&(!Array.isArray(ids)||ids.length!==teams.length))return null;
      const list=[];
      for(let i=0;i<teams.length;i++){
        const members=teams[i];
        if(!Array.isArray(members)||!members.length||!Array.isArray(scores[i])||members.length!==scores[i].length||
           list.length+members.length>maxSize)return null;
        if(ids&&(!Array.isArray(ids[i])||ids[i].length!==members.length))return null;
        members.forEach((name,k)=>list.push({name,score:scores[i][k],id:ids?ids[i][k]:list.length+1,team:names[i],locked:false}));
      }
      return valid(list)&&list.every(p=>p.id<=list.length)?list:null;
    }catch{return null}
  }
  function groups(players){
    const map=new Map();
    for(let i=0;i<players.length;i++){
      const p=players[i];
      if(!map.has(p.team))map.set(p.team,{name:p.team,ids:[],sum:0,missing:0});
      const g=map.get(p.team);
      g.ids.push(i);
      if(!rating(p.score))g.missing++;
      else g.sum+=p.score;
    }
    return Array.from(map.values(),g=>({...g,avg:g.sum/g.ids.length}));
  }
  const span=values=>Math.max(...values)-Math.min(...values);
  const EPS=1e-9;
  function check(players,metric='avg'){
    const teams=groups(players);
    const missing=teams.reduce((n,g)=>n+g.missing,0);
    const result={teams,missing,gap:null,choice:null};
    if(missing||teams.length<2||!['avg','sum'].includes(metric))return result;
    const values=teams.map(t=>t[metric]);
    result.gap=span(values);
    if(result.gap<EPS){result.gap=0;return result}
    let best=result.gap;
    for(let i=0;i<teams.length;i++){
      for(let j=i+1;j<teams.length;j++){
        const a=teams[i],b=teams[j];
        // The extrema of unaffected teams are fixed for all swaps of this pair.
        const rest=values.filter((_,k)=>k!==i&&k!==j);
        const low=Math.min(...rest),high=Math.max(...rest);
        if(high-low>=best-EPS)continue;
        const da=metric==='avg'?a.ids.length:1,db=metric==='avg'?b.ids.length:1;
        for(const x of a.ids){
          if(players[x].locked)continue;
          for(const y of b.ids){
            if(players[y].locked)continue;
            const delta=players[y].score-players[x].score;
            const vx=(a.sum+delta)/da,vy=(b.sum-delta)/db;
            const gap=Math.max(high,vx,vy)-Math.min(low,vx,vy);
            if(gap<best-EPS){
              best=gap;
              result.choice={x,y,gap:gap<EPS?0:gap};
              if(best<EPS)return result;
            }
          }
        }
      }
    }
    return result;
  }
  function swap(players,x,y){
    const a=players[x],b=players[y];
    if(!a||!b||a.locked||b.locked||a.team===b.team)return players;
    const next=players.slice();
    next[x]={...b,team:a.team};next[y]={...a,team:b.team};
    return next;
  }
  function send(players,created){
    const group=groups(players),display=labels(players);
    return {created,names:group.map(g=>g.name),teams:group.map(g=>g.ids.map(i=>display.get(players[i].id)))};
  }
  function exportRows(players){
    // Original row order keeps the same identity on the next Excel paste.
    return players.slice().sort((a,b)=>a.id-b.id).map(p=>[p.team,p.name,rating(p.score)?String(p.score):'',p.locked?'1':'0']);
  }
  return {key,maxTeams,maxSize,sample,score,parse,valid,groups,check,swap,receive,labels,send,exportRows};
});
