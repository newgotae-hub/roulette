/* Shared navigation for the localized tools, guides and information pages. */
(() => {
  'use strict';
  const page = document.body.dataset.rpPage;
  const langs = {ko:'한국어',en:'English',ja:'日本語','zh-cn':'简体中文','zh-tw':'繁體中文',es:'Español',fr:'Français',de:'Deutsch','pt-br':'Português',hi:'हिन्दी',ar:'العربية',ru:'Русский',id:'Indonesia',it:'Italiano',tr:'Türkçe',vi:'Tiếng Việt',th:'ไทย',nl:'Nederlands'};
  const lang = Object.hasOwn(langs, location.pathname.split('/')[1]) ? location.pathname.split('/')[1] : 'ko';
  const base = lang==='ko'?'/':'/'+lang+'/';
  const byId = id=>document.getElementById(id);
  const icon=(name,size=20)=>'<svg class="rp-icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="/assets/rp-icons.svg#'+name+'"/></svg>';
  const tools=['roulette','luckydraw','ladder','team-generator','coinflip','dice','games'];
  const symbols=['loader-pinwheel','circle-dot-dashed','waypoints','users-round','coins','dices','gamepad-2'];
  const labels={
    ko:'룰렛|번호 추첨|사다리|팀 나누기|동전|주사위|게임',en:'Wheel|Numbers|Ladder|Teams|Coin|Dice|Games',
    ja:'ルーレット|番号抽選|あみだくじ|チーム|コイン|サイコロ|ゲーム','zh-cn':'转盘|抽号|梯子|分组|抛硬币|骰子|游戏','zh-tw':'轉盤|抽號|梯子|分組|擲銅板|骰子|遊戲',
    es:'Ruleta|Números|Escalera|Equipos|Moneda|Dados|Juegos',fr:'Roue|Numéros|Échelle|Équipes|Pièce|Dés|Jeux',de:'Glücksrad|Zahlen|Leiter|Teams|Münze|Würfel|Spiele',
    'pt-br':'Roleta|Números|Escada|Equipes|Moeda|Dados|Jogos',hi:'पहिया|नंबर|सीढ़ी|टीम|सिक्का|पासा|खेल',ar:'العجلة|أرقام|السلم|فرق|عملة|نرد|ألعاب',
    ru:'Колесо|Числа|Лестница|Команды|Монета|Кости|Игры',id:'Roda|Angka|Tangga|Tim|Koin|Dadu|Gim',it:'Ruota|Numeri|Scala|Squadre|Moneta|Dadi|Giochi',tr:'Çark|Sayılar|Merdiven|Takımlar|Para|Zar|Oyunlar',vi:'Vòng quay|Số|Thang|Chia đội|Đồng xu|Xúc xắc|Trò chơi',th:'วงล้อ|ตัวเลข|บันได|ทีม|เหรียญ|ลูกเต๋า|เกม',nl:'Rad|Nummers|Ladder|Teams|Munt|Dobbelsteen|Spellen'
  };
  const names=labels[lang].split('|');
  const partyNames={ko:'뽑기 게임',en:'Party draws',ja:'抽選ゲーム','zh-cn':'抽奖游戏','zh-tw':'抽獎遊戲',es:'Sorteos',fr:'Tirages',de:'Losspiele','pt-br':'Sorteios',hi:'ड्रॉ गेम',ar:'ألعاب السحب',ru:'Розыгрыши',id:'Undian',tr:'Çekilişler',it:'Estrazioni',vi:'Bốc thăm',th:'เกมจับฉลาก',nl:'Lotingen'};
  tools.splice(2,0,'party');symbols.splice(2,0,'party-popper');names.splice(2,0,partyNames[lang]);
  // Naver impressions, 30 days through 2026-12-24. Keep names in their
  // original order for tools that use them outside the header.
  tools.push('seating-chart');symbols.push('rows-3');names.push({"ko":"자리 배치","en":"Seating","ja":"席替え","zh-cn":"排座位","zh-tw":"排座位","es":"Asientos","pt-br":"Lugares","de":"Sitzplan","fr":"Places","it":"Posti","nl":"Zitplan","ar":"المقاعد","hi":"बैठक क्रम","ru":"Рассадка","id":"Denah kelas","tr":"Oturma planı","vi":"Xếp chỗ","th":"จัดที่นั่ง"}[lang]);
  tools.push('bracket-maker');symbols.push('trophy');names.push({"ko":"대진표","en":"Bracket","ja":"対戦表","zh-cn":"对阵表","zh-tw":"對戰表","es":"Torneo","pt-br":"Chaves","fr":"Tournoi","de":"Turnier","it":"Torneo","nl":"Toernooi","ru":"Турнир","ar":"البطولة","hi":"टूर्नामेंट","id":"Bagan","tr":"Turnuva","vi":"Sơ đồ đấu","th":"สายแข่ง"}[lang]);
  tools.push('round-robin');symbols.push('rows-3');names.push({"ko":"리그전","en":"League","ja":"リーグ戦","zh-cn":"循环赛","zh-tw":"循環賽","es":"Liga","fr":"Championnat","pt-br":"Liga","de":"Liga","it":"Girone","nl":"Competitie","ru":"Лига","ar":"الدوري","hi":"लीग","id":"Liga","tr":"Lig","vi":"Vòng tròn","th":"ลีก"}[lang]);
  tools.push('bingo-card-generator');symbols.push('dices');names.push({"ko":"빙고","en":"Bingo","ja":"ビンゴ","zh-cn":"宾果","zh-tw":"賓果","es":"Bingo","fr":"Bingo","pt-br":"Bingo","de":"Bingo","it":"Bingo","nl":"Bingo","ru":"Бинго","hi":"बिंगो","ar":"بينغو","id":"Bingo","tr":"Bingo","vi":"Bingo","th":"บิงโก"}[lang]);
  tools.push('presentation-order');symbols.push('timer');names.push({"ko":"발표 순서","en":"Talk order","ja":"発表順","zh-cn":"发言顺序","zh-tw":"發表順序","es":"Exposiciones","fr":"Exposés","pt-br":"Apresentações","de":"Vorträge","it":"Presentazioni","nl":"Presentaties","ru":"Выступления","hi":"प्रस्तुति क्रम","ar":"ترتيب العروض","id":"Urutan presentasi","tr":"Sunum sırası","vi":"Lượt trình bày","th":"ลำดับนำเสนอ"}[lang]);
  tools.push('weighted-wheel');symbols.push('loader-pinwheel');names.push({"ko":"확률 룰렛","en":"Weighted wheel","ja":"確率ルーレット","zh-cn":"概率转盘","zh-tw":"機率轉盤","es":"Ruleta con pesos","fr":"Roue pondérée","pt-br":"Roleta com pesos","de":"Gewichtetes Rad","it":"Ruota ponderata","nl":"Gewogen rad","ru":"Колесо с весами","hi":"भार वाला पहिया","ar":"عجلة مرجّحة","id":"Roda berbobot","tr":"Ağırlıklı çark","vi":"Vòng quay có trọng số","th":"วงล้อถ่วงน้ำหนัก"}[lang]);
  tools.push('classroom-jobs');symbols.push('clipboard-list');names.push({"ko":"당번표","en":"Classroom jobs","ja":"当番表","zh-cn":"值日表","zh-tw":"值日表","es":"Tareas de clase","fr":"Services de classe","de":"Klassendienste","pt-br":"Tarefas da turma","hi":"कक्षा की ड्यूटी","ar":"مهام الصف","ru":"Дежурства","id":"Piket kelas","tr":"Sınıf nöbeti","it":"Incarichi","vi":"Trực nhật","th":"เวรประจำวัน","nl":"Klassendienst"}[lang]);
  tools.push('group-stage');symbols.push('waypoints');names.push({"ko":"조별 리그","en":"Group stage","ja":"予選リーグ","zh-cn":"小组赛","zh-tw":"分組賽","es":"Fase de grupos","fr":"Phase de groupes","de":"Gruppenphase","pt-br":"Fase de grupos","hi":"ग्रुप चरण","ar":"دور المجموعات","ru":"Групповой этап","id":"Fase grup","tr":"Grup aşaması","it":"Fase a gironi","vi":"Vòng bảng","th":"รอบแบ่งกลุ่ม","nl":"Groepsfase"}[lang]);
  tools.push('raffle-tickets');symbols.push('clipboard-list');names.push({"ko":"응모권 만들기","en":"Raffle tickets","ja":"抽選券作成","zh-cn":"制作抽奖券","zh-tw":"製作抽獎券","es":"Boletos de rifa","fr":"Billets de tombola","de":"Tombolalose","pt-br":"Bilhetes de rifa","it":"Biglietti numerati","nl":"Lootjes maken","ru":"Билеты для розыгрыша","hi":"टिकट बनाएँ","ar":"إنشاء تذاكر","id":"Buat kupon undian","tr":"Çekiliş bileti","vi":"Tạo phiếu bốc thăm","th":"ทำฉลากจับรางวัล"}[lang]);
  tools.push('team-scoreboard');symbols.push('trophy');names.push({"ko":"팀 점수판","en":"Team scoreboard","ja":"チーム得点板","zh-cn":"团队计分板","zh-tw":"團隊計分板","es":"Marcador","pt-br":"Placar","de":"Punktetafel","fr":"Tableau des scores","it":"Tabellone","nl":"Scorebord","ar":"لوحة النقاط","hi":"टीम स्कोरबोर्ड","ru":"Табло","id":"Papan skor","tr":"Skor tablosu","vi":"Bảng điểm","th":"กระดานคะแนน"}[lang]);
  const order=['roulette','luckydraw','dice','team-generator','ladder','coinflip','party','seating-chart','bracket-maker','round-robin','bingo-card-generator','presentation-order','weighted-wheel','classroom-jobs','group-stage','raffle-tickets','team-scoreboard'];
  const tabs=order.map(tool=>({tool,index:tools.indexOf(tool)}));
  const header=document.createElement('header');
  header.className='rp-header';
  if(lang==='ar')header.dir='rtl';
  header.innerHTML='<div class="rp-width rp-bar"><a dir="ltr" class="rp-brand" href="'+base+'"><img alt="" width="36" height="36" src="/assets/rp-mark.svg">Randomly Pick</a><nav class="rp-main-nav" aria-label="'+tabs.map(({index})=>names[index]).join(', ')+'">'+tabs.map(({tool,index:i})=>{
    const href=base+(i?tool+'/':'');
    return '<a href="'+href+'"'+(page===tool?' aria-current="page"':'')+'>'+icon(symbols[i],18)+'<span>'+names[i]+'</span></a>';
  }).join('')+'</nav><div class="rp-actions"><button id="rp-language" aria-haspopup="true" aria-expanded="false" aria-controls="rp-languages">'+icon('globe',18)+'<span>'+langs[lang]+'</span>'+icon('chevron-down',15)+'</button><div hidden id="rp-languages"></div></div></div>';
  const oldHeader=document.querySelector('body>header');
  if(oldHeader){oldHeader.hidden=true;oldHeader.inert=true}
  document.body.prepend(header);
  const popup=byId('rp-languages'), toggler=byId('rp-language');
  toggler.setAttribute('aria-label',langs[lang]);
  const suffix=location.pathname.slice(base.length).replace(/index\.html$/,'');
  for(const [key,name] of Object.entries(langs)){
    const a=document.createElement('a');
    a.href=(key==='ko'?'/':'/'+key+'/')+suffix+(page==='party'?location.hash:'');
    a.lang=key;a.hreflang=key;a.textContent=name;
    if(lang===key){a.setAttribute('aria-current','true');a.insertAdjacentHTML('beforeend',icon('check',16))}
    a.addEventListener('click',()=>{try{localStorage.setItem('rlt-lang',key)}catch{}});
    popup.append(a);
  }
  // Small screens can reach every tool without guessing that the tab bar scrolls.
  const allLabel={"ko":"전체 도구","en":"All tools","ja":"すべてのツール","zh-cn":"所有工具","zh-tw":"所有工具","es":"Todas las herramientas","fr":"Tous les outils","de":"Alle Werkzeuge","pt-br":"Todas as ferramentas","hi":"सभी टूल","ar":"كل الأدوات","ru":"Все инструменты","id":"Semua alat","tr":"Tüm araçlar","it":"Tutti gli strumenti","vi":"Tất cả công cụ","th":"เครื่องมือทั้งหมด","nl":"Alle hulpmiddelen"}[lang];
  const more=document.createElement('button'),panel=document.createElement('nav');
  more.id='rp-all';more.type='button';more.title=allLabel;
  more.setAttribute('aria-label',allLabel);more.setAttribute('aria-controls','rp-toolbox');more.setAttribute('aria-expanded','false');
  more.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/></svg>';
  panel.id='rp-toolbox';panel.hidden=true;panel.setAttribute('aria-label',allLabel);
  if(lang==='ar')panel.dir='rtl';
  const groupNames={"ko":["추첨과 확률","팀과 대회","교실과 게임"],"en":["Draws and odds","Teams and tournaments","Classroom and games"],"ja":["抽選と確率","チームと大会","授業とゲーム"],"zh-cn":["抽签与概率","分组与比赛","课堂与游戏"],"zh-tw":["抽籤與機率","分組與比賽","課堂與遊戲"],"es":["Sorteos y probabilidad","Equipos y torneos","Aula y juegos"],"fr":["Tirages et probabilités","Équipes et tournois","Classe et jeux"],"pt-br":["Sorteios e probabilidades","Equipes e torneios","Aulas e jogos"],"de":["Zufall und Chancen","Teams und Turniere","Unterricht und Spiele"],"it":["Estrazioni e probabilità","Squadre e tornei","Classe e giochi"],"nl":["Loten en kansen","Teams en toernooien","Klas en spellen"],"ru":["Жребий и вероятность","Команды и турниры","Уроки и игры"],"hi":["ड्रॉ और प्रायिकता","टीम और टूर्नामेंट","कक्षा और खेल"],"ar":["السحب والاحتمالات","الفرق والبطولات","الفصل والألعاب"],"id":["Undian dan peluang","Tim dan turnamen","Kelas dan permainan"],"tr":["Çekiliş ve olasılık","Takımlar ve turnuvalar","Sınıf ve oyunlar"],"vi":["Bốc thăm và xác suất","Đội và giải đấu","Lớp học và trò chơi"],"th":["การสุ่มและความน่าจะเป็น","ทีมและการแข่งขัน","ห้องเรียนและเกม"]}[lang];
  const menuGroups=[
    ['roulette','weighted-wheel','luckydraw','raffle-tickets','ladder','dice','coinflip'],
    ['team-generator','team-scoreboard','bracket-maker','round-robin','group-stage'],
    ['seating-chart','classroom-jobs','presentation-order','bingo-card-generator','party']
  ];
  const moreText=document.createElement('span');
  moreText.textContent=allLabel;more.append(moreText);
  const nav=header.querySelector('.rp-main-nav'),links=Array.from(nav.children);
  nav.setAttribute('aria-label',allLabel);
  // Keep secondary tools out of the horizontal tab bar.
  const directory=byId('rp-directory');
  const extra=directory?JSON.parse(directory.textContent):null;
  const groups=menuGroups.map(group=>group.slice());
  const extraIcons={odds:'circle-dot-dashed',time:'timer',balance:'shuffle',pairs:'users-round',
    records:'clipboard-list',schedule:'history',qr:'book-open',find:'arrow-right'};
  function guideLink(key){
    const a=document.createElement('a'),label=document.createElement('span');
    const slug=extra.links[key];
    a.href=base+'guides/'+(slug?slug+'/':'#handouts');
    if(location.pathname===a.pathname)a.setAttribute('aria-current','page');
    a.innerHTML=icon(extraIcons[key],18);
    label.textContent=extra.labels[key];a.append(label);
    return a;
  }
  if(extra){
    groups[0].push('odds');
    groups[1].push('pairs','balance','time');
    groups[2].push('schedule','records','qr');
  }
  const entries=[];
  function fold(value){
    let s=value.normalize('NFKC').toLocaleLowerCase(lang);
    // Accept unaccented Latin keyboards without stripping vowels from other scripts.
    if(/^(es|fr|pt-br|tr|it|de|vi|nl)$/.test(lang)){
      s=s.normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC');
      if(lang==='vi')s=s.replace(/đ/g,'d');
      if(lang==='tr')s=s.replace(/ı/g,'i');
    }
    return s.replace(/[\s\p{P}]+/gu,'');
  }
  const wheelIcons={
    'yes-no-wheel':'circle-dot-dashed','number-wheel':'list','food-wheel':'loader-pinwheel',
    'student-picker':'users-round','color-wheel':'palette','country-wheel':'globe','challenge-wheel':'wand-sparkles'
  };
  function wheelLink(slug){
    const a=document.createElement('a'),label=document.createElement('span');
    a.href=base+slug+'/';
    a.dataset.wheel=slug;
    if(location.pathname===a.pathname)a.setAttribute('aria-current','page');
    a.innerHTML=icon(wheelIcons[slug],18);
    label.textContent=extra.wheels[slug];
    a.append(label);
    return a;
  }
  const wheelGroup=groups.length;
  if(extra?.wheels)groups.push(Object.keys(extra.wheels));
  groups.forEach((slugs,i)=>{
    const list=document.createElement('div'),heading=document.createElement('strong');
    heading.id='rp-group-'+i;
    if(i===wheelGroup){
      list.className='rp-wheel-links';heading.textContent=extra.wheelGroup;
    }else heading.textContent=i===2&&extra?extra.labels.events:groupNames[i];
    list.setAttribute('role','group');
    list.setAttribute('aria-labelledby',heading.id);
    list.append(heading);
    for(const slug of slugs){
      const idx=order.indexOf(slug);
      const link=i===wheelGroup?wheelLink(slug):idx<0?guideLink(slug):links[idx].cloneNode(true);
      if(slug==='roulette'&&link.pathname!==location.pathname)link.removeAttribute('aria-current');
      list.append(link);
      entries.push({link,text:fold([link.textContent,extra?.terms[slug],slug].join('|'))});
    }
    panel.append(list);
  });
  let search,filterTools;
  if(extra){
    const row=document.createElement('div'),hint=document.createElement('p');
    row.className='rp-find';
    search=document.createElement('input');
    search.type='search';search.autocomplete='off';search.spellcheck=false;
    search.setAttribute('data-clarity-mask','true');
    search.placeholder=extra.labels.search;
    search.setAttribute('aria-label',extra.labels.search);
    const finder=guideLink('find');
    row.append(search,finder);
    hint.setAttribute('role','status');hint.hidden=true;hint.textContent=extra.labels.empty;
    panel.prepend(row,hint);
    filterTools=()=>{
      const parts=search.value.trim().split(/\s+/).map(fold);
      finder.hidden=!parts.every(term=>fold(finder.textContent+'|'+extra.terms.find).includes(term));
      let any=!finder.hidden;
      for(const {link,text} of entries){
        link.hidden=!parts.every(term=>text.includes(term));
        if(!link.hidden)any=true;
      }
      for(const group of panel.querySelectorAll('[role=group]'))group.hidden=!group.querySelector('a:not([hidden])');
      hint.hidden=any;
      panel.scrollTop=0;
    };
    search.addEventListener('input',filterTools);
    search.addEventListener('keydown',e=>{
      if(e.isComposing||e.keyCode===229)return;
      const first=entries.find(item=>!item.link.hidden)?.link||(!finder.hidden?finder:null);
      if(e.key==='ArrowDown'&&first){e.preventDefault();first.focus()}
      if(e.key==='Enter'&&search.value.trim()&&first){e.preventDefault();first.click()}
    });
    panel.addEventListener('click',e=>{
      const link=e.target.closest('a');
      if(link&&link.pathname===location.pathname)toolbox(false);
    });
  }
  toggler.before(more,panel);
  function toolbox(show){
    if(show)toggle(false);
    panel.hidden=!show;
    more.setAttribute('aria-expanded',String(show));
    if(show){panel.style.maxWidth=nav.parentElement.clientWidth+'px';panel.scrollTop=0}
    if(!show&&search?.value){search.value='';filterTools()}
  }
  function toggle(show){if(show)toolbox(false);popup.hidden=!show;toggler.setAttribute('aria-expanded',String(show))}
  more.addEventListener('click',()=>toolbox(panel.hidden));
  document.addEventListener('click',e=>{if(!panel.contains(e.target)&&!more.contains(e.target))toolbox(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing&&!panel.hidden){toolbox(false);more.focus()}});
  toggler.addEventListener('click',()=>toggle(popup.hidden));
  document.addEventListener('click',e=>{if(!header.querySelector('.rp-actions').contains(e.target))toggle(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.hidden){toggle(false);toggler.focus()}});
  // Moving between a trigger and its own list keeps it open. Moving to
  // another control, including a tab in this same header, dismisses it.
  header.addEventListener('focusout',e=>{
    const next=e.relatedTarget;
    if(!panel.hidden&&next!==more&&!panel.contains(next))toolbox(false);
    if(!popup.hidden&&next!==toggler&&!popup.contains(next))toggle(false);
  });
  // Returning to the active tool is an in-page action. A reload here would
  // discard an unsaved roster or interrupt a draw, even on a logo click.
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    const a=e.target.closest?.('a[href]');
    if(!a||!header.contains(a)||a.origin!==location.origin||a.pathname!==location.pathname||
        (a.target&&a.target!=='_self')||a.hasAttribute('download')||
        (a.hash&&a.hash!==location.hash)||(a.search&&a.search!==location.search))return;
    const language=popup.contains(a);
    if(!language&&!a.matches('[aria-current="page"],.rp-brand'))return;
    e.preventDefault();
    // Do not create a cross-page handoff for a page we are not leaving.
    e.stopImmediatePropagation();
    const fromPanel=panel.contains(a);
    toolbox(false);toggle(false);
    if(language){
      try{localStorage.setItem('rlt-lang',lang)}catch{}
      toggler.focus({preventScroll:true});
    }else{
      if(fromPanel)more.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
  },true);
  // Keep the established exposure order. Only collapse complete links, reserving
  // room for the current page. Every link remains in the categorized toolbox.
  const bar=nav.parentElement,brand=bar.querySelector('.rp-brand'),actions=more.parentElement;
  const current=nav.querySelector('[aria-current]'),wide=matchMedia('(min-width:951px)');
  function centerTab(link){
    if(!link)return;
    const box=nav.getBoundingClientRect(),item=link.getBoundingClientRect();
    nav.scrollLeft+=item.left-box.left+(item.width-box.width)/2;
  }
  function fitNavigation(){
    panel.style.maxWidth=bar.clientWidth+'px';
    const focused=nav.contains(document.activeElement)?document.activeElement:null;
    for(const link of links)link.hidden=false;
    if(!wide.matches){
      centerTab(focused?.closest('a,#rp-language-hint')||current);
      return;
    }
    const gap=parseFloat(getComputedStyle(nav).columnGap)||0;
    const available=bar.clientWidth-brand.getBoundingClientRect().width-actions.getBoundingClientRect().width
      -2*(parseFloat(getComputedStyle(bar).columnGap)||0)-2;
    const widths=links.map(link=>link.getBoundingClientRect().width);
    let left=available-(current?widths[links.indexOf(current)]:-gap),full=false;
    for(let i=0;i<links.length;i++){
      if(links[i]===current)continue;
      const cost=widths[i]+gap;
      full=full||cost>left;
      links[i].hidden=full;
      if(!full)left-=cost;
    }
    nav.scrollLeft=0;
    if(focused?.hidden)more.focus({preventScroll:true});
  }
  fitNavigation();
  let frame;
  function queueFit(){cancelAnimationFrame(frame);frame=requestAnimationFrame(fitNavigation)}
  if('ResizeObserver' in window){
    const resize=new ResizeObserver(queueFit);
    for(const item of [bar,brand,actions])resize.observe(item);
  }
  window.addEventListener('resize',queueFit,{passive:true});
  document.fonts?.ready.then(queueFit);
  document.fonts?.addEventListener?.('loadingdone',queueFit);
  for(const [button,list,show] of [[more,panel,toolbox],[toggler,popup,toggle]]){
    button.addEventListener('keydown',e=>{
      if(e.key!=='ArrowDown')return;
      e.preventDefault();show(true);list.querySelector('input,a')?.focus();
    });
  }
  document.querySelectorAll('main>section:not([data-rp-heading]):not(#guide):not([data-adsense-content]):not(#guide-section)').forEach(el=>el.setAttribute('data-clarity-mask','true'));
  const title=document.querySelector('[data-rp-heading]');
  if(title){
    const head=document.createElement('div');head.className='rp-head-copy';
    head.append(...title.childNodes);title.append(head);
    const actions=document.createElement('div');actions.className='rp-head-actions';
    const full=document.createElement('button');full.id='rp-full'; full.className='rp-plain';
    const fullscreenText={"ko":["전체화면","전체화면 해제"],"en":["Fullscreen","Exit fullscreen"],"ja":["全画面","全画面を終了"],"zh-cn":["全屏","退出全屏"],"zh-tw":["全螢幕","離開全螢幕"],"es":["Pantalla completa","Salir de pantalla completa"],"fr":["Plein écran","Quitter le plein écran"],"de":["Vollbild","Vollbild beenden"],"pt-br":["Tela cheia","Sair da tela cheia"],"hi":["फुलस्क्रीन","फुलस्क्रीन बंद करें"],"ar":["ملء الشاشة","إنهاء ملء الشاشة"],"ru":["Полный экран","Выйти из полного экрана"],"id":["Layar penuh","Keluar layar penuh"],"tr":["Tam ekran","Tam ekrandan çık"],"it":["Schermo intero","Esci da schermo intero"],"vi":["Toàn màn hình","Thoát toàn màn hình"],"th":["เต็มหน้าจอ","ออกจากเต็มหน้าจอ"],"nl":["Volledig scherm","Volledig scherm afsluiten"]}[lang];
    const sync=()=>{const txt=fullscreenText[document.fullscreenElement?1:0];
      full.innerHTML=icon(document.fullscreenElement?'minimize':'maximize',17)+'<span></span>';full.lastChild.textContent=txt;full.setAttribute('aria-label',txt);full.title=txt};
    sync();document.addEventListener('fullscreenchange',sync);
    full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}};
    if(document.fullscreenEnabled)actions.append(full);
    title.append(actions);
  }
  if(page==='team-generator'){
    // A deliberate, one-time hand-off in the same tab. No names in URLs or events.
    try{
      const entry=sessionStorage.getItem('rp:teams');
      if(entry){sessionStorage.removeItem('rp:teams');const {names,created}=JSON.parse(entry);
        const input=byId('roster-input');
        const age=Date.now()-created;
        if(!window.PickActivity?.active&&input&&Number.isSafeInteger(created)&&age>=0&&age<90000&&Array.isArray(names)&&names.length&&
           names.every(s=>typeof s==='string'&&s.trim()&&!/[\r\n\t]/.test(s))){
          input.dataset.fromWheel='1';
          input.value=names.join('\n');input.dispatchEvent(new Event('input',{bubbles:true}));
          document.dispatchEvent(new Event('rp:tool-handoff'));
          input.addEventListener('input',()=>{delete input.dataset.fromWheel},{capture:true,once:true});
          requestAnimationFrame(()=>input.scrollIntoView({block:'center'}));
        }
      }
    }catch{}
  }
  if(page==="team-generator")RPickPaste.bind(byId("roster-input"),byId("roster-label").parentElement,"team");
  if(page==="ladder")for(const type of ["participants","results"]){
    const host=byId("label-"+type).parentElement.parentElement;
    host.classList.add("rp-paste-row");RPickPaste.bind(byId("input-"+type),host,"ladder");
  }
  if(page==="luckydraw"){
    const el=byId("custom-list"),host=document.createElement("div");host.className="rp-paste-row";
    el.before(host);RPickPaste.bind(el,host);
  }
  window.RPick={lang,base,icon,names};
  if(page==='roulette')document.documentElement.classList.remove('i18n-pending');
})();
