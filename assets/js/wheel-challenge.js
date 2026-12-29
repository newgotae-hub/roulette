/* The host opens a clock from an existing result. The clock never reads the
   prompt, draws a ticket or advances a series. Only the host reveals it. */
(()=>{
  'use strict';
  const by=id=>document.getElementById(id);
  const {lang,wheel}=JSON.parse(by('wc-data').textContent);
  const [hide,left,pause,resume,again,reveal,paused,finished]=wheel.clock;
  const seconds=new Intl.NumberFormat(lang,{style:'unit',unit:'second',unitDisplay:'long'});
  const digits=new Intl.NumberFormat(lang,{minimumIntegerDigits:2});
  const make=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;return el};
  const btn=text=>{const b=make('button',text);b.type='button';return b};
  const screen=make('dialog'),body=make('div'),status=make('h2'),clock=make('div');
  const actions=make('div'),toggle=btn(pause),back=btn(reveal);
  screen.id='wc-countdown';status.id='wc-countdown-title';
  screen.setAttribute('aria-labelledby',status.id);
  status.setAttribute('role','status');
  clock.setAttribute('role','timer');clock.dir='ltr';
  toggle.autofocus=true;
  actions.append(toggle,back);body.append(status,clock,actions);screen.append(body);
  by('roulette').append(screen);

  let task,duration,deadline,remaining,running=false,owner=null;
  function paint(){
    clearTimeout(task);
    if(!screen.open)return;
    if(running)remaining=Math.max(0,deadline-performance.now());
    const whole=Math.ceil(remaining/1000);
    if(!whole)running=false;
    const label=!whole?finished:running?left:paused;
    if(status.textContent!==label)status.textContent=label;
    toggle.textContent=!whole?again:running?pause:resume;
    clock.textContent=digits.format(Math.floor(whole/60))+':'+digits.format(whole%60);
    clock.setAttribute('aria-label',seconds.format(whole));
    // Schedule the next visible change, accounting for background throttling.
    if(running)task=setTimeout(paint,remaining-(whole-1)*1000+8);
  }
  function run(){
    running=true;
    deadline=performance.now()+remaining;
    paint();
  }
  function begin(source,seconds){
    if(screen.open||!source.open)return;
    owner=source;
    duration=remaining=seconds*1000;
    screen.showModal();
    run();
  }
  toggle.onclick=()=>{
    if(!screen.open)return;
    if(running){
      remaining=Math.max(0,deadline-performance.now());
      running=false;paint();
    }else{
      if(!remaining)remaining=duration;
      run();
    }
  };
  back.onclick=()=>screen.close();
  screen.onkeydown=e=>{if(e.repeat&&(e.key===' '||e.key==='Enter'))e.preventDefault()};
  screen.onclose=()=>{
    if(screen.open)return;
    clearTimeout(task);
    owner=null;running=false;
    status.textContent=clock.textContent='';
    clock.removeAttribute('aria-label');
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&screen.open)paint()});
  for(const [host,position] of [[by('rp-award'),by('rp-round')],[by('rp-step'),by('rp-step-winner')]]){
    const row=make('div'),label=make('span',hide);
    row.className='wc-clock-choice';row.setAttribute('role','group');
    label.id=host.id+'-time';row.setAttribute('aria-labelledby',label.id);row.append(label);
    for(const length of [30,60]){
      const button=btn(seconds.format(length));
      button.setAttribute('aria-haspopup','dialog');
      button.setAttribute('aria-controls',screen.id);
      button.onclick=()=>begin(host,length);
      row.append(button);
    }
    position.after(row);
    host.addEventListener('close',()=>{if(owner===host&&!host.open&&screen.open)screen.close()});
  }
})();
