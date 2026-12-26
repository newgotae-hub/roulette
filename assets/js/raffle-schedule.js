/* A call includes the host's wait for a reply. There is no random selection
   during planning. The two clocks describe an event without/with every backup. */
(function(factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.RaffleSchedule=api;
})(function(){
  'use strict';
  const limits={entries:10000,tiers:12,seconds:600,name:120};
  function integer(v,min,max){
    return Number.isInteger(v)&&v>=min&&v<=max;
  }
  function validTier(t){
    return Array.isArray(t)&&t.length===3&&typeof t[0]==='string'&&t[0].trim()&&
      t[0].length<=limits.name&&integer(t[1],1,limits.entries)&&integer(t[2],0,limits.entries);
  }
  function parse(matrix,skip=false){
    const rows=matrix.filter(row=>row.some(c=>c.trim()));
    if(skip)rows.shift();
    if(!rows.length||rows.length>limits.tiers)return null;
    const items=[];
    for(const row of rows){
      if(row.length<2||row.length>3||!/^[0-9]+$/.test(row[1])||!/^[0-9]+$/.test(row[2]||'0'))return null;
      const tier=[row[0].trim(),Number(row[1]),Number(row[2]||0)];
      if(!validTier(tier))return null;
      items.push(tier);
    }
    return items;
  }
  function clock(seconds){
    const day=Math.floor(seconds/86400);
    const pad=n=>String(n).padStart(2,'0');
    const time=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(pad).join(':');
    return (day?'+'+day+' ':'')+time;
  }
  function plan({start,entries,seconds,tiers}){
    if(typeof start!=='string'||!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(start)||
        !integer(entries,1,limits.entries)||!integer(seconds,1,limits.seconds)||
        !Array.isArray(tiers)||!tiers.length||tiers.length>limits.tiers||!tiers.every(validTier))return null;
    const [h,m]=start.split(':').map(Number),time=h*3600+m*60;
    let wins=0,alts=0;
    const rows=tiers.map(([name,w,a])=>{
      const row={name:name.trim(),w,a,early:time+wins*seconds,late:time+(wins+alts)*seconds};
      wins+=w;alts+=a;
      return {...row,finish:time+wins*seconds,last:time+(wins+alts)*seconds};
    });
    return {entries,start,seconds,wins,alts,left:entries-wins-alts,rows,finish:time+wins*seconds,last:time+(wins+alts)*seconds};
  }
  function announce(schedule,dict,format=String){
    if(!schedule||schedule.left<0)return '';
    const first=dict.say.replace('{n}',format(schedule.entries)).replace('{w}',format(schedule.wins));
    const lines=[first];
    if(schedule.rows.every(row=>row.a>0))lines.push(dict.altScript);
    for(const {name,w,a} of schedule.rows){
      lines.push([name,dict.win+' '+format(w),a?dict.alt+' '+format(a):''].filter(Boolean).join(' · '));
    }
    return lines.join('\n');
  }
  function workbook(schedule,t,rtl){
    const columns=[t.prize,t.win,t.alt,t.no,t.yes,t.start,t.entries,t.seconds];
    const rows=schedule.rows.map(({name,w,a,finish,last},i)=>[
      name,w,a,clock(finish),clock(last),...(i===0?[schedule.start,schedule.entries,schedule.seconds]:[])
    ]);
    return {columns,rows,widths:[32,21,21,35,37,22,22,25],rtl};
  }
  return {limits,validTier,parse,plan,clock,announce,workbook};
});
