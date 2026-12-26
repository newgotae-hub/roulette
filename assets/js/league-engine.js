/* A fixed draw and a separate venue plan: changing court count or kickoff does
   not change pair identities or detach a score from its two teams. */
(function(root, factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RPLeague=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const limit=32;
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const validScore=s=>Array.isArray(s)&&s.length===2&&s.every(n=>int(n,0,9999));
  const validOrder=order=>Array.isArray(order)&&int(order.length,2,limit)&&new Set(order).size===order.length&&order.every(n=>int(n,0,order.length-1));
  function draw(order,legs=1){
    if(!validOrder(order)||![1,2].includes(legs))throw new RangeError('Invalid field');
    const n=order.length,even=n+n%2,wheel=even-1;
    const rounds=[],matches=[];
    for(let leg=0;leg<legs;leg++){
      for(let r=0;r<wheel;r++){
        const round={number:rounds.length+1,leg:leg+1,bye:n%2?order[r]:null,matches:[]};
        for(let i=0;i<even/2;i++){
          let a=(r+i)%wheel,b=i?(r-i+wheel)%wheel:wheel;
          if(b===n)continue;
          if((!i&&r%2===1)!==!!leg)[a,b]=[b,a];
          const match={number:matches.length+1,round:round.number,a:order[a],b:order[b]};
          round.matches.push(match);matches.push(match);
        }
        rounds.push(round);
      }
    }
    return {rounds,matches,n,legs};
  }
  // One time slot is the full interval from one kickoff to the next, including
  // changeover. A round completes before the next one begins. In limited space
  // the longest-rested pairs get priority in the next wave of matches.
  function schedule(draw,{courts,start,minutes}){
    if(!int(courts,1,16)||!int(start,0,1439)||!int(minutes,1,360))throw new RangeError('Invalid time or court count');
    const last=Array(draw.n).fill(-1),out=[];
    let wave=0;
    for(const round of draw.rounds){
      const list=round.matches.slice().sort((a,b)=>Math.max(last[a.a],last[a.b])-Math.max(last[b.a],last[b.b])||a.number-b.number);
      const matches=list.map((m,i)=>{
        const slot=wave+Math.floor(i/courts);
        last[m.a]=slot;last[m.b]=slot;
        return {...m,court:1+i%courts,start:start+slot*minutes};
      });
      out.push({...round,matches});
      wave+=Math.ceil(matches.length/courts);
    }
    return {rounds:out,end:start+wave*minutes,slots:wave};
  }
  const two=n=>String(n).padStart(2,'0');
  function time(value){
    return two(Math.floor(value/60)%24)+':'+two(value%60)+(value>=1440?' (+'+Math.floor(value/1440)+')':'');
  }
  function compare(a,b){return b.points-a.points||b.diff-a.diff||b.for-a.for}
  function table(draw,scores={},win=3){
    if(![2,3].includes(win))throw new RangeError('Invalid scoring system');
    const rows=Array.from({length:draw.n},(_,id)=>({id,played:0,wins:0,draws:0,losses:0,for:0,against:0,diff:0,points:0,rank:0}));
    let completed=0;
    for(const match of draw.matches){
      const s=scores[match.number];
      if(!validScore(s))continue;
      completed++;
      [match.a,match.b].forEach((id,i)=>{
        const r=rows[id];
        r.played++;r.for+=s[i];r.against+=s[1-i];r.diff=r.for-r.against;
        if(s[i]===s[1-i]){r.draws++;r.points++}
        else if(s[i]>s[1-i]){r.wins++;r.points+=win}
        else r.losses++;
      });
    }
    rows.sort(compare);
    rows.forEach((row,i)=>row.rank=i&&!compare(row,rows[i-1])?rows[i-1].rank:i+1);
    return {rows,completed};
  }
  // At a cutoff, a shared rank must never silently eliminate an entrant.
  function qualifying(rows,count){
    if(![2,4,8,16,32].includes(count)||count>rows.length)throw new RangeError('Invalid cut');
    const rank=rows[count-1].rank;
    const above=rows.filter(r=>r.rank<rank).map(r=>r.id);
    const equal=rows.filter(r=>r.rank===rank).map(r=>r.id);
    return above.length+equal.length===count
      ?{fixed:above.concat(equal),tied:[],needed:0}
      :{fixed:above,tied:equal,needed:count-above.length};
  }
  return {limit,draw,schedule,table,time,validScore,validOrder,qualifying};
});
