/* Local, optional feedback for a change that's already been applied.
   Motion never decides a result, moves a tap target, copies a name or delays input. */
(() => {
  'use strict';
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const playing=new Map();
  const ease='cubic-bezier(.2,.72,.22,1)';
  const enabled=()=>!preference.matches&&!document.hidden;
  function cancel(){
    for(const animation of playing.values())animation.cancel();
    playing.clear();
  }
  function play(node,frames,duration){
    if(!enabled()||!node?.animate)return;
    playing.get(node)?.cancel();
    try{
      const animation=node.animate(frames,{duration:Math.min(300,duration),easing:ease});
      playing.set(node,animation);
      animation.oncancel=animation.onfinish=()=>{
        if(playing.get(node)===animation)playing.delete(node);
      };
    }catch{
      // Browsers without a usable animation timeline keep the final state.
      playing.delete(node);
    }
  }
  function reveal(node,dir=1){
    play(node,[{transform:'translateY('+(dir*5)+'px)',opacity:.65},{transform:'translateY(0)',opacity:1}],180);
  }
  // Measure only the two moving labels. Their buttons stay where they are.
  // If a participant is offscreen, highlight the new position in place.
  function capture(nodes,head,foot){
    cancel();
    if(!enabled()||nodes.some(n=>!n?.animate))return;
    const from=nodes.map(n=>n.getBoundingClientRect());
    return ()=>{
      if(!enabled()||nodes.some(n=>!n.isConnected))return;
      const to=nodes.map(n=>n.getBoundingClientRect());
      const top=Math.max(0,head.getBoundingClientRect().bottom);
      const bottom=Math.min(window.innerHeight,foot.getBoundingClientRect().top);
      const both=[...from,...to].every(r=>r.width>0&&r.top>=top-1&&r.bottom<=bottom+1);
      nodes.forEach((node,i)=>{
        const x=Math.round(from[i].left-to[i].left),y=Math.round(from[i].top-to[i].top);
        const d=Math.hypot(x,y);
        if(!both||d>650||d<4){
          if(to[i].bottom>top&&to[i].top<bottom)reveal(node);
          return;
        }
        const bend=Math.min(15,d*.1);
        const midX=Math.round(x*.5-y/d*bend),midY=Math.round(y*.5+x/d*bend);
        play(node,[
          {transform:'translate('+x+'px,'+y+'px)'},
          {transform:'translate('+midX+'px,'+midY+'px)',offset:.5},
          {transform:'translate(0,0)'}
        ],185+d*.27);
      });
    };
  }
  preference.addEventListener?.('change',cancel);
  document.addEventListener('visibilitychange',cancel);
  window.addEventListener('pagehide',cancel);
  window.addEventListener('resize',cancel);
  window.PickFeedback=Object.freeze({capture,reveal,cancel});
})();
