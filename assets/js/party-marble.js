/* Alpine marble race. The simulation runs in course coordinates; the camera
   and painter do not consume its RNG. Positive y is downhill. */
(() => {
  'use strict';
  const W=800,H=640,L=62,R=738,START=185,MID=1610,ENTRY=3280,DOOR=3680,END=4440;
  const {world,clamp}=window.PartyPhysics;
  const tau=2*Math.PI,lerp=(a,b,u)=>a+(b-a)*u;
  const ease=n=>{const t=clamp(n,0,1);return t*t*(3-2*t)};
  function race({entries,seed,course}){
    const n=entries.length,r=n<=8?19:n<=16?17:n<=30?15:n<=44?13:11.5;
    const columns=Math.ceil(n/Math.ceil(n/Math.floor(604/(2*r+8))));
    const bodies=entries.map((entry,i)=>{
      const width=Math.min(columns,n-Math.floor(i/columns)*columns);
      const space=Math.min(122,604/width);
      return {entry,r,x:400+(i%columns-(width-1)/2)*space,y:START-Math.floor(i/columns)*(2*r+7),
        snow:0,half:Infinity,spin:0,flash:-1};
    });
    const w=world(seed,bodies),{dt,random,rail,contact}=w;
    const direction=random()<.5?-1:1,weather=random()*tau;
    for(const b of bodies){
      b.vx=(random()-.5)*145;
      b.vy=60*random()+35;
    }
    // Each gate rotates about a fixed axle. Pin groups at different heights
    // leave the outer and inner lines open for overtakes.
    const rotors=[
      [194,430,52,3],[400,427,55,3],[606,430,52,3],
      [255,975,81,2],[545,975,81,2],
      [190,1340,58,3],[400,1276,67,4],[610,1340,58,3],
      [261,1950,69,3],[539,1950,69,3],
      [209,2530,66,3],[591,2530,66,3],[400,2798,88,4]
    ].map(([x,y,length,count],i)=>({x,y,length,count,
      angle:random()*tau,phase:random()*tau,sign:(i%2?1:-1)*direction,
      base:1.6+random()*1.1,omega:0,scale:1,arms:[],hit:-1}));
    const ribs=[
      [50,275,132,326],[750,275,668,326],
      [58,1088,132,1162],[742,1088,668,1162],
      [146,1826,216,1775],[654,1826,584,1775],
      [55,2670,222,2744],[745,2670,578,2744]
    ].map(([x,y,X,Y])=>({x,y,X,Y,scale:1,endX:X,endY:Y}));
    // Continuous paired rails. Each row specifies y, lane centre and half-width
    // measured to the rail axes. Rendering and collision use the same segments.
    const runs=[
      [[540,400,348],[716,345,57],[792,366,57],[856,390,92]],
      [[2035,400,348],[2215,465,53],[2305,430,53],[2350,420,93]],
      [[DOOR,400,104],[3780,370,54],[3860,318,48],[3950,322,91],
       [4060,450,65],[4130,498,45],[4200,470,59],[4300,395,47],[END,400,128]]
    ];
    const paths=runs.map(rows=>({rows,edges:[],start:rows[0][0],end:rows.at(-1)[0]}));
    function banks(t){
      for(const path of paths){
        const late=path.start===DOOR;
        const clear=late?ease((t-lock.openAt-4)/2):ease((t-8-path.start/190)/2);
        let j=0;
        for(const side of [-1,1]){
          let last;
          for(const [y,c,h] of path.rows){
            const x=c+side*(h+(y===DOOR?0:Math.min(50,348-h)*clear));
            if(last){
              const edge=path.edges[j]??={};
              Object.assign(edge,{x:last.x,y:last.y,X:x,Y:y,side});
              j++;
            }
            last={x,y};
          }
        }
      }
    }
    const pins=[];
    for(const [y,count] of [[292,3],[1122,3],[1507,4],
      [1705,4],[2395,2],[2636,3]]){
      for(let i=0;i<count;i++){
        const gap=count===3?132:count===4?137:122;
        pins.push({x:400+(i-(count-1)/2)*gap,y:y+16*(i%2),r:count===3?18:16,hit:-1,scale:1});
      }
    }
    // Rolling snowballs have a continuous position and a moving contact surface.
    // Different cycles meet different groups. A hit is counted once per pass.
    const snow=[
      [1195,42,265],[1579,32,322],[1840,35,267],
      [2470,36,306],[2700,40,279]
    ].map(([y,r,speed],i)=>({y,home:y,r,speed,sign:direction*(i%2?-1:1),
      phase:random(),pass:0,x:0,dy:0,scale:1,hit:-1,seen:new Set()}));
    // The final chute is driven by a shared clock. No per-player catch-up forces.
    // The two jaws always leave room for the largest marble, even at minimum opening.
    const phase=random()*tau;
    // An offset turnstile splits the pack before it reaches the shared opening.
    rotors.push({x:400,y:3085,length:64,count:3,angle:phase,phase:weather,sign:direction,
      base:2.45,omega:0,scale:1,arms:[],hit:-1});
    const bumpers=[-1,1].map(side=>({side,phase:random()*tau,y:2948,r:32,hit:-1}));
    const jaws=[-1,1].map(side=>({side,x:side<0?L:R,y:3010,Y:3250,r:11,hit:-1}));
    const jets=[-1,1].map(side=>({side,y:4350,hit:-1}));
    // A shared holding bowl, triggered by physical crossings only. The start
    // sequence is bounded even if the next marble is far up the course.
    const lock=w.lock={start:Infinity,openAt:Infinity,half:0,entered:0,hit:-1};
    const batch=Math.min(n,Math.max(3,Math.ceil(n/8)));
    const mixer={x:400,y:3556,length:87,count:3,angle:weather,phase,sign:-direction,
      base:4.1,omega:0,scale:1,arms:[],hit:-1};
    rotors.push(mixer);
    function arm(t){
      lock.entered++;
      if(lock.entered===1){
        lock.start=t;
        lock.openAt=t+7.5;
      }
      if(lock.entered===batch){
        lock.openAt=Math.min(lock.openAt,Math.max(lock.start+4.2,t+1.65));
      }
    }
    function bowl(b,t){
      for(const side of [-1,1]){
        const edge=400+side*104;
        rail(b,400+side*338,3420,edge,DOOR,11,.48);
        const tip=400+side*lock.half;
        // A horizontal sliding bar has zero normal speed along its flat face.
        const x=clamp(b.x,Math.min(tip,edge),Math.max(tip,edge));
        const hit=contact(b,x,DOOR,11,.56,x===tip?side*lock.speed:0,0);
        if(hit>0&&b.y<DOOR&&t<lock.openAt){
          // Shared spring plate launches entrants back into the paddle.
          b.vy=-335;
          b.vx+=155*Math.sin(5*t+phase);
          lock.hit=t;
        }
      }
    }
    function chute(t){
      const age=t-lock.openAt;
      const half=(r+15)*ease(age/.24)+(104-r-15)*ease((age-2.2)/1.8);
      lock.speed=(half-lock.half)/dt;
      lock.half=half;
      const k=phase+2.65*t, wave=3.85*t+weather;
      // As the sweeps wind down, the jaws retract to clear even a packed field.
      const release=ease((t-22)/3);
      const center=400+(1-release)*98*Math.sin(k);
      const spread=lerp(59+22*Math.cos(wave),308,release);
      for(const p of jaws){
        const x=center+p.side*spread;
        p.vx=t?(x-p.X)/dt:0;p.X=x;
      }
      for(const p of bumpers){
        const a=p.phase+t*3.35;
        p.x=400+p.side*(165+81*Math.sin(a));p.vx=p.side*271.35*Math.cos(a);
        p.scale=1-ease((t-19)/2);
      }
      for(const p of jets){
        p.x=400+p.side*(63+17*Math.cos(k+.9));
      }
    }
    const shrink=(y,t)=>1-ease((t-5-y/210)/1.1);
    function scenery(t){
      chute(t);banks(t);
      for(const p of pins)p.scale=shrink(p.y,t);
      for(const p of ribs){
        p.scale=shrink(p.y,t);
        p.endX=lerp(p.x,p.X,p.scale);p.endY=lerp(p.y,p.Y,p.scale);
      }
      for(const p of rotors){
        p.scale=p===mixer?1-ease((t-lock.openAt-1.3)/2.1):p.y===2798?1:shrink(p.y,t);
        p.omega=p.sign*(p.base+3.75*Math.cos(p.phase+2.2*t));
        if(p===mixer)p.omega=p.sign*6.4*Math.cos(2.6*t+phase);
        if(t)p.angle+=p.omega*dt;
        p.arms.length=0;
        for(let i=0;i<p.count;i++){
          const a=p.angle+tau*i/p.count;
          p.arms.push([p.x+p.length*Math.cos(a)*p.scale,p.y+p.length*Math.sin(a)*p.scale]);
        }
      }
      for(const p of snow){
        const u=t*p.speed/1100+p.phase,pass=Math.floor(u);
        if(p.pass!==pass){p.pass=pass;p.seen.clear()}
        const x=(u-pass)*1100-150;
        p.x=p.sign>0?x:800-x;p.y=p.home+19*Math.sin(3*t+p.phase*tau);
        p.dy=57*Math.cos(3*t+p.phase*tau);
        p.scale=shrink(p.home,t);
      }
    }
    const options={
      limit:n,before:scenery,
      forces(b,t){
        const wind=direction*(148*Math.sin(t*2.2+weather)+92*Math.cos(.008*b.y+weather+t));
        b.vx=b.vx*.996+wind*dt;
        b.vy=b.vy*.994+645*dt;
        // Packed snow in the bends dissipates energy as marbles rub against it.
        if(b.y>DOOR&&b.y<4300){b.vy*=.983;b.vx*=.991}
        b.spin+=dt*(b.vx+.36*b.vy)/b.r;
      },
      collide(b,t){
        for(const p of ribs){
          if(p.scale<=0||b.y<Math.min(p.y,p.endY)-37||b.y>Math.max(p.y,p.endY)+37)continue;
          rail(b,p.x,p.y,p.endX,p.endY,9*p.scale,.36);
        }
        for(const p of pins){
          if(p.scale>0&&Math.abs(b.y-p.y)<p.r+b.r&&contact(b,p.x,p.y,p.r*p.scale,.52)>32)p.hit=t;
        }
        for(const p of rotors){
          if(!p.scale||Math.abs(b.y-p.y)>p.length+40||Math.abs(b.x-p.x)>p.length+40)continue;
          let impact=contact(b,p.x,p.y,15*p.scale,.58);
          for(const [X,Y] of p.arms)impact=Math.max(impact,rail(b,p.x,p.y,X,Y,8*p.scale,.58,p.omega));
          if(impact>45)p.hit=t;
        }
        for(const p of snow){
          if(p.scale<=0||Math.abs(b.y-p.y)>p.r+b.r)continue;
          const hit=contact(b,p.x,p.y,p.r*p.scale,.76,p.speed*p.sign,p.dy);
          if(hit>0&&!p.seen.has(b)){
            p.seen.add(b);b.snow++;b.flash=t;p.hit=t;
          }
        }
        if(b.y>2880){
          for(const p of bumpers){
            if(!p.scale)continue;
            if(contact(b,p.x,p.y,p.r*p.scale,.91,p.vx,0)>35)p.hit=t;
          }
          for(const p of jaws){
            const dx=p.X-p.x,dy=p.Y-p.y;
            const u=clamp(((b.x-p.x)*dx+(b.y-p.y)*dy)/(dx*dx+dy*dy),0,1);
            if(contact(b,p.x+u*dx,p.y+u*dy,p.r,.29,u*p.vx,0)>35)p.hit=t;
          }
          if(b.y>3370&&b.y<DOOR+40)bowl(b,t);
          // Only a crossing triggers a boost, never both solver passes.
          for(const p of jets)if(!b.boost&&b.oy<p.y&&b.y>=p.y&&Math.abs(b.x-p.x)<=45){
            b.vy=Math.max(540,b.vy);b.boost=true;p.hit=t;
          }
        }
        for(const path of paths){
          if(b.y<path.start-32||b.y>path.end+32)continue;
          for(const e of path.edges){
            if(b.y<e.y-32||b.y>e.Y+32)continue;
            rail(b,e.x,e.y,e.X,e.Y,10,.20);
            if(e.Y===path.end&&path.end!==END)rail(b,e.X,e.Y,e.side<0?L:R,e.Y,10,.23);
          }
        }
        const left=L+b.r,right=R-b.r;
        if(b.x<left){b.x=left;b.vx=Math.abs(b.vx)*.74}
        if(b.x>right){b.x=right;b.vx=-Math.abs(b.vx)*.74}
        if(b.y<35+b.r){b.y=35+b.r;b.vy=Math.abs(b.vy)*.34}
      },
      sensor(b){
        if(!b.inBowl&&b.oy<ENTRY&&b.y>=ENTRY){b.inBowl=true;arm(w.time)}
        if(!Number.isFinite(b.half)&&b.oy<MID&&b.y>=MID)b.half=w.time-dt+dt*(MID-b.oy)/(b.y-b.oy);
        return b.oy<END&&b.y>=END?(END-b.oy)/(b.y-b.oy):-1;
      },
      admit:()=>0
    };
    scenery(0);
    w.camera=0;
    w.step=()=>{
      w.advance(options);
      // The camera is a spectator. It cannot affect a contact or a time.
      let target=-1,chosen=-1;
      for(const b of bodies){
        if(!Number.isFinite(b.arrival)||w.time-b.arrival<.7)target=Math.max(target,b.y);
        if(b.entry.id===w.follow&&w.time-b.arrival<1)chosen=b.y;
      }
      const groupView=lock.entered&&w.time<lock.openAt;
      const focus=chosen>=0?chosen:groupView?3550:target>=0?target:END;
      const shift=clamp(focus-380,0,END-417)-w.camera;
      w.camera+=clamp(.092*shift,-8.1,8.1);
    };
    w.end=END;w.mid=MID;
    Object.defineProperty(w,'progress',{get:()=>.84*clamp((Math.max(...bodies.map(b=>b.y))-START)/(END-START),0,1)+.16*w.arrivals.length/n});
    const state={w,rotors,ribs,pins,snow,bodies,course,bumpers,jaws,jets,paths};
    w.draw=ctx=>draw(ctx,state);
    w.follow=-1;
    w.paths=paths;
    w.obstacles=()=>({paths:paths.map(p=>p.edges.map(e=>[e.x,e.y,e.X,e.Y])),lock:{...lock},gate:jaws.map(p=>[p.X,p.Y,p.vx]),bumpers:bumpers.map(p=>[p.x,p.y,p.r*p.scale]),
      jets:jets.map(p=>[p.x,p.y]),rotors:rotors.filter(p=>p.scale>0).map(p=>[p.x,p.y,p.angle,p.omega]),
      snow:snow.filter(p=>p.scale>0).map(p=>[p.x,p.y,p.r*p.scale,p.speed*p.sign])});
    return w;
  }
  const navy='#172f4d',deep='#174e6a',coral='#ec4635',gold='#ffc147';
  const colors=['#e64339','#2274c4','#eb9f11','#00846b','#8a54c9','#cb4b90','#147f9a','#a5522c'];
  const face=b=>colors[b.entry.id%colors.length];
  function disk(c,x,y,r,color){
    if(r<=0)return;
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function oval(c,x,y,rx,ry,color){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=color;c.fill();
  }
  function box(c,x,y,w,h,r,color){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function strip(c,x,y,X,Y,width,tone){
    c.strokeStyle=tone;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function poly(c,pts,tone){
    c.fillStyle=tone;c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fill();
  }
  function caption(c,text,x,y,size,color,weight=800,max=780){
    c.textAlign='center';c.textBaseline='middle';
    c.font=weight+' '+size+'px "Pretendard Variable","Noto Sans",system-ui,sans-serif';
    c.fillStyle=color;c.fillText(text,x,y,max);
  }
  function flake(c,x,y,s,color){
    for(let i=0;i<3;i++){
      const dx=Math.cos(i*Math.PI/3)*s,dy=Math.sin(i*Math.PI/3)*s;
      strip(c,x-dx,y-dy,x+dx,y+dy,s*.22,color);
    }
  }
  function fir(c,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    oval(c,7,0,20,4,'#668eb64f');
    box(c,-3,-18,6,18,2,'#614b4a');
    for(let i=0;i<3;i++){
      const w=21-i*4,h=24-i*2,v=-10-i*13;
      poly(c,[-w,v,0,v-h,w,v,w*.6,v+1,0,v+6,-w*.7,v+2],i===0?'#174d5e':'#236778');
      poly(c,[0,v-h,w,v,w*.7,v+3,0,v+6],'#113c553e');
      poly(c,[-w,v-4,-w*.1,v-h-6,0,v-h-7,w,v-4,w*.3,v-9,0,v-7,-w*.6,v-8],'#f8fdff');
    }
    c.restore();
  }
  function flags(c,y){
    strip(c,64,y,736,y,2,navy);
    for(let i=0;i<28;i++){
      const x=65+24*i;
      poly(c,[x,y,x+19,y,x+9,y+14],['#f95338','#fff','#008698','#ffa407'][i%4]);
    }
  }
  function panorama(c,course){
    c.save();
    if(course.dense)c.scale(1,.72);
    const sky=c.createLinearGradient(0,0,0,155);
    sky.addColorStop(0,'#6fc5eb');sky.addColorStop(.74,'#e4eff6');sky.addColorStop(1,'#f8fcff');
    c.fillStyle=sky;c.fillRect(0,0,W,155);
    disk(c,592,65,51,'#fff8bf66');disk(c,592,65,34,'#fff6c9');
    for(const [x,y,s] of [[53,30,1.1],[628,28,.8],[256,16,.5],[478,50,.5]]){
      for(const [px,py,r] of [[0,0,8],[13,-6,13],[29,0,9],[42,3,5]]){
        oval(c,x+px*s,y+py*s,(r+3)*s,r*s,'#ffffffc9');
      }
    }
    for(const [x,y,h] of [[45,37,1],[308,24,1.3],[451,23,.86],[688,20,.8],[155,8,1.28],[502,44,1.1],[756,53,1]]){
      const left=x-132*h,right=x+127*h;
      poly(c,[left,137,x,y,right,137],'#75a8c8');
      poly(c,[x,y,right,137,x+23,110,x-8,94,x+9,60],'#527fa9');
      poly(c,[x,y,x+66*h,y+(137-y)*.52,x+28*h,y+32,x+20*h,y+45,x-2,y+16,x-22*h,y+39,x-30*h,y+30,
        x-82*h,y+(137-y)*.62],'#f8feff');
    }
    poly(c,[0,74,190,118,545,111,800,78,800,156,0,156],'#daeef9');
    for(let i=0;i<20;i++)fir(c,16+i*42,102+14*Math.sin(i*.47),.35+.25*(i%3));
    const pole=x=>{
      strip(c,x,70,x,151,7,navy);disk(c,x,72,6,gold);
      strip(c,x-2,77,x-2,143,2,'#9caebe');
    };
    pole(64);pole(736);
    flags(c,82);
    box(c,259,30,282,68,16,'#1c4861');
    box(c,262,26,276,66,15,'#fff');
    box(c,266,30,268,58,12,navy);
    flake(c,295,59,12,'#a3daf4');flake(c,505,59,12,'#a3daf4');
    caption(c,course.nav,400,60,29,'#fff',820,171);
    c.restore();
  }
  let repeating=null;
  function snowField(c){
    const frost=c.createLinearGradient(0,0,W,0);
    const stops=[[0,'#83b4cb'],[.07,'#a0d2e5'],[.08,'#c3e9f6'],[.25,'#eef9fd'],
      [.51,'#fcfeff'],[.74,'#e9f6fc'],[.92,'#c8e9f9'],[.93,'#acd8e7'],[1,'#77acbe']];
    for(const [n,t] of stops)frost.addColorStop(n,t);
    c.fillStyle=frost;c.fillRect(0,0,W,H);
    for(let i=0;i<64;i++){
      const x=(i*189.1+49)%W,y=(i*453.1+29)%H;
      const v=i%3===1?1:-1;
      if(i%8===0)flake(c,x,y,10,'#b5dbea6b');
      else strip(c,x,y,x+v*4,y+(i%3)*6+2,2.4,'#9bc4d84d');
    }
    for(const x of [118,122,676,681,320,477]){
      strip(c,x,0,x,H,1.4,'#8ec7da35');
    }
    for(const side of [0,1]){
      c.save();
      if(side){c.translate(W,0);c.scale(-1,1)}
      for(let i=-1;i<6;i++){
        const y=i*128;
        oval(c,5,y+42,58,72,'#c1e1ed');
        oval(c,4,y+43,48,63,'#e4f4fb');
        fir(c,19,y+27,.87);fir(c,38,y+71,.57);fir(c,11,y+118,1.1);
      }
      c.fillStyle='#497896';c.fillRect(46,0,16,H);
      c.fillStyle='#225b7840';c.fillRect(62,0,9,H);
      for(let i=0;i<20;i++){
        const y=i*32;
        c.fillStyle=i%2?'#fffaf2':'#f66452';c.fillRect(47,y,13,32);
        c.fillStyle='#1c477230';c.fillRect(47,y,3,32);
        c.fillStyle='#ffffffa0';c.fillRect(56,y,2,32);
      }
      c.restore();
    }
  }
  function stripe(c,y){
    for(let i=0;i<36;i++)for(let j=0;j<2;j++){
      c.fillStyle=(i+j)%2?'#16405b':'#fff';
      c.fillRect(L+i*(R-L)/36,y+16*j,(R-L)/36+.5,16);
    }
    strip(c,L,y,R,y,2,navy);strip(c,L,y+32,R,y+32,2,navy);
  }
  function mountain(c,cam,course){
    if(!repeating){
      const tile=document.createElement('canvas');
      tile.width=W*1.5;tile.height=H*1.5;
      const a=tile.getContext('2d');a.scale(1.5,1.5);snowField(a);
      repeating=tile;
    }
    const offset=Math.floor(cam/H)*H;
    c.drawImage(repeating,0,offset,W,H);
    if(cam>offset)c.drawImage(repeating,0,offset+H,W,H);
    if(cam<242){
      panorama(c,course);
      for(let i=0;i<25;i++){
        const y=218,x=74+i*27;
        strip(c,x,y,x+12,y,3.5,'#4285a9');
      }
    }
    for(const [y,m] of [[486,'1'],[1370,'2'],[2240,'3']]){
      if(y<cam-116||y>cam+H+116)continue;
      box(c,7,y-16,73,44,9,'#183854');box(c,8,y-21,70,43,9,'#fff');
      caption(c,'0'+m,42,y+2,27,deep,830);
    }
    if(cam<MID+94&&cam+H>MID-94){
      strip(c,L,MID,R,MID,6,'#53b5c6');
      for(const x of [120,680]){
        box(c,x-42,MID-20,84,40,12,deep);caption(c,'½',x,MID+2,25,'white');
      }
    }
    if(cam+H>END-150){
      stripe(c,END);
      box(c,320,END+47,160,41,10,deep);
      caption(c,course.finish,400,END+69,23,'white',810,146);
      flags(c,END+116);
      for(const x of [118,188,608,685])fir(c,x,END+195,x%2===0?1.65:1.22);
    }
  }
  const visible=(cam,y,size)=>y+size>=cam-4&&y-size<=cam+H+4;
  function drawLock(c,t,lock){
    const y=DOOR,active=t>=lock.start,open=t>=lock.openAt;
    const light=open?'#24d7a3':active?'#ffb021':'#ec5448';
    for(const side of [-1,1]){
      const edge=400+104*side,wall=400+338*side,lip=400+lock.half*side;
      poly(c,[wall,3420,edge,y,edge,y+30,wall,y+30],'#a1cadf94');
      for(let i=1;i<=3;i++)strip(c,wall-side*(19+i*48),3460+i*53,wall-side*(38+i*48),3510+i*53,6,'#e8fbff');
      strip(c,wall,3426,edge,y+6,24,'#2b547a55');
      strip(c,wall,3420,edge,y,23,navy);
      strip(c,wall,3420,edge,y,16,'#247aa6');
      strip(c,wall,3416,edge,y-4,4,'#7de6f5');
      disk(c,wall,3420,14,navy);disk(c,wall,3420,8,'#fff');
      strip(c,edge,y,lip,y,23,navy);
      strip(c,edge,y,lip,y,16,t-lock.hit<.13?'#fff':open?'#00866f':coral);
      for(let x=lock.half+13;x<100;x+=21)strip(c,400+side*(x-5),y+5,400+side*x,y-5,5,'white');
      disk(c,edge,y,16,navy);disk(c,edge,y,10,light);
      disk(c,lip,y,10,navy);disk(c,lip,y,6,light);
      // Light up in sequence just before the two bars part.
      const x=400+side*226;
      box(c,x-57,y-29,114,48,13,navy);
      for(let i=0;i<3;i++){
        const lit=open||lock.openAt-t<=(3-i)*.54;
        disk(c,x+side*(i-1)*32,y-5,10,lit?light:'#476580');
      }
    }
    if(!open){
      const jump=Math.max(0,1-(t-lock.hit)*4)*12;
      for(let i=0;i<2;i++){
        const v=y+33+i*13-jump;
        strip(c,383,v,400,v-9,6,coral);strip(c,400,v-9,417,v,6,coral);
      }
    }
  }
  function finalPass(c,t,bumpers,jaws,jets){
    // Painted chevrons follow the same bodies and sensor strips as the solver.
    for(const p of jets){
      const hot=t-p.hit<.18;
      c.save();c.translate(p.x,p.y);
      box(c,-45,-46,90,92,22,hot?'#70f4da':'#a3e7eb');
      box(c,-41,-42,82,84,18,hot?'#007562':'#08788a');
      for(let i=0;i<3;i++){
        const y=-29+i*21+5*((t*4)%1);
        strip(c,-23,y,0,y+12,8,i===1?'#fff':gold);
        strip(c,23,y,0,y+12,8,i===1?'#fff':gold);
      }
      c.restore();
    }
    for(const p of jaws){
      const {x,y,X,Y,side}=p;
      poly(c,[x,y,X,Y,x,Y+56],'#96c9de77');
      for(const u of [.19,.38,.57,.76]) {
        const a=lerp(x,X,u),b=lerp(y,Y,u);
        strip(c,a,b+12,a+side*55,b+49,14,'#fff9');
      }
      c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));
      const length=Math.hypot(X-x,Y-y);
      strip(c,0,6,length,6,25,'#2a51773b');
      strip(c,0,0,length,0,23,navy);strip(c,0,0,length,0,17,coral);
      for(let i=12;i<length-15;i+=32)strip(c,i,-5,i+7,5,7,'white');
      disk(c,0,0,15,navy);disk(c,0,0,9,gold);
      disk(c,length,0,12,navy);disk(c,length,0,9,t-p.hit<.15?'white':gold);
      c.restore();
    }
    for(const p of bumpers){
      if(!p.scale)continue;
      const hot=t-p.hit<.18;
      strip(c,400+p.side*84,p.y,400+p.side*246,p.y,6,'#b7d7e3');
      c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale);
      disk(c,1,6,33,'#214e6b44');disk(c,0,0,33,navy);disk(c,0,0,29,hot?'#fff':gold);
      disk(c,0,0,22,coral);disk(c,0,0,17,'#fff');flake(c,0,0,12,deep);
      if(hot){c.strokeStyle='#ff9b36';c.lineWidth=3;c.beginPath();c.arc(0,0,34+(t-p.hit)*96,0,tau);c.stroke()}
      c.restore();
    }
  }
  function canyon(c,path){
    for(const e of path.edges){
      const {x,y,X,Y,side}=e;
      const bank=side<0?L:R;
      poly(c,[bank,y,x,y,X,Y,bank,Y],'#8bbbd5');
      poly(c,[x,y,X,Y,X+side*31,Y,x+side*31,y],'#c1e6f5');
      if(Math.abs(x-bank)>90)fir(c,(x+bank)/2,y+38,.69);
    }
    for(const e of path.edges){
      const {x,y,X,Y}=e;
      strip(c,x,y,X,Y,21,navy);
      strip(c,x,y,X,Y,15,'#14648c');
      const parts=Math.ceil(Math.hypot(X-x,Y-y)/40);
      for(let i=0;i<parts;i++){
        const a=i/parts,b=(i+.43)/parts;
        strip(c,lerp(x,X,a),lerp(y,Y,a),lerp(x,X,b),lerp(y,Y,b),11,'#e4faff');
      }
    }
  }
  function hardware(c,{w,rotors,ribs,pins,snow,bumpers,jaws,jets,paths}){
    const t=w.time,cam=w.camera;
    for(const path of paths)if(path.start<cam+H+16&&path.end>cam-16)canyon(c,path);
    if(cam+H>=3400)drawLock(c,t,w.lock);
    if(cam+H>=2900)finalPass(c,t,bumpers,jaws,jets);
    for(const p of ribs){
      if(p.scale<.01||!visible(cam,p.y,128))continue;
      const span=Math.hypot(p.endY-p.y,p.endX-p.x);
      c.save();
      c.translate(p.x,p.y);c.rotate(Math.atan2(p.endY-p.y,p.endX-p.x));
      c.globalAlpha=Math.min(1,p.scale*2);
      strip(c,0,6,span,6,23*p.scale,'#54789c44');
      strip(c,0,1,span,1,20*p.scale,deep);
      strip(c,0,-1,span,-1,15*p.scale,'#3394b9');
      strip(c,0,-4,span,-4,5*p.scale,'#b2eafa');
      for(let x=11;x<span-7;x+=27)strip(c,x,-5,x+7,4,5*p.scale,'#fff');
      c.restore();
    }
    for(const p of pins){
      if(p.scale<.01||!visible(cam,p.y,p.r*2))continue;
      const r=p.r*p.scale;
      oval(c,p.x+3,p.y+7,r+3,r,'#17405e28');
      disk(c,p.x,p.y+2,r+1,deep);
      disk(c,p.x,p.y-1,r,t-p.hit<.22?'#fff':'#39a2c3');
      disk(c,p.x,p.y-2,r*.69,'#d8fbff');flake(c,p.x,p.y-2,r*.43,deep);
    }
    for(const p of rotors){
      if(p.scale<.01||!visible(cam,p.y,p.length+16))continue;
      const {x,y,scale:s}=p;
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(p.angle);
      const shade=p.count===2?'#197e82':coral;
      for(let j=0;j<p.count;j++){
        c.save();c.rotate(tau*j/p.count);
        const a=p.length;
        strip(c,0,1,a,1,20,navy);
        strip(c,0,0,a,0,16,shade);
        strip(c,0,-5,a,-5,3,'#ffffff6b');
        for(let i=a-19;i<a-4;i+=10)strip(c,i,-6,i+5,6,4,'white');
        disk(c,a,0,5,gold);c.restore();
      }
      disk(c,0,0,18,navy);disk(c,0,0,14,t-p.hit<.15?'#fff':gold);
      disk(c,0,0,8,'#f18b24');strip(c,-5,0,5,0,3,navy);
      c.restore();
    }
    for(const p of snow){
      if(p.scale<.01||!visible(cam,p.y,62)||p.x< -52||p.x>852)continue;
      const {x,y,sign}=p,r=p.r*p.scale;
      c.save();
      for(let i=0;i<9;i++){
        const u=(t*2.5+i*.11)%1;
        disk(c,x-sign*r*(.5+u*1.45),y+Math.cos(i*7.1)*r*.84,(1-u)*r*.32,'#d2eaf2');
      }
      oval(c,x+4,y+8,r*1.16,r*.91,'#47789c40');
      disk(c,x,y,r+1,'#6092b3');disk(c,x,y-1,r,'#aed8ee');
      disk(c,x-3,y-4,r*.93,'#fff');
      c.translate(x,y);c.rotate(x/p.r);
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        disk(c,Math.cos(a)*r*.67,Math.sin(a)*r*.65,r*(i%2?.09:.16),'#ceedfa');
      }
      flake(c,0,0,.38*r,'#87c6e0');c.restore();
    }
  }
  function marble(c,b,t,focused){
    const {x,y,r}=b;
    const hue=face(b);
    for(const [i,[px,py]] of b.trail.entries()){
      disk(c,px,py,(1-i/7)*r*.82,hue+'26');
    }
    const pulse=(t-b.flash)*2.4;
    if(pulse>=0&&pulse<1){
      for(let i=0;i<10;i++){
        const a=i*2.4;
        disk(c,x+(r+35*pulse)*Math.cos(a),y+(r+32*pulse)*Math.sin(a)+12*pulse,6*(1-pulse),i%2?'white':'#77b4d5');
      }
    }
    oval(c,x+2,y+5,r+2,r,'#1d486536');
    if(focused){disk(c,x,y,r+8,navy);disk(c,x,y,r+5,gold)}
    const shine=c.createRadialGradient(x-r*.32,y-r*.48,1,x,y,r);
    shine.addColorStop(0,'#ffffff');shine.addColorStop(.23,hue);
    shine.addColorStop(.7,hue);shine.addColorStop(1,navy);
    disk(c,x,y,r+1,'#1a324e');disk(c,x,y,r,shine);
    c.save();c.translate(x,y);c.rotate(b.spin);
    c.beginPath();c.arc(0,0,r*.8,-.69,.69);c.strokeStyle='#ffffffad';c.lineWidth=2.3;c.stroke();
    c.beginPath();c.arc(0,0,r*.8,2.45,3.84);c.stroke();
    c.restore();
    disk(c,x,y,r*.61,'#fff');
    caption(c,String(b.entry.row??b.entry.id+1),x,y+.5,Math.round(r*.94),navy,880,r*1.02);
    oval(c,x-r*.38,y-r*.62,r*.21,r*.1,'white');
  }
  function label(c,name,x,y,max,size,focus){
    if(c.canvas.clientWidth<425&&focus){size+=4;max+=12}
    c.font='760 '+size+'px "Pretendard Variable",system-ui,sans-serif';
    const text=Array.from(name);
    if(text.length>23){text.length=22;text.push('…')}
    const display=text.join(''),w=Math.min(max,Math.ceil(c.measureText(display).width)+20);
    const cx=clamp(x,51+w/2,749-w/2);
    const bg=focus?navy:'#ffffffed';
    box(c,cx-w/2-1,y-16,w+2,34,10,focus?gold:'#49769958');
    box(c,cx-w/2,y-16,w,32,9,bg);
    caption(c,display,cx,y+1,size,focus?'white':navy,760,w-16);
  }
  function skiers(c,{w,bodies}){
    const cam=w.camera,t=w.time;
    const active=bodies.filter(b=>Number.isFinite(b.arrival)?t-b.arrival<.55:visible(cam,b.y,50));
    const chosen=active.find(b=>b.entry.id===w.follow);
    for(const b of active){
      if(!Number.isFinite(b.arrival))marble(c,b,t,b===chosen);
      else{
        const u=(t-b.arrival)/.55;
        disk(c,b.x,END+u*65,b.r*(1-u),face(b));
        for(let i=0;i<9;i++){
          const a=i*2.33;
          const range=u*70;
          disk(c,b.x+Math.cos(a)*range,END+Math.sin(a)*range+u*u*46,4*(1-u),i%2?gold:face(b));
        }
      }
    }
    const byY=active.filter(b=>!Number.isFinite(b.arrival)).sort((a,b)=>b.y-a.y);
    const marks=[];
    const isStart=t<.46;
    const cap=isStart&&bodies.length<=10?Math.min(169,Math.floor(604/bodies.length)-5):148;
    c.font='760 19px "Pretendard Variable",system-ui,sans-serif';
    for(const b of byY){
      if(b===chosen||bodies.length>10&&(isStart||marks.length>=3)||marks.length>=10)continue;
      const width=Math.min(cap,Math.ceil(c.measureText(Array.from(b.entry.name).slice(0,23).join('')).width)+21);
      const x=clamp(b.x,51+width/2,749-width/2);
      for(const side of [-1,1]){
        const y=b.y+side*(b.r+24);
        if(y<cam+20||y>cam+H-20||!isStart&&(x<215+width/2||x>585-width/2)&&y<cam+76)continue;
        if(marks.some(m=>Math.abs(x-m.x)<(width+m.width)*.5+3&&Math.abs(y-m.y)<38))continue;
        if(byY.some(a=>a!==b&&Math.abs(a.x-x)<width*.5+a.r+1&&Math.abs(y-a.y)<a.r+17))continue;
        if(chosen&&Math.abs(chosen.x-x)<width*.5+110&&Math.abs(y-chosen.y+chosen.r+28)<38)continue;
        marks.push({x,y,b,width});break;
      }
    }
    for(const m of marks){
      strip(c,m.b.x,m.b.y+Math.sign(m.y-m.b.y)*(m.b.r+1),m.x,m.y,2,'#517088');
      label(c,m.b.entry.name,m.x,m.y,cap,19,false);
    }
    if(chosen)label(c,chosen.entry.name,chosen.x,clamp(chosen.y-chosen.r-28,cam+24,cam+H-20),228,23,true);
  }
  function tracker(c,{w,bodies}){
    const n=bodies.length;
    if(w.time>.45&&!Number.isFinite(w.closedAt)){
      const leader=bodies.filter(b=>!Number.isFinite(b.arrival)).sort((a,b)=>b.y-a.y)[0];
      if(leader){
        box(c,70,16,140,40,13,navy);
        caption(c,w.time.toFixed(2)+' s',140,37,24,'#fff',720,125);
        box(c,590,16,142,40,13,navy);
        caption(c,w.arrivals.length+' / '+n,661,37,23,'#fff');
      }
    }
    box(c,756,132,36,376,18,'#1f4565c7');
    const Y=y=>151+clamp((y-START)/(END-START),0,1)*337;
    strip(c,774,151,774,488,2,'#bce2e7');
    strip(c,764,Y(MID),784,Y(MID),3,'#fff');
    disk(c,774,488,6,'#fff');
    box(c,759,Y(w.camera),30,Math.max(10,Y(w.camera+H)-Y(w.camera)),9,'#ffffff3d');
    let focus;
    for(const b of bodies){
      if(b.entry.id===w.follow){focus=b;continue}
      if(Number.isFinite(b.arrival))continue;
      const x=774+(b.x-400)*.024;
      disk(c,x,Y(b.y),5,'white');disk(c,x,Y(b.y),3.9,face(b));
    }
    if(focus){disk(c,774,Y(focus.y),10,gold);disk(c,774,Y(focus.y),6,face(focus))}
  }
  function podium(c,w){
    const u=ease((w.time-w.closedAt)/.62);
    if(!u)return;
    c.save();
    c.translate(0,(1-u)*40);c.globalAlpha=u;
    for(let i=0;i<64;i++){
      const y=(i*53+(w.time-w.closedAt)*145)%680;
      const x=(i*379+20*Math.sin(i+y*.03))%790;
      strip(c,x,y,x+5*Math.cos(i+y*.01),y+6,4,colors[i%8]);
    }
    const top=w.arrivals.slice(0,3);
    const step=top.length===3?210:250;
    for(const [i,a] of top.entries()){
      const x=top.length===2?400+(i-.5)*step:400+(i===0?0:i===1?-step:step);
      const y=337+i*43;
      const color=[gold,'#c1d8e8','#ff9567'][i];
      box(c,x-99,y,198,182-i*43,17,navy);
      box(c,x-95,y+4,190,174-i*43,14,'#ffffff');
      box(c,x-95,y+4,190,17,8,color);
      caption(c,'#'+(i+1),x,y+49,42,navy,900);
      caption(c,a.time.toFixed(4)+' s',x,y+75,20,deep,740);
      if(!i)flake(c,x,y+127,24,'#ffb530');
      marble(c,{entry:a.entry,x,y:y-45,r:38,spin:0,trail:[],flash:-1},w.time,false);
      label(c,a.entry.name,x,y-115,196,25,true);
    }
    c.restore();
  }
  function draw(c,scene){
    const {w}=scene;
    c.save();c.translate(0,-w.camera);
    mountain(c,w.camera,{nav:scene.course?.nav||'❄',finish:scene.course?.finish||'◆',dense:scene.bodies.length>20});
    c.save();
    if(Number.isFinite(w.closedAt))c.globalAlpha=1-ease((w.time-w.closedAt)/.55);
    hardware(c,scene);c.restore();skiers(c,scene);
    c.restore();
    for(let i=0;i<41;i++){
      const y=(i*103+w.time*(26+i%3*9)-w.camera*.13+H)%H;
      const x=(i*451+13*Math.sin(w.time+i))%W;
      disk(c,x,y,1+i%3,'#ffffffbc');
    }
    tracker(c,scene);podium(c,w);
  }
  (window.PartyGames=window.PartyGames||{}).marble=race;
})();
