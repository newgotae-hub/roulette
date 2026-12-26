(()=>{
  'use strict';
  const $=id=>document.getElementById('pr-'+id);
  const P=window.PartnerPlan,clip=window.RPickPaste;
  const opt=JSON.parse($('copy').textContent),input=$('names');
  const lang=document.documentElement.lang,fmt=new Intl.NumberFormat(lang).format;
  const val=(k,n)=>opt[k].replace('{n}',fmt(n));
  const node=(tag,s='')=>{const el=document.createElement(tag);el.textContent=s;return el};
  const option=(n,s)=>{const el=node('option',s);el.value=n;return el};
  const count=$('count'),odd=$('odd'),who=$('who'),choose=$('select');
  let drawn=null,person=-1,cursor=0,shown=[],clock=0,left=120000,until=0;
  function problem(text=''){
    $('error').textContent=text;$('error').hidden=!text;
  }
  function names(){
    return input.value.split(/[\r\n\t]/).map(v=>v.trim()).filter(Boolean);
  }
  function setup(){
    const list=names(),n=list.length,trio=n%2===1&&odd.value==='trio',limit=P.limit(n,trio);
    return {list,n,trio,limit};
  }
  let preferred=3;
  function inspect(reset=false){
    const {n,trio,limit}=setup();
    $('rule').hidden=!!n&&n%2===0;
    $('size').textContent=fmt(n)+' / '+fmt(P.max);
    $('size').classList.toggle('pr-bad',n>P.max);
    $('five').hidden=!(n===5&&trio);
    count.max=String(limit||P.max-1);
    $('limit').textContent=limit?'1 – '+fmt(limit):'';
    if(reset)preferred=3;
    count.value=limit?Math.min(limit,preferred):preferred;
    $('build').disabled=!limit;
    if(n>P.max)problem(opt.invalid+' '+opt.method);
    else problem();
  }
  function paintTime(){
    const seconds=Math.max(0,Math.ceil(left/1000));
    const two=n=>String(n).padStart(2,'0');
    $('time').textContent=two(Math.floor(seconds/60))+':'+two(seconds%60);
    $('time').classList.toggle('pr-soon',seconds<=10);
    $('go').textContent=clock?opt.pause:opt.go;
    $('minutes').disabled=!!clock;
  }
  function halt(){
    if(clock){clearInterval(clock);left=Math.max(0,until-Date.now());clock=0}
    paintTime();
  }
  function reset(){
    if(clock)halt();
    const m=$('minutes');
    left=m.validity.valid?Math.round(60000*m.valueAsNumber):0;
    $('feedback').classList.remove('pr-done');$('feedback').textContent='';
    paintTime();
  }
  function tick(){
    left=Math.max(0,until-Date.now());
    if(!left){
      clearInterval(clock);clock=0;
      $('feedback').classList.add('pr-done');$('feedback').textContent=opt.timeEnd;
    }
    paintTime();
  }
  $('go').onclick=()=>{
    if(clock){halt();return}
    if(!$('minutes').reportValidity())return;
    if(!left)reset();
    until=Date.now()+left;clock=setInterval(tick,180);tick();
  };
  $('minutes').oninput=reset;
  $('reset').onclick=reset;
  function stage(large){
    const root=$('stage');
    root.classList.toggle('pr-expanded',large);
    $('large').textContent=large?opt.close:opt.large;
    $('large').setAttribute('aria-pressed',String(large));
    if(large){
      const modal=node('dialog');modal.id='pr-modal';modal.dir=lang==='ar'?'rtl':'ltr';
      modal.className='gp-box';modal.dataset.clarityMask='true';modal.setAttribute('aria-label',opt.nav);
      modal.append(root);document.body.append(modal);
      modal.onclose=()=>{
        $('export').before(root);
        modal.remove();stage(false);$('large').focus({preventScroll:true});
      };
      modal.showModal();$('large').focus({preventScroll:true});
    }
  }
  $('large').onclick=()=>{
    const modal=$('modal');
    if(modal)modal.close();else stage(true);
  };
  const privateList=()=>$('private').checked;
  function labels(){
    shown=P.labels(drawn.list,privateList());
    who.replaceChildren(option('',opt.whole),...shown.map((s,i)=>option(i,s)));
    who.value=person<0?'':String(person);
  }
  function singleRound(){return person===-1&&$('current').checked}
  function scope(){
    $('one').hidden=person!==-1||drawn.rows.length<2;
    $('note').hidden=singleRound();
    const n=person!==-1?drawn.rows.length:drawn.rows[0].length*(singleRound()?1:drawn.rows.length);
    $('length').textContent=val('rowCount',n);
  }
  $('current').onchange=scope;
  function render(){
    if(!drawn)return;
    const {rows,data}=drawn;
    scope();
    const single=person!==-1;
    $('pager').hidden=$('clock').hidden=single;
    $('mine').hidden=!single;
    $('mine').textContent=single?opt.partners+' · '+fmt(data.partners[person]):'';
    $('prev').disabled=cursor===0;$('next').disabled=cursor===rows.length-1;
    choose.value=cursor;
    const items=single?P.meetings(rows,person):rows[cursor].map((group,index)=>({group,index,step:cursor}));
    const cards=items.map(({group,index,step})=>{
      const item=node('li'),title=node('span');
      const heading=group.length===1?opt.observer:val('group',index+1);
      title.textContent=(single?val('round',step+1)+' · ':'')+heading;
      item.append(title);
      const members=single&&group.length>1?group.filter(id=>id!==person):group;
      for(const id of members)item.append(node('bdi',shown[id]));
      if(group.length!==2)item.className=group.length===1?'pr-single':'pr-trio';
      return item;
    });
    $('groups').replaceChildren(...cards);
    $('groups').setAttribute('aria-label',single?shown[person]:val('round',cursor+1));
  }
  function step(next){
    if(!drawn||next<0||next>=drawn.rows.length)return;
    cursor=next;
    reset();render();
    $('feedback').textContent=val('round',cursor+1);
  }
  $('prev').onclick=()=>step(cursor-1);
  $('next').onclick=()=>step(cursor+1);
  choose.onchange=()=>step(Number(choose.value));
  $('private').onchange=()=>{labels();render()};
  who.onchange=()=>{
    person=who.value===''?-1:Number(who.value);
    if(person!==-1)halt();
    $('feedback').classList.remove('pr-done');$('feedback').textContent='';render();
  };
  function clear(){
    reset();drawn=null;shown=[];cursor=0;person=-1;
    $('results').hidden=true;$('edit').open=true;$('cancel').hidden=true;
    who.replaceChildren();choose.replaceChildren();$('groups').replaceChildren();$('groups').removeAttribute('aria-label');
  }
  function build(remix=false){
    if(remix&&!drawn)return;
    const {list,n,trio,limit}=setup(),rounds=count.valueAsNumber;
    if(!limit||!count.reportValidity()||rounds>limit){problem(opt.invalid);return}
    const keep=drawn&&drawn.trio===trio&&drawn.list.length===list.length&&list.every((v,i)=>v===drawn.list[i]);
    if(drawn&&(remix||!keep)&&!window.confirm(opt.confirm))return;
    const order=keep&&!remix?drawn.order:window.RLTRandom.shuffle(list.map((_,i)=>i));
    const rows=P.build(order,rounds,trio),data=P.stats(rows,n);
    const more=keep&&!remix&&rounds>drawn.rows.length;
    cursor=more?drawn.rows.length:0;
    reset();problem();
    drawn={order,list,trio,rows,data};person=-1;
    $('current').checked=rows.length*rows[0].length>500;
    reveal();
    choose.focus({preventScroll:true});
    document.getElementById('pairs').scrollIntoView({block:'start'});
  }
  function reveal(){
    const {rows,data}=drawn;
    $('edit').open=false;$('results').hidden=false;$('cancel').hidden=false;
    $('total').textContent=fmt(rows.length);
    $('unique').textContent=fmt(data.unique);
    $('repeat').textContent=fmt(data.repeat);
    choose.replaceChildren(...rows.map((_,i)=>option(i,val('round',i+1))));
    labels();render();
    $('feedback').textContent=val('round',cursor+1);
  }
  $('cancel').onclick=()=>{$('edit').open=false};
  $('build').onclick=()=>build();$('again').onclick=()=>build(true);
  $('clear').onclick=()=>{
    if(drawn&&!window.confirm(opt.confirm))return;
    clear();input.value='';count.value=3;inspect(true);input.focus();
  };
  $('example').onclick=()=>{
    if(input.value.trim()&&!window.confirm(opt.confirm))return;
    clear();clip.replace(input,Array.from({length:11},(_,i)=>String(i+1).padStart(2,'0')),true);
    inspect(true);
    count.focus({preventScroll:true});
  };
  $('edit').addEventListener('toggle',()=>{
    if(!drawn)return;
    if($('edit').open){
      halt();$('results').hidden=true;
    }else{
      clip.replace(input,drawn.list);
      odd.value=drawn.trio?'trio':'observer';inspect();
      count.value=drawn.rows.length;problem();$('results').hidden=false;
    }
  });
  clip.bind(input,$('paste'));
  input.addEventListener('input',()=>inspect());
  odd.onchange=()=>inspect();
  count.oninput=()=>{if(count.validity.valid)preferred=count.valueAsNumber;problem()};
  function sheet(){
    return {...P.sheet(drawn.rows,drawn.list,person,privateList(),opt,singleRound()?cursor:-1),rtl:lang==='ar'};
  }
  $('xlsx').onclick=()=>{
    if(!drawn)return;
    try{window.PickWorkbook.download(sheet(),'randomly-pick-partners-'+Date.now())}
    catch{problem(opt.fail)}
  };
  $('print').onclick=()=>{
    if(!drawn)return;
    const {columns,rows}=sheet();
    const main=node('section'),table=node('table'),head=table.createTHead().insertRow(),body=table.createTBody();
    main.id='pr-paper';main.dir=lang==='ar'?'rtl':'ltr';main.dataset.clarityMask='true';
    main.append(node('h1',opt.title),node('p',person===-1?opt.whole:shown[person]),table);
    for(const title of columns)head.append(node('th',title));
    for(const row of rows){
      const tr=body.insertRow();
      for(const v of row){const td=tr.insertCell();td.dir='auto';td.textContent=v}
    }
    document.body.append(main);document.body.classList.add('pr-printing');
    try{window.print()}finally{main.remove();document.body.classList.remove('pr-printing')}
  };
  const key='rp:classroom-random-picker:teams';
  try{
    const raw=sessionStorage.getItem(key);sessionStorage.removeItem(key);
    if(raw&&location.hash==='#pairs'){
      const entry=JSON.parse(raw),list=P.receive(entry,Date.now());
      if(list){
        clip.replace(input,list);
        if(Number.isInteger(entry.rounds)&&entry.rounds>=1&&entry.rounds<=P.limit(list.length,entry.trio===true)){
          preferred=entry.rounds;odd.value=entry.trio===true?'trio':'observer';
        }
      }
    }
  }catch{}
  inspect();reset();

  const localeKey='rp:classroom-random-picker:language';
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.shiftKey||e.metaKey||e.ctrlKey||e.altKey)return;
    const link=e.target.closest?.('#rp-languages a[hreflang]');
    if(!link||link.origin!==location.origin||link.target&&link.target!=='_self')return;
    const base={version:1,created:Date.now(),path:link.pathname,private:privateList()};
    const state=drawn&&!$('edit').open?{...base,roster:drawn.list,order:drawn.order,rounds:drawn.rows.length,trio:drawn.trio,cursor,person,current:$('current').checked,minutes:$('minutes').valueAsNumber}:
      {...base,draft:true,roster:names(),rounds:count.valueAsNumber,trio:odd.value==='trio'};
    try{
      if(state.roster.length>=2&&state.roster.length<=P.max){
        sessionStorage.setItem(localeKey,JSON.stringify(state));
        link.hash='pairs';
      }
    }catch{}
  });
  try{
    const raw=sessionStorage.getItem(localeKey);sessionStorage.removeItem(localeKey);
    if(raw&&location.hash==='#pairs'&&!input.value.trim()){
      const state=JSON.parse(raw),restored=P.resume(state,Date.now(),location.pathname);
      if(restored){
        drawn=restored.drawn;person=restored.person;cursor=restored.cursor;
        clip.replace(input,drawn.list);odd.value=drawn.trio?'trio':'observer';
        preferred=drawn.rows.length;inspect();
        $('private').checked=restored.private;$('current').checked=restored.current;
        $('minutes').value=restored.minutes;reset();reveal();
      }else if(state?.draft===true&&state.path===location.pathname){
        const list=P.receive(state,Date.now());
        if(list){
          clip.replace(input,list);odd.value=state.trio?'trio':'observer';
          if(Number.isInteger(state.rounds)&&state.rounds>0)preferred=state.rounds;
          $('private').checked=state.private===true;inspect();
        }
      }
    }
  }catch{}

})();
