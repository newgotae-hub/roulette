(() => {
  'use strict';
  const P=window.RPChooser,clip=window.RPickPaste;
  const $=id=>document.getElementById('ch-'+id);
  const section=document.getElementById('choose'),t=JSON.parse($('copy').textContent);
  const number=new Intl.NumberFormat(document.documentElement.lang);
  const percent=new Intl.NumberFormat(document.documentElement.lang,{style:'percent',maximumFractionDigits:3});
  const fmt=n=>number.format(n);
  const duration=seconds=>[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  const withN=(label,n)=>label.replace('{n}',n);
  const fields=Object.keys(t.labels);
  const list=$('list'),count=$('n'),edit=$('edit'),results=$('results'),buttons=$('buttons');
  const skip=$('skip'),omit=$('omit'),tip=$('tip');
  // Only the fixed public example. Never parse a visitor's list from the URL.
  const exampleTickets=t.ticketExample;
  if(location.hash==='#tickets-101'&&!list.value&&!skip.value&&count.value===count.defaultValue){
    list.value=exampleTickets;
    edit.open=true;
  }
  let manual=count.value,oldCount=null;
  const changed=new Set();
  const goal=()=>section.querySelector('input[name="ch-goal"]:checked').value;
  const names=()=>list.value.split(/[\r\n\t]/).map(s=>s.trim()).filter(Boolean);
  const args=()=>({...Object.fromEntries(fields.map(k=>[k,$(k).valueAsNumber])),trio:$('odd').value==='trio',goal:goal()});
  function node(tag,text,cls){
    const e=document.createElement(tag);
    if(text!=null)e.textContent=text;
    if(cls)e.className=cls;
    return e;
  }
  function issue(text){
    const el=$('warning');
    el.hidden=!text;el.textContent=text;
  }
  function handoff(choice){
    const pool=P.pool(args(),names(),skip.value);
    if(pool.error){render();return}
    const plan=P.prepare(pool.params,pool.list,choice,Date.now());
    if(!plan){issue(t.bad);return}
    try{
      sessionStorage.setItem(plan.key,JSON.stringify(plan.data));
      location.assign(t.base+plan.path);
    }catch{issue(t.trouble)}
  }
  function go(choice,first){
    const button=node('button',null,first?'gp-primary':'');
    button.type='button';
    button.append(node('span',t.destinations[choice]));
    const arrow=node('span',section.dir==='rtl'?'←':'→');arrow.setAttribute('aria-hidden','true');
    button.append(arrow);
    button.onclick=()=>handoff(choice);
    buttons.append(button);
  }
  function render(){
    const roster=names(),size=roster.length;
    if(size)count.value=size;
    else if(oldCount)count.value=manual;
    count.readOnly=!!size;oldCount=size;
    $('total').textContent=size?fmt(size):'';
    $('clear').disabled=!list.value;
    $('sample').hidden=!!list.value||!!skip.value||goal()!=='draw';
    const raw=args(),pool=P.pool(raw,roster,skip.value);
    const p=pool.params||raw,{n,goal:g}=p;
    omit.hidden=g!=='draw'||!!size;
    skip.removeAttribute('aria-invalid');
    list.removeAttribute('aria-invalid');
    list.removeAttribute('aria-describedby');
    $('skipped').textContent=pool.excluded?'('+fmt(pool.excluded)+')':'';
    $('range').textContent=Number.isInteger(raw.n)&&raw.n>0?'1 – '+fmt(raw.n):'';
    tip.hidden=true;
    const bounds=P.allowed(p);
    for(const item of section.querySelectorAll('[data-mode]'))item.hidden=item.dataset.mode!==g;
    $('n-label').textContent=g==='cup'?t.labels.teams:t.people;
    $('odd-label').hidden=!(g==='pair'&&Number.isInteger(n)&&n%2===1&&n>=3);
    for(const k of fields){
      const inp=$(k);
      inp.removeAttribute('aria-invalid');
      if(!bounds[k])continue;
      const [min,max]=bounds[k];
      inp.min=min;inp.max=max;
      $(k+'-limits').textContent=fmt(min)+' – '+fmt(max);
      if(k!=='n'&&!changed.has(k)){
        inp.value=Math.min(max,Math.max(min,P.defaults[k]));
        p[k]=inp.valueAsNumber;
      }
    }
    const r=P.inspect(p);
    issue('');buttons.replaceChildren();
    const out=document.createDocumentFragment();
    if(pool.error==='unavailable'){
      results.replaceChildren(node('p',t.unavailable,'ch-problem'));
      return;
    }
    if(pool.error){
      skip.setAttribute('aria-invalid','true');
      omit.open=true;
      results.replaceChildren(node('p',pool.error==='empty'?t.allSkipped:t.invalid+(pool.token?' · '+pool.token:''),'ch-problem'));
      return;
    }
    if(r.error){
      if(r.error==='time'){
        out.append(node('p',withN(t.clock,fmt(r.min)),'ch-problem'));
      }else{
        $(r.error).setAttribute('aria-invalid','true');
        const label=r.error==='n'&&g==='cup'?t.labels.teams:t.labels[r.error];
        out.append(node('p',t.bad,'ch-problem'),node('strong',label+' · '+r.range.map(fmt).join(' – ')));
      }
      results.replaceChildren(out);return;
    }
    if(g==='draw'&&size&&new Set(roster).size!==size){
      list.setAttribute('aria-invalid','true');
      list.setAttribute('aria-describedby','ch-results');
      results.replaceChildren(node('p',t.dup,'ch-problem'));return;
    }
    const meter=node('dl');
    function stat(label,value,big=false){
      const wrap=node('div',null,big?'ch-major':'');
      const val=node('dd',value);
      val.dir='ltr';
      wrap.append(node('dt',label),val);meter.append(wrap);
    }
    if(g==='draw'){
      meter.className='ch-draw';
      stat(t.chance,percent.format(r.chance),true);
      stat(t.labels.winners,fmt(r.winners)+' / '+fmt(n));
    }else if(g==='team'){
      stat(t.sizes,r.sizes.map(fmt).join(' · '),true);
    }else if(g==='pair'){
      stat(t.unique,fmt(r.unique),true);stat(t.pairCap,fmt(r.max));
    }else if(g==='seat'){
      stat(t.rows+' × '+t.labels.cols,fmt(r.rows)+' × '+fmt(r.cols),true);stat(t.empty,fmt(r.empty));
    }else if(g==='talk'){
      stat(t.talkTime,duration(r.duration),true);
      stat(withN(t.left,'').trim(),duration(r.spare));
    }else{
      stat(t.bracket+' · '+t.matches,fmt(r.games));
      stat(t.bye,fmt(r.byes));
      if(r.league!==null)stat(t.league+' · '+t.matches,fmt(r.league));
    }
    out.append(meter);
    const tips={draw:'noRepeat',team:'group',pair:'pairTip',seat:'chairs',talk:'talkTip',cup:'cupTip'};
    tip.textContent=t[tips[g]]+(g==='draw'&&!r.options.includes('wheel')?' '+t.wheelLimit:'');
    tip.hidden=false;
    const ticketExample=g==='draw'&&list.value===exampleTickets;
    const summary=ticketExample?'101–150 · '+t.omitted+' 120, 135 · '+t.ready+' '+fmt(n)
      :pool.excluded?t.omitted+' '+fmt(pool.excluded)+' · '+t.ready+' '+fmt(n)
      :size?t.roster+' · '+fmt(size):withN(t.num,fmt(n));
    out.append(node('p',summary,'ch-summary'));
    results.replaceChildren(out);
    const options=size&&!ticketExample&&r.options.includes('wheel')?['wheel',...r.options.filter(k=>k!=='wheel')]:r.options;
    options.forEach((key,i)=>go(key,i===0));
  }
  const forward=clip.bind(list,$('paste'),'lines');
  section.addEventListener('paste',e=>{
    if(e.defaultPrevented||e.target===list||e.target===skip||list.value.trim()||!e.clipboardData)return;
    const raw=e.clipboardData.getData('text/plain');
    if(!raw.trim()||!(/[\n\t\r]/.test(raw.trim())||e.target===count&&/\p{L}/u.test(raw.trim())&&!Number.isFinite(Number(raw))))return;
    edit.open=true;
    list.focus({preventScroll:true});
    forward(e);
  });
  // A column of skipped numbers is not a replacement roster.
  skip.addEventListener('input',render);
  list.addEventListener('input',render);
  $('sample').onclick=()=>{
    if(list.value||skip.value||goal()!=='draw')return;
    list.value=t.sample.join('\n');
    edit.open=true;
    render();
    list.scrollTop=0;
    const next=buttons.querySelector('button')||section.querySelector('[aria-invalid="true"]')||list;
    next.focus();
  };
  $('clear').onclick=()=>{list.value='';delete list.dataset.sheet;render();list.focus()};
  section.querySelectorAll('input[name="ch-goal"]').forEach(el=>el.onchange=render);
  for(const k of fields)$(k).oninput=()=>{
    if(k==='n')manual=count.value;else changed.add(k);
    render();
  };
  $('odd').onchange=render;
  const localeKey='rp:which-random-tool-to-use:language';
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    const link=e.target.closest?.('#rp-languages a[hreflang]');
    if(!link||link.origin!==location.origin||link.target&&link.target!=='_self')return;
    const snapshot={time:Date.now(),path:link.pathname,p:args(),list:list.value,manual,open:edit.open,skip:skip.value,omit:omit.open,fields:[...changed]};
    try{
      sessionStorage.setItem(localeKey,JSON.stringify(snapshot));link.hash='choose';
    }catch{if(list.value){e.preventDefault();issue(t.trouble)}}
  });
  try{
    const raw=sessionStorage.getItem(localeKey);sessionStorage.removeItem(localeKey);
    if(raw&&location.hash==='#choose'){
      const state=JSON.parse(raw),age=Date.now()-state.time;
      if(Number.isSafeInteger(state.time)&&age>=0&&age<90000&&state.path===location.pathname&&P.goals.includes(state.p?.goal)&&
        typeof state.list==='string'&&typeof state.manual==='string'&&Array.isArray(state.fields)){
        section.querySelector('input[value="'+state.p.goal+'"]').checked=true;
        for(const k of fields)if(Number.isSafeInteger(state.p[k]))$(k).value=state.p[k];
        for(const k of state.fields)if(fields.includes(k))changed.add(k);
        $('odd').value=state.p.trio?'trio':'observer';manual=state.manual;
        skip.value=typeof state.skip==='string'?state.skip:'';
        omit.open=!!state.omit;
        list.value=state.list;edit.open=!!state.open;
      }
    }
  }catch{}
  render();section.removeAttribute('inert');
  window.addEventListener('pageshow',e=>{if(e.persisted)render()});
})();
