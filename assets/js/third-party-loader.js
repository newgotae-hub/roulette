(function () {
  var MIN_ADSENSE_CONTENT_UNITS = 400;
  // Optional responsive display unit created by the publisher. Never use a sample ID.
  var GUIDE_SLOT = '4795498111';
  var CLIENT = 'ca-pub-1010168647313500';
  var isProduction = location.hostname === 'randomly-pick.com' || location.hostname === 'www.randomly-pick.com';
  var query = new URLSearchParams(location.search);
  var isPreview = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) &&
    query.get('ad-preview') === '1';

  // Keep anything the reader can already see in place. A late no-fill
  // response may arrive while they are using the links after the guide.
  function retireGuideSlot(unit) {
    if (!unit || !unit.parentElement) return;
    var status = unit.getAttribute('data-ad-status');
    if (status && status !== 'unfilled') return;
    var aside = unit.parentElement;
    if (aside.hidden || aside.hasAttribute('data-rp-empty')) return;
    aside.setAttribute('data-rp-empty', 'true');

    function collapseBelow() {
      var box = aside.getBoundingClientRect();
      if (box.height > 0 && box.top < window.innerHeight) return false;
      aside.hidden = true;
      return true;
    }

    if (collapseBelow()) return;
    // Don't leave an empty "Advertisement" label. Visibility preserves both
    // the reserved space and the reading position, even above the viewport.
    aside.style.visibility = 'hidden';
    aside.setAttribute('aria-hidden', 'true');
    // A Home key or a jump link can skip the slot completely. Recheck on
    // scroll/resize in this window only until the empty space is below it.
    var queued = false;
    function checkPosition() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        if (!collapseBelow()) return;
        window.removeEventListener('scroll', checkPosition);
        window.removeEventListener('resize', checkPosition);
      });
    }
    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition);
  }

  function watchGuideSlot(unit) {
    if (typeof MutationObserver !== 'function') return;
    var watcher = new MutationObserver(function () {
      var status = unit.getAttribute('data-ad-status');
      if (!status) return;
      // A filled or Google-optimized unit belongs to AdSense.
      if (status === 'unfilled') retireGuideSlot(unit);
      watcher.disconnect();
    });
    watcher.observe(unit, { attributes: true, attributeFilter: ['data-ad-status'] });
  }

  function privacyOptOut() {
    return !!(window.navigator && window.navigator.globalPrivacyControl);
  }

  function reserveGuideSlot() {
    if (privacyOptOut()) return null;
    if (!isPreview && (!isProduction || !/^\d{6,15}$/.test(GUIDE_SLOT))) return null;
    if (!document.documentElement.matches('[data-third-party~="ads"]') ||
        getPublisherContentUnits() < MIN_ADSENSE_CONTENT_UNITS || isLocalQaMode()) return null;
    var intro = document.querySelector('[data-ad-after]') || document.querySelector('#guide > div > .grid') ||
      document.querySelector('[data-adsense-content] > div > div:first-child');
    if (!intro || document.querySelector('.rp-ad')) return null;
    var aside = document.createElement('aside');
    aside.id = 'rp-ad';
    aside.className = 'rp-ad';
    var adLabels={ko:'광고',en:'Advertisement',ja:'広告',zh:'广告','zh-tw':'廣告',es:'Publicidad',fr:'Publicité',de:'Anzeige',pt:'Publicidade',hi:'विज्ञापन',ar:'إعلان',ru:'Реклама',id:'Iklan',tr:'Reklam',it:'Pubblicità',vi:'Quảng cáo',th:'โฆษณา',nl:'Advertentie'};
    var language = document.documentElement.lang.toLowerCase();
    aside.setAttribute('aria-label', adLabels[language] || adLabels[language.split('-')[0]] || adLabels.en);
    var tag = document.createElement('small');
    tag.textContent = aside.getAttribute('aria-label');
    aside.appendChild(tag);
    var unit = document.createElement(isPreview ? 'div' : 'ins');
    unit.className = isPreview ? 'rp-ad-unit rp-ad-demo' : 'adsbygoogle rp-ad-unit';
    if (isPreview) {
      unit.textContent = language === 'ko' ? '광고 위치 미리보기' : aside.getAttribute('aria-label');
    } else {
      unit.setAttribute('data-ad-client', CLIENT);
      unit.setAttribute('data-ad-slot', GUIDE_SLOT);
    }
    aside.appendChild(unit);
    intro.insertAdjacentElement('afterend', aside);
    watchGuideSlot(unit);
    return unit;
  }

  var USERBACK_WIDGET_URL = 'https://static.userback.io/widget/v1.js';
  var USERBACK_OPEN_TIMEOUT_MS = 8000;
  var userbackLoadStarted = false;

  function isLocalQaMode() {
    return query.get('qa') === '1' || query.get('qa_headless') === '1' ||
      window.__TEAM_GENERATOR_LOCAL_QA__ === true ||
      document.documentElement.getAttribute('data-team-generator-qa') === 'true';
  }

  function injectScript(src, attrs, onload, onerror) {
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    if (typeof onload === 'function') s.onload = onload;
    if (typeof onerror === 'function') s.onerror = onerror;
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] != null) s.setAttribute(k, attrs[k]);
      });
    }
    (document.head || document.body).appendChild(s);
  }

  function normalizeText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function contentUnits(value) {
    var text = normalizeText(value);
    var total = 0;
    var i;
    var code;

    for (i = 0; i < text.length; i += 1) {
      code = text.charCodeAt(i);
      if (code === 32) continue;
      if (
        (code >= 0x3040 && code <= 0x30ff) ||
        (code >= 0x3400 && code <= 0x4dbf) ||
        (code >= 0x4e00 && code <= 0x9fff) ||
        (code >= 0xac00 && code <= 0xd7af) ||
        (code >= 0xf900 && code <= 0xfaff)
      ) {
        total += 2;
      } else {
        total += 1;
      }
    }

    return total;
  }

  function getPublisherContentUnits() {
    var sections = document.querySelectorAll('[data-adsense-content]');
    var totalUnits = 0;
    var i;

    if (!sections.length) return 0;

    for (i = 0; i < sections.length; i += 1) {
      totalUnits += contentUnits(sections[i].textContent);
    }

    return totalUnits;
  }

  function hasAdsScript() {
    return !!document.querySelector('script[src*="googlesyndication.com/pagead/js/adsbygoogle.js"]');
  }

  function hasUserbackScript() {
    return !!document.querySelector('script[src*="static.userback.io/widget/v1.js"]');
  }

  function loadAds() {
    if (hasAdsScript()) return;
    injectScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENT, {
      crossorigin: 'anonymous'
    }, null, function () { retireGuideSlot(guideUnit); });
  }

  function prepareUserbackConfig() {
    var api = window.Userback;
    if (!api || (typeof api !== 'object' && typeof api !== 'function')) {
      api = {};
      window.Userback = api;
    }
    api.access_token = 'A-vV6YCxc6cQKtRBem24yA3IgC8';
    var lang = window.__rltBootLang || document.documentElement.lang || 'en';
    api.widget_settings = { language: String(lang).toLowerCase().startsWith('ko') ? 'ko' : 'en' };
    return api;
  }

  function hasUserbackOpen() {
    return !!(
      (window.Userback && typeof window.Userback.open === 'function') ||
      typeof window.Userback === 'function'
    );
  }

  function loadUserback() {
    prepareUserbackConfig();
    if (hasUserbackOpen() || userbackLoadStarted || hasUserbackScript()) return;

    userbackLoadStarted = true;
    injectScript(USERBACK_WIDGET_URL, null, function () {
      userbackLoadStarted = false;
    }, function () {
      userbackLoadStarted = false;
    });
  }

  function waitForUserbackReady(callback) {
    var startedAt = Date.now();

    function check() {
      if (hasUserbackOpen()) {
        callback(null);
        return;
      }

      if (Date.now() - startedAt >= USERBACK_OPEN_TIMEOUT_MS) {
        callback(new Error('Userback did not become ready in time.'));
        return;
      }

      window.setTimeout(check, 120);
    }

    check();
  }

  function openUserbackWidget() {
    var api = window.Userback;
    if (!api) return false;

    if (typeof api.open === 'function') {
      api.open();
      return true;
    }

    if (typeof api === 'function') {
      try {
        api('open');
        return true;
      } catch (e) {}
    }

    return false;
  }

  function shouldInterceptContactClick(event) {
    return !event.defaultPrevented &&
      (typeof event.button !== 'number' || event.button === 0) &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey;
  }

  function fallbackToContactHref(trigger) {
    var href = trigger && trigger.getAttribute ? trigger.getAttribute('href') : '';
    if (!href) return;
    window.location.href = href;
  }

  function bindUserbackTriggers() {
    var triggers = document.querySelectorAll('[data-userback-trigger]');
    var i;

    for (i = 0; i < triggers.length; i += 1) {
      if (triggers[i].getAttribute('data-userback-bound') === 'true') continue;

      triggers[i].setAttribute('data-userback-bound', 'true');
      triggers[i].addEventListener('click', function (event) {
        var trigger = event.currentTarget;

        if (!shouldInterceptContactClick(event)) return;

        event.preventDefault();
        loadUserback();
        waitForUserbackReady(function (error) {
          if (error || !openUserbackWidget()) {
            fallbackToContactHref(trigger);
          }
        });
      });
    }
  }

  function run() {
    if (isLocalQaMode()) {
      document.documentElement.setAttribute('data-adsense-state', 'qa-local');
      document.documentElement.setAttribute('data-adsense-units', '0');
      return;
    }

    var cfg = (document.documentElement.getAttribute('data-third-party') || '').split(',').map(function (v) { return v.trim(); });
    var contentUnitCount = getPublisherContentUnits();
    var hasContent = contentUnitCount >= MIN_ADSENSE_CONTENT_UNITS;

    bindUserbackTriggers();
    document.documentElement.setAttribute('data-adsense-units', String(contentUnitCount));
    document.documentElement.setAttribute('data-adsense-state', hasContent ? 'eligible' : 'suppressed-low-content');

    // Do not start the network script on a directory, failed template or
    // hidden placement. Only our labeled, visible guide slot can start ads.
    if (!isProduction || cfg.indexOf('ads') < 0 || !hasContent) return;
    if (privacyOptOut() || !guideUnit || !(guideUnit.clientWidth > 0)) {
      document.documentElement.setAttribute('data-adsense-state',
        privacyOptOut() ? 'suppressed-privacy' : 'suppressed-position');
      retireGuideSlot(guideUnit);
      return;
    }
    loadAds();
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }

  var guideUnit = reserveGuideSlot();
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(run, { timeout: 3000 });
  } else {
    window.setTimeout(run, 1500);
  }
})();
