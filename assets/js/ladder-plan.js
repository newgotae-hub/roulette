/* Shared, DOM-free rules for ladder layouts, editable counts and revealed results. */
(function(factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.LadderPlan=api;
})(function(){
  'use strict';
  const max=40;
  const eligible=n=>Number.isInteger(n)&&n>=2&&n<=max;
  const usable=s=>typeof s==='string'&&!!s.trim()&&s.trim().length<=32767&&!/[\r\n\t]/.test(s);

  function group(names){
    const sizes=new Map();
    for(const k of names)sizes.set(k,(sizes.get(k)||0)+1);
    return Array.from(sizes,([label,count])=>({label,count}));
  }
  function plan(n,items,fallback){
    if(!eligible(n))return {error:'bound'};
    if(!items.length||items.length>max)return {error:'check'};
    let used=0;
    const seen=new Set(),names=[];
    for(const row of items){
      if(!usable(row.label)||!Number.isSafeInteger(row.count)||row.count<1)return {error:'check'};
      const label=row.label.trim();
      if(seen.has(label))return {error:'same'};
      seen.add(label);
      used+=row.count;
      if(used<=n)for(let i=0;i<row.count;i++)names.push(label);
    }
    const left=n-used;
    if(left<0)return {error:'over',left,used};
    if(left>0&&!usable(fallback))return {error:'check',left,used};
    const remainder=left?fallback.trim():'';
    if(seen.has(remainder))return {error:'same',left,used};
    for(let i=0;i<left;i++)names.push(remainder);
    return {left,used,names,remainder};
  }
  // Only treat a recognized pair as a header. Never guess the count from
  // a numeric prize name, or silently discard a malformed first row.
  function table(rows,t){
    const used=rows.filter(row=>row.some(Boolean));
    if(!used.length||used.some(row=>row.length!==2))return {error:'check'};
    const name=s=>s===t.label||/^(?:결과|경품|상품|이름|등수|순위|outcome|prize|reward|result|label)$/iu.test(s);
    const number=s=>s===t.count||/^(?:인원수?|수량|명수|개수|people|count|quantity|qty)$/iu.test(s);
    const [a,b]=used[0];
    const reversed=number(a)&&name(b);
    const header=reversed||name(a)&&number(b);
    const items=[],seen=new Set();
    for(const row of used){
      if(header&&row[0]===a&&row[1]===b)continue;
      const label=row[reversed?1:0];
      const digits=row[reversed?0:1].replace(/[٠-٩۰-۹०-९๐-๙０-９]/gu,c=>{
        const code=c.charCodeAt(0);
        return String(code-[0x660,0x6f0,0x966,0xe50,0xff10].find(n=>code>=n&&code<n+10));
      });
      const count=Number(digits);
      if(!usable(label)||!/^\d+$/u.test(digits)||!Number.isSafeInteger(count)||count<1||count>max)return {error:'check'};
      if(seen.has(label))return {error:'same'};
      if(items.length>=max)return {error:'bound'};
      seen.add(label);items.push({label,count});
    }
    return items.length?{items}:{error:'check'};
  }
  function example(n,t){
    return [{label:t.first,count:1},...(n>=3?[{label:t.second,count:Math.min(3,n-2)}]:[])];
  }
  function preset(type,n,t){
    if(!eligible(n))return [];
    const labels=type==='team'?[t.a,t.b]:[t.live,t.out];
    return Array.from({length:n},(_,i)=>type==='class'?String(i+1):labels[i%2]);
  }

  // Each row is a set of disjoint swaps. An edge can never share an endpoint
  // with another edge on the same row, including during draft restoration.
  function trace(n,rows,rungs){
    if(!eligible(n)||!Number.isInteger(rows)||rows<2||rows>100||
      !Array.isArray(rungs)||rungs.length>Math.floor(n/2)*(rows-1))return null;
    const edges=Array.from({length:rows},()=>new Int8Array(n));
    for(const edge of rungs){
      const {row,col}=edge||{};
      if(!Number.isInteger(row)||!Number.isInteger(col)||row<1||row>=rows||col<0||col>=n-1||
        edges[row][col]||edges[row][col+1])return null;
      edges[row][col]=1;edges[row][col+1]=-1;
    }
    const routes=Array.from({length:n},(_,start)=>{
      let col=start;
      const pathNodes=[{row:0,col}];
      for(let row=1;row<rows;row++){
        pathNodes.push({row,col});
        if(edges[row][col]){
          col+=edges[row][col];pathNodes.push({row,col});
        }
      }
      pathNodes.push({row:rows,col});
      return {start,end:col,pathNodes};
    });
    return {n,rows,rungs,routes};
  }
  function make(n,complexity,random){
    if(!eligible(n))return null;
    const comp=Math.max(0,Math.min(6,Math.round(Number(complexity)||0)));
    // Taller groups gain horizontal scroll instead of ever-denser stacks of rungs.
    const rows=Math.max(10,Math.min(30,n*2)+comp*2);
    const edges=Array.from({length:rows},()=>new Set()),rungs=[];
    const base=Math.max(2,Math.round(rows*(0.11+comp*0.009)));
    for(let col=0;col<n-1;col++){
      const target=Math.max(2,base+(random.bool()?0:random.bool()?-1:1));
      const step=rows/(target+1),phase=(random.float()-.5)*step*.6;
      for(let k=1;k<=target;k++){
        const aim=Math.max(1,Math.min(rows-1,Math.round(step*k+phase+(random.float()-.5)*step*.2)));
        let best=-1,score=Infinity;
        // Stay near the sampled row and prefer less crowded ones.
        for(let delta=0;delta<rows;delta++){
          for(const row of delta?[aim-delta,aim+delta]:[aim]){
            if(row<1||row>=rows||edges[row].has(col)||edges[row].has(col-1))continue;
            const next=edges[row].size*9+delta;
            if(next<score){score=next;best=row}
          }
          if(best>0&&delta>=7)break;
        }
        // A column can be blocked only by its left neighbor or by its own
        // previous rungs. With the bound above, 2 * target < rows.
        if(best<1)throw Error('No free rung');
        edges[best].add(col);rungs.push({row:best,col});
      }
    }
    rungs.sort((a,b)=>a.row-b.row||a.col-b.col);
    return trace(n,rows,rungs);
  }
  function restore(data,n){
    if(!data||data.n!==n||!Array.isArray(data.routes)||data.routes.length!==n)return null;
    const rebuilt=trace(n,data.rows,data.rungs);
    return rebuilt&&rebuilt.routes.every((route,i)=>data.routes[i]?.start===i&&data.routes[i]?.end===route.end)?rebuilt:null;
  }
  function revealed(state){
    const {participants,results,completedRoutes,ladderData,times}=state;
    if(!ladderData||ladderData.n!==participants.length||results.length!==participants.length)return [];
    const rows=[];
    for(const id of completedRoutes){
      const path=ladderData.routes[id];
      if(path&&path.start===id&&participants[id]&&results[path.end]){
        rows.push({name:participants[id],label:results[path.end],time:times[id]||''});
      }
    }
    return rows;
  }
  function ledger(rows,selected){
    return rows.filter(r=>selected.has(r.label)).map(r=>[1,r.name,r.time,r.label,0]);
  }
  return {max,eligible,plan,table,preset,group,example,trace,make,restore,revealed,ledger};
});
