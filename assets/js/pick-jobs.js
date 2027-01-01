(() => {
  'use strict';
  const E=window.PickEvent,J=window.RPJobs,{$,make,t,icon}=E,lang=document.documentElement.lang;
  const settings=['start','days','roles','caption'].map(k=>$('jb-'+k));
  const [start,days,roles,caption]=settings,week=$('jb-week'),panel=$('jb-panel');
  const preset=$('jb-preset'),preview=$('jb-preview'),applyPreset=$('jb-apply-preset');
  const menu=$('jb-index'),scroll=$('jb-scroll'),history=[];
  const today=()=>{
    const now=new Date();
    return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  };
  const fmt=opts=>new Intl.DateTimeFormat(lang,{calendar:'gregory',timeZone:'UTC',...opts});
  const short=fmt({month:'numeric',day:'numeric',weekday:'short'});
  const long=fmt({year:'numeric',month:'short',day:'numeric',weekday:'short'});
  const abbr=fmt({weekday:'short'}),weekday=fmt({weekday:'long'});
  const format=(s,type=short)=>type.format(new Date(s+'T00:00:00Z'));
  const weekdays=[1,2,3,4,5,6,0];
  const initial=(names,teams,example=false)=>J.initial(names,t.defaults.slice(0,Math.max(1,names.length)),today(),teams,example);
  let state,plan,mode='schedule',current=0,person=0,selected=null,names,jobs;
  const viewTitle=()=>mode==='counts'&&state.teams?t.teamCounts:t[mode];
  const labels=list=>list.map((text,i)=>list.indexOf(text)===list.lastIndexOf(text)?text:text+' · '+(i+1));
  const textButton=(label,id)=>{
    const el=make('button','jb-icon');
    el.type='button';el.title=label;el.setAttribute('aria-label',label);
    el.innerHTML=icon(id,15);
    return el;
  };
  function remember(){
    history.push(state);
    if(history.length>40)history.shift();
    $('jb-undo').disabled=false;
  }
  function change(next,discard=false){
    E.confirmChange(discard&&state.changes.length>0,()=>{remember();load(next)});
  }
  function load(s){
    state=s;
    roster.render(s.names,s.teams,s.example);
    start.value=s.start;days.value=Number.isFinite(s.days)?s.days:'';
    roles.value=s.roles.join('\n');caption.value=s.caption;
    render();
  }
  function resizedLunch(list){
    return J.presetRoles('lunch',list.length,t.presets)||state.roles;
  }
  function renew(list,example){
    const defaults=state.roles.length>0&&state.roles.every((v,i)=>t.defaults[i]===v);
    const tasks=state.preset==='lunch'?resizedLunch(list):defaults?t.defaults.slice(0,Math.max(1,list.length)):state.roles;
    change({...state,roles:tasks,names:list,example,teams:null,order:J.range(list.length),offset:0,changes:[]},true);
  }
  const roster=E.roster({
    replace:renew,checkpoint:remember,
    edit(list){
      const resizing=list.length!==state.names.length;
      const next={...state,names:list,example:false};
      if(resizing&&state.preset==='lunch'){
        next.roles=resizedLunch(list);
        if(!state.changes.length)roles.value=next.roles.join('\n');
      }
      if(resizing)Object.assign(next,{order:J.range(list.length),offset:0,changes:[]});
      edit(next,resizing);
    }
  });
  function edit(next,discard){
    if(discard&&state.changes.length){
      load(state);E.confirmChange(true,()=>load(next));
    }else{
      state=next;render();
    }
  }
  roles.addEventListener('paste',e=>{
    // The shared roster paste listener must leave job titles alone.
    e.stopPropagation();
    const text=e.clipboardData?.getData('text/plain');
    if(!text||!(/[\t\r\n]/.test(text)||/<table\b/i.test(e.clipboardData.getData('text/html'))))return;
    e.preventDefault();
    const cells=RPickPaste.rows(text).flat().filter(Boolean);
    if(!cells.length)return;
    const left=roles.value.slice(0,roles.selectionStart),right=roles.value.slice(roles.selectionEnd);
    let block=cells.join('\n');
    if(left&&!left.endsWith('\n'))block='\n'+block;
    if(right&&!right.startsWith('\n'))block+='\n';
    const value=left+block+right;
    if(value===roles.value)return;
    const list=value.split('\n').map(v=>v.trim()).filter(Boolean);
    const resize=list.length!==state.roles.length;
    E.confirmChange(resize&&state.changes.length>0,()=>{
      remember();
      delete roles.dataset.dirty;
      roles.setRangeText(block,left.length,roles.value.length-right.length,'end');
      state={...state,preset:null,roles:list,...(resize?{offset:0,changes:[]}:{})};
      render();
      if(!right)roles.scrollTop=roles.scrollHeight;
    });
  });
  for(const field of [roles,caption]){
    const touch=()=>{if(!field.dataset.dirty){remember();field.dataset.dirty='1'}};
    field.addEventListener('input',touch);
    field.onblur=()=>{delete field.dataset.dirty};
  }
  roles.oninput=()=>{
    const list=roles.value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
    const resizing=list.length!==state.roles.length;
    const next={...state,preset:null,roles:list};
    if(resizing)Object.assign(next,{offset:0,changes:[]});
    edit(next,resizing);
  };
  caption.oninput=()=>{state={...state,caption:caption.value};if(plan)printTable()};
  start.onchange=()=>{remember();state={...state,start:start.value};render()};
  days.onchange=()=>{
    const value=days.valueAsNumber,discard=days.validity.valid&&state.changes.some(([i])=>i>=value*state.roles.length);
    const next={...state,days:value,changes:discard?[]:state.changes};
    if(discard)load(state);
    change(next,discard);
  };
  for(const input of [start,days])input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
  for(const id of weekdays){
    const d=new Date(Date.UTC(2024,0,id===0?7:id));
    const button=make('button','',abbr.format(d));
    button.type='button';button.dataset.id=String(id);
    button.setAttribute('aria-label',weekday.format(d));button.title=weekday.format(d);
    button.onclick=()=>{
      const prev=state.week;
      remember();state={...state,week:prev.includes(id)?prev.filter(k=>k!==id):prev.concat(id)};
      render();
    };
    week.append(button);
  }
  function skip(day,restore){
    const list=restore?state.skip.filter(date=>date!==day):state.skip.concat(day).sort();
    if(list.length>J.maxSkips)return;
    remember();state={...state,skip:list};render();
  }
  function showNotes(){
    const box=$('jb-excluded');box.replaceChildren();
    for(const day of state.skip){
      const button=textButton(t.restore+' · '+format(day,long),'plus');
      button.append(make('bdi','',format(day,long)));button.onclick=()=>skip(day,true);
      box.append(button);
    }
    if(state.skip.length===J.maxSkips)box.append(make('span','',t.skipLimit));
  }
  function heading(table,list){
    const head=table.createTHead(),tr=head.insertRow();
    for(const label of list){
      const cell=make('th');cell.scope='col';
      cell.append(make('bdi','',label));tr.append(cell);
    }
    return table.createTBody();
  }
  function mark(idx){
    if(idx===selected)selected=null;
    else if(selected===null)selected=idx;
    else{
      const next=J.swap(state,selected,idx);
      if(!next){$('jb-hint').textContent=t.blocked;return}
      remember();state=next;render();
      scroll.querySelector('[data-slot="'+idx+'"]')?.focus({preventScroll:true});
      return;
    }
    selection();
  }
  function selection(){
    for(const b of scroll.querySelectorAll('[data-slot]')){
      const active=Number(b.dataset.slot)===selected;
      if(active||b.getAttribute('aria-pressed')!=='false')b.setAttribute('aria-pressed',String(active));
    }
    $('jb-hint').textContent=selected===null?t.swapHint:t.swapNow;
    $('jb-cancel').hidden=selected===null;
    $('jb-hint').parentElement.hidden=mode!=='schedule';
  }
  $('jb-cancel').onclick=()=>{selected=null;selection()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected!==null){selected=null;selection()}});
  function drawTable(){
    const table=$('jb-table'),schedule=mode==='schedule';
    scroll.setAttribute('aria-label',viewTitle());
    table.replaceChildren();
    const body=heading(table,schedule?[t.date,...jobs]:[t.jobName,...jobs,t.total]);
    const lines=schedule?plan.rows:plan.counts;
    const cols=jobs.length;
    lines.forEach((row,i)=>{
      const tr=body.insertRow(),title=make('th'),wrap=make('div','jb-head');
      title.scope='row';title.append(wrap);tr.append(title);
      if(schedule){
        const day=plan.calendar[i],btn=textButton(t.skipDay+' · '+format(day,long),'x');
        const time=make('time','',format(day));time.dateTime=day;time.title=format(day,long);
        if(day===today())tr.className='jb-today';
        btn.disabled=state.skip.length>=J.maxSkips;
        btn.onclick=()=>skip(day,false);
        wrap.append(time,btn);
      }else wrap.append(make('bdi','',names[i]));
      row.forEach((n,j)=>{
        const td=tr.insertCell();
        td.append(make('bdi','jb-mobile',jobs[j]));
        if(schedule){
          const idx=i*cols+j,b=make('button','jb-slot');
          b.type='button';b.dataset.slot=String(idx);
          b.setAttribute('aria-label',[format(plan.calendar[i],long),jobs[j],names[n]].join(' · '));
          b.append(make('bdi','',names[n]));
          if(n!==plan.base[i][j])b.classList.add('jb-changed');
          b.onclick=()=>mark(idx);td.append(b);
        }else td.append(make('span','',n));
      });
      if(!schedule){
        const summary=tr.insertCell();summary.className='jb-total';
        summary.append(make('span','jb-mobile',t.total),make('strong','',plan.totals[i]));
      }
    });
    table.style.setProperty('--jb-cols',String(cols+(schedule?0:1)));
  }
  function personalRows(){
    const list=[];
    plan.rows.forEach((row,i)=>{
      const index=row.indexOf(person);
      if(index!==-1)list.push([plan.calendar[i],jobs[index]]);
    });
    return list;
  }
  function personalExport(){
    const head=[t.jobName,t.date,t.duty,...(state.caption?[t.caption]:[])];
    const rows=personalRows().map(row=>[names[person],...row,...(state.caption?[state.caption]:[])]);
    return [head,...rows];
  }
  function single(){
    const personal=mode==='byName';
    person=Math.min(Math.max(0,person),names.length-1);
    current=Math.max(0,Math.min(current,plan.rows.length-1));
    const index=personal?person:current;
    menu.value=String(index);
    const info=$('jb-person');
    info.hidden=!personal;
    info.textContent=personal?[names[person],t.total+' '+plan.totals[person]].join(' · '):'';
    $('jb-prev').disabled=index===0;$('jb-forward').disabled=index===menu.length-1;
    const list=$('jb-detail');list.replaceChildren();
    const duties=personal?personalRows():null;
    const entries=personal?duties.map(([date,job])=>[format(date),job]):jobs.map((job,i)=>[job,names[plan.rows[current][i]]]);
    entries.forEach(([job,value],i)=>{
      const item=make('div'),dt=make('dt'),dd=make('dd');
      if(personal)dt.title=format(duties[i][0],long);
      dt.append(make('bdi','',job));dd.append(make('bdi','',value));
      item.append(dt,dd);list.append(item);
    });
    printTable();
  }
  function sheet(){
    if(mode==='byName')return [[t.date,t.duty],...personalRows()];
    if(mode==='counts')return [[t.jobName,...jobs,t.total],...names.map((name,i)=>[name,...plan.counts[i],plan.totals[i]])];
    if(mode==='day')return [[t.date,...jobs],[plan.calendar[current],...plan.rows[current].map(id=>names[id])]];
    return [[t.date,...jobs],...plan.rows.map((row,i)=>[plan.calendar[i],...row.map(id=>names[id])])];
  }
  $('jb-excel').onclick=()=>{
    if(!plan)return;
    const rtl=lang==='ar';
    if(mode==='byName'){
      const [columns,...rows]=personalExport();
      const sheet={sheetName:t.byName,rtl,columns,widths:[28,18,26,30],rows};
      try{PickWorkbook.download({sheets:[sheet]},'Randomly-Pick-'+plan.calendar[0]+'-'+(person+1))}
      catch{window.alert(t.fail)}
      return;
    }
    const schedule={
      sheetName:t.schedule,rtl,columns:[t.date,...jobs],widths:[18,...jobs.map(()=>24)],
      rows:plan.rows.map((row,i)=>[plan.calendar[i],...row.map(id=>names[id])])
    };
    const counts={
      sheetName:state.teams?t.teamCounts:t.counts,rtl,columns:[t.jobName,...jobs,t.total],
      widths:[28,...jobs.map(()=>18),16],numericColumns:Array.from({length:jobs.length+1},(_,i)=>i+1),
      rows:names.map((name,i)=>[name,...plan.counts[i],plan.totals[i]])
    };
    // Group by roster identity, then by date. Team members are never exported.
    const groups=names.map(()=>[]);
    plan.rows.forEach((day,i)=>day.forEach((id,j)=>{
      const line=[names[id],plan.calendar[i],jobs[j]];
      if(state.caption)line.push(state.caption);
      groups[id].push(line);
    }));
    const assignments={
      sheetName:t.byName,rtl,columns:[t.jobName,t.date,t.duty,...(state.caption?[t.caption]:[])],
      widths:[28,18,26,30],rows:groups.flat()
    };
    try{
      PickWorkbook.download({sheets:[schedule,counts,assignments]},'Randomly-Pick-'+plan.calendar[0]);
    }catch{window.alert(t.fail)}
  };
  function printTable(){
    $('jb-print-title').textContent=[state.caption,mode==='byName'?$('jb-person').textContent:viewTitle(),$('jb-dates').textContent].filter(Boolean).join(' · ');
    const table=$('jb-print-table'),[head,...rows]=sheet();
    table.replaceChildren();const body=heading(table,head);
    for(const row of rows){
      const tr=body.insertRow();
      row.forEach((v,i)=>tr.insertCell().append(make('bdi','',!i&&mode!=='counts'?format(v,long):v)));
    }
  }
  function view(){
    selected=null;
    const personal=mode==='byName',one=mode==='day'||personal;
    const empty=personal&&!plan.totals[person];
    $('jb-excel').disabled=$('ev-csv').disabled=!!empty;
    $('jb-single').hidden=!one;scroll.hidden=one;
    for(const key of ['schedule','counts','day','byName'])$('jb-'+key).setAttribute('aria-pressed',String(key===mode));
    $('jb-unit').textContent=state.teams?t.perTeam:t.perPerson;
    $('jb-counts').querySelector('span').textContent=state.teams?t.teamCounts:t.counts;
    const {calendar,low,high}=plan;
    $('jb-dates').textContent=format(calendar[0],long)+(calendar.length>1?' – '+format(calendar.at(-1),long):'');
    $('jb-balance').textContent=low===high?String(low):low+'–'+high;
    if(one){
      menu.setAttribute('aria-label',personal?t.jobName:t.date);
      for(const [id,label] of [['jb-prev',personal?t.adjacent.prev:t.previousDay],['jb-forward',personal?t.adjacent.next:t.nextDay]]){
        $(id).title=label;$(id).setAttribute('aria-label',label);
      }
      const options=personal?names:calendar.map(date=>format(date,long));
      menu.replaceChildren(...options.map((value,i)=>new Option(value,String(i))));
      single();
    }else{drawTable();printTable()}
    selection();
  }
  function previewPreset(){
    const key=preset.value,list=J.presetRoles(key,state.names.length,t.presets);
    preview.hidden=applyPreset.hidden=!key;
    const hint=key==='lunch'?t.presets.rule:'';
    preview.textContent=!key?'':list?[list.join(' · '),hint].filter(Boolean).join(' — '):hint||t.roleError;
    applyPreset.disabled=!list||!J.validNames(state.names)||!J.dates(state);
  }
  preset.onchange=previewPreset;
  applyPreset.onclick=()=>{
    const key=preset.value,list=J.presetRoles(key,state.names.length,t.presets);
    if(!list||applyPreset.disabled)return;
    // Keep the current order and manual swaps when only relabelling columns.
    const reset=list.length!==state.roles.length||key==='lunch'&&state.preset!=='lunch';
    E.confirmChange(reset&&state.changes.length>0,()=>{
      remember();
      state={...state,preset:key,roles:list,...(reset?{offset:0,changes:[]}:{})};
      roles.value=list.join('\n');
      mode='schedule';preset.value='';
      render();reveal();
      scroll.focus({preventScroll:true});
    });
  };
  function render(){
    previewPreset();
    selected=null;
    plan=J.build(state);
    $('ev-count').textContent=state.names.length;
    for(const el of week.children)el.setAttribute('aria-pressed',String(state.week.includes(Number(el.dataset.id))));
    showNotes();
    $('ev-validation').hidden=J.validNames(state.names);
    $('ev-validation').textContent=$('ev-validation').hidden?'':t.range;
    const error=$('jb-error');
    const invalidLunch=state.preset==='lunch'&&!J.presetRoles('lunch',state.names.length,t.presets);
    error.textContent=!J.dates(state)?t.dateError:invalidLunch?t.presets.rule:
      !J.labels(state.roles,J.maxJobs)||state.roles.length>state.names.length?t.roleError:'';
    days.setAttribute('aria-invalid',String(!days.validity.valid));
    error.hidden=!error.textContent||!state.names.length;
    roles.setAttribute('aria-invalid',String(!error.hidden&&error.textContent===t.roleError));
    $('jb-result').hidden=!plan;
    $('jb-undo').disabled=!history.length;
    for(const id of ['jb-shuffle','jb-original','ev-print','ev-csv','ev-save','jb-excel'])$(id).disabled=!plan;
    if(!plan){
      menu.replaceChildren();$('jb-person').textContent='';
      $('jb-print-title').textContent='';$('jb-print-table').replaceChildren();
      $('jb-table').replaceChildren();$('jb-detail').replaceChildren();return;
    }
    names=labels(state.names);jobs=labels(state.roles);
    person=Math.max(0,Math.min(person,names.length-1));
    $('jb-advance').disabled=!J.advance(state);
    view();
  }
  for(const key of ['schedule','counts','day','byName'])$('jb-'+key).onclick=()=>{
    if(key==='day')current=Math.max(0,plan.calendar.indexOf(today()));
    mode=key;view();scroll.scrollTop=0;
  };
  function move(index){
    if(mode==='byName'){
      person=index;
      $('jb-excel').disabled=$('ev-csv').disabled=!plan.totals[person];
    }else current=index;
    single();
  }
  menu.onchange=()=>move(menu.selectedIndex);
  $('jb-prev').onclick=()=>move(menu.selectedIndex-1);
  $('jb-forward').onclick=()=>move(menu.selectedIndex+1);
  $('jb-undo').onclick=()=>{if(history.length)load(history.pop())};
  const reveal=()=>{
    scroll.scrollTop=0;
    if(matchMedia('(max-width:820px)').matches)panel.scrollIntoView({block:'start'});
  };
  function rearrange(shuffle){
    document.dispatchEvent(new Event('rp:tool-start'));
    E.confirmChange(!!state.changes.length,()=>{
      const order=J.range(state.names.length);
      remember();load({...state,order:shuffle?RLTRandom.shuffle(order):order,offset:0,changes:[]});
      if(plan)document.dispatchEvent(new Event('rp:tool-result'));
      reveal();
    });
  }
  $('jb-original').onclick=()=>rearrange(false);
  $('jb-shuffle').onclick=()=>rearrange(true);
  $('jb-advance').onclick=()=>{
    document.dispatchEvent(new Event('rp:tool-start'));
    const next=J.advance(state);
    if(next){remember();current=0;load(next);reveal();document.dispatchEvent(new Event('rp:tool-result'));}
  };
  $('ev-print').setAttribute('aria-label',t.print);
  $('ev-print').title=t.print;
  E.files({
    snapshot:()=>state,exportRows:()=>mode==='byName'?personalExport():state.caption?[[state.caption],...sheet()]:sheet(),
    open:obj=>{
      const next=J.read(obj);
      if(!next)return false;
      change(next,true);
      return true;
    }
  });
  E.keepOnLocaleChange(()=>plan?{state,mode,current,person,defaults:state.roles.join('\n')===t.defaults.join('\n')}:null);
  const incoming=E.handoff('teams'),restore=E.handoff('resume')?.data,resume=J.read(restore?.state);
  if(incoming&&J.validNames(incoming.names)&&E.validTeams(incoming.teams,incoming.names.length)){
    load(initial(incoming.names,incoming.teams));
    document.dispatchEvent(new Event('rp:tool-handoff'));
  }else if(resume){
    const translated=J.presetRoles(resume.preset,resume.names.length,t.presets);
    if(translated&&translated.length===resume.roles.length)resume.roles=translated;
    else if(restore.defaults)resume.roles=t.defaults.slice();
    if(resume.example&&resume.names.length===t.exampleTeams.length)resume.names=t.exampleTeams.slice();
    if(['schedule','counts','day','byName'].includes(restore.mode))mode=restore.mode;
    if(Number.isInteger(restore.current))current=restore.current;
    if(Number.isInteger(restore.person))person=restore.person;
    load(resume);
  }else load(initial(t.exampleTeams.slice(),null,true));
})();
