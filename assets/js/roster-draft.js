/* A draft belongs to one tool and one origin. Only explicit opt-in enables
   persistence. An older saved list never appears on screen on its own. */
(function(factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.RosterDraft=api;
})(function(){
  'use strict';
  function decode(value){
    try{
      const d=JSON.parse(value);
      if(d&&typeof d==='object'&&!Array.isArray(d))return d;
    }catch{}
    return null;
  }
  function vault(storage,key){
    let last=null,enabled=false,failed=false;
    function refresh(allowOpen=false){
      try{
        last=storage.getItem(key);
        enabled=allowOpen&&decode(last)?._rpRemember===1;
        failed=false;
      }catch{enabled=false;failed=true}
    }
    refresh(true);
    function commit(raw){
      try{
        if(storage.getItem(key)!==last){
          refresh();
          return false;
        }
        if(raw===null)storage.removeItem(key);
        else storage.setItem(key,raw);
        last=raw;enabled=last!==null;failed=false;
        return true;
      }catch{
        failed=true;enabled=false;
        return false;
      }
    }
    function persist(data){
      if(!data||typeof data!=='object')return false;
      try{return commit(JSON.stringify({...data,_rpRemember:1}))}
      catch{failed=true;enabled=false;return false}
    }
    return {
      current:()=>enabled?decode(last):null,
      state:()=>({enabled,pending:!enabled&&last!==null,canOpen:!enabled&&!!decode(last),failed}),
      start:data=>last===null&&persist(data),
      open:()=>!enabled&&persist(decode(last)),
      save:data=>enabled&&persist(data),
      remove:()=>commit(null),
      // Another tab turned autosave on or off. Do not replace its copy on the next input.
      sync:()=>refresh()
    };
  }
  function transferred(raw,now){
    const data=decode(raw);
    if(data&&Number.isFinite(data.time)&&data.time<=now&&now-data.time<90000&&
       data.value&&typeof data.value==='object'&&!Array.isArray(data.value))return data.value;
    return null;
  }
  function connect(key,read,readForLocale=read,temporary=null,example=null){
    const byId=id=>document.getElementById('draft-'+id);
    const box=byId('box'),toggle=byId('remember'),open=byId('open'),remove=byId('remove'),err=byId('error');
    if(!box||!toggle)return;
    const storage={
      getItem:k=>localStorage.getItem(k),
      removeItem:k=>localStorage.removeItem(k),
      setItem:(k,v)=>localStorage.setItem(k,v)
    };
    const draft=vault(storage,key),temp='rp:lang:'+key;
    const update=()=>{
      const state=draft.state();
      toggle.checked=state.enabled;
      byId('label').hidden=state.pending;
      open.hidden=!state.canOpen;remove.hidden=!state.pending;
      err.hidden=!state.failed;
    };
    let carry=null;
    try{
      const raw=sessionStorage.getItem(temp);
      if(raw){sessionStorage.removeItem(temp);carry=transferred(raw,Date.now())}
    }catch{}
    // An imported list must never overwrite an opted-in draft on page load.
    const pause=()=>{draft.sync();update()};
    // A public example must not load or overwrite a roster already on this device.
    // Only a language switch within the same example can carry edits forward.
    if(Boolean(carry?._rpExample)!==Boolean(example))carry=null;
    if(temporary||example||carry?._rpTransient)pause();
    const initial=temporary||carry||example||draft.current();
    toggle.onchange=()=>{
      if(toggle.checked)draft.start(read());
      else if(window.confirm(box.dataset.confirm))draft.remove();
      update();
    };
    open.onclick=()=>{
      if(!window.confirm(box.dataset.restore))return;
      if(draft.open()){
        if(example)location.replace(location.pathname);
        else location.reload();
      }
      update();
    };
    remove.onclick=()=>{
      if(window.confirm(box.dataset.confirm))draft.remove();
      update();
    };
    window.addEventListener('storage',e=>{
      if(e.key===key||e.key===null){draft.sync();update()}
    });
    window.addEventListener('pageshow',e=>{
      if(e.persisted){draft.sync();update()}
    });
    document.addEventListener('click',e=>{
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      const link=e.target.closest?.('#rp-languages a[hreflang]');
      if(!link||link.origin!==location.origin||link.target&&link.target!=='_self')return;
      try{
        const value=readForLocale();
        if(!value)return;
        sessionStorage.setItem(temp,JSON.stringify({time:Date.now(),value:{...value,_rpTransient:!toggle.checked,_rpExample:!!example}}));
      }catch{}
    });
    box.hidden=false;update();
    return {
      initial,pause,
      save:()=>{
        if(!toggle.checked)return;
        if(!draft.save(read()))update();
      }
    };
  }
  return {vault,connect,transferred};
});
