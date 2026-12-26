/* Wobble Bridge — 120 Hz world-space simulation. Painting never consumes the simulation RNG. */
(() => {
  'use strict';
  window.PartyGames = window.PartyGames || {};
  window.PartyGames.bridge = ({entries, lang, seed}) => {
    const ko = lang === 'ko', n = entries.length, dt = 1 / 120, finish = 1510;
    const tau = Math.PI * 2, gravity = 1060;
    const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(v, max));
    const ease = v => (v = clamp(v), v * v * (3 - 2 * v));
    let state = seed >>> 0;
    const rand = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296);
    const gaps = [[214, 290], [738, 849], [1116, 1195]];
    const paddles = [430, 976], springs = [673, 1290];
    const arrivals = [], effects = [];
    let tick = 0, time = 0, leader = 0, endTime = Infinity, zoom = 1, offset = 0;
    const gridCols = n <= 4 ? 1 : n <= 12 ? 2 : n <= 24 ? 3 : n <= 40 ? 4 : 5;
    const gridRows = Math.ceil(n / gridCols);
    const size = n <= 8 ? 19 : n <= 12 ? 16 : n <= 24 ? 13 : n <= 40 ? 10 : 8.5;
    const crossing = x => gaps.find(([a, b]) => x > a && x < b);
    const depth = (x, lane) => 205 + 211 * lane + Math.sin(x / 87 - time * 2) * 7
      + Math.sin(x / 48 + time * 2.8) * 4 + 10 * Math.sin(x * .011 + time * 3) * (lane - .5);
    const surface = (x, lane) => 487 + lane * 76 + 6 * Math.sin(3 * time + x / 70);
    const blade = (k, sign) => {
      const angle = time * (k ? -3.15 : 2.85) + k * 1.5;
      return {x: paddles[k] + sign * 77 * Math.cos(angle), lane: .5 + sign * .405 * Math.sin(angle)};
    };
    const bodies = entries.map((entry, index) => {
      const lane = ((index % gridRows) + .5) / gridRows;
      return {
        entry, index, lane, x: 0, y: depth(0, lane), z: 0, speed: 0, thrust: 103 + rand() * 54,
        vz: 0, vy: 0, shift: rand() - .5, next: .3 + rand() * .6, phase: rand() * tau,
        airborne: false, wet: false, landed: -1, boost: 0, flip: 0, roll: 0,
        stun: 0, bump: 0, tried: -1, launched: -1, hit: -1, rank: 0,
        start: -(gridCols - 1 - Math.floor(index / gridRows)) * (gridCols > 1 ? 122 / (gridCols - 1) : 0) - 13
      };
    });
    const emit = (b, type) => effects.push({x: b.x, y: b.y, type, at: time, tint: b.entry.color});
    function leap(b, velocity, spin) {
      b.airborne = true; b.vz = velocity; b.roll = spin;
    }
    function update(b) {
      const prevX = b.x, prevZ = b.z;
      if (b.rank) {
        // Clear the line and gather on the meadow in the order of arrival.
        const col = Math.floor((b.rank - 1) / gridRows);
        const row = (b.rank - 1) % gridRows;
        const goal = 185 - col * Math.min(120, 150 / Math.max(1,gridCols - 1));
        b.speed = (finish + goal - b.x) * 5.6;
        b.x += b.speed * dt;
        b.lane += ((row + .5) / gridRows - b.lane) * .052;
        b.y = 183 + b.lane * 248;
        return;
      }
      // Independent stride changes and lateral drift, with mild drafting for trailing runners.
      if (time >= b.next) {
        b.thrust = 96 + rand() * 76;
        b.next = time + .32 + rand() * .64;
        b.shift = (rand() - .5) * .68;
      }
      b.vy += (b.shift + (.5 - b.lane) * .25 - b.vy) * .045;
      b.lane = clamp(b.lane + b.vy * dt, .045, .955);
      b.stun = Math.max(0, b.stun - dt); b.boost = Math.max(0, b.boost - dt);
      const draft = Math.min(32, Math.max(0, leader - b.x - 86) * .14);
      const thrust = b.stun > 0 ? 22 : b.thrust + draft + (b.boost ? 114 : 0);
      b.speed += (thrust - b.speed) * (b.wet ? .012 : b.airborne ? .018 : .043);
      b.x += b.speed * dt;
      b.phase += Math.max(5, b.speed * .15) * dt;
      const floorY = depth(b.x, b.lane);
      if (!b.airborne) {
        for (const [k, [a]] of gaps.entries()) {
          if (b.tried < k && b.x >= a - 19 && b.x < a) {
            b.tried = k;
            leap(b, 265 + rand() * 177, (rand() - .5) * 3);
          }
        }
        for (const [k, pad] of springs.entries()) {
          if (b.launched < k && b.x > pad && b.x < pad + 38) {
            b.launched = k;
            b.speed += 25 + rand() * 62;
            b.boost = .16 + rand() * .36;
            leap(b, 345 + rand() * 84, 7.7);
            emit(b, 'spring');
          }
        }
        if (!b.airborne && crossing(b.x)) leap(b, 0, 5);
      }
      for (let k = 0; k < paddles.length; k++) {
        if (b.hit >= k || Math.abs(b.x - paddles[k]) > 106 || b.z < -5 || b.z > 34) continue;
        for (const sign of [-1, 1]) {
          const tip = blade(k, sign);
          if (Math.hypot(b.x - tip.x, 211 * (b.lane - tip.lane)) >= 23 + size * .67) continue;
          b.hit = k;
          const fling = (k ? 1 : -1) * (tip.lane - .5) > 0;
          b.speed = fling ? 253 : -94; b.stun = fling ? 0 : .34;
          b.vy += b.lane > tip.lane ? .9 : -.9;
          leap(b, 258 + rand() * 73, fling ? 10 : -10); emit(b, 'bonk');
          break;
        }
      }
      if (b.airborne) {
        b.vz -= gravity * dt; b.z += b.vz * dt; b.flip += b.roll * dt;
        // Only descending crossings of the deck can land. Missing a plank
        // sends the runner below the bridge until the river spring launches it.
        if (prevZ >= 0 && b.z <= 0 && b.vz < 0 && !crossing(b.x)) {
          b.z = 0; b.vz = 0; b.airborne = false; b.wet = false;
          b.landed = time; b.flip = 0; b.roll = 0;
        } else if (b.z < 0 && b.vz < 0) {
          b.speed *= .948; b.roll = 6;
          const drop = surface(b.x, b.lane) - floorY;
          if (b.z <= -drop) {
            b.z = -drop; b.y = floorY + drop;
            b.wet = true; b.speed = 209 + rand() * 61; b.boost = .48;
            leap(b, Math.sqrt(2 * gravity * (drop + 70 + rand() * 35)), -7);
            b.splashes = (b.splashes || 0) + 1;
            emit(b, 'splash');
          }
        }
      }
      b.y = floorY - b.z;
      // Observe only the first crossing, even if a paddle later knocks the runner back.
      if (b.half === undefined && prevX < finish / 2 && b.x >= finish / 2) {
        b.half = (tick - 1 + (finish / 2 - prevX) / (b.x - prevX)) * dt;
      }
      if (prevX < finish && b.x >= finish) {
        const f = (finish - prevX) / (b.x - prevX);
        b.crossed = (tick - 1 + f) * dt;
      }
    }
    function step() {
      if (time >= endTime) return;
      time = ++tick * dt;
      // Soft shoulder-to-shoulder repulsion in the lane direction.
      for (let i = 0; i < n; i++) {
        const a = bodies[i];
        if (a.rank || a.airborne) continue;
        for (let j = i + 1; j < n; j++) {
          const b = bodies[j];
          if (b.rank || b.airborne || Math.abs(a.x - b.x) > size * 1.9) continue;
          const d = a.lane - b.lane;
          if (Math.abs(d) > size * .009) continue;
          const force = (d < 0 ? -1 : 1) * .022 * (1 - Math.abs(d) / (size * .009));
          a.vy += force; b.vy -= force;
        }
      }
      const fresh = [];
      for (const b of bodies) {
        update(b);
        if (!b.rank && b.crossed !== undefined) fresh.push(b);
      }
      fresh.sort((a, b) => a.crossed - b.crossed);
      for (const b of fresh) {
        arrivals.push({entry: b.entry, time: b.crossed, lane: 0});
        b.rank = arrivals.length;
        b.flip = 0; b.z = 0; b.airborne = false; b.wet = false; b.stun = 0;
        if (b.rank <= 3) emit(b, 'finish');
        if (b.rank === n) endTime = time + .94;
      }
      while (effects.length && time - effects[0].at > .88) effects.shift();
      let tail = finish;
      for (const b of bodies) {
        leader = Math.min(finish, Math.max(leader, b.x));
        tail = Math.min(tail, b.x);
      }
      zoom += (Math.min(1, 438 / Math.max(438, leader - tail)) - zoom) * .045;
      const runout = arrivals.length ? ease((time - arrivals[0].time)/.85) : 0;
      offset = clamp(leader - (398 - 68*runout) / zoom, 0, Math.max(0, finish - (502 - runout*172) / zoom));
    }

    // Illustration, in logical 800 × 640 stage pixels.
    const ink = '#222c46', dark = '#173951', white = '#fffdf2', red = '#fa5354', gold = '#ffcf36';
    const sx = x => 170 + (x - offset) * zoom;
    let c;
    const paint = (fill, stroke = ink, width = 3) => {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    };
    const box = (x,y,w,h,r,fill,edge=ink,width=3) => {
      c.beginPath(); c.roundRect(x,y,w,h,r); paint(fill,edge,width);
    };
    const oval = (x,y,w,h,fill,edge=ink,width=3) => {
      c.beginPath(); c.ellipse(x,y,w,h,0,0,tau); paint(fill,edge,width);
    };
    const dot = (x,y,r,fill,edge=ink,width=3) => oval(x,y,r,r,fill,edge,width);
    const poly = (pts,fill,edge=ink,width=3) => {
      c.beginPath(); c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
      if(fill)c.closePath(); paint(fill,edge,width);
    };
    const line = (x,y,u,v,color,w) => poly([x,y,u,v],null,color,w);
    function text(str,x,y,size,color=ink,max=740) {
      c.font='850 '+size+'px "Pretendard Variable", Pretendard, system-ui, sans-serif';
      c.fillStyle=color; c.fillText(str,x,y,max);
    }
    function sparkle(x,y,r,color) {
      poly([x,y-r,x+r*.23,y-r*.22,x+r*.8,y,x+r*.23,y+r*.23,x,y+r,x-r*.23,y+r*.23,x-r*.8,y,x-r*.23,y-r*.22],color,null);
    }
    function leaves(x,y,s,angle) {
      c.save(); c.translate(x,y); c.rotate(angle); c.scale(s,s);
      for(let k=0;k<6;k++){
        c.rotate(1.01);
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(24,-27,60,-8);c.quadraticCurveTo(24,15,0,0);
        paint(k%2?'#47bf78':'#218e6c','#155c58',2.5);
        line(8,0,41,-6,'#93d85f',2);
      }
      c.restore();
    }
    function scenery() {
      const sky=c.createLinearGradient(0,0,0,250);
      sky.addColorStop(0,'#5fcfff');sky.addColorStop(1,'#e8fcff');
      c.fillStyle=sky;c.fillRect(0,0,800,640);
      dot(673,73,39,'#ffdf5e','#fff3ab',8);
      for(let i=0;i<5;i++){
        const x=(i*247+1070-offset*.028)%1010-95,y=63+22*Math.sin(i*16);
        oval(x,y,42,20,white,null);dot(x+24,y-12,22,white,null);
        box(x-35,y-3,117,22,12,white,null);
      }
      for(let j=0;j<7;j++) {
        const x=j*183-137-offset*.105,y=84+31*Math.sin(7.5*j);
        poly([x-148,296,x-59,y+39,x-17,y+11,x,y-5,x+27,y+1,x+80,y+76,x+139,296],j%2?'#6dcab7':'#83d8bb',null);
        poly([x-32,y+23,x,y-5,x+27,y+1,x+79,y+76,x+25,y+36,x+10,y+56],'#b0ebbb',null);
      }
      const water=c.createLinearGradient(0,189,0,640);
      water.addColorStop(0,'#217da0');water.addColorStop(.68,'#1ac1d6');water.addColorStop(1,'#3edfd8');
      c.fillStyle=water;c.fillRect(0,193,800,447);
      for(let i=0;i<15;i++) {
        const x=i*92-85-offset*.31,y=126+Math.sin(i*59)*21;
        box(x,y,101,103,14,'#427f78','#376c70',2);
        for(let k=0;k<3;k++)oval(x+k*35,y,32,23,k%2?'#5db772':'#7ecb65',null);
        if(i%4===2) {
          box(x,y+2,72,117,6,'#aaf4ed',null);
          for(let j=0;j<5;j++) {
            const flow=(48*time+j*49)%72;
            line(x+8+j*14,y+5+flow,x+8+j*14,y+34+flow,white,5);
            dot(x+j*19,y+116,16,'#dbffff',null);
          }
        }
      }
      for(let i=0;i<95;i++){
        const x=((i*97+1200-offset*.58+time*26)%920)-60,y=233+((i*71)%410);
        line(x,y,x+13+(i%5)*9,y,i%4===0?'#c1fff1':'#5fe5df',2+i%3);
        if(i%9===0)sparkle(x+14,y-7,5+Math.sin(time*5+i)*3,white);
      }
      for(let i=0;i<8;i++){
        const x=(i*193+2480-offset*.65)%1544-127,y=570+23*Math.sin(i*8);
        oval(x,y+16,46,7,'#affff1',null);
        poly([x-32,y+13,x-24,y-11,x-9,y-20,x+16,y-17,x+33,y+11],'#598f91',dark,2);
        poly([x-25,y-10,x-9,y-21,x+17,y-17,x+6,y-7,x-12,y-2],'#9ccc95',null);
      }
    }
    function bank(x,left) {
      c.save(); c.translate(x,0); if(!left)c.scale(-1,1);
      box(-520,174,520,360,24,'#795a49',ink,4);
      for(let k=0;k<7;k++){
        const xx=-46-k*67;
        box(xx-38,431,73,96+(k%3)*12,14,'#987055',ink,3);
        poly([xx-30,463,xx-7,482,xx-7,519],null,'#734f4d',3);
        oval(xx,539+(k%3)*7,51,7,'#d7fff4',null);
      }
      box(-532,163,539,300,26,'#47a566',ink,4);
      box(-532,142,539,299,26,'#a1dd62',ink,4);
      for(let j=0;j<35;j++){
        const u=-14-(j*43)%477,v=162+(j*61)%262;
        poly([u-3,v,u,v+5,u+5,v-3],null,'#67b54a',3.2);
      }
      for(let i=0;i<4;i++)leaves(-62-i*98,451,.62,.51*i);
      c.restore();
    }
    function board(x,x2,pad) {
      const back=depth(x,-.085),front=depth(x,1.085),back2=depth(x2,-.085),front2=depth(x2,1.085);
      const a=sx(x), b=sx(x2), w=b-a;
      poly([a,front-3,b,front2-3,b,front2+16,a,front+16],'#955034',ink,2.6);
      poly([a,back,b,back2,b,front2,a,front],pad?'#ff9964':(Math.floor(x/30)%2?'#f3b863':'#ffcb78'),ink,2.6);
      line(a+4,back+8,a+4,front-8,'#ffe6a6',2);
      for(let j=0;j<4;j++){
        const tx=a+w*(.4+(j%2)*.31),ty=back+33+j*44;
        line(tx,ty,tx+1.2,ty+18+(j%3)*6,'#d89554',1.9);
      }
      for(const yy of [back+10,front-11])dot(a+w/2,yy,3.8,'#70473b','#693a2c',1.4);
    }
    function rope(x1,x2,y1,y2) {
      for (const [hue,width] of [[ink,7],['#e7ae60',3.5]]) {
        c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+42,x2,y2);paint(null,hue,width);
      }
    }
    function posts(front) {
      let prev;
      for(let x=12;x<=finish+6;x+=148){
        const xx=sx(x), y=depth(x,front?1.075:-.075);
        const h=front?26:61;
        if(prev && xx>-10 && prev.x<810)rope(prev.x,xx,prev.y,y-h);
        prev={x:xx,y:y-h};
        if(xx < -32 || xx > 832 || crossing(x)) continue;
        box(xx-7,y-h-14,14,h+19,5,'#bb763f',ink,2.5);
        oval(xx,y-h-11,8,4,'#ffcc83',ink,2.3);
        for(let k=0;k<2;k++)line(xx-8,y-h-2+k*5,xx+8,y-h-2+k*5,'#ffe497',3);
        if(!front)poly([xx+8,y-h-8,xx+38,y-h-3,xx+8,y-h+9],x%3?red:gold,ink,2);
      }
    }
    function sign(x,end) {
      if(x < -112 || x > 912)return;
      const y=135;
      box(x-7,y-40,14,105,4,'#ca7e43',ink,3);
      box(x-78,y-45,156,48,10,'#914534',ink,3);
      box(x-78,y-51,156,47,10,end?red:gold,ink,3.7);
      for(const sign of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(x+sign*(51+9*j)-4.5,y-41+i*9,9,9,0,(i+j)%2?ink:white,null);
      const marker=end?'FINISH':'START';
      text(window.partyT ? window.partyT(marker) : marker,x,y-27,22,end?white:ink,84);
    }
    function bridge() {
      for(const [a,b] of [[0,gaps[0][0]],[gaps[0][1],gaps[1][0]],[gaps[1][1],gaps[2][0]],[gaps[2][1],finish]]) {
        const total=Math.round((b-a)/30);
        for(let j=0;j<total;j++){
          const x=a+j*(b-a)/total;
          if(sx(x)<-46 || sx(x)>810)continue;
          board(x,x+(b-a)/total-.7,springs.some(s=>Math.abs(x-s)<17));
        }
      }
      for(const [a,b] of gaps){
        const x=sx((a+b)/2);
        if(x< -100||x>900)continue;
        for(let j=0;j<3;j++){
          const y=267+j*19+Math.sin(time*4)*4;
          poly([x-14,y,x,y+9,x+14,y],null,'#d5ffff',5.3);
        }
        oval(x,537,55*zoom,13,'#27a6b0',null);
        for(let j=0;j<3;j++)oval(x,529-j*6,23*zoom,9,'#c8edff',ink,2);
        const bob=6*Math.sin(time*6+a);
        oval(x,511+bob,41*zoom,15,red,ink,3.5);
        oval(x,505+bob,41*zoom,14,'#ff8266',ink,3);
        oval(x,504+bob,28*zoom,8,white,null);
        oval(x,504+bob,15*zoom,5,red,null);
      }
      for(const xx of springs){
        const x=sx(xx);
        if(x< -70 || x>870)continue;
        const y=depth(xx,0);
        box(x-6,y,45*zoom,212,8,'#128392',ink,3);
        box(x-6,y-5,45*zoom,210,8,'#39dbb2',ink,3);
        for(let j=0;j<6;j++)poly([x+6*zoom,y+10+j*32,x+24*zoom,y+21+j*32,x+6*zoom,y+32+j*32],null,white,5);
      }
      bank(sx(0),true);bank(sx(finish),false);
      posts(false);
      for(const x of [0,finish]){
        const u=sx(x);
        if(u< -20||u>820)continue;
        for(let i=0;i<18;i++)for(let j=0;j<2;j++)box(u+(j-1)*12,193+i*13,12.5,13.5,0,(j+i)%2?ink:white,null);
      }
      sign(sx(0)-59,false);sign(sx(finish)+30,true);
    }
    function spinner(k) {
      const x=sx(paddles[k]),y=depth(paddles[k],.5);
      if(x< -100||x>900)return;
      const a=blade(k,1),b=blade(k,-1);
      const ax=sx(a.x),ay=depth(a.x,a.lane),bx=sx(b.x),by=depth(b.x,b.lane);
      line(ax,ay,bx,by,'#90563470',21);
      line(ax,ay-19,bx,by-19,ink,18);
      line(ax,ay-19,bx,by-19,'#f58f3e',12);
      for(let j=0;j<=7;j++) {
        const u=j/8;
        line(ax+(bx-ax)*u,ay+(by-ay)*u-19,ax+(bx-ax)*(u+.03),ay+(by-ay)*(u+.03)-19,white,9);
      }
      for(const [xx,yy] of [[ax,ay],[bx,by]]){
        dot(xx,yy-19,20,red,ink,3.3);oval(xx-5,yy-27,7,4,'#ffbca2',null);
        poly([xx-7,yy-15,xx-3,yy-19,xx+2,yy-13,xx+7,yy-18],null,ink,2.6);
      }
      box(x-13,y-22,26,25,6,'#7582aa',ink,3);
      dot(x,y-23,18,gold,ink,3);
      text('!',x,y-21,24);
    }
    function screen(b) { return sx(b.x)+b.start*(1-ease(time/1.55)); }
    function runner(b) {
      const x=screen(b), y=b.y;
      if(x < -28 || x>828)return;
      const finished=b.rank>0;
      const hop=finished?Math.abs(Math.sin((time-b.crossed)*6))*6:0;
      const stride=b.airborne?1:Math.sin(b.phase)*Math.min(1,time*4);
      const hit=clamp(1-(time-b.landed)*7);
      const r=size*(1+hit*.13);
      c.save();c.translate(x,y-size*1.16-hop-Math.abs(stride)*3);
      c.rotate(b.flip+(finished?0:stride*.08+.05));c.scale(r/20,(1-hit*.18)*size/20);
      const outfit=b.entry.color;
      for(let d of [-1,1]){
        const a=d*stride;
        const py=20-Math.max(0,a)*5,px=d*7+a*8;
        line(d*6,11,px,py,ink,8);
        oval(px+2,py,6.5,4.6,white,ink,2.7);
      }
      const type=b.index%5;
      if(type===1)for(const d of [-1,1]) {
        oval(d*9,-22,6.5,13,outfit,ink,3);oval(d*9,-24,2.6,7,'#ffd5ba',null);
      }
      if(type===0)for(const d of [-1,1])poly([d*6,-16,d*16,-26,d*19,-7],outfit,ink,3);
      if(type===2||type===4)for(const d of [-1,1])dot(d*12,-15,7.4,type===2?ink:outfit,ink,2.8);
      if(type===3) {
        line(0,-14,0,-24,ink,3);dot(0,-26,5,gold,ink,2.5);
      }
      box(-17,-18,35,36,15,outfit,ink,3.2);
      line(-10,12,6,13,'#2822422b',4);
      oval(3,-1,14.5,11.5,'#fff0db',ink,2.3);
      for(const d of [-1,1]){
        const ex=4+d*6;
        if(b.stun>0) {
          line(ex-2,-6,ex+2,-2,ink,1.7);line(ex-2,-2,ex+2,-6,ink,1.7);
        }else oval(ex,-3,1.65,2.7,ink,null);
        oval(3+d*9,2,2.4,1.5,'#ff8e86',null);
        const handY=b.airborne||finished?-7:7+d*stride*6;
        line(d*13,6,d*21,handY,ink,7);dot(d*21,handY,4.9,outfit,ink,2.5);
      }
      if(b.airborne)oval(4,3,2.4,3,ink,null);
      else poly([1,2,4,4,7,2],null,ink,1.7);
      if(finished && b.rank === 1)poly([-12,-20,-14,-33,-5,-28,0,-36,7,-28,15,-33,12,-20],gold,ink,2.5);
      c.restore();
    }
    function tags(visible) {
      const boxes=[];
      const sorted=visible.slice().sort((a,b)=> (a.rank||999)-(b.rank||999)||b.x-a.x);
      for(const b of sorted){
        if((b.rank>3 && n>12) || (time<.4 && n>24))continue;
        const x=screen(b);
        const tiny=n>24;
        const font=tiny?11:n>12?12:14;
        const letters=Array.from(b.entry.name);
        let name=letters.length>8?letters.slice(0,7).join('')+'…':b.entry.name;
        if(b.rank)name='#'+b.rank+' '+name;
        c.font='850 '+font+'px "Pretendard Variable",sans-serif';
        const w=Math.min(tiny?42:n>12?50:76,Math.max(24,c.measureText(name).width+12)),h=font+6;
        const above=[x,b.y-size*2.9-h*.56-2-(b.rank?7:0)];
        const beside=[x+size*1.33+w*.5+3,b.y-size*1.2];
        const left=[x-size*1.33-w*.5-3,b.y-size*1.2];
        const options=time<.32||b.rank?[beside,above,left]:[above,beside,left];
        const spot=options.find(([u,v])=>{
          if(u-w/2<2||u+w/2>798||v<h/2+4||v>615||(v<70&&u>180&&u<620))return false;
          if(boxes.some(a=>Math.abs(u-a.x)<(w+a.w)/2+1&&Math.abs(v-a.y)<h+1))return false;
          return !visible.some(a=>a!==b&&Math.abs(u-screen(a))<size*1.02+w/2&&Math.abs(v-a.y+size*1.35)<size*1.19+h/2);
        });
        if(!spot)continue;
        const [cx,cy]=spot;
        if(spot!==above)line(x+Math.sign(cx-x)*size*.92,cy,cx,cy,ink,2.3);
        boxes.push({x:cx,y:cy,w});
        box(cx-w/2,cy-h/2,w,h,tiny?4:6,b.rank===1?gold:white,ink,tiny?1.2:1.8);
        text(name,cx,cy+.6,font,ink,w-6);
      }
    }
    function effect(e) {
      const f=(time-e.at)/.88,x=sx(e.x),y=e.y;
      c.save();c.globalAlpha=1-ease((f-.47)/.53);
      if(e.type==='splash') {
        if(n>20)c.globalAlpha*=.54;
        oval(x,y,16+f*71,5+f*16,null,white,4);
        for(let j=0;j<(n>20?4:11);j++){
          const xx=x+Math.cos(j*7)*f*105,yy=y-(65+j%4*27)*f*4*(1-f);
          oval(xx,yy,4,8,'#adffff',white,2);
        }
      } else if(e.type==='finish') {
        for(let j=0;j<28;j++){
          const a=j*2.4;
          box(x+Math.cos(a)*f*169,y-95-f*(154+86*Math.sin(a))+255*f*f,7,11,2,[gold,red,'#755cff',white][j%4],null);
        }
      } else if(f<.68) {
        for(let j=0;j<7;j++)sparkle(x+Math.cos(j)*74*f,y-21+Math.sin(j)*76*f,11*(1-f),white);
      }
      c.restore();
    }
    function map() {
      box(217,19,366,43,21,'#20324c',white,3);
      const u=243,w=315;
      line(u,40,u+w,40,'#728298',7);
      if(leader>0)line(u,40,u+w*leader/finish,40,gold,7);
      for(const gap of gaps)dot(u+(gap[0]+gap[1])/2/finish*w,40,4.2,'#77e8f8',ink,1);
      for(const b of bodies)dot(u+clamp(b.x/finish)*w,40,6,b.entry.color,white,1.4);
      line(558,29,558,51,white,2);
      poly([558,29,573,34,558,40],red,white,1.6);
    }
    function draw(ctx) {
      c=ctx;c.save();c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round';
      scenery();bridge();
      const visible=bodies.filter(b=>screen(b)>-24&&screen(b)<824).sort((a,b)=>a.y-b.y);
      for(const b of visible){
        if(b.z>=0&&!crossing(b.x))oval(screen(b),depth(b.x,b.lane),size*1.12,size*.28,'#4e2a3460',null);
        if(b.boost>0&&!b.rank)for(let j=0;j<3;j++)line(screen(b)-size,b.y-8-j*8,screen(b)-size-14-j*7,b.y-8-j*8,white,2.7);
      }
      for(let k=0;k<paddles.length;k++)spinner(k);
      for(const e of effects)effect(e);
      for(const b of visible)runner(b);
      posts(true);
      tags(visible);
      map();
      leaves(7,626,1.52,-.3);leaves(786,648,1.7,.62);
      c.restore();
    }
    return {step,draw,bodies,arrivals,get time(){return time;},get done(){return time>=endTime;},
      get progress(){return bodies.reduce((sum,b)=>sum+clamp(b.x/finish),0)/Math.max(n,1);}};
  };
})();
