/* One projected board per page. The GLB viewer is an optional skin:
   choosing, loading or losing it must never change a draw. */
(function () {
  'use strict';
  const shape=window.RPObjects;
  const turns=Math.PI*2;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let pendingScript;
  function viewer(url) {
    if(customElements.get('model-viewer'))return Promise.resolve();
    if(!pendingScript)pendingScript=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.type='module';s.src=url;s.crossOrigin='anonymous';s.referrerPolicy='no-referrer';
      s.onload=()=>customElements.get('model-viewer')?resolve():reject(Error('viewer'));
      s.onerror=()=>{s.remove();reject(Error('viewer'))};
      document.head.append(s);
    }).catch(e=>{pendingScript=null;throw e});
    return pendingScript;
  }
  // Ballistic arcs and shorter rebounds. The final transform is always the
  // exact face for the caller's value, even if a frame is missed.
  function hop(p) {
    const start=p<.605?0:p<.876 ? .605:.876;
    const span=start===0 ? .605:start===.605 ? .271:.124;
    const t=(p-start)/span;
    return 4*t*(1-t)*(span/.605)**2;
  }
  function mount(kind,board,action,trigger,labels) {
    const coin=kind==='coin';
    const settings=document.getElementById('rp-appearance');
    const detail=document.getElementById('rp-detail');
    const note=document.getElementById('rp-model-note');
    let hasResult=false;
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d');
    canvas.className='rp-objects';
    canvas.setAttribute('data-local-face',kind);
    canvas.setAttribute('aria-hidden','true');
    board.setAttribute('role','button');
    board.setAttribute('aria-label',action);
    board.classList.add('rp-stage-board');
    const faces=()=>[shape.mint(labels[0],false),shape.mint(labels[1],true)];
    let stamps=coin&&ctx?faces():null;
    let slots=[],values=[],boxes=[],models=[],width=0,height=0;
    let enabled=false,detailed=false,wanted=false,prepared=false;
    let turn=null,request=0,guard=null,release=[],tick=0;
    const lastFace=v=>coin?labels[v-1]:String(v);
    function allow(on){
      enabled=on;
      board.tabIndex=on?0:-1;
      board.setAttribute('aria-disabled',String(!on));
    }
    board.addEventListener('click',()=>{if(enabled)trigger()});
    board.addEventListener('keydown',e=>{
      if(e.key!=='Enter'&&e.key!==' ')return;
      e.preventDefault();
      if(enabled&&!e.repeat)trigger();
    });
    function resize(){
      const rect=board.getBoundingClientRect();
      width=rect.width;height=rect.height;
      if(!width||!height)return;
      const scale=Math.min(2,Math.max(1.25,window.devicePixelRatio||1),1300/Math.max(width,height));
      canvas.width=Math.round(width*scale);
      canvas.height=Math.round(height*scale);
      if(ctx)ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
      boxes=slots.map(({slot})=>{
        const s=slot.getBoundingClientRect();
        return {x:s.x-rect.x+s.width/2,y:s.y-rect.y+s.height/2,size:Math.min(s.width,s.height)};
      });
      if(!turn)draw();
    }
    function draw(poses){
      if(!ctx||detailed||width===0||height===0)return;
      ctx.clearRect(0,0,width,height);
      boxes.forEach(({x,y,size},i)=>{
        if(!size)return;
        const lift=poses?poses[i].lift:0;
        const angles=poses?poses[i].axes:shape.pose(kind,values[i]);
        const scale=(coin ? .421:.265)*size;
        ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
        ctx.save();
        ctx.translate(.02,coin?1.023:1.465);ctx.globalAlpha=1-.63*lift;
        shape.shade(ctx,(coin ? .98:1.7)*(1-.24*lift),coin ? .11:.33);
        ctx.restore();
        ctx.translate(0,-.05-lift*(coin ? .135:.24));
        if(coin)shape.drawCoin(ctx,angles,stamps);
        else shape.drawDie(ctx,angles);
        ctx.restore();
      });
    }
    const resting=value=>coin?[0,value===2?180:0,0]:window.RLTDiceOrientation.faceTarget(value);
    function setModel(model,angles) {
      model.setAttribute('orientation',angles.map(n=>n.toFixed(1)+'deg').join(' '));
    }
    function settle(){
      for(const [i,value] of values.entries()){
        const s=slots[i],label=lastFace(value);
        s.slot.dataset.face=String(value);
        s.mark.textContent=label;
        if(models[i])setModel(models[i],resting(value));
      }
      board.classList.toggle('rp-has-model',detailed);
      board.setAttribute('aria-label',hasResult?action+' · '+values.map(lastFace).join(', '):action);
      draw();
    }
    function clearLoad(){
      clearTimeout(guard);
      release.splice(0).forEach(fn=>fn());
    }
    function off(failed){
      request++;clearLoad();
      models.forEach(model=>model.remove());models=[];
      wanted=prepared=detailed=false;
      detail.setAttribute('aria-checked','false');
      detail.removeAttribute('aria-busy');
      note.hidden=!failed;
      board.classList.remove('rp-has-model');
      if(!turn)settle();
    }
    function showReady(){
      if(!prepared||turn||!wanted)return;
      detailed=true;prepared=false;
      detail.setAttribute('aria-checked','true');
      detail.removeAttribute('aria-busy');
      settle();
    }
    function attach(s,i,token){
      const model=document.createElement('model-viewer');
      model.inert=true;
      const attrs={
        'aria-hidden':'true','tabindex':'-1','interaction-prompt':'none',
        'exposure':coin?'1.12':'1.08','shadow-intensity':'1','shadow-softness':coin?'0.9':'0.8',
        'environment-image':'neutral','tone-mapping':'aces','loading':'eager'
      };
      if(coin){
        attrs['camera-orbit']=slots.length<5?'0deg 75deg 186%':'0deg 75deg 156%';
        attrs['camera-target']=slots.length<5?'0m -0.36m 0m':'0m -0.24m 0m';
      }else{
        attrs['camera-orbit']=slots.length<5?'20deg 42deg 122%':'20deg 44deg 128%';
        attrs['field-of-view']=slots.length<5?'32deg':'34deg';
        attrs['camera-target']='0m 0m 0m';
      }
      for(const [key,val] of Object.entries(attrs))model.setAttribute(key,val);
      setModel(model,resting(values[i]));
      models.push(model);
      return new Promise((done,fail)=>{
        const ready=()=>done();
        model.addEventListener('load',ready,{once:true});
        model.addEventListener('error',()=>{
          if(request===token)off(true);
          fail(Error('model'));
        },{once:true});
        release.push(()=>{model.removeEventListener('load',ready);done()});
        model.setAttribute('src',settings.dataset.model);
        s.shell.prepend(model);
      });
    }
    async function load(){
      const token=++request;
      wanted=true;note.hidden=true;
      detail.setAttribute('aria-busy','true');
      guard=setTimeout(()=>{if(request===token)off(true)},15000);
      try{
        await viewer(settings.dataset.viewer);
        if(request!==token)return;
        await Promise.all(slots.map((s,i)=>attach(s,i,token)));
        if(request!==token)return;
        clearLoad();prepared=true;showReady();
      }catch{
        if(request===token)off(true);
      }
    }
    detail.addEventListener('click',()=>{
      if(turn)return;
      if(wanted)off(false);else load();
    });

    function build(count){
      if(turn)return;
      const restore=wanted;
      if(wanted)off(false);
      board.replaceChildren();
      slots=[];
      hasResult=false;
      values=Array(count).fill(coin?1:5);
      const columns=count===1?1:count<=4?2:count<=9?3:count<=16?4:5;
      board.style.gridTemplateColumns='repeat('+columns+', minmax(0,1fr))';
      const gap=parseFloat(getComputedStyle(board).columnGap)||0;
      const last=count%columns;
      const shift=(columns-last)/2*(getComputedStyle(board).direction==='rtl'?-1:1);
      board.classList.toggle('single-mode',count===1);
      for(let i=0;i<count;i++){
        const slot=document.createElement('div'),shell=document.createElement('div'),mark=document.createElement('span');
        slot.className=coin?'coin-slot':'dice-slot';
        if(last&&i>=count-last)slot.style.transform='translateX(calc('+shift*100+'% + '+shift*gap+'px))';
        shell.className=coin?'spline-coin-shell':'dice-shell';
        slot.setAttribute('aria-hidden','true');
        mark.className='rp-face-label';
        shell.append(mark);
        slot.append(shell);
        board.append(slot);
        slots.push({slot,shell,mark});
      }
      board.append(canvas);
      board.classList.toggle('rp-no-canvas',!ctx);
      resize();settle();
      if(restore)load();
    }

    function animate(next,duration,held) {
      if(turn)return turn.promise;
      const result=next.slice();
      if(result.length!==values.length||result.some(n=>!Number.isInteger(n)||n<1||n>(coin?2:6)))throw Error('Inconsistent roll');
      let resolve;
      const promise=new Promise(done=>{resolve=done});
      const stagger=Math.min(140,duration*.065,12*(result.length-1));
      const from=performance.now();
      const tracks=result.map((value,i)=>{
        const dir=i%2?-1:1;
        const start=shape.pose(kind,values[i]),end=shape.pose(kind,value);
        const modelStart=resting(values[i]),modelEnd=resting(value);
        const count=2+Math.round(duration/1550)+(i%2);
        const rotations=coin?[1,dir*count,0]:[dir*2,count,dir];
        const delta=start.map((a,j)=>end[j]-a+rotations[j]*turns);
        const modelDelta=modelStart.map((a,j)=>modelEnd[j]-a+rotations[j]*360);
        return {start,delta,modelStart,modelDelta,delay:stagger*(i%4)/3};
      });
      let done=false,previous=-Infinity,timeout,offset=0;
      detail.disabled=true;
      board.classList.add('rp-spinning');
      function finish(){
        if(done)return;
        done=true;
        clearTimeout(timeout);
        cancelAnimationFrame(tick);
        values=result;hasResult=true;turn=null;
        board.classList.remove('rp-spinning');
        detail.disabled=false;
        showReady();
        settle();
        resolve();
      }
      function step(time){
        if(done)return;
        const elapsed=time+offset-from;
        if(elapsed>=duration+stagger||reduced.matches)return finish();
        if(elapsed-previous>=(result.length>6?30:14)){
          previous=elapsed;
          const poses=tracks.map((track,i)=>{
            if(!coin&&held?.has(i))return {axes:track.start,lift:0};
            const p=Math.min(1,Math.max(0,(elapsed-track.delay)/duration));
            const e=1-(1-p)**2.15;
            const lift=hop(p);
            if(detailed){
              const angles=track.modelStart.map((v,k)=>v+track.modelDelta[k]*e);
              setModel(models[i],angles);
              return null;
            }
            const axes=track.start.map((v,k)=>v+track.delta[k]*e);
            axes[2]+=.19*Math.sin(Math.PI*2*p)*lift;
            return {axes,lift};
          });
          if(!detailed)draw(poses);
        }
        tick=requestAnimationFrame(step);
      }
      turn={finish,promise,advance(ms){
        offset+=ms;previous=-Infinity;
        cancelAnimationFrame(tick);
        step(performance.now());
      }};
      if(duration===0||reduced.matches||document.hidden)finish();
      else {
        timeout=setTimeout(finish,duration+stagger+180);
        tick=requestAnimationFrame(step);
      }
      return promise;
    }
    if(window.ResizeObserver)new ResizeObserver(resize).observe(board);
    else window.addEventListener('resize',resize);
    if(coin&&ctx)document.fonts?.ready.then(()=>{
      stamps=faces();if(!turn)draw();
    });
    reduced.addEventListener?.('change',()=>{if(reduced.matches)turn?.finish()});

    // Diagnostics stay on the loopback test host. Never include player names.
    if((location.hostname==='127.0.0.1'||location.hostname==='localhost')&&new URLSearchParams(location.search).get('qa_headless')==='1'){
      window.render_game_to_text=()=>JSON.stringify({
        kind,mode:turn?'moving':'idle',enabled,theme:detailed?'model':'local',
        coordinates:'board pixels from upper left, x right, y down',
        items:boxes.map(({x,y},i)=>({x:Math.round(x),y:Math.round(y),value:values[i]}))
      });
      window.advanceTime=ms=>{if(Number.isFinite(ms)&&ms>0)turn?.advance(ms)};
    }
    function restore(faces){
      if(turn||!Array.isArray(faces)||faces.length!==values.length||
         !faces.every(n=>Number.isInteger(n)&&n>=1&&n<=(coin?2:6)))return;
      values=faces.slice();hasResult=true;settle();
    }
    return {build,allow,animate,restore,finish:()=>turn?.finish()};
  }
  window.RPChance={mount};
}());
