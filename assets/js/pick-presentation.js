(() => {
  'use strict';
  const E=window.PickEvent,P=window.RPPresentation;
  const {$,t,make,number}=E;
  const clock=$('pt-clock'),panel=document.querySelector('.pt-panel'),body=$('pt-board').querySelector('tbody');
  const large=$('pt-large'),stage=$('pt-stage'),enlarge=$('pt-enlarge');
  let state,plan,started=null,tick=null;
  const history=[];
  const fields=['start','gap','budget','minutes','seconds'].map(k=>$('pt-'+k));
  const valid=()=>P.validNames(state.names);
  const running=()=>started!==null;
  const progress=()=>running()||state.elapsed!==0||state.done.length>0;
  const elapsed=()=>Math.min(P.cap,Math.round(state.elapsed+(running()?performance.now()-started:0)));
  const snapshot=()=>({...state,elapsed:elapsed()});
  const recorded=ms=>P.span(Math.floor(ms/1000));
  const label=id=>state.names.indexOf(state.names[id])===state.names.lastIndexOf(state.names[id])
    ?state.names[id]:(id+1)+' · '+state.names[id];
  function checkpoint(){
    if(!state)return;
    history.push(snapshot());
    if(history.length>50)history.shift();
  }
  function pause(){
    state.elapsed=elapsed();started=null;clearInterval(tick);tick=null;
  }
  function resetSettings(){
    $('pt-start').value=P.time(state.start);
    $('pt-minutes').value=String(Math.floor(state.duration/60)).padStart(2,'0');
    $('pt-seconds').value=String(state.duration%60).padStart(2,'0');
    $('pt-gap').value=String(state.gap/60);
    $('pt-budget').value=String(state.budget/60);
  }
  function load(next){
    if(state)pause();
    state=next;
    roster.render(next.names,next.teams,next.example);
    resetSettings();
    $('pt-board').scrollTop=0;
    display();
  }
  const roster=E.roster({checkpoint,replace(names,example){
    E.confirmChange(progress(),()=>{
      checkpoint();
      load({...P.initial(names,null,example),start:state.start,duration:state.duration,gap:state.gap,budget:state.budget});
      if(!names.length)roster.box.focus();
    });
  },edit(names){
    const changes={names,example:false};
    if(!state.teams){
      changes.locked=[];
      changes.order=Array.from({length:names.length},(_,i)=>i);
    }
    state={...state,...changes};display();
  }});
  function time(){
    const ms=elapsed(),left=state.duration*1000-ms;
    const value=left<0?'+'+recorded(-left):P.span(Math.ceil(left/1000));
    if(clock.textContent!==value)clock.textContent=value;
    clock.classList.toggle('pt-over',left<=0);
    clock.classList.toggle('pt-wide',value.length>6);
    stage.querySelector('.pt-meter>div').style.transform='scaleX('+Math.min(1,ms/(state.duration*1000))+')';
    if(ms>=P.cap&&running()){pause();display()}
  }
  function speaker(){
    const i=state.done.length,complete=i===state.order.length,empty=!valid();
    $('pt-current').textContent=complete&&!empty?'':t.current;
    $('pt-position').textContent=empty?'':Math.min(i+1,state.order.length)+' / '+state.order.length;
    $('pt-name').textContent=empty?'—':complete?t.complete:label(state.order[i]);
    $('pt-after').hidden=i+1>=state.order.length||empty;
    $('pt-after').querySelector('bdi').textContent=!$('pt-after').hidden?label(state.order[i+1]):'';
    $('pt-go').disabled=complete||empty||state.elapsed>=P.cap;
    $('pt-done').disabled=complete||empty;
    $('pt-go').querySelector('span').textContent=running()?t.pause:t.go;
    $('pt-go').querySelector('svg').style.display=running()?'none':'';
    if(complete||empty){
      clock.textContent=empty?'--:--':recorded(state.done.reduce((sum,v)=>sum+v,0));
      clock.classList.remove('pt-over');
      clock.classList.toggle('pt-wide',clock.textContent.length>6);
      stage.querySelector('.pt-meter>div').style.transform='scaleX('+(empty?0:1)+')';
    }else time();
  }
  function control(action,name,icon,disabled,handler){
    const button=make('button','pt-icon pt-'+action);
    button.type='button';button.disabled=disabled;
    button.setAttribute('aria-label',name);button.title=name;
    button.innerHTML=E.icon(icon,16);button.onclick=handler;
    return button;
  }
  function focusSlot(slot,action){
    const row=body.children[slot];
    if(!row)return;
    const desired=row.querySelector('.pt-'+action);
    (desired?.disabled?row.querySelector('.pt-lock'):desired)?.focus({preventScroll:true});
    const table=$('pt-board');
    const rect=table.getBoundingClientRect(),box=row.getBoundingClientRect();
    if(box.top<rect.top+44||box.bottom>rect.bottom)table.scrollTop+=box.top-rect.top-60;
  }
  function table(){
    const out=document.createDocumentFragment();
    const positions=P.open(state);
    for(const [i,{id,begin,end}] of plan.rows.entries()){
      const complete=i<state.done.length,locked=state.locked.includes(i),current=i===state.done.length,index=positions.indexOf(i);
      const row=make('tr',complete?'pt-completed':current?'pt-selected':'');
      const cell=make('td'),actions=make('td','pt-edit'),tools=make('div');
      cell.append(make('bdi','',label(id)));
      function shift(delta){
        const dest=positions[index+delta];
        checkpoint();state=P.move(state,i,delta);display();focusSlot(dest,delta<0?'up':'down');
      }
      const up=control('up',t.earlier+' · '+label(id),'chevron-right',index<1,()=>shift(-1));
      const down=control('down',t.later+' · '+label(id),'chevron-right',index<0||index===positions.length-1,()=>shift(1));
      const lock=control('lock',(locked?t.unlock:t.lock)+' · '+label(id),'bring-to-front',complete||current&&state.elapsed>0,()=>{
        checkpoint();state=P.lock(state,i);display();focusSlot(i,'lock');
      });
      lock.setAttribute('aria-pressed',locked);
      lock.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M8 3h8l-1 8 4 4v1H5v-1l4-4z M12 16v6"/></svg>';
      tools.append(up,down,lock);actions.append(tools);
      const num=make('th','',String(i+1));num.scope='row';
      const actual=make('td','pt-time',complete?recorded(state.done[i]):'—');
      if(current)row.setAttribute('aria-current','step');
      row.append(num,cell,make('td','pt-time',P.time(begin)),make('td','pt-time',P.time(end)),actual,actions);
      out.append(row);
    }
    body.replaceChildren(out);
  }
  function display(){
    const ok=valid(),n=state.names.length,edited=progress();
    plan=ok?P.plan(state):{rows:[],end:0,balance:0,fit:0};
    $('ev-count').textContent=n;
    $('ev-validation').hidden=ok;
    $('ev-validation').textContent=t.range;
    roster.box.readOnly=edited;
    for(const field of $('ev-team-input').querySelectorAll('input'))field.readOnly=edited;
    const movable=ok&&P.open(state).length>1;
    for(const k of ['pt-original','pt-shuffle'])$(k).disabled=!movable;
    $('pt-undo').disabled=!history.length;
    $('pt-reset').disabled=!edited;
    $('pt-fit').disabled=!ok||plan.fit<1||plan.fit===state.duration||running();
    for(const field of fields)field.disabled=running();
    for(const k of ['ev-save','ev-csv','ev-print','pt-enlarge'])$(k).disabled=!ok;
    $('pt-count').textContent=ok?state.done.length+' / '+n:'';
    $('pt-end').textContent=ok?P.time(plan.end):'—';
    $('pt-balance').textContent=ok?number(plan.balance<0?t.over:t.left,P.span(Math.abs(plan.balance))):'';
    $('pt-balance').classList.toggle('pt-over',plan.balance<0);
    speaker();table();
  }
  function update(){
    const [time,gap,budget,min,sec]=fields;
    const duration=min.valueAsNumber*60+sec.valueAsNumber;
    if(!fields.every(f=>f.validity.valid)||duration<1||duration>5400){
      resetSettings();return;
    }
    const start=time.valueAsNumber/1000;
    const next={...state,start,duration,gap:gap.valueAsNumber*60,budget:budget.valueAsNumber*60};
    if(P.read(next)||!valid()){checkpoint();state=next}
    resetSettings();display();
  }
  fields.forEach(field=>field.onchange=update);
  $('pt-fit').onclick=()=>{
    checkpoint();state={...state,duration:plan.fit};resetSettings();display();
  };
  $('pt-undo').onclick=()=>{if(history.length)load(history.pop())};
  $('pt-reset').onclick=()=>E.confirmChange(progress(),()=>{
    checkpoint();pause();state=P.restart(state);display();
  });
  function changeOrder(mix){
    document.dispatchEvent(new Event('rp:tool-start'));
    checkpoint();state=P.rearrange(state,mix);state.example=false;delete roster.box.dataset.example;display();
    document.dispatchEvent(new Event('rp:tool-result'));
    if(matchMedia('(max-width:820px)').matches)panel.scrollIntoView({block:'start'});
  }
  $('pt-shuffle').onclick=()=>changeOrder(RLTRandom.shuffle);
  $('pt-original').onclick=()=>changeOrder(ids=>ids.sort((a,b)=>a-b));
  $('pt-go').onclick=()=>{
    if(running())pause();
    else{
      document.dispatchEvent(new Event('rp:tool-start'));
      checkpoint();state.elapsed=Math.max(1,state.elapsed);started=performance.now();
      tick=setInterval(time,150);
    }
    display();
  };
  $('pt-done').onclick=()=>{
    document.dispatchEvent(new Event('rp:tool-start'));
    checkpoint();pause();state=P.finish(state);display();
    document.dispatchEvent(new Event('rp:tool-result'));
    const current=body.querySelector('.pt-selected'),table=$('pt-board');
    if(current){
      const a=current.getBoundingClientRect(),b=table.getBoundingClientRect();
      if(a.bottom>b.bottom||a.top<b.top+42)table.scrollTop+=a.top-b.top-60;
    }
  };
  function big(on){
    enlarge.setAttribute('aria-label',on?t.close:t.large);
    enlarge.title=on?t.close:t.large;
    enlarge.innerHTML=E.icon(on?'x':'maximize',19);
    (on?large:$('pt-normal')).append(stage);
    if(on){large.showModal();enlarge.focus()}
    else enlarge.focus({preventScroll:true});
  }
  enlarge.onclick=()=>large.open?large.close():big(true);
  large.onclose=()=>big(false);
  function exportRows(){
    return [[t.nav,t.start,t.end,t.talk,t.gap,t.budget],[t.title,P.time(state.start),P.time(plan.end),P.span(state.duration),state.gap/60,state.budget/60],[],
      ['#',t.roster,t.start,t.end,t.elapsed,t.lock],
      ...plan.rows.map(({id,begin,end},i)=>[i+1,label(id),P.time(begin),P.time(end),i<state.done.length?recorded(state.done[i]):'',state.locked.includes(i)?'✓':''])];
  }
  E.files({snapshot,exportRows,open:obj=>{
    const next=P.read(obj);
    if(!next)return false;
    E.confirmChange(progress(),()=>{checkpoint();load(next)});
    return true;
  }});
  E.keepOnLocaleChange(()=>valid()?snapshot():null);
  const fromWheel=E.handoff('wheel'),incoming=E.handoff('teams'),resume=P.read(E.handoff('resume')?.data);
  const imported=incoming&&P.validNames(incoming.names)&&E.validTeams(incoming.teams,incoming.names.length);
  if(P.validNames(fromWheel?.names)){
    load(P.initial(fromWheel.names));
    document.dispatchEvent(new Event('rp:tool-handoff'));
  }else if(imported){
    const base=P.initial(incoming.names,incoming.teams);
    const {budget,gap,duration}=incoming;
    load(P.read({...base,budget,gap,duration})||base);
    document.dispatchEvent(new Event('rp:tool-handoff'));
  }else load(resume||P.initial(t.exampleTeams.slice(),null,true));
})();
