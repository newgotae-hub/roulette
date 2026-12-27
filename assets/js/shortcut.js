/* No floating prompts. Installation is requested only after a click on the native install action. */
(function(){
  'use strict';
  const el=id=>document.getElementById(id);
  const button=el('add-shortcut-btn'),dialog=el('rp-install-dialog');
  if(!button||!dialog||!dialog.showModal)return;
  const manual=el('rp-install-manual'),close=el('rp-install-close'),install=el('rp-install-now');
  const help=JSON.parse(el('rp-install-copy').textContent);
  const standalone=matchMedia('(display-mode: standalone)');
  const ua=navigator.userAgent||'';
  const appleMobile=/iPad|iPhone|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1);
  const otherMobile=navigator.userAgentData?.mobile||/Android|Mobile/i.test(ua);
  const shortcut=/Macintosh|Mac OS X/i.test(ua)?'⌘ + D':'Ctrl + D';
  const hint=appleMobile?help.ios:otherMobile?help.mobile:help.desktop;
  if(hint.includes('{key}')){
    const key=document.createElement('kbd'),[a,b]=hint.split('{key}');
    key.dir='ltr';key.textContent=shortcut;manual.append(a,key,b);
  }else manual.textContent=hint;
  let prompt=null,installed=false,attached=false;
  function refresh(){
    button.hidden=!attached||installed||standalone.matches||!!navigator.standalone;
    install.hidden=!prompt||button.hidden;
    manual.hidden=!!prompt&&!!(appleMobile||otherMobile);
    if(button.hidden&&dialog.open)dialog.close();
  }
  window.addEventListener('beforeinstallprompt',event=>{
    if(!event.prompt||installed||standalone.matches||navigator.standalone)return;
    event.preventDefault();
    prompt=event;refresh();
  });
  window.addEventListener('appinstalled',()=>{installed=true;prompt=null;refresh()});
  window.addEventListener('pageshow',refresh);
  standalone.addEventListener?.('change',refresh);
  button.addEventListener('click',()=>{
    if(button.hidden||dialog.open)return;
    refresh();dialog.showModal();
  });
  close.onclick=()=>dialog.close();
  dialog.onclick=event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  };
  dialog.onclose=()=>{
    const all=el('rp-all');
    if(all)all.focus({preventScroll:true});
    else if(!button.hidden)button.focus({preventScroll:true});
  };
  install.addEventListener('click',async()=>{
    if(!prompt||install.disabled||!dialog.open)return;
    const request=prompt;
    prompt=null;
    install.disabled=true;
    try{
      const response=await request.prompt();
      const result=response||await request.userChoice;
      if(result?.outcome==='accepted'&&dialog.open)dialog.close();
    }catch{
      // If the native dialog cannot open, keep the device-specific instructions available.
    }finally{
      install.disabled=false;refresh();
      if(dialog.open)close.focus({preventScroll:true});
    }
  });
  function attach(){
    const box=el('rp-toolbox');
    if(box){
      box.append(button);
      attached=true;
    }else{
      const footer=document.querySelector('footer');
      if(footer){footer.prepend(button);attached=true}
    }
    refresh();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});
  else attach();
})();
