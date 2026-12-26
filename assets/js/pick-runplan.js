/* The schedule and any pasted prize names live only in the current document. */
(()=>{
  'use strict';
  const R=window.RaffleSchedule,$=id=>document.getElementById('run-'+id);
  const lang=document.documentElement.lang,t=JSON.parse($('copytext').textContent);
  const fmt=new Intl.NumberFormat(lang).format;
  const list=$('items'),template=list.firstElementChild.cloneNode(true);
  let latest=null,previous=null,copySerial=0;
  const raw=()=>Array.from(list.children,row=>Array.from(row.querySelectorAll('input'),el=>el.value));
  const node=(tag,s)=>{
    const el=document.createElement(tag);
    el.textContent=s;
    return el;
  };
  function display(){
    const tiers=Array.from(list.children,row=>{
      const [name,w,a]=row.querySelectorAll('input');
      return [name.value,w.valueAsNumber,a.valueAsNumber];
    });
    latest=R.plan({tiers,seconds:$('seconds').valueAsNumber,start:$('start').value,entries:$('entries').valueAsNumber});
    const ok=latest&&latest.left>=0;
    $('error').hidden=!!ok;
    $('save').disabled=$('print').disabled=!ok;
    $('result').hidden=!ok;
    $('copybox').hidden=true;$('copy').textContent=t.copy;
    copySerial++;
    if(!ok){
      $('error').textContent=!latest?t.bad:t.short+' · '+fmt(-latest.left);
      return;
    }
    $('wins').textContent=fmt(latest.wins);
    $('alts').textContent=fmt(latest.alts);
    $('remaining').textContent=fmt(latest.left);
    const rows=latest.rows.map(row=>{
      const tr=document.createElement('tr');
      const th=node('th',row.name);
      th.dir='auto';th.scope='row';
      const first=node('td',R.clock(row.finish)),last=node('td',R.clock(row.last));
      first.dir=last.dir='ltr';
      tr.append(th,first,last);
      return tr;
    });
    $('times').tBodies[0].replaceChildren(...rows);
    $('wrap').hidden=latest.last<86400;
    $('words').textContent=R.announce(latest,t,fmt);
  }
  function replace(rows,focus=-1){
    list.replaceChildren(...rows.map((values,i)=>{
      const row=template.cloneNode(true);
      row.querySelectorAll('input').forEach((el,j)=>{
        el.value=values[j];
        if(j)el.setAttribute('aria-label',[t.win,t.alt][j-1]+' '+fmt(i+1));
      });
      row.querySelector('b').textContent=fmt(i+1);
      const del=row.querySelector('button');
      del.disabled=rows.length===1;
      del.setAttribute('aria-label',t.remove+' '+fmt(i+1));
      del.onclick=()=>{
        previous=raw();replace(previous.filter((_,k)=>k!==i),Math.min(i,previous.length-2));
      };
      return row;
    }));
    $('add').disabled=rows.length>=R.limits.tiers;
    $('undo').disabled=!previous;
    display();
    if(focus>=0)list.children[focus].querySelector('input').select();
  }
  let beforeFocus=null;
  list.addEventListener('focusin',e=>{
    if(e.target.tagName==='INPUT')beforeFocus=raw();
  });
  list.addEventListener('input',()=>{
    if(beforeFocus){
      previous=beforeFocus;beforeFocus=null;$('undo').disabled=false;
    }
  });
  $('add').onclick=()=>{
    if(list.children.length>=R.limits.tiers)return;
    previous=raw();
    const names=new Set(previous.map(row=>row[0].trim()));
    let i=0,label;
    do{label=t.prize+' '+String.fromCharCode(65+i++)}while(names.has(label));
    replace([...previous,[label,1,0]],previous.length);
  };
  $('undo').onclick=()=>{
    if(!previous)return;
    const prior=previous;previous=null;replace(prior);
  };
  $('paste').onclick=async()=>{
    const el=$('sheet'),before=el.value;
    try{
      const text=await navigator.clipboard.readText();
      if(el.value!==before||!$('bulk').open)return;
      if(text?.trim())el.setRangeText(text,el.selectionStart,el.selectionEnd,'end');
    }catch{el.placeholder='Ctrl+V / ⌘V'}
    $('paste-warning').hidden=true;
    el.focus();
  };
  $('apply').onclick=()=>{
    const matrix=window.RPickPaste.rows($('sheet').value);
    const rows=R.parse(matrix,$('header').checked);
    $('paste-warning').hidden=!!rows;
    if(!rows)return;
    previous=raw();
    $('sheet').value='';$('header').checked=false;$('bulk').open=false;
    replace(rows);
    list.querySelector('input').focus();
  };
  $('sheet').oninput=$('header').onchange=()=>{$('paste-warning').hidden=true};
  $('copy').onclick=async()=>{
    if(!latest||latest.left<0)return;
    const index=++copySerial,words=$('words').textContent;
    try{
      await navigator.clipboard.writeText(words);
      if(index!==copySerial)return;
      $('copy').textContent=t.copied;
      setTimeout(()=>{if(index===copySerial)$('copy').textContent=t.copy},2200);
    }catch{
      if(index!==copySerial)return;
      $('copybox').hidden=false;$('copybox').value=words;$('copybox').select();
    }
  };
  $('save').onclick=()=>{
    display();
    if(!latest||latest.left<0)return;
    window.PickWorkbook.download(R.workbook(latest,t,lang==='ar'),'Raffle-'+Date.now());
  };
  $('print').onclick=()=>{
    display();
    if(!latest||latest.left<0)return;
    document.body.classList.add('print-runplan');
    try{window.print()}finally{document.body.classList.remove('print-runplan')}
  };
  for(const el of [list,$('start'),$('seconds'),$('entries')])el.addEventListener('input',display);
  replace(raw());
  window.addEventListener('pageshow',display);
})();
