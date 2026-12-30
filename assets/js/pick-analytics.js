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
  const match = /^(luckydraw|ladder|coinflip|dice|pinball-picker|random-group-game|duck-race|random-order|circle-escape|marble-race|party|seating-chart|bracket-maker|round-robin|bingo-card-generator|presentation-order|weighted-wheel|yes-no-wheel|number-wheel|food-wheel|student-picker|color-wheel|country-wheel|challenge-wheel|classroom-jobs|group-stage|raffle-tickets|team-scoreboard|team-generator|games(?:\/[a-z0-9-]+)?)\/$/.exec(route);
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

  const allowed = () => !(navigator.globalPrivacyControl || window['ga-disable-' + id] ||
    window.__TEAM_GENERATOR_LOCAL_QA__ || document.documentElement.getAttribute('data-team-generator-qa') === 'true');
  // One visit per wheel type, across languages and tabs. Only the GA script's
  // load event enables storage. There is no generated user or device ID.
  const wheelTypes = ['wheel', 'weighted-wheel', 'yes-no-wheel', 'number-wheel',
    'food-wheel', 'student-picker', 'color-wheel', 'country-wheel', 'challenge-wheel'];
  let recordActivity;
  if (wheelTypes.includes(page)) {
    const storageKey = 'rp:wheel-activity:v1';
    const gap = 30 * 60 * 1000, horizon = 90 * 24 * 60 * 60 * 1000;
    const visible = () => allowed() && !document.prerendering && document.visibilityState === 'visible';
    function record() {
      // A queued tab may have lost foreground access while waiting for the lock.
      if (!visible()) return;
      const now = Date.now();
      let last;
      try {
        const raw = localStorage.getItem(storageKey);
        let previous;
        try { previous = JSON.parse(raw); } catch {}
        const current = {};
        for (const key of wheelTypes) {
          const time = previous?.[key];
          if (Number.isSafeInteger(time) && time > 0 && time <= now && now - time <= horizon) {
            current[key] = time;
          }
        }
        last = current[page];
        current[page] = now;
        localStorage.setItem(storageKey, JSON.stringify(current));
      } catch { return; } // A browser without storage cannot provide a reliable denominator.
      if (last && now - last < gap) return;
      tag('event', 'wheel_visit', {
        send_to: id, content_group: page,
        rp_wheel_visits: 1, rp_wheel_returns: last ? 1 : 0
      });
    }
    function visit() {
      if (!visible()) return;
      // Serialize matching visits when two tabs open at once.
      if (navigator.locks?.request) {
        navigator.locks.request(storageKey, record).catch(() => {});
      } else record();
    }
    script.onload = () => {
      if (!allowed()) return;
      if (document.prerendering) document.addEventListener('prerenderingchange', visit, {once:true});
      else visit();
      recordActivity = visit;
      document.addEventListener('visibilitychange', visit);
      window.addEventListener('pageshow', e => { if (e.persisted) visit(); });
    };
  }
  document.head.appendChild(script);

  // Count only the first start, successful import and result per document.
  // None of these listeners reads a result payload.
  if (/^(wheel|luckydraw|ladder|team-generator|coinflip|dice|seating-chart|bracket-maker|round-robin|bingo-card-generator|presentation-order|weighted-wheel|yes-no-wheel|number-wheel|food-wheel|student-picker|color-wheel|country-wheel|challenge-wheel|classroom-jobs|group-stage|raffle-tickets|team-scoreboard)$/.test(page)) {
    const seen = document.currentScript?.rpSeen;
    function count(signal, eventName) {
      let counted = false;
      const emit = () => {
        // Refresh the inactivity window on subsequent uses, keeping the
        // documented one event per action per page load. Never inspect payloads.
        recordActivity?.();
        if (counted || !allowed()) return;
        counted = true;
        tag('event', eventName, {send_to: id, content_group: page});
      };
      document.addEventListener(signal, emit);
      if (seen?.has(signal)) emit();
    }
    if (!/^(ladder|coinflip|dice|bingo-card-generator)$/.test(page)) count('rp:tool-handoff','tool_handoff');
    count('rp:tool-start','tool_start');
    if (wheelTypes.includes(page)) {
      // Marks are fixed by the emitting feature. No event object or user input is read.
      count('rp:wheel-copy-link', 'wheel_link_copied');
      count('rp:wheel-send-link', 'wheel_share_handoff');
      count('rp:invite-share', 'wheel_invite_shared');
      count('rp:invite-preview', 'wheel_invite_preview');
      count('rp:invite-apply', 'wheel_invite_applied');
      count('rp:invite-result', 'wheel_result_after_invite');
      count('rp:wheel-paste', 'wheel_list_pasted');
      if (page !== 'weighted-wheel') {
        count('rp:wheel-save', 'wheel_list_saved');
        count('rp:wheel-open', 'wheel_list_opened');
      }
      if (page === 'wheel') count('rp:wheel-try', 'wheel_demo_complete');
      if (page === 'challenge-wheel') {
        count('rp:words-draw', 'wheel_words_drawn');
        count('rp:words-apply', 'wheel_words_applied');
      }
      if (page === 'food-wheel') {
        count('rp:wheel-menu', 'wheel_menu_created');
        count('rp:wheel-copy-menu', 'wheel_menu_copied');
      }
      if (page === 'color-wheel') {
        count('rp:wheel-palette', 'wheel_palette_created');
        count('rp:wheel-copy-color', 'wheel_color_copied');
      }
      if (page === 'country-wheel') count('rp:wheel-country', 'wheel_countries_applied');
    }
    count(page === 'coinflip' ? 'rp:coin-result' : page === 'dice' ? 'rp:dice-result' : 'rp:tool-result','tool_result');
  }

  // The existing manager container runs on the six original tools only.
  // Start it after the statically masked body is parsed. Do not expose URLs
  // with search terms or fragments to session-recording tags.
  function loadManager() {
    const url = 'https://www.googletagmanager.com/gtm.js?id=GTM-P4JDC9CR';
    if (!allowed() || location.search || location.hash || document.querySelector('script[src="' + url + '"]') ||
        document.body?.getAttribute('data-clarity-mask') !== 'true') return;
    const manager = document.createElement('script');
    manager.src = url;
    manager.referrerPolicy = 'origin';
    manager.async = true;
    window.dataLayer.push({'gtm.start': Date.now(), event:'gtm.js'});
    document.head.appendChild(manager);
  }
  // The wheel may have already removed its temporary marker before DOMContentLoaded.
  if (!document.currentScript?.rpInvitation && /^(wheel|luckydraw|team-generator|ladder|coinflip|dice)$/.test(page)) {
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',loadManager,{once:true});
    else loadManager();
  }

  if (/^(party|pinball-picker|random-group-game|duck-race|random-order|circle-escape|marble-race)$/.test(page)) {
    const modes = ['bus', 'market', 'bridge', 'orbit', 'race', 'marble'];
    document.addEventListener('rp:round', ({detail}) => {
      if (!allowed() || !modes.includes(detail?.mode) || !['start', 'complete', 'replay'].includes(detail.action)) return;
      tag('event', 'game_' + detail.action, {
        send_to: id, content_group: 'party/' + detail.mode
      });
    });
  } else if (page.startsWith('games/')) {
    // First interaction per page, not a round counter. Ignore navigation and scrolling.
    function interact(event) {
      if (!allowed() || !event.isTrusted || event.ctrlKey || event.metaKey || event.altKey) return;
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
