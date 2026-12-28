/* Ring Escape. A finish is a complete disk crossing the outer rim. */
(() => {
  'use strict';
  window.PartyGames=window.PartyGames||{};
  const flags=(window.PartyFlags||[]).map(([code,src])=>{
    const image=new Image(); image.src=src; return {code,image};
  });
  const tau=2*Math.PI, cx=400,cy=320;
  window.PartyGames.orbit=({entries,seed,lang,ring='escape'})=>{
    const n=entries.length, triple=ring==='triple', reverse=ring==='survival';
    const bodies=[], w=PartyPhysics.world(seed,bodies),{random,dt,contact}=w;
    const outer=273, width=5, spread=triple?132:221;
    const r=Math.min(triple?23:30,spread*.79/Math.sqrt(n));
    const phase=tau*random(),sign=random()<.5?-1:1;
    const rims=(triple?[147,210,outer]:[outer]).map((R,i)=>({
      R,a:phase+i*2.1,base:phase+i*2.1,gap:.46,omega:sign*(i%2?-1:1)*(1.14+i*.12),
      tint:['#44f3dc','#ff88ce','#ffc94e'][i],tips:[]
    }));
    entries.forEach((entry,i)=>{
      const theta=phase+i*2.39996323,dist=(spread-r*.57)*Math.sqrt((i+.6)/n);
      const angle=tau*random(),speed=300+random()*106;
      bodies.push({entry,x:cx+Math.cos(theta)*dist,y:cy+Math.sin(theta)*dist,r,
        vx:speed*Math.cos(angle),vy:speed*Math.sin(angle),speed,hit:-1,arrival:Infinity,trail:[]});
    });
    function gates(t){
      for(const [i,g] of rims.entries()){
        const prev=g.a;
        g.a=g.base+g.omega*t+.48*Math.sin(2.15*t);
        const lastGap=g.gap;
        g.gap=g.R===outer?(r+width+23)/outer+.024*Math.sin(3*t)+Math.min(.135,Math.max(0,t-7)*.03)
          :Math.min(Math.PI,.44+.075*Math.sin(3*t+i)+Math.max(0,t-5-i)*.22+Math.max(0,t-10)*.27);
        g.tips=[-1,1].map(d=>{
          const a=g.a+d*g.gap,x=g.R*Math.cos(a),y=g.R*Math.sin(a),v=((g.a-prev)+d*(g.gap-lastGap))/dt;
          return [cx+x,cy+y,-v*y,v*x];
        });
      }
    }
    gates(0);
    const options={
      limit:n,before(t){gates(t-.45)},
      forces(b,t){
        const v=Math.hypot(b.vx,b.vy);
        if(v<.1){ b.vx=b.speed;return }
        const target=b.speed+Math.min(85,t*5),k=(target/v-1)*.054;
        b.vx+=k*b.vx;b.vy+=k*b.vy;
        // A rotating outflow builds late. The outer rim stays solid.
        if(t>8){
          const g=rims.at(-1),a=g.a+.23*g.omega;
          const pull=Math.min(1,(t-8)/6)*dt;
          b.vx+=((cx+400*Math.cos(a)-b.x)*9-2*b.vx)*pull;
          b.vy+=((cy+400*Math.sin(a)-b.y)*9-2*b.vy)*pull;
        }
      },
      collide(b){
        for(const g of rims){
          if(g.gap>=Math.PI)continue;
          const dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);
          if(Math.abs(d-g.R)>r+width+6)continue;
          const nx=dx/d,ny=dy/d;
          if(nx*Math.cos(g.a)+ny*Math.sin(g.a)<=Math.cos(g.gap)){
            const side=Math.hypot(b.ox-cx,b.oy-cy)<g.R?-1:1;
            if((d-g.R)*side<r+width){
              b.x=cx+nx*(g.R+side*(r+width));b.y=cy+ny*(g.R+side*(r+width));
              const u=b.vx*nx+b.vy*ny;
              if(u*side<0){b.vx-=2*u*nx;b.vy-=2*u*ny;b.hit=w.time}
            }
          }
          for(const [x,y,vx,vy] of g.tips)contact(b,x,y,width,.89,vx,vy);
        }
      },
      sensor(b){
        const target=outer+r+width,now=Math.hypot(b.x-cx,b.y-cy);
        if(now<target)return -1;
        const old=Math.hypot(b.ox-cx,b.oy-cy);
        return old>=target?0:(target-old)/(now-old);
      },admit:()=>0
    };
    w.step=()=>w.advance(options);
    Object.defineProperty(w,'progress',{get:()=>w.arrivals.length/n});
    const tr=window.partyT||(word=>word);
    const label=lang==='ko'?'남은 인원':tr('Remaining');
    const rank=lang==='ko'?'1등':tr('1st');
    w.draw=c=>{
      const t=w.time;
      function arc(x,y,R,a,z,color,line){
        c.beginPath();c.arc(x,y,R,a,z);c.strokeStyle=color;c.lineWidth=line;c.stroke();
      }
      function dot(x,y,R,color){
        c.beginPath();c.arc(x,y,R,0,tau);c.fillStyle=color;c.fill();
      }
      function text(str,x,y,size,color,maxWidth){
        c.font='bold '+size+'px "Pretendard Variable",system-ui,sans-serif';
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y,maxWidth);
      }
      function ball(entry,x,y,R){
        const image=flags[entry.id]?.image;
        dot(x,y+3,R+3,'#0c123f');dot(x,y,R+2.7,'white');
        c.save();dot(x,y,R,entry.color);c.clip();
        if(image?.naturalWidth)c.drawImage(image,x-R,y-R,2*R,2*R);
        else text(entry.id+1,x,y,R,'white',R*1.5);
        c.restore();
      }
      const bg=c.createRadialGradient(cx,cy,55,cx,cy,475);
      bg.addColorStop(0,'#292456');bg.addColorStop(.63,'#131c46');bg.addColorStop(1,'#101232');
      c.fillStyle=bg;c.fillRect(0,0,800,640);
      c.lineCap='round';
      for(let i=0;i<110;i++)dot((i*337)%800,(i*i*193+i*79)%640,i%3===0?1.9:1,'#889eff58');
      for(let i=0;i<120;i++){
        const a=i*tau/120,l=i%5===0?10:4;
        c.strokeStyle=i%5?'#787cc27a':'#9da1e4';c.lineWidth=2;c.beginPath();
        c.moveTo(cx+295*Math.cos(a),cy+295*Math.sin(a));c.lineTo(cx+(295+l)*Math.cos(a),cy+(295+l)*Math.sin(a));c.stroke();
      }
      for(const g of rims){
        if(g.gap>=Math.PI)continue;
        const a=g.a+g.gap,z=g.a+tau-g.gap;
        for(const [thick,col] of [[31,g.tint+'14'],[19,g.tint+'2b'],[11,g.tint],[3,'#ffffffba']])arc(cx,cy,g.R,a,z,col,thick);
        for(const [x,y] of g.tips){dot(x,y,10,g.tint);dot(x,y,5,'white')}
        c.save();c.translate(cx,cy);c.rotate(g.a);c.strokeStyle=g.tint;c.lineWidth=5;
        for(let i=0;i<2;i++){
          const x=g.R-6+i*13;c.beginPath();c.moveTo(x-7,-12);c.lineTo(x+3,0);c.lineTo(x-7,12);c.stroke();
        }
        c.restore();
      }
      text(label,65,41,20,'#bcc9ff',112);text(n-w.arrivals.length,65,85,46,'#fff',106);
      text(Math.min(t,w.closedAt).toFixed(1)+'s',730,49,26,'#c6d3ff',116);
      for(const b of bodies){
        if(isFinite(b.arrival)){
          const f=(t-b.arrival)/.48;
          if(f<1){c.save();c.globalAlpha=1-f;arc(b.x,b.y,r+f*45,0,tau,'#ffdb73',6);ball(b.entry,b.x+f*b.vx*.35,b.y+f*b.vy*.35,r);c.restore()}
          continue;
        }
        for(let i=b.trail.length-1;i>=0;i--)dot(...b.trail[i],r*(1-.13*i),b.entry.color+'42');
        if(t-b.hit<.13)arc(b.x,b.y,r+7,0,tau,'#fff7bb',3);
        ball(b.entry,b.x,b.y,r);
        if(n<=22){
          const size=n>12?16:20, y=b.y>580?b.y-r-17:b.y+r+17;
          c.font='bold '+size+'px "Pretendard Variable",system-ui,sans-serif';
          const length=Math.min(130,c.measureText(b.entry.name).width+20);
          c.fillStyle='#0a0f2ad9';c.beginPath();c.roundRect(b.x-length/2,y-size*.72,length,size*1.44,10);c.fill();
          text(b.entry.name,b.x,y,size,'#fff',length-14);
        }
      }
      if(t>=w.closedAt){
        const winner=w.arrivals[reverse?n-1:0].entry;
        c.fillStyle='#101637e8';c.beginPath();c.roundRect(207,192,386,256,42);c.fill();
        ball(winner,cx,268,49);text(rank,cx,356,29,'#ffda7a',300);text(winner.name,cx,403,44,'white',346);
      }
    };
    return w;
  };
})();
