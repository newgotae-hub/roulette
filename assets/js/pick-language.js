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
      (suffix==='' || /^(?:luckydraw|ladder|coinflip|dice|party|games|seating-chart|bracket-maker|round-robin|bingo-card-generator|presentation-order|weighted-wheel|classroom-jobs|group-stage|raffle-tickets|team-generator|pinball-picker|random-group-game|duck-race|random-order|circle-escape)\//.test(suffix))) {
    const analytics = document.createElement('script');
    analytics.async = true;
    analytics.src = '/assets/js/pick-analytics.js?v=event8';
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
  document.addEventListener('DOMContentLoaded', () => {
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
      button.style.cssText = 'background:transparent;border:0;cursor:pointer;padding:5px 8px;min-width:36px;min-height:36px;font:inherit;color:inherit';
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
