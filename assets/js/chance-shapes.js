/* Lightweight, orthographic 3D for the two chance tools.
   The caller owns the results. This module only projects a pose. */
(function (root, factory) {
  'use strict';
  if (typeof module==='object' && module.exports) module.exports=factory();
  else root.RPObjects=factory();
}(typeof window==='undefined'?null:window, function () {
  'use strict';
  const PI=Math.PI,TAU=2*PI;
  // Screen x is right, y is down, positive z points to the viewer.
  const rot=(x,y,z)=>{
    const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
    return [[c*e,c*f,-d],[b*d*e-a*f,b*d*f+a*e,b*c],[a*d*e+b*f,a*d*f-b*e,a*c]];
  };
  const transform=(axes,p)=>axes[0].map((_,i)=>axes[0][i]*p[0]+axes[1][i]*p[1]+axes[2][i]*p[2]);
  const values=[[3,4],[5,2],[1,6]];
  const target=[[0,0],[0,0],[-PI/2,0],[0,-PI/2],[0,PI/2],[PI/2,0],[PI,0]];
  const pips=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  function axesAt(x,y,z){
    const view=rot(.45,-.335,.115);
    return rot(x,y,z).map(v=>transform(view,v));
  }
  function faceValue(axes){
    let idx=0;
    for(let i=1;i<3;i++)if(Math.abs(axes[i][2])>Math.abs(axes[idx][2]))idx=i;
    return values[idx][axes[idx][2]<0?1:0];
  }
  function pose(kind,value){
    return kind==='coin'?[0,value===2?PI:0,0]:[...target[value],0];
  }
  function ink(g,stops){
    stops.forEach((entry,i)=>{
      if(typeof entry==='string')g.addColorStop(i/(stops.length-1),entry);
      else g.addColorStop(entry[0],entry[1]);
    });
    return g;
  }
  function circle(c,x,y,r,fill,width,stroke){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function shade(c,s,h){
    c.save();c.scale(s,h);
    circle(c,0,0,1,ink(c.createRadialGradient(0,0,0,0,0,1),['#101b3b4d','#28304430','#3b416714','#2d325500']));
    c.restore();
  }
  // A die is a rounded box. Its orthographic silhouette is the convex hull
  // of eight inset corners plus a circular offset, including edge-on views.
  function hull(points){
    points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const side=arr=>{
      const out=[];
      for(const p of arr){
        while(out.length>1){
          const a=out[out.length-2],b=out[out.length-1];
          if((b[0]-a[0])*(p[1]-b[1])>(b[1]-a[1])*(p[0]-b[0]))break;
          out.pop();
        }
        out.push(p);
      }
      out.pop();return out;
    };
    return side(points).concat(side(points.reverse()));
  }
  function drawDie(c,angles){
    const axes=axesAt(...angles);
    const pts=[];
    for(let n=0;n<8;n++)pts.push(transform(axes,[(n & 1) ? .80 : -.80,(n & 2) ? .80 : -.80,(n & 4) ? .80 : -.80]));
    const contour=hull(pts);
    c.beginPath();contour.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.lineJoin='round';
    c.fillStyle=c.strokeStyle=ink(c.createLinearGradient(-.9,-1.15,.6,1.1),
      ['#f2f6fd','#e5ecf4','#cbd3e0','#aab5c6','#8997ab']);
    const bevel=c.strokeStyle;
    c.strokeStyle='#8796a970';c.lineWidth=.44;c.stroke();
    c.strokeStyle=bevel;c.lineWidth=.41;c.stroke();c.fill();
    const surfaces=axes.map((v,i)=>({i,flip:v[2]<0,depth:Math.abs(v[2])})).sort((a,b)=>a.depth-b.depth);
    for(const {i,flip,depth} of surfaces){
      if(depth<.025)continue;
      const [nx,ny]=axes[i].map(k=>flip?-k:k);
      const u=axes[(i+1)%3],v=axes[(i+2)%3];
      const value=values[i][flip?1:0];
      const lit=Math.min(1,Math.max(0,.24-.19*nx-.53*ny+.65*depth));
      const white=(base)=>'rgb('+(base+Math.floor(42*lit))+' '+(base+4+Math.floor(40*lit))+' '+(base+13+Math.floor(33*lit))+')';
      c.save();
      c.transform(u[0],u[1],v[0],v[1],nx,ny);
      const hi=ink(c.createLinearGradient(-.32,-1,.15,1.08),
        [white(211),white(207),white(202),white(191)]);
      c.beginPath();
      if(c.roundRect)c.roundRect(-.91,-.91,1.82,1.82,.192);
      else c.rect(-.87,-.87,1.74,1.74);
      c.fillStyle=hi;c.strokeStyle=hi;c.lineWidth=.11;c.stroke();c.fill();
      c.strokeStyle=depth>.7?'#ffffffce':'#ffffff55';c.lineWidth=.028;c.stroke();
      for(const pip of pips[value]){
        const x=(pip%3-1)*.547,y=(Math.floor(pip/3)-1)*.547;
        const r=value === 1 ? .237 : .148;
        const paint=ink(c.createLinearGradient(x,y-r,x+r*.2,y+r),
          value===1?['#8f292a','#cf433b','#f36a4f']:['#0a1021','#1c2b43','#3a4a62']);
        circle(c,x,y+.026,r+.014,'#ffffffb8');
        circle(c,x,y,r,paint,.012,'#13182a3b');
      }
      c.restore();
    }
  }
  // Paint the two engraved faces once per board, never per animation frame.
  function mint(label,reverse){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=768;
    const c=canvas.getContext('2d');c.setTransform(3,0,0,3,384,384);
    const sweep=(x,y,colors)=>ink(c.createLinearGradient(-x,-y,x,y),colors);
    const brass=sweep(76,103,['#a36a20','#fff0b4','#ffd677','#b97919','#ffd784','#b57524']);
    const edge=sweep(-105,113,['#a3691d','#ffe9a2','#ad711e','#fff3b8','#d49527']);
    circle(c,0,0,126,brass,2.3,'#85521b');
    circle(c,0,0,121,edge,2,'#fff1b6');
    circle(c,0,0,116.5,brass,1.6,'#ae7226');
    for(let k=0;k<76;k++){
      const x=108*Math.cos(TAU*k/76),y=108*Math.sin(TAU*k/76);
      circle(c,x,y+1,2.1,'#ffefa6');
      circle(c,x,y,1.8,'#8a521db5');
    }
    const core=reverse?sweep(-42,96,['#33435c','#202b40','#17213a','#2a3b56']):
      sweep(49,113,['#ffd472','#ffea9d','#ffda79','#eab04a']);
    circle(c,0,1,98.5,null,3,'#fff0b8');
    circle(c,0,-1,98,core,2.5,'#a56c22');
    circle(c,0,0,93.5,null,1,reverse?'#efc8789e':'#ce8f35');
    const text=sweep(-30,63,reverse?['#ffecae','#ffda73','#efad3d']:['#633704','#81470d','#63390c']);
    for(const row of [-1,1]){
      c.save();c.translate(0,row*68);
      for(const dx of [-29,0,29]){
        const r=dx?3.4:6.1;
        c.fillStyle=text;c.beginPath();c.moveTo(dx,-r*1.22);c.lineTo(dx+r,0);c.lineTo(dx,r*1.22);c.lineTo(dx-r,0);c.fill();
      }
      c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';c.direction='ltr';
    const font=s=>{c.font='800 '+s+'px Pretendard,system-ui,sans-serif'};
    font(99);
    const ratio=Math.min(1,151/Math.max(1,c.measureText(label).width));
    font(Math.floor(99*ratio));
    const m=c.measureText(label);
    const cy=((m.actualBoundingBoxAscent||0)-(m.actualBoundingBoxDescent||0))/2;
    c.fillStyle=reverse?'#040c21':'#fff2b2';c.fillText(label,0,cy+2.1);
    c.fillStyle=text;c.fillText(label,0,cy);
    return canvas;
  }
  function drawCoin(c,angles,faces){
    const basis=rot(...angles).map(v=>transform(rot(-.16,-.14,-.075),v));
    const [u,v,[nx,ny,nz]]=basis;
    const k=Math.abs(nz),length=Math.hypot(nx,ny),edge=.065*length;
    c.save();
    c.rotate(Math.atan2(ny,nx));
    // The rim joins two parallel ellipses. Fine reeding follows the spin.
    if(edge>.002){
      const rim=ink(c.createLinearGradient(0,-1,0,1),['#955519','#ffe8a0','#b07627','#f6cf72','#8b4a10','#f2c25c','#965418']);
      c.beginPath();
      c.ellipse(-edge,0,Math.max(.0001,k),1,0,PI/2,1.5*PI);
      c.ellipse(edge,0,Math.max(.0001,k),1,0,1.5*PI,PI/2);
      c.closePath();c.fillStyle=rim;c.fill();
      if(k<.88){
        c.lineWidth=.009;c.strokeStyle='#68390b80';
        c.beginPath();
        for(let i=0;i<58;i++){
          const a=(nz<0?0:PI)+PI*(i/58-.5);
          c.moveTo(k*Math.cos(a)-edge,Math.sin(a));
          c.lineTo(k*Math.cos(a)+edge,Math.sin(a));
        }
        c.stroke();
      }
    }
    c.restore();
    if(k<.008)return;
    const sign=nz<0?-1:1;
    c.save();
    c.transform(sign*u[0],sign*u[1],v[0],v[1],nx*.065*sign,ny*.065*sign);
    c.drawImage(faces[nz<0?1:0],-1,-1,2,2);
    const light=Math.sin(angles[1])*.7+Math.sin(angles[0])*.45;
    circle(c,0,0,.976,ink(c.createLinearGradient(light-.59,-.2,light+.56,.34),['#ffffff00','#fff9d62c','#ffffff00']));
    c.restore();
  }
  return {pose,faceValue,axesAt,mint,drawCoin,drawDie,shade};
}));
