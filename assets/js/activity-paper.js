/* A one-page facilitator sheet. Only fixed labels, sample links and static QR
   tiles reach this renderer. It has no access to user-authored poster fields. */
(function(factory){
  'use strict';
  if(typeof module==='object'&&module.exports){
    module.exports=factory(require('./kit-paper'),require('./kit-art'));
    return;
  }
  const scan=document.currentScript.dataset.scan;
  document.addEventListener('DOMContentLoaded',()=>{
    const app=window.PickActivity;
    if(!app||!window.PickKitPaper||!window.PickKitArt)return;
    const api=factory(window.PickKitPaper,window.PickKitArt);
    const $=id=>document.getElementById('ac-'+id);
    const lang=document.documentElement.lang.toLowerCase();
    const cards=Object.keys(app.paths).map(key=>app.get(key));
    if(!cards.every(Boolean))return;
    const config={title:$('heading').textContent,lang,scan,cards,privacy:cards[0].privacy};
    const controls=$('print-tools'),pdf=$('pdf'),print=$('print'),select=$('size'),error=$('failure');
    let busy=false;
    const setBusy=value=>{
      busy=value;print.disabled=pdf.disabled=select.disabled=value;
      controls.setAttribute('aria-busy',String(value));
    };
    async function run(exportFile){
      if(busy)return;
      setBusy(true);error.hidden=true;
      const canvas=document.createElement('canvas');
      try{
        if(document.fonts)await document.fonts.ready;
        const page=api.layout(select.value,lang==='ar');
        if(exportFile){
          const blob=await api.pdf(canvas,page,config);
          const a=document.createElement('a'),src=URL.createObjectURL(blob);
          a.href=src;a.download='randomly-pick-'+lang+'-activities-'+page.paper+'.pdf';
          document.body.append(a);
          try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(src),30000)}
        }else{
          api.render(canvas,page,config);
          const style=document.createElement('style');
          canvas.id='kt-paper-only';
          style.textContent='@media print{@page{size:'+page.paper+' portrait;margin:0}}';
          document.head.append(style);document.body.append(canvas);
          document.body.classList.add('kt-printing');
          try{window.print()}finally{document.body.classList.remove('kt-printing');style.remove();canvas.remove()}
        }
      }catch{error.hidden=false}
      finally{canvas.width=1;canvas.height=1;setBusy(false)}
    }
    pdf.onclick=()=>run(true);print.onclick=()=>run(false);controls.hidden=false;
  },{once:true});
})(function(P,Art){
  'use strict';
  // Keep clock times, ticket ranges and counters readable on one line. Avoid
  // syllable breaks in Korean; Japanese, Chinese and Thai need word boundaries.
  function words(s,lang){
    if(!/^(?:ja|zh-|th)/.test(lang)){
      const words=s.match(/\S+\s*/gu)||[];
      const runs=[];
      for(const w of words){
        if(runs.length&&/^\d{1,2}\s+$/u.test(runs.at(-1)))runs[runs.length-1]+=w;
        else runs.push(w);
      }
      return runs;
    }
    const tokens=typeof Intl.Segmenter==='function'
      ?Array.from(new Intl.Segmenter(lang,{granularity:'word'}).segment(s),n=>n.segment)
      :Array.from(s);
    const runs=[];
    for(const w of tokens){
      const prev=runs.at(-1)||'';
      if(prev&&(/^[\s.,:;!?\u3001\u3002：，、）】」]/u.test(w)
        ||/\d[:：~–〜～-]?$/u.test(prev)&&/^(?:\d|[:：~–〜～-]|[分秒番回人時名組等点問奖獎號号枚張]|นาที|วินาที|รางวัล|คน)/u.test(w)
        ||/[（「【]$/u.test(prev)))runs[runs.length-1]+=w;
      else runs.push(w);
    }
    return runs;
  }
  function wrap(s,lang,measure,max,width){
    const runs=words(s,lang);
    function lines(limit){
      const out=[];
      let line='';
      for(const run of runs){
        if(measure((line+run).trimEnd())>limit){
          if(!line||measure(run.trim())>limit)return null;
          out.push(line.trim());line='';
          if(out.length>=max)return null;
        }
        line+=run;
      }
      if(line.trim())out.push(line.trim());
      return out;
    }
    let best=lines(width);
    if(!best)return null;
    // Balance the paragraph without adding a line or shortening its copy.
    for(const ratio of [.95,.90,.85,.80,.75,.70,.65,.60,.55]){
      if(best.length<2)break;
      const candidate=lines(width*ratio);
      if(!candidate||candidate.length>best.length)break;
      best=candidate;
    }
    return best;
  }
  function layout(paper,rtl){
    const page=P.layout(3,paper,rtl);
    for(const box of page.slots){
      box.size=360;box.cx=rtl?box.x+180:box.x+box.w-180;
    }
    return page;
  }
  function render(canvas,page,config,vector=false){
    const {title,scan,lang,privacy,cards}=config,{width:W,height:H,slots,rtl}=page;
    canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw Error('Canvas');
    const black='#102639',body='#253e51',muted='#435969',green='#135d58',rule='#abc2c4';
    const edge=84,inner=W-edge*2,left=rtl?W-edge:edge;
    const type='-apple-system,BlinkMacSystemFont,"Segoe UI","Malgun Gothic",Arial,sans-serif';
    const font=(size,weight)=>{ctx.font=weight+' '+size+'px '+type};
    const measure=s=>ctx.measureText(s).width;
    function rect(x,y,width,height,color){
      ctx.fillStyle=color;ctx.fillRect(x,y,width,height);
    }
    function text(s,x,y,width,size,weight=500,color=black,dir=rtl?'rtl':'ltr',align='start'){
      ctx.textAlign=align;ctx.direction=dir;ctx.textBaseline='middle';ctx.fillStyle=color;
      font(size,weight);
      if(measure(s)>width){
        size=Math.max(23,Math.floor(size*width/measure(s)));font(size,weight);
      }
      ctx.fillText(s,x,y,width);
    }
    function block(card,w,h){
      for(let size=34;size>=22;size--){
        font(size,480);
        const lh=Math.ceil(size*1.38),count=Math.floor((h-20)/lh);
        const lines=[card.first,card.second].map(s=>wrap(s,lang,measure,count,w) || (size===22 ? Art.wrap(s,lang,measure,count,w) : null));
        if(lines.every(Boolean)&&(lines[0].length+lines[1].length)*lh+16<=h){
          return {lines,size,lh};
        }
      }
      throw Error('Content does not fit');
    }
    rect(0,0,W,H,'white');
    rect(edge,59,65,65,black);
    text('R.',edge+33,92,57,38,750,'white','ltr','center');
    text('Randomly Pick',edge+85,92,660,42,700,black,'ltr');
    text('randomly-pick.com',W-edge,92,610,33,600,green,'ltr','right');
    text(title,left,204,inner,66,740);
    text(scan,left,293,inner,34,500,muted);
    const measures=[];
    slots.forEach((box,i)=>{
      const card=cards[i],{x,y,w,h}=box,q=P.tile(box,card.code);
      const width=w-410,dir=rtl?-1:1;
      rect(x,y,w,3,i===0?green:rule);
      text(String(i+1).padStart(2,'0'),left,y+62,61,40,650,green,'ltr',rtl?'right':'left');
      text(card.title,left+dir*85,y+62,width-85,48,710);
      text(card.meta,left,y+130,width,35,630,green);
      const details=block(card,width,h-182);
      let lineY=y+178+details.lh/2;
      details.lines.forEach(lines=>{
        for(const s of lines){
          text(s,left,lineY,width,details.size,480,body);
          lineY+=details.lh;
        }
        lineY+=16;
      });
      if(!vector)for(const [col,row,n] of q.bars){
        rect(q.x+col*q.step,q.y+row*q.step,n*q.step,q.step,black);
      }
      measures.push({size:details.size,end:lineY-details.lh/2-16,bottom:y+h});
    });
    rect(edge,H-107,inner,2,rule);
    text(privacy,left,H-58,inner,29,520,muted);
    return measures;
  }
  async function pdf(canvas,page,config){
    render(canvas,page,config,true);
    const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.975));
    if(jpeg?.type!=='image/jpeg')throw Error('JPEG unavailable');
    return P.activityFile(page,config.cards.map(c=>({...c,label:[c.title,c.meta,c.first,c.second].join('\n')})),
      new Uint8Array(await jpeg.arrayBuffer()));
  }
  return {layout,render,pdf,wrap};
});
