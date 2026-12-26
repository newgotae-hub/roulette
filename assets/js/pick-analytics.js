/* GA4 on the existing game and tool pages. No client data is read from the workspace. */
(() => {
  'use strict';
  const id = 'G-9415RVEK2W';
  if (location.hostname !== 'randomly-pick.com' || navigator.globalPrivacyControl ||
      window['ga-disable-' + id] || window.__TEAM_GENERATOR_LOCAL_QA__ ||
      document.documentElement.getAttribute('data-team-generator-qa') === 'true') return;

  const lang = document.documentElement.lang;
  const prefix = lang === 'ko' ? '/' : '/' + lang + '/';
  const route = location.pathname.slice(prefix.length).replace(/index\.html$/, '');
  const match = /^(luckydraw|ladder|coinflip|dice|pinball-picker|random-group-game|duck-race|random-order|circle-escape|marble-race|party|seating-chart|bracket-maker|round-robin|bingo-card-generator|presentation-order|weighted-wheel|classroom-jobs|group-stage|raffle-tickets|team-generator|games(?:\/[a-z0-9-]+)?)\/$/.exec(route);
  if ((!match && route !== '') || !location.pathname.startsWith(prefix)) return;
  const page = match?.[1] || 'wheel';
  const query = new URL(location.href).searchParams;
  if (query.get('qa')==='1' || query.get('qa_headless')==='1') return;
  const tagUrl = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  if (document.querySelector('script[src="' + tagUrl + '"]')) return;

  window.dataLayer = window.dataLayer || [];
  const tag = window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  const script = document.createElement('script');
  script.async = true;
  script.src = tagUrl;
  script.referrerPolicy = 'origin';
  // Use the config page_view once. Strip search, fragments and referring paths.
  let referrer = '';
  try {
    const ref = new URL(document.referrer);
    if (/^https?:$/.test(ref.protocol)) referrer = ref.origin + '/';
  } catch {}
  tag('js', new Date());
  tag('config', id, {
    page_location: location.origin + prefix + route,
    page_referrer: referrer,
    content_group: page,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  document.head.appendChild(script);

  // A completed action, at most once per document. Never read the event,
  // its detail, the target, a form control, clipboard contents or file names.
  if (/^(wheel|luckydraw|ladder|team-generator|coinflip|dice|seating-chart|bracket-maker|round-robin|bingo-card-generator|presentation-order|weighted-wheel|classroom-jobs|group-stage|raffle-tickets)$/.test(page)) {
    const signal = page === 'coinflip' ? 'rp:coin-result' : page === 'dice' ? 'rp:dice-result' : 'rp:tool-result';
    let counted = false;
    document.addEventListener(signal, () => {
      if (counted || navigator.globalPrivacyControl || window['ga-disable-' + id] ||
          window.__TEAM_GENERATOR_LOCAL_QA__ || document.documentElement.getAttribute('data-team-generator-qa') === 'true') return;
      counted = true;
      tag('event', 'tool_result', {send_to: id, content_group: page});
    });
  }

  // The existing manager container runs on the six original tools only.
  // Start it after the statically masked body is parsed. Do not expose URLs
  // with search terms or fragments to session-recording tags.
  function loadManager() {
    const url = 'https://www.googletagmanager.com/gtm.js?id=GTM-P4JDC9CR';
    if (location.search || location.hash || document.querySelector('script[src="' + url + '"]') ||
        document.body?.getAttribute('data-clarity-mask') !== 'true') return;
    const manager = document.createElement('script');
    manager.src = url;
    manager.referrerPolicy = 'origin';
    manager.async = true;
    window.dataLayer.push({'gtm.start': Date.now(), event:'gtm.js'});
    document.head.appendChild(manager);
  }
  if (/^(wheel|luckydraw|team-generator|ladder|coinflip|dice)$/.test(page)) {
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',loadManager,{once:true});
    else loadManager();
  }

  if (/^(party|pinball-picker|random-group-game|duck-race|random-order|circle-escape|marble-race)$/.test(page)) {
    const modes = ['bus', 'market', 'bridge', 'orbit', 'race', 'marble'];
    document.addEventListener('rp:round', ({detail}) => {
      if (!modes.includes(detail?.mode) || !['start', 'complete', 'replay'].includes(detail.action)) return;
      tag('event', 'game_' + detail.action, {
        send_to: id, content_group: 'party/' + detail.mode
      });
    });
  } else if (page.startsWith('games/')) {
    // First interaction per page, not a round counter. Ignore navigation and scrolling.
    function interact(event) {
      if (!event.isTrusted || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest?.('a, input, textarea, select, [contenteditable]')) return;
      if (event.type === 'keydown') {
        if (!/^(Arrow(Up|Down|Right|Left)|Enter| |[wasd1-9])$/i.test(event.key)) return;
        if (event.target !== document.body && !event.target.closest?.('main.pg-main')) return;
      } else if (!event.target.closest?.('main.pg-main :is(button,canvas,[role="button"],[role="gridcell"],[draggable="true"])')) return;
      document.removeEventListener('click', interact, true);
      document.removeEventListener('keydown', interact, true);
      tag('event', 'game_interaction', {send_to: id, content_group: page});
    }
    document.addEventListener('click', interact, true);
    document.addEventListener('keydown', interact, true);
  }
})();
