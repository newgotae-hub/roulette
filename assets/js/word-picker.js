// A classroom word draw is independent of wheel spins and their history.
(()=>{
  'use strict';
  function draw(pool,size,previous,pinned,shuffle){
    const prior=new Set(previous);
    const fresh=shuffle(pool.filter(word=>!prior.has(word)));
    return Array.from({length:size},(_,i)=>pinned[i]?previous[i]:fresh.pop());
  }
  if(typeof document==='undefined'){
    module.exports={draw};
    return;
  }

  const by=id=>document.getElementById(id);
  const panel=by('wp-panel'),pick=by('wp-draw'),topic=by('wp-topic'),count=by('wp-count');
  if(!panel||!window.RLTRandom?.shuffle)return;
  const pools=JSON.parse(by('wp-pool').textContent);
  pools.unshift(pools.flat());
  const results=by('wp-results'),list=by('wp-list'),unlock=by('wp-unlock');
  const copy=by('wp-copy'),manual=by('wp-manual'),status=by('wp-status');
  const spin=by('spin-button'),roster=by('participant-list'),variant=by('wc-variant'),send=by('wp-send');
  const first=pick.textContent;
  let words=[];
  const checks=()=>Array.from(list.querySelectorAll('input'),el=>el.checked);
  function sync(){
    const pins=checks();
    topic.disabled=count.disabled=pins.some(Boolean);
    unlock.hidden=!topic.disabled;
    pick.disabled=pins.length>0&&pins.every(Boolean);
  }
  function resetCopy(){
    status.textContent='';
    manual.value='';
    manual.hidden=true;
  }
  function reset(){
    words=[];
    list.replaceChildren();
    results.hidden=true;
    by('wp-read').textContent='';
    pick.textContent=first;
    resetCopy();
    sync();
  }
  topic.onchange=count.onchange=reset;
  list.onchange=sync;
  unlock.onclick=()=>{
    for(const box of list.querySelectorAll('input'))box.checked=false;
    sync();
    pick.focus({preventScroll:true});
  };
  pick.onclick=()=>{
    words=draw(pools[topic.value],Number(count.value),words,checks(),window.RLTRandom.shuffle);
    resetCopy();
    if(!list.children.length){
      for(const word of words){
        const label=document.createElement('label'),box=document.createElement('input');
        box.type='checkbox';
        box.autocomplete='off';
        label.append(box,document.createElement('bdi'));
        list.append(label);
      }
    }
    for(const [i,label] of Array.from(list.children).entries())label.lastElementChild.textContent=words[i];
    pick.textContent=pick.dataset.again;
    results.hidden=false;
    by('wp-read').textContent=words.join(' · ');
    document.dispatchEvent(new Event('rp:words-draw'));
    sync();
  };

  copy.onclick=async()=>{
    if(!words.length||copy.disabled)return;
    copy.disabled=true;
    const snapshot=words,text=snapshot.join('\n');
    resetCopy();
    try{
      await navigator.clipboard.writeText(text);
      if(snapshot===words)status.textContent=copy.dataset.copied;
    }catch{
      if(snapshot!==words)return;
      manual.value=text;
      manual.hidden=false;
      status.textContent=manual.getAttribute('aria-label');
      manual.focus();
      manual.select();
    }finally{copy.disabled=false}
  };

  // Only a deliberate transfer uses the wheel's literal-cell editor. No
  // clipboard simulation, URL mutation, saved-list write or result reset.
  if(variant&&roster&&spin&&window.RPickPaste?.replace){
    const busy=()=>variant.disabled||roster.disabled||roster.readOnly||!!document.querySelector('dialog[open]');
    const syncSend=()=>{send.disabled=variant.disabled||roster.disabled||roster.readOnly};
    const observer=new MutationObserver(syncSend);
    for(const control of [roster,variant])observer.observe(control,{attributes:true,attributeFilter:['disabled','readonly']});
    syncSend();
    send.hidden=false;
    send.onclick=()=>{
      if(!words.length||busy())return;
      const replacing=roster.value.trim()&&variant.value===''||by('rp-restore-list')?.hidden===false;
      if(replacing&&!window.confirm(by('wc-rounds').dataset.replace))return;
      if(busy())return;
      window.RPickPaste.replace(roster,words);
      roster.dispatchEvent(new Event('input',{bubbles:true}));
      document.dispatchEvent(new Event('rp:words-apply'));
      roster.setSelectionRange(0,0);
      roster.scrollTop=0;
      spin.focus({preventScroll:true});
      spin.scrollIntoView({block:'center'});
    };
  }
  panel.hidden=false;
})();
