// The paste control names Excel. The field describes the expected row format.
(()=>{
  'use strict';
  const hint=document.currentScript.dataset.hint;
  function init(){
    const list=document.getElementById('participant-list');
    if(list&&hint){
      list.placeholder=hint;
      list.setAttribute('aria-description',hint);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
