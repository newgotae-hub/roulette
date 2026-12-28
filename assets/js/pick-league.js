(() => {
  'use strict';
  const E=window.PickEvent,L=window.RPLeague;
  const {$,t,make,number}=E;
  const fixtures=$('lg-fixtures'),standings=$('lg-standings'),court=$('lg-courts'),minute=$('lg-min'),start=$('lg-start');
  const counts=$('lg-count'),history=[];
  let state,draw,plan,stats,onTable=false;
  const range=n=>Array.from({length:n},(_,i)=>i);
  const sequence=(names,example=false,teams=null)=>({
    names,teams,example,order:range(names.length),legs:1,win:3,courts:Math.max(1,Math.min(2,Math.floor(names.length/2))),
    start:540,minutes:15,values:{}
  });
  const valid=names=>Array.isArray(names)&&names.length>=2&&names.length<=L.limit&&E.plain(names);
  const edited=()=>!!Object.keys(state.values).length;
  const inRange=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
  const fieldOK=s=>typeof s==='string'&&/^\d{0,4}$/.test(s);
  function scoreOf(pair){
    if(pair?.length!==2||!pair.every(s=>s!==''&&fieldOK(s)))return null;
    return pair.map(Number);
  }
  function read(raw){
    if(!raw||!valid(raw.names)||!E.validTeams(raw.teams,raw.names.length)||!L.validOrder(raw.order)||raw.order.length!==raw.names.length||
        !inRange(raw.legs,1,2)||!inRange(raw.courts,1,Math.floor(raw.names.length/2))||!inRange(raw.minutes,1,360)||
        !inRange(raw.start,0,1439)||!inRange(raw.win,2,3)||!raw.values||typeof raw.values!=='object'||Array.isArray(raw.values))return null;
    const {names,teams,example,order,legs,win,courts,start,minutes}=raw;
    const max=names.length*(names.length-1)*legs/2,values={};
    for(const [key,pair] of Object.entries(raw.values)){
      if(!/^[1-9]\d*$/.test(key)||+key>max||!Array.isArray(pair)||pair.length!==2||!pair.every(fieldOK))return null;
      if(pair.some(Boolean))values[key]=pair;
    }
    return {names,teams,example:!!example,order,legs,win,courts,start,minutes,values};
  }
  function snapshot(){return {...state,values:{...state.values}}}
  PickTournamentNames(()=>state.names,names=>{
    checkpoint();
    state={...state,names,example:false};
    roster.render(names,state.teams,false);
    render();
  });
  function checkpoint(){
    history.push(snapshot());
    if(history.length>50)history.shift();
  }
  const change=fn=>E.confirmChange(edited(),fn);
  const roster=E.roster({checkpoint,replace(names,example){
    change(()=>{
      checkpoint();
      const next=sequence(names,example);
      // A pasted roster can replace the numbered draft from the format guide.
      if(!example&&names.length){
        next.start=state.start;next.minutes=state.minutes;next.legs=state.legs;next.win=state.win;
        next.courts=Math.max(1,Math.min(state.courts,Math.floor(names.length/2)));
      }
      assign(next);
      if(!names.length)roster.box.focus();
    });
  },edit(names){
    state.example=false;state.names=names;
    if(!state.teams)state.order=range(names.length);
    state.courts=Math.max(1,Math.min(state.courts,Math.floor(names.length/2)));
    onTable=false;render();
  }});
  function assign(next){
    state=next;onTable=false;
    roster.render(state.names,state.teams,state.example);
    render();
  }
  function label(id){
    const name=state.names[id];
    return state.names.indexOf(name)===state.names.lastIndexOf(name)?name:(id+1)+' · '+name;
  }
  function tabs(table){
    onTable=!!table;
    standings.hidden=!onTable;fixtures.hidden=onTable;
    $('show-fixtures').setAttribute('aria-pressed',!onTable);
    $('show-table').setAttribute('aria-pressed',onTable);
    $('lg-next').hidden=onTable;
  }
  $('show-fixtures').onclick=()=>tabs(false);
  $('show-table').onclick=()=>tabs(true);
  $('lg-undo').onclick=()=>{
    if(!history.length)return;
    const top=fixtures.scrollTop,wasTable=onTable;
    assign(history.pop());fixtures.scrollTop=top;
    if(draw)tabs(wasTable);
  };
  $('lg-reset').onclick=()=>change(()=>{checkpoint();state.values={};render()});
  for(const [id,legs] of [['league-one',1],['league-two',2]]){
    $(id).onclick=()=>{
      if(state.legs===legs)return;
      change(()=>{checkpoint();state.legs=legs;state.values={};onTable=false;render()});
    };
  }
  $('league-draw').onclick=()=>change(()=>{
    document.dispatchEvent(new Event('rp:tool-start'));
    checkpoint();state.order=RLTRandom.shuffle(state.order);state.values={};
    onTable=false;render();
    if(draw)document.dispatchEvent(new Event('rp:tool-result'));
    if(matchMedia('(max-width:820px)').matches)$('league').scrollIntoView({block:'start'});
  });
  function setOption(field,value){
    if(state[field]===value)return;
    const top=fixtures.scrollTop;
    checkpoint();state[field]=value;render();
    fixtures.scrollTop=top;
  }
  $('league-points').onchange=e=>setOption('win',+e.target.value);
  court.onchange=()=>setOption('courts',+court.value);
  start.onchange=()=>{
    if(!start.validity.valid){start.value=L.time(state.start);return}
    const [hh,mm]=start.value.split(':').map(Number);
    setOption('start',hh*60+mm);
  };
  minute.onchange=()=>{
    if(!minute.validity.valid){minute.value=state.minutes;return}
    setOption('minutes',Number(minute.value));
  };
  function record(input,m){
    document.dispatchEvent(new Event('rp:tool-start'));
    const pair=input.parentNode.querySelectorAll('input');
    const raw=Array.from(pair,el=>el.value.trim());
    if(!raw.every(fieldOK)){
      $('lg-error').hidden=false;
      input.value=state.values[m.number]?.[Number(input.dataset.side)]??'';
      return;
    }
    $('lg-error').hidden=true;
    if(!input.dataset.changed){checkpoint();input.dataset.changed='1'}
    if(raw.some(Boolean))state.values[m.number]=raw;
    else delete state.values[m.number];
    input.closest('.lg-match').classList.toggle('lg-done',!!scoreOf(raw));
    input.parentNode.querySelector('.lg-paper').textContent=raw.map(s=>s||'–').join(' : ');
    table();
    if(scoreOf(raw))document.dispatchEvent(new Event('rp:tool-result'));
  }
  function buildRow(m){
    const row=make('div','lg-match'),time=make('div','lg-time'),center=make('div','lg-score');
    const pair=state.values[m.number]||['',''];
    row.dataset.match=m.number;row.classList.toggle('lg-done',!!scoreOf(pair));
    time.append(make('bdi','',L.time(m.start)),make('span','',number(t.court,m.court)));
    center.dir='ltr';
    for(const [index,id] of [m.a,m.b].entries()){
      if(index)center.append(make('span','lg-colon',':'));
      const input=make('input');
      input.type='text';input.inputMode='numeric';input.pattern='[0-9]{0,4}';input.maxLength=4;
      input.value=pair[index];input.dataset.side=index;input.placeholder='–';input.autocomplete='off';
      input.setAttribute('aria-label',number(t.match,m.number)+' · '+label(id));
      input.onfocus=()=>input.select();
      input.onblur=()=>{delete input.dataset.changed};
      input.oninput=()=>record(input,m);
      input.onkeydown=e=>{
        if(e.key!=='Enter')return;
        e.preventDefault();
        const fields=Array.from(fixtures.querySelectorAll('input'));
        fields[fields.indexOf(input)+1]?.focus();
      };
      center.append(input);
    }
    center.append(make('span','lg-paper',pair.map(s=>s||'–').join(' : ')));
    const left=make('bdi','lg-left',label(m.a)),right=make('bdi','lg-right',label(m.b));
    row.append(time,left,center,right);
    return row;
  }
  function buildFixtures(){
    const all=document.createDocumentFragment();
    for(const round of plan.rounds){
      const group=make('section','lg-round'),head=make('h3');
      head.append(make('span','',number(t.round,round.number)));
      if(round.bye!==null)head.append(make('span','lg-rest',t.rest+' · '+label(round.bye)));
      group.append(head);
      for(const m of round.matches)group.append(buildRow(m));
      all.append(group);
    }
    fixtures.replaceChildren(all);
  }
  function table(){
    const scores={};
    for(const [key,pair] of Object.entries(state.values)){
      const score=scoreOf(pair);
      if(score)scores[key]=score;
    }
    stats=draw?L.table(draw,scores,state.win):null;
    $('league-title').querySelector('span').textContent=t.matches+' '+(stats?stats.completed+' / '+draw.matches.length:'—');
    const finished=stats&&stats.completed===draw.matches.length;
    $('lg-next').disabled=!draw||finished;
    $('lg-send').disabled=!finished;
    counts.disabled=!finished;
    $('lg-undo').disabled=!history.length;
    $('lg-reset').disabled=!edited();
    roster.box.readOnly=edited();
    $('ev-rename').hidden=!roster.box.readOnly;
    roster.box.title=roster.box.readOnly?t.editNames:'';
    for(const el of $('ev-team-input').querySelectorAll('input'))el.readOnly=edited();
    const body=standings.querySelector('tbody');
    body.replaceChildren();
    for(const r of stats?.rows||[]){
      const tr=make('tr',stats.completed&&r.rank===1?'lg-best':'');
      for(const field of ['rank','id','points','played','wins','draws','losses','for','against','diff']){
        const cell=make(field==='id'?'th':'td');
        if(field==='id'){cell.scope='row';cell.append(make('bdi','',label(r.id)))}
        else if(field==='rank'&&!stats.completed)cell.textContent='—';
        else cell.textContent=field==='diff'&&r.diff>0?'+'+r.diff:r[field];
        tr.append(cell);
      }
      body.append(tr);
    }
  }
  function render(){
    const {names,order,legs,win,courts,minutes}=state;
    const ok=valid(names);
    $('ev-count').textContent=names.length;
    $('ev-validation').hidden=ok;
    $('ev-validation').textContent=ok?'':t.range;
    $('lg-error').hidden=true;
    draw=ok?L.draw(order,legs):null;
    for(const id of ['ev-csv','ev-excel','ev-save','ev-print','league-draw','show-table','league-one','league-two'])$(id).disabled=!ok;
    $('league-one').setAttribute('aria-pressed',legs===1);
    $('league-two').setAttribute('aria-pressed',legs===2);
    $('league-points').value=win;
    $('lg-scale').textContent=$('league-points').selectedOptions[0].textContent;
    court.replaceChildren();
    for(let i=1;i<=Math.max(1,Math.min(16,Math.floor(names.length/2)));i++)court.add(new Option(i,i));
    court.value=courts;minute.value=minutes;start.value=L.time(state.start);
    const lastCount=Number(counts.value);
    counts.replaceChildren();
    const sizes=[2,4,8,16,32].filter(n=>n<=names.length);
    for(const size of sizes)counts.add(new Option(number(t.top,size),size));
    counts.value=String(sizes.includes(lastCount)?lastCount:sizes.includes(4)?4:2);
    plan=draw?L.schedule(draw,state):null;
    $('lg-finish').textContent=plan?L.time(plan.end):'—';
    if(plan)buildFixtures();else fixtures.replaceChildren(make('p','lg-blank',t.range));
    fixtures.scrollTop=0;
    table();tabs(onTable&&ok);
  }
  $('lg-next').onclick=()=>{
    const match=fixtures.querySelector('.lg-match:not(.lg-done)');
    if(!match)return;
    const input=[...match.querySelectorAll('input')].find(el=>!el.value);
    input?.focus({preventScroll:true});
    match.scrollIntoView({block:'center',inline:'nearest'});
  };
  function playoff(ids){
    const names=ids.map(label),teams=state.teams?ids.map(id=>state.teams[id]):null;
    try{
      sessionStorage.setItem('rp:bracket-maker:teams',JSON.stringify({created:Date.now(),names,teams,seeded:true}));
      location.assign(RPick.base+'bracket-maker/');
    }catch{alert(t.storageError)}
  }
  $('lg-send').onclick=()=>{
    if(!stats||stats.completed!==draw.matches.length)return;
    const {fixed,tied,needed}=L.qualifying(stats.rows,+counts.value);
    if(!needed){playoff(fixed);return}
    const choices=$('lg-equal'),dlg=$('lg-tie'),submit=$('lg-choose');
    choices.replaceChildren();
    $('lg-decide').textContent=number(t.decide,needed);
    function picks(){
      const selected=[...choices.querySelectorAll(':checked')].map(el=>Number(el.value));
      for(const el of choices.querySelectorAll('input'))el.disabled=!el.checked&&selected.length>=needed;
      submit.disabled=selected.length!==needed;
      return selected;
    }
    for(const id of tied){
      const item=make('label','ev-check'),box=make('input');
      box.type='checkbox';box.value=id;box.onchange=picks;
      item.append(box,make('bdi','',label(id)));choices.append(item);
    }
    picks();dlg.showModal();
    submit.onclick=()=>{const chosen=picks();if(chosen.length===needed){dlg.close();playoff(fixed.concat(chosen))}};
    $('lg-cancel').onclick=()=>dlg.close();
  };
  function tables(){
    const meta=[[t.timetable,t.start,t.interval,t.courts,t.end],[t.nav,L.time(state.start),state.minutes,state.courts,L.time(plan.end)]];
    const fixtures=[[t.timetable,'#',t.start,t.courts,t.roster+' A','A','B',t.roster+' B',t.rest]];
    for(const r of plan.rounds)for(const [i,m] of r.matches.entries()){
      const s=state.values[m.number]||['',''];
      fixtures.push([number(t.round,r.number),m.number,L.time(m.start),m.court,label(m.a),s[0],s[1],label(m.b),!i&&r.bye!==null?label(r.bye):'']);
    }
    const scale=[t.standings,t.wins,state.win,t.draws,1,t.losses,0];
    const keys=['rank','roster','points','played','wins','draws','losses','for','against','diff'];
    const standings=[keys.map(k=>t[k])];
    for(const row of stats.rows)standings.push(keys.map(k=>k==='roster'?label(row.id):k==='rank'&&!stats.completed?'':row[k]));
    return {meta,fixtures,scale,standings};
  }
  function exportRows(){
    const parts=tables();
    return [...parts.meta,[],...parts.fixtures,[],parts.scale,...parts.standings];
  }
  window.PickTournamentSheets('League',sheet=>{
    if(!draw)return [];
    const {fixtures,standings}=tables();
    return [
      sheet(t.timetable,fixtures,[1,3,5,6],[4,7,8]),
      sheet(t.standings,standings,[0,2,3,4,5,6,7,8,9],[1]),
      sheet(t.nav,[[t.start,t.end,t.interval,t.courts,t.wins,t.draws,t.losses],
        [L.time(state.start),L.time(plan.end),state.minutes,state.courts,state.win,1,0]],[2,3,4,5,6])
    ];
  });
  E.files({snapshot,exportRows,open:obj=>{
    const next=read(obj);
    if(!next)return false;
    change(()=>{checkpoint();assign(next)});
    return true;
  }});
  E.keepOnLocaleChange(()=>draw?snapshot():null);
  const incoming=E.handoff('teams'),resume=read(E.handoff('resume')?.data);
  if(incoming&&valid(incoming.names)&&E.validTeams(incoming.teams,incoming.names.length)){
    assign(sequence(incoming.names,false,incoming.teams));
    document.dispatchEvent(new Event('rp:tool-handoff'));
  }else assign(resume||sequence(t.exampleTeams.slice(),true));
})();
