(() => {
  'use strict';
  const B=window.RPBingo,E=window.PickEvent,{$,t,make,number}=E;
  const random=window.RLTRandom,box=$('ev-roster'),count=$('bg-count'),title=$('bg-title'),panel=document.querySelector('.bg-table');
  const initial={title:'',size:5,max:75,count:12,mode:'numbers',free:true,goal:1};
  let deck,mode,selected=0,state,history=[],used=false,changes=false;
  const label=i=>number(t.card,i+1);
  const symbol=(id,short=false)=>id<0?'★':(B.standard(deck.config)&&!short?'BINGO'[Math.floor(id/15)]+' ':'')+deck.tokens[id];
  const setHidden=(id,hide)=>{$(id).hidden=hide};
  const option=(id,value)=>{$(id).value=String(value)};
  const config=()=>({
    title:title.value.trim(),mode,count:count.valueAsNumber,
    size:Number($('bg-size').value),max:Number($('bg-max').value),goal:Number($('bg-goal').value),
    free:$('bg-size').value!=='4'&&$('bg-free').checked
  });
  const words=()=>B.words(box.value);
  function setup(){
    const c=config(),custom=mode==='words',pool=words(),min=B.openCount(c);
    $('bg-numbers').setAttribute('aria-pressed',!custom);
    $('bg-words').setAttribute('aria-pressed',custom);
    setHidden('bg-pool',custom);setHidden('bg-custom',!custom);
    $('bg-free').disabled=c.size===4;
    $('bg-free').parentElement.hidden=c.size===4;
    $('ev-count').textContent=String(pool.tokens.length);
    $('bg-repeats').textContent=number(t.repeats,pool.repeats);
    setHidden('bg-repeats',!pool.repeats);
    const error=!custom?'':pool.tokens.length<min||pool.tokens.length>B.maxWords?number(t.need,min):
      pool.tokens.some(x=>Array.from(x).length>36)?t.invalid:'';
    $('ev-validation').textContent=error;setHidden('ev-validation',!error);
    $('bg-create').disabled=!!error;
    changes=!!deck&&(Object.keys(c).some(k=>c[k]!==deck.config[k])||
      custom&&(pool.tokens.length!==deck.tokens.length||pool.tokens.some((w,i)=>w!==deck.tokens[i])));
    $('bg-revert').hidden=!changes;
    panel.classList.toggle('bg-pending',changes);
    $('bg-play').inert=$('bg-list').inert=changes;
    for(const id of ['ev-print','ev-csv','ev-save'])$(id).disabled=changes;
  }
  function edit(values,example=false){
    mode='words';
    if(example)box.dataset.example='1';else delete box.dataset.example;
    box.value=values.join('\n');box.scrollTop=0;setup();
  }
  function restoreInputs(){
    const c=deck.config;
    mode=c.mode;
    for(const key of ['max','goal','count','title','size'])option('bg-'+key,c[key]);
    $('bg-free').checked=c.free;
    box.value=(mode==='words'?deck.tokens:t.animals).join('\n');
    if(mode==='numbers')box.dataset.example='1';else delete box.dataset.example;
    setup();
  }
  function paper(i,active){
    const grid=make('div','bg-sheet');
    const {size,mode}=deck.config;
    grid.dir='ltr';
    grid.style.setProperty('--n',size);
    if(B.standard(deck.config)){
      for(const s of 'BINGO')grid.append(make('span','bg-letter',s));
    }
    deck.cards[i].forEach((id,pos)=>{
      const value=symbol(id,true);
      const cell=make('span','bg-square',value);
      cell.dir='auto';
      if(mode==='words'&&id!==-1){
        grid.classList.add('bg-text-grid');
        const n=Array.from(value).length;
        const wide=/[\u3040-\u9fff\uac00-\ud7af]/u.test(value);
        cell.classList.add('bg-word');
        cell.style.setProperty('--weight',String(Math.min(1,Math.max(.48,2.6/Math.sqrt(n*(wide?1.55:1))))));
      }
      if(id===-1)cell.classList.add('bg-star');
      if(active&&state.marked.has(id))cell.classList.add('bg-hit');
      if(active&&state.results[i].cells.has(pos))cell.classList.add('bg-full');
      grid.append(cell);
    });
    return grid;
  }
  function show(i){
    selected=i;
    option('bg-card',i);
    $('bg-heading').textContent=deck.config.title||'BINGO';
    $('bg-lines').textContent=number(t.lines,state.results[i].count)+' / '+deck.config.goal;
    $('bg-grid').replaceChildren(paper(i,true));
    for(const btn of $('bg-winners').children)btn.setAttribute('aria-pressed',Number(btn.dataset.card)===i);
  }
  function renderCalls(){
    state=B.check(deck);
    const latest=deck.called.at(-1),word=latest===undefined?'—':symbol(latest);
    $('bg-call').textContent=word;
    $('bg-call').classList.toggle('bg-long',Array.from(word).length>6);
    $('bg-progress').textContent=deck.called.length+' / '+deck.tokens.length;
    $('bg-total').textContent=state.winners.length+' / '+deck.cards.length;
    $('bg-undo').disabled=!history.length;
    $('bg-next').disabled=deck.called.length===deck.tokens.length;
    $('bg-reset').disabled=!deck.called.length;
    $('bg-history').replaceChildren(...deck.called.slice(-6,-1).reverse().map(id=>make('bdi','',symbol(id))));
    $('bg-winners').replaceChildren(...state.winners.map(({i})=>{
      const button=make('button','',label(i));
      button.type='button';button.dataset.card=i;
      button.onclick=()=>{
        show(i);
        if(panel.clientWidth<600)panel.scrollIntoView({block:'start'});
      };
      return button;
    }));
    Array.from($('bg-items').children).forEach((btn,id)=>btn.setAttribute('aria-pressed',state.marked.has(id)));
    show(selected);
  }
  function draw(id){
    document.dispatchEvent(new Event('rp:tool-start'));
    history.push(deck.called);if(history.length>500)history.shift();
    deck=B.toggle(deck,id);used=true;renderCalls();
    if(deck.called.length)document.dispatchEvent(new Event('rp:tool-result'));
  }
  function start(next,load){
    deck=next;
    used=load;history=[];selected=0;
    if(load)restoreInputs();else setup();
    $('bg-card').replaceChildren(...deck.cards.map((_,i)=>new Option(label(i),String(i))));
    $('bg-prev').disabled=$('bg-forward').disabled=deck.cards.length===1;
    $('bg-items').replaceChildren(...deck.tokens.map((token,i)=>{
      const button=make('button','',token);
      button.type='button';button.dir='auto';button.onclick=()=>draw(i);
      return button;
    }));
    $('bg-print').replaceChildren();
    renderCalls();
  }
  function create(){
    document.dispatchEvent(new Event('rp:tool-start'));
    if(!count.reportValidity())return;
    const c=config(),pool=words();
    $('ev-confirm-text').textContent=t.confirm;
    E.confirmChange(used,()=>{
      start(B.create(c,pool.tokens,random.shuffle),false);
      document.dispatchEvent(new Event('rp:tool-result'));
      used=true;
      if(matchMedia('(max-width:820px)').matches)panel.scrollIntoView({block:'start'});
    });
  }
  function print(){
    used=true;
    const sheets=deck.cards.map((_,i)=>{
      const sheet=make('section','bg-page'),head=make('header');
      head.append(make('bdi','',deck.config.title||'BINGO'),make('b', '',label(i)),make('span','',t.name+' ___________'));
      sheet.append(head,paper(i,false));
      return sheet;
    });
    $('bg-print').replaceChildren(...sheets);
  }
  function exportRows(){
    const n=deck.config.size;
    const rows=[[deck.config.title||'BINGO',t.goal,deck.config.goal],[t.calls,...deck.called.map(i=>symbol(i))],[]];
    deck.cards.forEach((card,i)=>{
      rows.push([label(i),number(t.lines,state.results[i].count)]);
      if(B.standard(deck.config))rows.push(Array.from('BINGO'));
      for(let j=0;j<n;j++)rows.push(card.slice(j*n,j*n+n).map(id=>symbol(id,true)));
      rows.push([]);
    });
    return rows;
  }
  function open(data){
    const restored=B.read(data);
    if(!restored)return false;
    start(restored,true);return true;
  }
  E.files({snapshot:()=>{used=true;return deck},open,exportRows});
  // Transfer unfinished controls separately from the last playable deck.
  // The same-tab handoff is consumed once. Downloaded files stay unchanged.
  E.keepOnLocaleChange(()=>{
    if(!used&&!changes&&!selected&&box.dataset.example&&mode==='numbers')return null;
    const example=!!box.dataset.example&&(deck.config.mode!=='words'||box.value!==deck.tokens.join('\n'));
    const draft={mode,example,words:example?null:box.value,
      title:title.value,count:count.value,free:$('bg-free').checked,
      size:$('bg-size').value,max:$('bg-max').value,goal:$('bg-goal').value};
    return {...deck,ui:{draft,selected,used,history:history.slice(-500)}};
  });
  function resumeUI(ui){
    if(!ui||typeof ui!=='object')return;
    const draft=ui.draft;
    if(draft&&['numbers','words'].includes(draft.mode)&&
       typeof draft.title==='string'&&draft.title.length<=100&&
       typeof draft.count==='string'&&typeof draft.free==='boolean'&&
       (draft.example===true||typeof draft.words==='string')&&
       ['size','max','goal'].every(k=>Array.from($('bg-'+k).options).some(o=>o.value===draft[k]))){
      mode=draft.mode;
      for(const k of ['size','max','goal','title','count'])option('bg-'+k,draft[k]);
      $('bg-free').checked=draft.free;
      // A live card uses the original words even if it started from a sample.
      if(draft.example){
        box.value=t.animals.join('\n');box.dataset.example='1';
      }else{
        box.value=draft.words;delete box.dataset.example;
      }
      setup();
    }
    if(Number.isInteger(ui.selected)&&ui.selected>=0&&ui.selected<deck.cards.length)selected=ui.selected;
    if(Array.isArray(ui.history)&&ui.history.length<=500&&ui.history.every(ids=>
      Array.isArray(ids)&&ids.length<=deck.tokens.length&&new Set(ids).size===ids.length&&
      ids.every(id=>Number.isInteger(id)&&id>=0&&id<deck.tokens.length)))history=ui.history;
    used=ui.used!==false||deck.called.length>0;
    renderCalls();
  }
  E.clipboard(box,items=>edit(items),{grid:true});
  box.onfocus=()=>{if(box.dataset.example)box.select()};
  box.oninput=()=>{delete box.dataset.example;setup()};
  $('ev-clear').onclick=()=>{edit([]);box.focus()};
  $('ev-example').onclick=()=>edit(t.animals,true);
  $('bg-words').onclick=()=>{mode='words';setup()};
  $('bg-numbers').onclick=()=>{mode='numbers';setup()};
  for(const k of ['count','size','max','goal','title','free'])$('bg-'+k).oninput=setup;
  $('bg-create').onclick=create;
  $('bg-revert').onclick=restoreInputs;
  $('bg-card').onchange=e=>show(Number(e.target.value));
  $('bg-prev').onclick=()=>show((selected+deck.cards.length-1)%deck.cards.length);
  $('bg-forward').onclick=()=>show((selected+1)%deck.cards.length);
  $('bg-next').onclick=()=>{const rest=B.remaining(deck);if(rest.length)draw(random.choice(rest))};
  $('bg-undo').onclick=()=>{if(history.length){deck={...deck,called:history.pop()};renderCalls()}};
  $('bg-reset').onclick=()=>{
    $('ev-confirm-text').textContent=t.confirmReset;
    E.confirmChange(true,()=>{history.push(deck.called);deck={...deck,called:[]};renderCalls()});
  };
  window.addEventListener('beforeprint',print);
  window.addEventListener('afterprint',()=>$('bg-print').replaceChildren());
  const resume=E.handoff('resume')?.data;
  if(open(resume)){resumeUI(resume.ui)}else{
    start(B.create(initial,[],random.shuffle),true);used=false;
  }
})();
