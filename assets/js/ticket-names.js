/* Pair a ticket with a name only when explicitly requested. Never put a name on
   the balls, on the public results, in clipboard output or in cross-tool data. */
(function(factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else window.PickTicketNames=api;
})(function(){
  'use strict';
  function read(rows,key,name,skip=false){
    const pairs=new Map(),first=new Map();
    if(!Number.isSafeInteger(key)||!Number.isSafeInteger(name)||key===name||key<0||name<0)return {error:'missing'};
    for(let i=skip?1:0;i<rows.length;i++){
      const code=String(rows[i][key]??'').trim(),person=String(rows[i][name]??'').trim();
      if(!code&&!person)continue;
      if(!code||!person||/[\u0000-\u001f]/u.test(code+person))return {error:'missing',at:i};
      if(pairs.has(code))return {error:'repeat',at:i,first:first.get(code)};
      if(pairs.size>=10000||code.length>32767||person.length>32767)return {error:'limit',at:i};
      first.set(code,i);
      pairs.set(code,person);
    }
    return pairs.size?{pairs}:{error:'missing'};
  }
  function match(pairs,results){
    if(!(pairs instanceof Map)||!pairs.size||!results.length)return;
    const people=results.map(code=>pairs.get(code));
    return people.every(Boolean)?people:undefined;
  }
  function listed(history) {
    return history.some(row=>row.people?.length>0);
  }
  function winners(history,labels){
    const {columns,lang,linked}=labels;
    const rows=[];
    history.forEach((round,i)=>{
      if(!round.people)return;
      if(round.results.length!==round.people.length)throw Error('Ticket name mismatch');
      round.results.forEach((code,k)=>rows.push([round.draw??i+1,code,round.people[k],round.prize||'',round.time]));
    });
    return {sheetName:linked.sheet,columns:[columns[0],linked.code,linked.name,columns[3],columns[2]],
      widths:[12,22,34,26,18],numericColumns:[0],rtl:lang==='ar',rows};
  }

  function attach(state,ui){
    const el=id=>document.getElementById('tn-'+id);
    const field=ui.inpCustomList;
    // The column dialog is parsed after the synchronous draw controller.
    if(!field||!el('copy')||!el('linked'))return;
    const t=JSON.parse(el('copy').textContent),fmt=new Intl.NumberFormat(state.locale);
    const clear=el('unlink'),linked=el('linked');
    function update(){
      const on=!!state.directory;
      field.readOnly=on;
      const count=state.directory?.size||0;
      linked.hidden=!on;
      el('help').hidden=on;
      clear.disabled=!!(state.drawing||state.prizes);
      if(on){
        el('count').textContent=t.connected.replace('{n}',fmt.format(count));
        ui.btnTicket.disabled=true;
        ui.tabBasicBtn.disabled=true;
      }
    }
    clear.onclick=()=>{
      if(state.drawing||state.prizes||!state.directory||!window.confirm(t.confirm))return;
      state.directory=null;
      ui.prizes?.update();
      update();
      field.focus({preventScroll:true});
    };
    function choose(ctx){
      const {data,primary,prefix,skip,swap,options,nameColumns,numberColumns,isReplacement}=ctx;
      // A pasted table can contain blank rows and repeated column headings.
      // Use the original row objects, never the values that might reveal a name.
      function location(index){
        const row=data.rows[index],i=ctx.matrix?.indexOf(row);
        return i>=0&&t.line?t.line.replace('{n}',fmt.format(i+1)):'';
      }
      const mode=el('mode'),select=el('person'),message=el('error');
      if(!mode||!select)return null;
      const source=document.querySelector('label[for="rp-sheet-primary"]');
      const original=source.textContent;
      const all=Array.from(primary.options).find(item=>item.value==='all');
      const available=data.width>=2;
      mode.checked=false;
      el('ask').hidden=!available;
      select.replaceChildren();
      if(available)select.append(options());
      let originalSelection;
      const placeholder=new Option(t.code,'');
      placeholder.disabled=true;
      const nameHeader=Array.from(primary.options).filter(option=>nameColumns.includes(option.value));
      function restore(){
        if(!originalSelection)return;
        placeholder.remove();
        for(const option of nameHeader)option.disabled=option.hidden=false;
        if(all)all.disabled=false;
        primary.value=originalSelection.code;
        prefix.value=originalSelection.prefix;
        originalSelection=null;
      }
      function preview(){
        const enabled=mode.checked&&available;
        el('choose').hidden=!enabled;
        message.hidden=true;
        source.textContent=enabled?t.code:original;
        if(!enabled){restore();return null;}
        if(!originalSelection){
          originalSelection={code:primary.value,prefix:prefix.value};
          if(all)all.disabled=true;
          // Only a unique, explicit ticket header may pick a public column.
          // A numeric-looking sample or a generic roster guess could expose a name.
          primary.add(placeholder,0);
          primary.value=numberColumns.length===1?numberColumns[0]:'';
          select.value=nameColumns[0]??'';
        }
        for(const option of nameHeader)option.hidden=option.disabled=skip.checked;
        if(primary.selectedOptions[0]?.disabled)primary.value='';
        prefix.value='';
        if(select.value===primary.value||!select.value||select.selectedOptions[0].disabled){
          select.value=Array.from(select.options).find(o=>o.value!==primary.value&&!o.disabled)?.value??'';
        }
        for(const option of select.options)option.hidden=option.value===primary.value;
        const result=primary.value&&select.value?read(data.rows,Number(primary.value),Number(select.value),skip.checked):{error:'missing'};
        const error=result.error||(!isReplacement&&!swap.checked?'replace':'');
        if(error){
          message.textContent=[t[error],location(result.first),location(result.at)].filter(Boolean).join(' · ');
          message.hidden=false;
          return {locked:true,values:result.pairs?Array.from(result.pairs.keys()):[]};
        }
        return {values:Array.from(result.pairs.keys()),pairs:result.pairs};
      }
      function commit(map){
        if(field.value!==Array.from(map.keys()).join('\n')||state.mode!=='custom'||state.drawing||state.prizes)return;
        state.directory=map;
        update();
      }
      function close(){
        mode.checked=false;
        el('ask').hidden=true;
        el('choose').hidden=true;
        message.textContent='';
        source.textContent=original;
        select.replaceChildren();
        restore();
      }
      return {preview,commit,close};
    }
    update();
    api.choose=choose;
    return {update};
  }
  const api={read,match,listed,winners,attach};
  return api;
});
