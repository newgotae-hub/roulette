/* An independent batch. No access to the single-draw roster, history or saved settings. */
(function(factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./ticket-range'));
  else factory(window.PickTickets).connect(document,window);
})(function(tickets){
  'use strict';
  function positive(value){
    const digits=String(value).trim().replace(/[٠-٩۰-۹०-९๐-๙０-９]/g,c=>{
      const n=c.charCodeAt(0);
      return String(n-[0x660,0x6f0,0x966,0xe50,0xff10].find(b=>n>=b&&n<b+10));
    });
    return /^\d+$/.test(digits)&&+digits>0&&+digits<=20?+digits:0;
  }
  function prepare({first,last,skip,per,sets,unique}){
    const pool=tickets.build({start:first,end:last,skip});
    if(pool.error){
      if(['invalid','empty'].includes(pool.error))return {error:pool.error,field:'skip'};
      const badStart=pool.error==='bounds'&&tickets.build({start:first,end:first}).error;
      return {error:pool.error,field:badStart?'first':'last'};
    }
    per=positive(per);sets=positive(sets);
    if(!per||!sets)return {error:'count',field:per?'sets':'per'};
    const need=unique?per*sets:per;
    if(need>pool.names.length)return {error:'short',field:unique?'sets':'per',need,left:pool.names.length};
    return {names:pool.names,per,sets,unique};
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
      el('conditions').textContent=plan.names[0]+'–'+plan.names.at(-1)+' · '+fmt(plan.per)+' × '+fmt(plan.sets);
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
