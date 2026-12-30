/* User-initiated exports and one-use language changes for the main wheel.
   Incoming files carry eligible names and past results only, never spin outcomes. */
((factory)=>{
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.RPWheelFile=api;
})(()=>{
  'use strict';
  const TYPE='randomly-pick/wheel',VERSION=1,MAX_BYTES=4*1024*1024;
  const MAX_COUNT=10000,KEY='rp:lang:wheel-v1',TTL=90000;
  const text=(s,limit)=>typeof s==='string'&&s.length<=limit&&s.trim().length>0&&!/[\x00-\x1f\x7f]/.test(s);
  const bytes=s=>new TextEncoder().encode(s).length;
  function settingsOnly(settings){
    if(!settings||typeof settings.duplicates!=='boolean'||typeof settings.exclude!=='boolean'||
       !Number.isInteger(settings.seconds)||settings.seconds<2||settings.seconds>10||
       !Number.isInteger(settings.palette)||settings.palette<0||settings.palette>4)return null;
    const {duplicates,exclude,seconds,palette}=settings;
    return {duplicates,exclude,seconds,palette};
  }
  function validate(data){
    if(!data||data.type!==TYPE||data.version!==VERSION||!Array.isArray(data.names)||!Array.isArray(data.history))return null;
    const {names,history,settings}=data;
    if(names.length+history.length===0||names.length>MAX_COUNT||history.length>MAX_COUNT||
       !names.every(n=>text(n,1024))||!history.every(h=>h&&text(h.name,1024)&&text(h.time,64)&&(h.prize===undefined||text(h.prize,32767))))return null;
    const clean=settingsOnly(settings);if(!clean)return null;
    // Legacy files contain only names and times. Numbered files must be
    // strictly chronological so a forged duplicate cannot alias another row.
    const numbered=history.some(row=>row.draw!==undefined);
    let previous=0;
    if(numbered)for(const row of history){
      if(!Number.isSafeInteger(row.draw)||row.draw<=previous||row.draw>999999999)return null;
      previous=row.draw;
    }
    const result={type:TYPE,version:VERSION,names:names.slice(),history:history.map(({name,time,draw,prize})=>({name,time,...(numbered?{draw}:{}),...(prize?{prize}:{})})),settings:clean};
    const v=data.visual;
    if(Number.isInteger(v?.background)&&v.background>=0&&v.background<=2&&typeof v.confetti==='boolean'){
      result.visual={background:v.background,confetti:v.confetti};
    }
    if(data.lastDraw!==undefined){
      if(!Number.isSafeInteger(data.lastDraw)||data.lastDraw<(numbered?previous:history.length)||data.lastDraw>999999999)return null;
      result.lastDraw=data.lastDraw;
    }
    return result;
  }
  function pack(snapshot,withHistory,visual=snapshot.visual){
    const data=validate({type:TYPE,version:VERSION,names:snapshot.names,settings:snapshot.settings,visual,
      history:withHistory?snapshot.history:[],lastDraw:withHistory?snapshot.lastDraw:undefined});
    if(!data)return null;
    const raw=JSON.stringify(data);
    return bytes(raw)<=MAX_BYTES?raw:null;
  }
  function unpack(raw){
    if(typeof raw!=='string'||raw.length>MAX_BYTES||bytes(raw)>MAX_BYTES)return null;
    try{return validate(JSON.parse(raw.replace(/^\uFEFF/,'')))}catch{return null}
  }
  // Only restore a paused run when its winners explain the exact remaining roster.
  // Never infer a prize plan or the next winner from a file.
  function resumeData(data,run){
    if(!data.batch||!run||typeof run.manual!=='boolean')return;
    const {start,size,goal}=data.batch;
    if(start+size!==data.history.length||size>=goal)return;
    const before=run.before===true?data.before?.names:run.before;
    if(!Array.isArray(before)||before.length>MAX_COUNT||!before.every(n=>text(n,1024)))return;
    const won=new Set(data.history.slice(start).map(r=>r.name));
    const pool=new Set(before);
    if(won.size!==size||pool.size<goal||[...won].some(name=>!pool.has(name)))return;
    const left=before.filter(name=>!won.has(name));
    if(left.length!==data.names.length||left.some((name,i)=>name!==data.names[i]))return;
    const tiers=[];
    if(run.tiers!==undefined){
      if(!Array.isArray(run.tiers)||run.tiers.length>goal)return;
      let total=0;
      for(const item of run.tiers){
        if(!item||!text(item.name,32767)||!Number.isSafeInteger(item.count)||item.count<1||total+item.count>goal)return;
        tiers.push({name:item.name,count:item.count});
        for(let i=total;i<Math.min(size,total+item.count);i++){
          if(data.history[start+i].prize!==item.name)return;
        }
        total+=item.count;
      }
      if(total!==goal)return;
    }else if(data.history.slice(start).some(row=>row.prize))return;
    return {before,manual:run.manual,example:run.example===true,tiers:tiers.length?tiers:undefined};
  }
  function languageCopy(storage,locale,now,destination,readRange,readStyle){
    const raw=storage.getItem(KEY);if(!raw)return null;
    storage.removeItem(KEY);
    if(!destination)return null;
    return parseSnapshot(raw,locale,now,destination,readRange,readStyle);
  }
  function parseSnapshot(raw,locale,now,destination,readRange,readStyle){
    try{
      const obj=JSON.parse(raw);
      if(!obj||obj.locale!==locale||!Number.isSafeInteger(obj.saved)||obj.saved>now||now-obj.saved>TTL)return null;
      const withStyle=data=>{
        const presentation=destination&&readStyle?.(obj.presentation);
        if(presentation)data.presentation=presentation;
        return data;
      };
      if(obj.preset!==undefined){
        // Public options are translated at the destination. Only settings
        // and the current display style travel, never entries or history.
        const settings=settingsOnly(obj.settings);
        if(!destination||obj.preset!==destination||!settings||typeof obj.sound!=='boolean')return null;
        return withStyle({preset:true,settings,sound:obj.sound});
      }
      // Language switches can be interrupted. Only the requested wheel
      // and its exact public fragment may consume a private handoff. The
      // separate Back checkpoint supplies neither destination field.
      if(obj.destination!==destination)return null;
      const data=obj.json===null?{}:unpack(obj.json);
      if(!data)return null;
      // A session-only checkpoint is never part of pack() or a user file.
      if(!data.names&&obj.json===null&&settingsOnly(obj.settings)){
        data.settings=settingsOnly(obj.settings);data.names=[];data.history=[];
      }
      const old=obj.before;
      if(data.names&&old&&Array.isArray(old.names)&&old.names.length>data.names.length&&
         old.names.length<=MAX_COUNT&&old.names.every(n=>text(n,1024))){
        data.before={names:old.names,example:old.example===true};
      }
      if(data.history?.length&&(obj.angle===null||Number.isFinite(obj.angle)&&obj.angle>=0&&obj.angle<360))data.angle=obj.angle;
      if(data.history?.length&&obj.batch){
        const {start,size,goal}=obj.batch;
        if([start,size,goal].every(Number.isSafeInteger)&&start>=0&&size>0&&start+size<=data.history.length&&
           size<=goal&&goal<=MAX_COUNT)data.batch={start,size,goal};
      }
      if(obj.run)data.run=resumeData(data,obj.run);
      if(typeof obj.sound==='boolean')data.sound=obj.sound;
      if(data.names&&obj.example===true)data.example=true;
      // Only a one-use language switch can carry the origin of a public
      // range. A roster with identical digits or an imported file cannot.
      if(destination&&obj.numbers&&readRange&&data.names&&!obj.before&&!obj.example){
        const {hash,linked}=obj.numbers;
        const base=locale==='ko'?'/':'/'+locale+'/';
        const range=readRange(hash);
        if(range&&hash===range.hash&&typeof linked==='boolean'&&destination===base+(linked?hash:'')&&
           data.names.length===range.names.length&&data.names.every((s,i)=>s===range.names[i])){
          data.numbers={hash,linked};
        }
      }
      return data.names||typeof data.sound==='boolean'?withStyle(data):null;
    }catch{return null}
  }
  // Count eligible tickets, keeping the source rows intact for a future
  // duplicate setting change. A preview lists different names, not tickets.
  function rosterSummary({names,settings}){
    const namesSeen=new Set(names);
    const sample=[];
    for(const name of namesSeen){
      if(sample.length===3)break;
      sample.push(name);
    }
    const distinct=namesSeen.size;
    return {distinct,tickets:settings.duplicates?names.length:distinct,sample};
  }
  function mount({read,apply,locked,lang,closeLabel,isPreset,rosterLabels,numbersForLanguage}){
    const template=document.getElementById('wheel-file-ui');
    if(!template)return;
    const $=id=>document.getElementById('rpf-'+id);
    const app=document.getElementById('roulette');
    app.append(template.content.cloneNode(true));
    const toggle=$('toggle'),dlg=$('dialog'),file=$('file'),error=$('error');
    const preview=$('preview'),controls=$('controls');
    document.getElementById('rp-bridge').prepend(toggle);
    $('close').setAttribute('aria-label',closeLabel);
    let staged=null,revision=0;
    const active=()=>!locked()&&!dlg.open;
    function reset(){
      revision++;staged=null;file.value='';preview.hidden=true;controls.hidden=false;
      $('sample').replaceChildren();error.hidden=true;
    }
    function showError(key){
      error.hidden=false;error.textContent=error.dataset[key];
    }
    function counts(prefix,data){
      const summary=rosterSummary(data);
      const names=$(prefix+'count'),wins=$(prefix+'wins'),tickets=$(prefix+'tickets');
      names.previousElementSibling.textContent=rosterLabels.entries;
      wins.previousElementSibling.textContent=rosterLabels.results;
      tickets.previousElementSibling.textContent=rosterLabels.tickets;
      names.textContent=summary.distinct.toLocaleString(lang);
      wins.textContent=data.history.length.toLocaleString(lang);
      tickets.textContent=summary.tickets.toLocaleString(lang);
      tickets.parentElement.hidden=summary.tickets===summary.distinct;
      return summary;
    }
    function show(){
      if(!active())return;
      reset();
      const data=read();
      $('roster').disabled=!data.names.length;
      $('all').disabled=!data.history.length;
      counts('',data);
      dlg.showModal();
    }
    function save(include){
      if(!dlg.open||locked())return;
      const raw=pack(read(),include,window.RPWheelDesign?.fileVisual?.());
      if(!raw){showError('limit');return}
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
      link.download='randomly-pick-wheel-'+(include?'session':'list')+'-'+Date.now()+'.json';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);dlg.close();
    }
    function pick(data){
      staged=data;
      const {sample,distinct}=counts('next-',data);
      const list=$('sample');list.replaceChildren();
      for(const name of sample){
        const item=document.createElement('bdi');item.textContent=name;list.append(item);
      }
      if(distinct>sample.length)list.append('…');
      error.hidden=true;preview.hidden=false;controls.hidden=true;
      $('cancel').focus();
    }
    toggle.onclick=show;
    $('close').onclick=()=>dlg.close();
    $('roster').onclick=()=>save(false);$('all').onclick=()=>save(true);
    $('browse').onclick=()=>{error.hidden=true;file.value='';file.click()};
    file.onchange=async()=>{
      const item=file.files?.[0],token=++revision;
      if(!item||!dlg.open)return;
      if(item.size>MAX_BYTES){showError('limit');return}
      let data;
      try{data=unpack(await item.text())}catch{}
      if(token!==revision||!dlg.open||locked())return;
      if(data)pick(data);else showError('invalid');
    };
    $('cancel').onclick=()=>{reset();$('browse').focus()};
    $('apply').onclick=()=>{
      if(!dlg.open||locked()||!staged)return;
      apply(staged);
      window.RPWheelDesign?.applyVisual?.(staged.visual);
      dlg.close();
    };
    dlg.addEventListener('close',reset);
    // A language click carries one snapshot in this tab. It cannot overwrite
    // a durable draft or a session in another tab and is consumed on read.
    document.addEventListener('click',e=>{
      const a=e.target.closest?.('#rp-languages a[hreflang]');
      if(!a||a.origin!==location.origin||e.defaultPrevented||e.metaKey||e.ctrlKey||
         e.altKey||e.shiftKey||e.button!==0||a.target&&a.target!=='_self')return;
      if(!active()){e.preventDefault();e.stopPropagation();return}
      const presentation=window.RPWheelDesign?.forLanguage?.();
      if(isPreset?.()){
        const {settings,sound}=read();
        try{
          sessionStorage.removeItem(KEY);
          sessionStorage.setItem(KEY,JSON.stringify({locale:a.hreflang,saved:Date.now(),preset:a.pathname+a.hash,settings,sound,presentation}));
        }catch{} // A public preset can still load without tab storage.
        return;
      }
      const snap=read(),hasList=!!(snap.names.length||snap.history.length);
      try{
        sessionStorage.removeItem(KEY);
        const json=hasList?pack(snap,true):null;
        if(hasList&&!json)throw Error('limits');
        const packet={locale:a.hreflang,destination:a.pathname+a.hash,presentation,saved:Date.now(),json,batch:snap.batch,angle:snap.angle,sound:snap.sound,example:snap.example,
          numbers:numbersForLanguage?.(),settings:hasList?undefined:snap.settings};
        // Prefer the active list if the extra restore point exceeds tab storage.
        if(snap.run){
          try{sessionStorage.setItem(KEY,JSON.stringify({...packet,before:snap.before,run:snap.run}));return}catch{}
        }
        if(snap.before){
          try{sessionStorage.setItem(KEY,JSON.stringify({...packet,before:snap.before}));return}catch{}
        }
        sessionStorage.setItem(KEY,JSON.stringify(packet));
      }catch{
        if(hasList&&!window.confirm(dlg.dataset.loss)){e.preventDefault();e.stopPropagation()}
      }
    },true);
    let data;
    try{data=languageCopy(sessionStorage,lang,Date.now(),location.pathname+location.hash,window.PickTickets?.readRange,window.RPInvite?.readStyle)}catch{}
    if(data)apply(data);
    return {presentation:data?.presentation,lock(busy){toggle.disabled=busy}};
  }
  return {validate,pack,unpack,languageCopy,parseSnapshot,rosterSummary,mount,KEY,TTL,MAX_BYTES};
});
