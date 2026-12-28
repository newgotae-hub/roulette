/* The panel edits a copy. Closing the dialog never replaces a list or a result. */
(()=>{
  'use strict';
  const $=id=>document.getElementById('lp-'+id);
  const t=JSON.parse($('strings').textContent),L=window.LadderPlan;
  const fmt=new Intl.NumberFormat(document.documentElement.lang).format;
  const el=(tag,text='')=>{const node=document.createElement(tag);node.textContent=text;return node};
  function mount({state,participants,results,apply,labels,instant}){
    const ui={plan:$('plan'),choose:$('choose'),rows:$('rows')};
    const latest=()=>L.revealed(state);
    let total=0,appliedOrder=null;
    document.getElementById('input-results').addEventListener('input',()=>{appliedOrder=null});
    function counts(){
      const items=Array.from(ui.rows.children,row=>({
        label:row.children[0].value,count:row.children[1].valueAsNumber
      }));
      return L.plan(total,items,$('rest').value);
    }
    function status(){
      const model=counts(),failed=!!model.error;
      $('apply').disabled=failed;
      $('add').disabled=ui.rows.childElementCount>=Math.min(L.max,total);
      $('note').hidden=!failed;
      $('note').textContent=failed?t[model.error].replace('{n}',fmt(Math.abs(model.left||0))):'';
      $('left').textContent=Number.isInteger(model.left)?fmt(Math.max(0,model.left)):'–';
      $('rest').disabled=Number.isInteger(model.left)&&model.left<=0;
      $('total').textContent=fmt(model.used||0)+' / '+fmt(total);
      return model;
    }
    function numberRows(){
      Array.from(ui.rows.children).forEach((row,i)=>{
        const ordinal=' '+fmt(i+1);
        row.children[0].setAttribute('aria-label',t.label+ordinal);
        row.children[1].setAttribute('aria-label',t.count+ordinal);
        row.children[2].setAttribute('aria-label',t.del+ordinal);
        row.children[2].disabled=ui.rows.childElementCount===1;
      });
    }
    function append({label='',count=1}={}){
      const row=el('div');row.className='lp-row';
      const name=el('input'),size=el('input'),del=el('button','×');
      name.setAttribute('aria-describedby','lp-table-hint');
      name.type='text';name.autocomplete='off';name.value=label;name.dir='auto';name.placeholder=t.label;
      name.spellcheck=false;size.type='number';size.min=1;size.max=L.max;size.inputMode='numeric';size.value=count;
      del.type='button';del.title=t.del;
      del.onclick=()=>{
        const target=row.nextElementSibling||row.previousElementSibling;
        resetPaste();row.remove();numberRows();status();target?.firstElementChild.focus();
      };
      row.append(name,size,del);ui.rows.append(row);
      return name;
    }
    const revert=$('undo-table'),warning=$('table-error');
    let prior=null;
    function resetPaste(){
      prior=null;
      revert.hidden=warning.hidden=true;
      warning.textContent='';
    }
    function writeRows(items){
      ui.rows.replaceChildren();
      items.forEach(append);numberRows();status();
      ui.rows.firstElementChild.firstElementChild.focus();
    }
    revert.onclick=()=>{
      if(!prior)return;
      const previous=prior;
      resetPaste();writeRows(previous);
    };
    ui.rows.addEventListener('paste',event=>{
      const raw=event.clipboardData?.getData('text/plain');
      if(event.defaultPrevented||!raw||!raw.includes('\t')||!window.RPickPaste)return;
      event.preventDefault();
      const result=L.table(window.RPickPaste.rows(raw),t);
      if(result.error){
        warning.textContent=t[result.error];warning.hidden=false;
        $('apply').disabled=true;
        return;
      }
      prior=Array.from(ui.rows.children,row=>({label:row.children[0].value,count:row.children[1].value}));
      warning.hidden=true;revert.hidden=false;
      writeRows(result.items);
    });
    ui.plan.addEventListener('close',()=>{if(!ui.plan.open)resetPaste()});
    function populate(example){
      resetPaste();
      let items=example?L.example(total,t):L.group(results()).filter(x=>x.label!==state.remainder);
      if(!example&&appliedOrder){
        const ordered=appliedOrder.map(label=>items.find(row=>row.label===label));
        if(ordered.length===items.length&&ordered.every(Boolean))items=ordered;
        else appliedOrder=null;
      }
      if(!items.length)items=[{label:'',count:1}];
      ui.rows.replaceChildren();
      items.slice(0,L.max).forEach(append);
      $('rest').value=example?t.again:state.remainder||t.again;
      numberRows();status();
    }
    $('open').onclick=()=>{
      total=participants().length;
      const current=results();
      $('list').disabled=!current.length||current.length>L.max;
      $('prizes').disabled=!L.eligible(total);
      populate($('list').disabled||document.getElementById('input-results').dataset.example==='1');
      ui.plan.showModal();ui.plan.scrollTop=0;
    };
    $('prizes').onclick=()=>populate(true);
    $('list').onclick=()=>populate(false);
    $('add').onclick=()=>{resetPaste();const field=append();numberRows();status();field.focus()};
    ui.plan.oninput=()=>{resetPaste();status()};
    $('cancel').onclick=()=>ui.plan.close();
    $('apply').onclick=()=>{
      const model=status();
      if(model.error||total!==participants().length)return;
      if(apply(model)){
        appliedOrder=Array.from(ui.rows.children,row=>row.firstElementChild.value.trim());
        ui.plan.close();
      }
    };
    $('reveal').onclick=instant;

    const choices=()=>new Set(Array.from($('targets').querySelectorAll('input:checked'),box=>box.value));
    function updateTransfer(){
      const rows=L.ledger(latest(),choices());
      $('go').disabled=!rows.length;
      $('go').querySelector('span').textContent='('+fmt(rows.length)+')';
      return rows;
    }
    $('targets').onchange=updateTransfer;
    $('send').onclick=()=>{
      const entries=latest();
      if(!entries.length||state.playing)return;
      const options=L.group(entries.map(e=>e.label));
      $('targets').replaceChildren(...options.map(({label,count})=>{
        const row=el('label'),box=el('input'),title=el('bdi',label);
        const names=el('small');
        for(const r of entries.filter(r=>r.label===label)){
          if(names.childElementCount)names.append(' · ');
          names.append(el('bdi',r.name));
        }
        box.type='checkbox';box.value=label;box.checked=label!==state.remainder;
        row.append(box,title,el('b',fmt(count)),names);
        return row;
      }));
      updateTransfer();ui.choose.showModal();ui.choose.scrollTop=0;
    };
    $('back').onclick=()=>ui.choose.close();
    $('go').onclick=()=>{
      const rows=updateTransfer();if(!rows.length)return;
      ui.choose.close();window.RPRecords.send(rows);
    };
    $('excel').onclick=()=>{
      const rows=latest().map(r=>[r.name,r.label]);if(!rows.length)return;
      try{
        window.PickWorkbook.download({columns:labels(),rows,widths:[32,36],rtl:state.locale==='ar'},'randomly-pick-ladder-'+Date.now());
      }catch{window.alert(t.exportError)}
    };
    function paper(){
      const section=$('paper'),rows=latest();
      if(!rows.length)return;
      const table=el('table'),title=el('h1',document.getElementById('hero-title').textContent);
      const head=table.createTHead().insertRow(),body=table.createTBody();
      for(const txt of labels())head.append(el('th',txt));
      for(const {name,label} of rows){
        const row=body.insertRow();
        for(const value of [name,label]){
          const cell=row.insertCell();cell.dir='auto';cell.textContent=value;
        }
      }
      section.replaceChildren(title,el('p',fmt(rows.length)+' / '+fmt(state.participants.length)),table);
      section.hidden=false;
    }
    const cleanup=()=>{$('paper').hidden=true;$('paper').replaceChildren()};
    $('print').onclick=()=>{
      if(!latest().length)return;
      paper();document.body.classList.add('lp-printing');
      try{window.print()}finally{document.body.classList.remove('lp-printing');cleanup()}
    };
    return {
      update(busy){
        $('open').disabled=busy;
        $('actions').hidden=!state.completedRoutes.size;
        for(const btn of $('actions').children)btn.disabled=busy;
        $('reveal').disabled=busy||!state.ladderData||state.completedRoutes.size>=state.participants.length;
      },
      duplicate(n){
        $('dup').hidden=!n;
        $('dup').textContent=n?t.dups.replace('{n}',fmt(n)):'';
      }
    };
  }
  window.LadderPanel={mount,t};
})();
