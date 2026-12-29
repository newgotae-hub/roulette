/* This iframe only sees presets and validated number ranges. No editor, storage, tags, network
   requests, message channel or configurable redirect. */
(()=>{
  'use strict';
  const data=JSON.parse(document.getElementById('public-wheels').textContent);
  const target=/^#([a-z-]+)(?:\/set-([1-6]))?$/.exec(location.hash);
  const range=window.PickTickets?.readRange(location.hash);
  const key=range?'number-wheel':target&&Object.hasOwn(data.items,target[1])?target[1]:'names';
  const wheel=data.items[key],demo=key==='names';
  const button=document.querySelector('button'),canvas=button.querySelector('canvas');
  const label=button.querySelector('span'),out=document.querySelector('output'),ctx=canvas.getContext('2d');
  const index=Number(target?.[2]||0),variant=wheel.variants?.[index-1];
  const original=range?.names||variant?.list||wheel.list;
  const suffix=range?original[0]+'–'+original.at(-1):variant?.title;
  document.querySelector('h1').textContent=wheel.name+(suffix?' · \u2066'+suffix+'\u2069':'');
  const destination=range?range.hash:(demo?'':key+'/')+(variant?'#set-'+index:'');
  document.querySelector('a').href='https://randomly-pick.com'+data.base+destination;
  const entries=original.slice();
  let running=false,rotation=0,remove=-1;
  const ready=demo?data.trial:data.spin;
  label.textContent=ready;
  function labelInk(hex){
    const [r,g,b]=hex.slice(1).match(/../g).map(pair=>{
      const v=parseInt(pair,16)/255;
      return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
    });
    const light=.2126*r+.7152*g+.0722*b;
    return light<.179?'#fff':light<.24?'#000':'#131c2d';
  }
  function paint(){
    ctx.clearRect(0,0,800,800);ctx.save();ctx.translate(400,400);
    const unit=2*Math.PI/entries.length;
    for(const [i,name] of entries.entries()){
      ctx.save();ctx.rotate(i*unit-Math.PI/2);
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,399,-unit/2,unit/2);ctx.closePath();
      const fill=wheel.colors?.[name]||(!i?'#c1d6ed':i%2?'#edf2f8':'#dbe3ed');
      ctx.fillStyle=fill;
      ctx.fill();
      if(entries.length<=360){ctx.strokeStyle='#fff';ctx.lineWidth=entries.length>40?1:3;ctx.stroke()}
      if(key==='challenge-wheel'&&window.RPWheelPrompt){
        window.RPWheelPrompt(ctx,name,unit,i*unit+rotation*Math.PI/180,labelInk(fill),true);
      }else if(entries.length<=36){
        // Only the text moves inward. Keep the colored edge at 399 and leave
        // room for the fixed pointer, including narrow classroom embeds.
        ctx.translate(entries.length<=10?286:309,0);
        ctx.rotate(Math.cos(i*unit)<-1e-6?-Math.PI/2:Math.PI/2);
        ctx.font='600 '+(entries.length>24?23:31)+'px system-ui';
        ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=labelInk(fill);
        const width=Math.min(240,1660/entries.length);
        let letters=Array.from(name);
        if(ctx.measureText(name).width>width){
          while(letters.length>1&&ctx.measureText(letters.join('')+'…').width>width)letters.pop();
          letters.push('…');
        }
        ctx.fillText(letters.join(''),0,0,width);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  paint();
  button.onclick=()=>{
    if(running){finish();return}
    if(remove>=0){
      entries.splice(remove,1);
      if(!entries.length)entries.push(...original);
      remove=-1;paint();
    }
    running=true;label.textContent=data.again;out.textContent='';
    const initial=rotation,travel=1188+360*RLTRandom.float(),start=performance.now();
    let frame;
    finish=()=>{cancelAnimationFrame(frame);tick(start+3000)};
    function tick(now){
      if(!running)return;
      const t=Math.min(1,Math.max(0,(now-start)/3000));
      rotation=(initial+travel*(1-(1-t)**3))%360;
      canvas.style.transform='rotate('+rotation+'deg)';
      if(t<1){frame=requestAnimationFrame(tick);return}
      const i=Math.floor((360-rotation)*entries.length/360+.5)%entries.length;
      const result=entries[i];
      out.textContent=result+(wheel.colors?'  '+wheel.colors[result]:'');
      if(wheel.exclude)remove=i;
      if(key==='challenge-wheel')paint();
      running=false;label.textContent=ready;
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
    else frame=requestAnimationFrame(tick);
  };
  let finish;
})();
