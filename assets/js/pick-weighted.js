(() => {
  'use strict';
  const W=window.RPWeighted,E=window.PickEvent,{$,t,make}=E;
  const rows=$('ww-rows'),spin=$('ww-spin'),wheel=$('ww-wheel'),status=$('ww-status'),stats=$('ww-stats');
  const rtl=wheel.closest('main')?.dir==='rtl'||document.documentElement.dir==='rtl';
  const ctx=wheel.getContext('2d'),duration=$('ww-duration'),times=$('ww-times');
  const colors=['#263c5c','#b6c9e0','#d7e7de','#9fa9c3','#e9d9bd','#536f8f','#a5cfc4','#e0e5ed'];
  const palettes=[colors,
    ['#25495f','#91ddd5','#c6dee5','#78b9cd','#d2ebdf','#336864','#abd4e8','#b3e1ce'],
    ['#333963','#a0b8f8','#dae1ff','#aeb1e0','#ede3fa','#51528a','#baa9e8','#d7cbfa'],
    ['#6e392e','#f6b68b','#ffe0a2','#eca697','#f5cbaf','#814d47','#f7d6ad','#fac7b7'],
    ['#4e3e6e','#efc0cc','#c6d5ff','#81d4c1','#f4d48b','#555691','#f0ad99','#b6dafa']
  ];
  let palette=0;
  const color=(i,n,theme=palette)=>palettes[theme][i>0&&i===n-1&&i%8===0?2:i%8];
  const ink=c=>[palettes[palette][0],palettes[palette][5]].includes(c)?'#fff':'#18283c';
  const sample=()=>t.labels.map((name,i)=>({name,weight:['5','3','2'][i]}));
  const fmt=new Intl.NumberFormat(document.documentElement.lang,{style:'percent',maximumFractionDigits:2});
  function pct(n){
    if(n===0||n===1)return fmt.format(n);
    if(n<.0001)return '<'+fmt.format(.0001);
    if(n>.9999)return '>'+fmt.format(.9999);
    return fmt.format(n);
  }
  const probability=r=>pct(r.units/r.total);
  let model,turns=0,landed=null,busy=false,history=[],observed=null,checkpoints=[],example=true;
  const inputs=()=>Array.from(rows.children,row=>({name:row.querySelector('.ww-label').value,weight:row.querySelector('.ww-weight').value}));
  const snapshot=()=>({rows:inputs(),duration:Number(duration.value),history:history.slice()});
  function checkpoint(){
    checkpoints.push({...snapshot(),example,landed,heading:window.RPWheelDesign?.title});
    if(checkpoints.length>25)checkpoints.shift();
  }
  const exclude=$('ww-exclude');
  let excludedAt=null;
  exclude.onclick=()=>{
    if(busy||detail.open||exclude.hidden)return;
    if(excludedAt&&excludedAt===checkpoints.at(-1)){
      restore(checkpoints.pop());
    }else{
      if(landed===null||model.items.length<2)return;
      const hit=W.readPointer(model,landed),last=history.at(-1);
      if(!last||hit.label!==last.label||hit.units!==last.units||last.total!==model.total)return;
      checkpoint();
      // Zero only the winning row. Equal labels and their positions survive.
      rows.children[hit.i].querySelector('.ww-weight').value='0';
      example=false;
      preview();
      announce(t.excluded,last.label);
      excludedAt=checkpoints.at(-1);
      exclude.textContent=t.undo;
      exclude.hidden=false;
    }
    if(exclude.hidden)spin.focus({preventScroll:true});
    else exclude.focus({preventScroll:true});
  };
  function announce(title='',text=''){
    excludedAt=null;
    exclude.hidden=!text||landed===null||model.items.length<2;
    exclude.textContent=t.excludeWin;
    status.replaceChildren();
    if(title)status.append(make('span','',title));
    if(text)status.append(make('bdi','',text));
  }
  const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  function wheelText(r,width,reserved){
    const measure=s=>ctx.measureText(s).width<=width;
    if(measure(r.label))return r.label;
    const parts=graphemes?Array.from(graphemes.segment(r.label),v=>v.segment):Array.from(r.label);
    // Preserve the trailing ticket number or distinguishing letters. Reserve
    // literal labels before shortening, including ones drawn later on the dial.
    const tail=r.label.match(/[\p{N}]{1,5}$/u)?.[0];
    let keep=Math.min(parts.length-1,tail?Array.from(tail).length:3);
    for(;keep>0;keep--){
      const end=parts.slice(-keep).join('');
      for(let n=Math.min(parts.length-keep-1,18);n>0;n--){
        const value=parts.slice(0,n).join('').trimEnd()+'…'+end;
        if(!reserved.has(value)&&measure(value)){
          reserved.add(value);return value;
        }
      }
    }
    // A row reference is unambiguous even for visually identical long prefixes.
    let code='#'+(r.i+1);
    while(reserved.has(code))code='#'+code;
    reserved.add(code);
    return code;
  }
  function styleWheel(){
    const tau=2*Math.PI;
    const reserved=new Set(model.items.map(item=>item.label));
    const minFont=Math.max(32,Math.min(54,1280*11/Math.max(wheel.clientWidth,250)));
    ctx.clearRect(0,0,1280,1280);
    ctx.save();ctx.translate(640,640);
    ctx.fillStyle='#edf2f7';ctx.beginPath();ctx.arc(0,0,639,0,tau);ctx.fill();
    for(const [i,r] of model.items.entries()){
      const c=color(i,model.items.length),arc=r.units/model.total*tau;
      const start=-Math.PI/2+tau*r.start/model.total,end=-Math.PI/2+tau*r.end/model.total;
      ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,639,start,end);ctx.closePath();ctx.fill();
      if(arc>.018&&model.items.length>1){
        ctx.strokeStyle='#ffffffb0';ctx.lineWidth=Math.min(4,arc*16);ctx.stroke();
      }
      if(arc<.057)continue;
      const mid=(start+end)/2;
      ctx.save();ctx.rotate(mid);
      ctx.fillStyle=ink(c);ctx.textAlign='center';ctx.textBaseline='middle';
      const upside=Math.cos(mid+turns*tau)<-.001;
      ctx.translate(410,0);
      if(upside)ctx.rotate(Math.PI);
      const detail=arc>=.5;
      const font=n=>'680 '+n+'px "Pretendard Variable",system-ui,sans-serif';
      const maxSize=Math.min(63,arc*183);
      const floor=Math.min(maxSize,minFont);
      let size=maxSize;
      ctx.font=font(size);
      const narrow=arc<.16;
      if(!narrow&&size>floor){
        size=Math.max(floor,Math.min(size,size*374/Math.max(1,ctx.measureText(r.label).width)));
        ctx.font=font(size);
      }
      const name=narrow?String(r.i+1):wheelText(r,378,reserved);
      ctx.fillText(name,0,detail?-24:0,378);
      if(detail){
        ctx.globalAlpha=.88;ctx.font=font(42);ctx.fillText(pct(r.units/model.total),0,36,360);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function renderStats(){
    const list=document.createDocumentFragment(),n=Number(times.value);
    for(const r of model.items){
      const row=make('tr'),cell=make('td');
      cell.append(make('bdi','',r.label));row.append(cell);
      const once=W.chance(r.units,model.total,n);
      for(const value of [r.units/100,probability({...r,total:model.total}),pct(once),observed?observed.get(r.i)+' / 1,000':'—']){
        const td=make('td','',value);td.dir='ltr';row.append(td);
      }
      list.append(row);
    }
    stats.replaceChildren(list);
  }
  function historyTable(appended=false){
    const list=$('ww-history');
    const entry=(r,i)=>{
      const item=make('li'),num=make('small','',String(i+1)),val=make('bdi','',probability(r));
      item.append(num,make('bdi','',r.label),val);return item;
    };
    if(appended)list.prepend(entry(history.at(-1),history.length-1));
    else list.replaceChildren(...history.map(entry).reverse());
    list.scrollTop=0;
    $('ww-draws').textContent=history.length;
    $('ww-clear-draws').disabled=history.length===0;
  }
  function lock(on){
    busy=on;
    ledger.hidden=!history.length||!window.RPRecords;
    ledger.disabled=on||ledger.hidden;
    excel.hidden=!history.length;
    excel.disabled=on||excel.hidden;
    saveError.hidden=true;
    inspect.disabled=on||!model.total;
    document.querySelector('.ww-input').inert=on;
    document.querySelector('.ww-results').inert=on;
    spin.disabled=on||!model.total||history.length>=W.maxHistory;
    $('ww-small-spin').disabled=spin.disabled;
    for(const control of document.querySelectorAll('#wd-open,#wd-how'))control.disabled=on;
    $('ww-undo').disabled=!checkpoints.length;
    $('ww-run').disabled=on||!model.total;
    $('ww-add').disabled=rows.children.length>=W.limit;
    $('ev-save').disabled=$('ev-print').disabled=!model.total;
    // A draft can be invalid while the saved draw probabilities are still valid.
    const csv=$('ev-csv'),onlyHistory=!model.total&&history.length>0;
    csv.disabled=!model.total&&!onlyHistory;
    csv.querySelector('span').textContent=onlyHistory?t.history+' · CSV':'CSV';
  }
  function warn(problem){
    const alert=$('ev-validation');
    alert.hidden=!problem;
    alert.replaceChildren();
    if(!problem)return;
    if(problem.i==null){alert.textContent=t[problem.key];return}
    const jump=make('button','ww-jump',t.sheetRow.replace('{n}',problem.i+1));
    jump.type='button';
    const field=rows.children[problem.i].querySelector(problem.key==='invalidName'?'.ww-label':'.ww-weight');
    jump.onclick=()=>{field.focus({preventScroll:true});field.scrollIntoView({block:'nearest'});field.select()};
    field.setAttribute('aria-describedby',alert.id);
    alert.append(jump,' ',t[problem.key]);
  }
  function preview(){
    const values=inputs();
    model=W.compile(values);observed=null;turns=0;landed=null;
    wheel.style.transform='';
    const byRow=new Map(model.items.map((r,i)=>[r.i,{...r,c:color(i,model.items.length)}]));
    const errors=new Set(model.errors.map(e=>e.i+':'+e.key));
    for(const [i,row] of Array.from(rows.children).entries()){
      const record=byRow.get(i);
      row.querySelector('.ww-chance').textContent=!model.total?'—':record?pct(record.units/model.total):pct(0);
      row.style.setProperty('--swatch',record?record.c:'#d8dde4');
      for(const input of row.querySelectorAll('input')){
        const key=input.classList.contains('ww-label')?'invalidName':'invalid';
        input.setAttribute('aria-invalid',errors.has(i+':'+key));
        input.removeAttribute('aria-describedby');
      }
    }
    warn(values.length&&model.errors[0]);
    $('ev-count').textContent=values.length;
    announce();styleWheel();renderStats();lock(false);
  }
  function line(value,i){
    const row=make('div','ww-row'),name=make('input','ww-label'),weight=make('input','ww-weight');
    name.value=value.name;name.dir='auto';name.placeholder=t.item;
    weight.value=value.weight;weight.dir='ltr';weight.inputMode='decimal';weight.placeholder='1';
    for(const [field,title] of [[name,t.item],[weight,t.weight]]){
      field.setAttribute('aria-label',title+' '+(i+1));field.autocomplete='off';field.spellcheck=false;
      let dirty=false;
      field.onfocus=()=>{if(example)field.select()};
      field.onblur=()=>{dirty=false};
      field.addEventListener('beforeinput',()=>{if(!dirty){checkpoint();dirty=true}});
      field.oninput=()=>{example=false;preview()};
      field.onkeydown=e=>{
        if(e.key!=='Enter'||e.isComposing)return;
        e.preventDefault();
        if(field===name)weight.select();
        else if(row.nextElementSibling)row.nextElementSibling.querySelector('input').select();
        else $('ww-add').click();
      };
    }
    const remove=make('button','ww-delete');
    remove.type='button';remove.innerHTML=E.icon('x',16);remove.setAttribute('aria-label',t.clear+' '+(i+1));
    remove.onclick=()=>{
      checkpoint();const data=inputs();data.splice(i,1);replace(data);
      rows.children[Math.min(i,data.length-1)]?.querySelector('input').focus({preventScroll:true});
    };
    const mark=make('span','ww-swatch');mark.setAttribute('aria-hidden','true');
    const chance=make('bdi','ww-chance');chance.dir='ltr';
    const cell=make('div','ww-entry');cell.append(mark,name);
    row.append(cell,weight,chance,remove);
    return row;
  }
  function replace(values,isSample=false){
    if(isSample||!values.length)window.RPWheelDesign?.clearTitle();
    example=isSample;
    rows.replaceChildren(...values.map(line));
    preview();
  }
  function restore(data){
    history=data.history.slice();
    duration.value=data.duration;
    replace(data.rows,!!data.example);historyTable();
    // Only resume a completed turn from this tab when its pointer agrees
    // with the stored result. Imported files do not specify an angle.
    const angle=data.landed,last=history.at(-1);
    if(!model.total||!last||!Number.isFinite(angle)||angle<0||angle>=1)return;
    const hit=W.readPointer(model,angle);
    if(hit.label!==last.label||hit.units!==last.units||model.total!==last.total)return;
    turns=landed=angle;
    wheel.style.transform='rotate('+turns+'turn)';
    styleWheel();
    announce(t.winner+' · '+probability(last),last.label);
  }
  // Read the fixed clip, since the rotated canvas has a changing bounding box.
  const detail=$('ww-detail'),inspect=$('ww-inspect'),previous=$('ww-prev'),next=$('ww-next');
  let activeSector=0;
  const formatWeight=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:2}).format;
  function describe(index){
    const size=model.items.length;
    if(busy||!size)return;
    activeSector=(index+size)%size;
    const item=model.items[activeSector];
    $('ww-detail-name').textContent=item.name;
    $('ww-detail-pos').textContent=String(item.i+1);
    $('ww-detail-weight').textContent=formatWeight(item.units/100)+' / '+formatWeight(model.total/100);
    $('ww-detail-chance').textContent=pct(item.units/model.total);
    $('ww-detail-name').style.setProperty('--sector',color(activeSector,size));
    previous.hidden=next.hidden=size===1;
    if(!detail.open)detail.showModal();
  }
  previous.onclick=()=>describe(activeSector-1);
  next.onclick=()=>describe(activeSector+1);
  $('ww-close').onclick=()=>detail.close();
  detail.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    const forward=(e.key==='ArrowRight')!==rtl;
    describe(activeSector+(forward?1:-1));
  });
  function inspectAt(offset){
    if(busy||!model.total)return;
    const item=W.readPointer(model,turns-offset);
    describe(model.items.indexOf(item));
  }
  inspect.onclick=()=>inspectAt(0);
  wheel.onclick=e=>{
    const box=wheel.parentElement.getBoundingClientRect();
    const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
    if(Math.hypot(x,y)>box.width/2)return;
    inspectAt(Math.atan2(x,-y)/(2*Math.PI));
  };
  function turn(){
    if(busy||spin.disabled||detail.open)return;
    document.dispatchEvent(new Event('rp:tool-start'));
    if(matchMedia('(max-width:730px)').matches)document.querySelector('.ww-center').scrollIntoView({block:'center'});
    lock(true);announce(t.spinning);
    const motion=W.launch(model.total,turns,Number(duration.value),RLTRandom.index);
    const start=performance.now(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(now){
      const elapsed=reduce?motion.seconds:Math.max(0,(now-start)/1000);
      turns=W.position(motion,elapsed);
      wheel.style.transform='rotate('+turns+'turn)';
      if(elapsed<motion.seconds){requestAnimationFrame(frame);return}
      turns%=1;
      wheel.style.transform='rotate('+turns+'turn)';
      const winner=W.readPointer(model,turns);
      styleWheel();
      checkpoint();
      const r={label:winner.label,units:winner.units,total:model.total};
      landed=turns;
      history.push(r);
      announce(t.winner+' · '+probability(r),r.label);
      historyTable(true);lock(false);
      document.dispatchEvent(new Event('rp:tool-result'));
    }
    requestAnimationFrame(frame);
  }
  spin.onclick=$('ww-small-spin').onclick=turn;
  $('ww-undo').onclick=()=>{
    if(!checkpoints.length)return;
    const item=checkpoints.pop();restore(item);
    if(item.visual)window.RPWheelDesign?.applyVisual?.(item.visual);
    window.RPWheelDesign?.restoreTitle(item.heading);
  };
  $('ww-clear').onclick=()=>{checkpoint();replace([])};
  $('ww-clear-draws').onclick=()=>E.confirmChange(history.length>0,()=>{
    checkpoint();history=[];landed=null;historyTable();announce();lock(false);
  });
  $('ww-example').onclick=()=>{checkpoint();replace(sample(),true)};
  $('ww-add').onclick=()=>{
    checkpoint();replace([...inputs(),{name:'',weight:'1'}]);
    rows.lastElementChild.querySelector('input').focus();
  };
  $('ww-same').onclick=()=>{checkpoint();replace(inputs().map(v=>({...v,weight:'1'})))};
  times.value='3';
  times.onchange=renderStats;
  $('ww-run').onclick=()=>{observed=W.experiment(model,1000,RLTRandom.index);renderStats()};
  const dialog=$('ww-choose'),nameCol=$('ww-name-col'),weightCol=$('ww-weight-col'),skip=$('ww-skip'),bulk=$('ww-bulk');
  const append=$('ww-append'),help=$('ww-help');
  let data=[],pasted=false;
  function importPlan(){
    const a=Number(nameCol.value),b=Number(weightCol.value);
    if(!data.length)return {};
    if(a===b)return {error:t.sameColumn};
    const current=append.checked?inputs():[];
    const lines=[],values=W.importRows(data,a,b,skip.checked,lines);
    if(!values.length||current.length+values.length>W.limit)return {error:t.range};
    const next=current.concat(values);
    const compiled=W.compile(next),problem=compiled.errors[0];
    if(problem){
      const source=lines[problem.i-current.length];
      const label=source?t.sheetRow.replace('{n}',source)+' · ':problem.i!=null?t.item+' '+(problem.i+1)+' · ':'';
      return {error:label+t[problem.key]};
    }
    return {next,model:compiled};
  }
  const review=$('ww-review'),reviewPanel=$('ww-probabilities');
  function resetReview(){
    review.hidden=reviewPanel.hidden=true;
    review.setAttribute('aria-expanded','false');
    reviewPanel.replaceChildren();
  }
  function renderReview(plan){
    // Derive the preview from the exact rows that Apply will commit, including
    // the old rows when appending. Do not clone unselected spreadsheet fields.
    if(!plan.next||!window.RPWheelDesign?.weightedTable)return resetReview();
    review.hidden=false;
    if(reviewPanel.hidden)return;
    reviewPanel.replaceChildren(window.RPWheelDesign.weightedTable(plan.next,plan.model));
  }
  review.onclick=()=>{
    const open=reviewPanel.hidden;
    reviewPanel.hidden=!open;
    review.setAttribute('aria-expanded',String(open));
    if(open){
      renderReview(importPlan());
      // Keep the review toggle, table and Apply button together on short screens.
      dialog.scrollTop=Math.max(0,review.getBoundingClientRect().top-dialog.getBoundingClientRect().top+dialog.scrollTop-8);
    }else reviewPanel.replaceChildren();
  };
  function showImportSize(){
    const plan=importPlan(),{next,error}=plan;
    $('ww-apply').disabled=!next;
    help.textContent=error||(next?t.item+' · '+next.length.toLocaleString(document.documentElement.lang):'');
    help.classList.toggle('ww-invalid',!!error);
    renderReview(plan);
  }
  // An identifier can look just like a weight. Give explicit counts priority,
  // and leave IDs out of automatic weighting even when all of them are numbers.
  function suggestColumns(data,width,t){
    const fields=(data[0]||[]).map(value=>value.trim().replace(/\s+/g,' ').replace(/^AĞIRLIK$/u,'Ağırlık').toLocaleLowerCase());
    const common=/^(?:항목|이름|성명|팀명|학생명|선택지|이벤트|항목명|참가자|name|full name|student name|participant|player|team|choice|entry|label|item|option|名前|氏名|項目|选项|選項|姓名|名字|ชื่อ|ชื่อ-นามสกุล|nombre|nom|nome|naam|имя|الاسم|اسم|नाम|nama|ad|ad soyad|tên|họ và tên)$/iu;
    const identifier=/^(번호|(?:응모권?|추첨|티켓|출석|참가|수험|접수|학생)\s*번호|학번|응모권|티켓|number|id|student id|roll no\.?|roll number|no\.?|(?:ticket|entry|student) (?:id|number|no\.?|#)|ticket|番号|抽選番号|编号|編號|抽奖编号|抽獎編號|número(?: de boleto| de entrada| do bilhete)?|numéro(?: du billet)?|nummer|losnummer|lotnummer|numero(?: del biglietto)?|номер(?: билета)?|رقم(?: التذكرة)?|संख्या|टिकट नंबर|nomor(?: tiket)?|numara|bilet numarası|số(?: vé)?|หมายเลข(?:บัตร)?)$/iu;
    const person=W.personColumn(data[0]||[]);
    const a=person>=0?person:fields.findIndex(v=>v===t.item.toLocaleLowerCase()||common.test(v));
    const b=W.weightColumn(data[0]||[],v=>v.toLocaleLowerCase()===t.weight.toLocaleLowerCase()||/^(?:무게|개수|tickets|entries)$/iu.test(v));
    const id=fields.findIndex(v=>identifier.test(v));
    const skipFirst=(a!==-1||b!==-1||id!==-1)&&data.length>1;
    const sample=data.slice(skipFirst?1:0,12);
    const col=Array.from({length:width},(_,i)=>i);
    const numeric=i=>sample.some(row=>row[i])&&sample.every(row=>!row[i]||W.ticks(row[i])!==null);
    const candidates=col.filter(i=>i!==b&&i!==id);
    const names=a!==-1?a:candidates.find(i=>!numeric(i)&&sample.some(row=>row[i]))??candidates[0]??col.find(i=>i!==b)??0;
    // In a headed sheet the other column might be a grade, age or score.
    // Keep the quick two-column mapping for raw label/number pairs only.
    const weights=b!==-1&&b!==names?b:width===2&&!skipFirst&&id===-1?1-names:-1;
    return {names,weights,skipFirst,col};
  }
  function mapSheet(){
    data=RPickPaste.rows(bulk.value).map((row,i)=>Object.assign(row,{line:i+1})).filter(row=>row.some(Boolean));
    const width=data.reduce((n,row)=>Math.max(n,row.length),1);
    const {names,weights,skipFirst,col}=suggestColumns(data,width,t);
    function options(){
      return col.map(i=>new Option((i+1)+' — '+data.slice(0,4).map(row=>row[i]).filter(Boolean).join(' · ').slice(0,90),String(i)));
    }
    nameCol.replaceChildren(...options());
    weightCol.replaceChildren(new Option(t.same,'-1'),...options());
    nameCol.value=String(names);weightCol.value=String(weights);skip.checked=skipFirst;
    showImportSize();
  }
  function paste(text){
    if(busy||dialog.open)return;
    append.checked=false;
    append.parentElement.hidden=example||!rows.children.length;
    resetReview();
    pasted=!!text.trim();
    bulk.value=text;bulk.setSelectionRange(0,0);
    nameCol.autofocus=!!text;
    mapSheet();dialog.showModal();
    if(!text)bulk.focus();
    bulk.scrollTop=dialog.scrollTop=0;
  }
  bulk.oninput=e=>{
    if(!bulk.value.trim())pasted=false;
    else if(e.inputType==='insertFromPaste')pasted=true;
    mapSheet();
  };
  nameCol.onchange=weightCol.onchange=skip.onchange=append.onchange=showImportSize;
  $('ww-cancel').onclick=()=>dialog.close();
  $('ww-apply').onclick=()=>{
    const {next}=importPlan();
    if(!next||busy||!dialog.open)return;
    checkpoint();dialog.close();
    if(!$('ww-append').checked)window.RPWheelDesign?.clearTitle();
    replace(next);rows.scrollTop=0;
    if(pasted)document.dispatchEvent(new Event('rp:wheel-paste'));
  };
  dialog.onclose=()=>{if(dialog.open)return;resetReview();bulk.value='';data=[];nameCol.replaceChildren();weightCol.replaceChildren()};
  $('ww-paste').onclick=async()=>{
    let text='';
    try{text=await navigator.clipboard.readText()}catch{}
    paste(text);
  };
  document.addEventListener('paste',e=>{
    if(e.defaultPrevented||busy||document.querySelector('dialog[open]'))return;
    const raw=e.clipboardData?.getData('text/plain');
    if(!raw?.trim()||e.target.closest('input,textarea')&&!/[\t\r\n]/.test(raw.trim()))return;
    e.preventDefault();paste(raw);
  });
  const ledger=$('ww-records');
  ledger.onclick=()=>{
    if(busy||!history.length)return;
    window.RPRecords?.send(history.map(({label},i)=>[i+1,label,'','',0]));
  };
  const excel=$('ww-excel'),saveError=$('ww-excel-error');
  excel.onclick=()=>{
    if(busy||!history.length)return;
    saveError.hidden=true;
    // Each draw carries its own denominator. A later edit must not change
    // those odds or include a new participant in the exported results.
    try{
      window.PickWorkbook.download({
        sheetName:t.history,rtl,
        columns:['#',t.winner,t.weight,t.totalWeight,t.chance+' (%)'],
        rows:history.map(({label,units,total},i)=>[i+1,label,units/100,total/100,100*units/total]),
        numericColumns:[0,2,3,4],widths:[12,38,20,23,24]
      },'randomly-pick-weighted-'+Date.now());
    }catch{saveError.hidden=false}
  };
  function exportRows(){
    const rows=model.total?[[t.item,t.weight,t.chance]]:[];
    const records=new Map(model.items.map(r=>[r.i,r]));
    if(model.total)inputs().forEach((item,i)=>{
      const r=records.get(i);
      rows.push(r?[r.label,r.units/100,pct(r.units/model.total)]:[item.name,0,pct(0)]);
    });
    if(model.total)rows.push([]);
    rows.push([t.history,t.winner,t.weight,t.chance]);
    history.forEach((r,i)=>rows.push([i+1,r.label,r.units/100,probability(r)]));
    return rows;
  }
  function fileSnapshot(){
    const data=snapshot();
    data.rows=W.fileRows(data.rows);
    data.visual=window.RPWheelDesign?.fileVisual?.();
    return data;
  }
  E.files({snapshot:fileSnapshot,exportRows,open:raw=>{
    const next=W.read(raw);if(!next||busy)return false;
    checkpoint();
    if(next.visual)checkpoints.at(-1).visual=window.RPWheelDesign?.fileVisual?.();
    window.RPWheelDesign?.clearTitle();restore(next);
    window.RPWheelDesign?.applyVisual?.(next.visual);
    return true;
  }});
  // Do not navigate away mid-spin: a partially rendered turn has no result yet.
  document.addEventListener('click',e=>{
    if(!busy||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!e.target.closest('#rp-languages a[hreflang]'))return;
    e.preventDefault();e.stopPropagation();
  },true);
  E.keepOnLocaleChange(()=>busy?null:{...snapshot(),example,landed,times:times.value,
    presentation:window.RPWheelDesign?.forLanguage()});
  const transfer=E.handoff('wheel'),fromWheel=W.read(transfer?.data),draft=E.handoff('resume')?.data;
  // Hold the source in memory. Only a history traversal to that exact entry
  // can restore its original state. Never use the return data in this editor.
  const back=transfer?.back;
  if(fromWheel&&back?.entry&&typeof back.json==='string'&&window.navigation){
    window.navigation.addEventListener('navigate',event=>{
      if(event.navigationType!=='traverse'||event.destination.id!==back.entry||
         event.destination.sameDocument||event.signal.aborted)return;
      const url=new URL(event.destination.url);
      if(url.origin!==location.origin||url.pathname!==back.route)return;
      try{
        const key='rp:wheel:back-from-weights';
        sessionStorage.setItem(key,JSON.stringify({...back,created:Date.now()}));
        event.signal.addEventListener('abort',()=>{try{sessionStorage.removeItem(key)}catch{}},{once:true});
      }catch{}
    });
  }
  let resume=null;
  if(!fromWheel&&draft){
    // Incomplete entries may move between languages, never through a saved file.
    // Validate all results and settings as strictly as a normal file.
    const checked=W.read({...draft,rows:sample()});
    const safe=(s,n)=>typeof s==='string'&&s.length<=n&&!/[\t\r\n]/.test(s);
    if(checked&&Array.isArray(draft.rows)&&draft.rows.length<=W.limit&&
        draft.rows.every(r=>r&&safe(r.name,1024)&&safe(r.weight,128))){
      const fresh=draft.example===true&&!checked.history.length;
      resume={...checked,landed:draft.landed,rows:fresh?sample():draft.rows,example:fresh};
      if([...times.options].some(o=>o.value===draft.times))times.value=draft.times;
    }
  }
  restore(fromWheel||resume||{rows:sample(),example:true,duration:5,history:[]});
  if(fromWheel)document.dispatchEvent(new Event('rp:tool-handoff'));

  window.RPWheelDesign?.mount({
    palettes,color,locked:()=>busy||detail.open,
    presentation:resume?draft.presentation:undefined,
    read:()=>({rows:inputs(),settings:{seconds:Number(duration.value),palette}}),
    canImport:()=>!busy&&!history.length&&!observed&&!checkpoints.length&&(example||!rows.childElementCount),
    percent:pct,
    setStyle:settings=>{
      palette=settings.palette;
      duration.value=String(settings.seconds);
      const byRow=new Map(model.items.map((r,i)=>[r.i,color(i,model.items.length)]));
      for(const [i,row] of Array.from(rows.children).entries())row.style.setProperty('--swatch',byRow.get(i)||'#d8dde4');
      styleWheel();
    },
    applyRows:values=>{if(values.length)replace(values)}
  });
  if(typeof ResizeObserver==='function'){
    new ResizeObserver(()=>{if(!busy)styleWheel()}).observe(wheel);
  }
  if(document.fonts)document.fonts.ready.then(()=>{if(!busy)styleWheel()});
})();
