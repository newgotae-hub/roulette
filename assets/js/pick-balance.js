/* Review the proposed change before applying it. Scores never go to the bracket. */
(()=>{
  'use strict';
  const R=window.TeamBalance,$=id=>document.getElementById('bal-'+id);
  const lang=document.documentElement.lang,t=JSON.parse($('copy').textContent);
  const nf=new Intl.NumberFormat(lang,{maximumFractionDigits:2});
  const exact=new Intl.NumberFormat(lang,{maximumFractionDigits:9});
  const fmt=value=>Math.abs(value)>0&&Math.abs(value)<0.01?exact.format(value):nf.format(value);
  const el=(tag,text,cls)=>{
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  };
  let players=[],prior=null,choice=null,stats=[],labels=new Map();
  const markedLabel=p=>labels.get(p.id);
  function problem(message){
    $('sheet').removeAttribute('aria-invalid');
    $('error').hidden=!message;$('error').textContent=message||'';
  }
  function checkpoint(sheet=null){
    prior={players:players.slice(),sheet};$('undo').disabled=false;
  }
  function summarize(){
    const metric=$('metric').value;
    const result=R.check(players,metric);
    choice=result.choice;
    $('swap').hidden=!choice;
    $('pair').hidden=!choice;
    $('proposal').dataset.mode=result.missing?'missing':choice?'swap':'done';
    $('pair').replaceChildren();
    $('save').disabled=players.some(p=>Number.isNaN(p.score));
    if(result.missing){
      $('status').textContent=$('save').disabled?t.scoreRange:t.missing;
      $('change').textContent=fmt(result.missing);
    }else if(choice){
      $('status').textContent=t.offer;
      const format=fmt(result.gap)===fmt(choice.gap)?exact.format:fmt;
      $('change').textContent=format(result.gap)+' → '+format(choice.gap);
      const person=i=>{
        const p=players[i];
        return el('bdi',p.team+' · '+markedLabel(p)+' ('+fmt(p.score)+')');
      };
      $('pair').append(person(choice.x),el('span','↔'),person(choice.y));
    }else{
      $('status').textContent=result.gap===0?t.zero:t.none;
      $('change').textContent=fmt(result.gap);
    }
    result.teams.forEach((g,i)=>{
      const value=stats[i];
      value.textContent=g.missing?'—':fmt(g[metric]);
      value.title=(metric==='avg'?t.mean:t.sum)+(g.missing?'':' · '+exact.format(g[metric]));
    });
  }
  function render(){
    $('panel').hidden=!players.length;
    $('sample').hidden=!!players.length;
    $('undo').disabled=!prior;
    if(!players.length){$('groups').replaceChildren();return}
    labels=R.labels(players);
    stats=[];
    const cards=R.groups(players).map(g=>{
      const card=el('section'),head=el('h3'),value=el('bdi');
      stats.push(value);
      head.append(el('bdi',g.name+' ('+fmt(g.ids.length)+')'),value);
      const headings=el('div',undefined,'bal-labels');
      for(const k of ['name','score','lock'])headings.append(el('span',t[k]));
      card.append(head,headings);
      const list=el('ol');
      for(const i of g.ids){
        const p=players[i],row=el('li'),name=el('bdi',markedLabel(p)),score=el('input'),lock=el('input');
        const label=g.name+' · '+markedLabel(p);
        score.type='text';score.inputMode='decimal';score.autocomplete='off';score.maxLength=40;
        score.placeholder='—';score.value=p.raw??String(p.score??'');score.dir='ltr';
        score.setAttribute('aria-label',t.score+' · '+label);
        score.setAttribute('aria-invalid',String(Number.isNaN(p.score)));
        let changing=false;
        score.onblur=()=>{changing=false};
        score.oninput=()=>{
          if(!changing){checkpoint();changing=true}
          const n=R.score(score.value);
          players[i]={...players[i],score:n,raw:score.value};
          score.setAttribute('aria-invalid',String(Number.isNaN(n)));
          summarize();
        };
        lock.type='checkbox';lock.checked=p.locked;
        lock.setAttribute('aria-label',t.lock+' · '+label);
        lock.onchange=()=>{
          checkpoint();
          players[i]={...players[i],locked:lock.checked};
          summarize();
        };
        const target=el('label');
        target.append(lock);
        row.append(name,score,target);list.append(row);
      }
      card.append(list);
      return card;
    });
    $('groups').replaceChildren(...cards);summarize();
  }
  function use(rows,{detail,preview=false}={}){
    if(!rows){
      problem(detail||t.invalid);
      $('sheet').setAttribute('aria-invalid','true');
      $('sheet').focus();
      return;
    }
    // Undo a paste as one operation, including the very first import.
    if(!preview)checkpoint({text:$('sheet').value,skip:$('skip').checked});
    players=rows;
    // Trying the example must not consume an unapplied spreadsheet.
    if(!preview){$('sheet').value='';$('skip').checked=false}
    $('import').open=preview&&!!$('sheet').value.trim();
    problem('');render();
    $('metric').focus({preventScroll:true});
  }
  $('sample').onclick=()=>use(R.parse(R.sample),{preview:true});
  $('use').onclick=()=>{
    let detail;
    const rows=R.parse(window.RPickPaste.rows($('sheet').value),$('skip').checked,(n,field)=>{
      const row=t.sheetRow.replace('{n}',nf.format(n));
      const hint={lock:'0 / 1 / X',score:t.scoreRange,team:t.textRange,name:t.textRange,number:t.numberRule,format:t.format+' '+t.sheetTip}[field];
      detail=[row,field==='format'?'':t[field],hint].filter(Boolean).join(' · ');
    },t.exportHeaders,t.balanceHeaders);
    use(rows,{detail});
  };
  $('sheet').oninput=$('skip').onchange=()=>problem('');
  $('paste').onclick=async()=>{
    const el=$('sheet'),before=el.value;
    try{
      const text=await navigator.clipboard.readText();
      if(el.value!==before||!$('import').open)return;
      if(text?.trim())el.setRangeText(text,el.selectionStart,el.selectionEnd,'end');
    }catch{el.placeholder='Ctrl+V / ⌘V'}
    problem('');el.focus();
  };
  $('metric').onchange=summarize;
  $('swap').onclick=()=>{
    if(!choice)return;
    checkpoint();players=R.swap(players,choice.x,choice.y);
    render();$('undo').focus({preventScroll:true});
  };
  $('undo').onclick=()=>{
    if(!prior)return;
    const previous=prior;prior=null;players=previous.players;
    problem('');render();
    if(previous.sheet){
      // A newer, unapplied draft takes precedence over the old source.
      if(!$('sheet').value&&!$('skip').checked){
        $('sheet').value=previous.sheet.text;
        $('skip').checked=previous.sheet.skip;
      }
      $('import').open=true;$('sheet').focus();
    }else $('metric').focus({preventScroll:true});
  };
  $('save').onclick=()=>{
    if(!R.valid(players)){problem(t.invalid);return}
    const data={columns:[t.team,t.name,t.score,t.lock],rows:R.exportRows(players),widths:[27,35,20,20],rtl:lang==='ar'};
    window.PickWorkbook.download(data,'Teams-'+Date.now());
  };
  $('footer').addEventListener('click',e=>{
    const link=e.target.closest('a');
    if(!link||link.origin!==location.origin||!players.length||
      e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.defaultPrevented)return;
    const route=link.pathname.split('/').filter(Boolean).pop();
    if(!['bracket-maker','round-robin'].includes(route))return;
    e.preventDefault();
    try{
      sessionStorage.setItem('rp:'+route+':teams',JSON.stringify(R.send(players,Date.now())));
      location.assign(link.href);
    }catch{problem(t.blocked);$('error').scrollIntoView({block:'nearest'})}
  });
  try{
    const raw=sessionStorage.getItem(R.key);
    sessionStorage.removeItem(R.key);
    if(raw){
      const rows=R.receive(raw,Date.now());
      if(!rows)problem(t.invalid);
      else players=rows;
    }
  }catch{}
  $('import').open=!players.length;
  render();
})();
