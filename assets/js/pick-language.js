/* Shared language handling. The URL identifies the language of every document.
   Only an explicit choice writes the preference. */
(() => {
  'use strict';
  const html = document.documentElement;
  const current = html.lang.toLowerCase();
  window.__rltBootLang = current;
  window.__rltChineseRegion = current === 'zh-tw' ? 'tw' : 'cn';
  if (!/^https?:$/.test(location.protocol)) return;

  const prompts = {
    ko: ['한국어로 보기', '닫기'], en: ['View in English', 'Dismiss'],
    ja: ['日本語で表示', '閉じる'], 'zh-cn': ['使用简体中文', '关闭'],
    'zh-tw': ['使用繁體中文', '關閉'], es: ['Ver en español', 'Cerrar'],
    fr: ['Voir en français', 'Fermer'], de: ['Auf Deutsch ansehen', 'Schließen'],
    'pt-br': ['Ver em português', 'Fechar'], hi: ['हिन्दी में देखें', 'बंद करें'],
    ar: ['عرض بالعربية', 'إغلاق'], ru: ['Открыть на русском', 'Закрыть'],
    id: ['Lihat dalam bahasa Indonesia', 'Tutup'], tr: ['Türkçe görüntüle', 'Kapat'],
    it: ['Visualizza in italiano', 'Chiudi'], vi: ['Xem bằng tiếng Việt', 'Đóng'],
    th: ['ดูเป็นภาษาไทย', 'ปิด'], nl: ['Bekijk in het Nederlands', 'Sluiten']
  };
  function normalize(tag) {
    const parts = String(tag || '').toLowerCase().replaceAll('_', '-').split('-');
    if (parts[0] === 'zh') {
      if (parts.includes('hans')) return 'zh-cn';
      return parts.some(p => ['tw','hk','mo','hant'].includes(p)) ? 'zh-tw' : 'zh-cn';
    }
    if (parts[0] === 'pt') return 'pt-br';
    if (parts[0] === 'in') return 'id';
    return Object.hasOwn(prompts, parts[0]) ? parts[0] : '';
  }
  const url = new URL(location.href);
  const query = normalize(url.searchParams.get('lang'));
  const prefix = lang => lang === 'ko' ? '/' : '/' + lang + '/';
  if (!url.pathname.startsWith(prefix(current))) return;
  const suffix = url.pathname.slice(prefix(current).length).replace(/index\.html$/, '');
  // Resolve only local paths under an existing language prefix.
  function target(lang) {
    const to = new URL(url);
    to.pathname = prefix(lang) + suffix;
    to.searchParams.delete('lang');
    return to;
  }
  let saved = '', dismissed = false;
  try { saved = normalize(localStorage.getItem('rlt-lang')); } catch {}
  try { dismissed = sessionStorage.getItem('rp:language-hint') === 'closed'; } catch {}
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  const preferred = saved || languages.map(normalize).find(Boolean) || 'en';
  const navigation = performance.getEntriesByType('navigation')[0];
  // Browsers don't expose the origin of referrer-free links. Prefer the URL
  // whenever a referring page, query, fragment or history entry is present.
  const direct = !document.referrer && !url.search && !url.hash &&
    navigation?.type === 'navigate' && current === 'ko';
  // A browser locale is a suggestion, not consent to leave the Korean URL.
  // Only honor a previously selected language on a direct visit.
  const next = query || (direct && saved ? saved : current);
  if (next !== current || url.hostname === 'www.randomly-pick.com') {
    const to = target(next);
    // Keep the Korean choice explicit for a referrer-free redirect to '/'.
    if (next === 'ko') to.searchParams.set('lang','ko');
    if (to.hostname === 'www.randomly-pick.com') to.hostname = 'randomly-pick.com';
    if (url.hash === '#rp-open' && !document.dispatchEvent(new CustomEvent('rp:invite-redirect', {detail:to.href,cancelable:true}))) return;
    location.replace(to.href);
    return;
  }
  if (url.searchParams.has('lang')) {
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url.href);
  }

  // Only load after resolving the final language. Local testing never requests production tags.
  if (url.hostname === 'randomly-pick.com' && !navigator.globalPrivacyControl &&
      url.searchParams.get('qa')!=='1' && url.searchParams.get('qa_headless')!=='1' &&
      (suffix==='' || /^(?:luckydraw|ladder|coinflip|dice|party|games|seating-chart|bracket-maker|round-robin|bingo-card-generator|presentation-order|weighted-wheel|yes-no-wheel|number-wheel|food-wheel|student-picker|color-wheel|country-wheel|challenge-wheel|classroom-jobs|group-stage|raffle-tickets|team-scoreboard|team-generator|pinball-picker|random-group-game|duck-race|random-order|circle-escape|marble-race)\//.test(suffix))) {
    const analytics = document.createElement('script');
    analytics.async = true;
    analytics.src = '/assets/js/pick-analytics.js?v=event18';
    analytics.rpInvitation = url.hash === '#rp-open';
    // A receiving tool can finish its local import before this async module arrives.
    // Preserve only which fixed milestones happened. Never queue DOM events or data.
    if (!/^(?:party|games|pinball-picker|random-group-game|duck-race|random-order|circle-escape|marble-race)\//.test(suffix)) {
      const seen = analytics.rpSeen = new Set();
      const events = ['rp:tool-start','rp:tool-handoff','rp:tool-result','rp:coin-result','rp:dice-result'];
      if (suffix==='' || /^(?:weighted-wheel|yes-no-wheel|number-wheel|food-wheel|student-picker|color-wheel|country-wheel|challenge-wheel)\/$/.test(suffix)) {
        events.push('rp:invite-share',
          'rp:invite-preview',
          'rp:invite-apply',
          'rp:invite-result',
          'rp:words-draw',
          'rp:words-apply',
          'rp:wheel-copy-link',
          'rp:wheel-send-link',
          'rp:wheel-paste',
          'rp:wheel-save',
          'rp:wheel-open',
          'rp:wheel-try',
          'rp:wheel-menu',
          'rp:wheel-copy-menu',
          'rp:wheel-palette',
          'rp:wheel-copy-color',
          'rp:wheel-country');
      }
      const listeners = events.map(name => {
        const mark = () => { seen.add(name); };
        document.addEventListener(name, mark, {once:true});
        return mark;
      });
      analytics.onload = analytics.onerror = () => {
        events.forEach((name,i) => document.removeEventListener(name,listeners[i]));
        seen.clear();
        delete analytics.rpSeen;
      };
    }
    document.head.appendChild(analytics);
  }

  function remember(lang) {
    try { localStorage.setItem('rlt-lang', lang); } catch {}
    try { sessionStorage.removeItem('rp:language-hint'); } catch {}
  }
  document.addEventListener('click', e => {
    const link = e.target.closest?.('#rp-languages a[hreflang], .pg-language a[hreflang]');
    if (link && Object.hasOwn(prompts, link.hreflang)) remember(link.hreflang);
  }, true);

  if (dismissed || current === preferred || query) return;
  html.setAttribute('data-rp-hint-pending','');
  document.addEventListener('DOMContentLoaded', () => {
    html.removeAttribute('data-rp-hint-pending');
    const header = document.querySelector('.rp-header, .pg-head');
    const link = document.querySelector('#rp-languages a[hreflang="'+preferred+'"], .pg-language a[hreflang="'+preferred+'"]');
    if (!header || !link) return;
    const bar = document.createElement('div');
    bar.id = 'rp-language-hint';
    bar.lang = preferred;
    bar.dir = preferred === 'ar' ? 'rtl' : 'ltr';
    bar.setAttribute('data-nosnippet','');
    bar.style.cssText = 'display:flex;flex:none;justify-content:center;align-items:center;gap:10px;background:#eff2ff;color:#343a91;padding:2px 10px;font:600 14px/1.4 system-ui,sans-serif';
    const use = document.createElement('button');
    const close = document.createElement('button');
    for (const button of [use, close]) {
      button.type = 'button';
      button.style.cssText = 'background:transparent;border:0;cursor:pointer;padding:4px 8px;min-width:var(--rp-hit,44px);min-height:var(--rp-hit,44px);font:inherit;color:inherit';
    }
    use.textContent = prompts[preferred][0];
    use.onclick = () => {
      // Use the actual switcher so each tool can keep its active game and list.
      const to = target(preferred);
      link.search = to.search;
      link.hash = location.hash;
      link.click();
    };
    close.setAttribute('aria-label', prompts[preferred][1]);
    close.textContent = '×';
    close.style.fontSize = '19px';
    close.onclick = () => {
      try { sessionStorage.setItem('rp:language-hint','closed'); } catch {}
      bar.remove();
    };
    bar.append(use,close);
    header.before(bar);
  });
})();

/* Public links follow the document language. The dialog and QR data are lazy. */
(()=>{
  'use strict';
  if(!window.addEventListener||!/^https?:$/.test(location.protocol))return;
  window.addEventListener('DOMContentLoaded',()=>{
    const lang=document.documentElement.lang.toLowerCase();
    const labels=/* public-labels */{"ko":"링크 공유","en":"Share link","ja":"リンクを共有","zh-cn":"分享链接","zh-tw":"分享連結","es":"Compartir enlace","fr":"Partager le lien","de":"Link teilen","pt-br":"Compartilhar link","hi":"लिंक शेयर करें","ar":"مشاركة الرابط","ru":"Поделиться ссылкой","id":"Bagikan tautan","tr":"Bağlantıyı paylaş","it":"Condividi link","vi":"Chia sẻ liên kết","th":"แชร์ลิงก์","nl":"Link delen"}/* /public-labels */;
    const name=labels[lang];
    const origin='https://randomly-pick.com',prefix=lang==='ko'?'/':'/'+lang+'/';
    const url=document.querySelector('link[rel=canonical]')?.href;
    if(!name||!url?.startsWith(origin+prefix))return;
    const route='/'+url.slice((origin+prefix).length);
    if(!/^\/(?:[a-z0-9-]+\/)*$/.test(route)||['/privacy/','/terms/','/about/','/contact/'].includes(route))return;
    const controls=document.querySelector('.rp-header .rp-actions');
    const languages=document.querySelector('.pg-head .pg-language');
    if(!controls&&!languages||document.getElementById('rp-share'))return;
    const el=document.createElement('button'),css=document.createElement('style');
    el.id='rp-share';el.type='button';el.title=name;el.setAttribute('aria-label',name);
    el.setAttribute('aria-haspopup','dialog');
    el.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V2.8M7.8 7 12 2.8 16.2 7M7 10H5.5a1.8 1.8 0 0 0-1.8 1.8v7.3c0 1 .8 1.8 1.8 1.8h13c1 0 1.8-.8 1.8-1.8v-7.3c0-1-.8-1.8-1.8-1.8H17"/></svg>';
    css.textContent=`
      body #rp-share{display:inline-flex;flex:none;align-items:center;justify-content:center;cursor:pointer;background:#fff;color:#344258;border-radius:50%;border:1px solid #dae0e8;width:var(--rp-hit,44px);height:var(--rp-hit,44px);padding:0;box-sizing:border-box}
      body #rp-share:hover{background:#f3f6f9;color:#182233}
      body #rp-share:active,.rp-game-actions .pg-lang:active{background:#e4eaf1}
      body #rp-share:focus-visible{outline:3px solid #45678d;outline-offset:-3px}
      .rp-game-actions{--rp-hit:44px;display:flex;align-items:center;margin-inline-start:auto;gap:8px;grid-column:3/5;grid-row:1;justify-self:end}
      .pg-head .rp-game-actions .pg-language :is(.pg-lang,a){min-height:var(--rp-hit)}
      @media(max-width:470px){
        .pg-head .rp-game-actions .pg-language .pg-lang{font-size:0;gap:0;width:var(--rp-hit);height:var(--rp-hit);justify-content:center;padding:0}
        .rp-game-actions .pg-lang:after{display:none}
      }
      @media(max-width:365px){
        .rp-header .rp-bar .rp-brand{gap:5px;font-size:16px}
        .rp-header .rp-bar .rp-actions{gap:4px}
      }`;
    document.head.append(css);
    if(controls)controls.prepend(el);
    else{
      const wrap=document.createElement('div');wrap.className='rp-game-actions';
      languages.before(wrap);wrap.append(el,languages);
    }
    let library;
    const showLink=async(el,example)=>{
      if(el.getAttribute('aria-busy')==='true')return;
      el.setAttribute('aria-busy','true');
      const load=(tag,src)=>new Promise((resolve,reject)=>{
        const tagEl=document.createElement(tag);
        tagEl.onload=resolve;tagEl.onerror=reject;tagEl.referrerPolicy='no-referrer';
        if(tag==='link'){tagEl.rel='stylesheet';tagEl.href=src}else tagEl.src=src;
        document.head.append(tagEl);
      });
      try{
        library=library||Promise.all([load('link','/assets/css/pick-share.css?v=7e9413f431'),
          load('script','/assets/js/pick-share.js?v=039da4fd28')]);
        await library;
        window.RPPublicLink.open({el,lang,route,url,example});
      }catch{
        library=null;
        const index=window.RPWheelLibrary?.publicPreset?.(route)?.index;
        const numbers=route==='/'&&window.RPWheelLibrary?.publicNumbers?.(route);
        const range=typeof numbers?.hash==='string'&&/^#wheel-(\d{1,4})-(\d{1,4})$/.exec(numbers.hash);
        const fragment=range&&Number(range[1])<Number(range[2])?range[0]:
          Number.isInteger(index)&&index>0&&index<=6?'#set-'+index:'';
        window.prompt(name,example?.url||url+fragment);
      }finally{el.removeAttribute('aria-busy')}
    };
    const samples=window.PickActivity;
    el.onclick=()=>showLink(el,samples?.active);
    if(samples)for(const button of document.querySelectorAll('button[data-activity-share]')){
      const example=samples.get(button.dataset.activityShare);
      if(!example)continue;
      button.hidden=false;
      button.onclick=()=>showLink(button,example);
    }
  },{once:true});
})();
