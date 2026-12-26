/* Display, PNG and PDF have the same geometry. The PDF adds its own sharp
   vector layer for the QR codes and makes the entire tile clickable. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./kit-paper'));
  else window.PickKitArt=factory(window.PickKitPaper);
})(function(P){
  'use strict';
  function units(s,lang,granularity){
    return typeof Intl.Segmenter==='function'
      ?Array.from(new Intl.Segmenter(lang,{granularity}).segment(s),item=>item.segment)
      :granularity==='word'?s.split(/(\s+)/u):Array.from(s);
  }
  function wrap(s,lang,measure,max,width){
    for(const type of ['word','grapheme']){
      const lines=[];
      let line='',bad=false;
      for(const segment of units(s,lang,type)){
        if(measure(line+segment)>width){
          if(line.trim())lines.push(line.trim());
          line=segment.trimStart();
          if(lines.length>=max||measure(line)>width){bad=true;break}
        }else line+=segment;
      }
      if(!bad&&line.trim()){
        lines.push(line.trim());return lines;
      }
    }
    return null;
  }
  function render(canvas,page,config,vector=false){
    const {width:W,height:H,rtl,slots}=page;
    const {title,cards,scan,privacy,lang,tone}=config;
    if(canvas.width!==W)canvas.width=W;
    if(canvas.height!==H)canvas.height=H;
    const ctx=canvas.getContext('2d',{alpha:false});
    const ink='#0c1b2b',accent=tone||'#235d69',muted='#43556d',edge=84;
    const type='-apple-system, BlinkMacSystemFont, "Segoe UI", "Malgun Gothic", Arial, sans-serif';
    const draw=(x,y,w,h,color)=>{
      ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
    };
    function panel(x,y,w,h,r,color,stroke=false){
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);
      else ctx.rect(x,y,w,h);
      if(!stroke){ctx.fillStyle=color;ctx.fill()}
      else{ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke()}
    }
    function text(s,x,y,width,size,weight=600,color=ink,lines=1,dir=rtl?'rtl':'ltr',align='center'){
      const line=String(s).trim();
      let pieces;
      ctx.textAlign=align;ctx.direction=dir;ctx.textBaseline='middle';
      ctx.fillStyle=color;
      for(let pt=size;pt>=18;pt-=2){
        ctx.font=weight+' '+pt+'px '+type;
        if(ctx.measureText(line).width<=width){pieces=[line];size=pt;break}
        if(lines>1&&pt<=size*.9){
          pieces=wrap(line,lang,t=>ctx.measureText(t).width,lines,width);
          if(pieces){size=pt;break}
        }
      }
      if(!pieces){size=18;ctx.font=weight+' 18px '+type;pieces=[line]}
      pieces.forEach((word,i)=>ctx.fillText(word,x,y+(i-(pieces.length-1)/2)*size*1.28,width));
    }
    draw(0,0,W,H,'white');
    panel(edge,50,70,70,16,ink);
    text('R.',edge+35,87,58,39,750,'white',1,'ltr');
    text('Randomly Pick',176,87,580,40,710,ink,1,'ltr','left');
    text('randomly-pick.com',W-edge,87,635,34,530,accent,1,'ltr','right');
    text(title,W/2,199,W-2*edge,72,750,ink,2);
    text(scan,W/2,300,W-2*edge,33,500,muted);
    slots.forEach((box,i)=>{
      const {x,y,w,h,wide,size}=box,card=cards[i],code=P.tile(box,card.code);
      panel(x,y,w,h,28,'#c8d3dc',true);
      const posX=rtl?x+w-68:x+68;
      const badgeX=wide?x+w/2+(rtl?-1:1)*(size+28)/2:posX;
      const badgeY=wide?y+h/2-127:y+56;
      panel(badgeX-37,badgeY-26,74,52,15,accent);
      text(String(card.slot+1).padStart(2,'0'),badgeX,badgeY+1,64,28,700,'#fff',1,'ltr');
      if(!vector)for(const [c,r,len] of code.bars)draw(code.x+c*code.step,code.y+r*code.step,len*code.step,code.step,ink);
      const large=cards.length===1;
      const tx=wide?badgeX:x+w/2;
      const tw=wide?w-size-128:w-64;
      const ty=wide?y+h/2-4:y+h-(large?180:103);
      text(card.label,tx,ty,tw,large?65:wide?51:43,710,ink,wide?3:2);
      const address=P.address(card.path);
      if(!address)throw Error('Invalid tool');
      text(address.slice(8),tx,wide?y+h/2+130:y+h-(large?81:40),tw,large?38:27,500,muted,1,'ltr');
    });
    text(privacy,W/2,H-65,W-2*edge,27,500,muted);
  }
  return {render,wrap};
});
