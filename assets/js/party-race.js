/* Rapids on a scrolling river. 120 Hz integration, with no finish order supplied. */
(function () {
  'use strict';
  const games = window.PartyGames = window.PartyGames || {};
  games.race = function ({entries, seed, lang}) {
    const tr = window.partyT || (word => word);
    const W = 800, H = 640, line = 676, TAU = Math.PI * 2;
    const N = entries.length, dense = N > 10;
    const lanes=N, pitch=510/lanes, cols=Math.ceil(20/pitch);
    const scale=Math.min(1.5, pitch/74);
    const ink = '#193854', sun = '#ffcf35', paper = '#fffef7';
    const palette = ['#fa537d','#415cde','#04bc98','#9651e2','#ff7738','#18a5e7','#e63858'];
    let randomSeed = ((seed >>> 0) ^ 0x9e3779b9) >>> 0;
    function rnd() {
      randomSeed = (Math.imul(randomSeed,1664525)+1013904223) >>> 0;
      return randomSeed / 4294967296;
    }
    const clamp = x => Math.max(0,Math.min(1,x));
    const ease = x => {const p=clamp(x); return p*p*(3-2*p)};
    let g;
    function paint(fill,stroke,w=1) {
      if(fill){g.fillStyle=fill;g.fill()}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
    }
    function oval(x,y,a,b,fill,stroke,w=1,angle=0) {
      g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);paint(fill,stroke,w);
    }
    function box(x,y,w,h,r,fill,stroke,lw=1) {
      g.beginPath();g.roundRect(x,y,w,h,r);paint(fill,stroke,lw);
    }
    function path(points,fill,stroke,w=1) {
      g.beginPath();g.moveTo(...points[0]);
      for(let i=1;i<points.length;i++){
        const p=points[i];
        if(p.length===2)g.lineTo(...p);else if(p.length===4)g.quadraticCurveTo(...p);else g.bezierCurveTo(...p);
      }
      paint(fill,stroke,w);
    }
    function shade(y1,y2,...colors) {
      const v=g.createLinearGradient(0,y1,0,y2);
      colors.forEach((col,i)=>v.addColorStop(i/(colors.length-1),col));return v;
    }
    function word(s,x,y,size,color,max=800) {
      g.fillStyle=color;g.font='800 '+size+'px "Pretendard Variable", sans-serif';
      g.textBaseline='middle';g.textAlign='center';g.fillText(s,x,y,max);
    }
    function cache(w,h,fn,ratio=2) {
      const old=g,c=document.createElement('canvas');c.width=w*ratio;c.height=h*ratio;
      g=c.getContext('2d');g.scale(ratio,ratio);g.lineCap=g.lineJoin='round';fn();g=old;return c;
    }
    function flag(x,y,col) {
      box(x-2,y,4,39,2,paper,ink,1);
      oval(x,y,3.5,3.5,sun,ink,1);
      path([[x+2,y+2],[x+24,y+9],[x+2,y+17],[x+2,y+2]],col,ink,1.3);
      path([[x+6,y+6],[x+12,y+8]],null,'#ffffffaf',2);
    }
    function shore(bottom) {
      const y=bottom?602:38,dir=bottom?-1:1;
      g.save();g.translate(0,y);g.scale(1,dir);
      // Layered moss, sand, and the foamy edge of the stream.
      for(const [dy,color] of [[13,'#e0fff3'],[9,'#f0b46a'],[5,'#ffdf99'],[-4,'#2eac71'],[-9,'#77dd78']]){
        const edge=[[0,-40],[0,dy]];
        for(let i=0;i<8;i++)edge.push([i*100+50,dy+(i%2?17:-12),i*100+100,dy]);
        path([...edge,[800,-40]],color);
      }
      for(let i=0;i<55;i++){
        const x=rnd()*800,b=-12-rnd()*23,a=3+9*rnd();
        oval(x,b,a,a*.52,'#40c872');
        oval(x-2,b-3,a*.75,a*.48,'#a4ec70');
      }
      for(const [x,b] of [[35,2],[269,-4],[422,0],[584,-11],[773,-3]]) {
        for(let j=0;j<3;j++){
          const a=7+10*rnd(),u=x+j*14,v=b+4*Math.sin(j);
          oval(u,v+4,a,a*.7,'#496e79');
          oval(u-1,v,a,a*.67,'#89adb0');
          oval(u-3,v-3,a*.58,a*.28,'#c3d7c6');
        }
        for(let j=0;j<4;j++){
          const a=j*.68-1.3;
          oval(x+35+Math.sin(a)*9,b-4,4.5,11,'#268b60',null,0,a);
          oval(x+35+Math.sin(a)*9,b-7,3,8,'#7adb46',null,0,a);
        }
      }
      for(const x of [88,233,331,486,561,747]){
        const b=-14-rnd()*9;
        for(let i=0;i<5;i++)oval(x+Math.sin(i*TAU/5)*5,b+Math.cos(i*TAU/5)*5,4.1,4.1,i%2?paper:'#fff7cd');
        oval(x,b,3.7,3.7,'#ffab31');
      }
      g.restore();
      const a=bottom?607:0;
      for(let j=0;j<5;j++){
        box(625+20*j,a,19,34,3,'#945437');
        box(625+20*j,a,19,31,3,'#cf8653','#955337');
        box(628+20*j,a+3,2,22,1,'#edb371');
      }
      if(!bottom){
        flag(74,9,'#ff6188');flag(106,5,'#6659e7');flag(138,10,'#ff8a3a');
        box(632,9,91,29,8,ink);word(tr('FINISH'),677,24,15,paper,80);
      } else{
        flag(370,596,'#ff5571');flag(401,600,sun);flag(432,594,'#505cea');
        // Life buoy and two stripe bands on the jetty.
        oval(673,623,13,13,null,'#653d39',10);
        oval(673,621,13,13,null,paper,9);
        for(let i=0;i<4;i++){g.beginPath();g.arc(673,621,13,i*TAU/4-.27,i*TAU/4+.27);g.lineCap='butt';paint(null,'#ff494f',9)}
        g.lineCap='round';
      }
    }
    function buoy(x,y) {
      oval(x-1,y+8,22,7,'#08889f77');oval(x,y+6,21,5,null,'#d8ffff',2);
      oval(x,y,12,12,shade(y-10,y+10,'#ff8567','#ff432d','#d32c46'),ink,1.7);
      path([[x-11,y-2],[x,y+2,x+11,y-2],[x+11,y+3],[x,y+7,x-11,y+3]],paper);
      oval(x-4,y-6,3,2,'#fff8cf');
    }
    // The same cross section drives the ropes, the current and contact limits.
    const squeeze=x=>clamp((x-378)/185);
    const bank=x=>264-213*squeeze(x);
    const sizeAt=x=>scale*(1-.46*squeeze(x));
    const river=cache(W,H,()=>{
      g.fillStyle=shade(35,605,'#079ba8','#26cfd1','#12b7ca','#1ecad3','#099cae');g.fillRect(0,0,W,H);
      for(let i=0;i<38;i++){
        const x=rnd()*820-60,y=rnd()*520+54;
        path([[x,y],[x+70,y-30,x+93,y+1],[x+190,y+8],[x+100,y+15,x,y]],'#affff623');
      }
      for(let i=cols;i<lanes;i+=cols){
        const y=65+i*pitch;
        g.setLineDash([8,14]);path([[0,y],[800,y]],null,'#eaffff61',1.5);g.setLineDash([]);
      }
      for(let j=0;j<3;j++){
        const x=388+j*36;
        path([[x-20,290],[x+3,320],[x-20,350]],null,'#f1ffff35',12);
      }
      g.save();g.globalAlpha=.92;
      for(let i=18;i<26;i++)for(let j=0;j<2;j++){
        g.fillStyle=(i+j)%2?paper:ink;g.fillRect(line-12+12*j,56+i*12,12,12);
      }
      g.restore();shore(false);shore(true);
      for(const y of [94,564]) {
        oval(16,y,21,10,'#098b83');oval(16,y-3,20,10,'#73dd72');oval(21,y+6,10,4,'#a2ef8a');
        oval(777,y-9,14,6,'#088f88');oval(777,y-11,14,6,'#74d56f');
      }
    });
    function bird(i,c) {
      const style=i%7, outline='#704429',orange='#ff8520';
      const gold=shade(-49,-2,'#fff696','#ffe041','#ffba27');
      // Rounded body with a raised, split tail.
      path([[-24,-23],[-35,-20,-39,-33],[-46,-20,-34,-11],[-28,4,15,5,23,-12],[28,-24,14,-33,7,-34],[-5,-37,-17,-34,-24,-23]],gold,outline,2);
      path([[-33,-13],[-18,-4,9,-4,21,-14],[18,3,-25,4,-33,-13]],'#ffae28');
      path([[-8,-35],[-7,-52,5,-59,19,-53],[31,-50,32,-37,28,-29],[24,-21,11,-18,4,-20]],shade(-56,-23,'#fff8ae','#ffe553','#ffcd29'),outline,2);
      path([[1,-48],[5,-54,14,-52]],null,'#fffbd1',3);
      // Scarf and flapping tips.
      path([[-5,-28],[-18,-33,-26,-30],[-22,-26],[-28,-23],[-13,-24,-4,-20]],c,ink,1.4);
      path([[-6,-27],[5,-22,21,-25],[21,-19],[9,-16,-8,-21],[-6,-27]],c,ink,1.5);
      path([[-22,-21],[-15,-29,2,-24,1,-16],[-2,-5,-23,-8,-30,-21],[-26,-19,-22,-21]],'#ffdc39',outline,1.55);
      path([[-19,-17],[-14,-12,-8,-14]],null,'#f5a924',2);
      oval(7,-31,4.5,2.8,'#fc925b');
      path([[24,-37],[31,-35,40,-39,40,-35],[39,-27,30,-23,23,-31],[21,-34,24,-37]],orange,outline,1.7);
      path([[25,-32],[31,-31,39,-34]],null,'#c4611d',1.25);
      oval(17,-38,4,5.5,ink);oval(18,-40,1.6,2,paper);
      if(style===0){
        // Racer's helmet with visor and its own lane number.
        path([[-10,-40],[-10,-67,27,-68,30,-45],[8,-46,4,-40,-10,-40]],c,ink,2);
        path([[6,-59],[11,-56,12,-51,12,-46]],null,paper,3);
        box(11,-48,24,4,2,c,ink,1.4);word(String(i+1),0,-49,10,paper);
      } else if(style===1||style===6) {
        path([[-7,-42],[1,-46,13,-42]],null,ink,5);
        oval(17,-39,10,8,c,ink,2);oval(17,-39,7,5.3,'#123d68');
        path([[14,-37],[18,-41]],null,'#9af3ff',2.1);
        if(style===6){
          path([[2,-30],[-9,-27,-11,-37],[-11,-58],[-16,-58]],null,ink,6);
          path([[2,-30],[-9,-27,-11,-37],[-11,-58],[-16,-58]],null,c,3.5);
        }else path([[-8,-48],[1,-61,23,-58,26,-49]],c,ink,1.7);
      } else if(style===2) {
        oval(5,-56,8,6,c,ink,1.6,.4);oval(18,-57,8,6,c,ink,1.6,-.4);
        oval(11,-55,4,4,'#ffde68',ink,1.5);
        oval(3,-58,2,1.5,paper);oval(18,-59,2,1.5,paper);
      } else if(style===3){
        path([[0,-51],[-4,-63],[5,-58],[11,-67],[17,-58],[25,-63],[22,-51],[0,-51]],'#ffcd39',outline,1.7);
        oval(11,-56,3.5,3.5,c,outline,1);
      } else if(style===4){
        path([[0,-52],[-2,-65,23,-65,23,-52]],'#ffc158',ink,1.8);
        box(-1,-56,25,6,2,c);
        oval(11,-50,22,4,'#ffdb77',ink,1.5);
      } else {
        path([[-1,-49],[-5,-59,5,-64,18,-59],[25,-57,27,-54,27,-49]],c,ink,1.8);
        box(4,-51,31,4.5,2,c,ink,1.5);oval(9,-60,3,2.3,paper,ink,1);
      }
    }
    const particles=Array.from({length:96},()=>({x:rnd()*900,y:62+rnd()*517,z:rnd(),a:rnd()*TAU}));
    const celebrate=Array.from({length:82},(_,i)=>({x:rnd()*800,y:rnd()*640,z:.5+rnd(),a:rnd()*TAU,c:palette[i%7]}));
    const stepTime=1/120, start=236;
    let tick=0, endTime=null, nextWave=.44, progress=0, waveCount=0;
    const arrivals=[], leaders=[], waves=[], drops=[];
    const laneOrder=entries.map((_,i)=>i);
    for(let i=N-1;i>0;i--){
      const j=Math.floor(rnd()*(i+1));[laneOrder[i],laneOrder[j]]=[laneOrder[j],laneOrder[i]];
    }
    const ducks=entries.map((entry,i)=>{
      const c=entry.color||palette[i%7], lane=laneOrder[i], home=65+(lane+.5)*pitch;
      const tile=cache(92,80,()=>{g.translate(46,71);bird(i,c)},3);
      return {entry,i,name:String(entry.name),c,tile,lane,home,a:rnd()*TAU,
        x:start,y:home,vx:12,vy:0,z:0,vz:0,angle:0,spin:0,noise:0,
        splash:0,boost:0,tumble:0,cooldown:0,finish:null,rank:null};
    });
    function splash(d,energy) {
      d.splash=1;
      for(let j=0;j<(dense?9:20);j++){
        const a=rnd()*Math.PI, v=(65+rnd()*135)*energy;
        drops.push({x:d.x-36*scale,y:d.y+22*scale,vx:Math.cos(a)*v+d.vx*.3,vy:-Math.sin(a)*v,
          life:.38+rnd()*.34,r:(2+rnd()*4)*Math.min(1.24,scale+.22)});
      }
    }
    function spawnWave(t) {
      // A moving current is placed upstream; only contact with its mouth transfers momentum.
      const candidates=ducks.filter(d=>d.finish===null && d.cooldown<.12 && d.x<line-42 &&
        !waves.some(w=>w.age<.72 && Math.abs(w.y-d.y)<w.radius && w.x>d.x-45));
      if(!candidates.length)return;
      const d=candidates[Math.floor(rnd()*candidates.length)];
      const whirl=waveCount++===0||rnd()<.49*(1-ease((t-7.5)/2));
      const radius=Math.min(31,Math.max(9,pitch*.43));
      waves.push({x:Math.min(line-12,d.x+66+rnd()*45),y:d.y,radius,
        vx:-42-rnd()*42,whirl,age:0,phase:rnd()*TAU,hit:new Set()});
    }
    function collide(d,w) {
      if(d.cooldown>0||w.hit.has(d)||Math.abs(d.y-w.y)>w.radius||Math.abs(d.x-w.x)>w.radius*.84)return;
      w.hit.add(d);
      d.cooldown=1.1+rnd()*.35;
      d.vy+=(rnd()-.5)*Math.min(115,pitch*2);
      if(w.whirl){
        d.vx-=85+rnd()*43;
        d.vz=150+rnd()*42;
        d.spin=(rnd()<.5?-1:1)*(TAU*550/(2*d.vz))*(.92+rnd()*.16);
        d.tumble=1.05;
      }else{
        d.vx+=77+rnd()*62;
        d.vz=58+rnd()*32;
        d.spin=-1.4;
        d.boost=.9;
      }
      splash(d,1);
    }
    function step() {
      const t=tick*stepTime;
      if(endTime!==null && t-endTime>=1.6)return;
      tick++;
      if(t>=nextWave&&endTime===null){
        spawnWave(t);nextWave=t+(.52+.54*rnd())/Math.sqrt(Math.max(1,N/3));
      }
      for(let i=waves.length-1;i>=0;i--){
        const w=waves[i];w.age+=stepTime;w.x+=w.vx*stepTime;
        if(w.age>2.2)waves.splice(i,1);
      }
      for(let i=drops.length-1;i>=0;i--){
        const p=drops[i];p.life-=stepTime;p.vy+=475*stepTime;
        p.x+=p.vx*stepTime;p.y+=p.vy*stepTime;
        if(p.life<=0)drops.splice(i,1);
      }
      // Pressure in the throat slows a trailing duck and transfers momentum
      // before integration, so contacts cannot award an artificial finish.
      for(let i=0;i<ducks.length;i++){
        const a=ducks[i];
        if(a.finish!==null||a.x<376)continue;
        for(let j=i+1;j<ducks.length;j++){
          const b=ducks[j];
          if(b.finish!==null||b.x<376)continue;
          const gap=30*(sizeAt(a.x)+sizeAt(b.x));
          const dx=a.x-b.x,dy=a.y-b.y;
          if(Math.abs(dx)>=gap||Math.abs(dy)>=gap)continue;
          const dist=Math.hypot(dx,dy)||.001;
          if(dist>=gap)continue;
          const nx=dx/dist,ny=dy/dist;
          const closing=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
          const kick=Math.max(0,closing*.44+(gap-dist)*12*stepTime);
          a.vx+=kick*nx;b.vx-=kick*nx;a.vy+=kick*ny;b.vy-=kick*ny;
        }
      }
      const crossings=[];
      let distance=0;
      for(const d of ducks){
        d.cooldown=Math.max(0,d.cooldown-stepTime);
        d.splash=Math.max(0,d.splash-2.25*stepTime);
        d.boost=Math.max(0,d.boost-stepTime);
        d.tumble=Math.max(0,d.tumble-stepTime);
        if(d.finish===null){
          for(const w of waves)collide(d,w);
          // Local turbulence, paddling and drag against the changing river current.
          d.noise+=-2.5*d.noise*stepTime+(rnd()-.5)*3.46*21*Math.sqrt(stepTime);
          const flow=52+34*ease((t-7.5)/3)+7*Math.sin(d.x*.036+t*1.54+d.a)+d.noise;
          const slip=flow-d.vx;
          const drag=(1.58+.0034*Math.abs(slip))*slip;
          d.vx+=(drag+8*Math.sin(t*10+d.a)+d.boost*21)*stepTime;
          const previous=d.x;
          d.x+=d.vx*stepTime;
          if(d.x>=line){
            d.finish=t+stepTime*(line-previous)/(d.x-previous);
            crossings.push(d);
          }
        }else{
          d.vx+=(12*(line+83-d.x)-7*d.vx)*stepTime;
          d.x+=d.vx*stepTime;
        }
        const narrow=squeeze(d.x);
        const target=320+(d.home-320)*(1-.93*narrow);
        d.vy+=((target-d.y)*47-7*d.vy+Math.min(150,2*pitch)*Math.sin(t*3+d.a))*stepTime;
        d.y+=d.vy*stepTime;
        const clearance=bank(d.x)-28*sizeAt(d.x)-5;
        if(narrow>0&&d.finish===null&&Math.abs(d.y-320)>clearance){
          const side=Math.sign(d.y-320);
          d.y=320+side*clearance;
          d.vy=-side*Math.abs(d.vy)*.38;
          if(d.vx>0)d.vx*=.975;
      }
        if(d.z>0||d.vz>0){
          d.vz-=550*stepTime;d.z+=d.vz*stepTime;
          if(d.z<=0){
            if(d.vz<-110)splash(d,1.24);
            d.z=0;d.vz=0;d.spin*=.24;
          }
        }else{
          const pitchAngle=.06*Math.sin(t*7+d.a)-.002*(d.vx-50);
          d.spin+=(110*(pitchAngle-d.angle)-15*d.spin)*stepTime;
        }
        d.angle+=d.spin*stepTime;
        if(Math.abs(d.angle)>Math.PI)d.angle-=Math.sign(d.angle)*TAU;
        distance+=clamp((d.x-start)/(line-start));
      }
      progress=Math.max(progress,distance/N);
      crossings.sort((left,right)=>left.finish-right.finish);
      for(const d of crossings){
        d.rank=arrivals.length;
        arrivals.push({entry:d.entry,time:d.finish,lane:0});
        if(leaders.length<3)leaders.push(d);
      }
      if(arrivals.length===N&&endTime===null){endTime=tick*stepTime;progress=1}
    }
    function water(t) {
      g.drawImage(river,0,0,W,H);
      for(const p of particles){
        const x=((p.x-t*(65+p.z*125))%900+900)%900-50;
        const y=p.y+Math.sin(p.a+t*3)*3;
        if(Math.abs(x-line)<18)continue;
        if(p.z<.42){
          oval(x,y,1.8+1.5*p.z,1.5,'#c9ffffb0');
          oval(x+7,y+4,1.5,1.25,'#d0ffff94');
        }else{
          const w=p.z*24;
          path([[x-w,y+1],[x,y-5,x+w,y]],null,'#c4ffff63',1.4+p.z);
          if(p.z>.86)path([[x-w*1.3,y+6],[x-w*.6,y+5]],null,'#e5ffffac',2.5);
        }
      }
      for(const side of [-1,1]){
        const edge=x=>320+side*bank(x);
        const route=[[378,edge(378)],[563,edge(563)],[line,edge(line)]];
        path([...route,[line,edge(378)]],'#10577569');
        path(route,null,ink,10);path(route,null,paper,6);
        for(let i=0;i<=9;i++){
          const x=i<7?378+i*185/7:563+(i-7)*38;
          oval(x,edge(x),6,6,i%2?sun:'#f56832',ink,1.6);
        }
        buoy(line,edge(line)+Math.sin(t*3));
    }
    }
    const font = '"Pretendard Variable", sans-serif';
    const textCache=new Map();
    function fit(name,limit,size) {
      const key=JSON.stringify([name,limit,size]);
      if(textCache.has(key))return textCache.get(key);
      g.font='800 '+size+'px '+font;
      let text=name;
      if(g.measureText(name).width>limit){
        const run=Array.from(name);
        let lo=0,hi=run.length;
        while(lo<hi){
          const m=Math.ceil((lo+hi)/2);
          if(g.measureText(run.slice(0,m).join('')+'…').width<=limit)lo=m;else hi=m-1;
        }
        text=run.slice(0,lo).join('')+'…';
      }
      const result={text,width:g.measureText(text).width};textCache.set(key,result);return result;
    }
    function drawTag(d,x,y,small,done,medal=false) {
      const size=medal?23:small?13:Math.round(15+scale*2);
      const limit=medal?165:small?56:90;
      const label=fit(d.name,limit,size);
      const h=medal?40:small?18:size+13;
      const w=Math.max(small?22:50,label.width+(small?12:medal?25:34));
      const left=small||medal?x-w/2:x-w;
      const top=y-h/2;
      box(left,top+2,w,h,h/2,'#0a526037');
      box(left,top,w,h,h/2,paper,done?'#f7b92a':null,2);
      if(!small&&!medal) {
        oval(left+14,y,10,10,done?'#ffca36':d.c);
        word(String(done?d.rank+1:d.i+1),left+14,y+1,11,done?ink:'#fff');
      }
      word(label.text,left+w/2+(small||medal?0:10),y+1,size,ink);
    }
    function wake(x,y,s,t,a) {
      g.save();g.translate(x,y);g.scale(s,s);
      for(let j=0;j<3;j++){
        const span=22+10*j+6*Math.sin(t*7+a+j*1.8);
        path([[-14,-8+j*6],[-span-10,-12+j*7,-span-24,-7+j*6]],null,'#ecffffcd',1.5);
      }
      oval(-3,0,36,7,'#007e9f69','#baffff',1.5);
      oval(0,0,24,5,'#04627c46');
      g.restore();
    }
    function spray(x,y,s,t,a) {
      g.save();g.translate(x,y);g.scale(s,s);
      path([[-31,-5],[-23,2,-17,-2],[-10,4,-4,0],[7,2,14,-2],[21,1,31,-8]],null,'#e2ffff',2.3);
      for(let j=0;j<9;j++){
        const p=(t*1.8+a+j*.23)%1;
        const dir=j<4?1:-1;
        const height=10+7*Math.sin(j*2.7+a);
        const dx=(24+p*(dir===1?11:30))*dir;
        oval(dx,-4-height*Math.sin(p*Math.PI),2.5-p,3.7-p*2,'#f3ffffeb',null,0,dir*.85);
      }
      g.restore();
    }
    function drawWave(w) {
      g.save();g.translate(w.x,w.y);g.scale(w.radius/31,w.radius/31);
      g.globalAlpha=clamp(w.age*4)*clamp((2.2-w.age)*2);
      if(w.whirl) {
        oval(0,2,45,25,'#12a9c4','#86f7ff',3);
        oval(0,3,40,21,'#1485bc');oval(0,5,25,13,'#155b9d');
        g.scale(1,.55);
        for(let j=0;j<3;j++){
          g.beginPath();
          for(let i=0;i<=28;i++){
            const a=w.phase-w.age*6+j*TAU/3+i*.11,r=7+i*1.36;
            g.lineTo(r*Math.cos(a),r*Math.sin(a));
          }
          paint(null,j===0?'#e5ffff':'#77eaff',3.4);
        }
      }else{
        for(let j=0;j<3;j++){
          const x=j*18-23;
          path([[x-9,-17],[x+8,0],[x-9,17]],null,'#078e9e',12);
          path([[x-9,-17],[x+8,0],[x-9,17]],null,j===Math.floor(w.age*8)%3?paper:'#c2ff53',7);
        }
      }
      g.restore();
    }
    function drawDuck(d,t) {
      const scale=sizeAt(d.x);
      const x=d.x-38*scale,y=d.y+30*scale;
      if(d.boost>0){
        g.save();g.globalAlpha=d.boost;
        for(let i=0;i<5;i++){
          const v=y-7-i*8*scale;
          path([[x-24*scale,v],[x-(77+19*Math.sin(i+t*16))*scale,v]],null,i%2?paper:'#cbff56',3);
        }
        g.restore();
      }
      const rendered=Math.max(scale,.15*ease(t/3));
      g.save();g.translate(x,y-28*scale-d.z*Math.min(scale,1));g.rotate(d.angle);g.scale(rendered,rendered);
      g.drawImage(d.tile,-46,-43,92,80);g.restore();
      spray(x,y,scale,t,d.a);
      if(d.splash>0){
        g.save();g.globalAlpha=d.splash;
        const r=(70-27*d.splash)*scale;
        oval(x,y,r,12*scale,null,paper,3);oval(x,y,r+9,17*scale,null,'#acffff',2);
        g.restore();
      }
      if(d.tumble>0){
        const sy=y-67*scale-d.z*Math.min(1,scale);
        for(let j=0;j<3;j++){
          const u=t*9+j*TAU/3;
          g.save();g.translate(x+24*scale*Math.cos(u),sy+8*scale*Math.sin(u));
          g.rotate(t*5);g.globalAlpha=clamp(d.tumble*5);
          const star=[];
          for(let k=0;k<=10;k++){
            const r=(k%2?4:9)*scale;
            star.push([Math.cos(k*TAU/10)*r,Math.sin(k*TAU/10)*r]);
          }
          path(star,'#ffdf39','#b6741e',1);g.restore();
        }
      }
    }
    function podium(t) {
      const fade=ease((t-.15)/.65);
      if(!fade)return;
      g.save();g.globalAlpha=fade;
      g.fillStyle='rgba(2,45,78,.47)';g.fillRect(0,0,W,H);
      const mid=N===2?285:400;
      for(let i=leaders.length-1;i>=0;i--){
        const p=leaders[i],lift=1-ease((t-.15-i*.085)/.68);
        const x=mid+[0,N===2?230:-220,220][i],y=326+94*(i?1:0)+(i===2?30:0)+300*lift;
        const col=['#ffd650','#d3e4f8','#ffb887'][i],low=['#ef8824','#749bca','#c76a44'][i];
        box(x-100,y,200,340,18,shade(y,646,col,low),ink,3);
        box(x-100,y,200,22,11,paper,ink,3);
        oval(x,y+69,32,32,ink);word(String(i+1),x,y+72,39,col);
        const s=i?1.75:2.35;
        g.drawImage(p.tile,x-s*46,y-s*71,s*92,s*80);
        drawTag(p,x,y+128,false,false,true);
      }
      box(243,60,314,60,30,ink);word(lang==='ko'?'결승선 통과!':tr('Race complete!'),400,92,31,paper,282);
      for(const p of celebrate){
        const x=p.x+12*Math.sin(t*6+p.a),y=(p.y+140*t*p.z)%640;
        if(y>345&&y<607&&x>80&&x<720)continue;
        g.save();g.translate(x,y);g.rotate(p.a+7*t);box(-3,-7,6,14,2,p.c);g.restore();
      }
      g.restore();
    }
    return {
      step,arrivals,bodies:ducks,
      get progress(){return progress},
      get time(){return tick/120},
      get done(){return endTime!==null&&tick*stepTime-endTime>=1.6},
      draw(ctx) {
        const t=tick*stepTime;
        g=ctx;g.save();g.lineJoin='round';g.lineCap='round';g.imageSmoothingEnabled=true;
        g.imageSmoothingQuality='high';
        water(t);
        for(const w of waves)drawWave(w);
        const anchor=cols>1?Math.min(...ducks.map(d=>d.x)):0;
        for(const d of ducks){
          const size=sizeAt(d.x);
          const left=cols>1?anchor-78*scale-39-(d.lane%cols)*70:d.x-79*scale;
          if(cols>1||d.x>378)path([[left,d.home],[d.x-64*size,d.y]],null,'#edffffd6',1.5);
          wake(d.x-38*size,d.y+30*size,size,t,d.a);
    }
        for(const d of ducks)drawDuck(d,t);
        for(const p of drops){
          g.save();g.globalAlpha=clamp(p.life*5);
          oval(p.x,p.y,p.r*.67,p.r,'#efffff','#9df7ff',.8,Math.atan2(-p.vx,p.vy));g.restore();
        }
        for(const d of ducks){
          const x=d.x-38*scale, finished=d.finish!==null;
          if(!dense)drawTag(d,Math.max(125,x-41*scale),d.home,false,finished);
          else {
            const slot=d.lane%cols;
            const labelX=Math.max(38,(cols>1?anchor-38*scale:x)-40*scale-39-slot*70);
            drawTag(d,labelX,d.home,true,finished);
          }
        }
        for(const p of leaders){
          const f=(t-p.finish)/.75;
          if(f<0||f>1)continue;
          g.save();g.globalAlpha=1-f;
          for(let j=0;j<16;j++){
            const a=j*2.4,r=(20+f*65)*(.8+.25*Math.sin(j));
            oval(line+Math.cos(a)*r,p.y+Math.sin(a)*r+f*f*16,3,6,palette[j%7],null,0,a);
          }
          g.restore();
        }
        if(endTime!==null)podium(t-endTime);
        g.restore();
      }
    };
  };
})();
