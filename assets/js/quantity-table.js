/* Literal two-column allocations shared by draw setup screens. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else window.PickQuantities=factory();
})(function(){
  'use strict';
  // Only treat a recognized pair as a header. Never guess the count from
  // a numeric prize name, or silently discard a malformed first row.
  function table(rows,t,max=40){
    const used=rows.filter(row=>row.some(Boolean));
    if(!used.length||used.some(row=>row.length!==2))return {error:'check'};
    const name=s=>s===t.label||/^(?:결과|경품|상품|이름|등수|순위|가게|가게명|등급|결과명|group|stall|team|outcome|prize|reward|result|label)$/iu.test(s);
    const number=s=>s===t.count||/^(?:인원수?|수량|명수|개수|정원|capacity|people|count|quantity|qty)$/iu.test(s);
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
      if(!label?.trim()||label.length>32767||/[\r\n\t]/.test(label)||!/^\d+$/u.test(digits)||!Number.isSafeInteger(count)||count<1||count>max)return {error:'check'};
      if(seen.has(label))return {error:'same'};
      if(items.length>=max)return {error:'bound'};
      seen.add(label);items.push({label,count});
    }
    return items.length?{items}:{error:'check'};
  }
  return table;
});
