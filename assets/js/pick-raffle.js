/* Printable raffle tickets. The only network navigation is a deliberate switch to the picker. */
(()=>{
  'use strict';
  const {t,make,handoff,keepOnLocaleChange}=window.PickEvent;
  const sheet=window.PickSheet,artwork=window.PickPaper;
  const {lang,base}=window.RPick,fmt=new Intl.NumberFormat(lang).format;
  const $=id=>document.getElementById('rt-'+id),box=document.getElementById('custom-list');
  const controls=['start','end','prefix','skip','title','note','paper'];
  let mode='range',tone=0,names=[],parts=[],index=0,page=1,art=null,busy=false;
  const item=()=>({
    mode,codes:box.value,tone,
    ...Object.fromEntries(controls.map(k=>[k,$(k).value]))
  });
  function card(){
    const id=names[index];if(!id)return;
    const {title,note}=item();
    if(!art)art=artwork.master({title:title.trim()||t.sample,note:note.trim(),keep:t.keep,draw:t.draw,tone});
    artwork.preview($('card'),art,id);
    $('card').setAttribute('aria-label',[title.trim()||t.sample,note,id].filter(Boolean).join(' · '));
    for(const b of $('slots').children)b.setAttribute('aria-pressed',String(+b.dataset.idx===index));
  }
  function pdfIDs(){
    const part=parts[Number($('part').value)];
    return part?names.slice(part.start-1,part.end):[];
  }
  function selectedIDs(){
    return parts.length>1&&$('subset').checked?pdfIDs():names;
  }
  function scope(){
    const multi=parts.length>1;
    $('scope').hidden=!multi;
    const count=multi?' ('+fmt(selectedIDs().length)+')':'';
    $('send').querySelector('span').textContent=t.toDraw+count;
    $('xlsx').querySelector('span').textContent='Excel'+count;
  }
  $('subset').onchange=scope;
  function go(n,keep=false){
    const slice=sheet.paginate(names,n);
    page=slice.page;
    if(!keep)index=(page-1)*sheet.perSheet;
    $('pages').textContent=fmt(slice.pages);
    $('page').value=String(page);$('page').max=slice.pages;
    $('prev').disabled=page<=1;$('next').disabled=page>=slice.pages;
    const slots=document.createDocumentFragment();
    slice.ids.forEach((id,i)=>{
      const k=(page-1)*sheet.perSheet+i;
      const btn=make('button','',id);
      btn.dir='auto';btn.type='button';btn.dataset.idx=k;
      btn.onclick=()=>{index=k;card()};
      slots.append(btn);
    });
    $('slots').replaceChildren(slots);
    $('part').value=String(Math.floor(index/sheet.batch));
    scope();card();
  }
  // Use the visible editor's offsets, including blank lines and surrogate
  // pairs. The original workbook may have had a different row order.
  const review=$('review'),jump=$('jump');
  let issues=[],current=0;
  function showIssue(){
    const row=issues[current];
    review.hidden=!row;
    if(row)box.setAttribute('aria-describedby',row.type===1?'rt-jump':'rt-jump rt-invalid');
    else box.removeAttribute('aria-describedby');
    jump.textContent=row?t.lines[row.type].replace('{n}',fmt(row.line)):'';
    $('progress').textContent=issues.length>1?fmt(current+1)+' / '+fmt(issues.length):'';
    $('another').hidden=issues.length<2;
  }
  function checkLines(data){
    issues=[];current=0;
    box.setAttribute('aria-invalid',String(mode==='codes'&&data.error==='invalidIDs'));
    if(mode==='codes'&&(data.error==='invalidIDs'||data.excluded)){
      const duplicates=[],seen=new Set();
      let count=0,line=1;
      for(const match of box.value.matchAll(/([^\t\n]*)([\t\n]|$)/gu)){
        const raw=match[1],id=raw.trim();
        if(id){
          const from=match.index+raw.indexOf(id);
          const row={line,from,to:from+id.length};
          if(++count>window.PickTickets.limit){
            issues.push({...row,type:2});break;
          }
          if(!sheet.good(id))issues.push({...row,type:0});
          else if(seen.has(id))duplicates.push({...row,type:1});
          seen.add(id);
        }
        if(match[2]==='\n')line++;
      }
      if(!issues.length)issues=duplicates;
    }
    showIssue();
  }
  function locate(){
    const row=issues[current];
    if(!row||busy)return;
    box.focus();
    box.setSelectionRange(row.from,row.to);
    box.scrollTop=(row.line-.5)*parseFloat(getComputedStyle(box).lineHeight)-box.clientHeight/2;
    box.scrollLeft=0;
  }
  jump.onclick=locate;
  $('another').onclick=()=>{
    if(!issues.length)return;
    current=(current+1)%issues.length;
    showIssue();locate();
  };
  function preview(){
    const data=sheet.source(item()),ok=!data.error;
    $('error').hidden=true;
    checkLines(data);
    names=ok?data.names:[];parts=sheet.batches(names);
    $('invalid').hidden=ok;
    $('invalid').textContent=ok?'':(t.ids[data.error]||t[data.error])+(data.token?' · '+data.token:'');
    $('count').textContent=fmt(names.length);
    $('omit').hidden=!ok||!data.excluded;
    $('omit').querySelector('b').textContent=fmt(data.excluded||0);
    for(const k of ['card','slots','nav'])$(k).hidden=!ok;
    for(const k of ['pdf','xlsx','send'])$(k).disabled=!ok||busy;
    $('batch').hidden=parts.length<2;
    $('subset').checked=false;
    scope();
    $('part').replaceChildren(...parts.map(({start,end},i)=>new Option(fmt(start)+' – '+fmt(end),String(i))));
    if(ok)go(1);
    else {$('slots').replaceChildren();$('card').removeAttribute('aria-label')}
  }
  function change(key,focus=false){
    mode=key;
    for(const k of ['range','codes'])$(k).setAttribute('aria-pressed',String(k===mode));
    $('range-fields').hidden=mode!=='range';$('paste-fields').hidden=mode==='range';
    preview();
    if(focus)(key==='range'?$('start'):box).focus({preventScroll:true});
  }
  function coloring(i){
    tone=i;art=null;
    for(const btn of $('colors').children)btn.setAttribute('aria-pressed',String(+btn.dataset.tone===tone));
    card();
  }
  $('range').onclick=()=>change('range',true);
  $('codes').onclick=()=>change('codes',true);
  $('clear').onclick=()=>{box.value='';preview();box.focus()};
  const paste=window.RPickPaste.bind(box,$('paste'));
  document.addEventListener('paste',e=>{
    if(e.defaultPrevented||busy||e.target.closest('input,textarea,select,dialog,[contenteditable]')||document.querySelector('dialog[open]'))return;
    if(!e.clipboardData?.getData('text/plain')?.trim())return;
    if(mode!=='codes')change('codes');
    box.setSelectionRange(box.value.length,box.value.length);
    paste(e);
  });
  box.addEventListener('input',preview);
  for(const k of ['start','end','prefix','skip'])$(k).addEventListener('input',preview);
  for(const k of ['title','note'])$(k).addEventListener('input',()=>{art=null;card()});
  for(const btn of $('colors').children)btn.onclick=()=>coloring(+btn.dataset.tone);
  $('prev').onclick=()=>go(page-1);$('next').onclick=()=>go(page+1);
  $('page').onchange=()=>go($('page').valueAsNumber);
  $('page').onkeydown=e=>{if(e.key==='Enter')go($('page').valueAsNumber)};
  $('part').onchange=()=>go(1+Number($('part').value)*sheet.batch/sheet.perSheet);
  function fail(message){$('error').textContent=message;$('error').hidden=false}
  function lock(flag){
    busy=flag;
    document.querySelector('.rt-form').inert=flag;
    $('scope').inert=$('nav').inert=$('batch').inert=$('slots').inert=flag;
    for(const k of ['pdf','xlsx','send'])$(k).disabled=flag||!names.length;
    $('busy').hidden=!flag;
    $('show').setAttribute('aria-busy',String(flag));
  }
  $('xlsx').onclick=()=>{
    if(busy||!names.length)return;
    try{
      document.dispatchEvent(new Event('rp:tool-start'));
      window.PickWorkbook.download({
        columns:[t.ticket,t.page,t.event,t.note],
        rows:selectedIDs().map((id,i)=>[id,1+Math.floor(i/sheet.perSheet),$('title').value.trim()||t.sample,$('note').value.trim()]),
        widths:[31,14,35,35],rtl:lang==='ar'
      },'randomly-pick-tickets-'+Date.now());
      document.dispatchEvent(new Event('rp:tool-result'));
    }catch{fail(t.failure)}
  };
  $('pdf').onclick=async()=>{
    if(busy||!names.length)return;
    document.dispatchEvent(new Event('rp:tool-start'));
    const part=parts[Number($('part').value)];if(!part)return;
    const subset=pdfIDs();
    const paper=$('paper').value;
    $('error').hidden=true;$('busy').textContent='PDF …';lock(true);
    let next=performance.now()+65;
    try{
      const blob=await artwork.pdf({names:subset,paper,art,
        progress:async(n,total)=>{
          if(performance.now()>=next){
            $('busy').textContent='PDF · '+fmt(n)+' / '+fmt(total);
            await new Promise(resolve=>setTimeout(resolve,0));
            next=performance.now()+65;
          }
        }});
      const a=make('a');
      a.download='randomly-pick-'+paper+'-'+part.start+'-'+part.end+'-'+Date.now()+'.pdf';
      a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      document.dispatchEvent(new Event('rp:tool-result'));
    }catch{fail(t.failure)}
    finally{lock(false)}
  };
  $('send').onclick=()=>{
    if(!names.length||busy)return;
    try{
      document.dispatchEvent(new Event('rp:tool-start'));
      if(!sheet.transfer(selectedIDs(),sheet.keys.out,sessionStorage,Date.now()))throw Error('transfer');
      document.dispatchEvent(new Event('rp:tool-result'));
      location.assign(base+'luckydraw/');
    }catch{fail(t.blocked)}
  };
  const saved=handoff('resume')?.data;
  let incoming;
  try{incoming=sheet.receive(sheet.keys.incoming,sessionStorage,Date.now())}catch{}
  if(incoming){
    mode='codes';window.RPickPaste.replace(box,incoming);
  }else if(saved){
    for(const k of controls){
      const v=saved[k];if(typeof v!=='string')continue;
      if(k==='paper'&&!['A4','Letter'].includes(v))continue;
      $(k).value=v;
    }
    if(typeof saved.codes==='string')box.value=saved.codes;
    if([0,1,2,3].includes(saved.tone))tone=saved.tone;
    mode=saved.mode==='codes'?'codes':'range';
  }
  keepOnLocaleChange(()=>({...item(),index,subset:$('subset').checked}));
  change(mode);coloring(tone);
  if(incoming&&names.length===incoming.length)document.dispatchEvent(new Event('rp:tool-handoff'));
  if(!incoming&&Number.isInteger(saved?.index)&&names[saved.index]){
    $('subset').checked=parts.length>1&&saved.subset===true;
    index=saved.index;go(1+Math.floor(index/sheet.perSheet),true);
  }
})();
