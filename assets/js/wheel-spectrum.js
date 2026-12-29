/* The five-color palette is independent of the editable wheel and draw log. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const trigger=$('wc-color-open'),dialog=$('wc-spectrum'),live=$('wc-color-status');
  const draw=$('wc-regenerate'),slots=[...dialog.querySelectorAll('.wc-tone')];
  const hexButton=$('wc-hex-copy'),rgbButton=$('wc-rgb-copy'),save=$('wc-palette-save');
  const {copied}=JSON.parse($('wheel-actions-copy').textContent);
  const {modes}=JSON.parse($('wc-data').textContent);
  const values=[],held=slots.map(()=>false);
  const rgb=hex=>'rgb('+hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')+')';
  const randomHex=()=>'#'+RLTRandom.index(0x1000000).toString(16).padStart(6,'0').toUpperCase();
  let selected=0,revision=0,opener=trigger,marked,timer,manual;
  const listStatus=$('wc-list-status');
  const closeLabel=()=>document.querySelector('#wc-shelf .wc-close')?.getAttribute('aria-label');
  function resetCopy(){
    revision++;
    clearTimeout(timer);
    marked?.removeAttribute('data-copied');
    marked=null;
    manual?.remove();
    manual=null;
    listStatus.textContent='';
  }
  function manualCopy(el,text){
    const box=document.createElement('div'),field=document.createElement('input'),dismiss=document.createElement('button');
    box.className='wc-manual-code';
    field.readOnly=true;field.dir='ltr';field.value=text;
    field.setAttribute('aria-label',dialog.dataset.manual);
    dismiss.type='button';dismiss.textContent='×';
    if(closeLabel())dismiss.setAttribute('aria-label',closeLabel());
    dismiss.onclick=()=>{resetCopy();el.focus({preventScroll:true})};
    box.onkeydown=e=>{
      if(e.key!=='Escape')return;
      e.preventDefault();e.stopPropagation();dismiss.click();
    };
    box.append(dialog.dataset.manual,field,dismiss);
    if(dialog.contains(el))live.after(box);
    else el.parentElement.append(box);
    manual=box;
    field.focus();field.select();
  }
  async function copyCode(el){
    resetCopy();
    const text=el.textContent,current=revision;
    if(dialog.contains(el))live.textContent=held.every(Boolean)?dialog.dataset.unlock:dialog.dataset.help;
    try{await navigator.clipboard.writeText(text)}
    catch{
      if(current===revision)manualCopy(el,text);
      return;
    }
    document.dispatchEvent(new Event('rp:wheel-copy-color'));
    if(current!==revision)return;
    if(dialog.contains(el)){live.textContent=copied+' · '+text;return}
    listStatus.textContent=copied+' · '+text;
    marked=el;
    el.setAttribute('data-copied','');
    timer=setTimeout(resetCopy,2200);
  }
  // Leave the codes as selectable text if the script is unavailable.
  for(const value of document.querySelectorAll('.wc-color-item bdi[data-color]')){
    const button=document.createElement('button');
    const name=value.parentElement.querySelector('b').textContent;
    button.type='button';button.dir='ltr';button.dataset.color=value.dataset.color;
    button.textContent=value.textContent;
    button.setAttribute('aria-label',modes[11]+' · '+name+' · '+value.textContent);
    button.onclick=()=>copyCode(button);
    value.replaceWith(button);
  }
  function render(){
    resetCopy();
    const hex=values[selected];
    hexButton.textContent=hex;
    rgbButton.textContent=rgb(hex);
    for(const el of [hexButton,rgbButton])el.setAttribute('aria-label',modes[11]+' '+el.textContent);
    const announcement=document.createElement('span');
    announcement.className='wc-reader';
    announcement.textContent=dialog.dataset.selected+' · '+hex+'. ';
    live.replaceChildren(announcement,held.every(Boolean)?dialog.dataset.unlock:dialog.dataset.help);
    slots.forEach((slot,i)=>{
      const tile=slot.firstElementChild,pin=slot.lastElementChild;
      tile.style.backgroundColor=values[i];
      tile.setAttribute('aria-label',values[i]);tile.title=values[i];
      tile.setAttribute('aria-pressed',String(selected===i));
      pin.setAttribute('aria-label',pin.title+' '+values[i]);
      pin.setAttribute('aria-pressed',String(held[i]));
    });
    draw.disabled=held.every(Boolean);
  }
  function generate(){
    if(held.every(Boolean))return;
    const used=new Set(values);
    if(held[selected])selected=held.indexOf(false);
    for(let i=0;i<slots.length;i++){
      if(held[i])continue;
      let hex;
      do{hex=randomHex()}while(used.has(hex));
      used.add(hex);values[i]=hex;
    }
    render();
    document.dispatchEvent(new Event('rp:wheel-palette'));
  }
  slots.forEach((slot,i)=>{
    slot.firstElementChild.onclick=()=>{selected=i;render()};
    slot.lastElementChild.onclick=()=>{held[i]=!held[i];render()};
  });
  for(const el of [hexButton,rgbButton])el.onclick=()=>copyCode(el);
  save.onclick=()=>{
    const board=document.createElement('canvas'),ctx=board.getContext('2d');
    board.width=1500;board.height=580;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,board.width,board.height);
    ctx.textAlign='center';ctx.direction='ltr';
    values.forEach((hex,i)=>{
      const x=i*300;
      ctx.fillStyle=hex;ctx.fillRect(x,0,300,444);
      ctx.fillStyle='#182233';ctx.font='600 40px monospace';ctx.fillText(hex,x+150,503);
      ctx.fillStyle='#475569';ctx.font='23px monospace';ctx.fillText(rgb(hex),x+150,548,275);
    });
    const a=document.createElement('a');
    a.download='palette-'+values.map(v=>v.slice(1)).join('-')+'.png';
    a.href=board.toDataURL('image/png');a.click();
  };
  draw.onclick=generate;
  const close=dialog.querySelector('.wc-close');
  close.onclick=()=>dialog.close();
  dialog.onclose=()=>{resetCopy();opener.focus({preventScroll:true})};
  for(const button of [trigger,$('wc-color-from-list')]){
    button.onclick=()=>{
      opener=button;
      if(!values.length)generate();else render();
      if(closeLabel())close.setAttribute('aria-label',closeLabel());
      dialog.showModal();
      (draw.disabled?hexButton:draw).focus({preventScroll:true});
    };
    button.hidden=false;
  }
})();
