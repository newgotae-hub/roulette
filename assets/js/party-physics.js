/* Fixed-step frictionless disks. Lengths are canvas pixels, time is in seconds. */
(() => {
  const dt=1/120, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  function world(seed,bodies){
    let state=seed>>>0;
    function random(){
      state=(state+0x6D2B79F5)>>>0;
      let x=Math.imul(state^(state>>>15),1|state);
      x^=x+Math.imul(x^(x>>>7),61|x);
      return ((x^(x>>>14))>>>0)/4294967296;
    }
    const arrivals=[];
    let ticks=0,closedAt=Infinity,hits=0;
    for(const b of bodies)Object.assign(b,{vx:0,vy:0,hit:-1,arrival:Infinity,trail:[]});
    function contact(b,x,y,r,e=0.67,vx=0,vy=0){
      const dx=b.x-x,dy=b.y-y,d2=dx*dx+dy*dy,limit=b.r+r;
      if(d2>=limit*limit)return 0;
      const d=Math.sqrt(d2)||.001,nx=d2?dx/d:0,ny=d2?dy/d:-1;
      b.x+=(limit-d)*nx;b.y+=(limit-d)*ny;
      const inward=(vx-b.vx)*nx+(vy-b.vy)*ny;
      if(inward<=0)return 0;
      b.vx+=nx*inward*(1+e);b.vy+=ny*inward*(1+e);
      if(inward>37){b.hit=ticks*dt;hits++}
      return inward;
    }
    function rail(b,x,y,X,Y,r,e=.52,omega=0){
      const dx=X-x,dy=Y-y,along=clamp(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy),0,1);
      return contact(b,x+dx*along,y+dy*along,r,e,-omega*along*dy,omega*along*dx);
    }
    function pair(a,b){
      const dx=b.x-a.x,dy=b.y-a.y,l=a.r+b.r;
      if(Math.abs(dx)>=l||Math.abs(dy)>=l)return;
      const d2=dx*dx+dy*dy;if(d2>=l*l)return;
      const d=Math.sqrt(d2)||.001,x=d2?dx/d:1,y=dy/d;
      const corr=(l-d)/2;
      b.x+=corr*x;b.y+=corr*y;a.x-=corr*x;a.y-=corr*y;
      const imp=((a.vx-b.vx)*x+(a.vy-b.vy)*y)*.83;
      if(imp<=0)return;
      a.vx-=imp*x;a.vy-=imp*y;b.vx+=imp*x;b.vy+=imp*y;
      if(imp>40){hits++;b.hit=a.hit=ticks*dt}
    }
    function advance(options){
      if(api.done)return;
      const t=++ticks*dt;
      if(t>=closedAt||t<=.45)return;
      const active=bodies.filter(b=>!isFinite(b.arrival));
      if(options.before)options.before(t);
      for(const b of active){
        b.ox=b.x;b.oy=b.y;
        if(ticks%4===0){b.trail.unshift([b.x,b.y]);b.trail.length=Math.min(b.trail.length,6)}
        options.forces(b,t);
        const factor=Math.min(1,570/(Math.sqrt(b.vx*b.vx+b.vy*b.vy)||1));
        b.vx*=factor;b.vy*=factor;
        b.x+=b.vx*dt;b.y+=b.vy*dt;
      }
      for(let k=0;k<2;k++){
        for(let i=0;i<active.length;i++){
          const a=active[i];
          for(let j=i+1;j<active.length;j++)pair(a,active[j]);
        }
        for(const b of active)options.collide(b,t);
      }
      const crosses=[];
      for(const b of active){
        const f=options.sensor(b);
        if(f>=0&&f<=1)crosses.push({b,f});
      }
      // Sort only actual intersections within this tick, by fractional crossing time.
      crosses.sort((a,b)=>a.f-b.f);
      for(const {b,f} of crosses){
        const time=t-dt+f*dt;
        const lane=options.admit(b,b.ox+(b.x-b.ox)*f,time);
        if(lane<0)continue;
        b.arrival=time;b.lane=lane;
        arrivals.push({entry:b.entry,time,lane});
        if(arrivals.length===options.limit){closedAt=time;break}
      }
    }
    const api={bodies,arrivals,advance,contact,rail,random,dt,
      get closedAt(){return closedAt},get time(){return ticks*dt},
      get hits(){return hits},get done(){return ticks*dt>=closedAt+1.64}};
    return api;
  }
  function drop({entries,seed,count,capacities,market,bodies,pegs,rotors=[]}){
    const w=world(seed,bodies),{dt,random,rail,contact}=w,limit=market?entries.length:count;
    const remaining=capacities.slice(),members=remaining.map(()=>[]);
    const gate=market?448:486,stallWidth=764/count;
    const phase=random()*6.28,wind=random()<.5?-1:1;
    for(const b of bodies){b.vx=(random()-.5)*167;b.vy=random()*33}
    const blades=[], retract=market?10:13;
    // The gate wheel remains solid even after the upper pins retract.
    const paddle=w.paddle=market?null:{x:400,y:351,angle:phase,omega:0,arms:[]};
    const walls=[[34,164,86,224],[38,364,366,454],[366,454,366,506]];
    const throat=32;
    const chutes=w.chutes=[];
    if(market)for(let i=0;i<count;i++){
      const cx=18+(i+.5)*stallWidth;
      const rails=[];
      for(const side of [-1,1]){
        const x=cx+side*throat;
        rails.push([cx+side*stallWidth/2,339,x,400],[x,400,x,gate]);
      }
      chutes.push({cx,rails});
    }
    const options={limit,
      before(t){
        if(paddle){
          const {x,y}=paddle;
          paddle.omega=wind*(t<13?3.7+4.9*Math.cos(2.9*t+phase):2.35);
          paddle.angle+=dt*paddle.omega;
          paddle.arms.length=0;
          for(let i=0;i<4;i++){
            const a=paddle.angle+i*Math.PI/2;
            paddle.arms.push([x+39*Math.cos(a),y+39*Math.sin(a)]);
          }
        }
        blades.length=0;
        for(const p of rotors){
          const sign=p.x<400?1:-1;
          p.angle=sign*(t*2.35+.47+1.6*Math.sin(t*3+phase));
          const omega=sign*(2.35+4.8*Math.cos(t*3+phase));
          for(let i=0;i<3;i++){
            const a=p.angle+i*2*Math.PI/3;
            blades.push([p.x,p.y,p.x+43*Math.cos(a),p.y+43*Math.sin(a),omega]);
          }
        }
      },
      forces(b,t){
        // Shaking the board and retracting the pins eventually breaks a stationary arch.
        const gust=wind*Math.sin(phase+t*3.7)*(t>6?320:105);
        let ax=gust,ay=market?345:235;
        if(t>retract-1)ay=520;
        if(market){
          if(remaining.some(v=>v===0)){
            const dx=redirect(b);
            if(dx!==0){
              // A full shop pushes the queue back up its own chute before
              // the crosswind carries it toward the nearest open stall.
              if(b.y>306){b.vy=Math.min(b.vy,-380);ax=-b.vx*6}
              else ax=Math.sign(dx)*920-b.vx*1.5;
            }else if(t>10)ax=gust*.16-b.vx*2+(chutes[clamp(Math.floor((b.x-18)/stallWidth),0,count-1)].cx-b.x)*6;
          }
        }else{
          if(b.y>310)ax+=(400-b.x)*1.65;
          if(t>12&&b.y>370)ax=(400-b.x)*8+gust*.18-b.vx*2;
        }
        b.vy=b.vy*.999+ay*dt;b.vx=b.vx*.998+ax*dt;
      },
      collide(b,t){
        const edge=market?18:38;
        if(b.x<edge+b.r){b.x=edge+b.r;b.vx=Math.abs(b.vx)*.72}
        if(b.x>800-edge-b.r){b.x=800-edge-b.r;b.vx=-Math.abs(b.vx)*.72}
        if(b.y<42+b.r){b.y=42+b.r;b.vy=Math.abs(b.vy)*.44}
        if(t<retract){
          for(const p of pegs){
            if(Math.abs(p.y-b.y)>b.r+p.r)continue;
            const k=contact(b,p.x,p.y,p.r*clamp(retract-t,0,1),p.star?.89:.65);
            if(k>30){
              p.hit=t;
              if(p.star&&t-(b.blast??-1)>.6){
                b.blast=t;b.vy-=147;b.vx+=(b.x<p.x?-1:1)*120;
              }
            }
          }
          if(Math.abs(b.y-300)<82)for(const [x,y,X,Y,v] of blades)rail(b,x,y,X,Y,10,.68,v);
        }
        if(market&&b.y>305){
          const lane=clamp(Math.floor((b.x-18)/stallWidth),0,count-1);
          for(const [x,y,X,Y] of chutes[lane].rails)rail(b,x,y,X,Y,8,.34);
        }
        if(!market&&b.y>115){
          if(Math.abs(b.y-paddle.y)<68&&Math.abs(b.x-paddle.x)<68){
            const {x,y,arms,omega}=paddle;
            contact(b,x,y,13,.65);
            for(const [X,Y] of arms)rail(b,x,y,X,Y,7,.64,omega);
          }
          for(const [x,y,X,Y] of walls){
            if(t>8&&y===164)continue;
            if(b.y<Math.min(y,Y)-40||b.y>Math.max(y,Y)+40)continue;
            if(b.x<400)rail(b,x,y,X,Y,10,.4);else rail(b,800-x,y,800-X,Y,10,.4);
          }
        }
      },
      sensor:b=>b.y>=gate&&b.oy<gate?(gate-b.oy)/(b.y-b.oy):-1,
      admit(b,x,time){
        if(!market&&Math.abs(x-400)>25-b.r){b.y=gate-b.r-18;b.vy=-200;b.vx=(400-x)*2;return -1}
        let lane=market?clamp(Math.floor((x-18)/stallWidth),0,count-1):remaining.findIndex(v=>v>0);
        if(market&&(!remaining[lane]||Math.abs(x-chutes[lane].cx)>25-b.r)){
          // A full stall is a springboard. Only an actual new crossing can register.
          b.y=gate-b.r-1;b.vy=-415;b.vx=0;
          b.blast=time;b.hit=time;return -1;
        }
        remaining[lane]--;members[lane].push(b);return lane;
      }
    };
    function redirect(b){
      const current=clamp(Math.floor((b.x-18)/stallWidth),0,count-1);
      if(remaining[current])return 0;
      let target=Infinity;
      for(let i=0;i<count;i++)if(remaining[i]){
        const dx=18+(i+.5)*stallWidth-b.x;
        if(Math.abs(dx)<Math.abs(target))target=dx;
      }
      return target;
    }
    w.step=()=>w.advance(options);w.members=members;
    Object.defineProperty(w,'progress',{get:()=>w.arrivals.length/limit});
    return w;
  }
  window.PartyPhysics={world,drop,clamp};
})();
