(() => {
  'use strict';
  const $=id=>document.getElementById(id), t=JSON.parse($('seat-copy').textContent);
  const box=$('roster'), grid=$('desks'), room=document.querySelector('.room');
  const modes=[...document.querySelectorAll('[data-mode]')],history=[];
  let rows=4,cols=6,mode='swap',selected=null,flipped=false,example=true;
  // Physical coordinates survive resizing and rotation. Occurrences distinguish namesakes.
  let slots={},fixed=new Set(),blocked=new Set(),students=new Map(),waiting=[];
  let display=new Map();
  // Rules are kept with this tab's undo state, never in student-facing output.
  let separate=[];
  const picker=$('seat-pairs'),first=$('pair-first'),second=$('pair-second'),addPair=$('pair-add');
  function selectedPair(){
    const ids=[...students.keys()];
    return [ids[first.selectedIndex-1],ids[second.selectedIndex-1]];
  }
  function checkPair(){
    const [a,b]=selectedPair();
    addPair.disabled=!a||!b||a===b||separate.some(pair=>pair.includes(a)&&pair.includes(b));
  }
  function pairControls(){
    const list=$('pair-list');
    $('pair-count').textContent=separate.length?' ('+separate.length+')':'';
    picker.hidden=$('numbers').checked||students.size<2||students.size>120;
    if(picker.hidden)picker.open=false;
    list.replaceChildren();
    for(const [i,field] of [first,second].entries()){
      field.replaceChildren();
      if(picker.open&&!picker.hidden){
        field.add(new Option(t.name+' '+(i+1),''));
        let n=0;
        for(const label of display.values())field.add(new Option(label,String(++n)));
      }
    }
    checkPair();
    if(!picker.open||picker.hidden)return;
    separate.forEach(([a,b],i)=>{
      const row=document.createElement('li'),text=document.createElement('span'),remove=document.createElement('button');
      for(const id of [a,b]){
        const label=document.createElement('bdi');
        label.textContent=display.get(id);
        if(id===b)text.append(' · ');
        text.append(label);
      }
      remove.type='button';remove.textContent=t.pair[3];
      remove.setAttribute('aria-label',t.pair[3]+' · '+text.textContent);
      remove.onclick=()=>{
        save();separate.splice(i,1);render();
        (list.children[Math.min(i,list.children.length-1)]?.lastElementChild||first).focus();
      };
      row.append(text,remove);list.append(row);
    });
  }
  first.onchange=second.onchange=checkPair;
  picker.ontoggle=pairControls;
  addPair.onclick=()=>{
    checkPair();
    if(addPair.disabled||picker.hidden||!picker.open)return;
    save();separate.push(selectedPair());render();first.focus();
  };
  const positions=()=>SeatPlan.places(rows,cols);
  function reconcile(){
    const keys=positions();
    students=SeatPlan.roster(box.value.split(/\n/));
    separate=separate.filter(pair=>Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&pair.every(id=>students.has(id)));
    const free=new Set(students.keys()), next={};
    for(const k of keys){
      if(!blocked.has(k)&&free.delete(slots[k]))next[k]=slots[k];
      else fixed.delete(k);
    }
    fixed=new Set([...fixed].filter(k=>keys.includes(k)));
    blocked=new Set([...blocked].filter(k=>keys.includes(k)));
    const open=keys.filter(k=>!blocked.has(k)&&!next[k]);
    const list=[...free];
    open.forEach((k,i)=>{if(i<list.length)next[k]=list[i]});
    slots=next;
    waiting=list.slice(open.length);
  }
  function snapshot(){
    return {rows,cols,flipped,example,separate:separate.slice(),move:$('move').checked,apart:$('apart').checked,text:box.value,slots:{...slots},fixed:[...fixed],blocked:[...blocked]};
  }
  function save(){
    history.push(snapshot());
    if(history.length>30)history.shift();
  }
  function restore(s){
    editing=false;$('move').checked=!!s.move;$('apart').checked=!!s.apart;
    separate=Array.isArray(s.separate)?s.separate.slice():[];
    rows=s.rows;cols=s.cols;flipped=s.flipped;example=s.example;box.value=s.text;
    slots=s.slots;fixed=new Set(s.fixed);blocked=new Set(s.blocked);selected=null;
    update();
  }
  function update(){
    reconcile();
    render();
  }
  const minSize=key=>Math.max(1,...[...fixed].map(k=>key==='rows'?Math.floor(k/10)+1:k%10+1));
  // Search displayed roster IDs, never a hidden name in number-only mode.
  const finder=$('seat-finder'),findButton=$('seat-find'),query=$('seat-query');
  const previous=$('seat-prev'),next=$('seat-next'),summary=$('seat-match');
  const findCaption=document.createElement('span');findButton.append(findCaption);
  let activeID=null,found=[],privateMode=false;
  function dismissFind(){
    finder.hidden=true;findButton.setAttribute('aria-expanded','false');
    query.value='';summary.textContent='';activeID=null;found=[];
    grid.querySelector('.located')?.classList.remove('located');
  }
  function locate(delta=0,jump=false){
    const numbers=$('numbers').checked;
    if(privateMode!==numbers||!students.size) dismissFind();
    privateMode=numbers;
    findButton.disabled=!students.size;
    findButton.title=numbers?t.findNumber:t.findName;
    findCaption.textContent=findButton.title;
    findButton.setAttribute('aria-label',findButton.title);
    query.placeholder=findButton.title;query.setAttribute('aria-label',findButton.title);
    if(finder.hidden)return;
    const lang=document.documentElement.lang;
    const fold=s=>s.trim().normalize('NFC').toLocaleLowerCase(lang);
    const term=fold(query.value);
    found=[];
    grid.querySelector('.located')?.classList.remove('located');
    if(term){
      const code=numbers?term.replace(/^#/,'').replace(/[０-９٠-٩۰-۹०-९๐-๙]/g,c=>{
        const n=c.charCodeAt(0);
        return String(n-[0xff10,0x660,0x6f0,0x966,0xe50].find(base=>n>=base&&n<=base+9));
      }):'';
      for(const [id,label] of display){
        if(numbers?/^\d+$/.test(code)&&Number(label.slice(1))===Number(code):fold(label).includes(term))found.push(id);
      }
    }
    next.disabled=previous.disabled=found.length<2;
    $('seat-jump').disabled=true;
    if(!found.length){
      activeID=null;summary.textContent=term?t.noMatches:'';return;
    }
    const i=(Math.max(0,found.indexOf(activeID))+delta+found.length)%found.length;
    activeID=found[i];
    const target=Array.from(grid.children).find(el=>slots[el.dataset.pos]===activeID);
    summary.textContent=[found.length>1?(i+1)+' / '+found.length:'',target?.title||t.waiting+' · '+display.get(activeID)].filter(Boolean).join(' · ');
    $('seat-jump').disabled=!target;
    target?.classList.add('located');
    if(target&&jump)target.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
    else if(target){
      const pane=grid.parentElement,b=target.getBoundingClientRect(),v=pane.getBoundingClientRect();
      if(b.left<v.left+5||b.right>v.right-5)pane.scrollBy({left:b.left+b.width/2-v.left-v.width/2,behavior:'instant'});
    }
  }
  findButton.onclick=()=>{
    if(!finder.hidden){dismissFind();return}
    finder.hidden=false;findButton.setAttribute('aria-expanded','true');
    locate();query.focus();
  };
  query.oninput=()=>{activeID=null;locate()};
  previous.onclick=()=>locate(-1);next.onclick=()=>locate(1);
  $('seat-jump').onclick=()=>{if(activeID!==null){query.blur();locate(0,true)}};
  query.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){e.preventDefault();dismissFind();findButton.focus()}
    if(e.key==='Enter'){e.preventDefault();$('seat-jump').click()}
  };
  function render(){
    const keys=positions(),capacity=keys.length-blocked.size;
    const focus=document.activeElement?.dataset?.pos,numbers=$('numbers').checked;
    display=SeatPlan.labels(students,numbers);pairControls();
    showError('mix-error');showError('file-error');
    box.hidden=numbers;box.disabled=numbers;
    $('hint').hidden=numbers;
    $('paste').disabled=numbers;$('example').disabled=numbers;
    $('clear').disabled=numbers||!students.size;
    $('save-chart').disabled=numbers||!!waiting.length||!students.size;
    $('total').textContent=students.size;
    $('rows').min=minSize('rows');$('cols').min=minSize('cols');
    $('rows').value=rows;$('cols').value=cols;
    $('occupied').textContent=t.seat+'  '+(students.size-waiting.length)+' / '+capacity;
    $('waiting').hidden=!waiting.length;
    $('waiting').textContent=waiting.length?t.waiting+' +'+waiting.length+' · '+waiting.slice(0,10).map(id=>display.get(id)).join(', ')+(waiting.length>10?' …':''):'';
    const fit=$('fit-seats');
    fit.hidden=true;
    if(waiting.length){
      const missing=students.size+blocked.size-120;
      if(missing>0){
        $('waiting').textContent+=' · '+(students.size>120?t.limit:t.reopen.replace('{n}',missing));
      }else{
        const [r,c]=roomFor(students.size);
        fit.textContent=t.expand+'  \u2066'+r+' × '+c+'\u2069';
        fit.hidden=false;
      }
    }
    for(const id of ['shuffle','print','csv','xlsx'])$(id).disabled=!!waiting.length||!students.size;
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
      const person=display.get(slots[k]),off=blocked.has(k),lock=fixed.has(k);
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
    grid.replaceChildren(fragment);locate();
    if(focus!==undefined)grid.querySelector('[data-pos="'+focus+'"]')?.focus({preventScroll:true});
  }
  function setMode(value){mode=value;selected=null;render()}
  modes.forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
  // The room stays physically LTR, including in Arabic. DOM order follows the flipped view.
  grid.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return;
    const seat=e.target.closest('button');
    if(!seat||seat.disabled)return;
    if(e.key==='Escape'&&selected!==null){
      e.preventDefault();selected=null;render();return;
    }
    const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[e.key];
    if(typeof step!=='number')return;
    e.preventDefault();
    const seats=Array.from(grid.children),start=seats.indexOf(seat);
    for(let i=start+step;i>=0&&i<seats.length;i+=step){
      if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&Math.floor(i/cols)!==Math.floor(start/cols))break;
      if(!seats[i].disabled){seats[i].focus();break}
    }
  });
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
    document.dispatchEvent(new Event('rp:tool-start'));
    if(!students.size||waiting.length)return;
    const result=SeatPlan.mix({...values(),separate},RLTRandom.shuffle);
    if(!result){showError('mix-error',t.noFit);return}
    save();selected=null;slots=result;render();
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
  function roomFor(size){
    let r=rows,c=cols;
    while(r<12&&r*c-blocked.size<size)r++;
    while(c<10&&r*c-blocked.size<size)c++;
    return [r,c];
  }
  function fitRoster(size){[rows,cols]=roomFor(size)}
  $('fit-seats').onclick=()=>{
    if(!waiting.length||students.size+blocked.size>120)return;
    save();selected=null;fitRoster(students.size);update();
    $('shuffle').focus();
  };
  function fill(names,sample=false){
    dismissFind();
    if(sample){rows=4;cols=6;blocked.clear();flipped=false}
    editing=false;
    separate=[];
    box.value=names.join('\n');box.scrollTop=0;
    example=sample;slots={};fixed.clear();selected=null;mode='swap';
    fitRoster(names.length);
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
  function values(){
    return {rows,cols,slots,students,fixed,blocked,flipped,names:[...students.values()],
      move:$('move').checked,apart:$('apart').checked,numbers:$('numbers').checked};
  }
  function showError(node,message=''){
    $(node).hidden=!message;$(node).textContent=message;
  }
  function paste(raw,atCursor=false){
    const data=RPickPaste.rows(raw).filter(row=>row.some(Boolean));
    if(!data.length||$('numbers').checked)return;
    const old=box.value;
    const start=atCursor?box.selectionStart:old.length;
    const end=atCursor?box.selectionEnd:old.length;
    const all=example||!old.trim()||(start===0&&end===old.length);
    const accept=(values,replace=false)=>{
      if(box.value!==old||$('numbers').checked||!values.length)return;
      $('hint').textContent=t.hint;
      save();
      if(all||replace){fill(values);return}
      // Preserve existing seats by student identity. Only a full replacement
      // starts a fresh layout. Treat each incoming cell as a separate line.
      const prefix=old.slice(0,start).replace(/\n+$/,'');
      const suffix=old.slice(end).replace(/^\n+/,'');
      const inserted=(prefix?prefix+'\n':'')+values.join('\n');
      box.value=inserted+(suffix?'\n'+suffix:'');
      box.setSelectionRange(inserted.length,inserted.length);
      if(!suffix)box.scrollTop=box.scrollHeight;
      editing=false;selected=null;
      fitRoster(box.value.split('\n').filter(name=>name.trim()).length);
      update();
    };
    if(window.RPickColumns?.offer(box,data,accept,all))return;
    accept(data.flat().filter(Boolean));
  }
  $('numbers').onchange=()=>{
    selected=null;editing=false;render();
  };
  $('move').onchange=$('apart').onchange=()=>showError('mix-error');
  function download(content,type,name){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }
  function writeFile(empty){
    if(!empty&&($('numbers').checked||waiting.length||!students.size))return;
    showError('file-error');
    try{
      download(SeatPlan.write(values(),empty),'application/json',empty?'randomly-pick-room.json':'randomly-pick-seats.json');
    }catch{showError('file-error',t.fail)}
  }
  $('save-chart').onclick=()=>writeFile(false);
  $('save-room').onclick=()=>writeFile(true);
  $('open-chart').onclick=()=>$('chart-file').click();
  $('chart-file').onchange=async()=>{
    const file=$('chart-file').files[0];$('chart-file').value='';
    if(!file)return;
    try{
      if(file.size>SeatPlan.maxBytes)throw Error();
      const data=SeatPlan.read(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
      save();restore(data);setMode('swap');
    }catch{showError('file-error',t.badFile)}
  };
  $('xlsx').onclick=()=>{
    showError('mix-error');
    try{
      PickWorkbook.download(SeatPlan.sheets(values(),t,document.documentElement.lang==='ar'),t.title);
    }catch{showError('mix-error',t.fail)}
  };
  $('paste').onclick=async()=>{
    const before=box.value;
    try{
      const raw=await navigator.clipboard.readText();
      if(box.value!==before||box.disabled)return;
      if(raw.trim()){paste(raw);return}
    }catch{}
    if(box.value!==before||box.disabled)return;
    box.focus();
    if(!example)box.setSelectionRange(box.value.length,box.value.length);
    $('hint').textContent='Ctrl + V / ⌘ V · '+t.hint;
  };
  document.addEventListener('paste',e=>{
    if(e.target===query||e.defaultPrevented||document.querySelector('dialog[open]')||$('numbers').checked||e.target.type==='number')return;
    const raw=e.clipboardData?.getData('text/plain');
    if(!raw?.trim())return;
    const cell=/<table\b|urn:schemas-microsoft-com:office:excel/i.test(e.clipboardData.getData('text/html'));
    if(!example&&e.target===box&&!cell&&!/[\r\n\t]/.test(raw))return;
    e.preventDefault();paste(raw,e.target===box);
  });
  $('print').onclick=()=>window.print();
  $('csv').onclick=()=>{
    const quote=value=>'"'+(/^[=+\-@\t\r\n＝＋－＠]/.test(value)?"'":'')+value.replaceAll('"','""')+'"';
    const keys=positions(),lines=[];
    if(flipped)keys.reverse();
    for(let i=0;i<keys.length;i+=cols){
      lines.push(keys.slice(i,i+cols).map(k=>quote(blocked.has(k)?'×':display.get(slots[k])||'')).join(','));
    }
    if(flipped)lines.push(quote(t.board));else lines.unshift(quote(t.board));
    download('\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8',t.title+'.csv');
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
    if(example&&!history.length&&!$('numbers').checked&&!$('move').checked&&!$('apart').checked)return;
    try{sessionStorage.setItem('rp:seat-plan',JSON.stringify({created:Date.now(),numbers:$('numbers').checked,plan:snapshot()}))}catch{}
  }));
  const incoming=take('rp:seats'),prior=take('rp:seat-plan');
  if(Array.isArray(incoming?.names)){
    if(Number.isInteger(incoming.rows)&&incoming.rows>=1&&incoming.rows<=12&&Number.isInteger(incoming.cols)&&
       incoming.cols>=1&&incoming.cols<=10&&incoming.rows*incoming.cols>=incoming.names.length){
      rows=incoming.rows;cols=incoming.cols;
    }
    fill(incoming.names);
    if(students.size&&students.size===incoming.names.length)document.dispatchEvent(new Event('rp:tool-handoff'));
  }
  else if(prior?.plan){$('numbers').checked=prior.numbers===true;restore(prior.plan)}
  else fill(t.names,true);
})();
