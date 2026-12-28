/* Live simulation. Replays reuse starting slots and seed only. */
(() => {
  'use strict';
  const {icon,lang}=window.RPick, ko=lang==='ko', paste=window.RPickPaste;
  const T=(k,e)=>ko?k:window.partyT(e), $=id=>document.getElementById('party-'+id);
  const roster=$('names'),canvas=$('canvas'),ctx=canvas.getContext('2d');
  // Keys stay local to the open page. Transfer only on an explicit action.
  const report=window.PartyReport,copy=JSON.parse($('report-copy').textContent);
  const seconds=new Intl.NumberFormat(lang,{style:'unit',unit:'second',unitDisplay:'short',maximumFractionDigits:4,minimumFractionDigits:2});
  const timeOf=s=>s>0&&s<.0001?'< '+seconds.format(.0001):seconds.format(s);
  const panel=document.createElement('div'),restore=document.createElement('button');
  panel.id='party-report';panel.hidden=true;$('finish').before(panel);
  restore.type='button';restore.id='party-restore';restore.textContent=copy.restore;restore.hidden=true;
  $('edit').append(restore);
  let rows=[],rowLabels=null,prior=null,info=null;
  function detail(node,text){
    const sub=document.createElement('small');sub.textContent=text;node.append(sub);
  }
  function action(title,click){
    const button=document.createElement('button');button.type='button';button.textContent=title;
    button.onclick=click;panel.append(button);return button;
  }
  function metric(label,value){
    const p=document.createElement('p'),b=document.createElement('bdi');
    p.textContent=label+' ';b.textContent=value;p.append(b);panel.append(p);
  }
  function send(route){
    if(!info||playing)return;
    const {names,teams}=info;
    try{
      sessionStorage.setItem('rp:'+route+':teams',JSON.stringify({names,teams,created:Date.now()}));
    }catch{setStatus(copy.blocked,true);return}
    location.assign(window.RPick.base+route+'/');
  }
  function afterRound(){
    panel.replaceChildren();
    if(!info){panel.hidden=true;return}
    if(mode==='bus'){
      const {next}=info;
      if(next.length)metric(copy.left.replace('{n}',next.length),'');
      if(window.RPRecords)action(window.RPRecords.label,()=>{
        // Simulation times are durations. The ledger's draw-time column is for wall-clock times only.
        window.RPRecords.send(round.arrivals.map(({entry,lane})=>[1,entry.name,'',round.config.teams[lane],0]));
      });
      if(next.length>=2)action(copy.next,()=>{
        prior={round,rows:rows.slice(),rowLabels,values:list.slice(),sample:!!roster.dataset.example,busAuto,
          renamed:renamed.has('bus'),bus:groups.bus.map(g=>({...g}))};
        rows=next.map(p=>p.row);rowLabels=next.map(p=>p.name);
        paste.replace(roster,next.map(p=>p.raw));
        update(true);
        if(problem())$('quotas').querySelector('input[type="number"]').focus();
        else $('start').focus();
      });
    }else if(mode==='market'){
      action(copy.bracket,()=>send('bracket-maker'));
      action(copy.jobs,()=>send('classroom-jobs'));
    }else{
      if(mode==='marble'){
        const {gained}=info;
        if(gained){
          const leaders=info.names.filter((_,i)=>info.change[i].rise===gained);
          const names=leaders.slice(0,2).map(name=>Array.from(name).length>18?Array.from(name).slice(0,17).join('')+'…':name);
          metric(copy.rise,'+'+gained+' · '+names.join(', ')+(leaders.length>2?' …':''));
        }
        else metric(copy.course.snow,info.snow);
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          // Resolve ties by finishing position. The first finisher is also
          // the focus when no one gained a place after the split.
          const index=info.change.findIndex(r=>r.rise===gained);
          const runner=round.arrivals[index].entry;
          const jump=Math.max(0,info.change[index].split-.6);
          const button=action(copy.course.highlight,()=>{
            if(playing||!round?.done||mode!=='marble')return;
            const saved=select.value;
            select.value=String(runner.id);
            play(true,{jump,saved,runner});
            $('start').focus({preventScroll:true});
          });
          button.id='party-highlight';
          const target=document.createElement('bdi');
          target.textContent=runner.name;
          button.append(target);
        }
      }else if(mode==='race')metric(copy.gap,timeOf(info.gap));
      else metric(copy.span,timeOf(info.span));
      if(round.winners&&window.RPRecords){
        const selected=round;
        const claim=action(window.RPRecords.label+' ('+selected.winners.toLocaleString(lang)+')',()=>{
          if(playing||round!==selected||!round.done)return;
          const rank=T('순위','Rank');
          window.RPRecords.send(ordered().slice(0,selected.winners).map(({entry},i)=>[1,entry.name,'',rank+' '+(i+1).toLocaleString(lang),0]));
        });
        claim.id='party-claim';
      }
      action(copy.useOrder,()=>send('presentation-order'));
    }
    panel.hidden=!panel.childElementCount;
  }
  restore.onclick=()=>{
    if(!prior||playing||mode!=='bus')return;
    const previous=prior;prior=null;
    rows=previous.rows;rowLabels=previous.rowLabels;groups.bus=previous.bus;busAuto=previous.busAuto;
    if(previous.renamed)renamed.add('bus');else renamed.delete('bus');
    paste.replace(roster,previous.values,previous.sample);
    update(true);round=previous.round;finish(true);$('replay').focus();
  };
  const modes=Array.from(document.querySelectorAll('[data-game]'));
  const palette=['#9885ff','#ff9573','#ffdb58','#6dddb3','#57aaff','#d49af8','#ff8ab3','#70d6ed'];
  const sample=T('민준 서연 지후 하윤 유진 수아 지민 도윤','Alex Mia Oliver Ella Jamie Noah Emma Liam').split(' ');
  const shops=T(['떡볶이','순대','튀김','어묵','호떡'],['Tteokbokki','Sundae','Tempura','Fish cake','Hotteok']);
  const rules={
    marble:['',T('도착 순서','Finish order'),T('레이스 시작','Start the race'),copy.course.help],
    bus:[T('결과 설정','Prizes'),T('탑승 명단','Passengers'),T('막차 출발','Start the bus'),T('정한 인원만큼 버스에 타면 추첨이 끝나요.','The draw ends when the seats fill up.')],
    market:[T('가게 설정','Stalls'),T('팀별 명단','Teams'),T('야시장 열기','Open the market'),T('같은 가게에 들어간 사람들이 한 팀이에요.','People at the same stall are a team.')],
    orbit:['',T('탈출 순서','Escape order'),T('탈출 시작','Start escape'),T('회전하는 틈으로 빠져나가세요.','Get through the rotating gap.')],
    race:['',T('도착 순서','Finish order'),T('레이스 시작','Start the race'),T('오리가 결승선을 통과하는 순서대로 줄을 서요.','Line up in the order the ducks finish.')]
  };
  const groups={
    bus:[{name:T('1등','1st'),n:1},{name:T('2등','2nd'),n:3}],
    market:shops.slice(0,3).map(name=>({name,n:1}))
  };
  const completed=new Map(), renamed=new Set();
  const entry=document.body.dataset.entry;
  const modeKey=()=>entry||(Object.hasOwn(rules,location.hash.slice(1))?location.hash.slice(1):'marble');
  for(const [key,symbol] of [['clear','trash-2'],['export','download']])$(key).insertAdjacentHTML('afterbegin',icon(symbol,15));
  $('input').querySelector('h2').insertAdjacentHTML('afterbegin',icon('users-round',18));
  let mode=modeKey(),list=[],round=null,preview=null,playing=false,speed=1,frame=0,remaining=0,last=0,audio=null,sound=true,copyTimer;
  let marketAuto=true,busAuto=true,shown=-1;
  let ring='escape';
  const survival=()=>mode==='orbit'&&ring==='survival';
  const ordered=()=>report.ordered(mode,round);
  // The host selects a cutoff before each race. Replays retain the original
  // selection and use the same finishing order, including survival mode.
  const cutLine=document.createElement('label'),cutTitle=document.createElement('span'),cut=document.createElement('select');
  cutLine.id='party-cut';cut.id='party-winners';
  cutLine.append(cutTitle,cut);$('edit').append(cutLine);
  const places=new Map();
  const ranked=()=>['marble','race','orbit'].includes(mode);
  cut.onchange=()=>{if(!playing)places.set(mode,Number(cut.value))};
  function winnerOptions(){
    cutLine.hidden=!ranked()||!playerCountOK();
    if(cutLine.hidden)return;
    cut.replaceChildren(new Option(copy.cut.off,'0'));
    for(let n=1;n<=list.length;n++)cut.add(new Option(n.toLocaleString(lang),String(n)));
    const count=places.get(mode)||0;
    cut.value=String(count<=list.length?count:0);
  }
  for(const [key,label] of [['escape',T('먼저 탈출','First out')],['survival',T('최후 생존','Last survivor')],['triple',T('다중 링','Triple ring')]]){
    const b=document.createElement('button');b.type='button';b.dataset.ring=key;b.textContent=label;
    b.onclick=()=>{if(playing||ring===key)return;ring=key;completed.delete('orbit');update()};
    $('rules').append(b);
  }
  const watch=document.createElement('label'),select=document.createElement('select');
  watch.id='party-watch';watch.hidden=true;
  const watchText=document.createElement('span');watchText.textContent=copy.course.watch;
  select.id='party-follow';select.setAttribute('aria-label',copy.course.watch);
  watch.append(watchText,select);$('status').before(watch);
  function cameraMenu(){
    watch.hidden=mode!=='marble';
    if(watch.hidden)return;
    const previous=Number(select.value);
    const options=[new Option(copy.course.auto,'-1')];
    if(playerCountOK()){
      list.forEach((name,id)=>options.push(new Option((rows[id]??id+1)+' · '+name,String(id))));
    }
    select.replaceChildren(...options);
    select.value=String(previous>=0&&previous<options.length-1&&select.dataset.filled?previous:-1);
    select.dataset.filled='1';
  }
  select.onchange=()=>{
    const obj=round||preview;
    if(mode!=='marble'||!obj)return;
    obj.follow=Number(select.value);
    if(!playing)paint(obj);
  };
  const downloads=document.createElement('div'),excel=document.createElement('button');
  downloads.className='party-downloads';
  excel.type='button';excel.id='party-excel';excel.disabled=true;excel.textContent='Excel';
  $('export').before(downloads);downloads.append(excel,$('export'));
  excel.onclick=()=>{
    if(!round||playing||!round.done)return;
    try{
      PickWorkbook.download(report.workbook(exportRows(),!!groups[mode]||!!round.winners,lang==='ar'),'randomly-pick-'+mode);
    }catch{setStatus(copy.fail,true)}
  };
  const playerCountOK=()=>list.length>=2&&list.length<=60;
  const data=()=>groups[mode]||[];
  const sum=()=>data().reduce((a,g)=>a+g.n,0);
  const maxGroups=()=>Math.min(mode==='market'?5:60,Math.max(mode==='market'?2:1,list.length));
  function problem(){
    if(!playerCountOK())return T('참가자는 2~60명으로 맞춰 주세요.','Enter 2 to 60 names.');
    if(data().some(g=>!g.name.trim()))return T('결과 이름을 입력하세요.','Enter a name for each group.');
    if(data().some(g=>!Number.isInteger(g.n)||g.n<1))return T('인원은 1명 이상으로 입력하세요.','Use a positive whole number.');
    if(sum()>list.length)return T('배정 인원이 명단보다 많아요.','Too many seats for this list.');
    if(mode==='market'&&sum()!==list.length)return T('가게 정원의 합을 명단 인원과 맞춰 주세요.','Match the total to your list.');
    return '';
  }
  function balance(){
    const a=groups.market;
    a.forEach((g,i)=>g.n=Math.floor(list.length/a.length)+(i<list.length%a.length?1:0));
  }
  function setupQuotaPaste(){
    const t=copy.quota;
    const element=(tag,value='')=>{const el=document.createElement(tag);el.textContent=value;return el};
    const help=element('p',t.tableHint);
    help.id='party-quota-help';
    $('quotas').before(help);
    const modal=element('dialog'),title=element('h2'),items=element('dl'),note=element('p'),actions=element('div');
    const cancel=element('button',t.cancel),apply=element('button',t.apply);
    apply.type=cancel.type='button';
    modal.id='party-quota-review';title.id='party-quota-heading';
    modal.setAttribute('aria-labelledby',title.id);
    modal.dataset.clarityMask='true';modal.dir=lang==='ar'?'rtl':'ltr';
    actions.append(cancel,apply);modal.append(title,items,note,actions);document.body.append(modal);
    let draft=null;
    modal.onclose=()=>{if(!modal.open){draft=null;items.replaceChildren();note.textContent=''}};
    cancel.onclick=()=>modal.close();
    apply.onclick=()=>{
      if(!draft||draft.mode!==mode||playing||!modal.open)return;
      groups[mode]=draft.values;
      if(mode==='market')marketAuto=false;else busAuto=false;
      renamed.add(mode);
      modal.close();quotaUI();invalidate();
      $('quotas').querySelector('input')?.focus();
    };
    $('quotas').addEventListener('paste',e=>{
      const raw=e.clipboardData?.getData('text/plain');
      if(playing||e.defaultPrevented||!raw?.includes('\t')||!groups[mode])return;
      e.preventDefault();
      const {items:rows=[],error}=window.PickQuantities(paste.rows(raw),t,60);
      const total=rows.reduce((n,row)=>n+row.count,0),min=mode==='market'?2:1;
      const message=error?(error==='same'?t.same:t.check):
        !playerCountOK()?problem():
        rows.length<min||rows.length>maxGroups()?rules[mode][0]+' · '+min+'–'+maxGroups():
        rows.some(r=>r.label.length>24)?t.label+' · 1–24':
        total>list.length?T('배정 인원이 명단보다 많아요.','Too many seats for this list.'):
        mode==='market'&&total!==list.length?T('가게 정원의 합을 명단 인원과 맞춰 주세요.','Match the total to your list.'):'';
      draft=message?null:{mode,values:rows.map(({label,count})=>({name:label,n:count}))};
      title.textContent=rules[mode][0];
      items.replaceChildren();
      for(const {label,count} of rows){
        const dt=element('dt',label);dt.dir='auto';
        items.append(dt,element('dd',count.toLocaleString(lang)));
      }
      items.hidden=!rows.length;
      note.textContent=message||T('총 '+total+'명 / 참가자 '+list.length+'명',total+' of '+list.length+' participants');
      apply.hidden=!!message;
      modal.showModal();items.scrollTop=0;
    });
  }
  if(!entry||groups[mode])setupQuotaPaste();
  function quotaUI(){
    $('option').hidden=!groups[mode];$('all').hidden=!!groups[mode]||mode==='orbit';
    $('rules').hidden=mode!=='orbit';
    for(const b of $('rules').children)b.setAttribute('aria-pressed',String(b.dataset.ring===ring));
    if(!groups[mode])return;
    $('label').textContent=rules[mode][0];$('equal').hidden=mode!=='market';
    $('count').textContent=data().length;
    $('quotas').replaceChildren();
    data().forEach((g,i)=>{
      const row=document.createElement('div'),name=document.createElement('input'),num=document.createElement('input');
      const unit=document.createElement('span');
      name.type='text';name.value=g.name;name.maxLength=24;name.autocomplete='off';
      name.setAttribute('aria-label',T('결과 이름 ','Group name ')+(i+1));
      num.type='number';num.min=1;num.max=60;num.value=g.n;
      num.setAttribute('aria-label',T('인원 ','Capacity ')+(i+1));
      unit.textContent=T('명','');
      name.oninput=()=>{renamed.add(mode);g.name=name.value;invalidate()};
      num.oninput=()=>{
        g.n=Number(num.value);
        if(mode==='market')marketAuto=false;else busAuto=false;
        invalidate();
      };
      row.append(name,num,unit);$('quotas').append(row);
    });
  }
  function resizeGroups(offset){
    const a=data();
    if(playing||!a)return;
    if(offset<0){if(a.length>(mode==='market'?2:1))a.pop()}
    else if(a.length<maxGroups()){
      a.push({name:mode==='market'?shops[a.length]:T((a.length+1)+'등','Prize '+(a.length+1)),n:1});
    }
    if(mode==='market'){marketAuto=true;balance()}else busAuto=false;
    quotaUI();invalidate();$('quotas').scrollTop=$('quotas').scrollHeight;
  }
  function make(real,previous){
    const players=(rowLabels||report.labels(list,rows)).map((name,id)=>({id,name,row:rows[id],raw:list[id],color:palette[id%palette.length]}));
    // Only starting slots and forces are randomized. The result list starts empty.
    const config=previous||{entries:real?RLTRandom.shuffle(players):players,
      count:mode==='market'?data().length:mode==='bus'?sum():list.length,
      teams:data().map(g=>g.name.trim()),capacities:data().map(g=>g.n),
      lang,ring,course:copy.course,seed:real?RLTRandom.uint32():82};
    const simulation=window.PartyGames[mode](config);
    simulation.config=config;
    if(mode==='marble')simulation.follow=Number(select.value);
    return simulation;
  }

  function paint(obj,time){
    ctx.save();ctx.setTransform(2,0,0,2,0,0);
    try{
      ctx.clearRect(0,0,800,640);
      if(obj)obj.draw(ctx);
      else {
        ctx.fillStyle='#eeeeff';ctx.fillRect(0,0,800,640);ctx.textAlign='center';
        ctx.font='750 34px "Pretendard Variable", sans-serif';ctx.fillStyle='#443c9a';
        ctx.fillText(playerCountOK()?T('결과 설정을 확인해 주세요','Check your settings'):T('명단을 입력해 주세요','Enter your names'),400,313);
        ctx.font='500 22px "Pretendard Variable", sans-serif';
        ctx.fillText(problem(),400,360);
      }
    }finally{ctx.restore()}
  }
  function setStatus(text,warn=false){$('status').textContent=text;$('status').classList.toggle('warn',warn)}
  function tone(freq,delay=0){
    if(!sound)return;
    try{
      audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});
      const t=audio.currentTime+delay,g=audio.createGain(),osc=audio.createOscillator();
      osc.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.23);
      osc.connect(g);g.connect(audio.destination);osc.start(t);osc.stop(t+.26);
    }catch{}
  }
  function soundUI(){
    $('sound').innerHTML=icon(sound?'volume-2':'volume-x');
    $('sound').setAttribute('aria-pressed',String(sound));
  }
  function controls(){
    clearCopy();
    cut.disabled=playing;cutTitle.textContent=round&&!playing?copy.cut.next:copy.cut.label;
    for(const el of [...modes,...$('rules').children,roster,$('clear'),$('example'),$('equal'),...$('quotas').querySelectorAll('input')])el.disabled=playing;
    $('minus').disabled=playing||data().length<=(mode==='market'?2:1);
    $('plus').disabled=playing||data().length>=maxGroups();
    $('start').disabled=!!problem();
    $('start').innerHTML=icon(playing?'arrow-right':'play',19)+'<span></span>';
    $('start').lastChild.textContent=playing?T('결과 바로 보기','Skip to results'):round?T('새로 뽑기','New draw'):rules[mode][2];
    restore.hidden=playing||mode!=='bus'||!prior;
    $('progress').hidden=!playing;
    $('replay').disabled=playing;excel.disabled=$('export').disabled=!round||playing;
    $('finish').hidden=!round||playing;
  }
  function emptyResults(){
    info=null;panel.hidden=true;panel.replaceChildren();
    $('results').innerHTML='<div class="party-empty">'+icon('trophy',38)+'<span></span></div>';
    $('results').querySelector('span').textContent=playing?T('첫 도착을 기다리는 중','Waiting for the first finish'):T('아직 결과가 없어요.','No results yet.');
  }
  function update(keepRows=false){
    if(playing)return;
    forgetPaste();
    previousInput={value:roster.value,sheet:roster.dataset.sheet==='1',example:roster.dataset.example==='1'};
    const current=paste.entries(roster);
    const changed=current.length!==list.length||current.some((name,i)=>name!==list[i]);
    if(changed)completed.clear();
    if(changed&&keepRows!==true){prior=null;rowLabels=null;rows=current.map((_,i)=>i+1)}
    list=current;
    if(changed&&playerCountOK()){
      if(marketAuto){
        if(groups.market.length>list.length)groups.market.length=list.length;
        balance();
      }
      if(busAuto)groups.bus[1].n=Math.min(3,list.length-1);
    }
    $('n').textContent=list.length;
    $('hint').textContent=roster.dataset.example?T('예시 명단 · 붙여넣으면 교체돼요.','Sample list · Paste to replace.'):T('2~60명 · 한 칸에 한 명씩','2–60 names · One per cell');
    $('hint').classList.toggle('warn',!playerCountOK()&&list.length>0);
    $('example').hidden=!!list.length;
    $('result-title').textContent=survival()?T('생존 순위','Survival order'):rules[mode][1];
    if(!entry)for(const btn of modes)btn.setAttribute('aria-pressed',String(btn.dataset.game===mode));
    const title=modes.find(b=>b.dataset.game===mode).querySelector('span');
    canvas.setAttribute('aria-label',[title.firstChild.textContent,title.querySelector('small')?.textContent].filter(Boolean).join(' · '));
    document.body.dataset.mode=mode;
    if(changed)select.value='-1';
    cameraMenu();quotaUI();winnerOptions();
    if(completed.has(mode)){round=completed.get(mode);finish(true);return}
    invalidate();
  }
  function invalidate(){
    forgetPaste();
    completed.delete(mode);round=null;controls();emptyResults();
    const error=problem();
    $('sum').textContent=error||T('총 '+sum()+'명 / 참가자 '+list.length+'명',sum()+' of '+list.length+' participants');
    $('sum').classList.toggle('warn',!!error);
    preview=error?null:make(false);paint(preview);
    setStatus(error||rules[mode][3],!!error);
  }
  function results(){
    const {arrivals,config}=round;
    if(mode==='market')return report.labels(config.teams).map((name,i)=>[name,arrivals.filter(a=>a.lane===i).map(v=>v.entry.name).join(', ')||'—']);
    const offset=survival()?config.entries.length-arrivals.length:0;
    return ordered().map(({entry,lane},i)=>[mode==='bus'?config.teams[lane]:String(offset+i+1),entry.name]);
  }
  function displayResults(){
    const container=$('results'),pos=container.scrollTop;
    container.replaceChildren();
    const order=ordered();
    for(const [i,[rank,name]] of results().entries()){
      const row=document.createElement('div');row.className='party-row';
      const position=document.createElement('b'),text=document.createElement('span');
      position.textContent=rank;position.dir='auto';text.textContent=name;text.dir='auto';
      if(mode==='market'){
        const filled=order.filter(a=>a.lane===i).length;
        position.textContent+=' · '+filled+'/'+round.config.capacities[i];
      }else{
        detail(text,timeOf(order[i].time));
        if(info?.change){
          const {half,rise,snow,split}=info.change[i];
          detail(text,copy.half+' '+half+(rise?' ('+(rise>0?'+':'')+rise+')':'')+' · '+copy.course.snow+' '+snow);
          if(mode==='marble')detail(text,copy.course.second+' '+timeOf(order[i].time-split));
        }
      }
      if(round.winners&&ranked()&&Number(rank)<=round.winners){
        row.classList.add('party-qualified');
        const flag=document.createElement('small');flag.textContent=copy.cut.winner;
        row.append(position,text,flag);
      }else row.append(position,text);
      container.append(row);
    }
    container.scrollTop=pos;
  }
  // Publish only the mode key. Never expose the roster, prizes, results or seed.
  function trackRound(action){
    document.dispatchEvent(new CustomEvent('rp:round',{detail:{action,mode}}));
  }
  let replaying=false,highlight=null;
  function finish(restoring=false){
    cancelAnimationFrame(frame);playing=false;paint(round);
    if(highlight){
      if(select.value===String(highlight.runner.id))select.value=highlight.saved;
      highlight=null;
    }
    info=report.summary(mode,round);
    completed.set(mode,round);controls();displayResults();afterRound();$('results').scrollTop=0;
    $('sum').textContent=T('총 '+sum()+'명 / 참가자 '+list.length+'명',sum()+' of '+list.length+' participants');
    $('sum').classList.remove('warn');
    setStatus(T('순위를 기록했어요. 다시 보기로 경기를 확인하세요.','Finished. Replay to see the same round.'));
    if(restoring)return;
    if(!replaying)trackRound('complete');
    [523,659,784,1047].forEach((f,i)=>tone(f,i*.095));
    if(innerWidth<=950)$('output').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    if(modeKey()!==mode)history.replaceState(null,'','#'+mode);
  }
  function runSteps(n){
    for(let i=0;i<n&&!round.done;i++){
      round.step();
      if(round.time>45){
        playing=false;round=null;controls();emptyResults();setStatus(T('경기가 중단됐어요. 다시 시작해 주세요.','Round interrupted. Please restart.'),true);return;
      }
    }
    if(round.done){finish();return}
    paint(round);$('progress').value=round.progress;
    if(shown!==round.arrivals.length&&round.arrivals.length){
      shown=round.arrivals.length;displayResults();tone(470+shown%5*75);
    }
  }
  function skip(){cancelAnimationFrame(frame);runSteps(5500)}
  function tick(ts){
    if(!playing)return;
    if(highlight&&round.time<highlight.jump){
      // Keep the original fixed physics step while seeking. Yield each
      // frame so a full roster cannot block the skip control.
      const until=performance.now()+9;
      do{round.step()}while(round.time<highlight.jump&&!round.done&&performance.now()<until);
      last=performance.now();
      if(round.done){finish();return}
      if(round.time<highlight.jump){frame=requestAnimationFrame(tick);return}
      paint(round);frame=requestAnimationFrame(tick);return;
    }
    remaining+=Math.min(250,Math.max(0,ts-last))*.12*speed;last=ts;
    const steps=Math.floor(remaining);remaining-=steps;
    if(steps)runSteps(steps);
    if(playing)frame=requestAnimationFrame(tick);
  }
  function play(replay=false,clip=null){
    if(playing||problem())return;
    forgetPaste();
    highlight=clip;
    const selected=replay?round.winners:ranked()?Number(cut.value):0;
    round=make(true,replay?round.config:null);
    round.winners=selected;completed.delete(mode);shown=0;
    playing=true;remaining=0;last=performance.now();$('progress').value=0;
    controls();emptyResults();if(!highlight)paint(round);
    replaying=replay;
    trackRound(replay?'replay':'start');
    setStatus(T('경기 중 · 도착하는 순간 결과가 기록돼요.','Live · Results appear as players finish.'));
    if(highlight)setStatus(copy.course.highlight+' · '+highlight.runner.name);
    else{tone(392);tone(523,.1)}
    if(innerWidth<=950)canvas.scrollIntoView({block:'start'});
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){skip();return}
    frame=requestAnimationFrame(tick);
  }
  function change(next){
    if(playing||next===mode)return;
    mode=next;history.replaceState(null,'','#'+mode);document.querySelectorAll('#rp-languages a').forEach(a=>a.hash=mode);update();
  }
  function exportRows(){
    const header=[T('순위','Rank'),T('이름','Name'),T('도착 시간(초)','Time (s)')];
    if(groups[mode])header.splice(1,0,T('결과','Group'));
    if(round.winners)header.splice(2,0,copy.cut.winner);
    header.push(copy.row);
    if(mode==='marble')header.push(copy.half,copy.course.mid+' (s)',copy.course.second+' (s)',copy.course.snow);
    return [header,...ordered().map(({entry,time,lane},i)=>{
      const row=[String(i+1),entry.raw,time.toFixed(4),entry.row];
      if(mode==='marble'){
        const {half,split,snow}=info.change[i];
        row.push(half,split.toFixed(4),(time-split).toFixed(4),snow);
      }
      if(groups[mode])row.splice(1,0,round.config.teams[lane]);
      if(round.winners)row.splice(2,0,i<round.winners?copy.cut.winner:'');
      return row;
    })];
  }
  window.render_game_to_text=()=>{
    const obj=round||preview;
    return JSON.stringify({mode,ring,playing,coordinateSystem:'origin upper left, +x right, +y down, 800x640',
      time:obj?.time,progress:obj?.progress,hits:obj?.hits,
      course:mode==='marble'&&obj?{cameraTop:obj.camera,followId:obj.follow,finishY:obj.end,halfwayY:obj.mid,
        ...obj.obstacles(),velocity:obj.bodies.map(b=>[b.entry.id,b.vx,b.vy,b.snow])}:undefined,
      arrivals:obj?.arrivals.map(v=>[v.entry.id,v.time,v.lane]),
      bodies:obj?.bodies?.map(v=>[v.entry?.id,v.x,v.y])});
  };
  window.advanceTime=ms=>{if(playing&&Number.isFinite(ms)&&ms>=0){runSteps(Math.round(ms*.12));last=performance.now()}};


  $('export').onclick=()=>{
    if(!round||playing)return;
    const rows=exportRows().map(r=>r.map(report.encode).join(',')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',rows],{type:'text/csv;charset=utf-8'}));a.download='randomly-pick-'+mode+'-'+Date.now()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };
  const copyHelp=document.createElement('label'),manual=document.createElement('textarea');
  copyHelp.id='party-copy-help';copyHelp.hidden=true;
  manual.id='party-manual-copy';manual.dir='auto';manual.readOnly=true;
  manual.dataset.clarityMask='true';
  copyHelp.append(copy.copyPrompt,manual);
  $('finish').after(copyHelp);
  let copyVersion=0;
  function clearCopy(){
    copyVersion++;
    clearTimeout(copyTimer);
    $('copy').textContent=T('결과 복사','Copy results');
    manual.value='';copyHelp.hidden=true;
  }
  manual.onblur=clearCopy;
  manual.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();$('copy').focus()}
  };
  $('copy').onclick=async()=>{
    if(!round?.done||playing)return;
    clearCopy();
    const table=results();
    if(round.winners)table.forEach((row,i)=>row.push(i<round.winners?copy.cut.winner:''));
    const version=copyVersion,value=report.clipboard(table);
    try{
      await navigator.clipboard.writeText(value);
      if(version!==copyVersion)return;
      $('copy').textContent=T('복사 완료','Copied');
      copyTimer=setTimeout(clearCopy,1800);
    }catch{
      if(version!==copyVersion)return;
      manual.value=value;
      copyHelp.hidden=false;
      manual.focus();manual.select();
    }
  };
  if(!entry)for(const b of modes)b.onclick=()=>change(b.dataset.game);
  if(!entry)window.addEventListener('hashchange',()=>change(modeKey()));
  $('start').onclick=()=>playing?skip():play();
  $('replay').onclick=()=>play(true);
  $('speed').onclick=()=>{speed=speed===1?2:speed===2?3:speed===3?0.5:1;$('speed').textContent=speed+'×'};
  $('sound').onclick=()=>{sound=!sound;soundUI();tone(480)};
  $('minus').onclick=()=>resizeGroups(-1);$('plus').onclick=()=>resizeGroups(1);
  $('equal').onclick=()=>{marketAuto=true;balance();quotaUI();invalidate()};
  $('example').onclick=()=>{paste.replace(roster,sample,true);update();roster.focus();roster.select()};
  $('clear').onclick=()=>{
    if(!roster.dataset.example&&list.length>1&&!confirm(T('명단을 모두 지울까요?','Clear the entire list?')))return;
    roster.value='';delete roster.dataset.example;delete roster.dataset.sheet;update();roster.focus();
  };
  const onPaste=paste.bind(roster,$('paste'));
  document.addEventListener('paste',e=>{
    if(playing||e.defaultPrevented||e.target.isContentEditable||e.target.closest('input,textarea,select,dialog'))return;
    roster.setSelectionRange(roster.value.length,roster.value.length);onPaste(e);
  });
  // The result object contains the finished simulation. Restore it by
  // reference in this tab, never by launching a replacement race.
  const undoPaste=document.createElement('button');
  undoPaste.type='button';undoPaste.id='party-undo-paste';
  undoPaste.textContent=copy.undoPaste;
  undoPaste.setAttribute('aria-controls',roster.id);
  undoPaste.setAttribute('aria-keyshortcuts','Control+Z Meta+Z');
  let previousInput=null,checkpoint=null;
  function forgetPaste(){
    checkpoint=null;
    undoPaste.remove();
  }
  function capture(){
    return {
      input:previousInput,list,rows,rowLabels,prior,follow:select.value,
      bus:groups.bus.map(g=>({...g})),market:groups.market.map(g=>({...g})),
      results:new Map(completed)
    };
  }
  undoPaste.onclick=()=>{
    if(!checkpoint||playing)return;
    const saved=checkpoint;
    forgetPaste();
    roster.value=saved.input.value;
    for(const key of ['sheet','example']){
      if(saved.input[key])roster.dataset[key]='1';else delete roster.dataset[key];
    }
    list=saved.list;rows=saved.rows;rowLabels=saved.rowLabels;prior=saved.prior;
    groups.bus=saved.bus;groups.market=saved.market;
    completed.clear();
    saved.results.forEach((result,key)=>completed.set(key,result));
    update(true);
    if(mode==='marble'){
      select.value=saved.follow;
      select.onchange();
    }
    roster.focus({preventScroll:true});
    roster.setSelectionRange(roster.value.length,roster.value.length);
  };
  roster.addEventListener('keydown',event=>{
    if(!checkpoint||event.defaultPrevented||event.isComposing||event.altKey||event.shiftKey||event.repeat)return;
    if((event.ctrlKey||event.metaKey)&&event.code==='KeyZ'){
      event.preventDefault();
      undoPaste.click();
    }
  });
  roster.addEventListener('input',event=>{
    const saved=event.inputType==='insertFromPaste'&&previousInput&&previousInput.value!==roster.value&&
      (completed.size||!previousInput.example&&list.length)?capture():null;
    update();
    if(saved){
      checkpoint=saved;
      roster.after(undoPaste);
    }
  });
  // Restore only a finished round from an intentional same-tab locale change.
  // No random draws are made here. A subsequent new race always starts fresh.
  const marks=game=>game.arrivals.map(a=>[a.entry.id,a.lane??null,a.time]);
  function saveFinish(){
    if(!round?.done||playing)return null;
    return {mode,seed:round.config.seed,slots:round.config.entries.map(e=>e.id),
      results:marks(round),winners:round.winners||0,follow:Number(select.value),
      rows,rowLabels,sample:!!roster.dataset.example};
  }
  function recoverFinish(saved){
    if(!saved||saved.mode!==mode||problem())return;
    const {seed,slots,results,winners,follow}=saved,n=list.length;
    if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||
       !Array.isArray(slots)||slots.length!==n||new Set(slots).size!==n||
       !slots.every(i=>Number.isInteger(i)&&i>=0&&i<n)||
       !Number.isInteger(winners)||winners<0||winners>(ranked()?n:0)||
       !Array.isArray(results)||!Array.isArray(saved.rows)||saved.rows.length!==n||
       !saved.rows.every(i=>Number.isInteger(i)&&i>0&&i<=60))return;
    const labels=saved.rowLabels||report.labels(list,saved.rows);
    if(!Array.isArray(labels)||labels.length!==n||!labels.every((s,i)=>s===list[i]||s==='#'+saved.rows[i]+' · '+list[i]))return;
    const entries=slots.map(id=>({id,name:labels[id],row:saved.rows[id],raw:list[id],color:palette[id%palette.length]}));
    const game=make(false,{...preview.config,entries,seed});
    for(let i=0;i<5500&&!game.done;i++)game.step();
    if(!game.done||JSON.stringify(marks(game))!==JSON.stringify(results))return;
    rows=saved.rows;rowLabels=saved.rowLabels||null;
    if(mode==='marble'&&Number.isInteger(follow)&&follow>=0&&follow<n){
      select.value=String(follow);game.follow=follow;
    }
    game.winners=winners;
    round=game;finish(true);
  }
  // Same-tab language changes keep a user's list off the URL.
  for(const a of document.querySelectorAll('#rp-languages a, .party-modes a, .draw-links a, .rp-header a[href$="/party/"]'))a.addEventListener('click',e=>{
    if(playing && a.closest('.party-modes,#rp-languages')){e.preventDefault();return}
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(a.origin!==location.origin||!copy.routes.includes(a.pathname.split('/').filter(Boolean).at(-1)))return;
    const locale=a.closest('#rp-languages'),finished=locale?saveFinish():null;
    try{sessionStorage.setItem('rp:party',JSON.stringify({created:Date.now(),path:a.pathname,
      finished,places:Object.fromEntries(places),ring,speed,sound,busAuto,marketAuto,bus:busAuto&&!renamed.has('bus')?null:groups.bus,market:marketAuto&&!renamed.has('market')?null:groups.market,names:roster.dataset.example&&!finished?null:list}))}catch{
      if(locale&&(finished||!roster.dataset.example)){
        e.preventDefault();setStatus(copy.blocked,true);
      }
    }
  });
  let initial=null,finished=null;
  try{
    const value=sessionStorage.getItem('rp:party');sessionStorage.removeItem('rp:party');
    if(value){
      const saved=JSON.parse(value);
      const {names,created,ring:rule}=saved;
      const age=Date.now()-created;
      if(!(age>=0&&age<90000)||saved.path&&saved.path!==location.pathname)throw Error('Expired handoff');
      if(saved.path===location.pathname){
        finished=saved.finished;
        for(const key of ['marble','race','orbit']){
          const value=saved.places?.[key];
          if(Number.isInteger(value)&&value>=0&&value<=60)places.set(key,value);
        }
      }
      if([.5,1,2,3].includes(saved.speed)){$('speed').textContent=saved.speed+'×';speed=saved.speed}
      if(typeof saved.sound==='boolean')sound=saved.sound;
      for(const key of ['market','bus']){
        const rows=saved[key];
        if(!Array.isArray(rows)||!rows.length||rows.length>(key==='market'?5:60))continue;
        if(!rows.every(g=>typeof g?.name==='string'&&Number.isInteger(g.n)&&g.n>0&&g.n<=60))continue;
        groups[key]=rows;renamed.add(key);
        if(key==='market')marketAuto=saved.marketAuto===true;else busAuto=saved.busAuto===true&&rows.length===2;
      }
      if(['escape','triple','survival'].includes(rule))ring=rule;
      if(Array.isArray(names)&&names.every(x=>typeof x==='string'))initial=names;
    }
  }catch{}
  paste.replace(roster,initial||sample,!initial||finished?.sample===true);
  soundUI();update();
  if(initial&&finished)recoverFinish(finished);
  window.addEventListener('load',()=>{if(!playing&&!round)paint(preview)});
  document.fonts.ready.then(()=>{if(!playing&&!round)paint(preview,0)});
})();
