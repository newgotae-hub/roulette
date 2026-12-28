/* A local, user-selected draw file. Eligible tickets are rebuilt from past
   exclusions. No future winner, draw order or random source is imported. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./draw-prizes'));
  else window.PickDrawFile=factory(window.PickPrizes);
})(function(Prizes){
  'use strict';
  const TYPE='randomly-pick/luckydraw',VERSION=1,MAX=10000,LIMIT=4*1024*1024;
  const size=s=>new TextEncoder().encode(s).length;
  const valid=(s,max=32767)=>typeof s==='string'&&s.length>0&&s.length<=max&&s===s.trim()&&!/[\x00-\x1f\x7f]/u.test(s);
  const integer=(n,max)=>Number.isSafeInteger(n)&&n>0&&n<=max;
  const array=xs=>Array.isArray(xs)&&xs.length<=MAX;
  const texts=xs=>array(xs)&&xs.every(x=>valid(x));
  const unique=xs=>texts(xs)&&new Set(xs).size===xs.length;

  function eligible(pool,used){
    const ids=[];
    for(let i=0;i<pool.length;i++)if(!used.has(pool[i]))ids.push(i);
    return ids;
  }
  function linked(data){
    return !!data.directory||data.history.some(row=>!!row.people);
  }
  function validate(raw){
    if(!raw||raw.type!==TYPE||raw.version!==VERSION||!['basic','custom'].includes(raw.mode))return null;
    const {mode,pool,used,drawCount,speed,order,last,prize}=raw;
    const basic=mode==='basic';
    if(!unique(pool)||!pool.length||!unique(used)||!unique(last)||!array(raw.history)||
      !(prize===''||valid(prize))||(!last.length&&prize))return null;
    if(basic){
      const from=Number(pool[0]), width=pool[0].length;
      if(!/^[0-9]{1,6}$/.test(pool[0])||from+pool.length-1>999999||
         pool.some((v,i)=>v!==String(from+i).padStart(width,'0')))return null;
    }
    if(!integer(drawCount,MAX)||!integer(speed,3)||!['asc','order'].includes(order))return null;
    const roster=new Set(pool),excluded=new Set(used);
    if(used.some(code=>!roster.has(code))||last.some(code=>!excluded.has(code)))return null;
    const remaining=pool.length-used.length;
    let prizes=null;
    if(raw.prizes!==null){
      if(!Array.isArray(raw.prizes))return null;
      if(raw.prizes.length){
        const plan=Prizes.validate(raw.prizes,remaining);
        if(plan.error)return null;
        prizes=plan.tiers;
      }else prizes=[];
    }
    const history=[];
    const numbered=raw.history.some(row=>row?.draw!==undefined);
    let count=0,previous=0;
    for(const row of raw.history){
      if(!row||!unique(row.results)||!row.results.length||!valid(row.time,80)||
        !(row.prize===''||valid(row.prize)))return null;
      count+=row.results.length;
      if(count>MAX)return null;
      const item={time:row.time,prize:row.prize,results:row.results.slice()};
      if(numbered){
        if(!Number.isSafeInteger(row.draw)||row.draw<=previous||row.draw>999999999)return null;
        previous=item.draw=row.draw;
      }
      if(row.people!==undefined){
        if(!texts(row.people)||row.people.length!==item.results.length)return null;
        item.people=row.people.slice();
      }
      history.push(item);
    }
    const data={type:TYPE,version:VERSION,mode,pool:pool.slice(),used:pool.filter(n=>excluded.has(n)),
      drawCount,speed,order,last:last.slice(),prize,prizes,history};
    if(raw.lastDraw!==undefined){
      if(!Number.isSafeInteger(raw.lastDraw)||raw.lastDraw<(numbered?previous:history.length)||raw.lastDraw>999999999)return null;
      data.lastDraw=raw.lastDraw;
    }
    if(raw.directory!==undefined){
      if(basic||!texts(raw.directory)||raw.directory.length!==pool.length)return null;
      data.directory=raw.directory.slice();
    }
    return data;
  }
  function pack(snapshot,includeNames=false){
    const {mode,pool,drawCount,speed,order,last,prize,prizes,history}=snapshot;
    const data={type:TYPE,version:VERSION,mode,pool,drawCount,speed,order,last,prize,prizes,
      used:pool.filter(n=>snapshot.used.has(n)),
      lastDraw:snapshot.lastDraw,
      history:history.map(({time,prize,results,people,draw})=>includeNames&&people?{time,prize,results,people,draw}:{time,prize,results,draw})};
    if(includeNames&&snapshot.directory)data.directory=pool.map(n=>snapshot.directory.get(n));
    const safe=validate(data);
    if(!safe)return null;
    const raw=JSON.stringify(safe);
    return size(raw)<=LIMIT?raw:null;
  }
  function unpack(raw){
    if(typeof raw!=='string'||raw.length>LIMIT||size(raw)>LIMIT)return null;
    try{return validate(JSON.parse(raw.replace(/^\uFEFF/,'')))}catch{return null}
  }
  function recover(data){
    const directory=data.directory?new Map(data.pool.map((code,i)=>[code,data.directory[i]])):null;
    const used=new Set(data.used);
    const index=new Map(data.pool.map((code,i)=>[code,i]));
    return {directory,used,availableIds:eligible(data.pool,used),
      currentResult:data.last.map(label=>({label,id:index.get(label)}))};
  }
  function mount({read,apply,locked,lang}){
    const el=id=>document.getElementById('draw-file-'+id);
    const toggle=el('toggle'),modal=el('dialog');
    if(!toggle||!modal)return;
    const file=el('file'),error=el('error'),include=el('include');
    const preview=el('preview'),panel=el('actions');
    const fmt=new Intl.NumberFormat(lang).format;
    let revision=0,staged=null;
    function warn(key){
      error.hidden=false;error.textContent=error.dataset[key];
    }
    function reset(){
      revision++;staged=null;
      preview.hidden=true;panel.hidden=false;file.value='';
      error.hidden=true;include.checked=false;
    }
    function counts(data){
      const left=Array.isArray(data.used)?data.pool.length-data.used.length:eligible(data.pool,data.used).length;
      el('ready').textContent=fmt(left)+' / '+fmt(data.pool.length);
      el('rounds').textContent=fmt(data.history.length);
      el('prizes').textContent=data.prizes===null?'—':fmt(data.prizes.length);
    }
    function show(){
      reset();
      const data=read();
      el('opt').hidden=!linked(data);
      el('save').disabled=!data.pool.length;
      counts(data);
    }
    toggle.onclick=()=>{
      if(locked()||modal.open)return;
      show();modal.showModal();
    };
    el('close').onclick=()=>modal.close();
    el('save').onclick=()=>{
      if(locked()||!modal.open||staged)return;
      const data=read(),withNames=linked(data)&&include.checked;
      const raw=pack(data,withNames);
      if(!raw){warn('limit');return}
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
      link.download='randomly-pick-draw-'+(withNames?'private-':'')+Date.now()+'.json';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      modal.close();
    };
    el('open').onclick=()=>{error.hidden=true;file.value='';file.click()};
    file.onchange=async()=>{
      const item=file.files?.[0],token=++revision;
      if(!item||!modal.open||locked())return;
      if(item.size>LIMIT){warn('limit');return}
      let data;
      try{data=unpack(await item.text())}catch{}
      if(token!==revision||!modal.open||locked())return;
      if(!data){warn('bad');return}
      staged=data;
      counts(data);
      error.hidden=true;panel.hidden=true;preview.hidden=false;
      const hasNames=linked(data);
      el('names').hidden=!hasNames;
      el('apply').setAttribute('aria-describedby',hasNames?'draw-file-warning draw-file-names':'draw-file-warning');
      el('cancel').focus();
    };
    el('cancel').onclick=()=>{show();el('open').focus()};
    el('apply').onclick=()=>{
      if(!modal.open||locked()||!staged)return;
      apply(staged);modal.close();
    };
    modal.addEventListener('close',reset);
    // Locale switching is an explicit navigation. Never cache a private
    // directory or a draw history on a shared computer to make it work.
    document.addEventListener('click',e=>{
      const a=e.target.closest?.('#rp-languages a[hreflang]');
      if(!a||a.origin!==location.origin||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||
         e.button!==0||a.target&&a.target!=='_self')return;
      const data=read();
      const active=data.used.size||data.history.length||data.prizes||data.customPresent;
      if(locked()||active&&!window.confirm(modal.dataset.loss)){e.preventDefault();e.stopImmediatePropagation()}
    },true);
    return {lock(busy){toggle.disabled=busy}};
  }
  return {eligible,linked,validate,pack,unpack,recover,mount,MAX,LIMIT};
});
