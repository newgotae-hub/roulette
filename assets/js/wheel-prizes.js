/* Prize order is fixed by the organizer. No names or tickets are sampled here. */
window.WheelPrizes=function(form,update){
  const P=window.PickPrizes;
  const t=JSON.parse(document.getElementById('wheel-actions-copy').textContent).tiers;
  const el=(tag,id,label)=>{
    const node=document.createElement(tag);
    if(id)node.id='rp-tier-'+id;
    if(label)node.textContent=label;
    return node;
  };
  const button=(id,label)=>{
    const b=el('button',id,label);b.type='button';return b;
  };
  const toggle=el('input','toggle'),label=el('label','label');
  const panel=el('div','panel'),rows=el('div','rows'),add=button('add',t.add);
  const hint=el('p','hint',t.sheet),note=el('p','note');
  label.append(toggle,el('span','',t.open));
  toggle.type='checkbox';toggle.setAttribute('aria-controls',panel.id);
  note.setAttribute('role','status');
  panel.hidden=true;panel.setAttribute('data-clarity-mask','true');
  const header=el('label','header'),skip=el('input','skip');
  skip.type='checkbox';header.hidden=true;
  header.append(skip,el('span','',t.skip));
  panel.append(hint,header,rows,add,note);
  form.querySelector('#rp-step-option').before(label,panel);
  let max=0,badPaste=false;
  function validate(){
    if(!toggle.checked)return null;
    const draft=Array.from(rows.children,r=>({name:r.children[0].value,count:r.children[1].value}));
    const result=badPaste?{error:'invalid'}:P.validate(draft,max);
    note.classList.toggle('bad',!!result.error);
    const fmt=n=>n.toLocaleString(window.RPick.lang);
    const total=result.total==null?'':t.total+' · '+fmt(result.total)+' / '+fmt(max);
    const message=[total,t[result.error]].filter(Boolean).join('\n');
    if(note.textContent!==message)note.textContent=message;
    for(const [i,row] of Array.from(rows.children).entries()){
      const {name,count}=draft[i];
      // Use the same parsing rules as the draw, including localized digits.
      const invalid=key=>!badPaste&&result.error==='invalid'&&
        !!P.validate([{name:key===0?name:'x',count:key===1?count:1}],Number.MAX_SAFE_INTEGER).error;
      for(const j of [0,1])row.children[j].setAttribute('aria-invalid',String(invalid(j)));
    }
    add.disabled=draft.length>=P.maxTiers;
    return result;
  }
  let tableData=null;
  function edited(){
    tableData=null;header.hidden=true;skip.checked=false;badPaste=false;
  }
  function number(){
    for(const [i,row] of Array.from(rows.children).entries()){
      [t.prize,t.count,t.del].forEach((text,j)=>row.children[j].setAttribute('aria-label',text+' '+(i+1)));
    }
  }
  function line({name,count}){
    const row=el('div'),item=el('input'),n=el('input'),remove=button('', '×');
    item.dir='auto';item.placeholder=t.prize;item.value=name;
    n.dir='ltr';n.inputMode='numeric';n.value=String(count);n.placeholder=t.count;
    for(const input of [item,n]){
      input.autocomplete='off';input.spellcheck=false;
      input.setAttribute('aria-describedby',note.id);
      input.addEventListener('keydown',event=>{
        if(event.key==='Enter'&&!event.isComposing){
          event.preventDefault();
          (input===item?n:row.nextElementSibling?.firstChild||add).focus();
        }
      });
    }
    remove.title=t.del;
    remove.onclick=()=>{
      const target=row.nextElementSibling||row.previousElementSibling;
      row.remove();edited();number();update();
      (target?.firstChild||add).focus();
    };
    row.append(item,n,remove);
    return row;
  }
  function replace(list){
    rows.replaceChildren(...list.map(line));
    badPaste=false;number();update();
  }
  add.onclick=()=>{
    if(rows.children.length>=P.maxTiers)return;
    rows.append(line({name:'',count:1}));number();edited();update();
    rows.lastChild.firstChild.focus();
  };
  rows.oninput=()=>{edited();update()};
  function importData(){
    const lines=P.fromTable(tableData,skip.checked);
    if(!lines){badPaste=true;update();return}
    replace(lines);
  }
  skip.onchange=importData;
  panel.addEventListener('paste',event=>{
    const raw=event.clipboardData?.getData('text/plain');
    if(!raw||!/[\t\n\r]/.test(raw))return;
    event.stopPropagation();event.preventDefault();
    const table=RPickPaste.rows(raw);
    if(table.length===1&&table[0].length===1&&event.target.tagName==='INPUT'){
      event.target.value=table[0][0];edited();update();return;
    }
    edited();tableData=table;
    header.hidden=table.filter(row=>row.some(Boolean)).length<2;
    importData();
    if(!badPaste)rows.firstChild.firstChild.focus();
  });
  toggle.onchange=()=>{
    panel.hidden=!toggle.checked;
    if(toggle.checked&&!rows.childElementCount)replace(P.example(t,max));
    else update();
  };
  return {validate,reset(limit){
    max=limit;toggle.checked=false;edited();panel.hidden=true;
    rows.replaceChildren();note.textContent='';
  }};
};
