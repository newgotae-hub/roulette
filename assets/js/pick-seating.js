(() => {
  'use strict';
  const $=id=>document.getElementById(id), t=JSON.parse($('seat-copy').textContent);
  const box=$('roster'), grid=$('desks'), room=document.querySelector('.room'), picker=$('columns');
  const modes=[...document.querySelectorAll('[data-mode]')],history=[];
  let rows=4,cols=6,mode='swap',selected=null,flipped=false,example=true,sheet=[];
  // Physical coordinates survive resizing and rotation. Occurrences distinguish namesakes.
  let slots={},fixed=new Set(),blocked=new Set(),students=new Map(),waiting=[];
  const positions=()=>Array.from({length:rows*cols},(_,i)=>Math.floor(i/cols)*10+i%cols);
  function reconcile(shuffle=false){
    const keys=positions(),counts=new Map();
    students=new Map();
    for(const raw of box.value.split(/\n/)){
      const name=raw.trim();
      if(!name)continue;
      const n=(counts.get(name)||0)+1;
      counts.set(name,n);
      students.set(JSON.stringify([name,n]),name);
    }
    const free=new Set(students.keys()), next={};
    for(const k of keys){
      if(!blocked.has(k)&&(!shuffle||fixed.has(k))&&free.delete(slots[k]))next[k]=slots[k];
      else fixed.delete(k);
    }
    fixed=new Set([...fixed].filter(k=>keys.includes(k)));
    blocked=new Set([...blocked].filter(k=>keys.includes(k)));
    const open=keys.filter(k=>!blocked.has(k)&&!next[k]);
    const list=[...free];
    // Empty, usable desks participate in the draw as well.
    (shuffle?RLTRandom.shuffle(open):open).forEach((k,i)=>{if(i<list.length)next[k]=list[i]});
    slots=next;
    waiting=list.slice(open.length).map(id=>students.get(id));
  }
  function snapshot(){
    return {rows,cols,flipped,example,text:box.value,slots:{...slots},fixed:[...fixed],blocked:[...blocked]};
  }
  function save(){
    history.push(snapshot());
    if(history.length>30)history.shift();
  }
  function restore(s){
    rows=s.rows;cols=s.cols;flipped=s.flipped;example=s.example;box.value=s.text;
    slots=s.slots;fixed=new Set(s.fixed);blocked=new Set(s.blocked);selected=null;
    update();
  }
  function update(shuffle=false){
    reconcile(shuffle);
    render();
  }
  const minSize=key=>Math.max(1,...[...fixed].map(k=>key==='rows'?Math.floor(k/10)+1:k%10+1));
  function render(){
    const keys=positions(),capacity=keys.length-blocked.size;
    const focus=document.activeElement?.dataset?.pos;
    $('total').textContent=students.size;
    $('rows').min=minSize('rows');$('cols').min=minSize('cols');
    $('rows').value=rows;$('cols').value=cols;
    $('occupied').textContent=t.seat+'  '+(students.size-waiting.length)+' / '+capacity;
    $('waiting').hidden=!waiting.length;
    $('waiting').textContent=waiting.length?t.waiting+' +'+waiting.length+' · '+waiting.slice(0,10).join(', ')+(waiting.length>10?' …':''):'';
    for(const id of ['shuffle','print','csv'])$(id).disabled=!!waiting.length||!students.size;
    $('undo').disabled=!history.length;
    $('flip').setAttribute('aria-pressed',flipped);
    $('tip').textContent=t[mode+'Tip'];
    modes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
    document.querySelectorAll('[data-step]').forEach(b=>{
      const field=$(b.dataset.step);
      b.disabled=+field.value===+(+b.dataset.d<0?field.min:field.max);
    });
    room.classList.toggle('flipped',flipped);
    grid.style.setProperty('--cols',cols);
    grid.style.setProperty('--rows',rows);
    grid.style.setProperty('--size',Math.min(15,Math.floor(120/cols))+'pt');
    const fragment=document.createDocumentFragment();
    for(const [i,k] of keys.entries()){
      const seat=document.createElement('button'),num=document.createElement('small'),name=document.createElement('bdi');
      const person=students.get(slots[k]),off=blocked.has(k),lock=fixed.has(k);
      seat.dataset.pos=k;
      seat.className='desk'+(off?' blocked':lock?' fixed':!person?' empty':'')+(selected===k?' chosen':'');
      seat.disabled=mode==='swap'?(off||lock):mode==='lock'?!person:lock;
      num.textContent=String(i+1).padStart(2,'0');
      name.textContent=off?'×':person||'—';
      const label=t.seat+' '+(i+1)+' · '+(off?t.block:person||t.empty)+(lock?' · '+t.lock:'');
      seat.title=label;seat.setAttribute('aria-label',label);
      seat.setAttribute('aria-pressed',mode==='lock'?lock:mode==='block'?off:selected===k);
      seat.append(num,name);
      if(lock)seat.append(modes[1].querySelector('svg').cloneNode(true));
      if(flipped)fragment.prepend(seat);else fragment.append(seat);
    }
    grid.replaceChildren(fragment);
    if(focus!==undefined)grid.querySelector('[data-pos="'+focus+'"]')?.focus({preventScroll:true});
  }
  function setMode(value){mode=value;selected=null;render()}
  modes.forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
  grid.onclick=e=>{
    const seat=e.target.closest('button');
    if(!seat||seat.disabled)return;
    const k=Number(seat.dataset.pos);
    if(mode==='swap'){
      if(selected===null||selected===k){selected=selected===k?null:k;render();return}
      save();
      [slots[k],slots[selected]]=[slots[selected],slots[k]];
      selected=null;
    }else{
      save();
      const set=mode==='lock'?fixed:blocked;
      if(set.has(k))set.delete(k);else set.add(k);
    }
    update();
  };
  $('undo').onclick=()=>{if(history.length)restore(history.pop())};
  $('flip').onclick=()=>{save();flipped=!flipped;selected=null;render()};
  $('shuffle').onclick=()=>{
    save();selected=null;update(true);
    if(students.size&&!waiting.length)document.dispatchEvent(new Event('rp:tool-result'));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      grid.querySelectorAll('.desk:not(.fixed,.blocked) bdi').forEach((el,i)=>el.animate?.(
        [{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:235,delay:i%24*12,fill:'both'}));
    }
  };
  function resize(field,n){
    const minFixed=minSize(field);
    const v=Math.min(+$(field).max,Math.max(minFixed,Math.floor(n)||1));
    if(v!==+({rows,cols}[field])){
      save();selected=null;
      if(field==='rows')rows=v;else cols=v;
    }
    update();
  }
  for(const key of ['rows','cols'])$(key).onchange=()=>resize(key,+$(key).value);
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>resize(b.dataset.step,+$(b.dataset.step).value+Number(b.dataset.d)));
  function fill(names,sample=false){
    if(sample){rows=4;cols=6;blocked.clear();flipped=false}
    editing=false;
    box.value=names.join('\n');box.scrollTop=0;
    example=sample;slots={};fixed.clear();selected=null;mode='swap';
    while(rows<12&&rows*cols-blocked.size<names.length)rows++;
    while(cols<10&&rows*cols-blocked.size<names.length)cols++;
    update();
  }
  $('example').onclick=()=>{save();fill(t.names,true)};
  $('clear').onclick=()=>{save();fill([]);box.focus()};
  let editing=false;
  box.onblur=()=>{editing=false};
  box.onfocus=()=>{if(example)box.select()};
  box.onbeforeinput=()=>{
    if(!editing){save();editing=true}
    if(example){box.value='';example=false}
  };
  box.oninput=()=>{
    example=false;selected=null;update();
  };
  const header=/^(이름|성명|학생\s*이름|name|full name|student name|名前|氏名|姓名|名字|nombre|nome|nom|naam|имя|الاسم|اسم|नाम|nama|ad soyad|ad|họ và tên|tên|ชื่อ|ชื่อ-นามสกุล)$/iu;
  function paste(raw){
    const data=RPickPaste.rows(raw).filter(row=>row.some(Boolean));
    if(!data.length)return;
    const width=data.reduce((n,row)=>Math.max(n,row.length),1);
    const found=data[0].findIndex(x=>header.test(x));
    if(width===1){
      const names=data.slice(found===0&&data.length>1?1:0).flat().filter(Boolean);
      save();fill(names);return;
    }
    sheet=data;
    const select=$('column');
    select.replaceChildren();
    for(let i=0;i<width;i++){
      const preview=data.slice(0,4).map(r=>r[i]).filter(Boolean).join(' · ').slice(0,70);
      select.add(new Option((i+1)+' — '+preview,i));
    }
    select.add(new Option(t.all,'all'));
    const likely=(data[1]||data[0]).findIndex(x=>/\p{L}/u.test(x));
    select.value=String(found>=0?found:Math.max(0,likely));
    $('skip').checked=found>=0&&data.length>1;
    picker.showModal();
  }
  $('cancel').onclick=()=>picker.close();
  picker.onclose=()=>{sheet=[];$('column').replaceChildren()};
  $('apply').onclick=()=>{
    const key=$('column').value,body=sheet.slice($('skip').checked?1:0);
    const names=(key==='all'?body.flat():body.map(r=>r[key])).filter(Boolean);
    if(!names.length){$('column').focus();return}
    save();fill(names);picker.close();
  };
  $('paste').onclick=async()=>{
    try{
      const raw=await navigator.clipboard.readText();
      if(raw.trim()){paste(raw);return}
    }catch{}
    box.focus();box.select();$('hint').textContent='Ctrl + V / ⌘ V · '+t.hint;
  };
  document.addEventListener('paste',e=>{
    if(picker.open||e.target.type==='number')return;
    const raw=e.clipboardData?.getData('text/plain');
    if(!raw?.trim())return;
    if(!example&&e.target===box&&!/[\r\n\t]/.test(raw))return;
    e.preventDefault();paste(raw);
  });
  $('print').onclick=()=>window.print();
  $('csv').onclick=()=>{
    const quote=value=>'"'+(/^[=+\-@\t\r\n＝＋－＠]/.test(value)?"'":'')+value.replaceAll('"','""')+'"';
    const keys=positions(),lines=[];
    if(flipped)keys.reverse();
    for(let i=0;i<keys.length;i+=cols){
      lines.push(keys.slice(i,i+cols).map(k=>quote(blocked.has(k)?'×':students.get(slots[k])||'')).join(','));
    }
    if(flipped)lines.push(quote(t.board));else lines.unshift(quote(t.board));
    const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.download=t.title+'.csv';a.href=url;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  // One same-tab transfer, consumed immediately on arrival. Never include names in URLs.
  function take(key){
    try{
      const raw=sessionStorage.getItem(key);sessionStorage.removeItem(key);
      const handoff=JSON.parse(raw);
      const age=Date.now()-handoff?.created;
      if(Number.isSafeInteger(handoff?.created)&&age>=0&&age<90000)return handoff;
    }catch{}
  }
  document.querySelectorAll('#rp-languages a').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(example&&!history.length)return;
    try{sessionStorage.setItem('rp:seat-plan',JSON.stringify({created:Date.now(),plan:snapshot()}))}catch{}
  }));
  const incoming=take('rp:seats'),prior=take('rp:seat-plan');
  if(Array.isArray(incoming?.names)){
    if(Number.isInteger(incoming.rows)&&incoming.rows>=1&&incoming.rows<=12&&Number.isInteger(incoming.cols)&&
       incoming.cols>=1&&incoming.cols<=10&&incoming.rows*incoming.cols>=incoming.names.length){
      rows=incoming.rows;cols=incoming.cols;
    }
    fill(incoming.names);
  }
  else if(prior?.plan)restore(prior.plan);
  else fill(t.names,true);
})();
