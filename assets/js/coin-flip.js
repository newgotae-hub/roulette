/* Shared flip controller. Results are sampled once per toss. No roster is
   read by the display, statistics or advertising code. */
(function () {
  'use strict';
  const $=id=>document.getElementById(id);
  const lang=document.documentElement.lang.toLowerCase();
  const labels=JSON.parse($('cn-copy').textContent);
  const table=window.RPChanceTable;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const number=new Intl.NumberFormat(lang,{maximumFractionDigits:1});
  const time=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const count=$('coin-count'),duration=$('flip-duration'),action=$('flip-button');
  const participants=[$('odd-player'),$('even-player')];
  const list=$('history-list'),undo=$('cn-undo'),include=$('cn-names');
  const banner=$('banner'),notice=$('cn-notice'),confetti=$('confetti-layer');
  const rows=[];
  let lastRemoved=null,busy=false,visible=null;
  const stage=window.RPChance.mount('coin',$('coins-wrap'),labels.flip,flip,[labels.headsShort,labels.tailsShort]);

  function ensureAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ensureAudio.ctx) ensureAudio.ctx = new AudioCtx();
    const ctx = ensureAudio.ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
    return ctx;
  }

  function beep(freq, duration, type, volume, delaySec) {
    let audio;
    try { audio=ensureAudio(); } catch { return; }
    if (!audio) return;
    const now = audio.currentTime + (delaySec || 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.06, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function flipSoundStart() {
    beep(220, 0.08, 'triangle', 0.03, 0.00);
    beep(260, 0.07, 'triangle', 0.028, 0.06);
    beep(320, 0.06, 'triangle', 0.024, 0.12);
  }

  function flipSoundEnd() {
    beep(523.25, 0.20, 'triangle', 0.05, 0.00);
    beep(659.25, 0.20, 'triangle', 0.045, 0.03);
    beep(783.99, 0.22, 'sine', 0.04, 0.06);
  }

  function triggerPowderBurst() {
    if(reduced.matches||!confetti)return;
    confetti.innerHTML = '';
    const colors = ['#0f172a', '#475569', '#94a3b8', '#e2e8f0', '#f8fafc'];
    const dots = 26;
    for (let i = 0; i < dots; i++) {
      const dot = document.createElement('span');
      const angle = (Math.PI * 2 * i) / dots + (Math.random() * 0.38 - 0.19);
      const radius = 90 + Math.random() * 140;
      const tx = Math.cos(angle) * radius;
      const ty = Math.sin(angle) * radius;
      const delay = Math.floor(Math.random() * 120);
      const size = 6 + Math.random() * 8;

      dot.className = 'powder-dot';
      dot.style.setProperty('--tx', `${tx.toFixed(1)}px`);
      dot.style.setProperty('--ty', `${ty.toFixed(1)}px`);
      dot.style.setProperty('--delay', `${delay}ms`);
      dot.style.setProperty('--color', colors[Math.floor(Math.random() * colors.length)]);
      dot.style.width = `${size.toFixed(1)}px`;
      dot.style.height = `${size.toFixed(1)}px`;
      confetti.appendChild(dot);
    }
    window.setTimeout(() => { confetti.innerHTML = ''; }, 1200);
  }

  function el(tag,cls,content){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(content!==undefined)node.textContent=content;
    return node;
  }
  function setBanner(message,success=false){
    banner.textContent=message;
    banner.classList.toggle('text-green-600',success);
  }
  function lock(value){
    busy=value;
    action.disabled=false;
    $('cn-three').disabled=value;
    stage.allow(!value);
    for(const field of [count,duration,...participants])field.disabled=value;
    $('flip-label').textContent=value?labels.skip:labels.flip;
  }
  function files(){
    $('export-history').disabled=!rows.length;
    $('cn-excel').disabled=!rows.length;
    const named=rows.some(r=>r.players.some(Boolean));
    include.parentElement.hidden=!named;
    if(!named)include.checked=false;
    undo.hidden=!lastRemoved;
    list.tabIndex=rows.length?0:-1;
  }
  function rowNode(record,index){
    const row=el('div','cn-entry');
    const pos=el('span','cn-pos','#'+number.format(index+1));
    const text=el('div','cn-data');
    const heads=el('span','cn-front',labels.heads+' '+number.format(record.heads));
    const tails=el('span','cn-back',labels.tails+' '+number.format(record.tails));
    const when=el('time','',time.format(new Date(record.time)));
    when.dateTime=record.time;
    const side=record.heads%2?0:1;
    text.append(heads,tails,when);
    if(record.players[side])text.append(el('bdi','',record.players[side]));
    const remove=el('button','cn-delete');
    remove.type='button';
    remove.title=labels.remove;
    remove.setAttribute('aria-label',labels.remove+' · '+labels.runLabel+' '+number.format(index+1));
    remove.append(el('span','',String.fromCharCode(215)));
    remove.addEventListener('click',()=>{
      const at=rows.indexOf(record);
      if(at===-1)return;
      lastRemoved={record,at};rows.splice(at,1);
      redraw();undo.focus({preventScroll:true});
    });
    row.append(pos,text,remove);
    return row;
  }
  function redraw(){
    list.replaceChildren();
    if(rows.length)rows.forEach((r,i)=>list.append(rowNode(r,i)));
    else list.append(el('p','cn-empty',labels.noHistory));
    files();
    // Rebuild only the observed counts. Editing the log is not another toss.
    const counts=rows.map(({heads,tails})=>({heads,tails}));
    document.dispatchEvent(new CustomEvent('rp:coin-log',{detail:counts}));
  }
  function restore(){
    if(!lastRemoved)return;
    const {record,at}=lastRemoved;
    rows.splice(at,0,record);
    lastRemoved=null;
    redraw();
    list.children[at]?.querySelector('button')?.focus({preventScroll:true});
    list.children[at]?.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function exportResults(xlsx){
    if(!rows.length)return;
    const sheet=table.coinBook(rows,labels,lang==='ar',include.checked);
    const stamp='rlt-coinflip-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
    try{
      if(xlsx)window.PickWorkbook.download(sheet,stamp);
      else{
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([table.csv(sheet)],{type:'text/csv;charset=utf-8;'}));
        link.download=stamp+'.csv';
        document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(link.href),5000);
      }
      $('cn-file-error').textContent='';
    }catch{$('cn-file-error').textContent=labels.fail}
  }
  function randomBit(){
    return window.RLTRandom?window.RLTRandom.bool():Math.random()>=.5;
  }
  function showCounts({heads,tails}){
    setBanner(labels.bannerDone.replace('{h}',number.format(heads)).replace('{t}',number.format(tails)),true);
    $('heads-count').textContent=number.format(heads);
    $('tails-count').textContent=number.format(tails);
  }
  async function flip(){
    if(busy)return;
    const n=Number(count.value);
    const players=participants.map(input=>table.clean(input.value));
    lock(true);
    setBanner(labels.flipping);
    $('heads-count').textContent=$('tails-count').textContent='–';
    document.dispatchEvent(new Event('rp:tool-start'));
    const sides=Array.from({length:n},()=>randomBit()?2:1);
    const heads=sides.filter(value=>value===1).length,tails=n-heads;
    try{flipSoundStart()}catch{ /* Optional audio. */ }
    await stage.animate(sides,Math.round(Number(duration.value)*1000));
    try{flipSoundEnd()}catch{ /* Optional audio. */ }
    triggerPowderBurst();
    showCounts({heads,tails});
    const record={heads,tails,time:new Date().toISOString(),players};
    visible={record,sides};
    if(!rows.length)list.replaceChildren();
    list.append(rowNode(record,rows.length));rows.push(record);
    files();
    list.scrollTop=list.scrollHeight;
    document.dispatchEvent(new CustomEvent('rp:coin-result',{detail:{heads,tails}}));
    lock(false);
  }

  function updateCount(){
    if(busy)return;
    const n=Number(count.value);
    $('count-value').textContent=number.format(n)+(lang==='ko'?'개':'');
    visible=null;stage.build(n);
    $('heads-count').textContent=$('tails-count').textContent=number.format(0);
    setBanner(labels.bannerReady);
  }
  function updateDuration(){
    $('duration-value').textContent=number.format(Number(duration.value))+(lang==='ko'?'초':'s');
  }
  for(const field of participants){
    field.maxLength=120;field.dir='auto';
    field.addEventListener('input',()=>{notice.textContent=''});
    field.addEventListener('paste',e=>{
      if(busy)return;
      if(table.pasteNames(e,field,participants,()=>notice.textContent=labels.two))notice.textContent='';
    });
  }
  function hint(){$('motion-note').classList.toggle('hidden',!reduced.matches)}
  reduced.addEventListener?.('change',hint);
  hint();
  count.addEventListener('input',updateCount);
  duration.addEventListener('input',updateDuration);
  // Finish the same toss. The board and inputs stay locked until its
  // original promise settles and writes exactly one history entry.
  action.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&event.repeat)event.preventDefault();
  });
  action.addEventListener('click',event=>{
    if(busy){stage.finish();return}
    if(event.detail<=1)flip();
  });
  undo.addEventListener('click',restore);
  $('export-history').addEventListener('click',()=>exportResults(false));
  $('cn-excel').addEventListener('click',()=>exportResults(true));
  $('cn-three').addEventListener('click',()=>{
    if(busy)return;
    count.value='3';
    count.dispatchEvent(new Event('input',{bubbles:true}));
    action.focus({preventScroll:true});
    $('coin-stage-panel').scrollIntoView({block:'center',behavior:'instant'});
  });
  include.checked=false;
  count.value='1';
  duration.value='4';
  updateCount();updateDuration();lock(false);redraw();
  const resume=table.localeSession('coin',()=>{
    const players=participants.map(input=>input.value);
    if(!rows.length&&!players.some(Boolean)&&count.value==='1'&&duration.value==='4')return;
    return {players,count:Number(count.value),seconds:Number(duration.value),rows,
      sides:visible&&rows.at(-1)===visible.record?visible.sides:null};
  },()=>busy);
  function restoreToss(data){
    const valid=r=>r&&Number.isInteger(r.heads)&&Number.isInteger(r.tails)&&r.heads>=0&&r.tails>=0&&
      r.heads+r.tails>=1&&r.heads+r.tails<=20&&table.validTime(r.time)&&table.validPair(r.players);
    if(!data||!table.validPair(data.players)||!Number.isInteger(data.count)||data.count<1||data.count>20||
       !Number.isFinite(data.seconds)||data.seconds<2||data.seconds>6||
       !Array.isArray(data.rows)||data.rows.length>10000||!data.rows.every(valid))return;
    participants.forEach((field,i)=>field.value=data.players[i]);
    count.value=String(data.count);duration.value=String(data.seconds);
    count.dispatchEvent(new Event('input',{bubbles:true}));
    duration.dispatchEvent(new Event('input',{bubbles:true}));
    rows.push(...data.rows);
    redraw();
    list.scrollTop=list.scrollHeight;
    const record=rows.at(-1),sides=data.sides;
    if(!record||!Array.isArray(sides)||sides.length!==data.count||record.heads+record.tails!==data.count||
       !sides.every(n=>n===1||n===2)||sides.filter(n=>n===1).length!==record.heads)return;
    stage.restore(sides);
    visible={record,sides};
    showCounts(record);
    const odd=record.heads%2;
    const winner=el('bdi','rp-match',[odd?labels.odd:labels.even,record.players[odd?0:1]].filter(Boolean).join(' · '));
    winner.dataset.clarityMask='true';
    banner.append(' · ',winner);
  }
  // The probability panel is deferred. Restore after its listeners are ready
  // so the chart is rebuilt from history without emitting a new toss.
  if(resume)document.addEventListener('DOMContentLoaded',()=>restoreToss(resume),{once:true});
  document.documentElement.classList.remove('i18n-pending');
}());
