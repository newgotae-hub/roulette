/* A five-day menu is a separate, no-repeat draw. Never modify the wheel or the spin log. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  if(!$('participant-list')||!$('spin-button')||!$('rp-award'))return;
  const {lang,wheel:w}=JSON.parse($('wc-data').textContent);
  const {copied}=JSON.parse($('wheel-actions-copy').textContent);
  const [,,current,,swap,copy,short,full]=w.week;
  const trigger=$('wc-week-open'),dialog=$('wc-week'),source=$('wc-week-source');
  const redraw=$('wc-week-draw'),share=$('wc-week-copy'),table=$('wc-week-days');
  const tip=$('wc-week-tip'),message=$('wc-week-status'),close=dialog.querySelector('.wc-close');
  const manual=document.createElement('textarea');
  manual.readOnly=true;manual.hidden=true;manual.rows=5;manual.dir='auto';
  manual.setAttribute('aria-label',copy);manual.onfocus=()=>manual.select();
  $('wc-week-actions').after(manual);
  const slotNames=Array.from({length:5},(_,i)=>{
    const date=new Date(Date.UTC(2024,0,1+i));
    const day=weekday=>new Intl.DateTimeFormat(lang,{weekday,timeZone:'UTC'}).format(date);
    return {short:day('short'),label:day('long')};
  });
  const unique=values=>[...new Set(values.map(s=>s.trim().normalize('NFC')).filter(Boolean))];
  let pools=[],menu=[],previous=null,stamp=0;
  const slots=slotNames.map((day,i)=>{
    const row=document.createElement('li'),label=document.createElement('span');
    const dish=document.createElement('bdi'),change=document.createElement('button');
    label.textContent=day.short;label.title=day.label;
    change.type='button';change.textContent=swap;
    change.setAttribute('aria-label',day.label+' · '+swap);
    change.onclick=()=>{
      if(!dialog.open||!menu.length)return;
      const other=pools[+source.value].filter(item=>!menu.includes(item));
      if(!other.length)return;
      menu[i]=other[RLTRandom.index(other.length)];
      paint(i);
    };
    row.append(label,dish,change);table.append(row);
    return {dish,change};
  });
  function paint(i){
    stamp++;share.textContent=copy;manual.value='';manual.hidden=true;
    // The dialog's close event may arrive after a quick reopen.
    previous={names:pools[0],src:source.value,menu:menu.slice()};
    const pool=pools[+source.value],ready=menu.length===5;
    tip.textContent=ready?(pool.length===5?full:''):short;tip.hidden=!tip.textContent;
    table.hidden=!ready;
    share.disabled=redraw.disabled=!ready;
    slots.forEach(({dish,change},j)=>{
      dish.textContent=menu[j]||'';
      change.hidden=pool.length<6;
    });
    message.textContent=typeof i==='number'?slotNames[i].label+' · '+menu[i]:'';
  }
  function draw(){
    const pool=pools[+source.value];
    menu=pool.length<5?[]:RLTRandom.shuffle(pool).slice(0,5);
    paint();
    if(menu.length===5)document.dispatchEvent(new Event('rp:wheel-menu'));
  }
  source.onchange=draw;
  redraw.onclick=()=>{
    draw();message.textContent=menu.join(' · ');
  };
  share.onclick=async()=>{
    if(!dialog.open||menu.length!==5)return;
    const text=menu.map((name,i)=>slotNames[i].label+' — '+name).join('\n');
    const token=++stamp;
    try{
      await navigator.clipboard.writeText(text);
      document.dispatchEvent(new Event('rp:wheel-copy-menu'));
      if(token===stamp&&dialog.open){message.textContent=copied;share.textContent=copied}
    }catch{
      if(token!==stamp||!dialog.open)return;
      message.textContent='';share.textContent=copy;
      manual.value=text;manual.hidden=false;manual.focus();manual.select();
      manual.scrollIntoView({block:'nearest'});
    }
  };
  trigger.onclick=()=>{
    if(dialog.open||$('spin-button').disabled||$('rp-award').open)return;
    const names=unique(RPickPaste.entries($('participant-list')));
    const options=[[current,names],[w.titles[2],w.sets[2]],[w.titles[3],w.sets[3]],[w.titles[4],w.sets[4]]];
    // Show each actual pool only once when the current list is itself a preset.
    pools=[];source.replaceChildren();
    for(const [key,list] of options){
      const duplicate=pools.findIndex(p=>p.length===list.length&&p.every((n,i)=>n===list[i]));
      const label=key===current?key+' ('+list.length+')':key;
      if(duplicate>=0){source.options[duplicate].text=label;continue}
      source.add(new Option(label,String(pools.length)));
      pools.push(list);
    }
    if(previous&&names.length===previous.names.length&&names.every((n,i)=>n===previous.names[i])){
      source.value=previous.src;menu=previous.menu.slice();paint();
    }else draw();
    close.setAttribute('aria-label',$('wc-shelf').querySelector('.wc-close').getAttribute('aria-label'));
    dialog.showModal();dialog.scrollTop=0;source.focus({preventScroll:true});
  };
  close.onclick=()=>dialog.close();
  dialog.onclose=()=>{
    if(dialog.open)return;
    stamp++;
    message.textContent='';manual.value='';manual.hidden=true;slots.forEach(({dish})=>{dish.textContent=''});
    pools=[];menu=[];trigger.focus({preventScroll:true});
  };
  $('participant-list').addEventListener('input',()=>{previous=null});
  const spin=$('spin-button');
  const sync=()=>{trigger.disabled=spin.disabled};
  new MutationObserver(sync).observe(spin,{attributes:true,attributeFilter:['disabled']});
  sync();trigger.hidden=false;
})();
