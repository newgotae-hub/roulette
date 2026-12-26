/* Rename and exchange members without changing team sizes or attaching a
   player's match score to a different person. Apply is the only commit point. */
(()=>{
  'use strict';
  const $=s=>document.getElementById('tm-'+s),P=window.TeamPlan;
  const t=JSON.parse($('copy').textContent);
  const lang=document.documentElement.lang,fmt=new Intl.NumberFormat(lang).format;
  const node=(tag,txt='')=>{const e=document.createElement(tag);e.textContent=txt;return e};
  function mount({state,teamLabel,countLabel,scoreLabel,defaultLabel,teamCount,scoreboard,apply,toast}){
    let groups,names,players,undo,chosen,buttons,order,hasRatings;
    function choose(key){
      if(chosen)buttons.get(chosen)?.setAttribute('aria-pressed','false');
      chosen=key;
      if(!chosen){$('picked').textContent='';return}
      buttons.get(chosen)?.setAttribute('aria-pressed','true');
      const p=players.get(chosen);
      $('picked').replaceChildren(t.selected+' · '+fmt(p.id)+' ',node('bdi',p.name));
    }
    function check(){
      const valid=P.titles(names);
      $('invalid').hidden=!!valid;
      $('apply').disabled=!valid;
      $('undo').disabled=!undo.length;
      return valid;
    }
    function refill(i){
      const area=$('board').children[i],members=groups[i];
      if(hasRatings){
        const value=members.reduce((sum,id)=>sum+players.get(id).score,0)/members.length;
        area.querySelector('output').textContent=t.mean+' '+scoreLabel(value);
      }
      area.querySelector('ul').replaceChildren(...members.map(id=>{
        const p=players.get(id),btn=node('button'),li=node('li');
        btn.type='button';btn.setAttribute('aria-pressed','false');
        btn.append(node('small',fmt(id)),node('bdi',p.name));
        if(hasRatings)btn.append(node('span',p.hasScore?scoreLabel(p.score):'–'));
        btn.onclick=()=>{
          if(chosen===id){choose(null);return}
          if(!chosen||groups[i].includes(chosen)){choose(id);return}
          const first=chosen,target=groups.findIndex(g=>g.includes(first));
          choose(null);
          if(!P.swap(groups,first,id))return;
          undo.push([first,id]);if(undo.length>100)undo.shift();
          refill(target);refill(i);check();
          buttons.get(first).focus({preventScroll:true});
          $('picked').replaceChildren(node('bdi',players.get(first).name),' ⇄ ',node('bdi',p.name));
        };
        li.append(btn);buttons.set(id,btn);return li;
      }));
    }
    $('undo').onclick=()=>{
      if(!undo.length)return;
      choose(null);
      const [a,b]=undo.pop();
      if(P.swap(groups,a,b)){
        refill(groups.findIndex(g=>g.includes(a)));
        refill(groups.findIndex(g=>g.includes(b)));
      }
      check();
    };
    $('edit').onclick=()=>{
      const r=state.result;if(!r)return;
      players=new Map(r.parsed.players.map(p=>[p.id,p]));
      groups=P.edit(r.teams);order=JSON.stringify(groups);
      names=r.teams.map((_,i)=>teamLabel(i));
      buttons=new Map();undo=[];hasRatings=r.parsed.scoredCount>0;
      choose(null);
      $('board').replaceChildren(...groups.map((members,i)=>{
        const area=node('section'),title=node('input'),stats=node('div');
        area.className='tm-team';
        title.type='text';title.maxLength=64;title.value=names[i];title.dir='auto';
        title.autocomplete='off';title.spellcheck=false;
        title.setAttribute('aria-label',t.teamName+' '+fmt(i+1));
        title.oninput=()=>{names[i]=title.value;check()};
        stats.append(node('span',countLabel(members.length)),node('output'));
        area.append(title,stats,node('ul'));
        return area;
      }));
      groups.forEach((_,i)=>refill(i));
      check();$('dialog').showModal();$('dialog').scrollTop=0;
    };
    $('cancel').onclick=()=>$('dialog').close();
    $('apply').onclick=()=>{
      const finalNames=check();if(!finalNames||!state.result)return;
      const titles=finalNames.map((v,i)=>v===defaultLabel(i)?'':v);
      if(apply(groups,titles,JSON.stringify(groups)!==order))$('dialog').close();
    };
    $('dialog').onclose=()=>{
      $('board').replaceChildren();$('picked').textContent='';
      buttons=groups=players=names=undo=order=chosen=null;
    };

    function table(columnNames,rows){
      const grid=node('table'),head=grid.createTHead().insertRow(),body=grid.createTBody();
      columnNames.forEach(c=>head.append(node('th',c)));
      for(const row of rows){
        const tr=body.insertRow();
        for(const v of row){
          const cell=tr.insertCell();cell.dir='auto';cell.textContent=v;
        }
      }
      return grid;
    }
    function sheet(){
      const r=state.result,include=$('scores').checked;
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
      $('summary').textContent=teamCount(r.teams.length)+' · '+countLabel(r.parsed.players.length);
      preview();$('out').showModal();$('out').scrollTop=0;
    };
    $('scores').onchange=preview;
    $('out').onclose=()=>$('preview').replaceChildren();
    $('close').onclick=()=>$('out').close();
    $('excel').onclick=()=>{
      if(!state.result)return;
      try{
        window.PickWorkbook.download(sheet(),'randomly-pick-teams-'+Date.now());
        $('out').close();
      }catch{$('out').close();toast(t.fail)}
    };
    $('print').onclick=()=>{
      if(!state.result)return;
      const {columns,rows}=sheet();
      const page=$('paper');
      page.replaceChildren(node('h1',document.getElementById('results-title').textContent),node('p',$('summary').textContent),table(columns,rows));
      $('out').close();
      page.hidden=false;document.body.classList.add('tm-printing');
      try{window.print()}finally{
        document.body.classList.remove('tm-printing');page.hidden=true;page.replaceChildren();
      }
    };
    return {
      refresh(){
        $('edit').disabled=$('save').disabled=!state.result;
        $('edited').hidden=!state.result||!state.exchanged;
      }
    };
  }
  window.TeamEditor={mount,t};
})();
