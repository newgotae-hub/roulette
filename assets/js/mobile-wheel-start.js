// The existing paste button and library own all clipboard and saved-list actions.
(()=>{
  'use strict';
  const hint=document.currentScript.dataset.hint;
  function init(){
    const list=document.getElementById('participant-list');
    if(!list||!hint)return;
    const original=list.placeholder, mobile=matchMedia('screen and (max-width:630px)');
    function update(){
      if(list.placeholder===original||list.placeholder===hint)
        list.placeholder=mobile.matches?hint:original;
    }
    update();
    mobile.addEventListener?.('change',update);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();
