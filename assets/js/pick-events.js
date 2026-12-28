/* Shared event-tool controls. Read clipboard only on paste or a deliberate button click.
   Lists stay in the tab. Exports are local files, with no URL or analytics payloads. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const t=JSON.parse($('ev-copy').textContent), route=document.body.dataset.rpPage;
  const icon=(id,size=16)=>window.RPick.icon(id,size);
  function make(tag,cls='',text){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  }
  const number=(label,n)=>label.replace('{n}',n);
  const plain=names=>Array.isArray(names)&&names.every(s=>typeof s==='string'&&s.trim().length>0&&!/[\r\n]/.test(s));
  const validTeams=(teams,n)=>teams===null||Array.isArray(teams)&&teams.length===n&&teams.every(m=>plain(m)&&m.length>0);
  function handoff(suffix){
    const key='rp:'+route+':'+suffix;
    try{
      const raw=sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      if(raw){
        const data=JSON.parse(raw),age=Date.now()-data.created;
        const example=window.PickActivity?.active?.key;
        if(example&&suffix!=='resume')return null;
        if(suffix==='resume'&&data.example!==example)return null;
        if(age>=0&&age<90000)return data;
      }
    }catch{}
    return null;
  }
  function keepOnLocaleChange(read){
    const save=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      const data=read();
      if(!data)return;
      try{sessionStorage.setItem('rp:'+route+':resume',JSON.stringify({created:Date.now(),data,example:window.PickActivity?.active?.key}))}catch{}
    };
    document.addEventListener('click',e=>{
      if(e.target.closest('#rp-languages a[hreflang]'))save(e);
    });
  }
  function download(name,type,content){
    const url=URL.createObjectURL(new Blob([content],{type}));
    const a=make('a');a.download=name;a.href=url;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  }
  function csv(rows,name=t.title){
    const encode=value=>{
      const text=String(value??'');
      const prefix=/^(?:[\t\r\n]|\s*[=+\-@＝＋－＠])/u.test(text)?"'":'';
      return '"'+prefix+text.replaceAll('"','""')+'"';
    };
    download(name+'.csv','text/csv;charset=utf-8','\ufeff'+rows.map(row=>row.map(encode).join(',')).join('\r\n'));
  }
  function files({snapshot,open,exportRows}){
    $('ev-save').onclick=()=>{
      const data={format:'randomly-pick/'+route,version:1,data:snapshot()};
      download(route+'.json','application/json',JSON.stringify(data));
    };
    $('ev-open').onclick=()=>$('ev-file').click();
    $('ev-file').onchange=async e=>{
      const file=e.target.files[0];e.target.value='';
      if(!file)return;
      try{
        if(file.size>8*1024*1024)throw Error('size');
        const parsed=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
        if(parsed.format!=='randomly-pick/'+route||parsed.version!==1||!open(parsed.data))throw Error('format');
      }catch{alert(t.badFile)}
    };
    $('ev-csv').onclick=()=>csv(exportRows());
    $('ev-print').onclick=()=>window.print();
  }
  function confirmChange(necessary,fn){
    if(!necessary){fn();return}
    const dlg=$('ev-confirm');
    dlg.returnValue='no';
    dlg.onclose=()=>{if(dlg.returnValue==='yes')fn()};
    dlg.showModal();
  }

  const header=/^(이름|성명|팀\s*(?:명|이름)|선수명|학교명|참가자|name|full name|player|team|team name|participant|名前|氏名|チーム名|選手名|姓名|名字|队名|隊名|團隊|队伍|nombre|equipo|nome|squadra|time|equipe|nom|équipe|mannschaft|teamname|naam|имя|команда|الاسم|اسم|الفريق|اسم الفريق|नाम|टीम|टीम का नाम|nama|nama tim|tim|ad soyad|ad|takım|takım adı|họ và tên|tên|tên đội|ชื่อ|ชื่อทีม|ชื่อ-นามสกุล)$/iu;
  function clipboard(box,replace,{grid=false,rename}={}){
    const dlg=$('ev-columns'),select=$('ev-column'),skip=$('ev-skip-row'),paste=$('ev-paste');
    const swap=$('ev-replace'),hint=make('p');
    hint.setAttribute('role','status');hint.hidden=true;
    if(swap)swap.parentElement.before(hint);
    const teamFields=()=>swap&&rename&&box.hidden?Array.from($('ev-team-input').querySelectorAll('input')):[];
    let data=[];
    function apply(raw,atCursor=false){
      const old=box.value,fields=teamFields(),linked=fields.length>0;
      const locked=linked&&fields.some(el=>el.readOnly);
      const start=atCursor?box.selectionStart:old.length;
      const end=atCursor?box.selectionEnd:old.length;
      const insert=swap&&!box.hidden&&!box.dataset.example&&old.trim()&&
        !(start===0&&end===old.length);
      function commit(names){
        if(!names.length||box.value!==old)return;
        if(linked&&!swap.checked){
          if(!locked&&fields.every(el=>el.isConnected&&!el.readOnly))rename(names);
          return;
        }
        if(!insert||swap.checked){replace(names);return}
        const lines=text=>text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
        const before=lines(old.slice(0,start)),after=lines(old.slice(end));
        // Route through each tool's existing score confirmation and undo path.
        replace([...before,...names,...after]);
        if(!box.readOnly){
          const caret=[...before,...names].join('\n').length;
          box.setSelectionRange(caret,caret);
          if(!after.length)box.scrollTop=box.scrollHeight;
        }
      }
      if(swap){
        swap.checked=false;swap.parentElement.hidden=!insert&&!linked;
        swap.parentElement.lastChild.textContent=' '+(linked?t.replaceTeams:t.replaceRoster);
      }
      const sheet=RPickPaste.rows(raw),rows=sheet.filter(row=>row.some(Boolean));
      if(!rows.length)return;
      const width=rows.reduce((size,row)=>Math.max(size,row.length),1);
      const found=grid?-1:rows[0].findIndex(cell=>header.test(cell));
      if(width===1&&!linked){
        commit(rows.slice(found===0&&rows.length>1?1:0).flat());
        return;
      }
      data=rows;
      const choices=document.createDocumentFragment();
      for(let i=0;i<width;i++){
        const sample=data.slice(0,4).map(row=>row[i]).filter(Boolean).join(' · ').slice(0,80);
        const option=new Option((i+1)+' — '+sample,String(i));
        option.disabled=!data.some(row=>row[i]);
        choices.append(option);
      }
      if(!linked)choices.append(new Option(t.all,'all'));
      select.replaceChildren(choices);
      const likely=(data[1]||data[0]).findIndex(x=>/\p{L}/u.test(x));
      select.value=grid?'all':String(found>=0?found:likely>=0?likely:data[0].findIndex(Boolean));
      skip.checked=found>=0&&rows.length>1;
      function preview(){
        const subset=data.slice(skip.checked?1:0);
        const entries=(select.value==='all'?subset.flat():subset.map(row=>row[select.value])).filter(Boolean);
        const keeping=linked&&!swap.checked;
        // Empty cells cannot be compacted when each row belongs to a specific team.
        const matches=entries.length===fields.length&&entries.length===sheet.length-Number(skip.checked);
        hint.hidden=!keeping;
        hint.textContent=!keeping?'':locked?t.renameLocked:matches?t.renameOnly:number(t.renameCount,fields.length);
        $('ev-apply').disabled=!entries.length||(keeping&&(locked||!matches));
        $('ev-apply').querySelector('span').textContent=t.apply+' ('+entries.length+')';
        return entries;
      }
      select.onchange=skip.onchange=preview;if(swap)swap.onchange=preview;preview();
      $('ev-apply').onclick=()=>{const names=preview();if(!$('ev-apply').disabled){dlg.close();commit(names)}};
      dlg.showModal();
    }
    $('ev-cancel').onclick=()=>dlg.close();
    dlg.onclose=()=>{
      if(dlg.open)return;
      data=[];select.replaceChildren();hint.hidden=true;if(swap)swap.onchange=null;
      select.onchange=skip.onchange=$('ev-apply').onclick=null;
    };
    document.addEventListener('paste',e=>{
      if(e.defaultPrevented||document.querySelector('dialog[open]'))return;
      const raw=e.clipboardData?.getData('text/plain');
      if(!raw?.trim())return;
      if(e.target.closest('input,[contenteditable=true]')){
        if(!teamFields().includes(e.target)||e.target.readOnly||!/[\t\r\n]/.test(raw.trim()))return;
      }
      if(e.target===box&&!box.readOnly&&!box.dataset.example&&box.value&&!/[\t\n\r]/.test(raw))return;
      e.preventDefault();apply(raw,e.target===box);
    });
    paste.onclick=async()=>{
      const old=box.value;
      try{
        const text=await navigator.clipboard.readText();
        if(box.value!==old||document.querySelector('dialog[open]'))return;
        if(text.trim()){apply(text);return}
      }catch{}
      paste.querySelector('span').textContent='Ctrl + V / ⌘ V';
      if(teamFields().length&&!teamFields()[0].readOnly){
        const first=teamFields()[0];first.focus();first.select();
      }else if(!box.hidden&&box.value===old){
        box.focus();
        if(swap&&!box.dataset.example)box.setSelectionRange(old.length,old.length);
        else box.select();
      }
    };
    document.addEventListener('paste',()=>{paste.querySelector('span').textContent=t.paste});
  }
  function roster({replace,edit,checkpoint}){
    const box=$('ev-roster'),teamInput=$('ev-team-input'),members=$('ev-members');
    const lines=value=>value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    clipboard(box,names=>replace(names,false),{rename(names){
      const fields=Array.from(teamInput.querySelectorAll('input'));
      if(fields.length!==names.length||fields.every((el,i)=>el.value.trim()===names[i]))return;
      begin();
      const titles=members.querySelectorAll('strong');
      fields.forEach((el,i)=>{el.value=names[i];titles[i].textContent=names[i]});
      edit(names);
    }});
    $('ev-clear').onclick=()=>replace([],false);
    $('ev-example').onclick=()=>replace(t.exampleTeams.slice(),true);
    const begin=()=>checkpoint();
    box.onfocus=()=>{if(box.dataset.example)box.select()};
    box.addEventListener('beforeinput',e=>{
      if(box.dataset.example){
        if(!e.isComposing)box.select();
        delete box.dataset.example;
      }
      if(box.dataset.editing!=='1'){begin();box.dataset.editing='1'}
    });
    box.onblur=()=>{delete box.dataset.editing};
    box.oninput=()=>{
      delete box.dataset.example;
      if(!box.hidden)edit(lines(box.value));
    };
    function render(names,teams,sample){
      delete box.dataset.editing;
      if(sample)box.dataset.example='1';else delete box.dataset.example;
      box.hidden=!!teams;
      box.value=teams?'':names.join('\n');box.scrollTop=0;
      teamInput.hidden=members.hidden=!teams;
      teamInput.replaceChildren();members.querySelector('div').replaceChildren();
      if(teams)teams.forEach((list,i)=>{
        const item=make('label'),field=make('input'),wrap=make('p'),name=make('strong','',names[i]);
        field.value=names[i];field.dir='auto';field.autocomplete='off';field.spellcheck=false;
        field.setAttribute('aria-label',t.roster+' '+(i+1));
        item.append(make('span','',i+1),field);teamInput.append(item);
        wrap.append(name,make('bdi','',list.join(' · ')));members.querySelector('div').append(wrap);
        let editing=false;
        field.onblur=()=>{editing=false};
        field.oninput=()=>{
          if(field.readOnly)return;
          if(!editing){begin();editing=true}
          const next=Array.from(teamInput.querySelectorAll('input'),el=>el.value.trim());
          name.textContent=next[i];edit(next);
        };
      });
    }
    return {box,render};
  }
  window.PickEvent={$,t,make,number,icon,plain,validTeams,handoff,keepOnLocaleChange,csv,download,files,confirmChange,clipboard,roster};
})();
