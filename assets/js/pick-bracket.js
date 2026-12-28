(() => {
  'use strict';
  const E=window.PickEvent,B=window.RPBracket;
  const {$,t,make,number,icon}=E;
  const view=document.querySelector('.br-view'),tree=$('tree'),roundPicker=$('round-picker');
  const history=[];
  let state,board,lastScroll=0,activeScore=0;
  const range=n=>Array.from({length:n},(_,i)=>i);
  const create=(names,example=false,teams=null)=>({
    names,teams,example,order:range(names.length),mode:'list',bronze:false,results:{},plan:{...B.defaultPlan},timed:false
  });
  const roster=E.roster({replace,edit,checkpoint});
  const valid=names=>names.length>=2&&names.length<=B.limit&&E.plain(names);
  const changed=fn=>E.confirmChange(!!board?.played,fn);
  function snapshot(){
    const {names,teams,order,mode,bronze,results,example}=state;
    return {names,teams,order,mode,bronze,results,example,plan:{...state.plan},timed:state.timed};
  }
  PickTournamentNames(()=>state.names,names=>{
    checkpoint();
    state={...state,names,example:false};
    roster.render(names,state.teams,false);
    refresh();
  });
  function checkpoint(){
    history.push(snapshot());
    if(history.length>40)history.shift();
  }
  function read(obj){
    if(!obj||!Array.isArray(obj.names)||!valid(obj.names)||!E.validTeams(obj.teams,obj.names.length)||
       !['list','seed','draw'].includes(obj.mode)||typeof obj.bronze!=='boolean'||
       !Array.isArray(obj.order)||obj.order.length!==obj.names.length||!obj.results||
       typeof obj.results!=='object'||Array.isArray(obj.results))return null;
    const {names,teams,order,mode,bronze,results,example,plan=B.defaultPlan,timed=false}=obj;
    if(!B.validPlan(plan)||typeof timed!=='boolean')return null;
    try{
      const clean=B.build(order,mode==='seed',bronze,results);
      if(clean.played!==Object.keys(results).length)return null;
      return {names,teams,order,mode,bronze,results:clean.results,example:!!example,plan,timed};
    }catch{return null}
  }
  function assign(next){
    state=next;
    planFields();
    roster.render(state.names,state.teams,state.example);
    refresh(true);
  }
  function replace(names,example){
    changed(()=>{
      checkpoint();
      assign({...create(names,example),plan:state.plan,timed:!!names.length&&state.timed});
      if(!names.length)roster.box.focus();
    });
  }
  function edit(names){
    if(!state.teams){
      state.order=range(names.length);state.mode='list';state.results={};
      if(names.length<4)state.bronze=false;
    }
    state.example=false;state.names=names;
    refresh(true);
  }
  function setOrder(mode){
    if(!board)return;
    if(mode!=='draw'&&state.mode===mode)return;
    document.dispatchEvent(new Event('rp:tool-start'));
    changed(()=>{
      checkpoint();state.order=range(state.names.length);
      if(mode==='draw')state.order=RLTRandom.shuffle(state.order);
      state.mode=mode;state.results={};
      refresh(true);
      if(board)document.dispatchEvent(new Event('rp:tool-result'));
      if(matchMedia('(max-width:820px)').matches)$('bracket').scrollIntoView({block:'start'});
    });
  }
  $('draw').onclick=()=>setOrder('draw');
  $('list-order').onclick=()=>setOrder('list');
  $('seed-order').onclick=()=>setOrder('seed');
  $('bronze').onchange=()=>{
    const enabled=$('bronze').checked;
    $('bronze').checked=state.bronze;
    E.confirmChange(!enabled&&board?.third?.winner!=null,()=>{
      checkpoint();state.bronze=enabled;refresh();
    });
  };
  $('undo').onclick=()=>{if(history.length)assign(history.pop())};
  $('reset').onclick=()=>changed(()=>{checkpoint();state.results={};refresh(true)});
  function roundName(depth){
    const n=board.rounds[depth].length*2;
    return n===2?t.final:n===4?t.semis:n===8?t.quarters:number(t.round,n);
  }
  const matchName=m=>m.third?t.bronze:m.bye?t.bye:number(t.match,m.label);
  function player(m,side){
    const id=m.pair[side];
    if(id!==null)return state.names[id];
    if(m.bye)return t.bye;
    if(m.third)return '#'+board.rounds.at(-2)[side].label+' · '+t.loser;
    const prev=board.rounds[m.depth-1][m.position*2+side];
    return '#'+prev.label+' · '+t.winner;
  }
  function play(m,choice,score=null){
    const old=state.results[m.number];
    if(choice===null&&!old)return;
    if(old&&old.choice===choice&&JSON.stringify(old.score)===JSON.stringify(score))return;
    if(choice!==null)document.dispatchEvent(new Event('rp:tool-start'));
    checkpoint();
    state.results=B.record(board,m.number,choice,score);
    refresh();
    if(choice!==null)document.dispatchEvent(new Event('rp:tool-result'));
    if(state.timed){$('fixture-'+m.number)?.querySelector('button')?.focus({preventScroll:true});return}
    const target=$('match-'+m.number);
    target?.querySelector(choice==null?'.br-edit':'.br-won')?.focus({preventScroll:true});
  }
  function buildMatch(m){
    const card=make('div','br-match'+(m.bye?' br-bye':'')+(m.ready?' br-ready':''));
    card.id='match-'+m.number;
    card.setAttribute('role','group');card.setAttribute('aria-label',matchName(m));
    const sides=make('div','br-sides');
    m.pair.forEach((id,side)=>{
      const name=player(m,side),won=m.winner!==null&&id===m.winner;
      const line=make('button','br-side'+(id===null?' br-empty':'')+(won?' br-won':''));
      line.type='button';line.disabled=!m.ready;
      const label=make('bdi','br-name',name);
      const no=make('span','br-seed',id!==null?id+1:'');
      line.title=name;
      line.setAttribute('aria-label',matchName(m)+' · '+(id===null?'':(id+1)+' · ')+name+(m.score?' · '+m.score[side]:''));
      line.setAttribute('aria-pressed',won);
      line.append(no,label);
      if(m.score)line.append(make('strong','br-score',m.score[side]));
      if(won){
        const check=make('span','br-check');
        check.innerHTML=icon('check',15);line.append(check);
      }
      line.onclick=()=>{
        if(won){showScore(m);return}
        play(m,side);
      };
      sides.append(line);
    });
    const edit=make('button','br-edit');
    edit.type='button';edit.disabled=!m.ready;
    edit.title=matchName(m)+' · '+t.score;
    edit.setAttribute('aria-label',edit.title);
    edit.append(make('span','br-num',m.bye?'→':'#'+m.label));
    if(m.bye)edit.setAttribute('aria-label',t.bye);
    if(m.ready)edit.insertAdjacentHTML('beforeend',icon('pencil',14));
    edit.onclick=()=>showScore(m);
    card.append(sides,edit);
    return card;
  }
  function renderTree(){
    const oldTop=view.scrollTop,oldLeft=view.scrollLeft;
    const fragment=document.createDocumentFragment();
    tree.style.setProperty('--rounds',board.rounds.length);
    tree.style.setProperty('--opening',board.rounds[0].length);
    tree.classList.toggle('with-third',!!board.third);
    roundPicker.replaceChildren();
    for(const [depth,round] of board.rounds.entries()){
      const name=roundName(depth);
      roundPicker.add(new Option(name,depth));
      const column=make('section','br-round');
      const heading=make('h3','',name);
      const stack=make('div','br-stack');
      column.append(heading,stack);
      stack.style.setProperty('--stride',2**depth);
      round.forEach(m=>{
        const slot=make('div','br-slot');
        slot.append(buildMatch(m));
        if(m===board.final&&board.third){
          const third=make('div','br-third');
          third.append(make('h4','',t.bronze),buildMatch(board.third));
          slot.append(third);
        }
        stack.append(slot);
      });
      fragment.append(column);
    }
    tree.replaceChildren(fragment);
    view.scrollTop=oldTop;view.scrollLeft=oldLeft;syncRound();
  }
  function row(m){
    const unique=(id,name)=>id!==null&&state.names.indexOf(name)!==state.names.lastIndexOf(name)?(id+1)+' · '+name:name;
    return [m.third?t.bronze:roundName(m.depth),m.label??'',unique(m.pair[0],player(m,0)),m.score?.[0]??'',m.score?.[1]??'',unique(m.pair[1],player(m,1)),m.winner===null?'':unique(m.winner,state.names[m.winner])];
  }
  const headings=()=>[t.matches,'#',t.roster+' A','A','B',t.roster+' B',t.winner];
  function resultRows(){
    return [headings(),...board.matches.map(row)];
  }
  const scheduleArea=document.querySelector('.br-fixtures');
  const timing=$('br-timing'),treeMode=$('br-tree-mode'),timeMode=$('br-time-mode');
  const currentPlan=()=>B.schedule(board,state.plan);
  function planFields(){
    const p=state.plan;
    for(const key of ['courts','minutes','rest'])$('br-'+key).value=p[key];
    $('br-start').value=B.time(p.start);
    $('br-solo').checked=p.solo;
  }
  function planValue(){
    const clock=$('br-start').value;
    const start=/^\d{2}:\d{2}$/.test(clock)?Number(clock.slice(0,2))*60+Number(clock.slice(3)):NaN;
    const value=key=>$('br-'+key).valueAsNumber;
    return {courts:value('courts'),minutes:value('minutes'),rest:value('rest'),start,solo:$('br-solo').checked};
  }
  function planRows(){
    return [[t.start,t.court.replace(/第?\{n\}/,'').trim(),...headings()],...currentPlan().rows.map(({match,court,start})=>[
      B.time(start),number(t.court,court),...row(match)
    ])];
  }
  function renderSchedule(){
    const active=state.timed;
    const plan=planValue();
    const error=active&&!B.validPlan(plan);
    const selected=active&&board&&!error;
    if(!error&&active)state.plan=plan;
    $('bracket').classList.toggle('br-timed',active);
    timeMode.setAttribute('aria-pressed',active);
    treeMode.setAttribute('aria-pressed',!active);
    timeMode.disabled=!board&&!active;
    view.hidden=active;
    document.querySelector('.draw-info').hidden=active;
    timing.hidden=!active;
    $('br-invalid').hidden=!error;
    $('br-standalone').hidden=!board?.third||plan.courts<2;
    $('br-end').hidden=!selected;
    for(const id of ['ev-csv','ev-excel','ev-save','ev-print'])$(id).disabled=!board||error;
    $('next-match').disabled=!board||board.played===board.count||error;
    if(!selected){
      scheduleArea.replaceChildren();
      scheduleArea.hidden=true;
      return;
    }
    const {rows:entries,end}=currentPlan();
    $('br-end-time').textContent=B.time(end);
    const scroll=scheduleArea.scrollTop;
    const fixtures=make('ol');
    for(const {match:m,court,start} of entries){
      const card=make('li','br-fixture'+(m.winner!==null?' br-played':''));
      card.id='fixture-'+m.number;
      const info=make('div','br-when');
      const at=make('bdi','',B.time(start));at.dir='ltr';
      info.append(at,make('span','',number(t.court,court)));
      const round=make('div','br-stage');
      round.append(make('strong','',m.third?t.bronze:roundName(m.depth)),make('bdi','','#'+m.label));
      const players=make('div','br-pair'),values=row(m);
      m.pair.forEach((id,side)=>{
        const won=id!==null&&id===m.winner;
        const line=make('div',won?'br-victor':'');
        line.append(make('bdi','',values[side?5:2]));
        if(m.score)line.append(make('strong','',m.score[side]));
        if(won){
          const badge=make('span','');
          badge.innerHTML=icon('check',15);
          badge.setAttribute('role','img');badge.setAttribute('aria-label',t.winner);
          line.append(badge);
        }
        players.append(line);
      });
      const edit=make('button','ev-button');
      edit.type='button';edit.disabled=!m.ready;
      edit.title=matchName(m)+' · '+t.score;
      edit.setAttribute('aria-label',edit.title);
      edit.innerHTML=icon('pencil',16);
      edit.onclick=()=>showScore(m);
      card.append(info,round,players,edit);
      fixtures.append(card);
    }
    scheduleArea.hidden=false;
    scheduleArea.replaceChildren(fixtures);scheduleArea.scrollTop=scroll;
  }
  function mode(timed){
    if(timed===state.timed)return;
    state.timed=timed;
    planFields();renderSchedule();
    syncRound();
  }
  treeMode.onclick=()=>mode(false);
  timeMode.onclick=()=>mode(true);
  timing.addEventListener('input',renderSchedule);
  function exportRows(){return state.timed?planRows():resultRows()}
  function printTable(){
    const holder=$('br-print');
    holder.replaceChildren();
    if(!board||(!state.timed&&state.names.length<=8))return;
    if(state.timed&&!B.validPlan(planValue())){holder.append(make('p','',t.invalidPlan));return}
    if(state.timed)holder.append(make('h2','',t.timetable+' · '+t.end+' '+B.time(currentPlan().end)));
    const table=make('table'),head=table.createTHead().insertRow(),body=table.createTBody();
    const [labels,...rows]=exportRows();
    for(const title of labels)head.append(make('th','',title));
    for(const values of rows){
      const tr=body.insertRow();
      for(const value of values)tr.insertCell().append(make('bdi','',value));
    }
    holder.append(table);
  }
  function refresh(restart=false){
    const {names,mode,order,bronze}=state;
    const ok=valid(names);
    board=ok?B.build(order,mode==='seed',bronze,state.results):null;
    if(board)state.results=board.results;
    $('ev-count').textContent=names.length;
    $('ev-validation').hidden=ok;
    $('ev-validation').textContent=ok?'':t.range;
    $('undo').disabled=!history.length;
    $('reset').disabled=!board?.played;
    $('bronze').checked=bronze;$('bronze').disabled=names.length<4||!ok;
    for(const id of ['draw','list-order','seed-order','ev-csv','ev-excel','ev-save','ev-print'])$(id).disabled=!ok;
    $('seed-order').setAttribute('aria-pressed',mode==='seed');
    $('list-order').setAttribute('aria-pressed',mode==='list');
    $('draw').setAttribute('aria-pressed',mode==='draw');
    const progress=$('ev-progress').querySelector('span');
    const champion=board?.champion!=null;
    $('ev-progress').classList.toggle('won',champion);
    progress.textContent=champion?t.champion+' · '+names[board.champion]:t.matches+' '+(ok?board.played+' / '+board.count:'—');
    progress.title=progress.textContent;
    $('draw-meta').textContent=ok?[champion?board.played+' / '+board.count:'',board.byes?t.bye+' '+board.byes:''].filter(Boolean).join(' · '):'';
    $('next-match').disabled=!board||board.played===board.count;
    $('round-picker').disabled=!ok;
    if(restart){view.scrollTop=0;view.scrollLeft=0}
    $('bracket').classList.toggle('br-large',names.length>8);
    $('br-print').replaceChildren();
    renderSchedule();
    if(ok)renderTree();
    else {
      const empty=make('div','br-blank',t.range);
      tree.replaceChildren(empty);roundPicker.replaceChildren();
    }
    // After play starts a direct roster edit must not silently erase results.
    roster.box.readOnly=!!board?.played;
    $('ev-rename').hidden=!roster.box.readOnly;
    roster.box.title=roster.box.readOnly?t.editNames:'';
    for(const field of $('ev-team-input').querySelectorAll('input'))field.readOnly=!!board?.played;
  }
  function syncRound(){
    roundPicker.hidden=state.timed||!board;
    if(!board||state.timed)return;
    const center=view.getBoundingClientRect().left+view.clientWidth/2;
    let current=0,best=Infinity;
    for(const [index,col] of [...tree.children].entries()){
      const rect=col.getBoundingClientRect();
      const dist=Math.abs(rect.left+rect.width/2-center);
      if(dist<best){current=index;best=dist}
    }
    if(view.scrollLeft<2)current=0;
    else if(view.scrollLeft+view.clientWidth>=view.scrollWidth-2)current=board.rounds.length-1;
    roundPicker.value=String(current);
    roundPicker.hidden=view.scrollWidth<=view.clientWidth+2&&board.rounds.length<=3;
  }
  view.addEventListener('scroll',()=>{
    if(!lastScroll)lastScroll=requestAnimationFrame(()=>{lastScroll=0;syncRound()});
  },{passive:true});
  window.addEventListener('resize',syncRound);
  roundPicker.onchange=()=>{
    const id=board.rounds[+roundPicker.value][0].number;
    focusMatch(id);
  };
  function focusMatch(id){
    const card=$('match-'+id);
    if(!card)return;
    const bounds=view.getBoundingClientRect(),item=card.getBoundingClientRect();
    view.scrollLeft+=item.left-bounds.left-(view.clientWidth-item.width)/2;
    view.scrollTop+=item.top-bounds.top-(view.clientHeight-item.height)/2;
    card.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    if(view.getBoundingClientRect().top<0||view.getBoundingClientRect().bottom>innerHeight)view.scrollIntoView({block:'center'});
  }
  $('next-match').onclick=()=>{
    if(state.timed){
      const next=currentPlan().rows.find(({match:m})=>m.ready&&m.winner===null);
      const card=next&&$('fixture-'+next.match.number);
      card?.scrollIntoView({block:'center'});card?.querySelector('button')?.focus({preventScroll:true});
      return;
    }
    const next=board?.matches.find(m=>m.ready&&m.winner===null);
    if(next)focusMatch(next.number);
  };
  const dialog=$('score-dialog'),points=[$('points-0'),$('points-1')];
  const radios=[...$('tiebreak').querySelectorAll('input')];
  const readPoints=()=>points.map(el=>el.value.trim()?Number(el.value):NaN);
  const validPoints=values=>values.every(n=>Number.isInteger(n)&&n>=0&&n<=9999);
  function scoreChange(){
    const values=readPoints(),tie=validPoints(values)&&values[0]===values[1];
    $('tiebreak').hidden=!tie;
    if(!tie)radios.forEach(el=>el.checked=false);
    $('score-error').hidden=true;
  }
  function showScore(m){
    activeScore=m.number;
    $('score-title').textContent=matchName(m)+' · '+t.score;
    points.forEach((el,i)=>{
      const label=player(m,i);
      el.parentNode.querySelector('bdi').textContent=label;
      radios[i].parentNode.querySelector('bdi').textContent=label;
      el.value=m.score?.[i]??'';
      radios[i].checked=m.winner===m.pair[i];
      el.oninput=scoreChange;
    });
    $('clear-score').hidden=m.winner===null;
    scoreChange();dialog.showModal();points[0].select();
  }
  $('close-score').onclick=()=>dialog.close();
  $('clear-score').onclick=()=>{dialog.close();play(board.matches[activeScore-1],null)};
  $('score-form').onsubmit=e=>{
    e.preventDefault();
    const values=readPoints();
    if(!validPoints(values)){
      $('score-error').hidden=false;
      points.find((el,i)=>!validPoints([values[i]]))?.focus();
      return;
    }
    const choice=values[0]===values[1]?radios.findIndex(el=>el.checked):Number(values[1]>values[0]);
    if(choice<0){radios[0].focus();return}
    dialog.close();play(board.matches[activeScore-1],choice,values);
  };
  window.PickTournamentSheets('Bracket',sheet=>{
    if(!board||state.timed&&!B.validPlan(planValue()))return [];
    const results=sheet(t.nav,resultRows(),[1,3,4],[2,5,6]);
    const schedule=sheet(t.timetable,planRows(),[3,5,6],[4,7,8]);
    return state.timed?[schedule,results]:[results,schedule];
  });
  E.files({snapshot,exportRows,open:obj=>{
    const next=read(obj);
    if(!next)return false;
    changed(()=>{checkpoint();assign(next)});
    return true;
  }});
  window.addEventListener('beforeprint',printTable);
  E.keepOnLocaleChange(()=>board&&(!state.example||board.played||state.mode!=='list'||state.bronze||state.timed||Object.keys(B.defaultPlan).some(k=>state.plan[k]!==B.defaultPlan[k]))?snapshot():null);
  const incoming=E.handoff('teams'),resume=read(E.handoff('resume')?.data);
  if(incoming&&Array.isArray(incoming.names)&&valid(incoming.names)&&E.validTeams(incoming.teams,incoming.names.length)){
    const next=create(incoming.names,false,incoming.teams);
    if(incoming.seeded===true)next.mode='seed';
    if(B.validPlan(incoming.plan))next.plan={...incoming.plan};
    assign(next);
    document.dispatchEvent(new Event('rp:tool-handoff'));
  }else assign(resume||create(t.exampleTeams.slice(),true));
})();
