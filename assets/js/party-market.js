/* Full stalls act as springboards. Teams are assigned at the actual crossing. */
(() => {
  'use strict';
  window.PartyGames = window.PartyGames || {};
  window.PartyGames.market = ({entries, capacities, count, teams, lang, seed}) => {
    const W=800, H=640, n=entries.length, tau=2*Math.PI, ink='#211634', cream='#fff6dc';
    const stallWidth=764/count, center=i=>18+stallWidth*(i+.5);
    const tones=['#fa5344','#ac69ed','#ffad22','#14b9b7','#f26ca4'];
    const shadows=['#be303a','#6739ae','#e77319','#187c88','#bb447b'];
    const crowd=n>10, rows=crowd?Math.ceil(n/15):1, cols=Math.ceil(n/rows);
    const r=n>30?10:n>10?12:16;
    let rng=(Number(seed)>>>0)||147;
    const rnd=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);
    const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
    const fade=(v)=>{const p=clamp(v);return p*p*(3-2*p)};
    const skyStars=Array.from({length:68},()=>[rnd()*800,rnd()*423,1+rnd()*2,rnd()*tau]);
    const blocks=Array.from({length:23},(_,i)=>[i*38-12,200+rnd()*140,40+rnd()*35]);
    const pins=Array.from({length:3},(_,i)=>Array.from({length:i%2?9:10},(_,j)=>[76+(i%2)*36+72*j,176+56*i]));
    const positions=new Map(entries.map((entry,i)=>{
      const row=Math.floor(i/cols), size=Math.min(cols,n-row*cols);
      const w=Math.min(crowd?83:132,720/cols);
      return [entry.id,[400+(i%cols-(size-1)/2)*w,crowd?135-(rows-row-1)*25:97,w]];
    }));
    const racers=entries.map((entry,i)=>{const start=positions.get(entry.id);return {entry,i,start,x:start[0],y:start[1],r,launch:.45}});
    const sim=PartyPhysics.drop({entries,seed,count,capacities,bodies:racers,market:true,pegs:pins.flat().map(([x,y])=>({x,y,r:8.4}))});
    const members=sim.members;
    let c;
    const fill=(color,stroke,width=2)=>{
      if(color){c.fillStyle=color;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
    };
    const rect=(x,y,w,h,rad,color,stroke,width)=>{
      c.beginPath();c.roundRect(x,y,w,h,rad);fill(color,stroke,width);
    };
    const oval=(x,y,rx,ry,color,stroke,width)=>{
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);fill(color,stroke,width);
    };
    const dot=(x,y,r,color,stroke,width)=>oval(x,y,r,r,color,stroke,width);
    const line=(x,y,a,b,color,width)=>{
      c.beginPath();c.moveTo(x,y);c.lineTo(a,b);fill(null,color,width);
    };
    const poly=(points,color,stroke,width)=>{
      c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(pt=>c.lineTo(...pt));c.closePath();fill(color,stroke,width);
    };
    const vertical=(y,y2,colors)=>{
      const g=c.createLinearGradient(0,y,0,y2);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    };
    const glow=(x,y,size,color)=>{
      const g=c.createRadialGradient(x,y,0,x,y,size);
      g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(x,y,size,g);
    };
    const sparkle=(x,y,d,color)=>{
      poly([[x,y-d],[x+d*.24,y-d*.22],[x+d*.74,y],[x+d*.24,y+d*.22],[x,y+d],[x-d*.24,y+d*.22],[x-d*.74,y],[x-d*.24,y-d*.22]],color);
    };
    const font=(size,weight=800)=>{c.font=weight+' '+size+'px "Pretendard Variable", system-ui, sans-serif'};
    function text(value,x,y,max,size,color,weight=800){
      font(size,weight);
      let str=String(value);
      if(c.measureText(str).width>max){
        const chars=Array.from(str).slice(0,24);
        while(chars.length>1 && c.measureText(chars.join('')+'…').width>max)chars.pop();
        str=chars.join('')+'…';
      }
      c.fillStyle=color;c.fillText(str,x,y,max);
    }
    function smile(x,y,w=1){
      c.save();c.translate(x,y);c.scale(w,w);
      oval(-6,-1,1.65,2.45,ink);oval(6,-1,1.65,2.45,ink);
      oval(-10,2,2.5,1.6,'#ff8279');oval(10,2,2.5,1.6,'#ff8279');
      c.beginPath();c.moveTo(-2,1);c.quadraticCurveTo(0,5,2,1);fill(null,ink,1.6);
      c.restore();
    }
    function lantern(x,y,s,t){
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(.095*Math.sin(t*2+x));
      line(0,0,0,14,ink,2);
      glow(0,25,46,'#ff74336b');rect(-8,5,16,5,2,ink);
      rect(-15,9,30,30,11,'#fb4841',ink,2.5);
      oval(-1,24,10,14,'#ff8b39');oval(-2,24,7,13,'#ffd16a');
      for(let j=0;j<4;j++)line(-13,15+j*6,13,15+j*6,'#d8363a66',1.7);
      rect(-8,38,16,5,2,ink);dot(0,45,2.6,'#ffdc83');
      poly([[-1,48],[1,48],[3,55],[-3,55]],'#fc544a');
      c.restore();
    }
    function backdrop(t){
      c.fillStyle=vertical(0,480,['#161434','#30225e','#594193','#fa877e']);c.fillRect(0,0,W,H);
      for(const [x,y,d,p] of skyStars){
        const k=.65+.35*Math.cos(t*2.8+p);
        c.globalAlpha=k;if(d>2.55)sparkle(x,y,d*2.1,'#ffe6a6');else dot(x,y,d*.61,'#c8bffc');
      }
      c.globalAlpha=1;
      glow(688,164,100,'#ffd17740');dot(688,164,29,'#fff0b4');dot(676,155,27,'#412f73');
      for(const [x,y,w] of blocks){
        rect(x,y,w,490-y,2,'#38285c75');
        rect(x+9,y-6,14,7,1,'#38285c75');
        for(let k=0;k<6;k++)for(let j=0;j<3;j++){
          if(Math.cos(x+k*7+j*4)>.28)rect(x+6+j*11,y+9+17*k,5,8,1,'#ffbda862');
        }
      }
      for(const side of [0,1]){
        c.save();if(side){c.translate(W,0);c.scale(-1,1)}
        for(let j=0;j<3;j++){
          const x=j*46-50,y=235+j*77;
          rect(x,y,94,480-y,0,'#221e49');
          for(let k=0;k<3;k++){
            const px=x+17+24*k;
            rect(px,y+17,15,33,2,(k+j+side)%3?'#fb815c':'#ffc676');
            line(px+7,y+18,px+7,y+48,'#552545',2);
            line(px,y+31,px+15,y+31,'#552545',2);
          }
          rect(x,y+57,93,5,1,'#913967');
          poly([[x-4,y],[x+10,y-20],[x+75,y-20],[x+97,y-2],[x+100,y-5],[x+95,y+5],[x,y+5]],'#3a2860',ink,3);
          line(x+2,y,x+92,y,'#995185',2);
        }
        c.restore();
      }
      const top=rows===4?-11:rows===3?-6:0;
      for(let j=0;j<4;j++){
        const curve=x=>-9+top+31*Math.sin(Math.PI*x/200);
        c.beginPath();for(let i=0;i<=200;i+=4)c.lineTo(200*j+i,curve(i));fill(null,'#100f2b',3);
        for(let i=20;i<200;i+=20){
          const x=200*j+i,y=curve(i);
          if(i===60||i===140)lantern(x,y,rows===4?.57:.86,t);
          else{glow(x,y+4,12,'#ffb34477');dot(x,y+4,3.4,i%40?'#fff0ad':'#ffac68')}
        }
      }
      for(const x of [21,779]){
        line(x,0,x,195,ink,3);
        [46,125,203].forEach((y,i)=>lantern(x,y,i===1?1.17:1,t));
      }
    }
    function peg(x,y){
      dot(x,y+3,9,'#1a12357d');
      dot(x,y,8.4,'#fdbf50',ink,2.3);
      dot(x,y-1,6.1,'#ffe68d');dot(x-1.4,y-2.5,3.1,'#fff9dd');
    }
    function food(type,x,y,s,t){
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(.06*Math.sin(2.8*t+type));
      if(type===0){
        for(let k=0;k<3;k++){
          c.save();c.translate(-11+k*11,-6);c.rotate((k-1)*.44+.28);
          rect(-5,-12,10,24,5,'#ff6333',ink,2);line(-2,-8,-2,-3,'#ffce78',2);c.restore();
        }
        poly([[-21,-4],[21,-4],[15,12],[9,17],[-10,17],[-16,12]],'#fff6da',ink,2.8);
        rect(-22,-6,44,6,3,'#ff514a',ink,2.4);smile(0,7,.95);
      }else if(type===1){
        oval(0,8,23,9,'#fff7e8',ink,2);
        for(let k=0;k<3;k++){
          const u=(k-1)*13,v=k===1?-6:4;
          dot(u,v,10,'#57314e',ink,2.2);dot(u,v,7,'#bd8490');dot(u-3,v-3,2,'#ffe2b4');dot(u+2,v+2,1.3,'#663b64');
        }
        line(-4,-15,5,-20,'#57c17b',3);line(4,-13,10,-18,'#4aad73',3);
        smile(0,-4,.68);
      }else if(type===2){
        c.rotate(.38);
        poly([[-7,-9],[-13,-21],[-4,-20],[1,-15],[9,-21],[12,-15],[4,-7]],'#ff7447',ink,2.3);
        c.beginPath();c.moveTo(-10,-9);c.quadraticCurveTo(-20,-5,-14,0);c.bezierCurveTo(-24,14,-7,23,8,17);
        c.quadraticCurveTo(22,13,14,5);c.quadraticCurveTo(20,0,12,-5);c.quadraticCurveTo(11,-15,-10,-9);fill('#ffb32d',ink,2.5);
        dot(-7,-5,4,'#ffdd67');dot(8,-4,2,'#ffe796');smile(0,6,1);
      }else if(type===3){
        c.rotate(.38);line(0,-19,0,23,ink,5);line(0,-19,0,23,'#be6e32',2.5);
        for(let k=0;k<3;k++){
          const v=-12+k*11;
          rect(-15+(k%2)*2,v-5,29,12,6,'#f1b25f',ink,2.3);
          line(-8,v-2,-2,v-2,'#ffda8d',2.4);
        }
        smile(1,0,.88);
      }else{
        oval(0,1,19,19,'#e89232',ink,2.5);oval(0,-2,17.5,15.4,'#ffca5a');
        oval(-4,-8,8,4,'#e69334');oval(5,10,5,2.6,'#e69334');dot(8,-7,3,'#e69334');
        smile(0,1,1.06);
      }
      c.restore();
    }
    function kitty(x,y,t,i){
      c.save();c.translate(x,y+2.2*Math.sin(t*3+i));
      const a=i%2?'#ffe5b1':'#fff4df';
      c.beginPath();c.moveTo(-21,12);c.quadraticCurveTo(-26,6,-20,-6);
      c.lineTo(-19,-20);c.quadraticCurveTo(-18,-24,-8,-15);c.quadraticCurveTo(0,-17,8,-15);
      c.quadraticCurveTo(18,-24,19,-20);c.lineTo(20,-7);c.quadraticCurveTo(26,11,18,14);c.closePath();fill(a,ink,2.6);
      poly([[-17,-17],[-12,-13],[-17,-12]],'#ff8774');poly([[17,-17],[12,-13],[17,-12]],'#ff8774');
      rect(-21,-11,42,6,2,tones[i],ink,1.7);dot(0,-8,2.2,'white');
      smile(0,3,1.28);
      oval(-18,13,6,4.5,a,ink,2);
      oval(19,10+3*Math.sin(t*6+i),6,7,a,ink,2);
      c.restore();
    }
    function stall(i,t){
      const w=stallWidth-8, x=center(i), a=x-w/2, b=x+w/2;
      const team=members[i], landed=team.filter(m=>m.arrival<=t);
      const last=landed[landed.length-1];
      const fillRatio=landed.length/Math.max(capacities[i],1);
      const age=last?t-last.arrival:100;
      const shutter=fillRatio===1?fade((age-.17)/.52):0;
      const pulse=Math.sin(Math.min(1,age/.38)*Math.PI);
      const color=tones[i], shade=shadows[i];
      // Lit shop window and serving counter.
      rect(a+4,504,w-8,128,6,shade,ink,4);
      rect(a+12,531,w-24,68,1,vertical(531,597,['#e36735','#ffc865','#fff2ab']),ink,3);
      line(a+12,562,b-12,562,'#b55234',4);
      for(let k=0;k<Math.floor((w-36)/17);k++){
        const px=a+20+k*17;
        rect(px,548,7,12,2,k%2?'#fff6c0':'#e88934','#b45125',1);
        line(px+3.5,546,px+3.5,544,'#a94d34',4);
      }
      const cat=a+14+(w-28)*.25;
      kitty(cat,578,t,i);
      const badge=b-16-(w-32)*.23;
      rect(badge-24,562,48,29,7,ink,'#fff4ce',1.7);
      text(landed.length+' / '+capacities[i],badge,577,42,15,'#fff3c2',850);
      rect(a+1,594,w-2,10,3,'#ffcc7a',ink,3);
      rect(a+6,605,w-12,22,2,color);
      rect(a+15,611,w-30,8,4,shade);
      if(landed.length)rect(a+15,611,(w-30)*fillRatio,8,4,cream);
      if(shutter>0){
        c.save();c.beginPath();c.rect(a+10,530,w-20,73);c.clip();
        const y=530-71*(1-shutter);
        rect(a+11,y,w-22,70,0,shade,ink,2.5);
        for(let j=0;j<6;j++)line(a+13,y+j*11,b-13,y+j*11,color,2);
        rect(a+10,y+65,w-20,6,2,color,ink,2);
        c.restore();
      }
      if(shutter>.91){
        const message=lang==='ko'?landed.length+'명 완료':landed.length+' / '+capacities[i];
        const bw=Math.min(119,w-34);
        rect(x-bw/2,553,bw,34,9,cream,ink,3);
        dot(x-bw/2+17,570,10,'#23896d');
        line(x-bw/2+12,570,x-bw/2+16,574,'white',2.4);
        line(x-bw/2+16,574,x-bw/2+22,566,'white',2.4);
        text(message,x+11,571,bw-39,17,ink);
      }
      // Candy-striped eaves with scalloped fabric.
      const stripes=(count===2?13:count===3?9:7), sw=w/stripes;
      for(let k=0;k<stripes;k++){
        const light=k%2, xl=a+sw*k;
        const topL=a+12+(w-24)*k/stripes, topR=a+12+(w-24)*(k+1)/stripes;
        c.beginPath();c.moveTo(topL,496);c.lineTo(topR,496);c.lineTo(xl+sw,527);
        c.lineTo(xl+sw,531);c.bezierCurveTo(xl+sw,546,xl,546,xl,531);c.lineTo(xl,527);c.closePath();
        fill(light?'#f7dca9':shade,ink,2.2);
        poly([[topL+1,496],[topR-1,496],[xl+sw-1,526],[xl+1,526]],light?cream:color);
        line(xl+2,527,xl+sw-2,527,ink,1.6);
      }
      // Enamel sign above each awning.
      c.save();c.translate(0,5*pulse);
      const signW=Math.min(w-12,225), wide=signW>151;
      const side=wide?38:26;
      rect(x-signW/2,448,signW,52,14,shade,ink,3.4);
      rect(x-signW/2+4,451,signW-8,43,10,cream,ink,2);
      food(i,x-signW/2+side,472,wide?1.17:.83,t);
      text(teams[i],x+side*.63,474,signW-side*2-9,lang==='ko'?(wide?25:21):(wide?20:(i===0?12.5:15)),ink,900);
      if(wide)for(const off of [-1,1])dot(x+off*(signW/2-11),472,2.5,shade);
      c.restore();
      if(last&&age<1){
        const alpha=1-fade((age-.73)/.27), py=431-7*fade(age/.3);
        c.save();c.globalAlpha=alpha;
        rect(x-w*.41,py-15,w*.82,30,15,ink,color,2.7);
        text(last.entry.name,x,py+1,w*.82-14,17,'white');
        c.restore();
      }
    }
    function bead(x,y,r,color){
      dot(x,y+2,r+1,ink);
      dot(x,y,r,color,ink,Math.max(1.5,r*.165));
      const g=vertical(y-r,y+r,['#ffffff7a','#ffffff00','#13073848']);
      dot(x,y,r-.8,g);
      c.beginPath();c.arc(x,y,r*.62,3.72,4.68);fill(null,'#ffffffbb',r*.18);
      dot(x+r*.47,y+r*.35,r*.117,'#ffffffa0');
    }
    function parked(ball,t){
      const [x,y,w]=ball.start, {color,name}=ball.entry;
      if(crowd){
        const size=Math.min(w-3,80);
        rect(x-size/2,y-11,size,22,10,ink,color,1.55);
        bead(x-size/2+9,y,6,color);
        text(name,x+7,y+.8,size-21,Math.min(13,(size-21)/3),'#fff5ee',800);
      }else{
        const yy=y+2.4*Math.sin(t*2.2+ball.i*.71), width=Math.min(w-5,115);
        bead(x,yy,r+1,color);
        rect(x-width/2,yy+23,width,26,13,ink,color,2);
        text(name,x,yy+37,width-10,17,'white');
      }
    }
    function burst(x,y,age,color,amount,travel,speed){
      if(age<0||age>speed)return;
      const u=age/speed;
      c.save();c.globalAlpha=1-fade(u);
      for(let k=0;k<amount;k++){
        const a=tau*k/amount+u*.15, h=travel*(.33+.85*(1-(1-u)**2))*(k%2?1:.72);
        sparkle(x+Math.cos(a)*h,y+Math.sin(a)*h+u*u*16,5.4-2*u,k%3?color:cream);
      }
      c.restore();
    }
    function airborne(ball,t,labels,blocked){
      const age=t-ball.launch;
      const {x,y}=ball,{color,name}=ball.entry;
      c.save();ball.trail.forEach(([u,v],i)=>{c.globalAlpha=.32-i*.05;dot(u,v,r*(1-i*.13),color)});c.restore();
      const squash=.16*(1-fade((t-ball.hit)/.13));
      if(t-(ball.blast??-2)<.4)burst(x,y,t-ball.blast,'#ffd175',10,35,.45);
      c.save();c.translate(x,y+r*squash);c.scale(1+squash,1-squash);bead(0,0,r,color);c.restore();
      if(y>450)return;
      const size=n>32?13:16;
      font(size);const w=clamp(c.measureText(String(name)).width+18,40,n>32?86:116);
      // Keep tags clear of other names and the arrival marquee.
      const cx=clamp(x,w/2+5,W-5-w/2);
      const above=y-r-17, below=y+r+17;
      const conflict=(a,b)=>b<12||b>433||a<w/2+2||a>W-w/2-2||
        blocked.some(l=>Math.abs(l[0]-a)<(l[2]+w)/2+2&&Math.abs(l[1]-b)<24);
      const side=w/2+r+5;
      const point=[[cx,above],[cx,below],[cx-side,y],[cx+side,y]].find(([a,b])=>!conflict(a,b));
      if(!point)return;
      blocked.push([...point,w]);labels.push([...point,w,name,color,size]);
    }
    function fireworks(t,x,y,size,color){
      if(t<0||t>=1.85)return;
      const p=clamp(t/1.85);
      c.save();c.globalAlpha=1-fade((p-.46)/.5);
      for(let j=0;j<28;j++){
        const angle=j*tau/28, dx=Math.cos(angle),dy=Math.sin(angle);
        const d=size*(j%2===0?.68:1)*(1-(1-p)**3);
        const h=60*p*p;
        line(x+dx*d*.8,y+dy*d*.8+h,x+dx*d,y+dy*d+h,j%3?color:cream,j%3?2.8:1.8);
        dot(x+dx*d,y+dy*d+h,2.6,cream);
      }
      c.restore();
    }
    function draw(ctx,t){
      c=ctx;t=sim.time;
      c.save();c.lineJoin='round';c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
      backdrop(t);
      const finale=t-sim.closedAt;
      fireworks(finale,177,121,97,'#ff9392');
      fireworks(finale-.21,604,165,114,'#fed06b');
      fireworks(finale-.48,415,77,77,'#64effb');
      if(t<10)for(const row of pins)for(const [x,y] of row)peg(x,y);
      rect(0,451,800,189,0,'#231734');
      for(const [i,{rails}] of sim.chutes.entries()){
        for(const [x,y,X,Y] of rails){
          line(x,y,X,Y,ink,17);
          line(x,y,X,Y,tones[i],11);
          line(x,y,X,Y,cream,3);
        }
      }
      const labels=[], blocked=[];
      for(const ball of racers){
        if(t<=ball.launch){
          parked(ball,t);
          const [x,y,w]=ball.start;
          blocked.push([x,crowd?y:y+36,w-3]);
        }else if(t>=ball.arrival&&t-ball.arrival<1){
          blocked.push([center(ball.lane),424,(stallWidth-8)*.82]);
        }
      }
      for(const ball of racers){
        if(t>ball.launch&&t<ball.arrival)airborne(ball,t,labels,blocked);
      }
      for(const [x,y,w,name,color,size] of labels){
        rect(x-w/2,y-11,w,22,11,'#1a1237f7',color,2);
        text(name,x,y+.5,w-9,size,'white');
      }
      for(let i=0;i<count;i++){
        stall(i,t);
        const lane=members[i];
        for(const ball of lane)burst(center(i),455,t-ball.arrival,tones[i],13,58,.52);
      }
      c.restore();
    }
    sim.draw=draw;return sim;
  };
})();
