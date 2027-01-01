/* An independent batch. No access to the single-draw roster, history or saved settings. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./ticket-range'));
  else factory(window.PickTickets).connect(document,window);
})(function(tickets){
  'use strict';
  function digitsOf(value){
    return String(value).trim().replace(/[٠-٩۰-۹०-९๐-๙０-９]/g,c=>{
      const n=c.charCodeAt(0);
      return String(n-[0x660,0x6f0,0x966,0xe50,0xff10].find(b=>n>=b&&n<b+10));
    });
  }
  function positive(value){
    const digits=digitsOf(value);
    return /^\d+$/.test(digits)&&+digits>0&&+digits<=20?+digits:0;
  }
  function prepare({first,last,skip,per,sets,unique}){
    const pool=tickets.build({start:first,end:last,skip});
    if(pool.error){
      // Only echo a ticket number or interval, never other pasted cell contents.
      if(pool.error==='invalid'&&/^\d{1,12}(?:[-~–—〜～]\d{1,12})?$/.test(pool.token)){
        return {error:'invalid',field:'skip',ticket:pool.token};
      }
      if(['invalid','empty'].includes(pool.error))return {error:pool.error,field:'skip'};
      const badStart=pool.error==='bounds'&&tickets.build({start:first,end:first}).error;
      return {error:pool.error,field:badStart?'first':'last'};
    }
    per=positive(per);sets=positive(sets);
    if(!per||!sets)return {error:'count',field:per?'sets':'per'};
    const need=unique?per*sets:per;
    if(need>pool.names.length)return {error:'short',field:unique?'sets':'per',need,left:pool.names.length};
    // Keep the requested range even when the first or last ticket was excluded.
    const start=digitsOf(first),end=digitsOf(last);
    const width=Math.max(/^0./.test(start)?start.length:1,/^0./.test(end)?end.length:1);
    const range=start.padStart(width,'0')+'–'+end.padStart(width,'0');
    return {names:pool.names,per,sets,unique,range,excluded:pool.excluded};
  }
  function draw(plan,index){
    if(plan.error)throw new Error('Invalid range');
    const {names,per,sets,unique}=plan;
    let pool;
    return Array.from({length:sets},(_,i)=>{
      if(!unique||i===0)pool=names.slice();
      return Array.from({length:per},()=>tickets.take(pool,index(pool.length))).sort((a,b)=>a-b);
    });
  }
  function connect(doc,win){
    const root=doc.getElementById('number-sets');
    if(!root)return;
    const el=k=>doc.getElementById('ns-'+k),form=el('form'),labels=root.dataset;
    if(!tickets?.build||!tickets?.take||!win.RLTRandom?.index){
      form.onsubmit=e=>e.preventDefault();
      for(const control of form.elements)control.disabled=true;
      el('error').textContent=labels.unavailable;
      return;
    }
    const manual=el('manual'),box=manual.querySelector('textarea');
    const fmt=new Intl.NumberFormat(doc.documentElement.lang,{useGrouping:false}).format;
    const keys=['first','last','per','sets','skip'];
    let rows;
    function clearError(){
      el('error').textContent='';
      for(const field of form.querySelectorAll('[aria-invalid]')){
        field.removeAttribute('aria-invalid');
        if(field===el('skip'))field.setAttribute('aria-describedby','ns-hint');
        else field.removeAttribute('aria-describedby');
      }
    }
    function preset(classroom){
      clearError();
      el('first').value='1';el('last').value=classroom?'30':'45';
      el('per').value=classroom?'5':'6';el('sets').value=classroom?'6':'5';
      el('skip').value='';el('unique').checked=classroom;
      form.querySelector('details').open=false;
      el('draw').focus();
    }
    el('six').onclick=()=>preset(false);
    el('class').onclick=()=>preset(true);
    form.addEventListener('input',clearError);
    form.onsubmit=e=>{
      e.preventDefault();
      clearError();
      const input=Object.fromEntries(keys.map(k=>[k,el(k).value]));
      const plan=prepare({...input,unique:el('unique').checked});
      if(plan.error){
        const field=el(plan.field);
        if(plan.field==='skip')form.querySelector('details').open=true;
        const message=plan.error==='count'?field.parentElement.textContent:labels[plan.error];
        el('error').textContent=plan.error==='short'?message.replace('{need}',fmt(plan.need)).replace('{left}',fmt(plan.left)):message;
        if(plan.ticket){
          const ticket=doc.createElement('bdi');
          ticket.dir='ltr';ticket.textContent=plan.ticket;
          el('error').append(' · ',ticket);
        }
        field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',plan.field==='skip'?'ns-error ns-hint':'ns-error');field.focus();
        return;
      }
      // Reuse the existing per-page milestones. Never attach inputs or numbers.
      doc.dispatchEvent(new win.Event('rp:tool-start'));
      rows=draw(plan,win.RLTRandom.index);
      manual.hidden=true;box.value='';el('feedback').textContent='';
      el('rows').style.setProperty('--ns-digits',plan.names.at(-1).length+'ch');
      el('rows').replaceChildren(...rows.map((row,i)=>{
        const line=doc.createElement('li');
        const mark=doc.createElement('span'),values=doc.createElement('div');
        mark.textContent='#'+fmt(i+1);mark.setAttribute('aria-hidden','true');line.append(mark,values);
        for(const number of row){
          const span=doc.createElement('span');span.textContent=number;values.append(span);
        }
        return line;
      }));
      el('conditions').textContent=plan.range+' · '+fmt(plan.per)+' × '+fmt(plan.sets);
      // Preserve the rules of these results when the next batch is being edited.
      el('rules').textContent=labels.eligible.replace('{n}',fmt(plan.names.length))+
        (plan.excluded?' · '+labels.omitted+' '+fmt(plan.excluded):'')+
        ' · '+(plan.unique?labels.distinct:labels.repeat);
      el('result').hidden=false;el('summary').focus();
      doc.dispatchEvent(new win.Event('rp:tool-result'));
    };
    const tsv=()=>rows.map(row=>row.join('\t')).join('\n');
    function fallback(){
      manual.hidden=false;box.value=tsv();box.focus();box.select();
    }
    el('copy').onclick=async()=>{
      const selected=rows;
      el('feedback').textContent='';
      try{
        await win.navigator.clipboard.writeText(tsv());
        if(rows===selected){manual.hidden=true;el('feedback').textContent=labels.copied}
      }catch{if(rows===selected)fallback()}
    };
    el('file').onclick=()=>{
      try{
        const columns=rows[0].map((n,i)=>'#'+(i+1));
        win.PickWorkbook.download({columns,rows,widths:columns.map(()=>17)},'randomly-pick-numbers');
      }catch{fallback()}
    };
  }
  return {prepare,draw,connect};
});
