/* Rename and exchange members without changing team sizes or attaching a
   player's match score to a different person. Apply is the only commit point. */
(()=>{
  'use strict';
  const $=s=>document.getElementById('tm-'+s),P=window.TeamPlan;
  const t=JSON.parse($('copy').textContent);
  const lang=document.documentElement.lang,fmt=new Intl.NumberFormat(lang).format;
  const node=(tag,txt='')=>{const e=document.createElement(tag);e.textContent=txt;return e};
  function mount({state,teamLabel,countLabel,scoreLabel,defaultLabel,teamCount,scoreboard,apply,toast,checkExportScores}){
    let groups,names,players,undo,chosen,buttons,order,hasRatings;
    const fx=window.PickFeedback;
    let recent=[];
    const groupOf=id=>groups.findIndex(group=>group.includes(id));
    const title=i=>names[i].trim()||defaultLabel(i);
    const dialog=$('dialog'),board=$('board'),tools=$('picked').parentNode;
    const bottom=$('apply').closest('.tm-bottom');
    const jump=node('div'),shortcuts=node('div'),menu=node('select'),go=node('button',t.jump);
    jump.id='tm-jumps';jump.setAttribute('role','group');jump.setAttribute('aria-label',t.jump);
    shortcuts.className='tm-shortcuts';
    menu.setAttribute('aria-label',t.teamName);menu.setAttribute('aria-controls','tm-board');
    go.type='button';go.setAttribute('aria-controls','tm-board');
    jump.append(shortcuts,menu,go);tools.append(jump);jump.hidden=true;
    function jumpTo(i){
      const group=board.children[i];
      if(!group||!dialog.open)return;
      fx?.cancel();
      // Move only this dialog. Focusing the section keeps the on-screen
      // keyboard closed and lets Tab enter the name field if desired.
      group.focus({preventScroll:true});
      const delta=group.getBoundingClientRect().top-dialog.getBoundingClientRect().top;
      const firstRow=group.offsetTop===board.firstElementChild.offsetTop;
      const top=dialog.scrollTop+delta-dialog.clientTop-tools.getBoundingClientRect().height;
      dialog.scrollTop=Math.ceil(top)-(firstRow?0:5);
      fx?.reveal(group.querySelector('div'));
    }
    go.onclick=()=>jumpTo(menu.selectedIndex);
    board.addEventListener('focusin',event=>{
      const area=event.target.closest('.tm-team');
      for(const btn of shortcuts.children)
        btn.toggleAttribute('data-focus',btn.getAttribute('aria-controls')===area?.id);
    });
    function buildJumps(){
      shortcuts.replaceChildren();menu.replaceChildren();
      groups.forEach((_,i)=>{
        const btn=node('button');btn.type='button';
        btn.setAttribute('aria-controls',board.children[i].id);
        btn.append(node('bdi'));btn.onclick=()=>jumpTo(i);
        shortcuts.append(btn);menu.append(node('option'));
      });
    }
    function jumpLabels(){
      const compact=names.length<=4&&names.every(s=>[...s.trim()].length<=8);
      shortcuts.hidden=!compact;menu.hidden=go.hidden=compact;
      names.forEach((_,i)=>{
        const name=title(i),btn=shortcuts.children[i];
        if(btn.firstChild.textContent===name)return;
        btn.firstChild.textContent=name;
        btn.title=t.jump+' · '+name;
        btn.setAttribute('aria-label',btn.title);
        menu.options[i].textContent=fmt(i+1)+' · '+name;
      });
    }
    function sizeDialog(){
      if(!dialog.open||!board.childElementCount)return;
      const first=board.firstElementChild,last=board.lastElementChild;
      const nextRow=first.offsetTop!==last.offsetTop;
      jump.hidden=!nextRow;
      dialog.style.setProperty('--tm-head',tools.offsetHeight+'px');
      dialog.style.setProperty('--tm-foot',bottom.offsetHeight+'px');
    }
    // One row of teams already fits on larger screens. Only show navigation
    // where a second row would otherwise require a long scroll.
    if('ResizeObserver' in window){
      const observer=new ResizeObserver(sizeDialog);
      [board,tools,bottom].forEach(area=>observer.observe(area));
    }else window.addEventListener('resize',sizeDialog);
    function unmark(){
      for(const button of recent)button.classList.remove('tm-arrival');
      recent=[];
    }
    function choose(key){
      if(chosen)buttons.get(chosen)?.setAttribute('aria-pressed','false');
      unmark();
      chosen=key;
      if(!chosen){$('picked').textContent='';return}
      buttons.get(chosen)?.setAttribute('aria-pressed','true');
      const p=players.get(chosen);
      $('picked').replaceChildren(t.selected+' · '+fmt(p.id)+' ',node('bdi',p.name),' · ',node('bdi',title(groupOf(key))));
    }
    function check(){
      const valid=P.titles(names);
      jumpLabels();
      $('invalid').hidden=!!valid;
      $('apply').disabled=!valid;
      $('undo').disabled=!undo.length;
      const keys=names.map(s=>s.trim().normalize('NFC').toLowerCase());
      Array.from($('board').children).forEach((area,i)=>{
        const input=area.querySelector('input');
        const wrong=!valid&&(!P.titles([names[i]])||keys.indexOf(keys[i])!==keys.lastIndexOf(keys[i]));
        if(wrong){
          input.setAttribute('aria-invalid','true');
          input.setAttribute('aria-describedby','tm-invalid');
        }else{
          input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
        }
        area.setAttribute('aria-label',title(i));
      });
      return valid;
    }
    function average(i){
      if(!hasRatings)return;
      const members=groups[i],area=$('board').children[i];
      const value=members.reduce((sum,id)=>sum+players.get(id).score,0)/members.length;
      area.querySelector('output span').textContent=t.mean+' '+scoreLabel(value);
    }
    function destination(id,i){
      const line=node('span');line.className='tm-destination';
      const arrow=$('dialog').dir==='rtl'?' ← ':' → ';
      line.append(node('small',fmt(id)),node('bdi',players.get(id).name),arrow,node('bdi',title(i)));
      return line;
    }
    function exchange(a,b,back=false){
      const i=groupOf(a),j=groupOf(b);
      if(i<0||j<0||i===j)return;
      const left=buttons.get(a),right=buttons.get(b);
      const one=left.parentNode,two=right.parentNode;
      const animate=fx?.capture([left.firstElementChild,right.firstElementChild],
        tools,bottom);
      choose(null);
      if(!P.swap(groups,a,b))return;
      if(back)undo.pop();
      else{undo.push([a,b]);if(undo.length>100)undo.shift()}
      // Only the two selected members move. Keep their identity, rating and
      // event handlers even if they share a name. Other rows stay intact.
      one.replaceChildren(right);two.replaceChildren(left);
      recent=[left,right];recent.forEach(btn=>btn.classList.add('tm-arrival'));
      average(i);average(j);check();
      $('picked').replaceChildren(destination(a,j),destination(b,i));
      if(back){
        const prefix=node('span',$('undo').textContent+' · ');
        prefix.className='tm-spoken';$('picked').prepend(prefix);
      }
      if(!back)left.focus({preventScroll:true});
      else if($('undo').disabled)$('picked').focus({preventScroll:true});
      animate?.();
    }
    function refill(i){
      const area=$('board').children[i];
      average(i);
      area.querySelector('ul').replaceChildren(...groups[i].map(id=>{
        const p=players.get(id),btn=node('button'),li=node('li'),token=node('span');
        token.className='tm-token';
        btn.type='button';btn.setAttribute('aria-pressed','false');
        token.append(node('small',fmt(id)),node('bdi',p.name));
        if(hasRatings)token.append(node('span',p.hasScore?scoreLabel(p.score):'–'));
        btn.append(token);
        btn.onclick=()=>{
          if(chosen===id){choose(null);return}
          if(!chosen||groupOf(chosen)===groupOf(id)){choose(id);return}
          exchange(chosen,id);
        };
        li.append(btn);buttons.set(id,btn);return li;
      }));
    }
    $('picked').tabIndex=-1;
    $('undo').onclick=()=>{
      if(undo.length)exchange(...undo.at(-1),true);
    };
    $('edit').onclick=()=>{
      const r=state.result;if(!r)return;
      players=new Map(r.parsed.players.map(p=>[p.id,p]));
      groups=P.edit(r.teams);order=JSON.stringify(groups);
      names=r.teams.map((_,i)=>teamLabel(i));
      buttons=new Map();undo=[];hasRatings=r.parsed.scoredCount>0;
      // An integer average may become fractional after the swap. Reserve
      // the width of a score with two decimals to keep the same line breaks.
      let digits=1,negative=false;
      if(hasRatings)for(const {score} of players.values()){
        digits=Math.max(digits,String(Math.ceil(Math.abs(score))).length);
        if(score<0)negative=true;
      }
      const measure=t.mean+' '+scoreLabel(8.88).replace('8.88',(negative?'-':'')+'8'.repeat(digits)+'.88');
      choose(null);
      $('board').replaceChildren(...groups.map((members,i)=>{
        const area=node('section'),title=node('input'),stats=node('div');
        area.className='tm-team';area.id='tm-group-'+i;area.tabIndex=-1;
        title.type='text';title.maxLength=64;title.value=names[i];title.dir='auto';
        title.autocomplete='off';title.spellcheck=false;
        title.setAttribute('aria-label',t.teamName+' '+fmt(i+1));
        title.oninput=()=>{names[i]=title.value;choose(chosen);check()};
        const mean=node('output');mean.setAttribute('aria-live','off');
        if(hasRatings){mean.dataset.width=measure;mean.append(node('span'))}
        else mean.hidden=true;
        stats.append(node('span',countLabel(members.length)),mean);
        area.append(title,stats,node('ul'));
        return area;
      }));
      groups.forEach((_,i)=>refill(i));
      $('picked').dataset.idle=teamCount(groups.length)+' · '+countLabel(players.size);
      buildJumps();check();dialog.showModal();sizeDialog();dialog.scrollTop=0;
    };
    $('cancel').onclick=()=>$('dialog').close();
    $('apply').onclick=()=>{
      const finalNames=check();if(!finalNames||!state.result)return;
      const titles=finalNames.map((v,i)=>v===defaultLabel(i)?'':v);
      if(apply(groups,titles,JSON.stringify(groups)!==order))$('dialog').close();
    };
    $('dialog').onclose=()=>{
      fx?.cancel();unmark();
      board.replaceChildren();$('picked').textContent='';delete $('picked').dataset.idle;
      shortcuts.replaceChildren();menu.replaceChildren();jump.hidden=true;
      buttons=groups=players=names=undo=order=chosen=null;
    };

    function table(columnNames,rows){
      const grid=node('table'),head=grid.createTHead().insertRow(),body=grid.createTBody();
      columnNames.forEach(c=>{const th=node('th',c);th.scope='col';head.append(th)});
      let lastTeam;
      for(const row of rows){
        const tr=body.insertRow();
        if(row[0]!==lastTeam)tr.className='tm-first-member';
        lastTeam=row[0];
        for(const v of row){
          const cell=tr.insertCell();cell.dir=typeof v==='number'?'ltr':'auto';cell.textContent=v;
        }
      }
      return grid;
    }
    const summary=r=>teamCount(r.teams.length)+' · '+countLabel(r.parsed.players.length);
    function sheet(include=$('scores').checked){
      const r=state.result;
      const titles=r.teams.map((_,i)=>teamLabel(i));
      const columns=[t.team,t.number,t.name];
      if(include)columns.push(t.score,t.match);
      const match=include?scoreboard(r).teamStats.map(e=>e.memberValues):[];
      const rows=P.rows(r.teams,titles,match,include);
      return {columns,rows,widths:[27,16,31,18,19],rtl:lang==='ar',numericColumns:[1,3,4]};
    }
    function preview(){
      const {columns,rows}=sheet();
      const preview=$('preview');
      preview.replaceChildren(table(columns,rows.slice(0,100)));
      preview.scrollTop=0;preview.scrollLeft=0;
      $('range').textContent=rows.length>100?fmt(1)+'–'+fmt(100)+' / '+fmt(rows.length):'';
    }
    $('save').onclick=()=>{
      const r=state.result;if(!r)return;
      $('scores').checked=false;
      $('summary').textContent=summary(r);
      preview();$('out').showModal();$('out').scrollTop=0;
    };
    function exportReady(){
      if(!$('scores').checked||checkExportScores($('out')))return true;
      $('scores').checked=false;
      return false;
    }
    $('scores').onchange=()=>{if(exportReady())preview()};
    $('out').onclose=()=>$('preview').replaceChildren();
    $('close').onclick=()=>$('out').close();
    $('excel').onclick=()=>{
      if(!state.result||!exportReady())return;
      try{
        window.PickWorkbook.download(sheet(),'randomly-pick-teams-'+Date.now());
        $('out').close();
      }catch{$('out').close();toast(t.fail)}
    };
    const page=$('paper');
    let printingFromButton=false;
    function preparePaper(include){
      const {columns,rows}=sheet(include);
      page.replaceChildren(node('h1',document.getElementById('results-title').textContent),
        node('p',summary(state.result)),table(columns,rows));
      page.hidden=false;document.body.classList.add('tm-printing');
    }
    function clearPaper(){
      document.body.classList.remove('tm-printing');page.hidden=true;page.replaceChildren();
    }
    // Browser Print can bypass the export button. Keep the roster input and
    // score cards off the page, even after a previous export included scores.
    window.addEventListener('beforeprint',()=>{
      if(printingFromButton||!state.result)return;
      preparePaper($('out').open&&$('scores').checked&&exportReady());
    });
    window.addEventListener('afterprint',clearPaper);
    $('print').onclick=()=>{
      if(!state.result||!exportReady())return;
      preparePaper($('scores').checked);
      $('out').close();
      printingFromButton=true;
      try{window.print()}finally{
        printingFromButton=false;clearPaper();
      }
    };
    return {
      refresh(){
        $('edit').disabled=$('save').disabled=!state.result;
        $('edited').hidden=!state.result||!state.exchanged;
      }
    };
  }
  // Build the preview on demand. Its contents never enter the public export.
  function reviewScores(changes,error,apply){
    const dialog=node('dialog'),head=node('h2',t.match),footer=node('div'),actions=node('div');
    dialog.id='tm-score-review';dialog.className='tm-dialog';
    dialog.dataset.clarityMask='true';dialog.dir=lang==='ar'?'rtl':'ltr';
    head.id='tm-score-heading';head.tabIndex=-1;head.autofocus=true;
    dialog.setAttribute('aria-labelledby',head.id);
    dialog.append(head);
    const cancel=node('button',$('cancel').textContent);
    cancel.type='button';cancel.onclick=()=>dialog.close();
    actions.className='tm-row';actions.append(cancel);
    if(error){
      const note=node('p',error);note.id='tm-score-error';
      dialog.setAttribute('aria-describedby',note.id);
      dialog.append(note);
      if(error!==t.pasteScores)dialog.append(node('p',t.pasteScores));
    }else{
      const list=node('ul');
      for(const {team,name,value,old} of changes){
        const row=node('li'),caption=node('div'),score=node('bdi',value);
        caption.append(node('small',team),node('bdi',name));
        if(old){
          const arrow=node('span',lang==='ar'?'←':'→');
          arrow.setAttribute('aria-hidden','true');
          row.append(node('del',old),arrow);
        }
        row.prepend(caption);row.append(score);list.append(row);
      }
      dialog.append(list);
      const ok=node('button',$('apply').textContent);
      ok.type='button';ok.className='tm-primary';ok.id='tm-score-apply';
      ok.onclick=()=>{dialog.close();apply()};
      actions.append(ok);
    }
    footer.className='tm-bottom';footer.append(actions);dialog.append(footer);
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);dialog.showModal();
  }
  window.TeamEditor={mount,t,reviewScores};
})();
