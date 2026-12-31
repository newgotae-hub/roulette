/* In memory except for explicit, single-use transfers in the same tab. */
(()=>{
  'use strict';
  const R=window.RecordSheet,book=window.PickWorkbook;
  const lang=document.documentElement.lang,$=id=>document.getElementById('rec-'+id);
  const t=JSON.parse($('copy').textContent),fmt=new Intl.NumberFormat(lang).format;
  const pageSize=12;
  let rows=[],page=0,prior=null,editing=null;
  const rowControl=(el,label,code)=>{
    el.setAttribute('aria-label',label+' · '+code);
    return el;
  };
  const node=(tag,text,cls)=>{
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  };
  const warn=(flag,line=0)=>{
    $('warning').hidden=!flag;
    if(flag)$('data').setAttribute('aria-invalid','true');
    else $('data').removeAttribute('aria-invalid');
    $('warning').textContent=flag?(line?t.line.replace('{n}',fmt(line))+' · ':'')+t.error:'';
  };
  function draftChanged(){
    // The example would otherwise replace the unfinished paste and its header option.
    $('example').disabled=!!$('data').value.trim();
    warn(false);
  }
  const options=()=>({exact:$('exact').checked,only:$('only').checked});
  function restoreOptions(state){
    $('exact').checked=state.exact===true;
    $('only').checked=state.only===true;
  }
  // Keep the original paste in memory for a single undo. Exclude it from
  // the language handoff, storage, print and workbook exports.
  let lastPaste=null;
  const checkpoint=()=>{
    lastPaste=null;
    prior={...options(),rows:rows.slice(),search:$('search').value,status:$('state').value,page};
    $('undo').disabled=false;$('footer').hidden=false;
  };
  const resetFilter=()=>{restoreOptions({});page=0;$('state').value='-1';$('search').value=''};
  const matches=()=>R.filter(rows,$('search').value,Number($('state').value),lang,$('exact').checked,$('only').checked);
  function counters(){
    const info=R.count(rows);
    info.counts.forEach((n,i)=>$('n'+i).textContent=fmt(n));
    $('dups').hidden=!info.duplicates.size&&!$('only').checked;
    $('repeat').textContent=t.dup+' · '+fmt(info.duplicates.size);
    $('clear').disabled=$('export').disabled=!rows.length;
    $('example').hidden=!!rows.length;
    $('panel').hidden=!rows.length;
    $('undo').disabled=!prior;
    $('footer').hidden=!rows.length&&!prior;
    return info;
  }
  function printCount(total){
    $('filtered').hidden=!$('search').value.trim()&&$('state').value==='-1'&&!$('only').checked;
    $('filtered').disabled=!total;
    $('filtered').textContent=t.filtered+' ('+fmt(total)+')';
    $('print').disabled=!total;
    $('print').textContent=t.print+' ('+fmt(total)+')';
  }
  // Build the complete filtered sheet only while printing. Never print draft input or unrelated rows.
  let paper;
  function clearPaper(){
    paper?.remove();paper=null;
  }
  function preparePaper(){
    clearPaper();
    if(!rows.length)return;
    const ids=matches();
    paper=node('section',undefined,'rec-paper');
    paper.setAttribute('data-clarity-mask','true');
    paper.append(node('h1',t.title+' ('+fmt(ids.length)+')'));
    if(!ids.length)paper.append(node('p',t.empty));
    else{
      const table=node('table'),head=table.createTHead().insertRow(),body=table.createTBody();
      for(const label of [...t.headers,t.sign]){
        const th=node('th',label);th.scope='col';head.append(th);
      }
      for(const i of ids){
        const [draw,id,time,gift,status]=rows[i],tr=body.insertRow();
        for(const v of [fmt(draw),id,time,gift,t.states[status],'']){
          tr.insertCell().append(node('bdi',v));
        }
      }
      paper.append(table);
    }
    document.body.append(paper);
  }
  window.addEventListener('beforeprint',preparePaper);
  window.addEventListener('afterprint',clearPaper);
  $('print').onclick=()=>{if(matches().length)window.print()};
  // An edited prize can stop matching an exact search. Let the user finish
  // the row before it moves. Never remove another control between down and up.
  const outsideFilter=new Set();
  let pressing=false;
  function finishRow(){
    if(!outsideFilter.size||pressing)return;
    for(const li of outsideFilter)if(li.contains(document.activeElement))return;
    refresh(true);
  }
  function release(){
    if(!pressing)return;
    pressing=false;
    if(outsideFilter.size)requestAnimationFrame(finishRow);
  }
  document.addEventListener('pointerdown',()=>{if(outsideFilter.size)pressing=true},true);
  document.addEventListener('pointerup',release,true);
  document.addEventListener('pointercancel',release,true);
  window.addEventListener('blur',release);
  $('rows').addEventListener('focusout',()=>{
    if(outsideFilter.size)requestAnimationFrame(finishRow);
  });
  function refresh(trim=false){
    outsideFilter.clear();
    if(!trim)editing=null;
    const {duplicates}=counters(),ids=matches(),total=ids.length;
    printCount(total);
    page=Math.max(0,Math.min(page,Math.ceil(total/pageSize)-1));
    const first=page*pageSize,stop=Math.min(total,first+pageSize);
    $('page').textContent=(total?fmt(first+1)+'–'+fmt(stop):'0')+' / '+fmt(total);
    $('prev').disabled=page===0;
    $('next').disabled=stop===total;
    $('none').hidden=!!total;
    const list=document.createDocumentFragment(),visible=ids.slice(first,stop);
    // When one row drops out the others keep their order. Reusing the
    // existing controls preserves focus, selection and the next click.
    const retained=new Set();
    if(trim)for(const li of Array.from($('rows').children)){
      const i=Number(li.dataset.row);
      if(visible.includes(i))retained.add(i);
      else li.remove();
    }
    for(const i of visible){
      if(retained.has(i))continue;
      const [draw,id,time,gift,status]=rows[i];
      const li=node('li'),group=node('div',undefined,'rec-draw');
      group.append(node('span',t.headers[0]+' '+fmt(draw)),node('small',time));
      const code=node('bdi',id,'rec-code');
      let label=id;
      if(duplicates.has(id)){
        const line=t.sheetRow.replace('{n}',fmt(i+1));
        code.classList.add('rec-dup');code.title=t.dup;
        group.append(node('small',line));
        label+=' · '+line;
      }
      const prize=rowControl(node('input'),t.prize,label);
      prize.value=gift;prize.placeholder=t.prize;prize.spellcheck=false;prize.dir='auto';
      prize.autocomplete='off';prize.maxLength=32767;
      prize.oninput=()=>{
        if(editing!==prize){checkpoint();editing=prize}
        rows[i]=[draw,id,time,prize.value,rows[i][4]];
        if($('search').value.trim()){
          const filtered=matches();
          printCount(filtered.length);
          if(filtered.includes(i))outsideFilter.delete(li);
          else outsideFilter.add(li);
        }
      };
      prize.onblur=()=>{editing=null};
      const choose=rowControl(node('select'),t.claim,label);
      t.states.forEach((label,n)=>choose.add(new Option(label,String(n))));
      choose.value=String(status);choose.dataset.claim=choose.value;
      choose.onchange=()=>{
        checkpoint();
        rows[i]=[draw,id,time,rows[i][3],Number(choose.value)];
        choose.dataset.claim=choose.value;
        if($('state').value==='-1')counters();
        else {refresh();$('state').focus({preventScroll:true})}
      };
      const remove=rowControl(node('button','×','rec-remove'),t.del,label);
      remove.type='button';remove.title=t.del;
      remove.onclick=()=>{
        checkpoint();rows.splice(i,1);refresh();
        if(!rows.length)$('edit').open=true;
        $('undo').focus({preventScroll:true});
      };
      li.dataset.row=String(i);
      li.append(group,code,prize,choose,remove);
      list.append(li);
    }
    if(trim)$('rows').append(list);
    else $('rows').replaceChildren(list);
  }
  function append(block){
    if(!R.ready(block)||rows.length+block.length>R.limit){warn(true);return}
    checkpoint();resetFilter();
    const first=rows.length;
    page=Math.floor(first/pageSize);
    if($('data').value.trim())lastPaste={text:$('data').value,skip:$('skip').checked};
    rows=rows.concat(block);
    $('data').value='';$('skip').checked=false;$('edit').open=false;draftChanged();
    refresh();
    // The add button just collapsed. Continue at the first new entry,
    // without automatically opening the phone keyboard.
    const added=$('rows').querySelector('[data-row="'+first+'"]');
    if(added){added.tabIndex=-1;added.focus()}
  }
  $('add').onclick=()=>{
    const cells=window.RPickPaste.rows($('data').value);
    let line=0;
    const block=R.parse(cells,{capacity:R.limit-rows.length,onError:n=>{line=n},skip:$('skip').checked,headers:t.headers,states:t.states,books:t.books,wheelHeaders:t.wheelHeaders,round:R.count(rows).next});
    if(!block){warn(true,line);$('data').focus();return}
    append(block);
  };
  $('data').oninput=$('skip').onchange=draftChanged;
  $('paste').onclick=async()=>{
    const input=$('data'),start=input.value;
    try{
      const data=await navigator.clipboard.readText();
      if(input.value!==start||!$('edit').open)return;
      if(data?.trim()){
        input.setRangeText(data,input.selectionStart,input.selectionEnd,'end');
        draftChanged();
      }
    }catch{input.placeholder='Ctrl+V / ⌘V'}
    input.focus();
  };
  $('example').onclick=()=>{
    if(rows.length||$('data').value.trim())return;
    append([[1,'A007','14:00:05','A',1],[2,'A012','14:00:22','B',2],[3,'A004','14:00:41','B',0]]);
  };
  $('clear').onclick=()=>{
    checkpoint();rows=[];resetFilter();warn(false);$('edit').open=true;refresh();
  };
  $('undo').onclick=()=>{
    if(!prior)return;
    restoreOptions(prior);rows=prior.rows;page=prior.page;$('state').value=prior.status;$('search').value=prior.search;
    if(lastPaste&&!$('data').value&&!$('skip').checked){
      $('data').value=lastPaste.text;
      $('skip').checked=lastPaste.skip;
    }
    const edit=!!lastPaste||!rows.length||!!$('data').value;
    prior=null;lastPaste=null;
    $('edit').open=edit;draftChanged();refresh();
    if(edit&&$('data').value)$('data').focus();
    else $('edit').querySelector('summary').focus();
  };
  $('prev').onclick=()=>{page--;refresh()};
  $('next').onclick=()=>{page++;refresh()};
  $('exact').onchange=$('only').onchange=$('search').oninput=$('state').onchange=()=>{page=0;refresh()};
  function save(records,tag){
    if(!records.length)return;
    book.download({columns:t.headers,rows:R.exportRows(records,t.states),widths:[16,32,23,36,27],rtl:lang==='ar'},'Randomly-Pick-'+tag+Date.now());
  }
  $('export').onclick=()=>save(rows,'');
  $('filtered').onclick=()=>save(matches().map(i=>rows[i]),'filtered-');
  const resumeKey='rp:ledger:resume';
  const snapshot=()=>({...options(),rows,page,status:$('state').value,search:$('search').value});
  const valid=state=>state&&Array.isArray(state.rows)&&(!state.rows.length||R.ready(state.rows))&&
    Number.isSafeInteger(state.page)&&state.page>=0&&typeof state.search==='string'&&['-1','0','1','2'].includes(state.status);
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('#rp-languages a[hreflang]');
    if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||
      link.origin!==location.origin||link.pathname===location.pathname||link.target&&link.target!=='_self')return;
    if(!rows.length&&!$('data').value&&!prior)return;
    const draft={created:Date.now(),path:link.pathname,state:snapshot(),prior,
      open:$('edit').open,value:$('data').value,skip:$('skip').checked};
    try{
      sessionStorage.setItem(resumeKey,JSON.stringify(draft));
    }catch{
      if(!rows.length&&!$('data').value)return;
      event.preventDefault();event.stopImmediatePropagation();window.alert(t.blocked);
    }
  },true);
  let open=false;
  try{
    const raw=sessionStorage.getItem(R.key);
    sessionStorage.removeItem(R.key);
    const saved=sessionStorage.getItem(resumeKey);
    sessionStorage.removeItem(resumeKey);
    if(raw)rows=R.receive(raw,Date.now())||[];
    if(!rows.length&&saved){
      const draft=JSON.parse(saved),age=Date.now()-draft.created;
      if(draft.path===location.pathname&&age>=0&&age<90000&&valid(draft.state)&&typeof draft.value==='string'){
        const state=draft.state;
        restoreOptions(state);rows=state.rows;page=state.page;prior=valid(draft.prior)?draft.prior:null;
        $('search').value=state.search;$('state').value=state.status;
        $('data').value=draft.value;$('skip').checked=draft.skip===true;open=draft.open===true;
      }
    }
  }catch{}
  $('edit').open=open||!rows.length;draftChanged();refresh();
})();
