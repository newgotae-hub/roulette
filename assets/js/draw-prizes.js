/* A plan contains quantities and labels only. The existing draw engine chooses each ticket on demand. */
(function(factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.PickPrizes=api;
})(function(){
  'use strict';
  const maxTiers=40;
  function digits(value){
    return String(value).trim().replace(/[０-９٠-٩۰-۹०-९๐-๙]/g,c=>{
      const code=c.charCodeAt(0);
      return String(code-[0xff10,0xe50,0x966,0x6f0,0x660].find(base=>code>=base));
    });
  }
  // A native number input can discard localized digits before input/paste
  // handlers see them. Keep the numeric keypad and keyboard stepping.
  function bindCount(field,step){
    field.type='text';field.inputMode='numeric';field.dir='ltr';
    field.autocomplete='off';field.spellcheck=false;
    field.pattern='[0-9]+';field.required=true;
    field.setAttribute('role','spinbutton');
    field.setAttribute('aria-valuemin','1');
    function sync(){
      const n=Number(field.value),max=Number(field.max)||10000;
      field.setAttribute('aria-valuemax',String(max));
      if(field.validity.valid&&Number.isSafeInteger(n)&&n>0&&n<=max)field.setAttribute('aria-valuenow',String(n));
      else field.removeAttribute('aria-valuenow');
    }
    function normalise(){
      const raw=field.value,clean=digits(raw);
      if(clean!==raw){
        const offset=raw.length-raw.trimStart().length;
        const start=Math.max(0,field.selectionStart-offset),end=Math.max(0,field.selectionEnd-offset);
        field.value=clean;
        field.setSelectionRange(start,end);
      }
      sync();
    }
    field.addEventListener('input',e=>{if(!e.isComposing)normalise()});
    field.addEventListener('compositionend',()=>{
      if(field.value!==digits(field.value))field.dispatchEvent(new Event('input',{bubbles:true}));
    });
    field.addEventListener('keydown',e=>{
      if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||field.disabled||field.readOnly)return;
      if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
      e.preventDefault();
      const by=e.key==='ArrowUp'?1:-1;
      if(step){step(by);return}
      const n=Number(field.value)||0;
      const value=by>0?Math.floor(n)+1:Math.ceil(n)-1;
      field.value=String(Math.min(Number(field.max)||10000,Math.max(1,value)));
      field.dispatchEvent(new Event('input',{bubbles:true}));
    });
    sync();
    return sync;
  }
  function validate(draft,left){
    if(!Array.isArray(draft)||!draft.length||draft.length>maxTiers||!Number.isSafeInteger(left)||left<0)return {error:'invalid'};
    let total=0;
    const tiers=[];
    for(const row of draft){
      const name=typeof row?.name==='string'?row.name.trim():'';
      const raw=digits(row?.count),count=Number(raw);
      if(!name||name.length>32767||/[\u0000-\u001F]/.test(name)||!/^\d+$/.test(raw)||
         !Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(total+count))return {error:'invalid'};
      total+=count;
      tiers.push({name,count});
    }
    return total>left?{error:'short',total}:{total,tiers};
  }
  function fromTable(table,skip){
    if(!Array.isArray(table))return null;
    const lines=table.filter(row=>Array.isArray(row)&&row.some(s=>s.trim())).slice(skip?1:0);
    if(!lines.length||lines.length>maxTiers||lines.some(row=>row.length!==2))return null;
    return lines.map(([name,count])=>({name:name.trim(),count:digits(count)}));
  }
  function example(t,left){
    const list=[{name:t.first,count:1}];
    if(left>1)list.push({name:t.second,count:Math.min(3,left-1)});
    return list;
  }
  function entries(history,claim=0){
    return history.flatMap(({time,results,prize,draw},i)=>results.map(code=>[draw??i+1,code,time,prize||'',claim]));
  }
  const directory=typeof module==='object'&&module.exports?require('./ticket-names'):window.PickTicketNames;
  function workbook(history,t){
    const rtl=t.lang==='ar';
    // The first sheet doubles as the five-column import format for the winner ledger.
    const people={sheetName:t.winner,columns:t.columns,rows:entries(history,t.pending),widths:[13,32,18,27,19],rtl,numericColumns:[0]};
    const rounds={sheetName:t.order,columns:[t.columns[0],t.columns[2],t.prize,t.count],
      rows:history.map(({time,results,prize,draw},i)=>[draw??i+1,time,prize||'',results.length]),
      widths:[13,18,32,15],rtl,numericColumns:[0,3]};
    const sheets=[people,rounds];
    if(t.linked&&directory?.listed(history))sheets.push(directory.winners(history,t));
    return {sheets};
  }

  function attach(state,ui,render){
    const el=id=>document.getElementById('pdraw-'+id);
    if(!el('dialog'))return;
    const labels=JSON.parse(el('labels').textContent);
    const fmt=new Intl.NumberFormat(labels.lang).format;
    const modal=el('dialog'),list=el('list'),apply=el('apply'),open=el('open'),add=el('add');
    const header=el('header'),sheet=el('sheet'),table=el('text'),leave=el('leave'),excel=el('excel');
    const current=document.createElement('strong');
    current.id='pdraw-current';
    current.dir='auto';
    ui.resultSlots.before(current);
    const settings=document.getElementById('lotto-controls-panel');
    const mobile=document.getElementById('lotto-mobile-actions');
    const detail=document.createElement('bdi');
    detail.id='pdraw-mobile-prize';detail.hidden=true;
    ui.btnDrawMobile?.append(detail);
    // On phones place the exit, which discards the remaining schedule,
    // away from the drawing buttons. Keep it with its explanatory text.
    const small=window.matchMedia('(max-width: 767px)');
    const exit=el('exit'),progress=el('progress'),results=document.getElementById('lotto-results-panel');
    leave.setAttribute('aria-describedby','pdraw-help');
    const placeExit=()=>{
      const target=small.matches&&state.prizes?results:progress;
      if(exit.parentElement===target)return;
      const focused=document.activeElement===leave;
      if(target===results)ui.resultSlots.parentNode.after(exit);
      else progress.append(exit);
      if(focused&&state.prizes)leave.focus({preventScroll:true});
    };
    small.addEventListener?.('change',placeExit);
    const historyHead=excel.parentNode;
    historyHead.classList.add('pdraw-history-head');
    const controls=[ui.inpTotal,ui.inpCustomList,ui.inpDrawBasic,ui.inpDrawCustom,
      ui.tabBasicBtn,ui.tabCustomBtn,ui.btnTicket,ui.btnReset,ui.btnResetMobile].filter(Boolean);
    const countFields=[ui.inpDrawBasic,ui.inpDrawCustom];
    let draft=[],regular=null;
    const available=()=>state.availableIds.length;
    function warning(id,key){
      const node=el(id);
      node.hidden=!key;
      node.textContent=key?labels[key]:'';
    }
    function preview(){
      const data=validate(draft,available());
      const awaiting=!!table.value.trim();
      el('total').textContent=(data.total==null?'—':fmt(data.total))+' / '+fmt(available());
      warning('error',data.error);
      add.disabled=draft.length>=maxTiers;
      el('replace').disabled=!awaiting;
      apply.disabled=!!data.error||awaiting;
      return data;
    }
    function rowControl(tag,label,index,content=''){
      const node=document.createElement(tag);
      node.setAttribute('aria-label',label+' '+(index+1));
      node.autocomplete='off';
      if(tag==='button'){node.type='button';node.title=label;node.textContent=content}
      return node;
    }
    function renderRows(focus){
      const rows=draft.map((row,i)=>{
        const line=document.createElement('div');
        line.className='pdraw-row';
        const name=rowControl('input',labels.prize,i),count=rowControl('input',labels.count,i);
        name.dir='auto';name.type='text';name.value=row.name;name.spellcheck=false;
        count.type='text';count.dir='ltr';count.inputMode='numeric';count.value=row.count;
        name.oninput=()=>{row.name=name.value;preview()};
        count.oninput=()=>{row.count=count.value;preview()};
        const up=rowControl('button',labels.up,i,'↑'),remove=rowControl('button',labels.del,i,'×');
        up.disabled=i===0;
        up.onclick=()=>{[draft[i-1],draft[i]]=[draft[i],draft[i-1]];renderRows(i-1)};
        remove.disabled=draft.length===1;
        remove.onclick=()=>{draft.splice(i,1);renderRows(Math.min(i,draft.length-1))};
        line.append(name,count,up,remove);
        return line;
      });
      list.replaceChildren(...rows);
      preview();
      if(focus!=null)rows[focus]?.firstElementChild.focus();
    }
    function edit(){
      if(state.drawing||!available())return;
      draft=state.prizes?.length?state.prizes.map(r=>({...r})):example(labels,available());
      table.value='';sheet.open=false;header.checked=false;
      warning('sheet-error');
      renderRows();
      modal.showModal();
      modal.scrollTop=0;
    }
    open.onclick=edit;
    el('cancel').onclick=()=>modal.close();
    modal.addEventListener('close',()=>{table.value='';draft=[];list.replaceChildren()});
    add.onclick=()=>{
      if(draft.length>=maxTiers)return;
      draft.push({name:'',count:1});renderRows(draft.length-1);
    };
    table.oninput=()=>{warning('sheet-error');preview()};
    header.onchange=()=>warning('sheet-error');
    el('replace').onclick=()=>{
      const rows=fromTable(window.RPickPaste.rows(table.value),header.checked);
      if(!rows||validate(rows,available()).error==='invalid'){warning('sheet-error','invalid');return}
      draft=rows;table.value='';header.checked=false;sheet.open=false;
      warning('sheet-error');
      renderRows(0);
    };
    // Close the optional paste editor to discard unsubmitted text, without changing the plan.
    sheet.ontoggle=()=>{
      if(!sheet.open){table.value='';header.checked=false;warning('sheet-error');preview()}
    };
    apply.onclick=()=>{
      const result=preview();
      if(!result.tiers||state.drawing||apply.disabled)return;
      state.prizes=result.tiers;
      modal.close();
      render();
      if(!open.disabled)open.focus({preventScroll:true});
    };
    leave.onclick=()=>{
      if(state.drawing)return;
      state.prizes=null;
      update();
      render();
      if(!open.disabled)open.focus({preventScroll:true});
      else ui.btnReset.focus({preventScroll:true});
    };
    excel.onclick=()=>{
      const output=ui.exportHistory();
      if(!output.length||state.drawing)return;
      try{
        window.PickWorkbook.download(workbook(output,labels),'randomly-pick-draw');
      }catch{window.alert(labels.error)}
    };
    function history(){
      const output=ui.exportHistory();
      excel.disabled=state.drawing||!output.length;
      const nameNotice=document.getElementById('tn-export');
      if(nameNotice)nameNotice.hidden=!directory?.listed(output);
      ui.btnExport.disabled=excel.disabled;
      ui.btnExport.setAttribute('aria-label',document.getElementById('label-btn-export').textContent);
      ui.btnExport.title=ui.btnExport.getAttribute('aria-label');
      if(ui.ledger)ui.ledger.disabled=excel.disabled;
    }
    function update(){
      const active=!!state.prizes,now=state.prizes?.[0];
      if(active){
        if(!regular)regular=countFields.map(field=>field.value);
        countFields.forEach(input=>{input.value=now?String(now.count):''});
      }else if(regular){
        countFields.forEach((field,i)=>{field.value=regular[i]});
        regular=null;
      }
      controls.forEach(node=>{node.disabled=active||state.drawing});
      settings.classList.toggle('pdraw-live',active);
      mobile?.classList.toggle('pdraw-live',active);
      detail.hidden=!active;
      detail.textContent=now?now.name+' × '+fmt(now.count):active?labels.done:'';
      open.hidden=active&&!now;
      open.disabled=state.drawing||!available();
      open.textContent=active?labels.edit:labels.open;
      open.setAttribute('aria-label',open.textContent);
      leave.disabled=state.drawing;
      progress.hidden=!active;
      placeExit();
      el('status').replaceChildren();
      if(active){
        if(now){
          const title=document.createElement('bdi');
          title.textContent=now.name;
          const line=document.createElement('strong');
          line.append(title,' × '+fmt(now.count));
          el('status').append(labels.next,line);
        }else el('status').textContent=labels.done;
      }
      current.textContent=state.currentPrize||'';
      current.hidden=!state.currentPrize;
      history();
    }
    return {update,history,regularCount(basic){
      const index=basic?0:1;
      return regular?regular[index]:countFields[index].value;
    }};
  }
  return {maxTiers,bindCount,validate,fromTable,example,entries,workbook,attach};
});
