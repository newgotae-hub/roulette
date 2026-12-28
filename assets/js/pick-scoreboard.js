/* Local scoreboard. Inputs, result text and team labels stay out of links and signals. */
(()=>{
  'use strict';
  const E=window.PickEvent,S=window.Scoreboard;
  const {t,make,icon,number}=E;
  const el=id=>E.$('sb-'+id),app=E.$('ev-tool');
  const start=()=>document.dispatchEvent(new Event('rp:tool-start'));
  const rtl=document.documentElement.lang==='ar';
  const timer=new S.Timer(300000),fx=window.PickFeedback;
  let state,cards=[],interval=0,editedTeam=0,logPage=0;
  const title=()=>state.title||t.sample;
  const isFresh=()=>state.round===1&&!state.history.length&&!timer.running&&timer.left===state.seconds*1000;
  const snapshot=()=>S.snapshot(state,timer);
  const stage=()=>t.round+' '+state.round+(rtl?' من ':' / ')+state.rounds;
  const delta=n=>n>0?'+'+n:String(n).replace('-','−');
  const rank=row=>number(row.tied?t.tied:t.place,row.rank);
  const fail=(id,msg,focus)=>{
    const box=el(id);box.textContent=msg||'';box.hidden=!msg;
    if(focus)focus.focus();
  };
  function dialog(id){
    const dlg=el(id);
    el(id+'-x').onclick=()=>dlg.close();
    const cancel=el(id+'-cancel');
    if(cancel)cancel.onclick=()=>dlg.close();
    return dlg;
  }
  const popups=Object.fromEntries(['teams','edit','time','import','final','log'].map(id=>[id,dialog(id)]));
  function open(id,target){
    if(el(id+'-error'))fail(id+'-error','');
    popups[id].showModal();
    if(target){target.focus();target.select?.()}
  }
  function handle(id,submit){
    popups[id].querySelector('form').onsubmit=event=>{
      event.preventDefault();submit();
    };
  }
  function record(row){
    const frag=document.createDocumentFragment();
    frag.append(make('bdi','',state.names[row.id]),' · ');
    if(row.action!=='add')frag.append(t[row.action]+' ');
    if(row.reverses)frag.append('#'+row.reverses+' ');
    const detail=make('bdi','sb-change',delta(row.delta)+'  ('+row.before+' → '+row.after+')');
    detail.dir='ltr';frag.append(detail);
    return frag;
  }
  function buildCards(){
    fx?.cancel();
    const field=el('cards'),count=state.names.length;
    field.dataset.size=count;
    field.style.setProperty('--sb-cols',count<5?count:count===5||count===6||count===9?3:count===10?5:4);
    cards=state.names.map((name,id)=>{
      const team=make('article','sb-team');
      const headline=make('button','sb-name');
      headline.type='button';headline.setAttribute('aria-label',name);
      const label=make('span','sb-label');label.append(make('bdi','',name));
      label.insertAdjacentHTML('beforeend',icon('pencil',14));
      headline.title=name+' · '+t.settings;
      headline.onclick=()=>showTeams(id);
      const position=make('span','sb-rank'),score=make('button','sb-score');
      headline.append(label,position);
      score.type='button';score.dir='ltr';score.onclick=()=>edit(id);
      const actions=make('div','sb-points');actions.dir='ltr';
      for(const n of [-1,1,5]){
        const add=make('button','',delta(n));
        add.type='button';add.dataset.change=n;
        add.setAttribute('aria-label',name+' '+delta(n));
        add.onclick=()=>applyChange(S.change(state,id,n));
        actions.append(add);
      }
      const value=make('span','sb-value');score.append(value);
      team.append(headline,score,actions);
      return {team,position,score,value};
    });
    field.replaceChildren(...cards.map(c=>c.team));
  }
  function paint(change){
    el('title').firstElementChild.textContent=title();
    el('title').classList.toggle('sb-default',!state.title);
    el('title').title=title()+' · '+t.settings;
    const last=state.history.at(-1),note=last?record(last):null;
    const rows=S.standings(state);
    const hasLead=!!last&&rows[0].score!==rows.at(-1).score;
    if(change)fx?.cancel();
    for(const row of rows){
      const c=cards[row.id],previous=c.rank,now=rank(row);
      const changed=!!previous&&!!change&&(previous.rank!==row.rank||previous.tied!==row.tied);
      const active=change?.id===row.id;
      c.team.classList.toggle('leading',hasLead&&row.rank===1);
      c.team.classList.toggle('sb-rank-changed',changed);
      if(active){
        c.team.dataset.latest=change.action;
        const step=delta(change.delta);
        if(step.length<=3&&String(row.score).length<=2)c.score.dataset.points=step;
        else delete c.score.dataset.points;
      }else{
        delete c.team.dataset.latest;delete c.score.dataset.points;
      }
      c.position.textContent=now;
      c.value.textContent=row.score;
      c.score.dataset.length=c.value.textContent.length;
      c.score.setAttribute('aria-label',row.name+' · '+now+' · '+t.set+' '+row.score);
      c.score.title=t.set;
      if(changed){
        if(active)note.append(' · ',make('bdi','',rank(previous)),rtl?' ← ':' → ',make('bdi','',now));
        fx?.reveal(c.position,previous.rank<row.rank?-1:1);
      }
      if(active)fx?.reveal(c.value,change.delta>0?1:-1);
      c.rank=row;
    }
    el('undo').disabled=!state.undo.length;
    el('ledger').disabled=!last;
    el('note').replaceChildren(note||t.hintScore);
    fail('warning','');
  }
  function startBoard(board,left=board.seconds*1000){
    state=board;
    timer.reset(left);
    buildCards();paint();clock();
  }
  function applyChange(row){
    if(!row){
      fail('warning',state.history.length>=S.MAX_CHANGES?t.full:t.invalidScore);
      return;
    }
    start();paint(row);
  }
  el('undo').onclick=()=>{
    const focused=document.activeElement===el('undo');
    applyChange(S.undo(state));
    if(focused&&el('undo').disabled)el('note').focus({preventScroll:true});
  };
  function edit(id){
    editedTeam=id;
    el('current').textContent=state.names[id];el('input').value=state.scores[id];
    open('edit',el('input'));
  }
  el('negative').onclick=()=>{
    const field=el('input');
    field.value=field.value.startsWith('-')?field.value.slice(1):'-'+field.value.replace(/^\+/,'');
    field.focus();
  };
  handle('edit',()=>{
    const field=el('input'),raw=field.value.trim().normalize('NFKC').replace(/^−/,'-')
      .replace(/[٠-٩۰-۹०-९๐-๙]/g,d=>String(d.charCodeAt(0)-(d<='٩'?1632:d<='۹'?1776:d<='९'?2406:3664)));
    if(!/^[+-]?[0-9]{1,4}$/.test(raw))return fail('edit-error',t.invalidScore,field);
    popups.edit.close();
    if(Number(raw)!==state.scores[editedTeam])applyChange(S.change(state,editedTeam,Number(raw),'set'));
  });

  // Timer expiry never moves a team, scores a point or advances a round.
  function clock(){
    const remaining=timer.read(),running=timer.running;
    const text=S.clockText(remaining),btn=el('play');
    if(el('clock').textContent!==text)el('clock').textContent=text;
    const expired=el('end');
    const reached=remaining===0&&expired.hidden;
    expired.hidden=remaining!==0;
    if(reached)fx?.reveal(expired);
    const round=stage();
    if(el('stage').textContent!==round)el('stage').textContent=round;
    el('advance').disabled=state.round>=state.rounds;
    if(btn.dataset.running!==String(running)){
      btn.dataset.running=String(running);
      btn.innerHTML=running?'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M4 3h3v12H4zM11 3h3v12h-3z"/></svg>':icon('play',18);
      btn.append(make('span','',running?t.pause:t.go));
    }
    if(!running&&interval){clearInterval(interval);interval=0}
    if(running&&!interval)interval=setInterval(clock,200);
  }
  document.addEventListener('visibilitychange',clock);
  window.addEventListener('pageshow',clock);
  el('play').onclick=()=>{
    if(timer.running)timer.pause();
    else{
      if(!timer.read())timer.reset(state.seconds*1000);
      timer.start();start();
    }
    clock();
  };
  el('reset-clock').onclick=()=>{timer.reset(state.seconds*1000);clock()};
  el('advance').onclick=()=>{
    if(S.advance(state)){
      timer.reset(state.seconds*1000);clock();
    }
  };
  function preset(value){
    el('minutes').value=Math.floor(value/60);el('seconds').value=value%60;
    for(const btn of el('presets').children)btn.setAttribute('aria-pressed',String(Number(btn.dataset.seconds)===value));
  }
  for(const btn of el('presets').children)btn.onclick=()=>preset(Number(btn.dataset.seconds));
  for(const id of ['minutes','seconds'])el(id).oninput=()=>{
    for(const btn of el('presets').children)btn.setAttribute('aria-pressed','false');
  };
  el('clock-settings').onclick=()=>{
    preset(state.seconds);el('rounds').min=state.round;el('rounds').value=state.rounds;open('time');
  };
  handle('time',()=>{
    const seconds=Number(el('minutes').value)*60+Number(el('seconds').value);
    const invalid=['minutes','seconds','rounds'].find(k=>!el(k).validity.valid);
    if(invalid||seconds<1)return fail('time-error',number(t.invalidTime,state.round),el(invalid||'seconds'));
    if(seconds!==state.seconds)timer.reset(seconds*1000);
    state.seconds=seconds;state.rounds=Number(el('rounds').value);
    popups.time.close();clock();
  });

  // Rename in place. Changing the number of teams starts a new game only with consent.
  function nameRows(){
    const n=Number(el('count').value);
    Array.from(el('names').children).forEach((item,i)=>{item.hidden=i>=n});
  }
  function showTeams(id){
    el('count').value=state.names.length;el('event').value=state.title;
    const group=el('names');group.replaceChildren();
    for(let i=0;i<12;i++){
      const label=make('label'),input=make('input');
      input.type='text';input.autocomplete='off';input.dir='auto';input.spellcheck=false;
      input.maxLength=64;input.setAttribute('aria-label',t.team+' '+(i+1));
      input.value=state.names[i]||t.team+' '+(i+1);
      label.append(make('span','',i+1),input);group.append(label);
    }
    nameRows();open('teams',id===undefined?el('event'):group.children[id].lastElementChild);
  }
  el('setup').onclick=el('title').onclick=()=>showTeams();
  el('count').onchange=nameRows;
  handle('teams',()=>{
    const inputs=Array.from(el('names').querySelectorAll('input')).slice(0,Number(el('count').value));
    const names=S.labels(inputs.map(field=>field.value));
    const next=S.create(names,state.rounds,state.seconds,el('event').value.trim());
    if(!next)return fail('teams-error',t.invalidTeams,inputs.find(field=>!field.value.trim())||inputs[0]);
    if(names.length===state.names.length){
      popups.teams.close();state.names=names;state.title=next.title;buildCards();paint();
    }else E.confirmChange(!isFresh(),()=>{popups.teams.close();startBoard(next)});
  });
  el('clear').onclick=()=>E.confirmChange(!isFresh(),()=>startBoard(S.create(state.names,state.rounds,state.seconds,state.title)));

  // Pasting a spreadsheet is a deliberate team-label import. Never echo other columns.
  let matrix=[],pasteTxn=0;
  function selected(){
    if(!matrix.length||el('column').value==='')return null;
    const idx=Number(el('column').value);
    const values=matrix.slice(el('skip').checked?1:0).map(row=>row[idx]||'').filter(Boolean);
    return S.labels(values);
  }
  function preview(){
    const names=selected(),view=el('preview');
    view.replaceChildren();
    if(names)names.forEach(value=>view.append(make('bdi','',value)));
    fail('import-error',!names&&el('column').value!==''?t.invalidTeams:'');
    el('import-apply').disabled=!names;
  }
  function parse(raw){
    pasteTxn++;matrix=[];el('clip').value='';el('columns').hidden=true;
    el('preview').replaceChildren();el('column').replaceChildren();
    el('import-apply').disabled=true;
    if(!raw?.trim()||raw.length>100000)return fail('import-error',t.invalidTeams);
    const data=RPickPaste.rows(raw).filter(row=>row.some(Boolean));
    const width=data.reduce((w,row)=>Math.max(w,row.length),0);
    if(!width||width>256)return fail('import-error',t.invalidTeams);
    matrix=data;
    const title=cell=>cell.toLocaleLowerCase().replace(/\s/g,'');
    const known=[t.team,'team','teamname','팀','팀명','팀이름','チーム名','队名','隊名'].map(title);
    const header=matrix[0].findIndex(value=>known.includes(title(value)));
    const column=el('column');
    column.add(new Option(t.source,''));
    for(let i=0;i<width;i++){
      let name='';
      for(let v=i+1;v;v=Math.floor((v-1)/26))name=String.fromCharCode(65+(v-1)%26)+name;
      column.add(new Option(name,String(i)));
    }
    column.value=header>=0?String(header):width===1?'0':'';
    el('skip').checked=header>=0;
    el('field-column').hidden=width===1;
    el('columns').hidden=false;
    preview();
  }
  function beginImport(raw){
    const id=++pasteTxn;
    el('columns').hidden=true;el('import-apply').disabled=true;
    open('import',el('clip'));
    if(raw!==undefined)parse(raw);
    else if(navigator.clipboard?.readText)navigator.clipboard.readText().then(value=>{
      if(id===pasteTxn&&popups.import.open&&value.trim())parse(value);
    }).catch(()=>{ /* Native paste remains available. */ });
  }
  popups.import.onclose=()=>{
    matrix=[];pasteTxn++;el('clip').value='';el('preview').replaceChildren();el('column').replaceChildren();
  };
  el('paste').onclick=()=>beginImport();
  document.addEventListener('paste',event=>{
    if(event.defaultPrevented||document.querySelector('dialog[open]:not(#sb-import)'))return;
    if(event.target!==el('clip')&&event.target.closest('input,textarea,[contenteditable]'))return;
    const raw=event.clipboardData?.getData('text/plain');
    if(!raw?.trim())return;
    event.preventDefault();
    if(popups.import.open)parse(raw);
    else beginImport(raw);
  });
  el('clip').oninput=()=>{pasteTxn++;el('import-apply').disabled=!el('clip').value.trim()};
  el('skip').onchange=el('column').onchange=preview;
  handle('import',()=>{
    if(el('clip').value.trim()){parse(el('clip').value);return}
    const names=selected();
    if(!names)return fail('import-error',t.invalidTeams);
    E.confirmChange(!isFresh(),()=>{
      popups.import.close();startBoard(S.create(names,state.rounds,state.seconds,state.title));
    });
  });

  function table(){
    const grid=make('table','sb-standings');
    const header=grid.createTHead().insertRow(),body=grid.createTBody();
    for(const label of [t.rank,t.team,t.score]){
      const th=make('th','',label);th.scope='col';header.append(th);
    }
    for(const row of S.standings(state)){
      const tr=body.insertRow();
      tr.insertCell().textContent=rank(row);
      tr.insertCell().append(make('bdi','',row.name));
      tr.insertCell().append(make('bdi','',row.score));
    }
    return grid;
  }
  function result(){
    if(state.history.length){start();document.dispatchEvent(new Event('rp:tool-result'))}
  }
  // The clipboard contains only the visible standings, never the scoring log.
  const copy=el('copy'),manual=el('manual'),copyStatus=el('copied');
  let copyId=0;
  function resetCopy(){
    ++copyId;
    manual.value='';manual.parentElement.hidden=true;
    copyStatus.textContent='';
  }
  popups.final.addEventListener('close',resetCopy);
  copy.onclick=async()=>{
    resetCopy();
    const id=copyId;
    const text=S.standingsText(state,t);
    try{
      await navigator.clipboard.writeText(text);
      if(id===copyId&&popups.final.open)copyStatus.textContent=t.copied;
    }catch{
      if(id!==copyId||!popups.final.open)return;
      manual.value=text;manual.parentElement.hidden=false;
      manual.focus();manual.select();
    }
  };
  el('results').onclick=()=>{
    resetCopy();
    popups.final.querySelector('h3').textContent=title();
    el('ranks').replaceChildren(table());open('final');result();
  };
  function history(){
    const size=25,list=el('entries'),pages=Math.ceil(state.history.length/size);
    list.replaceChildren();
    el('back').disabled=!logPage;el('more').disabled=logPage+1>=pages;
    el('page').dir='ltr';el('page').textContent=(logPage+1)+' / '+pages;
    const edge=state.history.length-size*logPage;
    for(const item of state.history.slice(Math.max(0,edge-size),edge).reverse()){
      const row=make('p'),info=make('span','','#'+item.seq+' · '+t.round+' '+item.round);
      const content=make('strong');content.append(record(item));row.append(info,content);list.append(row);
    }
    list.scrollTop=0;
  }
  el('ledger').onclick=()=>{logPage=0;history();open('log')};
  el('back').onclick=()=>{logPage--;history()};
  el('more').onclick=()=>{logPage++;history()};
  el('excel').onclick=el('final-excel').onclick=el('log-excel').onclick=()=>{
    PickWorkbook.download({sheets:S.sheets(state,t,rtl)},'Randomly-Pick-'+t.nav);
    result();
  };
  window.addEventListener('beforeprint',()=>{
    el('paper').replaceChildren(make('h2','',title()),make('p','',stage()),table());
  });
  window.addEventListener('afterprint',()=>el('paper').replaceChildren());
  el('print').onclick=el('final-print').onclick=()=>{result();window.print()};
  el('save').onclick=()=>{
    const file={format:'randomly-pick/team-scoreboard',version:1,data:snapshot()};
    E.download('team-scoreboard.json','application/json',JSON.stringify(file));
  };
  el('load').onclick=()=>el('file').click();
  el('file').onchange=async event=>{
    const file=event.target.files[0];event.target.value='';
    if(!file)return;
    try{
      if(file.size>2*1024*1024)throw Error('size');
      const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
      const loaded=data.format==='randomly-pick/team-scoreboard'&&data.version===1&&S.restore(data.data);
      if(!loaded)throw Error('format');
      E.confirmChange(!isFresh(),()=>startBoard(loaded.board,loaded.remaining));
    }catch{fail('warning',t.badFile)}
  };

  // Only the working area enters projection mode. Also usable on a phone without
  // the Fullscreen API, with a visible exit and keyboard escape.
  const full=E.$('rp-full');
  function project(on){
    document.body.classList.toggle('sb-project',on);
    el('wide').innerHTML=icon(on?'minimize':'maximize',18);
    el('wide').append(make('span','',on?t.close:t.large));
    el('wide').setAttribute('aria-pressed',String(on));
    el('wide').hidden=!!full&&(!on||!!document.fullscreenElement);
    if(full)full.hidden=on&&!document.fullscreenElement;
    if(on)app.scrollTop=0;
  }
  async function toggle(){
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(document.body.classList.contains('sb-project')){project(false);return}
    if(document.fullscreenEnabled){
      try{await app.requestFullscreen();return}catch{}
    }
    project(true);
  }
  if(full){
    el('wide').before(full);full.className='ev-button';full.onclick=toggle;
  }
  el('wide').onclick=toggle;project(false);
  document.addEventListener('fullscreenchange',()=>project(document.fullscreenElement===app));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!document.fullscreenElement&&!document.querySelector('dialog[open]'))project(false);
  });

  const entry=E.handoff('teams'),resume=E.handoff('resume');
  const incoming=entry&&Object.keys(entry).every(key=>key==='created'||key==='names')&&S.create(entry.names);
  const previous=resume&&S.restore(resume.data);
  if(incoming){
    startBoard(incoming);document.dispatchEvent(new Event('rp:tool-handoff'));
  }else if(previous)startBoard(previous.board,previous.remaining);
  else startBoard(S.create(t.examples));
  E.keepOnLocaleChange(()=>isFresh()&&!state.title&&state.rounds===6&&state.seconds===300&&
    state.names.length===4&&state.names.every((name,index)=>name===t.examples[index])?null:snapshot());
})();
