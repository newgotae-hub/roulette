// Only the existing library reads and restores individual lists after a user action.
(()=>{
  'use strict';
  const copy=document.currentScript.dataset;
  function init(){
    const trigger=document.querySelector('#wc-library'),label=trigger?.querySelector('span');
    const list=document.getElementById('participant-list'),shelf=document.getElementById('wc-shelf');
    if(!label||!list||!shelf)return;
    const original=label.textContent,key='rp:my-wheels:v1';
    let available=false;
    function paint(){
      const next=list.value.trim()?copy.save:available?copy.saved:original;
      if(label.textContent!==next)label.textContent=next;
    }
    function sync(){
      try{available=!!localStorage.getItem(key)}catch{available=false}
      paint();
    }
    // A screen reader or keyboard user can open the most recent list with Enter.
    trigger.addEventListener('click',()=>{
      if(!shelf.open||list.value.trim())return;
      const first=shelf.querySelector('#wc-saved > div:first-child > button:first-child');
      if(first&&!first.disabled)first.focus();
    });
    shelf.addEventListener('close',sync);
    window.addEventListener('storage',e=>{if(!e.key||e.key===key)sync()});
    window.addEventListener('pageshow',sync);
    list.addEventListener('input',paint);
    document.getElementById('reset-list')?.addEventListener('click',()=>queueMicrotask(paint));
    window.addEventListener('hashchange',paint);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();
