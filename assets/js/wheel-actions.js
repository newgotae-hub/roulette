/* The main wheel passes literal cells only after the host chooses a same-tab
   destination. No personal text in links, analytics, or persistent storage. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./weighted-engine'));
  else window.RPWheelActions=factory(window.RPWeighted);
})(function(W){
  'use strict';
  const weighted='weighted-wheel',presentation='presentation-order';
  const weightTitle=/^(?:가중치|비율|확률|응모(?:권)?\s*수|응모\s*횟수|티켓\s*수|weights?|ratio|probability|ticket count|number of (?:entries|tickets)|重み|比率|応募口数|权重|權重|抽奖次数|抽獎次數|peso|poids|gewicht|вес|الوزن|भार|bobot|ağırlık|trọng số|น้ำหนัก)$/iu;
  const labelTitle=/^(?:항목|항목명|선택지|이름|name|item|label|choice|option|entry|名前|項目|选项|選項|姓名|opción|opção|choix|eintrag|scelta|keuze|вариант|seçenek|الخيار|विकल्प|pilihan|lựa chọn|ตัวเลือก)$/iu;
  const heading=s=>String(s??'').trim().replace(/^AĞIRLIK$/u,'Ağırlık');
  function sheetHeader(row){
    if(!Array.isArray(row)||row.length<2)return null;
    const cols=row.map(heading);
    const weights=cols.flatMap((h,i)=>weightTitle.test(h)?[i]:[]);
    if(weights.length!==1)return null;
    return {name:cols.findIndex(h=>labelTitle.test(h)),weight:weights[0]};
  }
  // The plain paste flow must still use the original cells if someone edits
  // a weight here, switches columns, or decides to use names only.
  function sheetRows(rows,name,weight,prefix='',edits=new Map()){
    if(!Number.isInteger(name)||!Number.isInteger(weight)||name<0||weight<0||
      name===weight||String(weight)===prefix||!Array.isArray(rows)||rows.length<2||rows.length>W.limit+1)return null;
    return Array.from(rows.slice(1),row=>{
      const extra=prefix!==''&&String(name)!==prefix?row[prefix]:'';
      const value=row[name]||'';
      return {name:extra&&value?extra+' '+value:value,weight:edits.get(row)??row[weight]??''};
    });
  }
  function checkedSheet(rows){
    const model=W.compile(rows);
    const long=rows?.findIndex(r=>typeof r.weight!=='string'||r.weight.length>64);
    if(long>=0&&!model.errors.some(e=>e.i===long&&e.key==='invalid'))model.errors.push({key:'invalid',i:long});
    const data=model.errors.length?null:W.read({rows,history:[],duration:5});
    return {data,model};
  }
  function fromSheet(rows,name,weight,prefix=''){
    return checkedSheet(sheetRows(rows,name,weight,prefix)).data;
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
      const filtering=!!$('rp-matches-only');
      const size=filtering?exportCount().toLocaleString(t.lang):'';
      if(filtering)copy.dataset.rows=size;
      else delete copy.dataset.rows;
      copy.setAttribute('aria-label',filtering?t.copyNames+' · '+size:t.copyNames);
      for(const [button,original,title] of [[excel,allExcel,t.excel],[csv,allCsv,t.csv]]){
        const label=filtering?button.textContent+' · '+size:null;
        button.title=label||title;
        button.setAttribute('aria-label',label||original);
      }
      resetCopy();
      copy.disabled=excel.disabled=csv.disabled=state.busy||!exportCount();
      for(const a of nav.children)if(state.busy)a.setAttribute('aria-disabled','true');else a.removeAttribute('aria-disabled');
    }
    function beforeMove(proceed,message=t.leaveWeights,go=t.editWeights){
      if(!state.history.length){proceed();return}
      const dlg=$('rp-leave-weights');
      if(!dlg){if(window.confirm(message))proceed();return}
      if(dlg.open)return;
      $('rp-leave-name').textContent=t.weightedName;
      $('rp-leave-detail').textContent=message;
      dlg.querySelector('[value="cancel"]').textContent=t.stay;
      dlg.querySelector('[value="go"]').textContent=go;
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
        const box=$('rp-sheet-weights'),jump=$('rp-jump-weights'),simple=$('rp-sheet-values'),apply=$('rp-sheet-apply');
        const label=apply.dataset.label,body=$('rp-weight-rows'),w=t.weightSheet;
        const format=new Intl.NumberFormat(t.lang,{style:'percent',maximumFractionDigits:2});
        const pct=n=>n>0&&n<.0001?'<'+format.format(.0001):n<1&&n>.9999?'>'+format.format(.9999):format.format(n);
        const edits=new Map();
        let selection=null,entries=null,cells=[];
        const replacing=()=>isReplacement||swap.checked;
        function status(text){
          error.hidden=!text;
          if(error.textContent!==text)error.textContent=text;
        }
        function validate(fresh=false){
          const {model,data:payload}=checkedSheet(entries),problem=model.errors[0];
          selection=replacing()?payload:null;
          action.hidden=!replacing()||!entries;
          action.disabled=!selection;
          const invalid=new Set(model.errors.filter(e=>e.key==='invalid').map(e=>e.i));
          for(const [i,cell] of cells.entries()){
            const value=payload?pct(W.ticks(payload.rows[i].weight)/model.total):'—';
            if(cell.chance.textContent!==value)cell.chance.textContent=value;
            cell.input.setAttribute('aria-invalid',String(invalid.has(i)));
          }
          const at=problem?.i;
          const item=at==null?'':w.item+' '+(at+1).toLocaleString(t.lang)+' · ';
          status(problem?item+w[problem.key]:selection?'':t.replaceFirst);
          // The first update comes before showModal, when every offset is zero.
          const target=cells[at];
          if(fresh&&target)Promise.resolve().then(()=>{
            if(dialog.open&&target===cells[at])box.scrollTop=Math.max(0,target.row.offsetTop-45);
          });
        }
        function showRows(){
          const fragment=document.createDocumentFragment();
          cells=entries.map(({name,weight},i)=>{
            const row=document.createElement('tr'),title=document.createElement('th');
            const index=(i+1).toLocaleString(t.lang),text=document.createElement('bdi');
            title.scope='row';title.id='rp-weight-item-'+i;
            text.textContent=name||'—';text.title=name;
            title.textContent=index+'. ';title.append(text);
            const editor=document.createElement('td'),input=document.createElement('input');
            input.type='text';input.inputMode='decimal';input.dir='ltr';input.autocomplete='off';
            input.spellcheck=false;input.value=weight;
            input.setAttribute('aria-labelledby',title.id+' rp-weight-col');
            input.setAttribute('aria-describedby','rp-sheet-weighted-error');
            // Leave the column chooser's change event alone and keep focus while typing.
            input.onchange=e=>e.stopPropagation();
            input.oninput=()=>{
              const value=input.value.trim();
              edits.set(data.rows[i+1],value);entries[i].weight=value;
              validate();
            };
            editor.append(input);
            const chance=document.createElement('td');chance.dir='ltr';
            row.append(title,editor,chance);fragment.append(row);
            return {row,input,chance};
          });
          body.replaceChildren(fragment);box.scrollTop=0;
          jump.hidden=entries.length<5;
        }
        action.onclick=()=>{
          const chosen=selection;
          if(!chosen||state.busy||!dialog.open||!replacing())return;
          beforeMove(()=>{
            if(chosen!==selection||!dialog.open||state.busy||!replacing())return;
            if(!moveWeights({created:Date.now(),data:chosen})){
              status(blocked);error.scrollIntoView({block:'nearest'});
            }else dialog.close();
          },t.leaveSheet,t.withWeights);
        };
        function reset(){
          cells=[];entries=selection=null;
          body.replaceChildren();box.hidden=jump.hidden=true;simple.hidden=false;
          action.hidden=true;action.disabled=true;status('');
        }
        jump.onclick=()=>{(selection?action:$('rp-sheet-cancel')).focus()};
        apply.dataset.label=t.withoutWeights;
        dialog.setAttribute('data-weights','');
        return {
          update(){
            reset();
            if(!skip.checked||primary.value==='all')return;
            if(Number(primary.value)===head.weight||prefix.value===String(head.weight)){status(w.sameColumn);return}
            entries=sheetRows(data.rows,Number(primary.value),head.weight,prefix.value,edits);
            if(!entries){status(w.range);return}
            simple.hidden=true;box.hidden=false;
            showRows();validate(true);
          },
          close(){
            reset();edits.clear();action.onclick=jump.onclick=null;apply.dataset.label=label;
            dialog.removeAttribute('data-weights');
          }
        };
      }
    };
    return api;
  }
  return {packet,workbook,winnerColumn,attach,fromSheet,sheetHeader};
});
