(async function () {
  const { parseEntries, detectLocale, downloadCsv } = window.RLTUtils;
  const Random = window.RLTRandom || {
    bool: () => Math.random() >= 0.5,
    choice: (list) => {
      if (!Array.isArray(list) || !list.length) return undefined;
      return list[Math.floor(Math.random() * list.length)];
    },
    float: () => Math.random()
  };

  const locale=detectLocale();
  const embedded=document.getElementById('number-strings');
  let words;
  if(embedded?.dataset.lang===locale)words=JSON.parse(embedded.textContent);
  else {
    // A tab with pre-update HTML can receive a newer cached script.
    // New pages have an inline dictionary and make no translation request.
    try{
      const response=await fetch('/assets/js/number-copy.json',{credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error('Number translations unavailable');
      const all=await response.json();
      words=all[locale]||all.en;
    }catch(error){
      document.documentElement.classList.remove('i18n-pending');
      console.error('[lotto] translations unavailable',error);
      return;
    }
  }

  const LANG_OPTIONS = ["ko", "en", "ja", "zh-cn", "es", "fr", "de", "pt-br", "hi", "ar", "ru", "id", "tr", "it", "vi", "th", "nl"];
  const SUPPORTED_LOCALES = [...LANG_OPTIONS, "zh-tw"];
  const LANG_SET = new Set(SUPPORTED_LOCALES);
  const localeNames = {
    ko: { native: "한국어", en: "Korean", flag: "kr" },
    en: { native: "English", en: "English", flag: "us" },
    ja: { native: "日本語", en: "Japanese", flag: "jp" },
    "zh-cn": { native: "简体中文", en: "Chinese", flag: "cn" },
    "zh-tw": { native: "繁體中文", en: "Chinese (Traditional)", flag: "tw" },
    es: { native: "Español", en: "Spanish", flag: "es" },
    fr: { native: "Français", en: "French", flag: "fr" },
    de: { native: "Deutsch", en: "German", flag: "de" },
    "pt-br": { native: "Português (Brasil)", en: "Portuguese (Brazil)", flag: "br" },
    hi: { native: "हिन्दी", en: "Hindi", flag: "in" },
    ar: { native: "العربية", en: "Arabic", flag: "ae" },
    ru: { native: "Русский", en: "Russian", flag: "ru" },
    id: { native: "Bahasa Indonesia", en: "Indonesian", flag: "id" },
    tr: { native: "Türkçe", en: "Turkish", flag: "tr" },
    it: { native: "Italiano", en: "Italian", flag: "it" },
    vi: { native: "Tiếng Việt", en: "Vietnamese", flag: "vn" },
    th: { native: "ไทย", en: "Thai", flag: "th" },
    nl: { native: "Nederlands", en: "Dutch", flag: "nl" }
  };
  const localeUiLabels = {
    ko: { button: "언어", search: "언어 검색", aria: "언어 변경" },
    en: { button: "LANGUAGE", search: "Search language", aria: "Change language" },
    ja: { button: "言語", search: "言語を検索", aria: "言語を変更" },
    "zh-cn": { button: "语言", search: "搜索语言", aria: "切换语言" },
    "zh-tw": { button: "語言", search: "搜尋語言", aria: "切換語言" },
    es: { button: "Idioma", search: "Buscar idioma", aria: "Cambiar idioma" },
    fr: { button: "Langue", search: "Rechercher une langue", aria: "Changer de langue" },
    de: { button: "Sprache", search: "Sprache suchen", aria: "Sprache ändern" },
    "pt-br": { button: "Idioma", search: "Buscar idioma", aria: "Alterar idioma" },
    hi: { button: "भाषा", search: "भाषा खोजें", aria: "भाषा बदलें" },
    ar: { button: "اللغة", search: "ابحث عن اللغة", aria: "تغيير اللغة" },
    ru: { button: "Язык", search: "Поиск языка", aria: "Сменить язык" },
    id: { button: "Bahasa", search: "Cari bahasa", aria: "Ganti bahasa" },
    tr: { button: "Dil", search: "Dil ara", aria: "Dili değiştir" },
    it: { button: "Lingua", search: "Cerca lingua", aria: "Cambia lingua" },
    vi: { button: "Ngôn ngữ", search: "Tìm ngôn ngữ", aria: "Đổi ngôn ngữ" },
    th: { button: "ภาษา", search: "ค้นหาภาษา", aria: "เปลี่ยนภาษา" },
    nl: { button: "Taal", search: "Zoek taal", aria: "Taal wijzigen" }
  };

  // Labels by locale: pool reset, available items, insufficient pool, remove history item.
  const drawLabels = {
    ko: ['초기화', '남은 공', '뽑을 개수를 줄이거나 공을 초기화하세요.', '기록 삭제'],
    en: ['Reset', 'Remaining', 'Reduce the draw count or reset the pool.', 'Delete entry'],
    ja: ['リセット', '残り', '抽選数を減らすかリセットしてください。', '履歴を削除'],
    'zh-cn': ['重置', '剩余', '请减少抽取数量或重置。', '删除记录'],
    'zh-tw': ['重設', '剩餘', '請減少抽取數量或重設。', '刪除紀錄'],
    es: ['Reiniciar', 'Quedan', 'Reduce la cantidad o reinicia el sorteo.', 'Eliminar registro'],
    fr: ['Réinitialiser', 'Restants', 'Réduisez le nombre ou réinitialisez le tirage.', 'Supprimer'],
    de: ['Zurücksetzen', 'Übrig', 'Anzahl verringern oder zurücksetzen.', 'Eintrag löschen'],
    'pt-br': ['Reiniciar', 'Restantes', 'Reduza a quantidade ou reinicie o sorteio.', 'Excluir registro'],
    hi: ['रीसेट', 'शेष', 'संख्या घटाएँ या रीसेट करें।', 'रिकॉर्ड हटाएँ'],
    ar: ['إعادة ضبط', 'المتبقي', 'قلّل العدد أو أعد ضبط السحب.', 'حذف السجل'],
    ru: ['Сбросить', 'Осталось', 'Уменьшите количество или сбросьте выборку.', 'Удалить запись'],
    id: ['Atur ulang', 'Tersisa', 'Kurangi jumlah atau atur ulang undian.', 'Hapus entri'],
    tr: ['Sıfırla', 'Kalan', 'Çekiliş sayısını azaltın veya sıfırlayın.', 'Kaydı sil'],
    it: ['Reimposta', 'Rimasti', 'Riduci la quantità o reimposta il sorteggio.', 'Elimina voce'],
    vi: ['Đặt lại', 'Còn lại', 'Giảm số lượng hoặc đặt lại.', 'Xóa mục'],
    th: ['รีเซ็ต', 'คงเหลือ', 'ลดจำนวนที่สุ่มหรือรีเซ็ต', 'ลบรายการ'],
    nl: ['Resetten', 'Over', 'Verlaag het aantal of reset de trekking.', 'Verwijder regel']
  };
  const ballColors = ['#bfccdd', '#e3e8f0', '#acbfd5', '#dae1eb', '#cdd9e6', '#d1d9e4'];
  const state = {
    locale,
    mode: 'basic',
    directory: null,
    used: {basic:new Set(),custom:new Set()},
    pool: [],
    availableIds: [],
    currentResult: [],
    currentPrize: '',
    prizes: null,
    history: [],lastDraw:0,
    drawing: false,
    sortMode: 'order',
    quickMode: false,
    balls: [],
    raf: null,
    audio: null,
    fullscreenHintTimer: null
  };

  const ui = {
    langTrigger: document.getElementById('lang-trigger'),
    langButtonLabel: document.getElementById('lang-button-label'),
    langCurrentFlag: document.getElementById('lang-current-flag'),
    langMenu: document.getElementById('lang-menu'),
    langSearch: document.getElementById('lang-search'),
    langList: document.getElementById('lang-list'),
    langTriggerMobile: document.getElementById('lang-trigger-mobile'),
    langCurrentFlagMobile: document.getElementById('lang-current-flag-mobile'),
    langMenuMobile: document.getElementById('lang-menu-mobile'),
    langSearchMobile: document.getElementById('lang-search-mobile'),
    langListMobile: document.getElementById('lang-list-mobile'),
    fullscreenToggle: document.getElementById('fullscreen-toggle'),
    fullscreenIcon: document.getElementById('fullscreen-icon'),
    fullscreenLabel: document.getElementById('fullscreen-label'),
    fullscreenHint: document.getElementById('fullscreen-hint'),
    fullscreenHintText: document.getElementById('fullscreen-hint-text'),
    tabBasicBtn: document.getElementById('tab-btn-basic'),
    tabCustomBtn: document.getElementById('tab-btn-custom'),
    customHint: document.getElementById('custom-list-hint'),
    tabBasic: document.getElementById('tab-basic'),
    tabCustom: document.getElementById('tab-custom'),
    quickRanges: document.querySelectorAll('#draw-presets button'),
    inpFirst: document.getElementById('input-range-start'),
    inpTotal: document.getElementById('input-total-balls'),
    inpDrawBasic: document.getElementById('input-draw-count'),
    inpCustomList: document.getElementById('custom-list'),
    inpDrawCustom: document.getElementById('input-custom-draw-count'),
    togSound: document.getElementById('toggle-sound'),
    sliderSpeed: document.getElementById('slider-speed'),
    labelSpeedVal: document.getElementById('label-speed-val'),
    btnQuick: document.getElementById('btn-quick-draw'),
    btnReset: document.getElementById('btn-reset'),
    btnDraw: document.getElementById('btn-draw'),
    btnResetMobile: document.getElementById('btn-reset-mobile'),
    btnDrawMobile: document.getElementById('btn-draw-mobile'),
    statusBanner: document.getElementById('status-banner'),
    machineWrap: document.getElementById('machine-wrap'),
    resultSlots: document.getElementById('result-slots'),
    btnSortOrder: document.getElementById('sort-order'),
    btnSortAsc: document.getElementById('sort-asc'),
    btnCopy: document.getElementById('btn-copy'),
    historyList: document.getElementById('history-list'),
    btnExport: document.getElementById('btn-export'),
    canvas: document.getElementById('lotto-canvas'),
    footerContact: document.getElementById('footer-contact')
  };

  const ctx = ui.canvas.getContext('2d');
  const CX = 300;
  const CY = 300;
  const RADIUS = 276;

  function getBallRadius(count) {
    if (count > 100) return Math.max(6, Math.min(18, Math.floor(190 / Math.sqrt(count))));
    if (count > 65) return 18;
    if (count > 45) return 22;
    if (count > 20) return 26;
    return 34;
  }

  function setupTickets(){
    const byId=id=>document.getElementById('ticket-'+id);
    const modal=byId('dialog'),open=byId('open'),apply=byId('apply');
    if(!modal||!open)return;
    if(!window.PickTickets){
      const message=document.getElementById('number-sets')?.dataset.unavailable;
      if(message){
        const notice=document.createElement('p');
        notice.textContent=message;
        open.replaceWith(notice);
      }else open.hidden=true;
      return;
    }
    const history=byId('history'),warn=byId('warn'),first=byId('first'),paper=byId('print');
    const messages=JSON.parse(byId('errors').textContent);
    const fmt=new Intl.NumberFormat(state.locale).format;
    let prior=[];
    function preview(){
      const data=window.PickTickets.build({
        start:first.value,end:byId('last').value,prefix:byId('prefix').value,
        skip:byId('skip').value,previous:history.checked?prior:[]
      });
      const {names,error,token}=data;
      apply.disabled=!!error;
      if(paper)paper.disabled=!!error;
      byId('counts').hidden=!names;
      byId('ready').textContent=names?fmt(names.length)+' / '+fmt(data.size):'';
      byId('omitted').textContent=names?fmt(data.excluded+data.history):'';
      byId('error').hidden=!error;
      // Do not echo other spreadsheet columns in the public error message.
      const numberOnly=/^\d{1,12}(?:[-~–—〜～]\d{1,12})?$/.test(token);
      byId('error').textContent=error?messages[error]+(numberOnly?' · '+token:''):'';
      const show=names?.length>6?[...names.slice(0,3),'…',...names.slice(-2)]:names||[];
      byId('sample').textContent=show.join(' · ');
      byId('sample').hidden=!show.length;
      return error?null:names;
    }
    open.addEventListener('click',()=>{
      if(state.drawing)return;
      prior=state.history.flatMap(row=>row.results);
      history.disabled=prior.length===0;
      history.checked=!history.disabled;
      warn.hidden=!ui.inpCustomList.value.trim();
      preview();modal.showModal();first.select();
    });
    modal.addEventListener('input',preview);
    history.addEventListener('change',preview);
    modal.addEventListener('close',()=>{prior=[]});
    byId('cancel').addEventListener('click',()=>modal.close());
    // Creating a sheet never navigates away from an active winner history.
    if(paper&&window.PickSheet)paper.addEventListener('click',()=>{
      const names=preview();
      if(!names||state.drawing)return;
      let child;
      try{
        const url=new URL(paper.dataset.target,location.origin);
        if(url.origin!==location.origin)throw Error('target');
        child=window.open('about:blank','_blank');
        if(!child)throw Error('popup');
        child.opener=null;
        if(!PickSheet.transfer(names,PickSheet.keys.incoming,child.sessionStorage,Date.now()))throw Error('handoff');
        child.location.replace(url.href);
      }catch{
        if(child)child.close();
        byId('error').textContent=paper.dataset.error;byId('error').hidden=false;
      }
    });
    apply.addEventListener('click',()=>{
      const pool=preview();
      if(!pool||state.drawing||state.directory)return;
      // Creating a new range honors this dialog's explicit exclusion settings.
      state.used.custom.clear();
      if(window.RPickPaste)window.RPickPaste.replace(ui.inpCustomList,pool);
      else ui.inpCustomList.value=pool.join('\n');
      ui.inpCustomList.scrollTop=0;
      if(state.mode==='custom')preparePool();
      else switchTab('custom');
      modal.close();
      ui.inpDrawCustom.focus();
      ui.inpDrawCustom.select();
    });
    ui.btnTicket=open;
    ui.ledger=window.RPRecords?.attach(ui.historyList,()=>window.PickPrizes.entries(ui.exportHistory()));
    ui.skipLabel=messages.finish;
  }

  // Only the on-screen board is paged. Exports, copy, history and the
  // random draw always use every result in the original data model.
  function setupResultPages(button){
    const nav=document.createElement('div');
    nav.id='draw-pages';
    nav.dir=state.locale==='ar'?'rtl':'ltr';
    nav.hidden=true;
    const previous=button('previousPage','draw-prev'),next=button('nextPage','draw-next');
    const range=document.createElement('select');
    range.dir='ltr';
    range.setAttribute('aria-label',t('resultTitle'));
    for(const [control,symbol] of [[previous,'‹'],[next,'›']]){
      control.setAttribute('aria-label',control.textContent);
      control.textContent=symbol;
    }
    for(const control of [previous,range,next])control.setAttribute('aria-controls','result-slots');
    nav.append(previous,range,next);
    ui.resultSlots.after(nav);
    const limit=120;
    let entries=[],size=0;
    function show(start){
      const stop=Math.min(start+limit,size);
      range.value=String(start);
      previous.disabled=start===0;
      next.disabled=stop>=size;
      const fragment=document.createDocumentFragment();
      for(let i=start;i<stop;i++)fragment.append(createResultBallNode(entries[i]));
      ui.resultSlots.replaceChildren(fragment);
      ui.resultSlots.scrollTop=0;
      ui.resultSlots.style.setProperty('--slots',Math.max(1,stop-start));
      ui.pageOffset=start;
    }
    range.onchange=()=>show(Number(range.value));
    previous.onclick=()=>show(ui.pageOffset-limit);
    next.onclick=()=>show(ui.pageOffset+limit);
    ui.showResults=(list,count)=>{
      size=count;
      entries=list;
      nav.hidden=size<=limit;
      range.replaceChildren();
      if(!nav.hidden){
        const fmt=new Intl.NumberFormat(state.locale);
        for(let i=0;i<size;i+=limit){
          range.add(new Option(fmt.format(i+1)+'–'+fmt.format(Math.min(i+limit,size))+' / '+fmt.format(size),String(i)));
        }
      }
      show(0);
    };
  }

  function setupResultView(sort) {
    const button=(key,id)=>{
      const element=document.createElement('button');
      element.type='button';element.textContent=t(key);element.id=id;
      return element;
    };
    setupResultPages(button);
    const launch=ui.enlarge=button('enlarge','draw-enlarge');
    launch.setAttribute('aria-haspopup','dialog');
    sort.after(launch);
    const dialog=document.createElement('dialog');
    dialog.id='draw-screen';
    dialog.dir=state.locale==='ar'?'rtl':'ltr';
    dialog.dataset.clarityMask='true';
    dialog.setAttribute('aria-labelledby','draw-screen-title');
    const head=document.createElement('header'), title=document.createElement('h2');
    title.id='draw-screen-title';title.dir='auto';
    const close=button('closeView','draw-screen-close');
    head.append(title,close);
    const board=document.createElement('ol'),footer=document.createElement('footer');
    const previous=button('previousPage','draw-screen-prev'),next=button('nextPage','draw-screen-next');
    const page=document.createElement('output');
    page.dir='ltr';page.setAttribute('aria-live','polite');
    footer.append(previous,page,next);
    dialog.append(head,board,footer);
    document.body.append(dialog);
    let labels=[],offset=0;
    const perPage=12;
    function show(start){
      offset=start;
      const slice=labels.slice(start,start+perPage);
      previous.disabled=start===0;next.disabled=start+perPage>=labels.length;
      page.textContent=(start/perPage+1)+' / '+Math.ceil(labels.length/perPage);
      board.replaceChildren();
      board.start=start+1;
      board.style.setProperty('--columns',slice.length===1?1:slice.length<=4?2:slice.length<=9?3:4);
      const len=Math.max(...slice.map(s=>s.length));
      board.className=(len>6?'words ':len>3?'codes ':'')+(slice.length===1?'solo':'');
      for(const label of slice){
        const item=document.createElement('li'),value=document.createElement('bdi');
        value.textContent=label;item.append(value);board.append(item);
      }
      board.scrollTop=0;
    }
    launch.onclick=()=>{
      if(state.drawing||!state.currentResult.length)return;
      // Use only public labels. Never read the private ticket/name lookup.
      labels=orderedResults(state.currentResult).map(item=>item.label);
      title.textContent=state.currentPrize||t('resultTitle');
      footer.hidden=labels.length<=perPage;
      show(ui.pageOffset);
      dialog.showModal();
    };
    previous.onclick=()=>{if(offset)show(offset-perPage)};
    next.onclick=()=>{if(offset+perPage<labels.length)show(offset+perPage)};
    close.onclick=()=>dialog.close();
    dialog.onclose=()=>{labels=[];board.replaceChildren();title.textContent=''};
    dialog.onkeydown=e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();
      ((e.key==='ArrowLeft')===(dialog.dir==='rtl')?next:previous).click();
    };
  }

  function setupRoundView(){
    const dialog=document.createElement('dialog');
    dialog.id='draw-round';
    dialog.dir=state.locale==='ar'?'rtl':'ltr';
    dialog.dataset.clarityMask='true';
    dialog.setAttribute('aria-labelledby','draw-round-title');
    const title=document.createElement('h2'),info=document.createElement('p');
    title.id='draw-round-title';
    const list=document.createElement('textarea');
    list.readOnly=true;
    list.dir='auto';
    list.setAttribute('aria-labelledby',title.id);
    const actions=document.createElement('div');
    const close=document.createElement('button'),copy=document.createElement('button');
    close.autofocus=true;
    close.type=copy.type='button';
    close.textContent=t('closeView');copy.textContent=t('copyColumn');
    const status=document.createElement('p');
    status.setAttribute('role','status');
    const exact=matchOption('draw-round-exact');
    const search=document.createElement('input'),hits=document.createElement('output');
    search.type='search';search.id='draw-round-find';search.dir='auto';
    search.spellcheck=false;search.autocomplete='off';
    hits.setAttribute('for',search.id);hits.dir='ltr';
    let shown=[],revision=0;
    function updateResults(){
      if(!round)return;
      revision++;
      const term=search.value.trim(),label=roundText[state.locale]||roundText.en;
      exact.label.hidden=!term;
      if(!term)exact.box.checked=false;
      shown=term?round.results.filter(ticketFilter(term,exact.box.checked)):round.results;
      const count=shown.length.toLocaleString(state.locale);
      status.textContent=shown.length?'':label[2];
      hits.hidden=search.hidden;
      hits.textContent=count+' / '+round.results.length.toLocaleString(state.locale);
      list.value=shown.join('\n');
      list.scrollTop=0;
      copy.disabled=!shown.length;
      copy.textContent=t('copyColumn')+(term?' ('+count+')':'');
    }
    search.oninput=exact.box.onchange=updateResults;
    search.onkeydown=e=>{
      if(e.key==='Escape'&&search.value){e.preventDefault();search.value='';updateResults()}
    };
    actions.append(close,copy);
    dialog.append(title,info,search,exact.label,hits,list,status,actions);
    document.body.append(dialog);
    let round;
    close.onclick=()=>dialog.close();
    dialog.onclose=()=>{
      if(dialog.open)return;
      round=null;shown=[];revision++;search.value=hits.textContent='';
      title.textContent=info.textContent=status.textContent=list.value='';
    };
    copy.onclick=async()=>{
      const active=round;
      if(!active||!shown.length)return;
      const text=columnText(shown),request=++revision;
      try{
        await navigator.clipboard.writeText(text);
        if(dialog.open&&round===active&&revision===request)status.textContent=t('copied');
      }catch{
        if(!dialog.open||round!==active||revision!==request)return;
        status.textContent=t('copyPrompt');
        list.value=text;
        list.focus();list.select();
      }
    };
    ui.openRound=index=>{
      if(state.drawing||dialog.open||!state.history[index])return;
      // Keep the private ticket directory out of the shared view.
      round=state.history[index];
      title.textContent=t('historyTitle')+' '+round.draw;
      info.textContent=[round.prize,round.time,t('labelDrawCount')+' '+round.results.length].filter(Boolean).join(' · ');
      status.textContent='';
      search.hidden=round.results.length<=10;
      search.placeholder=(roundText[state.locale]||roundText.en)[3];
      search.setAttribute('aria-label',search.placeholder);
      const outer=roundSearch.value.trim();
      exact.box.checked=logExact.box.checked;
      search.value=!search.hidden&&outer&&round.results.some(ticketFilter(outer,exact.box.checked))?outer:'';
      updateResults();
      dialog.showModal();
      close.focus();
      list.scrollTop=0;
    };
  }

  function setupDrawFeedback(){
    const note=ui.problem=document.createElement('div');
    note.id='draw-problem';note.hidden=true;
    const message=ui.problemText=document.createElement('span');
    message.id='draw-issue';message.setAttribute('role','status');
    const fix=ui.adjust=document.createElement('button');
    fix.type='button';
    fix.onclick=()=>{
      if(state.drawing||state.prizes||!state.availableIds.length)return;
      const input=state.mode==='basic'?ui.inpDrawBasic:ui.inpDrawCustom;
      input.value=String(Math.min(10000,state.availableIds.length));
      refreshCount();
      input.focus({preventScroll:true});
    };
    note.append(message,fix);
    ui.tabCustom.after(note);
    for(const field of [ui.inpFirst,ui.inpTotal,ui.inpDrawBasic,ui.inpDrawCustom]){
      field.setAttribute('aria-describedby','draw-issue');
    }
  }

  // On phones keep the draw and its repeat action next to the machine.
  // Reuse the real sound switch; no duplicate tap targets or sound state.
  function setupOptions(){
    const extras=document.getElementById('draw-extras');
    const sound=ui.togSound.closest('label'),effects=sound.parentElement;
    const mobile=matchMedia('(max-width:767px)');
    const strip=document.createElement('div'),more=document.createElement('button');
    strip.id='draw-options-bar';strip.hidden=true;
    more.id='draw-options';more.type='button';
    more.textContent=t('drawOptions');
    effects.id='draw-effects';
    more.setAttribute('aria-controls','draw-extras rp-activity-invite draw-effects');
    more.setAttribute('aria-expanded','false');
    strip.append(more);
    extras.before(strip);
    const icon=document.createElement('span');
    icon.setAttribute('aria-hidden','true');icon.className='draw-audio';
    icon.append(window.RLTUtils.drawIcon('volume-2',17),window.RLTUtils.drawIcon('volume-x',17));
    sound.prepend(icon);
    more.onclick=()=>more.setAttribute('aria-expanded',String(more.getAttribute('aria-expanded')!=='true'));
    const sync=()=>{
      const compact=mobile.matches&&state.mode==='basic'&&!state.prizes;
      // Keep the edit button reachable on leaving a prize schedule and
      // preserve keyboard access when the viewport shrinks mid-edit.
      if(state.prizes||compact&&strip.hidden&&[extras,effects,document.getElementById('rp-activity-invite')].some(el=>el?.contains(document.activeElement))){
        more.setAttribute('aria-expanded','true');
      }
      if(compact===strip.hidden){
        const focused=document.activeElement===ui.togSound;
        strip.hidden=!compact;
        if(compact)strip.append(sound);
        else effects.prepend(sound);
        if(focused)ui.togSound.focus({preventScroll:true});
      }
      more.disabled=state.drawing;
    };
    ui.syncOptions=sync;
    mobile.addEventListener('change',sync);
    sync();
  }

  function setupDraw() {
    const grid = document.getElementById('lotto-controls-panel').parentNode;
    grid.classList.add('rp-lotto-grid');
    // The launch controls belong next to the draw, even when there is a long
    // list of prizes or winners. Keep one tab stop per action at each width.
    const launch=document.createElement('div');
    launch.id='rp-draw-launch';
    launch.append(ui.btnDraw,ui.btnDrawMobile,ui.btnQuick);
    document.getElementById('lotto-stage-panel').prepend(launch);
    ui.btnReset.after(document.getElementById('lotto-mobile-actions'));
    for (const [id, icon] of [['btn-reset','rotate-ccw'],['btn-quick-draw','wand-sparkles'],['btn-export','download']]) {
      document.querySelector('#' + id + ' iconify-icon')?.replaceWith(window.RLTUtils.drawIcon(icon));
    }
    document.querySelector('#lotto-results-panel h2 iconify-icon')?.replaceWith(window.RLTUtils.drawIcon('history'));
    const header = document.createElement('div');
    header.className = 'rp-slots-header';
    header.innerHTML = '<h2 id="label-result-title"></h2><button type="button" id="btn-copy"><span id="label-btn-copy"></span></button>';
    const column=ui.btnColumn=document.createElement('button');
    column.type='button';column.id='draw-copy-column';column.textContent=t('copyColumn');
    header.append(column);
    const manual=ui.manual=document.createElement('textarea');
    manual.hidden=true;manual.readOnly=true;manual.dir='auto';manual.id='draw-copy-manual';
    manual.dataset.clarityMask='true';manual.setAttribute('aria-label',t('copyPrompt'));
    const message=ui.copyMessage=document.createElement('span');
    message.setAttribute('role','status');message.id='draw-copy-feedback';
    ui.resultSlots.before(header,message,manual);
    const sort = document.createElement('div');
    sort.className = 'rp-draw-actions';
    sort.innerHTML = '<button type="button" id="sort-order"></button><button type="button" id="sort-asc"></button>';
    ui.resultSlots.after(sort);
    setupResultView(sort);
    setupRoundView();
    setupDrawFeedback();
    setupOptions();
    ui.btnSortOrder = sort.firstElementChild;
    ui.btnSortAsc = sort.lastElementChild;
    ui.btnCopy = document.getElementById('btn-copy');
    ui.resultSlots.setAttribute('aria-live', 'polite');
    ui.statusBanner.setAttribute('role', 'status');
    ui.remaining = document.createElement('output');
    ui.remaining.id = 'rp-remaining';
    ui.btnReset.before(ui.remaining);
    ui.btnReset.append(document.createElement('span'));
    ui.btnReset.lastElementChild.id = 'label-btn-reset';
    // The visible label also changes to "Undo reset". The static fallback
    // aria-label must not override the button's actual accessible name.
    ui.btnReset.removeAttribute('aria-label');
    ui.btnQuick.setAttribute('aria-describedby','rp-remaining');
    for (const [input, id] of [[ui.inpTotal,'label-total-balls'],[ui.inpDrawBasic,'label-draw-count'],
      [ui.inpCustomList,'tab-btn-custom'],[ui.inpDrawCustom,'label-custom-draw-count'],[ui.sliderSpeed,'label-speed']]) {
      input.setAttribute('aria-labelledby', id);
    }
  }

  function t(key) {
    return words[key] || key;
  }

  function getLocaleLabel(locale) {
    const row = localeNames[locale];
    if (!row) return locale;
    return `${row.native} (${row.en})`;
  }

  function getFooterContactLabel(locale) {
    const labels = {
      ko: '문의하기',
      en: 'Contact',
      ja: 'お問い合わせ',
      'zh-cn': '联系',
      'zh-tw': '聯絡',
      es: 'Contacto',
      fr: 'Contact',
      de: 'Kontakt',
      'pt-br': 'Contato',
      hi: 'संपर्क',
      ar: 'تواصل',
      ru: 'Контакты',
      id: 'Kontak',
      tr: 'İletişim',
      it: 'Contatti',
      vi: 'Liên hệ',
      th: 'ติดต่อ',
      nl: 'Contact'
    };
    return labels[locale] || labels.en;
  }

  function renderLanguageList(query, listEl) {
    if (!listEl) return;
    const q = String(query || "").trim().toLowerCase();
    const filtered = LANG_OPTIONS.filter((code) => {
      if (!q) return true;
      const row = localeNames[code];
      const haystack = `${code} ${row.native} ${row.en}`.toLowerCase();
      return haystack.includes(q);
    });
    listEl.innerHTML = filtered.map((code) => {
      const active = state.locale === code;
      const row = localeNames[code] || { native: code, en: code };
      return `
        <button type="button" data-lang="${code}" class="w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${active ? "bg-slate-900 text-white" : "hover:bg-slate-100 text-slate-700"}">
          <span class="inline-flex items-center gap-2">

            <span>${getLocaleLabel(code)}</span>
          </span>
        </button>
      `;
    }).join("");
  }

  function openLangMenu(menuEl, searchEl, listEl) {
    if (!menuEl) return;
    menuEl.classList.remove("hidden");
    renderLanguageList(searchEl ? searchEl.value : '', listEl);
    if (searchEl) window.setTimeout(() => searchEl.focus(), 0);
  }

  function closeLangMenu(menuEl) {
    if (!menuEl) return;
    menuEl.classList.add("hidden");
  }

  function closeAllLangMenus() {
    closeLangMenu(ui.langMenu);
    closeLangMenu(ui.langMenuMobile);
  }

  function selectLocale(locale) {
    if (!LANG_SET.has(locale)) return;
    state.locale = locale;
    try { localStorage.setItem('rlt-lang', locale); } catch (e) {}
    try {
      const url = new URL(window.location.href);
      const currentToolMatch = url.pathname.match(/^\/(?:(ko|en|ja|zh-cn|zh-tw|es|fr|de|pt-br|hi|ar|ru|id|tr|it|vi|th|nl)\/)?(roulette|luckydraw|ladder|coinflip|dice)\/?$/i);
      if (currentToolMatch) {
        const tool = currentToolMatch[2].toLowerCase();
        const nextPath = locale === 'ko' ? `/${tool}/` : `/${locale}/${tool}/`;
        window.location.assign(`${nextPath}${url.hash}`);
        return;
      } else {
        if (locale === 'ko') url.searchParams.delete('lang');
        else url.searchParams.set('lang', locale);
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch (e) {}
    applyI18n();
    closeAllLangMenus();
  }

  function setText(id, key) {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key);
  }

  const numberHeading = document.getElementById('hero-title').textContent;
  function applyI18n() {
    document.documentElement.lang = state.locale;


    setText('nav-spin', 'navSpin');
    setText('nav-lotto', 'navLotto');
    setText('nav-history', 'navHistory');
    setText('nav-coin', 'navCoin');
    setText('nav-dice', 'navDice');
    setText('nav-guide', 'navGuide');
    setText('tab-btn-basic', 'tabBasic');
    setText('tab-btn-custom', 'tabCustom');
    setText('label-total-balls', 'labelTotalBalls');
    setText('label-draw-count', 'labelDrawCount');
    setText('label-custom-draw-count', 'labelCustomDrawCount');
    if (ui.inpCustomList) ui.inpCustomList.placeholder = t('customPlaceholder');
    setText('label-sound', 'labelSound');
    setText('label-speed', 'labelSpeed');
    setText('label-btn-quick', 'btnQuick');
    setText('label-btn-draw', 'btnDraw');
    setText('label-btn-draw-mobile', 'btnDraw');
    const [reset] = drawLabels[state.locale] || drawLabels.en;
    document.getElementById('label-btn-reset').textContent = reset;
    if (ui.btnResetMobile) document.getElementById('label-btn-reset-mobile').textContent = reset;
    setText('label-result-title', 'resultTitle');
    setText('sort-order', 'sortOrder');
    setText('sort-asc', 'sortAsc');
    setText('label-btn-copy', 'btnCopy');
    setText('label-history-title', 'historyTitle');
    setText('label-btn-export', 'btnExport');
    setText('guide-title', 'guideTitle');
    setText('faq1-q', 'faq1Q');
    setText('faq1-a', 'faq1A');
    setText('faq2-q', 'faq2Q');
    setText('faq2-a', 'faq2A');
    setText('faq3-q', 'faq3Q');
    setText('faq3-a', 'faq3A');
    setText('faq4-q', 'faq4Q');
    setText('faq4-a', 'faq4A');
    setText('footer-terms', 'footerTerms');
    setText('footer-privacy', 'footerPrivacy');
    if (document.getElementById('footer-terms')) document.getElementById('footer-terms').textContent = t('footerTerms');
    if (document.getElementById('footer-privacy')) document.getElementById('footer-privacy').textContent = t('footerPrivacy');
    if (ui.footerContact) ui.footerContact.textContent = getFooterContactLabel(state.locale);
    ui.statusBanner.textContent = t('statusReady');
    ui.fullscreenLabel.textContent = document.fullscreenElement ? t('fullscreenExit') : t('fullscreen');
    if (ui.fullscreenHintText) ui.fullscreenHintText.textContent = t('fullscreenHint');
    const localeUi = localeUiLabels[state.locale] || localeUiLabels.en;
    ui.langButtonLabel.textContent = localeUi.button;
    ui.langSearch.placeholder = localeUi.search;
    if (ui.langSearchMobile) ui.langSearchMobile.placeholder = localeUi.search;
    if (ui.langTrigger) ui.langTrigger.setAttribute('aria-label', localeUi.aria);
    if (ui.langTriggerMobile) ui.langTriggerMobile.setAttribute('aria-label', localeUi.aria);
    ui.langCurrentFlag.alt = (localeNames[state.locale] && localeNames[state.locale].native) || state.locale;
    if (ui.langCurrentFlagMobile) {
      ui.langCurrentFlagMobile.alt = (localeNames[state.locale] && localeNames[state.locale].native) || state.locale;
    }
    // The legacy language list is populated only if its menu opens.
    window.RLTUtils.syncLangLinks(state.locale);

    updateSpeedLabel();
    renderHistory();
    renderSlots(state.currentResult);
    applyModeHeading();
    updateCustomHint();
  }

  function applyModeHeading() {
    const titleEl = document.getElementById('hero-title');
    if (!titleEl) return;
    titleEl.textContent = state.mode === 'custom' ? t('heroTitleCustom') : numberHeading;
  }

  function updateCustomHint() {
    if (!ui.customHint) return;
    const showHint = state.locale === 'en' && state.mode === 'basic';
    ui.customHint.classList.toggle('hidden', !showHint);
  }

  function updateSpeedLabel() {
    ui.labelSpeedVal.textContent = t(`speed${ui.sliderSpeed.value}`);
  }

  function showFullscreenHint() {
    if (!ui.fullscreenHint) return;
    ui.fullscreenHint.classList.remove('hidden');
    clearTimeout(state.fullscreenHintTimer);
    state.fullscreenHintTimer = setTimeout(() => {
      ui.fullscreenHint.classList.add('hidden');
    }, 4200);
  }

  class Ball {
    constructor(id, label, radius) {
      this.id = id;
      this.label = String(label);
      this.r = radius;
      const theta = id * 2.39996323;
      const dist = Math.min(RADIUS - radius, Math.sqrt(id + 0.5) * radius * 1.38);
      this.x = CX + dist * Math.cos(theta);
      this.y = CY + dist * Math.sin(theta);
      this.vx = (Math.random() - 0.5) * 4;
      this.vy = (Math.random() - 0.5) * 4;
      this.state = 'mixing';
      this.color = ballColors[id % ballColors.length];
    }

    update() {
      if (this.state === 'drawn') return;

      if (this.state === 'suction') {
        const tx = CX;
        const ty = CY - RADIUS - 20;
        this.vx = (tx - this.x) * 0.09;
        this.vy = (ty - this.y) * 0.09;
        this.x += this.vx;
        this.y += this.vy;
        if (this.y < ty + 26) this.state = 'drawn';
        return;
      }

      this.vy += 0.25;
      if (this.y > CY + 40 && Math.abs(this.x - CX) < 110) {
        this.vy -= Math.random() * 1.2 + 0.5;
        this.vx += (Math.random() - 0.5) * 0.8;
      }

      this.vx *= 0.99;
      this.vy *= 0.99;
      this.x += this.vx;
      this.y += this.vy;

      const dx = this.x - CX;
      const dy = this.y - CY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > RADIUS - this.r) {
        const nx = dx / dist;
        const ny = dy / dist;
        this.x = CX + nx * (RADIUS - this.r);
        this.y = CY + ny * (RADIUS - this.r);
        const dot = this.vx * nx + this.vy * ny;
        this.vx = (this.vx - 2 * dot * nx) * 0.8;
        this.vy = (this.vy - 2 * dot * ny) * 0.8;
      }
    }

    draw(context) {
      if (this.state === 'drawn') return;
      context.beginPath();
      context.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      context.fillStyle = this.color;
      context.fill();
      context.strokeStyle = 'rgba(255,255,255,0.9)';
      context.lineWidth = 2;
      context.stroke();
      context.fillStyle = '#182239';
      context.font = `bold ${this.r * 0.88}px Pretendard, system-ui, sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      // When only part of a large drum fits, don't suggest only those tickets can win.
      if(state.availableIds.length<=160 && this.label.length<=6)context.fillText(this.label, this.x, this.y + 1, this.r * 1.65);
    }
  }

  function resolveCollisions() {
    for (let i = 0; i < state.balls.length; i++) {
      const a = state.balls[i];
      if (a.state !== 'mixing') continue;
      for (let j = i + 1; j < state.balls.length; j++) {
        const b = state.balls[j];
        if (b.state !== 'mixing') continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const min = a.r + b.r;
        if (dist > 0 && dist < min) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (min - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          a.vx -= nx * 0.3;
          a.vy -= ny * 0.3;
          b.vx += nx * 0.3;
          b.vy += ny * 0.3;
        }
      }
    }
  }

  // Pause only the decorative drum. The draw and its timers are independent.
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let drumVisible=true;
  function loop() {
    state.raf=null;
    if(!drumVisible||document.hidden)return;
    ctx.clearRect(0,0,600,600);
    const moving=state.balls.length>0&&!reducedMotion.matches;
    if(moving){
      for(const ball of state.balls)ball.update();
      resolveCollisions();
    }
    for(const ball of state.balls)ball.draw(ctx);
    if(moving)state.raf=requestAnimationFrame(loop);
  }
  function refreshDrum(){
    cancelAnimationFrame(state.raf);
    loop();
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      const visible=entries[entries.length-1].isIntersecting;
      if(visible===drumVisible)return;
      drumVisible=visible;
      refreshDrum();
    });
    observer.observe(ui.canvas);
  }
  document.addEventListener('visibilitychange',refreshDrum);
  reducedMotion.addEventListener?.('change',refreshDrum);

  function pickNextBallId(available) {
    if (!available.length) return null;
    if(window.PickTickets&&Random.index)return window.PickTickets.take(available,Random.index(available.length));
    const id=Random.choice(available);
    available.splice(available.indexOf(id),1);
    return id;
  }

  function initEngine(pool) {
    cancelAnimationFrame(state.raf);
    const r = getBallRadius(state.availableIds.length);
    // Large custom lists still draw from the complete pool. Bound canvas work only.
    state.balls = state.availableIds.slice(0, 160).map(id => new Ball(id, pool[id], r));
    loop();
  }

  function customPool(){
    const rows = window.RPickPaste ? RPickPaste.entries(ui.inpCustomList) : parseEntries(ui.inpCustomList.value, {allowDuplicates:true});
    const unique = Array.from(new Set(rows)),note=document.getElementById('ticket-unique');
    if(note){
      note.hidden=rows.length===unique.length;
      note.querySelector('b').textContent=unique.length+' / '+rows.length;
    }
    return unique;
  }

  function eligibleIds(){
    const used=state.used[state.mode];
    if(window.PickDrawFile)return window.PickDrawFile.eligible(state.pool,used);
    return state.pool.flatMap((name,i)=>used.has(name)?[]:[i]);
  }

  function syncCustomPoolSmooth() {
    if(state.prizes||state.drawing||state.directory)return;
    state.currentPrize='';
    state.pool=customPool();
    state.availableIds=eligibleIds();
    state.currentResult=[];
    const radius=getBallRadius(state.availableIds.length);
    const oldByLabel=new Map(state.balls.map(b=>[b.label,b]));
    state.balls=state.availableIds.slice(0,160).map(id=>{
      const label=state.pool[id],existing=oldByLabel.get(label);
      if(!existing)return new Ball(id,label,radius);
      existing.id=id;
      existing.color=ballColors[id%ballColors.length];
      existing.r=radius;
      return existing;
    });
    renderSlots([]);
    if(!state.raf)loop();
  }

  // In a raffle, the next draw uses only the remaining numbers. Reset
  // restores the full range without clearing the draw log.
  const poolActions={
    ko:['{n}개 중 {k}개 뽑기','{n}개로 초기화'],
    en:['Draw {k} of {n}','Reset to {n}'],
    ja:['{n}個から{k}個引く','{n}個に戻す'],
    'zh-cn':['从{n}个中抽{k}个','重置为{n}个'],
    'zh-tw':['從{n}個中抽{k}個','重設為{n}個'],
    es:['Sacar {k} de {n}','Volver a {n}'],
    fr:['Tirer {k} sur {n}','Revenir à {n}'],
    de:['{k} aus {n} ziehen','Zurück auf {n}'],
    'pt-br':['Sortear {k} de {n}','Voltar a {n}'],
    hi:['{n} में से {k} चुनें','फिर से {n} रखें'],
    ar:['اسحب {k} من {n}','إعادة العدد إلى {n}'],
    ru:['Выбрать {k} из {n}','Вернуть все {n}'],
    id:['Undi {k} dari {n}','Kembali ke {n}'],
    tr:['{n} içinden {k} çek','Başa dön ({n})'],
    it:['Estrai {k} su {n}','Torna a {n}'],
    vi:['Rút {k} trong {n}','Đặt lại về {n}'],
    th:['สุ่ม {k} จาก {n}','รีเซ็ตเป็น {n}'],
    nl:['Trek {k} uit {n}','Terug naar {n}']
  };
  const undoResetLabels={
    "ko": "초기화 취소",
    "en": "Undo reset",
    "ja": "リセットを取り消す",
    "zh-cn": "撤销重置",
    "zh-tw": "復原重設",
    "es": "Deshacer reinicio",
    "fr": "Annuler la remise à zéro",
    "de": "Zurücksetzen rückgängig machen",
    "pt-br": "Desfazer reinício",
    "hi": "रीसेट वापस लें",
    "ar": "التراجع عن إعادة الضبط",
    "ru": "Отменить сброс",
    "id": "Batalkan reset",
    "tr": "Sıfırlamayı geri al",
    "it": "Annulla ripristino",
    "vi": "Hoàn tác đặt lại",
    "th": "เลิกทำการรีเซ็ต",
    "nl": "Reset ongedaan maken"
  };
  // A reset is reversible only for this exact pool and only before a new draw.
  // File loads, edits and mode changes all replace the pool array.
  let resetPoint=null;
  function syncDrawActions(){
    if(resetPoint&&(state.pool!==resetPoint.pool||state.mode!==resetPoint.mode||
        state.prizes||state.drawing))resetPoint=null;
    const left=state.availableIds.length, total=state.pool.length, count=getDrawCount();
    const numeric=state.mode==='basic'&&!state.prizes;
    const [pick,restore]=poolActions[state.locale]||poolActions.en;
    const reset=(drawLabels[state.locale]||drawLabels.en)[0];
    const resetText=resetPoint?undoResetLabels[state.locale]:
      numeric&&left<total?restore.replace('{n}',total.toLocaleString(state.locale)):reset;
    const drawText=numeric&&(left<total||resetPoint)&&count>0&&count<=left?
      pick.replace('{n}',left.toLocaleString(state.locale)).replace('{k}',count.toLocaleString(state.locale)):t('btnDraw');
    for(const suffix of ['','-mobile']){
      const start=document.getElementById('label-btn-draw'+suffix);
      const back=document.getElementById('label-btn-reset'+suffix);
      if(start&&start.textContent!==drawText)start.textContent=drawText;
      if(back&&back.textContent!==resetText)back.textContent=resetText;
    }
  }
  function resetPool(){
    if(state.prizes||state.drawing)return;
    syncDrawActions();
    if(resetPoint){
      const {used,result,prize,order}=resetPoint;
      resetPoint=null;
      state.used[state.mode]=used;
      state.availableIds=eligibleIds();
      state.currentResult=result;
      state.currentPrize=prize;
      state.sortMode=order;
      renderSlots(result);
      initEngine(state.pool);
      return;
    }
    const used=state.used[state.mode];
    const saved={mode:state.mode,used,result:state.currentResult,
      prize:state.currentPrize,order:state.sortMode};
    state.used[state.mode]=new Set();
    preparePool();
    if(used.size){
      resetPoint={...saved,pool:state.pool};
      syncDrawActions();
    }
  }
  // Keep numeric identity separate from the printed width of a ticket.
  function readRange(first, last) {
    const normalize = s => s.trim().replace(/[０-９٠-٩۰-۹०-९๐-๙]/g, ch => {
      const code = ch.charCodeAt(0);
      return String(code - [0xff10,0x0e50,0x0966,0x06f0,0x0660].find(n => code >= n));
    });
    const a = normalize(first), b = normalize(last);
    if (!/^\d{1,6}$/.test(a) || !/^\d{1,6}$/.test(b)) return {error:'rangeDigits'};
    const from = Number(a), to = Number(b), size = to - from + 1;
    if (size <= 0) return {error:'rangeOrder'};
    if (size > 10000) return {error:'rangeLimit'};
    const width = Math.max(a.startsWith('0') ? a.length : 1, b.startsWith('0') ? b.length : 1);
    return {pool:Array.from({length:size}, (_,i) => String(from+i).padStart(width,'0'))};
  }

  function preparePool() {
    if(state.prizes||state.drawing)return;
    state.currentPrize='';
    state.pool = [];
    if (state.mode === 'basic') {
      const range = readRange(ui.inpFirst.value,ui.inpTotal.value);
      state.rangeError=range.error;
      state.pool=range.pool||[];
      // Changing only the printed width must not put a winner back into the drum.
      if(state.pool.length && state.used.basic.size){
        const width=state.pool[0].startsWith('0')?state.pool[0].length:1;
        state.used.basic=new Set(Array.from(state.used.basic,n=>String(Number(n)).padStart(width,'0')));
      }
    } else {
      state.pool = customPool();
    }
    state.availableIds = eligibleIds();
    state.currentResult = [];
    renderSlots([]);
    initEngine(state.pool);
  }

  function switchTab(mode) {
    if (state.prizes || state.drawing || state.directory && mode!=='custom' || (state.mode === mode && ui.tabBasicBtn.hasAttribute('aria-pressed'))) return;
    showMode(mode);
    preparePool();
  }

  function showMode(mode){
    state.mode = mode;
    ui.tabBasicBtn.setAttribute('aria-pressed', String(mode === 'basic'));
    ui.tabCustomBtn.setAttribute('aria-pressed', String(mode === 'custom'));
    if (mode === 'basic') {
      ui.tabBasic.classList.add('active');
      ui.tabCustom.classList.remove('active');
      ui.tabBasicBtn.className = 'flex-1 py-2.5 text-xs font-semibold rounded-xl bg-white shadow-sm text-slate-900 border border-slate-200/60';
      ui.tabCustomBtn.className = 'flex-1 py-2.5 text-xs font-medium rounded-xl text-slate-500 hover:text-slate-900';
    } else {
      ui.tabCustom.classList.add('active');
      ui.tabBasic.classList.remove('active');
      ui.tabCustomBtn.className = 'flex-1 py-2.5 text-xs font-semibold rounded-xl bg-white shadow-sm text-slate-900 border border-slate-200/60';
      ui.tabBasicBtn.className = 'flex-1 py-2.5 text-xs font-medium rounded-xl text-slate-500 hover:text-slate-900';
    }
    applyModeHeading();
    updateCustomHint();
  }

  function readSession(){
    const {mode,pool,directory,history,prizes}=state;
    const basic=mode==='basic';
    const count=Number(ui.prizes?.regularCount?.(basic)??(basic?ui.inpDrawBasic:ui.inpDrawCustom).value);
    const drawCount=Number.isSafeInteger(count)&&count>=1&&count<=10000?count:1;
    return {mode,pool,used:state.used[mode],directory,history,lastDraw:state.lastDraw,prizes,drawCount,
      order:state.sortMode,speed:Number(ui.sliderSpeed.value),prize:state.currentPrize,
      last:state.currentResult.map(item=>item.label),customPresent:!!ui.inpCustomList.value.trim()};
  }

  function restoreSession(data){
    if(state.drawing)return;
    const {directory,used,availableIds,currentResult}=window.PickDrawFile.recover(data);
    const basic=data.mode==='basic';
    state.prizes=null;
    state.directory=null;
    ui.prizes?.update();
    // Files store just the active pool. Clear any stale values on the other tab.
    ui.inpFirst.value=basic?data.pool[0]:ui.inpFirst.defaultValue;
    ui.inpTotal.value=basic?data.pool.at(-1):ui.inpTotal.defaultValue;
    state.rangeError=null;
    ui.inpDrawBasic.value=basic?String(data.drawCount):ui.inpDrawBasic.defaultValue;
    ui.inpDrawCustom.value=basic?ui.inpDrawCustom.defaultValue:String(data.drawCount);
    const custom=basic?[]:data.pool;
    if(window.RPickPaste)window.RPickPaste.replace(ui.inpCustomList,custom);
    else ui.inpCustomList.value=custom.join('\n');
    ui.inpCustomList.scrollTop=0;
    const note=document.getElementById('ticket-unique');
    if(note)note.hidden=true;
    ui.sliderSpeed.value=String(data.speed);
    updateSpeedLabel();
    state.used={basic:new Set(),custom:new Set()};
    state.used[data.mode]=used;
    Object.assign(state,{pool:data.pool,availableIds,directory,
      history:data.history.map((item,i)=>({...item,draw:item.draw??i+1})),
      lastDraw:data.lastDraw??data.history.at(-1)?.draw??data.history.length,
      currentResult,currentPrize:data.prize,prizes:data.prizes,sortMode:data.order,quickMode:false});
    showMode(data.mode);
    renderHistory();
    renderSlots(state.currentResult);
    initEngine(state.pool);
  }

  function getDrawCount() {
    if(state.prizes)return state.prizes[0]?.count||0;
    const input = state.mode === 'basic' ? ui.inpDrawBasic : ui.inpDrawCustom;
    const val = Number(input.value);
    return input.validity.valid && Number.isSafeInteger(val) && val >= 1 ? val : 0;
  }

  function matchesRange(button) {
    return ui.inpFirst.value==='1' && ui.inpTotal.value===button.dataset.pool &&
      ui.inpDrawBasic.validity.valid&&Number(ui.inpDrawBasic.value)===Number(button.dataset.picks);
  }
  function rangeLocked() {
    return state.mode!=='basic'||state.drawing||!!state.prizes||!!state.directory;
  }
  function syncRanges() {
    for(const button of ui.quickRanges) {
      button.disabled=rangeLocked();
      button.setAttribute('aria-pressed',String(matchesRange(button)));
    }
  }
  function chooseRange(button) {
    if(rangeLocked()||matchesRange(button))return;
    ui.inpFirst.value='1';
    ui.inpTotal.value=button.dataset.pool;
    ui.inpDrawBasic.value=button.dataset.picks;
    // Just like typing the numbers, a preset must keep prior winners excluded.
    preparePool();
  }

  function updateAvailability() {
    syncDrawActions();
    syncRanges();
    for(const input of [ui.inpFirst,ui.inpTotal])input.toggleAttribute('data-wide',input.value.trim().length>=6);
    const [, remaining] = drawLabels[state.locale] || drawLabels.en;
    const count = getDrawCount();
    const left = state.availableIds.length;
    const finished=state.prizes?.length===0;
    const basic=state.mode==='basic';
    const rangeError=basic&&state.rangeError;
    const limit=Math.min(left,10000);
    const invalid=!!left&&(!count||count>limit);
    const exhausted=!!state.pool.length&&!left;
    const error=finished?'':rangeError?t(rangeError):
      exhausted?t('exhausted'):invalid?remaining+' '+left+' · '+t(basic?'labelDrawCount':'labelCustomDrawCount')+' 1–'+limit:'';
    ui.inpFirst.disabled=rangeLocked();
    ui.btnColumn.hidden=state.drawing||state.currentResult.length<2;
    ui.enlarge.hidden=!state.currentResult.length||state.drawing;
    ui.problem.hidden=!error||state.drawing;
    if(ui.problemText.textContent!==error)ui.problemText.textContent=error;
    ui.adjust.hidden=!invalid||!!state.prizes;
    ui.adjust.textContent=t('adjustCount').replace('{n}',String(limit));
    for(const input of [ui.inpFirst,ui.inpTotal])input.setAttribute('aria-invalid',String(!!rangeError));
    ui.inpDrawBasic.setAttribute('aria-invalid',String(basic&&invalid));
    ui.inpDrawCustom.setAttribute('aria-invalid',String(!basic&&invalid));
    ui.syncCounts?.forEach(sync=>sync());
    // In RTL, a spaced slash visually reverses the two numbers.
    ui.remaining.textContent = remaining + ' ' + left + (state.locale==='ar'?' من ':' / ') + state.pool.length;
    ui.statusBanner.textContent = state.drawing ? t('statusDrawing') : '';
    for (const button of [ui.btnDraw, ui.btnDrawMobile]) {
      if (button) button.disabled = state.drawing || finished || !left || !!error;
    }
    ui.btnQuick.disabled=state.drawing?state.quickMode:finished||!left||!!error;
    document.getElementById('label-btn-quick').textContent=state.drawing&&ui.skipLabel?ui.skipLabel:t('btnQuick');
    for (const button of [ui.btnCopy, ui.btnSortOrder, ui.btnSortAsc]) button.disabled = state.drawing || !state.currentResult.length;
    for (const button of [ui.tabBasicBtn, ui.tabCustomBtn, ui.sliderSpeed]) button.disabled = state.drawing;
    ui.prizes?.update();
    ui.directory?.update();
    ui.syncOptions?.();
    ui.files?.lock(state.drawing);
    const keep=document.getElementById('draw-file-hint');
    if(keep)keep.hidden=!!state.prizes||!left||state.mode==='basic'||!state.used.custom.size;
  }

  function getResultBallVisual(id) {
    return { background: ballColors[id % ballColors.length], color: '#182239' };
  }

  function createResultBallNode(item) {
    const node = document.createElement('div');
    if (!item) {
      node.className = 'result-ball empty';
      node.setAttribute('aria-hidden','true');
      return node;
    }
    const visual = getResultBallVisual(item.id);
    node.className = 'result-ball';
    node.style.background = visual.background;
    node.style.color = visual.color;
    node.textContent = item.label;
    node.title = item.label;
    return node;
  }

  async function animateResultTransfer(item, speed) {
    if (!ui.machineWrap || !ui.resultSlots) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = ui.resultSlots.querySelector('.result-ball.empty');
    if (!target) return;
    const bottom=target.getBoundingClientRect().bottom-ui.resultSlots.getBoundingClientRect().bottom;
    if(bottom>0)ui.resultSlots.scrollTop+=bottom+4;

    const machineRect = ui.machineWrap.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (!machineRect.width || !targetRect.width) return;

    const startX = machineRect.left + (CX / 600) * machineRect.width;
    const startY = machineRect.top + ((CY - RADIUS - 20) / 600) * machineRect.height;
    const endX = targetRect.left + targetRect.width / 2;
    const endY = targetRect.top + targetRect.height / 2;

    const visual = getResultBallVisual(item.id);
    const fly = document.createElement('div');
    fly.className = 'draw-fly-ball';
    fly.style.left = `${startX}px`;
    fly.style.top = `${startY}px`;
    fly.style.background = visual.background;
    fly.style.color = visual.color;
    fly.textContent = item.label;
    document.body.appendChild(fly);

    const duration = speed === 1 ? 820 : (speed === 2 ? 620 : 460);
    const peak = Math.max(30, Math.min(96, Math.abs(endY - startY) * 0.38));
    const curve = (Math.random() * 18 + 10) * (Math.random() < 0.5 ? -1 : 1);
    const rotateStart = (Math.random() * 22 - 11);

    await new Promise((resolve) => {
      const started = performance.now();
      const tick = (now) => {
        if(state.quickMode){fly.remove();resolve();return}
        const progress = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const sideDrift = Math.sin(Math.PI * eased) * curve;
        const x = startX + (endX - startX) * eased + sideDrift;
        const y = startY + (endY - startY) * eased - Math.sin(Math.PI * eased) * peak;
        const scale = 1.16 - eased * 0.22 + Math.sin(Math.PI * eased) * 0.04;
        const rot = rotateStart * (1 - eased) + 5 * eased;

        fly.style.left = `${x}px`;
        fly.style.top = `${y}px`;
        fly.style.transform = `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`;
        fly.style.boxShadow = `inset 0 -2px 6px rgba(15,23,42,0.08), 0 ${10 + (1 - eased) * 6}px ${18 + (1 - eased) * 8}px rgba(15,23,42,0.2)`;
        fly.style.opacity = progress > 0.8 ? String((1 - progress) / 0.2) : '1';

        if (progress < 1) {
          requestAnimationFrame(tick);
          return;
        }

        const ring = document.createElement('div');
        ring.className = 'draw-land-ring';
        ring.style.left = `${endX}px`;
        ring.style.top = `${endY}px`;
        document.body.appendChild(ring);
        setTimeout(() => ring.remove(), 380);

        fly.remove();
        resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  function orderedResults(results) {
    if (state.sortMode !== 'asc' || state.drawing) return results;
    const collator = new Intl.Collator(state.locale, { numeric: true });
    return [...results].sort((a, b) => collator.compare(a.label, b.label));
  }

  function refreshCount(){
    if(state.currentResult.length)updateAvailability();
    else renderSlots([]);
  }

  function renderSlots(results) {
    resetCopy();
    const list = orderedResults(results);
    const slots = list.length && !state.drawing ? list.length : Math.min(getDrawCount(), state.availableIds.length, 100);
    // A set of short codes (including 007) fits in one row on a phone.
    // Use the full pool so the animation and the finished draw use the same
    // slot geometry. A single longer label keeps the normal text list.
    const custom = state.mode === 'custom' || state.pool.at(-1)?.length>3;
    const shortCode = value => /^\d{1,3}$/.test(value);
    const compact = custom && state.pool.length > 0 && state.pool.every(shortCode)
      && list.every(item => shortCode(item.label));
    ui.resultSlots.classList.toggle('rp-list-slots', custom);
    ui.resultSlots.classList.toggle('rp-code-slots', compact);
    ui.resultSlots.classList.toggle('rp-number-slots', custom && state.mode==='basic');
    ui.btnSortOrder.setAttribute('aria-pressed', String(state.sortMode === 'order'));
    ui.btnSortAsc.setAttribute('aria-pressed', String(state.sortMode === 'asc'));
    ui.showResults(list,Math.max(slots,list.length));
    updateAvailability();
  }

  const undoLabels = {"ko":"실행 취소","en":"Undo","ja":"元に戻す","zh-cn":"撤销","zh-tw":"復原","es":"Deshacer","fr":"Annuler","de":"Rückgängig","pt-br":"Desfazer","hi":"पहले जैसा करें","ar":"تراجع","ru":"Отменить","id":"Urungkan","tr":"Geri al","it":"Annulla","vi":"Hoàn tác","th":"เลิกทำ","nl":"Ongedaan maken"};
  const clearLabels = {
    "ko": [
      "기록 비우기",
      "추첨 기록 {n}건을 모두 지울까요? 현재 남은 항목은 바뀌지 않습니다."
    ],
    "en": [
      "Clear history",
      "Clear all {n} draws from history? The entries available for the next draw will stay the same."
    ],
    "ja": [
      "履歴を消去",
      "抽選履歴を全{n}件消去しますか？次の抽選の対象は変わりません。"
    ],
    "zh-cn": [
      "清空记录",
      "清空全部 {n} 条抽取记录吗？下次可抽取的项目不变。"
    ],
    "zh-tw": [
      "清空紀錄",
      "清空全部 {n} 筆抽取紀錄嗎？下次可抽取的項目不變。"
    ],
    "es": [
      "Borrar historial",
      "¿Borrar los {n} sorteos del historial? Las opciones para el próximo sorteo no cambiarán."
    ],
    "fr": [
      "Effacer l’historique",
      "Effacer les {n} tirages de l’historique ? Les éléments disponibles pour le prochain tirage ne changent pas."
    ],
    "de": [
      "Verlauf löschen",
      "Alle {n} Ziehungen aus dem Verlauf löschen? Die Auswahl für die nächste Ziehung bleibt gleich."
    ],
    "pt-br": [
      "Limpar histórico",
      "Apagar os {n} sorteios do histórico? Os itens disponíveis para o próximo sorteio não mudam."
    ],
    "hi": [
      "इतिहास मिटाएँ",
      "सभी {n} ड्रॉ का इतिहास मिटाएँ? अगले ड्रॉ के लिए उपलब्ध प्रविष्टियाँ नहीं बदलेंगी।"
    ],
    "ar": [
      "مسح السجل",
      "هل تريد مسح السحوبات كلها ({n})؟ لن تتغير العناصر المتاحة للسحب التالي."
    ],
    "ru": [
      "Очистить историю",
      "Удалить все записи из истории ({n})? Набор участников следующего розыгрыша не изменится."
    ],
    "id": [
      "Hapus riwayat",
      "Hapus semua {n} undian dari riwayat? Pilihan untuk undian berikutnya tidak berubah."
    ],
    "tr": [
      "Geçmişi temizle",
      "Geçmişteki {n} çekiliş silinsin mi? Sonraki çekilişe katılacaklar değişmez."
    ],
    "it": [
      "Cancella cronologia",
      "Cancellare tutte le estrazioni dalla cronologia ({n})? Le voci disponibili per la prossima estrazione restano invariate."
    ],
    "vi": [
      "Xóa lịch sử",
      "Xóa cả {n} lượt rút khỏi lịch sử? Các mục có thể rút ở lượt tiếp theo không thay đổi."
    ],
    "th": [
      "ล้างประวัติ",
      "ล้างประวัติการจับสลากทั้ง {n} ครั้งไหม รายการที่ยังจับได้ในรอบถัดไปจะไม่เปลี่ยนแปลง"
    ],
    "nl": [
      "Geschiedenis wissen",
      "Alle {n} trekkingen uit de geschiedenis wissen? De beschikbare opties voor de volgende trekking blijven gelijk."
    ]
  };
  const roundText={
    "ko": [
      "번호·경품 검색",
      "저장할 때는 전체 회차가 포함됩니다.",
      "검색 결과가 없습니다.",
      "당첨 번호 검색",
      "검색된 회차의 당첨자 전원만 내보내기"
    ],
    "en": [
      "Search numbers or prizes",
      "Exports include all rounds.",
      "No matches.",
      "Search winning tickets",
      "Export all winners from matching rounds only"
    ],
    "ja": [
      "番号・賞品を検索",
      "保存には全回が含まれます。",
      "該当する結果はありません。",
      "当選番号を検索",
      "検索に一致した回の当選者全員のみを書き出す"
    ],
    "zh-cn": [
      "搜索号码或奖品",
      "导出时包括所有轮次。",
      "没有匹配结果。",
      "搜索中奖号码",
      "仅导出匹配轮次的全部中奖者"
    ],
    "zh-tw": [
      "搜尋號碼或獎品",
      "匯出時包含所有輪次。",
      "沒有符合的結果。",
      "搜尋中獎號碼",
      "只匯出符合搜尋條件之回合的所有得獎者"
    ],
    "es": [
      "Buscar número o premio",
      "Se exportan todas las rondas.",
      "Sin resultados.",
      "Buscar número ganador",
      "Exportar a todos los ganadores solo de las rondas encontradas"
    ],
    "fr": [
      "Numéro ou lot",
      "L’export inclut tous les tirages.",
      "Aucun résultat.",
      "Rechercher un numéro gagnant",
      "Exporter tous les gagnants des tours trouvés uniquement"
    ],
    "de": [
      "Nummer oder Preis suchen",
      "Der Export enthält alle Runden.",
      "Keine Treffer.",
      "Gewinnnummer suchen",
      "Alle Gewinner nur aus den gefundenen Runden exportieren"
    ],
    "pt-br": [
      "Buscar número ou prêmio",
      "A exportação inclui todas as rodadas.",
      "Nenhum resultado.",
      "Buscar número sorteado",
      "Exportar todos os ganhadores apenas das rodadas encontradas"
    ],
    "hi": [
      "नंबर या इनाम खोजें",
      "फ़ाइल में सभी राउंड शामिल हैं।",
      "कोई नतीजा नहीं मिला।",
      "विजेता नंबर खोजें",
      "सिर्फ़ खोज में मिले राउंड के सभी विजेता निर्यात करें"
    ],
    "ar": [
      "ابحث عن رقم أو جائزة",
      "يشمل التصدير جميع الجولات.",
      "لا توجد نتائج.",
      "ابحث عن رقم فائز",
      "تصدير جميع الفائزين من الجولات المطابقة فقط"
    ],
    "ru": [
      "Номер или приз",
      "В файл войдут все розыгрыши.",
      "Нет совпадений.",
      "Найти выигрышный номер",
      "Экспортировать всех победителей только из найденных раундов"
    ],
    "id": [
      "Cari nomor atau hadiah",
      "Semua putaran ikut diekspor.",
      "Tidak ada hasil.",
      "Cari nomor pemenang",
      "Ekspor semua pemenang hanya dari ronde yang cocok"
    ],
    "tr": [
      "Numara veya ödül ara",
      "Tüm turlar dışa aktarılır.",
      "Sonuç bulunamadı.",
      "Kazanan numarayı ara",
      "Yalnızca eşleşen turlardaki tüm kazananları dışa aktar"
    ],
    "it": [
      "Cerca numero o premio",
      "Il file include tutte le estrazioni.",
      "Nessun risultato.",
      "Cerca numero vincente",
      "Esporta tutti i vincitori dei soli turni trovati"
    ],
    "vi": [
      "Tìm số hoặc giải thưởng",
      "Tệp xuất gồm tất cả các lượt rút.",
      "Không có kết quả.",
      "Tìm số trúng thưởng",
      "Chỉ xuất tất cả người trúng trong các lượt tìm thấy"
    ],
    "th": [
      "ค้นหาหมายเลขหรือรางวัล",
      "ไฟล์ที่ส่งออกมีผลทุกรอบ",
      "ไม่พบผลลัพธ์",
      "ค้นหาหมายเลขที่ถูกรางวัล",
      "ส่งออกผู้ชนะทุกคนเฉพาะรอบที่ค้นพบ"
    ],
    "nl": [
      "Zoek nummer of prijs",
      "De export bevat alle rondes.",
      "Geen resultaten.",
      "Zoek winnend nummer",
      "Alle winnaars van alleen de gevonden rondes exporteren"
    ]
  };
  function matchOption(id){
    const box=document.createElement('input'),label=document.createElement('label');
    box.type='checkbox';box.id=id;label.className='draw-exact';
    label.append(box,document.createTextNode(ui.historyList.dataset.exact));
    return {box,label};
  }
  const logExact=matchOption('draw-log-exact');
  const roundTools=document.createElement('div'),roundSearch=document.createElement('input');
  const roundPage=document.createElement('select'),roundHits=document.createElement('output'),roundScope=document.createElement('p');
  const roundSize=100;
  const exportMatches=document.createElement('input'),exportRounds=document.createElement('label');
  const exportSummary=document.createElement('span');
  exportMatches.type='checkbox';exportMatches.id='draw-export-matches';
  exportRounds.append(exportMatches,exportSummary);
  let selectedRounds=null;
  // A matching round always travels with all its winners and corresponding names.
  // Never filter the private directory, session file or eligibility with this control.
  ui.exportHistory=()=>selectedRounds&&exportMatches.checked?selectedRounds:state.history;
  exportMatches.onchange=()=>ui.prizes?.history();
  let pageIndex=0,previousList;
  roundTools.id='draw-log-tools';roundTools.hidden=true;
  roundTools.setAttribute('data-clarity-mask','true');
  roundSearch.type='search';roundSearch.id='draw-log-search';roundSearch.dir='auto';
  roundSearch.autocomplete='off';roundSearch.spellcheck=false;
  roundPage.id='draw-log-page';roundPage.dir='ltr';
  roundHits.setAttribute('for',roundSearch.id);roundHits.dir='ltr';
  for(const el of [roundSearch,roundPage])el.setAttribute('aria-controls',ui.historyList.id);
  roundTools.append(roundSearch,roundHits,roundPage,roundScope);
  ui.historyList.before(roundTools);
  roundSearch.oninput=logExact.box.onchange=()=>{pageIndex=0;renderHistory();ui.historyList.scrollTop=0};
  roundPage.onchange=()=>{pageIndex=roundPage.selectedIndex;renderHistory();ui.historyList.scrollTop=0};
  const fold=value=>value.normalize('NFC').toLocaleLowerCase(state.locale);
  // Codes printed on tickets commonly use ASCII ID even in Turkish.
  function ticketFilter(text,exact=false){
    const term=fold(text);
    const code=state.locale==='tr'?text.normalize('NFC').toLowerCase():'';
    const match=(a,b)=>exact?a===b:a.includes(b);
    return value=>match(fold(value),term)||(code&&match(value.normalize('NFC').toLowerCase(),code));
  }
  function visibleRounds(append,restore){
    const [search,scope,empty]=roundText[state.locale]||roundText.en;
    if(append||previousList!==state.history||!state.history.length){
      roundSearch.value='';pageIndex=0;previousList=state.history;
      ui.historyList.scrollTop=0;
    }
    const small=state.history.length<=10;
    const grouped=small&&state.history.length>1&&(
      state.history.some(row=>!!row.prize)||state.history.reduce((sum,row)=>sum+row.results.length,0)>10
    );
    roundTools.hidden=small&&!grouped&&!roundSearch.value;
    roundSearch.placeholder=search;roundSearch.setAttribute('aria-label',search);
    roundPage.setAttribute('aria-label',t('historyTitle')+' · #');
    const term=fold(roundSearch.value.trim());
    if(!term)logExact.box.checked=false;
    const accepts=ticketFilter(roundSearch.value.trim(),logExact.box.checked);
    // Only visible draws and prize labels are searchable, never private directory names.
    const matches=term?[]:null;
    if(matches)state.history.forEach((row,i)=>{if(accepts(row.prize||'')||row.results.some(accepts))matches.push(i)});
    const size=matches?matches.length:state.history.length;
    if(restore!=null){
      const offset=matches?matches.indexOf(restore):restore;
      if(offset<0){roundSearch.value='';return visibleRounds(false,restore)}
      pageIndex=Math.floor((size-1-offset)/roundSize);
    }
    const pages=Math.ceil(size/roundSize);
    pageIndex=Math.max(0,Math.min(pageIndex,pages-1));
    roundHits.hidden=!term;roundHits.textContent=term?size.toLocaleString(state.locale):'';
    roundScope.hidden=!term&&pages<=1;
    selectedRounds=matches?.map(i=>state.history[i])??null;
    if(!term){
      exportMatches.checked=false;roundScope.textContent=scope;
    }else{
      const n=selectedRounds.reduce((sum,row)=>sum+row.results.length,0);
      exportSummary.textContent=(roundText[state.locale]||roundText.en)[4]+' ('+n.toLocaleString(state.locale)+')';
      if(roundScope.firstChild!==exportRounds)roundScope.replaceChildren(exportRounds,logExact.label);
    }
    roundPage.hidden=pages<=1;
    roundPage.replaceChildren();
    if(pages>1){
      for(let i=size,n=1;i>0;i-=roundSize,n++){
        roundPage.add(new Option(term?n+' / '+pages:state.history[i-1].draw+'–'+state.history[Math.max(0,i-roundSize)].draw));
      }
      roundPage.selectedIndex=pageIndex;
    }
    const ids=[],end=size-pageIndex*roundSize;
    for(let i=end-1;i>=Math.max(0,end-roundSize);i--)ids.push(matches?matches[i]:i);
    return {ids,term,empty};
  }
  const removedRecords=[];
  const actions=document.createElement('div');
  const clearRecords=document.createElement('button');
  const undoRecord=document.createElement('button');
  actions.id='draw-record-actions';
  clearRecords.type=undoRecord.type='button';
  clearRecords.id='draw-clear-records';
  undoRecord.id='draw-undo-record';
  actions.append(undoRecord,clearRecords);
  ui.historyList.after(actions);
  clearRecords.onclick=()=>{
    if(state.drawing||!state.history.length)return;
    const prompt=(clearLabels[state.locale]||clearLabels.en)[1];
    if(!window.confirm(prompt.replace('{n}',state.history.length.toLocaleString(state.locale))))return;
    removedRecords.push({list:state.history,index:0,rows:state.history.splice(0),reset:state.lastDraw});
    state.lastDraw=0;
    renderHistory();
    undoRecord.focus({preventScroll:true});
  };
  undoRecord.onclick=()=>{
    if(state.drawing||removedRecords.at(-1)?.list!==state.history)return;
    const {index,rows,reset}=removedRecords.pop();
    if(reset){
      for(const row of state.history)row.draw+=reset;
      state.lastDraw+=reset;
    }
    // New rounds may follow the deletion. Keep their order and eligibility.
    const newer=state.history.splice(index);
    for(const row of rows)state.history.push(row);
    for(const row of newer)state.history.push(row);
    renderHistory(false,index+rows.length-1);
    ui.historyList.querySelector('[data-history-index="'+(index+rows.length-1)+'"]')?.focus();
  };

  function renderHistory(append=false,restore=null) {
    const {ids,term,empty}=visibleRounds(append,restore);
    if(removedRecords.length&&removedRecords.at(-1).list!==state.history)removedRecords.length=0;
    undoRecord.hidden=!removedRecords.length;
    undoRecord.textContent=undoLabels[state.locale]||undoLabels.en;
    clearRecords.hidden=!!term||!state.history.length;
    clearRecords.textContent=(clearLabels[state.locale]||clearLabels.en)[0];
    actions.hidden=clearRecords.hidden&&undoRecord.hidden;
    ui.btnExport.disabled = !state.history.length;
    ui.prizes?.history();
    if(ui.ledger)ui.ledger.hidden=!state.history.length;
    if (!state.history.length) {
      ui.historyList.innerHTML = `<div class="h-full min-h-[140px] flex flex-col items-center justify-center text-slate-400"><p>${t('historyEmpty')}</p></div>`;
      ui.historyList.firstElementChild.prepend(window.RLTUtils.drawIcon('clipboard-list', 25));
      return;
    }
    if(!ids.length){
      const message=document.createElement('p');
      message.className='draw-no-rounds';message.textContent=empty;
      ui.historyList.replaceChildren(message);
      return;
    }
    // A new draw leaves all earlier indices intact. Imports, undo and deletion
    // rebuild the rows so the delete controls still refer to the right round.
    const pane=ui.historyList;
    const single=append&&state.history.length>1&&state.history.length<=roundSize&&pane.childElementCount===state.history.length-1&&pane.firstElementChild.querySelector('[data-round]')?.dataset.round===String(state.history.length-2);
    const markup=i=>`
      <div class="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group">
        <div class="flex items-center gap-3 min-w-0">
          <span class="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-medium text-slate-500" style="width:auto;min-width:24px;flex:none;padding-inline:4px">${state.history[i].draw}</span>
          <div class="min-w-0">
            <button type="button" data-round="${i}" aria-haspopup="dialog"><span class="rp-history-value text-sm font-medium text-slate-900"></span><span class="block text-[11px] text-slate-400"></span></button>
          </div>
        </div>
        <button type="button" style="min-width:44px;min-height:44px;flex:none" data-history-index="${i}" class="text-slate-400 hover:text-red-500 transition-all" aria-label="${(drawLabels[state.locale] || drawLabels.en)[3]} ${state.history[i].draw}">
          <span aria-hidden="true">×</span>
        </button>
      </div>
    `;
    if(single)pane.insertAdjacentHTML('afterbegin',markup(state.history.length-1));
    else pane.innerHTML=ids.map(markup).join('');
    const values=single?[pane.firstElementChild.querySelector('.rp-history-value')]:pane.querySelectorAll('.rp-history-value');
    values.forEach((node,index)=>{
      const i=ids[index],row=state.history[i];
      node.textContent=row.results.join(', ');
      node.dir='auto';
      const open=node.parentElement;
      open.setAttribute('aria-label',t('historyTitle')+' '+row.draw+' · '+row.results.slice(0,3).join(', ')+' · '+t('enlarge'));
      node.nextElementSibling.textContent=row.time+(row.results.length>1?' · '+t('labelDrawCount')+' '+row.results.length:'');
      if(row.prize){
        const badge=document.createElement('strong');
        badge.className='pdraw-history-prize';
        badge.dir='auto';badge.textContent=row.prize;
        open.before(badge);
      }
    });
  }

  function setLocked(flag) {
    state.drawing = flag;
    exportMatches.disabled=roundSearch.disabled=roundPage.disabled=flag;
    undoRecord.disabled = clearRecords.disabled = flag;
    for (const button of ui.historyList.querySelectorAll('[data-history-index],[data-round]')) button.disabled = flag;
    ui.btnDraw.disabled = flag;
    if (ui.btnDrawMobile) ui.btnDrawMobile.disabled = flag;
    ui.btnQuick.disabled = flag;
    ui.btnReset.disabled = flag;
    if (ui.btnResetMobile) ui.btnResetMobile.disabled = flag;
    ui.inpTotal.disabled = flag;
    ui.inpDrawBasic.disabled = flag;
    ui.inpCustomList.disabled = flag;
    ui.inpDrawCustom.disabled = flag;
    if (ui.btnTicket) ui.btnTicket.disabled = flag;
    if (ui.ledger) ui.ledger.disabled = flag;
    updateAvailability();
  }

  function tone(freq, dur, type, vol) {
    if (!ui.togSound.checked) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!state.audio) state.audio = new AudioCtx();
    if (state.audio.state === 'suspended') state.audio.resume();
    const osc = state.audio.createOscillator();
    const gain = state.audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, state.audio.currentTime);
    gain.gain.setValueAtTime(0.0001, state.audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(vol || 0.05, state.audio.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, state.audio.currentTime + dur);
    osc.connect(gain); gain.connect(state.audio.destination);
    osc.start(); osc.stop(state.audio.currentTime + dur + 0.02);
  }

  // A reveal completes the current draw. Wake only its active delay,
  // leaving the selected ticket and the remaining pool untouched.
  let wakeDraw=null,justRevealed=false;
  function pauseDraw(ms){
    return new Promise(resolve=>{
      const finish=()=>{
        clearTimeout(timer);
        wakeDraw=null;
        resolve();
      };
      const timer=setTimeout(finish,ms);
      wakeDraw=finish;
    });
  }
  async function drawSequence(skip) {
    if (state.drawing) return;
    document.dispatchEvent(new Event('rp:tool-start'));
    const drawCount = getDrawCount();
    if (!drawCount || drawCount > state.availableIds.length) {
      updateAvailability();
      return;
    }
    resetPoint=null;syncDrawActions();
    skip = skip || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    state.sortMode = 'order';
    state.quickMode=skip;
    state.currentPrize=state.prizes?.[0]?.name||'';
    // Instant draws run to completion in one task. Keep the logical guard
    // but avoid building and measuring a transient empty result board.
    const instant=skip;
    const trigger=document.activeElement;
    const keyboard=[ui.btnDraw,ui.btnDrawMobile,ui.btnQuick].includes(trigger)&&trigger.matches(':focus-visible');
    state.currentResult = [];
    if(instant)state.drawing=true;
    else {
      setLocked(true);
      renderSlots([]);
    }

    if (!instant && window.innerWidth < 1024) {
      ui.resultSlots.scrollIntoView({ block: 'nearest', behavior:'instant' });
    }

    const available = [...state.availableIds];
    const count = drawCount;

    const speed = Number(ui.sliderSpeed.value);
    const suctionDelay = skip ? 0 : (speed === 1 ? 700 : speed === 2 ? 450 : 250);
    const between = skip ? 0 : (speed === 1 ? 1050 : speed === 2 ? 700 : 420);

    for (let i = 0; i < count; i++) {
      if (!available.length) break;
      skip=skip||state.quickMode;
      const selectedId = pickNextBallId(available);
      if (selectedId == null) break;
      const label = state.pool[selectedId];
      const picked = { id: selectedId, label };

      const ball = state.balls.find((b) => b.id === selectedId);
      if (ball && !skip) {
        ball.state = 'suction';
        tone(650, 0.06, 'triangle', 0.04);
        await pauseDraw(suctionDelay);
      }

      if (!skip&&!state.quickMode) await animateResultTransfer(picked, speed);
      skip=skip||state.quickMode;

      state.currentResult.push(picked);
      if (!skip) {
        const slot = ui.resultSlots.querySelector('.result-ball.empty');
        if (slot) slot.replaceWith(createResultBallNode(picked));
        else ui.resultSlots.append(createResultBallNode(picked));
        tone(420, 0.09, 'sine', 0.06);
      }

      if (!skip && i < count - 1) await pauseDraw(between);
    }

    tone(523, 0.2, 'triangle', 0.07);

    const time = new Date().toLocaleTimeString(state.locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const save = [...state.currentResult];
    if(save.length){
      const results=save.map(r=>r.label);
      for(const name of results)state.used[state.mode].add(name);
      const row={draw:++state.lastDraw,time,prize:state.currentPrize,results};
      if(state.directory&&state.mode==='custom')row.people=window.PickTicketNames.match(state.directory,results);
      state.history.push(row);
    }
    if(state.prizes?.length){
      state.prizes[0].count-=save.length;
      if(!state.prizes[0].count)state.prizes.shift();
    }
    renderHistory(!!save.length);
    // Reveal a new draw without moving the page or disrupting edits to older rows.

    state.availableIds = [...available];
    const displayed = new Map(state.balls.map(b => [b.id, b]));
    state.balls = available.slice(0, 160).map(id => displayed.get(id) || new Ball(id, state.pool[id], getBallRadius(available.length)));
    if (!state.raf) loop();

    if(instant)state.drawing=false;
    else setLocked(false);
    renderSlots(state.currentResult);
    if(save.length)ui.historyList.scrollTop=0;
    if(instant && window.innerWidth<1024)ui.resultSlots.scrollIntoView({block:'nearest',behavior:'instant'});
    // Disabling the trigger during animation drops keyboard focus. Leave it
    // alone if the visitor moved to another control or skipped the animation.
    const lostFocus=document.activeElement===document.body;
    if(keyboard&&(instant||!state.quickMode)&&(lostFocus||document.activeElement===trigger)){
      if(trigger.disabled){
        const target=ui.problem.hidden?ui.resultSlots:ui.problemText;
        target.tabIndex=-1;
        target.focus();
      }else if(lostFocus&&trigger.getClientRects().length){
        trigger.focus({preventScroll:true});
      }
    }
    if (state.currentResult.length) document.dispatchEvent(new Event('rp:tool-result'));
  }

  function exportCsv() {
    const output=ui.exportHistory();
    if (!output.length||state.drawing) return;
    const labels=JSON.parse(document.getElementById('pdraw-labels').textContent);
    const awards=output.some(row=>row.prize);
    const header=awards?labels.columns:[labels.columns[0],labels.columns[2],t('resultTitle')];
    const rows=awards?window.PickPrizes.entries(output,labels.pending):
      output.map(item=>[item.draw,item.time,item.results.join(' | ')]);
    downloadCsv(`rlt-lotto-${Date.now()}.csv`,[header,...rows]);
  }

  function columnText(labels) {
    return labels.map(label=>{
      const cell=label.replace(/[\t\r\n]+/g,' ').replace(/^(?=\s*[=+\-@＝＋－＠])/u,"'");
      return cell.includes('"')?'"'+cell.replaceAll('"','""')+'"':cell;
    }).join('\r\n')+'\r\n';
  }
  let copyVersion=0,copyTimer;
  function resetCopy() {
    ++copyVersion;
    clearTimeout(copyTimer);
    ui.manual.hidden=true;ui.manual.value='';
    ui.copyMessage.textContent='';
    ui.btnColumn.classList.remove('copied');ui.btnCopy.classList.remove('copied');
  }
  async function copyResult(event) {
    if (state.drawing || !state.currentResult.length) return;
    resetCopy();
    const version=copyVersion,button=event.currentTarget;
    const labels=orderedResults(state.currentResult).map(r=>r.label);
    const asColumn=button===ui.btnColumn;
    const text=asColumn?columnText(labels):labels.join(', ');
    try {
      await navigator.clipboard.writeText(text);
      if(version!==copyVersion)return;
      button.classList.add('copied');
      ui.copyMessage.textContent=t('copied');
      copyTimer=setTimeout(resetCopy,1800);
    } catch {
      if(version!==copyVersion)return;
      ui.copyMessage.textContent=t('copyPrompt');
      ui.manual.value=text;ui.manual.hidden=false;
      ui.manual.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();button.focus()}};
      ui.manual.focus();ui.manual.select();
    }
  }

  function bind() {
    if (ui.langTrigger) {
      ui.langTrigger.addEventListener('click', (event) => {
        event.stopPropagation();
        if (ui.langMenu.classList.contains('hidden')) openLangMenu(ui.langMenu, ui.langSearch, ui.langList);
        else closeLangMenu(ui.langMenu);
      });
    }
    if (ui.langTriggerMobile) {
      ui.langTriggerMobile.addEventListener('click', (event) => {
        event.stopPropagation();
        if (ui.langMenuMobile.classList.contains('hidden')) openLangMenu(ui.langMenuMobile, ui.langSearchMobile, ui.langListMobile);
        else closeLangMenu(ui.langMenuMobile);
      });
    }
    if (ui.langSearch) ui.langSearch.addEventListener('input', () => renderLanguageList(ui.langSearch.value, ui.langList));
    if (ui.langSearchMobile) ui.langSearchMobile.addEventListener('input', () => renderLanguageList(ui.langSearchMobile.value, ui.langListMobile));

    if (ui.langList) {
      ui.langList.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-lang]');
        if (!btn) return;
        selectLocale(btn.getAttribute('data-lang'));
      });
    }
    if (ui.langListMobile) {
      ui.langListMobile.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-lang]');
        if (!btn) return;
        selectLocale(btn.getAttribute('data-lang'));
      });
    }

    document.addEventListener('click', (event) => {
      const inDesktop = ui.langMenu && (ui.langMenu.contains(event.target) || (ui.langTrigger && ui.langTrigger.contains(event.target)));
      const inMobile = ui.langMenuMobile && (ui.langMenuMobile.contains(event.target) || (ui.langTriggerMobile && ui.langTriggerMobile.contains(event.target)));
      if (inDesktop || inMobile) return;
      closeAllLangMenus();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeAllLangMenus();
    });

    ui.tabBasicBtn.addEventListener('click', () => switchTab('basic'));
    ui.tabCustomBtn.addEventListener('click', () => switchTab('custom'));

    ui.quickRanges.forEach(button=>button.addEventListener('click',()=>chooseRange(button)));
    for(const input of [ui.inpFirst,ui.inpTotal])input.addEventListener('input', () => !state.drawing && preparePool());
    ui.syncCounts=[ui.inpDrawBasic,ui.inpDrawCustom].map(field=>window.PickPrizes.bindCount(field));
    for (const input of [ui.inpDrawBasic, ui.inpDrawCustom]) {
      input.addEventListener('input', () => { if (!state.drawing) refreshCount(); });
    }
    ui.inpCustomList.addEventListener('input', () => {
      if (state.drawing) return;
      if (state.mode === 'custom') {
        syncCustomPoolSmooth();
      } else {
        preparePool();
      }
    });

    ui.sliderSpeed.addEventListener('input', updateSpeedLabel);

    ui.btnDraw.addEventListener('click', () => drawSequence(false));
    if (ui.btnDrawMobile) ui.btnDrawMobile.addEventListener('click', () => drawSequence(false));
    for(const button of [ui.btnDraw,ui.btnDrawMobile,ui.btnQuick]){
      button?.addEventListener('keydown',event=>{
        if(event.key==='Enter'&&event.repeat)event.preventDefault();
      });
    }
    ui.btnQuick.addEventListener('click',event=>{
      if(state.drawing){
        state.quickMode=true;justRevealed=true;
        ui.btnQuick.disabled=true;
        wakeDraw?.();
        return;
      }
      if(justRevealed&&event.detail>1)return;
      justRevealed=false;
      drawSequence(true);
    });
    ui.btnReset.addEventListener('click', resetPool);
    if (ui.btnResetMobile) ui.btnResetMobile.addEventListener('click', resetPool);

    ui.btnSortOrder.addEventListener('click', () => { state.sortMode = 'order'; renderSlots(state.currentResult); });
    ui.btnSortAsc.addEventListener('click', () => { state.sortMode = 'asc'; renderSlots(state.currentResult); });

    ui.btnCopy.setAttribute('aria-label',t('btnCopy'));
    ui.btnColumn.setAttribute('aria-label',t('copyColumn'));
    ui.manual.onblur=resetCopy;
    ui.btnColumn.addEventListener('click',copyResult);
    ui.btnCopy.addEventListener('click',copyResult);
    ui.btnExport.addEventListener('click', exportCsv);

    ui.historyList.addEventListener('click', (event) => {
      const open=event.target.closest('button[data-round]');
      if(open)return ui.openRound(Number(open.dataset.round));
      const target = event.target.closest('button[data-history-index]');
      if (!target || state.drawing) return;
      const idx = Number(target.getAttribute('data-history-index'));
      if (Number.isNaN(idx)) return;
      removedRecords.push({list:state.history,index:idx,rows:state.history.splice(idx,1)});
      renderHistory();
      undoRecord.focus();
    });

    ui.fullscreenToggle.addEventListener('click', async () => {
      if (ui.fullscreenHint) ui.fullscreenHint.classList.add('hidden');
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    });
    document.addEventListener('fullscreenchange', () => {
      ui.fullscreenIcon.setAttribute('icon', document.fullscreenElement ? 'solar:minimize-linear' : 'solar:maximize-linear');
      ui.fullscreenLabel.textContent = document.fullscreenElement ? t('fullscreenExit') : t('fullscreen');
    });
  }

  try {
    setupDraw();
    setupTickets();
    ui.prizes=window.PickPrizes?.attach(state,ui,()=>renderSlots(state.currentResult));
    ui.directory=window.PickTicketNames?.attach(state,ui);
    ui.files=window.PickDrawFile?.mount({read:readSession,apply:restoreSession,locked:()=>state.drawing,lang:state.locale});
    bind();
    applyI18n();
    let transferred=null;
    try{
      if(window.PickSheet)transferred=PickSheet.receive(PickSheet.keys.out,sessionStorage,Date.now());
    }catch{}
    const sample=window.PickActivity?.active;
    const demo=sample?.key==='draw'?window.PickDrawFile?.validate(window.PickActivity.draw(sample.prizes)):null;
    const planned=demo?null:window.RPickPaste?.fromChooser?.('draw');
    if(demo){
      restoreSession(demo);
    }else if(planned||transferred){
      RPickPaste.replace(ui.inpCustomList,planned?.names||transferred);
      ui.inpDrawCustom.value=String(planned?.winners||1);
      switchTab('custom');
      document.dispatchEvent(new Event('rp:tool-handoff'));
    }else switchTab(state.mode);
    showFullscreenHint();
  } catch (error) {
    console.error('[lotto] initialization failed:', error);
  } finally {
    document.documentElement.classList.remove('i18n-pending');
  }
})();
