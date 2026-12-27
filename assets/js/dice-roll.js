/* One roll controller for all 18 dice pages. Renderers never pick the faces. */
(function () {
  'use strict';
  const match = window.RPDiceSeries;
  const state = {
    locale: window.__rltBootLang || document.documentElement.lang || 'en',
    diceCount: 1,
    durationSec: 3,
    rolling: false,
    cumulative: [0, 0, 0, 0, 0, 0],
    parityTotals: { odd: 0, even: 0 },
    lastParity: '',
    lastWinner: '',
    lastWinnerFallback: false,
    reducedMotion: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    assets: { ready: false },
    dice: []
  };

  const ui = {
    langTrigger: document.getElementById('lang-trigger'),
    langButtonLabel: document.getElementById('lang-button-label'),
    langCurrentFlag: document.getElementById('lang-current-flag'),
    langMenu: document.getElementById('lang-menu'),
    langSearch: document.getElementById('lang-search'),
    langList: document.getElementById('lang-list'),
    navSpin: document.getElementById('nav-spin'),
    navLotto: document.getElementById('nav-lotto'),
    navHistory: document.getElementById('nav-history'),
    navCoin: document.getElementById('nav-coin'),
    navDice: document.getElementById('nav-dice'),
    mnavSpin: document.getElementById('mnav-spin'),
    mnavLotto: document.getElementById('mnav-lotto'),
    mnavHistory: document.getElementById('mnav-history'),
    mnavCoin: document.getElementById('mnav-coin'),
    mnavDice: document.getElementById('mnav-dice'),
    fullscreenToggle: document.getElementById('fullscreen-toggle'),
    fullscreenIcon: document.getElementById('fullscreen-icon'),
    fullscreenLabel: document.getElementById('fullscreen-label'),
    fullscreenHint: document.getElementById('fullscreen-hint'),
    fullscreenHintText: document.getElementById('fullscreen-hint-text'),
    heroTitle: document.getElementById('hero-title'),
    heroSubtitle: document.getElementById('hero-subtitle'),
    controlsTitle: document.getElementById('controls-title'),
    assetStatus: document.getElementById('asset-status'),
    diceCount: document.getElementById('dice-count'),
    countValue: document.getElementById('count-value'),
    rollDuration: document.getElementById('roll-duration'),
    durationValue: document.getElementById('duration-value'),
    betLabel: document.getElementById('bet-label'),
    oddPlayer: document.getElementById('odd-player'),
    evenPlayer: document.getElementById('even-player'),
    motionNote: document.getElementById('motion-note'),
    motionNoteText: document.getElementById('motion-note-text'),
    rollButton: document.getElementById('roll-button'),
    rollLabel: document.getElementById('roll-label'),
    banner: document.getElementById('banner'),
    diceWrap: document.getElementById('dice-wrap'),
    confettiLayer: document.getElementById('confetti-layer'),
    cumTitle: document.getElementById('cum-title'),
    parityTitle: document.getElementById('parity-title'),
    oddLabel: document.getElementById('odd-label'),
    evenLabel: document.getElementById('even-label'),
    lastResultLabel: document.getElementById('last-result-label'),
    winnerLabel: document.getElementById('winner-label'),
    oddTotal: document.getElementById('odd-total'),
    evenTotal: document.getElementById('even-total'),
    lastParity: document.getElementById('last-parity'),
    winnerName: document.getElementById('winner-name'),
    guideTitle: document.getElementById('guide-title'),
    guideSubtitle: document.getElementById('guide-subtitle'),
    footerCopy: document.getElementById('footer-copy'),
    footerTerms: document.getElementById('footer-terms'),
    footerPrivacy: document.getElementById('footer-privacy'),
    footerContact: document.getElementById('footer-contact'),
    metaDescription: document.getElementById('meta-description'),
    metaOgTitle: document.getElementById('meta-og-title'),
    metaOgDescription: document.getElementById('meta-og-description'),
    metaTwitterTitle: document.getElementById('meta-twitter-title'),
    metaTwitterDescription: document.getElementById('meta-twitter-description'),
    cumulativeCounts: [1, 2, 3, 4, 5, 6].map((n) => document.getElementById(`cum-face-${n}`))
  };

  const localeNames = {
    ko: { native: '한국어', en: 'Korean', flag: 'kr' },
    en: { native: 'English', en: 'English', flag: 'us' },
    ja: { native: '日本語', en: 'Japanese', flag: 'jp' },
    'zh-cn': { native: '简体中文', en: 'Chinese', flag: 'cn' },
    'zh-tw': { native: '繁體中文', en: 'Chinese (Traditional)', flag: 'tw' },
    es: { native: 'Español', en: 'Spanish', flag: 'es' },
    fr: { native: 'Français', en: 'French', flag: 'fr' },
    de: { native: 'Deutsch', en: 'German', flag: 'de' },
    'pt-br': { native: 'Português (Brasil)', en: 'Portuguese (Brazil)', flag: 'br' },
    hi: { native: 'हिन्दी', en: 'Hindi', flag: 'in' },
    ar: { native: 'العربية', en: 'Arabic', flag: 'ae' },
    ru: { native: 'Русский', en: 'Russian', flag: 'ru' },
    id: { native: 'Bahasa Indonesia', en: 'Indonesian', flag: 'id' },
    tr: { native: 'Türkçe', en: 'Turkish', flag: 'tr' },
    it: { native: 'Italiano', en: 'Italian', flag: 'it' },
    vi: { native: 'Tiếng Việt', en: 'Vietnamese', flag: 'vn' },
    th: { native: 'ไทย', en: 'Thai', flag: 'th' },
    nl: { native: 'Nederlands', en: 'Dutch', flag: 'nl' }
  };
  const LANG_OPTIONS = ['ko', 'en', 'ja', 'zh-cn', 'es', 'fr', 'de', 'pt-br', 'hi', 'ar', 'ru', 'id', 'tr', 'it', 'vi', 'th', 'nl'];
  const SUPPORTED_LOCALES = [...LANG_OPTIONS, 'zh-tw'];
  const LANG_SET = new Set(SUPPORTED_LOCALES);
  if (!LANG_SET.has(state.locale)) state.locale = 'en';

  const i18n = JSON.parse(document.getElementById('ds-copy').textContent);

  function t(key, vars) {
    const raw = i18n[key] || key;
    if (!vars) return raw;
    return raw.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  }

  function setLocale(next) {
    if (!LANG_SET.has(next)) return;
    if (state.locale === next) {
      closeLangMenu();
      return;
    }
    state.locale = next;
    try { window.localStorage.setItem('rlt-lang', next); } catch (e) {}
    try {
      const url = new URL(window.location.href);
      const currentToolMatch = url.pathname.match(/^\/(?:(ko|en|ja|zh-cn|zh-tw|es|fr|de|pt-br|hi|ar|ru|id|tr|it|vi|th|nl)\/)?(roulette|luckydraw|ladder|team-generator|coinflip|dice)\/?$/i);
      if (currentToolMatch) {
        const tool = currentToolMatch[2].toLowerCase();
        const nextPath = next === 'ko' ? `/${tool}/` : `/${next}/${tool}/`;
        window.location.assign(`${nextPath}${url.hash}`);
                    return;
      } else {
        if (next === 'ko') url.searchParams.delete('lang');
        else url.searchParams.set('lang', next);
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch (e) {}
    applyI18n();
    closeLangMenu();
  }

  function getLocaleLabel(locale) {
    const row = localeNames[locale];
    if (!row) return locale;
    return `${row.native} (${row.en})`;
  }

  function getLocaleFlagUrl(locale) {
    const row = localeNames[locale];
    let code = row && row.flag ? row.flag : 'us';
    if (locale === 'zh-cn' || locale === 'zh-tw') {
      code = (window.__rltChineseRegion === 'tw') ? 'tw' : 'cn';
    }
    return `https://flagcdn.com/w20/${code}.png`;
  }

  function renderLanguageList(query) {
    const q = String(query || '').trim().toLowerCase();
    const filtered = LANG_OPTIONS.filter((code) => {
      if (!q) return true;
      const row = localeNames[code];
      const haystack = `${code} ${row.native} ${row.en}`.toLowerCase();
      return haystack.includes(q);
    });
    ui.langList.innerHTML = filtered.map((code) => {
      const active = state.locale === code;
      const row = localeNames[code] || { native: code, en: code };
      return `
        <button type="button" data-lang="${code}" class="w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${active ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-700'}">
          <span class="inline-flex items-center gap-2">
            <img src="${getLocaleFlagUrl(code)}" alt="${row.en}" class="w-4 h-3 rounded-[2px] object-cover border border-slate-200">
            <span>${getLocaleLabel(code)}</span>
          </span>
        </button>
      `;
    }).join('');
  }

  function openLangMenu() {
    ui.langMenu.classList.remove('hidden');
    renderLanguageList(ui.langSearch.value);
    window.setTimeout(() => ui.langSearch.focus(), 0);
  }

  function closeLangMenu() {
    ui.langMenu.classList.add('hidden');
  }

        function syncLangLinks() {
    const toolPathRegex = /^\/(?:(ko|en|ja|zh-cn|zh-tw|es|fr|de|pt-br|hi|ar|ru|id|tr|it|vi|th|nl)\/)?(roulette|luckydraw|ladder|team-generator|coinflip|dice)\/?$/i;
    document.querySelectorAll("a[href]:not([hreflang])").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) return;
      const url = new URL(href, window.location.origin);
      if (url.origin !== window.location.origin || !url.pathname.startsWith("/")) return;
      const m = url.pathname.match(toolPathRegex);
      if (m) {
        const tool = m[2].toLowerCase();
        url.pathname = state.locale === "ko" ? `/${tool}/` : `/${state.locale}/${tool}/`;
        url.searchParams.delete("lang");
        a.setAttribute("href", `${url.pathname}${url.search}${url.hash}`);
        return;
      }
      url.searchParams.delete("lang");
      a.setAttribute("href", `${url.pathname}${url.search}${url.hash}`);
    });
  }

  function applyI18n() {
    const setText = (el, value) => {
      if (el) el.textContent = value;
    };
    document.documentElement.lang = state.locale;

    ui.navSpin.textContent = t('navSpin');
    ui.navLotto.textContent = t('navLotto');
    ui.navHistory.textContent = t('navHistory');
    ui.navCoin.textContent = t('navCoin');
    ui.navDice.textContent = t('navDice');
    ui.mnavSpin.textContent = t('mnavSpin');
    ui.mnavLotto.textContent = t('mnavLotto');
    ui.mnavHistory.textContent = t('mnavHistory');
    ui.mnavCoin.textContent = t('mnavCoin');
    ui.mnavDice.textContent = t('mnavDice');
    ui.langButtonLabel.textContent = t('languageButton');
    ui.langSearch.placeholder = t('languageSearchPh');
    ui.langCurrentFlag.src = getLocaleFlagUrl(state.locale);
    ui.langCurrentFlag.alt = (localeNames[state.locale] && localeNames[state.locale].en) || state.locale;

    ui.controlsTitle.textContent = t('controlsTitle');
    ui.assetStatus.textContent = state.assets.ready ? t('assetReady') : t('assetLoading');
    setText(document.getElementById('count-label'), t('countLabel'));
    setText(document.getElementById('duration-label'), t('durationLabel'));
    setText(ui.betLabel, t('betLabel'));
    setText(ui.parityTitle, t('parityTitle'));
    setText(ui.oddLabel, t('odd'));
    setText(ui.evenLabel, t('even'));
    setText(ui.lastResultLabel, t('lastResult'));
    setText(ui.winnerLabel, t('winner'));
    if (!state.lastParity) {
      setText(ui.lastParity, t('noResult'));
      setText(ui.winnerName, t('noResult'));
    } else {
      setText(ui.lastParity, t(state.lastParity));
      setText(ui.winnerName, state.lastWinnerFallback ? t(state.lastParity) : (state.lastWinner || t('noResult')));
    }
    setText(ui.rollLabel, state.rolling ? t('rolling') : t('roll'));
    setText(ui.cumTitle, t('cumulativeTitle'));
    setText(ui.motionNoteText, t('motionNote'));
    setText(ui.guideTitle, t('guideTitle'));
    setText(ui.guideSubtitle, t('guideSubtitle'));
    setText(document.getElementById('g1t'), t('guideStep1Title'));
    setText(document.getElementById('g1b'), t('guideStep1Body'));
    setText(document.getElementById('g2t'), t('guideStep2Title'));
    setText(document.getElementById('g2b'), t('guideStep2Body'));
    setText(document.getElementById('g3t'), t('guideStep3Title'));
    setText(document.getElementById('g3b'), t('guideStep3Body'));
    setText(ui.footerCopy, t('footerCopy'));
    setText(ui.footerTerms, t('footerTerms'));
    setText(ui.footerPrivacy, t('footerPrivacy'));
    setText(ui.footerContact, t('footerContact'));
    if (ui.fullscreenHintText) ui.fullscreenHintText.textContent = t('fullscreenHint');
    updateFullscreenButton();
    updateCountUI();
    updateDurationUI();
    syncDiceInteractivity();

    renderLanguageList(ui.langSearch.value);
    syncLangLinks();
    document.documentElement.classList.remove('i18n-pending');
  }

  function isFullscreenActive() {
    return !!document.fullscreenElement;
  }

  function updateFullscreenButton() {
    if (!ui.fullscreenLabel || !ui.fullscreenIcon) return;
    if (isFullscreenActive()) {
      ui.fullscreenLabel.textContent = t('fullscreenExit');
      ui.fullscreenIcon.setAttribute('icon', 'solar:minimize-linear');
    } else {
      ui.fullscreenLabel.textContent = t('fullscreen');
      ui.fullscreenIcon.setAttribute('icon', 'solar:maximize-linear');
    }
  }

  function showFullscreenHint() {
    if (!ui.fullscreenHint || window.innerWidth < 768) return;
    ui.fullscreenHint.classList.remove('hidden');
    window.clearTimeout(showFullscreenHint.timer);
    showFullscreenHint.timer = window.setTimeout(() => {
      ui.fullscreenHint.classList.add('hidden');
    }, 2500);
  }

  async function toggleFullscreen() {
    if (!document.fullscreenEnabled) {
      setBanner(t('fullscreenUnsupported'), 'text-red-500');
      return;
    }
    try {
      if (isFullscreenActive()) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
      updateFullscreenButton();
      if (ui.fullscreenHint) ui.fullscreenHint.classList.add('hidden');
    } catch (e) {
      setBanner(t('fullscreenFailed'), 'text-red-500');
    }
  }

  function ensureAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ensureAudio.ctx) ensureAudio.ctx = new AudioCtx();
    const ctx = ensureAudio.ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function beep(freq, duration, type, volume, delaySec) {
    let audio;
    try { audio = ensureAudio(); } catch { return; }
    if (!audio) return;
    const now = audio.currentTime + (delaySec || 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.06, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function rollSoundStart() {
    beep(200, 0.08, 'triangle', 0.03, 0.00);
    beep(250, 0.07, 'triangle', 0.028, 0.06);
    beep(300, 0.06, 'triangle', 0.024, 0.12);
  }

  function rollSoundEnd() {
    beep(392.00, 0.16, 'triangle', 0.04, 0.00);
    beep(523.25, 0.16, 'triangle', 0.038, 0.03);
    beep(659.25, 0.18, 'sine', 0.035, 0.06);
  }

  function triggerParityFirework(sum) {
    if (state.reducedMotion) return;
    ui.confettiLayer.innerHTML = '';
    const parity = (sum % 2 === 0) ? 'even' : 'odd';
    const palette = parity === 'odd'
      ? ['#ef4444', '#f97316', '#f59e0b', '#fb7185', '#fde68a']
      : ['#22d3ee', '#3b82f6', '#6366f1', '#a78bfa', '#67e8f9'];
    const dots = 42;
    for (let i = 0; i < dots; i++) {
      const dot = document.createElement('span');
      const ring = i % 2 === 0 ? 1 : 2;
      const angle = (Math.PI * 2 * i) / dots + (Math.random() * 0.44 - 0.22);
      const baseRadius = ring === 1 ? 100 : 168;
      const radius = baseRadius + Math.random() * (ring === 1 ? 38 : 54);
      const tx = Math.cos(angle) * radius;
      const ty = Math.sin(angle) * radius;
      const delay = Math.floor(Math.random() * 160) + (ring === 2 ? 80 : 0);
      const size = ring === 1 ? (7 + Math.random() * 10) : (5 + Math.random() * 8);

      dot.className = 'powder-dot';
      dot.style.setProperty('--tx', `${tx.toFixed(1)}px`);
      dot.style.setProperty('--ty', `${ty.toFixed(1)}px`);
      dot.style.setProperty('--delay', `${delay}ms`);
      dot.style.setProperty('--color', palette[Math.floor(Math.random() * palette.length)]);
      dot.style.width = `${size.toFixed(1)}px`;
      dot.style.height = `${size.toFixed(1)}px`;
      ui.confettiLayer.appendChild(dot);
    }
    window.setTimeout(() => { ui.confettiLayer.innerHTML = ''; }, 1600);
  }

  const DICE_GLB_URL = document.querySelector('.ds-top').dataset.modelSrc;

  // If the remote viewer or model is unavailable the same completed rolls
  // are shown on a locally rendered face. Never reroll to change renderer.
  function useSimpleFaces() {
    if (state.simple) return;
    state.simple = true;
    ui.diceWrap.classList.add('ds-simple-mode');
    for (const die of state.dice) die.model.remove();
    ui.assetStatus.textContent = '2D';
  }

  async function loadAssets() {
    ui.assetStatus.textContent = t('assetLoading');
    setBanner(t('bannerAssets'), 'text-slate-500');
    const model = state.dice[0].model;
    if (!model.loaded && !state.simple) {
      const ok = await new Promise(resolve => {
        const finish = yes => {
          clearTimeout(timer);
          model.removeEventListener('load', success);
          model.removeEventListener('error', failure);
          resolve(yes);
        };
        const success = () => finish(true);
        const failure = () => finish(false);
        const timer = window.setTimeout(failure, 4000);
        model.addEventListener('load', success);
        model.addEventListener('error', failure);
      });
      if (!ok) useSimpleFaces();
    }
    state.assets.ready = true;
    ui.assetStatus.textContent = state.simple ? '2D' : t('assetReady');
    setBanner(t('bannerReady'), 'text-slate-500');
    setRollingLock(false);
  }

  function secureRandomInt6() {
    return window.RLTRandom ? window.RLTRandom.range(1, 7) : (1 + Math.floor(Math.random() * 6));
  }

  function computeGrid(count) {
    let cols;
    if (count <= 1) cols = 1;
    else if (count <= 4) cols = 2;
    else if (count <= 9) cols = 3;
    else cols = 4;
    return { cols, rows: Math.ceil(count / cols) };
  }

  function diceCssSize(count) {
    const wrapRect = ui.diceWrap ? ui.diceWrap.getBoundingClientRect() : null;
    const wrapWidth = wrapRect && wrapRect.width ? wrapRect.width : window.innerWidth * 0.9;
    const wrapHeight = wrapRect && wrapRect.height ? wrapRect.height : window.innerHeight * 0.58;

    if (count <= 1) {
      const maxByWidth = Math.max(320, Math.min(680, wrapWidth - 12));
      const maxByHeight = Math.max(320, Math.min(680, wrapHeight - 24));
      return Math.floor(Math.min(maxByWidth, maxByHeight));
    }
    if (count <= 4) return 320;
    if (count <= 9) return 220;
    return 172;
  }

  function setModelOrientation(die, x, y, z) {
    if (state.simple) return;
    die.angles = { x, y, z };
    die.model.setAttribute('orientation', `${x.toFixed(1)}deg ${y.toFixed(1)}deg ${z.toFixed(1)}deg`);
  }

  function setDieValue(die, value) {
    const safe = Math.max(1, Math.min(6, Number(value) || 1));
    die.value = safe;
    die.badge.textContent = String(safe);
    die.face.dataset.value = String(safe);
    die.shell.setAttribute('aria-label', t('rollsShort') + ' ' + safe);
  }

  function normalizeRollValues(values) {
    return (Array.isArray(values) ? values : []).map((v) => Math.max(1, Math.min(6, Number(v) || 1)));
  }

  function createDieElement(sizePx) {
    const slot = document.createElement('div');
    slot.className = 'dice-slot';
    slot.tabIndex = -1;
    slot.setAttribute('role', 'button');
    slot.setAttribute('aria-disabled', 'true');

    const shell = document.createElement('div');
    shell.className = 'dice-shell';
    if (Number.isFinite(sizePx) && sizePx > 0) {
      shell.style.setProperty('--mv-size', `${sizePx}px`);
    }
    shell.setAttribute('role', 'img');
    shell.setAttribute('aria-label', 'dice');

    const model = document.createElement('model-viewer');
    model.setAttribute('src', DICE_GLB_URL);
    model.setAttribute('camera-controls', '');
    model.setAttribute('disable-zoom', '');
    model.setAttribute('interaction-prompt', 'none');
    model.setAttribute('exposure', '1.08');
    model.setAttribute('shadow-intensity', '1');
    model.setAttribute('shadow-softness', '0.8');
    model.setAttribute('environment-image', 'neutral');
    model.setAttribute('tone-mapping', 'aces');
    model.setAttribute('loading', 'eager');
    if (Number.isFinite(sizePx) && sizePx >= 180) {
      model.setAttribute('camera-orbit', '20deg 42deg 122%');
      model.setAttribute('field-of-view', '32deg');
      model.setAttribute('camera-target', '0m 0m 0m');
    } else {
      model.setAttribute('camera-orbit', '20deg 44deg 128%');
      model.setAttribute('field-of-view', '34deg');
      model.setAttribute('camera-target', '0m 0m 0m');
    }
    model.setAttribute('orientation', '0deg 0deg 0deg');

    const badge = document.createElement('span');
    badge.className = 'dice-badge';
    badge.textContent = '?';

    const face = document.createElement('span');
    face.className = 'ds-simple';
    face.setAttribute('aria-hidden', 'true');
    face.dataset.value = '1';
    for (let p = 0; p < 9; p++) face.appendChild(document.createElement('i'));
    if (!state.simple) {
      model.addEventListener('error', () => {
        if (slot.isConnected) useSimpleFaces();
      }, {once:true});
      shell.appendChild(model);
    }
    shell.append(face,badge);
    slot.appendChild(shell);

    const triggerRoll = () => {
      if (!slot.classList.contains('is-rollable')) return;
      void doRoll();
    };
    slot.addEventListener('click', triggerRoll);
    slot.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      triggerRoll();
    });

    return { slot, shell, model, face, badge, value: 1, angles: { x: 0, y: 0, z: 0 } };
  }

  function renderDice() {
    ui.diceWrap.innerHTML = '';
    ui.diceWrap.classList.remove('single-mode');
    state.dice = [];
    const { cols } = computeGrid(state.diceCount);
    const size = diceCssSize(state.diceCount);

    if (state.diceCount <= 1) {
      ui.diceWrap.classList.add('single-mode');
      ui.diceWrap.style.gridTemplateColumns = '';
      ui.diceWrap.style.gap = '0';
      const die = createDieElement(size);
      state.dice.push(die);
      ui.diceWrap.appendChild(die.slot);
      syncDiceInteractivity();
      return;
    }

    ui.diceWrap.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    ui.diceWrap.style.gap = state.diceCount >= 10 ? '4px' : '6px';

    for (let i = 0; i < state.diceCount; i++) {
      const die = createDieElement(size);
      state.dice.push(die);
      ui.diceWrap.appendChild(die.slot);
    }
    syncDiceInteractivity();
  }

  function formatSeconds(sec) {
    const v = Number(sec);
    if (state.locale === 'ko') return `${v.toFixed(1).replace(/\.0$/, '')}초`;
    return `${v.toFixed(1).replace(/\.0$/, '')}s`;
  }

  function updateCountUI() {
    ui.countValue.textContent = String(state.diceCount);
    ui.diceCount.value = String(state.diceCount);
  }

  function updateDurationUI() {
    ui.durationValue.textContent = formatSeconds(state.durationSec);
    ui.rollDuration.value = String(state.durationSec);
  }

  function syncDiceInteractivity() {
    const enabled = state.assets.ready && !state.rolling && !match?.done();
    state.dice.forEach((die) => {
      die.slot.classList.toggle('is-rollable', enabled);
      die.slot.tabIndex = enabled ? 0 : -1;
      die.slot.setAttribute('aria-disabled', enabled ? 'false' : 'true');
      die.slot.setAttribute('aria-label', t('roll'));
    });
  }

  function setRollingLock(flag) {
    ui.rollButton.disabled = !!flag;
    ui.diceCount.disabled = !!flag;
    ui.rollDuration.disabled = !!flag;
    ui.oddPlayer.disabled = !!flag;
    ui.evenPlayer.disabled = !!flag;
    match?.lock(!!flag);
    syncDiceInteractivity();
  }

  function setBanner(text, colorClass) {
    ui.banner.textContent = text;
    ui.banner.classList.remove('text-slate-500', 'text-green-600', 'text-red-500');
    ui.banner.classList.add(colorClass || 'text-slate-500');
  }

  function updateCumulativeStats(rolls) {
    for (let i = 0; i < rolls.length; i++) {
      const face = Math.max(1, Math.min(6, Number(rolls[i]) || 1));
      state.cumulative[face - 1] += 1;
    }
    ui.cumulativeCounts.forEach((el, idx) => { el.textContent = String(state.cumulative[idx]); });
  }

  function updateParityReport(sum) {
    const parity = (sum % 2 === 0) ? 'even' : 'odd';
    const winnerRaw = parity === 'odd' ? ui.oddPlayer.value : ui.evenPlayer.value;
    const winner = (winnerRaw || '').trim() || t(parity);
    const winnerFallback = !((winnerRaw || '').trim());
    state.parityTotals[parity] += 1;
    state.lastParity = parity;
    state.lastWinner = winner;
    state.lastWinnerFallback = winnerFallback;
    ui.oddTotal.textContent = String(state.parityTotals.odd);
    ui.evenTotal.textContent = String(state.parityTotals.even);
    ui.lastParity.textContent = t(parity);
    ui.winnerName.textContent = winner;
  }

  function faceTarget(value) {
    if (window.RLTDiceOrientation) return window.RLTDiceOrientation.faceTarget(value);
    return value === 1 ? [90, 0, 0] : [0, 0, 0];
  }

  function settleDieToFace(die, value) {
    const target = faceTarget(value);
    // Force final pose to the canonical face orientation so visual face and score never diverge.
    setModelOrientation(die, target[0], target[1], target[2]);
    setDieValue(die, value);
  }

  async function doRoll() {
    if (state.rolling) return;
    if (match?.done()) { match.next(); return; }
    document.dispatchEvent(new Event('rp:tool-start'));
    if (!state.assets.ready) {
      setBanner(t('bannerMissing'), 'text-red-500');
      return;
    }

    const activeDice = state.dice.slice();
    if (!activeDice.length) {
      renderDice();
    }
    const diceAtRoll = activeDice.length ? activeDice : state.dice.slice();
    if (!diceAtRoll.length) return;

    state.rolling = true;
    setRollingLock(true);
    ui.rollLabel.textContent = t('rolling');
    setBanner(t('rolling'), 'text-slate-500');

    const targetValues = normalizeRollValues(new Array(diceAtRoll.length).fill(0).map(() => secureRandomInt6()));
    try { rollSoundStart(); } catch { /* Audio is optional. */ }

    const reducedMotion = state.reducedMotion;
    const durationMs = reducedMotion
      ? Math.min(900, Math.max(420, Math.floor(state.durationSec * 380)))
      : Math.floor(state.durationSec * 1000);
    const maxStagger = reducedMotion
      ? Math.min(40, Math.max(0, 4 * diceAtRoll.length))
      : Math.min(140, Math.max(0, 10 * diceAtRoll.length));
    const staggers = diceAtRoll.map(() => Math.floor(Math.random() * maxStagger));

    const animationPromises = diceAtRoll.map((die, idx) => new Promise((resolve) => {
      const value = targetValues[idx];
      const target = faceTarget(value);
      const current = die.angles || { x: 0, y: 0, z: 0 };
      const normalizeDeg = (deg) => ((deg % 360) + 360) % 360;
      const shortestAlign = (fromDeg, toDeg) => (((toDeg - fromDeg + 540) % 360) - 180);
      const spinTurns = reducedMotion ? 1 + Math.floor(Math.random() * 2) : 6 + Math.floor(Math.random() * 3);
      const tiltXRange = reducedMotion ? 8 : 18;
      const tiltZRange = reducedMotion ? 5 : 10;
      const displayTiltX = current.x + (Math.random() < 0.5 ? -tiltXRange : tiltXRange);
      const displayTiltZ = current.z + (Math.random() < 0.5 ? -tiltZRange : tiltZRange);
      const spinY = current.y + spinTurns * 360;
      const xTotal = displayTiltX + shortestAlign(normalizeDeg(displayTiltX), target[0]);
      const yTotal = spinY + shortestAlign(normalizeDeg(spinY), target[1]);
      const zTotal = displayTiltZ + shortestAlign(normalizeDeg(displayTiltZ), target[2]);
      const startAt = performance.now() + staggers[idx];
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        setModelOrientation(die, xTotal, yTotal, zTotal);
        setDieValue(die, value);
        resolve();
      };

      const tick = (now) => {
        if (settled) return;
        if (state.simple && !reducedMotion && now >= startAt) {
          die.face.dataset.value = String(1 + (idx + Math.floor((now - startAt) / 100)) % 6);
        }
        if (now < startAt) {
          requestAnimationFrame(tick);
          return;
        }
        const p = Math.max(0, Math.min(1, (now - startAt) / durationMs));
        const spinPhase = Math.min(1, p / 0.82);
        const spinEase = 1 - Math.pow(1 - spinPhase, 3);
        const tiltPhase = Math.min(1, p / 0.16);
        const tiltEase = 1 - Math.pow(1 - tiltPhase, 3);
        const alignPhase = Math.max(0, (p - 0.62) / 0.38);
        const alignEase = 1 - Math.pow(1 - alignPhase, 3);

        const xSpin = current.x + (displayTiltX - current.x) * tiltEase;
        const ySpin = current.y + (spinY - current.y) * spinEase;
        const zSpin = current.z + (displayTiltZ - current.z) * tiltEase;

        const x = xSpin + (xTotal - xSpin) * alignEase;
        const y = ySpin + (yTotal - ySpin) * alignEase;
        const z = zSpin + (zTotal - zSpin) * alignEase;
        setModelOrientation(die, x, y, z);
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          settle();
        }
      };
      requestAnimationFrame(tick);
      window.setTimeout(settle, durationMs + maxStagger + (reducedMotion ? 120 : 220));
    }));
    await Promise.all(animationPromises);
    const finalValues = targetValues.slice();
    // Keep visual top face, badges, and recorded values sourced from the same finalized roll values.
    diceAtRoll.forEach((die, idx) => settleDieToFace(die, finalValues[idx]));
    const sum = finalValues.reduce((a, b) => a + b, 0);

    try { rollSoundEnd(); } catch { /* Audio is optional. */ }
    triggerParityFirework(sum);
    const values = finalValues.join(', ');
    const rolls = state.locale === 'ar' ? '\u2066' + values + '\u2069' : values;
    setBanner(t('bannerDone', { sum, rolls }), 'text-green-600');
    updateCumulativeStats(finalValues);
    updateParityReport(sum);
    document.dispatchEvent(new CustomEvent('rp:dice-result', { detail: { rolls: finalValues.slice() } }));

    state.rolling = false;
    ui.rollLabel.textContent = t('roll');
    setRollingLock(false);
  }

  function wireEvents() {
    ui.langTrigger.addEventListener('click', (event) => {
      event.stopPropagation();
      if (ui.langMenu.classList.contains('hidden')) openLangMenu();
      else closeLangMenu();
    });
    ui.langSearch.addEventListener('input', () => renderLanguageList(ui.langSearch.value));
    ui.langList.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-lang]');
      if (!btn) return;
      setLocale(btn.getAttribute('data-lang'));
    });
    document.addEventListener('click', (event) => {
      if (ui.langMenu.classList.contains('hidden')) return;
      if (ui.langMenu.contains(event.target) || ui.langTrigger.contains(event.target)) return;
      closeLangMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeLangMenu();
    });
    ui.fullscreenToggle.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', updateFullscreenButton);

    ui.diceCount.addEventListener('input', () => {
      if (state.rolling) return;
      state.diceCount = Math.max(1, Math.min(12, Number(ui.diceCount.value) || 1));
      updateCountUI();
      renderDice();
    });

    ui.rollDuration.addEventListener('input', () => {
      if (state.rolling) return;
      state.durationSec = Math.max(1, Math.min(6, Number(ui.rollDuration.value) || 1));
      updateDurationUI();
    });

    ui.rollButton.addEventListener('click', doRoll);
    document.addEventListener('rp:dice-ready', syncDiceInteractivity);
  }

  function init() {
    state.diceCount = 1;
    state.durationSec = 4;
    setRollingLock(true);

    ui.motionNote.classList.toggle('hidden', !state.reducedMotion);

    updateCountUI();
    updateDurationUI();
    applyI18n();
    ui.cumulativeCounts.forEach((el) => { el.textContent = '0'; });
    ui.oddTotal.textContent = '0';
    ui.evenTotal.textContent = '0';
    state.lastParity = '';
    state.lastWinner = '';
    state.lastWinnerFallback = false;
    ui.lastParity.textContent = t('noResult');
    ui.winnerName.textContent = t('noResult');
    renderDice();
    setBanner(t('bannerAssets'), 'text-slate-500');

    wireEvents();
    showFullscreenHint();
    loadAssets();
  }

  init();
})();
