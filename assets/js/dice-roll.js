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
    ready: false
  };

  const ui = {
    controlsTitle: document.getElementById('controls-title'),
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
    cumulativeCounts: [1, 2, 3, 4, 5, 6].map((n) => document.getElementById(`cum-face-${n}`))
  };

  let stage;
  const i18n = JSON.parse(document.getElementById('ds-copy').textContent);

  function t(key, vars) {
    const raw = i18n[key] || key;
    if (!vars) return raw;
    return raw.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  }

  function applyI18n() {
    const setText = (el, value) => {
      if (el) el.textContent = value;
    };
    document.documentElement.lang = state.locale;

    ui.controlsTitle.textContent = t('controlsTitle');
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
    updateCountUI();
    updateDurationUI();
    syncDiceInteractivity();

    document.documentElement.classList.remove('i18n-pending');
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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

  function secureRandomInt6() {
    return window.RLTRandom ? window.RLTRandom.range(1, 7) : (1 + Math.floor(Math.random() * 6));
  }

  function renderDice(){
    stage.build(state.diceCount);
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
    stage?.allow(state.ready && !state.rolling && !match?.done());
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

  async function doRoll() {
    if(state.rolling || !state.ready)return;
    if (match?.done()) { match.next(); return; }
    document.dispatchEvent(new Event('rp:tool-start'));
    state.rolling = true;
    setRollingLock(true);
    ui.rollLabel.textContent = t('rolling');
    setBanner(t('rolling'), 'text-slate-500');

    const finalValues = Array.from({length:state.diceCount},secureRandomInt6);
    try { rollSoundStart(); } catch { /* Audio is optional. */ }
    await stage.animate(finalValues,Math.round(state.durationSec*1000));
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

    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    const motionNote=()=>ui.motionNote.classList.toggle('hidden',!preference.matches);
    preference.addEventListener?.('change',motionNote);
    motionNote();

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
    stage = window.RPChance.mount('dice',ui.diceWrap,t('roll'),doRoll);
    renderDice();
    setBanner(t('bannerReady'), 'text-slate-500');

    wireEvents();
    state.ready = true;
    setRollingLock(false);
  }

  init();
})();
