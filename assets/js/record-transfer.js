/* One deliberate handoff in the same tab. No labels or personal data in the link. */
(()=>{
  'use strict';
  const {label,href,blocked,limit}=document.currentScript.dataset;
  const storage='rp:records:v1';
  function send(rows){
    if(!rows.length)return;
    if(rows.length>20000||rows.some(r=>r.slice(1,4).some(v=>v.length>32767))){
      window.alert(limit);return;
    }
    try{
      sessionStorage.setItem(storage,JSON.stringify({created:Date.now(),rows}));
    }catch{window.alert(blocked);return}
    location.assign(href);
  }
  function attach(list,read){
    const button=document.createElement('button');
    button.type='button';button.className='rp-record-link';button.hidden=true;
    button.textContent=label;
    button.onclick=()=>send(read());
    list.after(button);
    return button;
  }
  window.RPRecords={label,send,attach};
})();
