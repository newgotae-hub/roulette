// Correct labels by roster position. Scores stay attached to the original IDs.
window.PickTournamentNames=function(names,apply){
  const {$,t,make}=window.PickEvent;
  const dlg=$('ev-names'),rows=$('ev-name-list'),ok=$('ev-name-apply');
  const error=$('ev-name-error');
  const values=()=>Array.from(rows.querySelectorAll('input'),field=>field.value.trim());
  function validate(){
    const next=values(),original=names();
    ok.disabled=!error.hidden||next.length!==original.length||!next.some((value,i)=>value!==original[i])||next.some(value=>!value||value.includes('\t'));
    return next;
  }
  $('ev-rename').onclick=()=>{
    rows.replaceChildren(...names().map((name,i)=>{
      const row=make('label'),field=make('input');
      field.dir='auto';field.autocomplete='off';field.spellcheck=false;
      field.value=name;field.required=true;field.pattern='.*\\S.*';
      field.setAttribute('aria-label',t.roster+' '+(i+1));
      field.addEventListener('paste',event=>{
        const raw=event.clipboardData?.getData('text/plain');
        if(raw&&/[\r\n\t]/.test(raw)){
          event.preventDefault();
          const data=RPickPaste.rows(raw),fields=rows.querySelectorAll('input');
          error.hidden=data.length>0&&i+data.length<=fields.length&&data.every(r=>r.length===1&&r[0]);
          if(error.hidden)data.forEach(([text],offset)=>{fields[i+offset].value=text});
          validate();
        }
      });
      row.append(make('span','',i+1),field);
      return row;
    }));
    error.hidden=true;validate();dlg.showModal();rows.scrollTop=0;
  };
  rows.oninput=()=>{error.hidden=true;validate()};
  $('ev-name-cancel').onclick=()=>dlg.close();
  dlg.onclose=()=>{if(!dlg.open)rows.replaceChildren()};
  $('ev-name-form').onsubmit=event=>{
    event.preventDefault();
    const next=validate();
    if(ok.disabled)return;
    dlg.close();apply(next);
  };
};
