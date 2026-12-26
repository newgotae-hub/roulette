/* Read finished simulations without consuming randomness or changing their results. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.PartyReport=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  function labels(values,rows){
    const counts=new Map();
    for(const v of values)counts.set(v,(counts.get(v)||0)+1);
    return values.map((v,i)=>counts.get(v)>1?'#'+(rows?rows[i]:i+1)+' · '+v:v);
  }
  function ordered(mode,round){
    return mode==='orbit'&&round.config.ring==='survival'?round.arrivals.slice().reverse():round.arrivals;
  }
  function summary(mode,round){
    if(!round?.done||!round.arrivals.length)return null;
    const {config,arrivals}=round,ranking=ordered(mode,round);
    if(mode==='bus'){
      const winners=new Set(arrivals.map(a=>a.entry.id));
      const next=config.entries.filter(e=>!winners.has(e.id)).sort((a,b)=>a.id-b.id);
      return {next};
    }
    if(mode==='market'){
      const teams=config.teams.map((_,lane)=>arrivals.filter(a=>a.lane===lane).map(a=>a.entry.name));
      return {names:labels(config.teams),teams};
    }
    const report={names:ranking.map(a=>a.entry.name),teams:null};
    if(mode==='bridge'||mode==='marble'){
      const midway=round.bodies.slice().sort((a,b)=>a.half-b.half);
      const runners=new Map(midway.map((b,i)=>[b.entry.id,mode==='marble'
        ?{half:i+1,split:b.half,snow:b.snow}
        :{half:i+1,wet:b.splashes||0}]));
      let gained=0;
      const change=ranking.map(({entry},i)=>{
        const data=runners.get(entry.id),rise=data.half-(i+1);
        gained=Math.max(gained,rise);
        return {...data,rise};
      });
      const key=mode==='marble'?'snow':'wet';
      return {...report,change,gained,[key]:change.reduce((n,d)=>n+d[key],0)};
    }
    const gap=Math.abs(ranking[1].time-ranking[0].time);
    const span=arrivals.at(-1).time-arrivals[0].time;
    return {...report,gap,span};
  }
  function encode(value){
    let s=String(value??'');
    if(/^(?:[\t\r\n]|\s*[=+\-@＝＋－＠])/u.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  }
  function workbook(rows,grouped,rtl){
    const [columns,...results]=rows;
    const start=grouped?3:2;
    const numericColumns=[0,...columns.map((v,i)=>i).slice(start)];
    return {columns,rtl,numericColumns,widths:columns.map((v,i)=>i===0?12:i<start?33:24),
      rows:results.map(row=>row.map((value,i)=>numericColumns.includes(i)?Number(value):value))};
  }
  return {labels,ordered,summary,encode,workbook};
});
