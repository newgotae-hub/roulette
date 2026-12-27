/* A one-page handout. Decoded tiles are the same local matrices used by the
   share dialog. Each link is fixed at build time, never taken from an input. */
(function(factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.PickKitPaper=api;
})(function(){
  'use strict';
  const host='https://randomly-pick.com';
  const address=path=>/^\/(?:[a-z0-9-]+\/)*$/.test(path)&&typeof path==='string'?host+path:null;
  const pageSizes={A4:[595.276,841.89],Letter:[612,792]};
  function unpack(code){
    const raw=atob(code),n=raw.charCodeAt(0);
    if(!Number.isInteger(n)||n<21||n>61||n%4!==1||raw.length!==1+Math.ceil(n*n/8))throw Error('QR data');
    const dark=i=>(raw.charCodeAt(1+(i>>3))&(128>>(i%8)))!==0;
    // Save complete runs. The PDF draws them directly at printer resolution.
    let bars=[];
    for(let y=0;y<n;y++){
      let start=-1;
      for(let x=0;x<=n;x++){
        if(x<n&&dark(y*n+x)){if(start===-1)start=x}
        else if(start!==-1){bars.push([start+4,y+4,x-start]);start=-1}
      }
    }
    return {cells:n+8,bars};
  }
  function layout(count,paper='A4',rtl=false){
    if(!Object.hasOwn(pageSizes,paper)||!Number.isInteger(count)||count<1||count>4)throw Error('Page');
    const [pw,ph]=pageSizes[paper],width=1600,height=Math.round(width*ph/pw);
    const edge=84,top=346,bottom=height-115,inner=width-2*edge,gap=32;
    const columns=count===4?2:1,rows=Math.ceil(count/columns);
    const w=(inner-gap*(columns-1))/columns,h=Math.floor((bottom-top-gap*(rows-1))/rows);
    const slots=Array.from({length:count},(_,i)=>{
      const col=rtl?columns-1-(i%columns):i%columns;
      const x=edge+col*(w+gap),y=top+Math.floor(i/columns)*(h+gap);
      const wide=count===2||count===3;
      const size=wide?Math.min(h-60,632):Math.min(w-104,h-(count===1?390:247));
      const cx=wide?(rtl?x+w-40-size/2:x+40+size/2):x+w/2;
      const cy=wide?y+h/2:y+h*.47;
      return {x,y,w,h,wide,cx,cy,size};
    });
    return {width,height,pw,ph,slots,paper,rtl};
  }
  function tile(box,code){
    const {cells,bars}=unpack(code),step=Math.floor(box.size/cells);
    return {x:Math.round(box.cx-step*cells/2),y:Math.round(box.cy-step*cells/2),step,bars,cells};
  }
  const ascii=s=>new TextEncoder().encode(s);
  const dec=n=>String(+n.toFixed(4));
  const hex=value=>'FEFF'+String(value).split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('').toUpperCase();
  // Wrap an opaque artwork layer. QR blocks stay vector sharp even at high zoom.
  function documentFile(page,cards,background){
    return buildFile(page,cards,background,cards.map(c=>address(c.path)));
  }
  // Preset links are constructed from a fixed key. Do not relax address() for editable posters.
  function activityFile(page,cards,background){
    const app=typeof module==='object'&&module.exports?require('./activity-presets'):window.PickActivity;
    const urls=cards.map(c=>{
      const path=app.path(c.lang,c.key);
      if(!path||c.path!==path)return null;
      return app.host+path;
    });
    return buildFile(page,cards,background,urls);
  }
  function buildFile(page,cards,background,urls){
    const {pw,ph,width,height,slots}=page;
    if(slots.length!==cards.length||!background?.length||!urls.every(Boolean))throw Error('Handout');
    const parts=[],offsets=[0];let length=0;
    function add(part){
      const data=typeof part==='string'?ascii(part):part;
      parts.push(data);length+=data.length;
    }
    function obj(id,body,stream){
      offsets[id]=length;add(id+' 0 obj\n<< '+body);
      if(stream){add(' /Length '+stream.length+' >>\nstream\n');add(stream);add('\nendstream')}
      else add(' >>');
      add('\nendobj\n');
    }
    add('%PDF-1.5\n%');add(Uint8Array.of(240,241,242,243,10));
    obj(1,'/Type /Catalog /Pages 2 0 R');
    obj(2,'/Type /Pages /Count 1 /Kids [3 0 R]');
    const refs=cards.map((_,i)=>(i+6)+' 0 R').join(' ');
    obj(3,'/Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R /Annots ['+refs+']');
    obj(4,'/Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',background);
    const sx=pw/width,sy=ph/height;
    let paint='q '+pw+' 0 0 '+ph+' 0 0 cm /Sheet Do Q\nq '+dec(sx)+' 0 0 '+dec(sy)+' 0 0 cm 0.045 0.102 0.165 rg\n';
    cards.forEach((card,i)=>{
      const box=slots[i],q=tile(box,card.code);
      for(const [col,row,n] of q.bars){
        paint+=[q.x+col*q.step,height-q.y-(row+1)*q.step,n*q.step,q.step,'re'].join(' ')+'\n';
      }
      paint+='f\n';
      const rect=[box.x*sx,(height-box.y-box.h)*sy,(box.x+box.w)*sx,(height-box.y)*sy].map(dec).join(' ');
      obj(i+6,'/Type /Annot /Subtype /Link /Rect ['+rect+'] /Border [0 0 0] /Contents <'+hex(card.label)+'> /A << /S /URI /URI ('+urls[i]+') >>');
    });
    obj(5,'',ascii(paint+'Q\n'));
    const xref=length,total=offsets.length;
    add('xref\n0 '+total+'\n0000000000 65535 f \n');
    for(let i=1;i<total;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    add('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  return {address,layout,unpack,tile,documentFile,activityFile};
});
