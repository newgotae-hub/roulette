/* One list, six decisions. Only the chosen tool gets its validated inputs.
   No outcomes, seeds or URL parameters are generated here. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./partner-plan'),require('./ticket-range'));
  else window.RPChooser=factory(window.PartnerPlan,window.PickTickets);
})(function(partners,tickets){
  'use strict';
  const goals=['draw','team','pair','seat','talk','cup'];
  const limits={draw:[1,10000],team:[2,10000],pair:[2,200],seat:[1,120],talk:[1,200],cup:[2,128]};
  const paths={
    draw:'luckydraw/',wheel:'',team:'team-generator/',pair:'guides/classroom-random-picker/#pairs',
    seat:'seating-chart/',talk:'presentation-order/',cup:'bracket-maker/',league:'round-robin/'
  };
  const keys={draw:'rp:chooser:draw',wheel:'rp:chooser:wheel',team:'rp:chooser:team',pair:'rp:classroom-random-picker:teams',
    seat:'rp:seats',talk:'rp:presentation-order:teams',cup:'rp:bracket-maker:teams',league:'rp:round-robin:teams'};
  const defaults={n:12,goal:'draw',winners:1,teams:4,cols:6,rounds:3,trio:false,budget:45,gap:0,gapExtra:0};
  const valid=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  function allowed({goal,n,trio,gap}){
    if(!goals.includes(goal))return {};
    const range=limits[goal],result={n:range};
    if(!valid(n,...range))return result;
    if(goal==='draw')result.winners=[1,n];
    if(goal==='team')result.teams=[2,Math.min(12,n)];
    if(goal==='pair')result.rounds=[1,partners.limit(n,!!trio)];
    if(goal==='seat')result.cols=[Math.ceil(n/12),10];
    if(goal==='talk'){
      result.budget=[1,1440];
      result.gap=[0,30];
      result.gapExtra=[0,gap===30?0:59];
    }
    return result;
  }
  function inspect(params){
    // Older guide tabs only set whole changeover minutes.
    if(params.goal==='talk'&&params.gapExtra===undefined)params={...params,gapExtra:0};
    const {goal,n,winners,teams,cols,rounds,budget,gap,gapExtra}=params;
    if(!goals.includes(goal))return null;
    const ranges=allowed(params);
    for(const [key,range] of Object.entries(ranges)){
      if(!valid(params[key],...range))return {error:key,range};
    }
    if(goal==='draw')return {winners,chance:winners/n,options:winners===1&&n<=60?['draw','wheel']:['draw']};
    if(goal==='team')return {sizes:Array.from({length:teams},(_,i)=>Math.floor(n/teams)+Number(i<n%teams)),options:['team']};
    if(goal==='pair'){
      const trio=!!(n%2&&params.trio),pairs=Math.floor((n-(trio?3:0))/2);
      return {rounds,pairs,trio,odd:!!(n%2),max:ranges.rounds[1],unique:(pairs+(trio?3:0))*rounds,options:['pair']};
    }
    if(goal==='seat'){
      const rows=Math.ceil(n/cols);
      return {rows,cols,empty:rows*cols-n,options:['seat']};
    }
    if(goal==='talk'){
      const transition=gap*60+gapExtra;
      const available=budget*60-(n-1)*transition;
      const duration=Math.min(5400,Math.floor(available/n));
      if(duration<1)return {error:'time',min:Math.ceil((n+(n-1)*transition)/60)};
      return {duration,transition,spare:available-n*duration,options:['talk']};
    }
    return {games:n-1,byes:2**Math.ceil(Math.log2(n))-n,league:n<=32?n*(n-1)/2:null,options:n<=32?['cup','league']:['cup']};
  }
  const validList=(list,n)=>Array.isArray(list)&&list.length===n&&list.every(v=>typeof v==='string'&&v.length<=10000&&v.trim()&&!/[\r\n\t]/.test(v));
  function prepare(params,list,option,now){
    const {n,goal}=params;
    const result=inspect(params);
    if(!result?.options?.includes(option)||!Array.isArray(list)||!Number.isSafeInteger(now))return null;
    const names=list.length?list:Array.from({length:n},(_,i)=>String(i+1));
    if(!validList(names,n)||goal==='draw'&&new Set(names).size!==n)return null;
    let data={created:now,names};
    if(option==='draw')data.winners=result.winners;
    if(option==='team')data.teamCount=params.teams;
    if(option==='seat')Object.assign(data,{rows:result.rows,cols:result.cols});
    if(option==='pair')data={created:now,roster:names,rounds:result.rounds,trio:result.trio};
    if(option==='cup'||option==='league'||option==='talk')data.teams=null;
    if(option==='talk')Object.assign(data,{budget:params.budget*60,duration:result.duration,gap:result.transition});
    return {path:paths[option],key:keys[option],data};
  }
  // Keep the last issued number in the form. Only eligible tickets enter the draw.
  function pool(params,list,skip){
    if(params.goal!=='draw'||list.length||!skip.trim()||!valid(params.n,...limits.draw))return {params,list};
    if(!tickets?.build)return {error:'unavailable'};
    const r=tickets.build({start:1,end:params.n,skip});
    // Keep arbitrary pasted cells out of the public result and live region.
    if(r.error)return {error:r.error,token:/^\d{1,12}(?:[-~–—〜～]\d{1,12})?$/.test(r.token)?r.token:''};
    return {params:{...params,n:r.names.length},list:r.names,excluded:r.excluded};
  }
  return {defaults,goals,limits,allowed,inspect,prepare,pool};
});
