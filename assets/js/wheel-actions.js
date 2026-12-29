/* The main wheel passes literal cells only after the host chooses a same-tab
   destination. No personal text in links, analytics, or persistent storage. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./weighted-engine'));
  else window.RPWheelActions=factory(window.RPWeighted);
})(function(W){
  'use strict';
  const weighted='weighted-wheel',presentation='presentation-order';
  const weightTitle=/^(?:가중치|비율|확률|weights?|ratio|probability|重み|比率|权重|權重|peso|poids|gewicht|вес|الوزن|भार|bobot|ağırlık|trọng số|น้ำหนัก)$/iu;
  const labelTitle=/^(?:항목|항목명|선택지|이름|name|item|label|choice|option|entry|名前|項目|选项|選項|姓名|opción|opção|choix|eintrag|scelta|keuze|вариант|seçenek|الخيار|विकल्प|pilihan|lựa chọn|ตัวเลือก)$/iu;
  const heading=s=>String(s??'').trim().replace(/^AĞIRLIK$/u,'Ağırlık');
  function sheetHeader(row){
    if(!Array.isArray(row)||row.length<2)return null;
    const cols=row.map(heading);
    const weights=cols.flatMap((h,i)=>weightTitle.test(h)?[i]:[]);
    if(weights.length!==1)return null;
    return {name:cols.findIndex(h=>labelTitle.test(h)),weight:weights[0]};
  }
  function fromSheet(rows,name,weight,prefix=''){
    if(!Number.isInteger(name)||!Number.isInteger(weight)||name===weight||
      name<0||weight<0||String(weight)===prefix||!Array.isArray(rows)||rows.length<2||rows.length>W.limit+1)return null;
    const entries=[];
    for(let i=1;i<rows.length;i++){
      const row=rows[i],extra=prefix!==''&&String(name)!==prefix?row[prefix]:'';
      if(!row[name]||!row[weight])return null;
      entries.push({name:extra?extra+' '+row[name]:row[name],weight:row[weight]});
    }
    return W.read({rows:entries,history:[],duration:5});
  }
  function packet(route,names,created){
    if(![weighted,presentation].includes(route)||!Array.isArray(names)||!names.length||
       !names.every(n=>typeof n==='string'&&n.trim()===n&&n&&!/[\r\n\t]/.test(n)))return null;
    if(route===presentation)return names.length>200?{error:'range'}:{created,names:names.slice()};
    // Transfer the wheel's actual grouped sectors, including each eligible ticket.
    // Explicit name/weight sheets still go through fromSheet with their own rows.
    const counts=new Map();
    for(const name of names){
      const weight=(counts.get(name)||0)+1;
      if(weight>W.maxWeight)return {error:'weight'};
      counts.set(name,weight);
      if(counts.size>W.limit)return {error:'range'};
    }
    const rows=Array.from(counts,([name,count])=>({name,weight:String(count)}));
    const data=W.read({rows,history:[],duration:5});
    return data?{created,data}:{error:'name'};
  }
  function workbook(history,t){
    return {sheetName:t.winner,columns:t.columns,widths:[13,36,18,28,21],numericColumns:[0],rtl:t.lang==='ar',
      rows:history.map(({name,time,draw,prize},i)=>[draw??i+1,name,time,prize||'',t.pending])};
  }

  function winnerColumn(history){
    // One spreadsheet cell per winner, in the same order as the workbook.
    // Neutralize potential formulas, and keep literal quotes inside a cell.
    return history.map(({name})=>{
      const text=name.replace(/[\t\r\n]+/g,' ').replace(/^(?=\s*[=+\-@＝＋－＠])/u,"'");
      return text.includes('"')?'"'+text.replaceAll('"','""')+'"':text;
    }).join('\r\n')+'\r\n';
  }
  function bindWinnerCopy(t,copy,anchor,manualId,readRows,asColumn=true){
    const status=document.createElement('span');
    copy.type='button';copy.title=t.copyOrder;
    copy.setAttribute('aria-label',t.copyNames);
    status.setAttribute('role','status');status.textContent=t.copyNames;
    copy.append(status);
    const manual=document.createElement('textarea');
    manual.readOnly=true;manual.hidden=true;manual.className='rp-manual-winners';manual.id=manualId;
    manual.setAttribute('aria-label',t.copyPrompt);
    manual.setAttribute('data-clarity-mask','true');manual.dir='auto';
    anchor.after(manual);
    let resetTimer,attempt=0;
    function resetCopy(){
      attempt++;
      clearTimeout(resetTimer);
      status.textContent=t.copyNames;
      manual.value='';manual.hidden=true;
    }
    manual.onblur=resetCopy;
    manual.onkeydown=event=>{
      if(event.key==='Escape'){event.preventDefault();copy.focus()}
    };
    copy.onclick=async()=>{
      const rows=readRows();
      if(!rows?.length)return;
      resetCopy();
      const id=attempt,column=winnerColumn(rows),text=asColumn?column:column.replace(/\r\n$/,'');
      try{
        await navigator.clipboard.writeText(text);
        if(id!==attempt)return;
        status.textContent=t.copied;
        resetTimer=setTimeout(resetCopy,2200);
      }catch{
        if(id!==attempt)return;
        status.textContent=t.copyPrompt;
        manual.value=text;manual.hidden=false;manual.focus();manual.select();
      }
    };
    return resetCopy;
  }

  function attach({state,base,notify,blocked,readSource,exportRows=()=>state.history,exportCount=()=>state.history.length}){
    const $=id=>document.getElementById(id);
    const t=JSON.parse($('wheel-actions-copy').textContent);
    const nav=$('rp-next-tools'),excel=document.createElement('button'),csv=$('export-history');
    excel.type='button';excel.id='rp-excel';excel.textContent='Excel';
    excel.title=t.excel;excel.setAttribute('aria-label',/excel/i.test(t.excel)?t.excel:'Excel · '+t.excel);
    $('rp-bridge').append(nav);
    csv.before(excel);
    const group=document.createElement('div');
    group.className='rp-exports';
    excel.parentElement.after(group);group.append(excel,csv);
    csv.setAttribute('aria-label',/csv/i.test(t.csv)?t.csv:'CSV · '+t.csv);
    csv.textContent='CSV';csv.title=t.csv;
    const copy=document.createElement('button');
    copy.id='rp-copy-winners';group.prepend(copy);
    const resetCopy=bindWinnerCopy(t,copy,group,'rp-manual-winners',()=>state.busy?null:exportRows());
    excel.onclick=()=>{
      if(state.busy||!exportCount())return;
      try{window.PickWorkbook.download(workbook(exportRows(),t),'randomly-pick-wheel-'+Date.now())}
      catch{notify(t.error)}
    };
    const allExcel=excel.getAttribute('aria-label'),allCsv=csv.getAttribute('aria-label');
    function update(){
      const subset=$('rp-matches-only')?.checked;
      for(const [button,original,title] of [[excel,allExcel,t.excel],[csv,allCsv,t.csv]]){
        const label=subset?button.textContent+' · '+exportCount().toLocaleString(t.lang):null;
        button.title=label||title;
        button.setAttribute('aria-label',label||original);
      }
      resetCopy();
      copy.disabled=excel.disabled=csv.disabled=state.busy||!exportCount();
      for(const a of nav.children)if(state.busy)a.setAttribute('aria-disabled','true');else a.removeAttribute('aria-disabled');
    }
    function beforeMove(proceed){
      if(!state.history.length){proceed();return}
      const dlg=$('rp-leave-weights');
      if(!dlg){if(window.confirm(t.leaveWeights))proceed();return}
      if(dlg.open)return;
      $('rp-leave-name').textContent=t.weightedName;
      $('rp-leave-detail').textContent=t.leaveWeights;
      dlg.querySelector('[value="cancel"]').textContent=t.stay;
      dlg.querySelector('[value="go"]').textContent=t.editWeights;
      dlg.returnValue='cancel';
      const current=state.entries;
      dlg.onclose=()=>{
        dlg.onclose=null;
        if(dlg.returnValue==='go'&&!state.busy&&state.entries===current)proceed();
      };
      dlg.showModal();
    }
    const problemFor=(route,payload)=>payload?.error==='name'?t.nameLimit:payload?.error==='weight'?t.weightLimit:t[route];
    function moveWeights(payload){
      const entry=window.navigation?.currentEntry?.id;
      if(entry&&payload?.data&&readSource&&window.RPWheelFile){
        const snap=readSource(),json=snap&&window.RPWheelFile.pack(snap,true);
        // This one-use return snapshot belongs to the source only. The weighted
        // editor opens the eligible rows in payload.data with an empty log.
        if(json){
          const back={json,entry,route:location.pathname,locale:t.lang,batch:snap.batch,angle:snap.angle,
            before:snap.before,run:snap.run,sound:snap.sound,example:snap.example};
          if(JSON.stringify(back).length<=1000000)payload.back=back;
        }
      }
      return send(weighted,payload);
    }
    function send(route,payload){
      const key='rp:'+route+':wheel';
      if(!payload||payload.error){
        const problem=problemFor(route,payload);
        notify(problem);
        if(!window.confirm(problem+'\n\n'+t.openWithout))return false;
        try{sessionStorage.removeItem(key)}catch{}
        location.assign(base+route+'/');
        return true;
      }
      try{
        try{sessionStorage.setItem(key,JSON.stringify(payload))}
        catch(error){
          if(!payload.back)throw error;
          delete payload.back;
          sessionStorage.setItem(key,JSON.stringify(payload));
        }
        location.assign(base+route+'/');
        return true;
      }catch{
        try{sessionStorage.removeItem(key)}catch{}
        notify(blocked);return false;
      }
    }
    document.addEventListener('click',e=>{
      const a=e.target.closest?.('a[href$="/weighted-wheel/"],a[href$="/presentation-order/"]');
      if(!a||e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||
         a.origin!==location.origin||a.target&&a.target!=='_self')return;
      const route=a.pathname.split('/').filter(Boolean).pop();
      if(![weighted,presentation].includes(route)||a.pathname!==base+route+'/')return;
      if(state.busy){e.preventDefault();return}
      if(!state.entries.length||state.example&&!nav.contains(a)&&route!==weighted)return;
      e.preventDefault();
      if(route===weighted)beforeMove(()=>moveWeights(packet(route,state.entries,Date.now())));
      else send(route,packet(route,state.entries,Date.now()));
    });
    const api={
      update,
      prepareWeights(n){
        const edit=$('rp-edit-weights'),error=$('rp-edit-weights-error');
        edit.textContent=t.editWeights+' ('+n.toLocaleString(t.lang)+')';
        edit.setAttribute('aria-label',edit.textContent+' · '+t.weightedName);
        edit.title=t.weightedName;
        edit.hidden=!n;
        error.hidden=true;error.textContent='';
        edit.onclick=()=>{
          if(state.busy||!$('rp-odds').open||!state.entries.length)return;
          // Always pass the complete, eligible list, even with a search or
          // duplicates-only filter active. Never open an empty editor on failure.
          const payload=packet(weighted,state.entries,Date.now());
          if(!payload||payload.error){
            error.textContent=problemFor(weighted,payload);
            error.hidden=false;error.scrollIntoView({block:'nearest'});return;
          }
          beforeMove(()=>{
            payload.created=Date.now();
            if(!moveWeights(payload)){
              error.textContent=blocked;error.hidden=false;error.scrollIntoView({block:'nearest'});
            }
          });
        };
      },
      bindRecord(button,readRows){
        return bindWinnerCopy({...t,copyOrder:t.copyNames},button,button,'rp-manual-record',readRows,false);
      },
      bindSeries(button,readRows){
        return bindWinnerCopy(t,button,button.parentElement,'rp-manual-series',readRows);
      },
      sheet({data,primary,prefix,skip,swap,isReplacement,dialog}){
        const action=$('rp-sheet-weighted'),error=$('rp-sheet-weighted-error');
        const head=sheetHeader(data.rows[0]);
        if(!action||!head)return;
        if(head.name>=0){
          primary.value=String(head.name);skip.checked=true;
        }
        let selection=null;
        action.onclick=()=>{
          if(!selection||state.busy||!dialog.open||!(isReplacement||swap.checked))return;
          if(!send(weighted,{created:Date.now(),data:selection})){
            error.hidden=false;error.textContent=blocked;
          }else dialog.close();
        };
        return {
          update(){
            const proposed=skip.checked&&primary.value!=='all'?fromSheet(data.rows,Number(primary.value),head.weight,prefix.value):null;
            // The pasted table has no weights for the pre-existing entries.
            // Never drop those rows or silently assign them a probability.
            selection=isReplacement||swap.checked?proposed:null;
            error.hidden=!proposed||!!selection;
            error.textContent=error.hidden?'':t.replaceFirst;
            action.hidden=!selection;
          },
          close(){action.hidden=true;action.onclick=null;error.hidden=true;error.textContent='';selection=null}
        };
      }
    };
    return api;
  }
  return {packet,workbook,winnerColumn,attach,fromSheet,sheetHeader};
});
