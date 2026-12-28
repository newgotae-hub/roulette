(() => {
  'use strict';
  const E=window.PickEvent,P=window.RPPools,L=window.RPLeague;
  const {$,t,make,number,icon}=E;
  const panel=$('po-panel'),filter=$('po-filter'),games=$('po-games');
  const count=$('po-groups'),advance=$('po-advance'),points=$('po-points');
  const courts=$('po-courts'),clock=$('po-start'),minutes=$('po-min');
  const fields=['rank','roster','points','played','wins','draws','losses','for','against','diff'];
  const tabs=['poolTab','timetable','standings','knockout'],memory=[];
  let state,draw,plan,stats,tab=0,only=-1,chosen=null;
  const letter=g=>String.fromCharCode(65+g);
  const group=g=>number(t.group,letter(g));
  const slot=q=>letter(q.g)+q.place;
  const name=id=>{
    const label=state.names[id];
    return state.names.indexOf(label)===state.names.lastIndexOf(label)?label:(id+1)+' · '+label;
  };
  const shown=g=>only<0||g===only;
  const scored=()=>Object.keys(state.values).length>0;
  const snapshot=()=>({...state,values:{...state.values},choices:{...state.choices}});
  PickTournamentNames(()=>state.names,names=>{
    checkpoint();
    state={...state,names,example:false};
    roster.render(names,state.teams,false);
    render();
  });
  function checkpoint(){
    memory.push({data:snapshot(),tab,only});
    if(memory.length>40)memory.shift();
    $('po-undo').disabled=false;
  }
  const change=cb=>E.confirmChange(scored(),()=>{checkpoint();cb()});
  function menu(field,n,start,selected){
    field.replaceChildren(...P.range(Math.max(0,n-start+1)).map(i=>new Option(String(start+i),String(start+i))));
    field.value=String(selected);
  }
  function assign(next,view=0,scope=-1){
    state=next;tab=view;only=scope;chosen=null;
    roster.render(state.names,state.teams,state.example);
    games.scrollTop=0;
    render();
  }
  function draft(names,example){
    const next=P.initial(names,null,example);
    if(!example){
      next.start=state.start;next.minutes=state.minutes;next.win=state.win;
      next.courts=Math.max(1,Math.min(state.courts,Math.floor(names.length/2)));
    }
    return next;
  }
  const roster=E.roster({
    checkpoint,
    replace(names,example){change(()=>{assign(draft(names,example));if(!names.length)roster.box.focus()})},
    edit(names){
      if(scored())return;
      if(names.length!==state.names.length)state=draft(names,false);
      else state={...state,names,example:false};
      tab=0;only=-1;render();
    }
  });
  function reveal(){
    if(matchMedia('(max-width:820px)').matches)panel.scrollIntoView({block:'start'});
  }
  function arrange(mode,k=state.groups){
    // Restore a dismissed change from the last confirmed, scored draw.
    document.dispatchEvent(new Event('rp:tool-start'));
    count.value=String(state.groups);
    change(()=>{
      state={...state,groups:k,order:P.distribute(state.names.length,k,mode,RLTRandom.shuffle),mode,values:{},choices:{}};
      tab=0;only=-1;render();reveal();
      if(draw)document.dispatchEvent(new Event('rp:tool-result'));
    });
  }
  count.onchange=()=>arrange(state.mode==='seed'?'seed':'list',Number(count.value));
  for(const mode of ['list','seed','draw'])$('po-'+mode).onclick=()=>arrange(mode);
  $('po-undo').onclick=()=>{
    if(!memory.length)return;
    const {data,tab:view,only:scope}=memory.pop(),top=games.scrollTop;
    assign(data,view,scope);games.scrollTop=top;
  };
  $('po-reset').onclick=()=>change(()=>{state.values={};state.choices={};render()});
  function setting(field,value){
    if(state[field]===value)return;
    const top=games.scrollTop;
    checkpoint();state[field]=value;
    if(['qualify','win'].includes(field))state.choices={};
    render();games.scrollTop=top;
  }
  points.onchange=()=>setting('win',Number(points.value));
  advance.onchange=()=>setting('qualify',Number(advance.value));
  courts.onchange=()=>setting('courts',Number(courts.value));
  clock.onchange=()=>{
    if(!clock.validity.valid){clock.value=L.time(state.start);return}
    const [h,m]=clock.value.split(':').map(Number);
    setting('start',60*h+m);
  };
  minutes.onchange=()=>{
    if(!minutes.validity.valid){minutes.value=state.minutes;return}
    setting('minutes',minutes.valueAsNumber);
  };
  function switchTo(index,g=-1){
    if(!draw)return;
    tab=index;only=index===1||index===2?g:-1;filter.value=String(only);
    chosen=null;games.scrollTop=0;show();
  }
  for(let i=0;i<4;i++)$('po-tab-'+i).onclick=()=>switchTo(i,only);
  filter.onchange=()=>switchTo(tab,Number(filter.value));
  $('po-step').onclick=()=>switchTo(tab+1,only);
  function exchange(id){
    if(scored())return;
    if(chosen===null||chosen===id){
      chosen=chosen===id?null:id;
      for(const btn of $('po-split').querySelectorAll('[data-person]')){
        btn.setAttribute('aria-pressed',String(Number(btn.dataset.person)===chosen));
      }
      return;
    }
    checkpoint();
    state.order=state.order.map(x=>x===id?chosen:x===chosen?id:x);
    state.mode='custom';render();
    $('po-split').querySelector('[data-person="'+id+'"]')?.focus({preventScroll:true});
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&chosen!==null)exchange(chosen)});
  function overview(){
    const box=$('po-split'),locked=scored();
    $('po-mode').textContent=state.mode==='list'?t.original:t[state.mode];
    $('po-help').textContent=locked?t.locked:t.swapHint;
    const parts=draw.pools.map(({ids,g,league})=>{
      const part=make('section','po-group'),h=make('h3'),label=make('bdi','',group(g));
      const played=stats.tables[g].completed,total=league.matches.length;
      h.append(label,make('bdi','po-completed',played+' / '+total));
      part.append(h);
      for(const [i,id] of ids.entries()){
        const item=make('button','po-team');
        item.type='button';item.dataset.person=String(id);
        item.setAttribute('aria-label',group(g)+' · '+name(id));
        item.setAttribute('aria-pressed','false');item.disabled=locked;
        item.append(make('span','',i+1),make('bdi','',name(id)));
        item.onclick=()=>exchange(id);
        part.append(item);
      }
      const link=make('button','ev-button ev-quiet');
      link.type='button';link.innerHTML=icon('arrow-right');link.append(make('span','',t.timetable));
      link.setAttribute('aria-label',group(g)+' · '+t.timetable);
      link.onclick=()=>{switchTo(1,g);reveal()};
      part.append(link);return part;
    });
    box.replaceChildren(...parts);
  }
  function status(){
    const edited=scored();
    $('po-score').textContent=!stats?'—':stats.completed+' / '+draw.matches.length;
    $('po-undo').disabled=!memory.length;
    $('po-reset').disabled=!edited;
    roster.box.readOnly=edited;$('ev-rename').hidden=!roster.box.readOnly;
    roster.box.title=roster.box.readOnly?t.editNames:'';
    for(const el of $('ev-team-input').querySelectorAll('input'))el.readOnly=edited;
    if(!draw)return;
    const left=draw.matches.filter(m=>shown(m.g)&&!P.complete(state.values[m.key])).length;
    $('po-next').disabled=!left;
    $('po-left').textContent=number(t.waiting,left);
    $('po-summary').textContent=t.groups+' '+state.groups+' · '+number(t.top,state.qualify)+' → '+t.knockout+' '+(state.groups*state.qualify);
  }
  function score(input,m){
    document.dispatchEvent(new Event('rp:tool-start'));
    const pair=Array.from(input.parentElement.querySelectorAll('input'),el=>el.value.trim());
    if(!pair.every(P.fieldOK)){
      $('po-error').hidden=false;
      input.value=state.values[m.key]?.[Number(input.dataset.side)]??'';return;
    }
    $('po-error').hidden=true;
    if(!input.dataset.changed){checkpoint();input.dataset.changed='1'}
    if(pair.some(Boolean))state.values[m.key]=pair;
    else delete state.values[m.key];
    delete state.choices[P.key(m.g,1)];delete state.choices[P.key(m.g,2)];
    input.closest('.lg-match').classList.toggle('lg-done',P.complete(pair));
    if(P.complete(pair))document.dispatchEvent(new Event('rp:tool-result'));
    stats=P.summary(draw,state);status();
  }
  function fixture(m){
    const row=make('div','lg-match'),when=make('div','lg-time'),center=make('div','lg-score');
    const pair=state.values[m.key]||['',''];
    row.classList.toggle('lg-done',P.complete(pair));
    when.append(make('strong','',group(m.g)),make('bdi','',L.time(m.start)),make('span','',number(t.court,m.court)));
    center.dir='ltr';
    for(const [i,id] of [m.a,m.b].entries()){
      if(i)center.append(make('span','lg-colon',':'));
      const field=make('input');
      field.type='text';field.inputMode='numeric';field.maxLength=4;field.autocomplete='off';
      field.value=pair[i];field.dataset.side=String(i);field.placeholder='–';
      field.setAttribute('aria-label',[group(m.g),number(t.match,m.number),name(id)].join(' · '));
      field.oninput=()=>score(field,m);
      field.onfocus=()=>field.select();field.onblur=()=>{delete field.dataset.changed};
      field.onkeydown=e=>{
        if(e.key==='Enter'){
          e.preventDefault();
          const all=Array.from(games.querySelectorAll('input'));
          all[all.indexOf(field)+1]?.focus();
        }
      };
      center.append(field);
    }
    row.append(when,make('bdi','lg-left',name(m.a)),center,make('bdi','lg-right',name(m.b)));
    return row;
  }
  function timetable(){
    const list=document.createDocumentFragment();
    for(const round of plan.rounds){
      const matches=round.matches.filter(m=>shown(m.g));
      if(!matches.length)continue;
      const part=make('section','lg-round'),h=make('h3');
      h.append(make('span','',number(t.round,round.number)));
      const resting=round.byes.filter(b=>shown(b.g)).map(b=>name(b.id));
      if(resting.length)h.append(make('span','lg-rest',t.rest+' · '+resting.join(', ')));
      part.append(h,...matches.map(fixture));list.append(part);
    }
    games.replaceChildren(list);
  }
  $('po-next').onclick=()=>{
    const field=Array.from(games.querySelectorAll('.lg-match:not(.lg-done) input')).find(k=>k.value==='');
    if(field){field.focus({preventScroll:true});field.scrollIntoView({block:'center',inline:'nearest'})}
  };
  function rows(table){
    return table.rows.map(r=>fields.map(k=>k==='roster'?name(r.id):k==='rank'&&!table.completed?'–':r[k]));
  }
  function matrix(data,decorate){
    const table=make('table'),head=table.createTHead().insertRow(),body=table.createTBody();
    for(const label of data[0]){
      const th=make('th','',label);th.scope='col';head.append(th);
    }
    data.slice(1).forEach((row,i)=>{
      const tr=body.insertRow();
      if(decorate)decorate(tr,i);
      for(const cell of row)tr.insertCell().append(make('bdi','',cell));
    });
    return table;
  }
  function decisions(g,result){
    const wrap=make('div','po-decide');
    if(!result.done||!result.places.some(q=>q.options.length>1))return wrap;
    wrap.append(make('strong','',group(g)+' · '+(result.ready?t.knockout:t.tied)));
    const holder=make('div','ev-actions');
    for(const {options,picked,place} of result.places){
      if(options.length<2)continue;
      const label=make('label'),text=number(t.decidePlace,place),select=make('select');
      label.append(make('span','',text));
      select.setAttribute('aria-label',group(g)+' · '+text);
      select.add(new Option('—',''));
      for(const id of options)select.add(new Option(name(id),String(id)));
      select.value=picked===null?'':String(picked);
      select.disabled=place>1&&result.places[place-2].picked===null;
      select.onchange=()=>{
        checkpoint();
        for(let i=place;i<=state.qualify;i++)delete state.choices[P.key(g,i)];
        if(select.value!=='')state.choices[P.key(g,place)]=Number(select.value);
        stats=P.summary(draw,state);
        show();
        const parent=tab===2?$('po-tables'):$('po-ties');
        parent.querySelector('[data-choose="'+g+'-'+place+'"]')?.focus({preventScroll:true});
      };
      select.dataset.choose=g+'-'+place;
      label.append(select);holder.append(label);
    }
    wrap.append(holder);
    return wrap;
  }
  function standings(){
    $('po-rules').textContent=[t.points,t.diff,t.for].join(' → ');
    const sections=[];
    stats.tables.forEach((result,g)=>{
      if(!shown(g))return;
      const section=make('section','po-rank'),title=make('h3'),wrap=make('div','lg-overflow');
      title.append(make('bdi','',group(g)),make('bdi','po-completed',result.completed+' / '+draw.pools[g].league.matches.length));
      wrap.tabIndex=0;
      const qualified=result.places.map(q=>q.picked);
      wrap.append(matrix([fields.map(k=>t[k]),...rows(result)],(tr,i)=>{
        if(qualified.includes(result.rows[i].id))tr.className='po-through';
      }));
      section.append(title,wrap,decisions(g,result));sections.push(section);
    });
    $('po-tables').replaceChildren(...sections);
  }
  function qualifier(q){
    if(q===null)return t.bye;
    const id=stats.tables[q.g].places[q.place-1].picked;
    return id===null?'—':name(id);
  }
  function finals(){
    const slots=stats.shape.slots,blocks=[],ties=[];
    for(let i=0;i<slots.length;i+=2){
      const match=make('div','po-pair');
      for(const q of [slots[i],slots[i+1]]){
        const side=make('div',q?'':'po-bye');
        side.append(make('bdi','',q?slot(q):'–'),make('bdi','',qualifier(q)));
        match.append(side);
      }
      blocks.push(match);
    }
    stats.tables.forEach((table,g)=>{if(table.done)ties.push(decisions(g,table))});
    $('po-finals').replaceChildren(...blocks);$('po-ties').replaceChildren(...ties);
    const left=draw.matches.length-stats.completed;
    $('po-ready').textContent=left?number(t.waiting,left):stats.ready?t.knockout+' · '+stats.qualifiers.length:t.tied;
    $('po-open').disabled=!stats.ready;
  }
  $('po-open').onclick=()=>{
    if(!stats?.ready)return;
    const ids=stats.qualifiers;
    const names=ids.map(name),teams=state.teams?ids.map(id=>state.teams[id]):null;
    const setup={courts:state.courts,start:plan.end%1440,minutes:state.minutes,rest:0,solo:false};
    try{
      sessionStorage.setItem('rp:bracket-maker:teams',JSON.stringify({created:Date.now(),names,teams,seeded:true,plan:setup}));
      location.assign(RPick.base+'bracket-maker/');
    }catch{alert(t.storageError)}
  };
  function show(){
    for(let i=0;i<tabs.length;i++){
      $('po-tab-'+i).setAttribute('aria-pressed',String(tab===i));
      $('po-view-'+i).hidden=tab!==i;
    }
    $('po-step').hidden=tab===3;
    if(tab!==3)$('po-step').querySelector('span').textContent=t[tabs[tab+1]];
    filter.hidden=tab===0||tab===3;
    $('po-error').hidden=true;
    status();
    [overview,timetable,standings,finals][tab]();
  }
  function render(){
    const ok=P.validNames(state.names);
    chosen=null;
    $('ev-count').textContent=state.names.length;
    $('ev-validation').hidden=ok;$('ev-validation').textContent=ok?'':t.range;
    $('po-body').hidden=!ok;
    for(const el of [count,advance,points,...['list','seed','draw'].map(k=>$('po-'+k)),$('ev-save'),$('ev-csv'),$('ev-excel'),$('ev-print')])el.disabled=!ok;
    if(!ok){
      draw=plan=stats=null;
      for(const id of ['po-split','po-games','po-tables','po-finals','po-ties','po-paper'])$(id).replaceChildren();
      $('po-page').textContent='';status();return;
    }
    if(only>=state.groups)only=-1;
    count.disabled=false;menu(count,P.maxPools(state.names.length),2,state.groups);
    points.value=String(state.win);advance.value=String(state.qualify);
    for(const type of ['list','seed'])$('po-'+type).setAttribute('aria-pressed',String(state.mode===type));
    draw=P.draw(state);plan=P.schedule(draw,state);stats=P.summary(draw,state);
    const max=Math.max(...draw.rounds.map(round=>round.matches.length));
    menu(courts,Math.min(16,Math.max(max,state.courts)),1,state.courts);
    clock.value=L.time(state.start);minutes.value=state.minutes;$('po-end').textContent=L.time(plan.end);
    filter.replaceChildren(new Option(t.allGroups,'-1'),...draw.pools.map(({g})=>new Option(group(g),String(g))));
    filter.value=String(only);
    show();
  }
  function grid(view,scope=-1){
    if(view===0){
      const head=draw.pools.map(({g})=>group(g));
      return [[head,...P.range(Math.max(...draw.pools.map(p=>p.ids.length))).map(i=>
        draw.pools.map(p=>p.ids[i]===undefined?'':name(p.ids[i])))]];
    }
    if(view===1){
      const data=[[number(t.round,'#'),t.start,t.courts,t.poolTab,'#',t.roster+' A','A','B',t.roster+' B']];
      for(const round of plan.rounds)for(const m of round.matches){
        if(scope>=0&&m.g!==scope)continue;
        const pair=state.values[m.key]||['',''];
        data.push([m.round,L.time(m.start),m.court,group(m.g),m.number,name(m.a),...pair,name(m.b)]);
      }
      return [data];
    }
    if(view===2)return stats.tables.flatMap((table,g)=>{
      if(scope>=0&&scope!==g)return [];
      const header=fields.map(k=>k==='roster'?group(g):t[k]);
      return [[header,...rows(table)]];
    });
    const playoff=[['#',t.poolTab+' A',t.roster+' A',t.poolTab+' B',t.roster+' B']];
    const slots=stats.shape.slots;
    for(let i=0;i<slots.length;i+=2){
      const a=slots[i],b=slots[i+1];
      playoff.push([1+i/2,a?slot(a):'',qualifier(a),b?slot(b):'',qualifier(b)]);
    }
    return [playoff];
  }
  window.addEventListener('beforeprint',()=>{
    if(!draw)return;
    $('po-page').textContent=t[tabs[tab]]+(only>=0?' · '+group(only):'');
    $('po-paper').replaceChildren(...grid(tab,only).map(table=>matrix(table)));
  });
  function settingsRows(){
    return [[t.groups,t.advance,t.wins,t.draws,t.losses,t.courts,t.start,t.interval,t.end],
      [state.groups,state.qualify,state.win,1,0,state.courts,L.time(state.start),state.minutes,L.time(plan.end)]];
  }
  function exportRows(){
    const result=settingsRows();
    for(let v=0;v<tabs.length;v++){
      result.push([],[t[tabs[v]]]);
      for(const table of grid(v))result.push(...table,[]);
    }
    return result;
  }
  $('ev-print').setAttribute('aria-label',t.print);$('ev-print').title=t.print;
  window.PickTournamentSheets('Groups',sheet=>{
    if(!draw)return [];
    const table=[ [t.poolTab,...fields.map(k=>t[k])] ];
    stats.tables.forEach((part,g)=>{for(const line of rows(part))table.push([group(g),...line])});
    return [
      sheet(t.poolTab,grid(0)[0],[],draw.pools.map((_,i)=>i)),
      sheet(t.timetable,grid(1)[0],[0,2,4,6,7],[5,8]),
      sheet(t.standings,table,[1,3,4,5,6,7,8,9,10],[2]),
      sheet(t.knockout,grid(3)[0],[0],[2,4]),
      sheet(t.nav,settingsRows(),[0,1,2,3,4,5,7])
    ];
  });
  E.files({snapshot,exportRows,open:obj=>{
    const valid=P.read(obj);if(!valid)return false;
    change(()=>assign(valid));return true;
  }});
  E.keepOnLocaleChange(()=>draw?{data:snapshot(),tab,only}:null);
  const incoming=E.handoff('teams'),carry=E.handoff('resume')?.data,resume=P.read(carry?.data);
  if(incoming&&P.validNames(incoming.names)&&E.validTeams(incoming.teams,incoming.names.length)){
    assign(P.initial(incoming.names,incoming.teams));
    document.dispatchEvent(new Event('rp:tool-handoff'));
  }else if(resume){
    const view=[0,1,2,3].includes(carry.tab)?carry.tab:0;
    const group=Number.isInteger(carry.only)&&carry.only>=0&&carry.only<resume.groups?carry.only:-1;
    assign(resume,view,group);
  }else assign(P.initial(t.exampleTeams.slice(),null,true));
})();
