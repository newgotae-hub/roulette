(() => {
  'use strict';
  const $=id=>document.getElementById('kt-'+id);
  const P=window.PickKitPaper,art=window.PickKitArt;
  const {words:t,lang,layouts,items}=JSON.parse($('copy').textContent);
  const registry=new Map(items.map(a=>[a.route,a])),rtl=lang==='ar';
  const title=$('title'),paper=$('paper'),poster=$('poster'),dlg=$('large'),viewer=$('viewer');
  const themes={school:'#175e67',draw:'#904929',sport:'#294e89',game:'#615683'};
  const presets=Object.keys(layouts);
  const fields=[...$('links').querySelectorAll('select')];
  const modes=[...document.querySelectorAll('#handouts [data-kit]')];
  const actions=['pdf','png','print','enlarge'].map($);
  const board=Object.fromEntries(presets.map(k=>[k,{text:'',slots:layouts[k].slice()}]));
  let kind='school',busy=false,shown=null,queued=0;

  const localeKey='rp:guides:poster';
  // Carry a poster between languages only after a language link is followed.
  // Custom headings never enter URLs or the document title, including on print.
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    const link=e.target.closest?.('#rp-languages a[hreflang]');
    if(!link||link.origin!==location.origin||link.target&&link.target!=='_self')return;
    if(kind===presets[0]&&paper.value==='A4'&&presets.every(k=>!board[k].text&&board[k].slots.every((s,i)=>s===layouts[k][i])))return;
    try{
      sessionStorage.setItem(localeKey,JSON.stringify({kind,board,paper:paper.value,path:link.pathname,time:Date.now()}));
      link.hash='handouts';
    }catch{e.preventDefault();error(t.fail)}
  });
  try{
    const raw=sessionStorage.getItem(localeKey);sessionStorage.removeItem(localeKey);
    if(raw&&location.hash==='#handouts'){
      const data=JSON.parse(raw),age=Date.now()-data.time;
      if(Number.isSafeInteger(data.time)&&age>=0&&age<90000&&data.path===location.pathname&&presets.includes(data.kind)&&
        ['A4','Letter'].includes(data.paper)&&presets.every(k=>{
          const plan=data.board?.[k],slots=plan?.slots;
          return typeof plan?.text==='string'&&plan.text.length<=48&&Array.isArray(slots)&&slots.length===4&&
            slots.every(v=>v===''||registry.has(v))&&new Set(slots.filter(Boolean)).size===slots.filter(Boolean).length;
        })){
        kind=data.kind;paper.value=data.paper;
        for(const k of presets)board[k]=data.board[k];
      }
    }
  }catch{}
  function error(message=''){
    $('error').textContent=message;
    $('error').hidden=!message;
  }
  function available(){
    for(const b of actions)b.disabled=busy||!shown;
    for(const el of [...modes,...fields,paper,title])el.disabled=busy;
  }
  function refresh(){
    const choices=board[kind].slots;
    const cards=choices.map((key,slot)=>key&&({...registry.get(key),slot})).filter(Boolean);
    error();
    for(const [i,select] of fields.entries()){
      select.value=choices[i];
      for(const option of select.options)option.disabled=!!(option.value&&choices.includes(option.value)&&option.value!==choices[i]);
      const link=select.closest('.kt-line').querySelector('a'),item=registry.get(choices[i]);
      if(item){
        link.href=item.path;link.setAttribute('aria-label',item.label);link.title=item.label;link.removeAttribute('aria-disabled');
      }else{
        link.removeAttribute('href');link.removeAttribute('title');link.removeAttribute('aria-label');link.setAttribute('aria-disabled','true');
      }
    }
    shown=null;poster.hidden=!cards.length;
    if(cards.length){
      const heading=board[kind].text.trim()||t[kind];
      const config={cards,lang,tone:themes[kind],title:heading,scan:t.scan,privacy:t.privacy};
      const page=P.layout(cards.length,paper.value,rtl);
      try{
        art.render(poster,page,config);
        shown={config,page};
      }catch{error(t.fail);poster.hidden=true}
    }else error(t.empty);
    $('enlarge').hidden=!shown;
    available();
  }
  function changePreset(next){
    kind=next;
    modes.forEach(el=>el.setAttribute('aria-pressed',el.dataset.kit===kind));
    title.value=board[kind].text;title.placeholder=t[kind];
    $('tip').textContent=t[kind+'Tip'];
    refresh();
  }
  for(const [i,field] of fields.entries()){
    const choices=[new Option(t.skip,'')];
    for(const item of items)choices.push(new Option(item.label,item.route));
    field.replaceChildren(...choices);
    field.onchange=()=>{
      const slots=board[kind].slots;
      if(field.value===''||registry.has(field.value)&&!slots.includes(field.value))slots[i]=field.value;
      refresh();
    };
  }
  modes.forEach(el=>el.onclick=()=>changePreset(el.dataset.kit));
  paper.onchange=refresh;
  title.oninput=()=>{
    board[kind].text=title.value;
    if(queued)cancelAnimationFrame(queued);
    queued=requestAnimationFrame(()=>{queued=0;if(!busy)refresh()});
  };
  function ensure(){
    if(queued){cancelAnimationFrame(queued);queued=0;refresh()}
    return !!shown&&!busy;
  }
  $('enlarge').onclick=()=>{
    if(!ensure())return;
    const {config,page}=shown;
    viewer.width=page.width;viewer.height=page.height;
    viewer.getContext('2d').drawImage(poster,0,0);
    const wrap=viewer.parentElement;
    wrap.querySelectorAll('a').forEach(a=>a.remove());
    page.slots.forEach(({x,y,w,h},i)=>{
      const a=document.createElement('a'),item=config.cards[i];
      a.href=item.path;a.title=item.label;a.setAttribute('aria-label',item.label);
      const pct=(value,max)=>value*100/max+'%';
      Object.assign(a.style,{left:pct(x,page.width),top:pct(y,page.height),width:pct(w,page.width),height:pct(h,page.height)});
      wrap.append(a);
    });
    dlg.showModal();dlg.scrollTop=0;
  };
  dlg.addEventListener('close',()=>{viewer.width=1;viewer.height=1});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  const encode=(el,type)=>new Promise((resolve,reject)=>el.toBlob(blob=>blob?resolve(blob):reject(Error('Export')),type,.966));
  async function save(format){
    if(!ensure())return;
    const {config,page}=shown;
    busy=true;available();error();
    let artboard;
    try{
      if(document.fonts)await document.fonts.ready;
      let file;
      if(format==='pdf'){
        artboard=document.createElement('canvas');
        art.render(artboard,page,config,true);
        const bg=await encode(artboard,'image/jpeg');
        if(bg.type!=='image/jpeg')throw Error('Image format');
        file=P.documentFile(page,config.cards,new Uint8Array(await bg.arrayBuffer()));
      }else file=await encode(poster,'image/png');
      const a=document.createElement('a');
      const url=URL.createObjectURL(file);
      a.href=url;a.download='randomly-pick-'+lang+'-'+kind+'-qr-'+page.paper+'.'+format;
      document.body.append(a);
      try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
    }catch{error(t.fail)}
    finally{
      if(artboard){artboard.width=1;artboard.height=1}
      busy=false;available();
    }
  }
  $('pdf').onclick=()=>save('pdf');
  $('png').onclick=()=>save('png');
  $('print').onclick=()=>{
    if(!ensure())return;
    const print=document.createElement('canvas'),styles=document.createElement('style');
    print.id='kt-paper-only';
    print.width=poster.width;print.height=poster.height;
    print.getContext('2d').drawImage(poster,0,0);
    styles.textContent='@media print{@page{size:'+shown.page.paper+' portrait;margin:0}}';
    document.head.append(styles);document.body.append(print);document.body.classList.add('kt-printing');
    try{window.print()}finally{document.body.classList.remove('kt-printing');styles.remove();print.remove()}
  };
  changePreset(kind);
  if(document.fonts)document.fonts.ready.then(()=>{if(!busy)refresh()});
  window.addEventListener('pageshow',e=>{if(e.persisted)changePreset(kind)});
})();
