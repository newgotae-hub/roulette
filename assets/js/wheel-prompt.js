/* Built-in prompts only. Work in the same 640-unit radius in both wheels.
   The caller has already rotated the canvas to the center of this sector. */
(()=>{
  'use strict';
  const locale=document.documentElement.lang;
  const segmenter=/^(ja|zh|th)/.test(locale)&&typeof Intl.Segmenter==='function'
    ? new Intl.Segmenter(locale,{granularity:'word'}):null;
  const cache=new Map();
  function layouts(text){
    if(cache.has(text))return cache.get(text);
    const cuts=segmenter?Array.from(segmenter.segment(text),part=>part.index).slice(1)
      :Array.from(text.matchAll(/ +/g),m=>m.index);
    const result=[[text]];
    for(const i of cuts){
      const first=text.slice(0,i).trim();
      result.push([first,text.slice(i).trim()]);
      for(const j of cuts)if(j>i)result.push([first,text.slice(i,j).trim(),text.slice(j).trim()]);
    }
    cache.set(text,result);
    return result;
  }
  window.RPWheelPrompt=(ctx,text,arc,rotation,color,embed=false)=>{
    const direction=Math.cos(rotation)<-1e-6?-1:1;
    const font=embed?'system-ui':'"Pretendard Variable",sans-serif';
    const scale=embed?400/640:1;
    const size=embed||innerWidth<831?50:42;
    const gap=Math.ceil(size*1.24);
    const rim=embed?495:545;
    const space=Math.tan(Math.min(Math.PI/5,arc/2))*1.78;
    const widths=new Map();
    function line(value,row){
      if(!widths.has(value))widths.set(value,ctx.measureText(value).width);
      const r=rim-gap*row;
      const width=Math.min(340,(r-size*.66)*space);
      return {value,r,width,ratio:widths.get(value)/width};
    }
    ctx.save();
    ctx.scale(scale,scale);
    ctx.font='650 '+size+'px '+font;
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=color;
    let best,score=Infinity;
    for(const option of layouts(text)){
      const rows=option.map((word,i)=>line(word,direction>0?i:option.length-1-i));
      const widest=Math.max(...rows.map(s=>s.ratio));
      const cost=Math.max(1,widest)+.11*(rows.length-1)+.04*widest;
      if(cost<score){score=cost;best=rows}
      if(best.length===1&&widest<=1)break;
    }
    ctx.rotate(direction*Math.PI/2);
    for(const s of best)ctx.fillText(s.value,0,-direction*s.r,s.width);
    ctx.restore();
  };
})();
