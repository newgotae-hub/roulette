/* Shared master artwork for the screen preview and printable ticket PDF.
   Only the decorative background is stored as JPEG. Western serials are PDF
   text. Other scripts use a high-resolution, one-bit stencil from local fonts. */
(function(factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else window.PickPaper=factory();
})(function(){
  'use strict';
  const W=1080,H=552,ink='#14253b',tones=['#165d58','#345398','#953e40','#333538'];
  const kind='Arial, "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif';
  const codeWidth=638,codeHeight=122,x=386,y=413,stubX=958,stubY=276,ratio=.665;
  function box(paper='A4'){
    const [pw,ph]=paper==='Letter'?[612,792]:[595.276,841.89];
    const gap=8,scale=Math.min((pw-56-gap)/2/W,(ph-56-4*gap)/5/H);
    const w=W*scale,h=H*scale;
    const left=(pw-2*w-gap)/2,top=(ph-5*h-4*gap)/2;
    const slots=Array.from({length:10},(_,i)=>[left+i%2*(w+gap),ph-top-h-Math.floor(i/2)*(h+gap)]);
    return {pw,ph,scale,w,h,slots};
  }
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function text(ctx,value,cx,cy,width,max,weight,color){
    if(!value)return;
    ctx.save();ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.direction=/^[^\p{L}]*[\u0590-\u08ff]/u.test(value)?'rtl':'ltr';
    ctx.font=weight+' '+max+'px '+kind;
    const chosen=Math.max(15,Math.min(max,Math.floor(width*max/(ctx.measureText(value).width||1))));
    ctx.font=weight+' '+chosen+'px '+kind;
    ctx.fillText(value,cx,cy,width);ctx.restore();
  }
  function titleLines(ctx,s){
    ctx.font='bold 59px '+kind;
    if(ctx.measureText(s).width<=660)return [s];
    const parts=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s),i=>i.segment):Array.from(s);
    if(parts.length<2)return [s];
    let best=Infinity,out;
    for(let i=1;i<parts.length;i++){
      const a=parts.slice(0,i).join('').trim(),b=parts.slice(i).join('').trim();
      if(!(a&&b))continue;
      const m=ctx.measureText(a).width,n=ctx.measureText(b).width;
      const score=Math.max(m,n)+(!/\s/u.test(parts[i-1]+parts[i])&&s.includes(' ')?42:0);
      if(score<best){out=[a,b];best=score}
    }
    return out||[s];
  }
  function master({title,note,keep,draw,tone=0}){
    const c=canvas(W,H),ctx=c.getContext('2d'),color=tones[tone]||tones[0];
    ctx.fillStyle='white';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#697585';ctx.lineWidth=2;ctx.strokeRect(1,1,W-2,H-2);
    ctx.strokeStyle=color;ctx.lineWidth=5;
    ctx.beginPath();ctx.roundRect(21,21,W-42,H-42,27);ctx.stroke();
    ctx.fillStyle=color;
    ctx.fillRect(46,45,13,235);ctx.fillRect(711,45,13,235);
    for(let j=0;j<2;j++){
      ctx.save();ctx.translate(j?636:134,82);ctx.rotate(Math.PI/4);ctx.fillRect(-11,-11,22,22);ctx.restore();
    }
    text(ctx,keep,x,84,435,32,'bold',color);
    const lines=titleLines(ctx,title);
    const middle=note?179:205;
    if(lines.length===2){
      text(ctx,lines[0],x,middle-31,605,52,'bold',ink);
      text(ctx,lines[1],x,middle+31,605,52,'bold',ink);
    }else text(ctx,title,x,middle,615,63,'bold',ink);
    text(ctx,note,x,272,628,34,500,ink);
    ctx.strokeStyle='#b4bdc5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(62,322);ctx.lineTo(710,322);ctx.stroke();
    ctx.save();ctx.setLineDash([11,10]);ctx.strokeStyle='#536274';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(770,0);ctx.lineTo(770,H);ctx.stroke();ctx.restore();
    for(const cy of [0,H]){
      ctx.fillStyle='#fff';ctx.strokeStyle=color;ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(770,cy,30,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    ctx.save();ctx.translate(845,stubY);ctx.rotate(-Math.PI/2);
    text(ctx,draw,0,0,412,34,'bold',color);ctx.restore();
    return c;
  }
  const western=s=>/^[\x20-\x7e]+$/.test(s);
  function fontSize(s){return Math.min(96,codeWidth/(.6*s.length))}
  function renderCode(ctx,code){
    ctx.save();ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.direction='ltr';
    if(western(code))ctx.font='bold '+fontSize(code)+'px "Courier New",monospace';
    else{
      ctx.font='bold 88px '+kind;
      ctx.font='bold '+Math.min(88,codeWidth*88/Math.max(1,ctx.measureText(code).width))+'px '+kind;
    }
    ctx.fillText(code,0,0,codeWidth);ctx.restore();
  }
  function preview(dest,art,code){
    dest.width=W;dest.height=H;
    const ctx=dest.getContext('2d');
    ctx.drawImage(art,0,0);
    ctx.save();ctx.translate(x,y);renderCode(ctx,code);ctx.restore();
    ctx.save();ctx.translate(stubX,stubY);ctx.rotate(-Math.PI/2);ctx.scale(ratio,ratio);
    renderCode(ctx,code);ctx.restore();
  }

  // ISO 32000 RunLengthDecode. A run of identical bytes is stored as two bytes.
  function rle(data){
    const out=[];
    let i=0;
    while(i<data.length){
      let j=i+1;
      while(j-i<128&&j<data.length&&data[j]===data[i])j++;
      if(j-i>=3){out.push(257-(j-i),data[i]);i=j;continue}
      const start=i++;
      while(i<data.length&&i-start<128){
        if(data[i]===data[i+1]&&data[i+1]===data[i+2])break;
        i++;
      }
      out.push(i-start-1);
      for(let k=start;k<i;k++)out.push(data[k]);
    }
    out.push(128);return Uint8Array.from(out);
  }
  const maskW=1312,maskH=260;
  function maskMaker(){
    const c=canvas(maskW,maskH),ctx=c.getContext('2d',{willReadFrequently:true});
    return code=>{
      ctx.clearRect(0,0,maskW,maskH);ctx.save();
      ctx.translate(maskW/2,maskH/2);ctx.scale(2,2);renderCode(ctx,code);ctx.restore();
      const pixels=ctx.getImageData(0,0,maskW,maskH).data;
      const bits=new Uint8Array(maskW*maskH/8);
      for(let i=0;i<bits.length;i++){
        let byte=0;
        for(let j=0;j<8;j++)if(pixels[32*i+4*j+3]>=112)byte|=128>>j;
        bits[i]=byte;
      }
      return rle(bits);
    };
  }
  function jpeg(art){
    const binary=atob(art.toDataURL('image/jpeg',.963).split(',')[1]);
    return Uint8Array.from(binary,c=>c.charCodeAt(0));
  }
  const ascii=s=>new TextEncoder().encode(s);
  const dec=n=>String(+n.toFixed(5));
  function numberMark(code,image){
    if(image){
      const w=maskW/2,h=maskH/2;
      return ['q',w,0,0,h,-w/2,-h/2,'cm',image,'Do Q'].join(' ');
    }
    const size=fontSize(code);
    const value=code.replace(/[()\\]/g,ch=>'\\'+ch);
    return ['BT /M',dec(size),'Tf',dec(-.3*size*code.length),dec(-.29*size),'Td ('+value+') Tj ET'].join(' ');
  }
  async function pdf({names,paper,art,progress,encodeMask,background}){
    if(!Array.isArray(names)||!names.length||names.length>1000)throw Error('Ticket count');
    const {pw,ph,w,h,scale,slots}=box(paper);
    const parts=[],offset=[0],ids=[];let pos=0;
    const write=part=>{const b=typeof part==='string'?ascii(part):part;parts.push(b);pos+=b.length};
    function obj(id,body,data){
      offset[id]=pos;write(id+' 0 obj\n<< '+body);
      if(data){write(' /Length '+data.length+' >>\nstream\n');write(data);write('\nendstream')}
      else write(' >>');
      write('\nendobj\n');return id;
    }
    const count=Math.ceil(names.length/10);
    write('%PDF-1.4\n%');write(Uint8Array.of(240,241,242,243,10));
    obj(1,'/Type /Catalog /Pages 2 0 R');
    obj(3,'/Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding');
    obj(4,'/Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',background||jpeg(art));
    let id=5,stencil=encodeMask;
    for(let pg=0;pg<count;pg++){
      let contents='',refs='/Template 4 0 R';
      const group=names.slice(pg*10,pg*10+10);
      group.forEach((code,n)=>{
        const [left,bottom]=slots[n];let image='';
        if(!western(code)){
          if(!stencil)stencil=maskMaker();
          image='/Serial'+n;
          refs+=' '+image+' '+obj(id++,'/Type /XObject /Subtype /Image /Width '+maskW+' /Height '+maskH+' /ImageMask true /BitsPerComponent 1 /Decode [1 0] /Filter /RunLengthDecode',stencil(code))+' 0 R';
        }
        const mark=numberMark(code,image);
        contents+=['q',dec(w),0,0,dec(h),dec(left),dec(bottom),'cm /Template Do Q\n',
          'q',dec(scale),0,0,dec(scale),dec(left),dec(bottom),'cm 0.078 0.145 0.231 rg',
          'q 1 0 0 1',x,H-y,'cm',mark,'Q',
          'q 0',ratio,-ratio,0,stubX,H-stubY,'cm',mark,'Q Q\n'].join(' ');
      });
      const stream=obj(id++,'',ascii(contents));
      ids.push(obj(id++,'/Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /Font << /M 3 0 R >> /XObject << '+refs+' >> >> /Contents '+stream+' 0 R'));
      if(progress)await progress(pg+1,count);
    }
    obj(2,'/Type /Pages /Count '+count+' /Kids ['+ids.map(k=>k+' 0 R').join(' ')+']');
    const start=pos;
    write('xref\n0 '+id+'\n0000000000 65535 f \n');
    for(let n=1;n<id;n++)write(String(offset[n]).padStart(10,'0')+' 00000 n \n');
    write('trailer\n<< /Size '+id+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  return {master,preview,pdf,rle,box,western};
});
