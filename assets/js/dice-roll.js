/* One roll controller for all 18 dice pages. Renderers never pick the faces. */
(function () {
  'use strict';
  const match = window.RPDiceSeries;
  const state = {
    locale: window.__rltBootLang || document.documentElement.lang || 'en',
    diceCount: 1,
    durationSec: 1.8,
    held: new Set(),
    last: [],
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

  const play = i18n.play;
  function button(id, text, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.textContent = text;
    b.addEventListener('click', action);
    return b;
  }
  function mountControls() {
    const row = document.createElement('div');
    row.className = 'ds-actions';
    let revealing = false;
    ui.quick = button('ds-quick', play.quick, event => {
      // A second click on "Show result" must not start another round.
      // Ordinary quick rolls can still be repeated without a time delay.
      if (state.rolling) {
        revealing = true;
        stage.finish();
        return;
      }
      if (revealing && event.detail > 1) return;
      revealing = false;
      doRoll(true);
    });
    for (const control of [ui.quick,ui.rollButton]) {
      control.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.repeat) event.preventDefault();
      });
    }
    ui.rollButton.before(row);
    row.append(ui.rollButton, ui.quick);
    ui.hold = document.createElement('div');
    ui.hold.id = 'ds-hold';
    const head = document.createElement('div');
    head.className = 'ds-hold-head';
    ui.release = button('ds-release', play.release, () => {
      state.held.clear();
      syncControls();
      ui.faces.firstChild.focus({preventScroll:true});
    });
    head.append(play.hold, ui.release);
    ui.faces = document.createElement('div');
    ui.faces.id = 'ds-faces';
    ui.faces.setAttribute('role','group');
    ui.faces.setAttribute('aria-label',play.hold);
    ui.hold.append(head,ui.faces);
    row.after(ui.hold);
    const sound = document.createElement('label');
    sound.className = 'ds-sound';
    ui.sound = document.createElement('input');
    ui.sound.type = 'checkbox';
    ui.sound.checked = true;
    sound.append(ui.sound,play.sound);
    ui.rollDuration.after(sound);
    ui.sound.autocomplete = 'off';

    // Use the same count change as the settings slider, including its hold reset.
    const setCount = count => {
      if (state.rolling || !state.ready) return;
      ui.diceCount.value = String(count);
      ui.diceCount.dispatchEvent(new Event('input',{bubbles:true}));
    };
    const counter = document.createElement('div');
    counter.className = 'ds-counter';
    ui.minus = button('ds-minus','−',()=>setCount(state.diceCount - 1));
    ui.plus = button('ds-plus','+',()=>setCount(state.diceCount + 1));
    ui.number = document.createElement('select');
    ui.number.id = 'ds-count';
    ui.number.autocomplete = 'off';
    ui.number.setAttribute('aria-labelledby','count-label');
    const numbers = new Intl.NumberFormat(state.locale);
    const plurals = new Intl.PluralRules(state.locale);
    for (let n = 1; n <= Number(ui.diceCount.max); n++) {
      const label = play.count?.[plurals.select(n)] || play.count?.other || '{n}';
      ui.number.add(new Option(label.replace('{n}',numbers.format(n)),String(n)));
    }
    ui.number.addEventListener('change',()=>setCount(ui.number.value));
    counter.append(ui.minus,ui.number,ui.plus);
    document.querySelector('.ds-label').append(counter);
    syncControls();
  }

  function syncControls() {
    if (!ui.quick) return;
    const count = state.diceCount;
    const busy = state.rolling;
    ui.number.value = String(count);
    ui.number.disabled = busy;
    for (const [control,change] of [[ui.minus,-1],[ui.plus,1]]) {
      const next = Math.min(12,Math.max(1,count+change));
      control.disabled = busy || next === count;
      control.setAttribute('aria-label', t('countLabel')+' '+control.textContent+'1 ('+next+')');
    }
    ui.quick.textContent = busy ? play.skip : play.quick;
    ui.quick.hidden = match.done();
    if (!match.done()) ui.rollLabel.textContent = busy ? t('rolling') : state.held.size ? play.reroll : t('roll');
    ui.diceWrap.setAttribute('aria-label',state.held.size ? play.reroll : t('roll'));
    ui.hold.hidden = !match.free() || state.last.length < 2;
    ui.release.disabled = busy || !state.held.size;
    if (ui.hold.hidden) {
      ui.faces.replaceChildren();
      return;
    }
    const slots = ui.diceWrap.querySelectorAll('.dice-slot');
    state.last.forEach((face,i) => {
      let b = ui.faces.children[i];
      if (!b) {
        b = button('ds-face-'+i,face,()=>{
          if (state.held.has(i)) state.held.delete(i);
          else state.held.add(i);
          syncControls();
        });
        ui.faces.append(b);
      }
      const held = state.held.has(i);
      slots[i].classList.toggle('ds-fixed',held);
      b.textContent = face;
      b.setAttribute('aria-label', (i+1)+' / '+count+' · '+face);
      b.setAttribute('aria-pressed',String(held));
      b.disabled = busy || (!held && state.held.size === count-1);
    });
  }

  function clearCurrent() {
    state.last = [];
    state.held.clear();
    match.clearResult();
    ui.banner.textContent = '';
    renderDice();
    syncControls();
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
    syncControls();
    syncDiceInteractivity();
  }

  function updateCumulativeStats(rolls) {
    for (let i = 0; i < rolls.length; i++) {
      const face = Math.max(1, Math.min(6, Number(rolls[i]) || 1));
      state.cumulative[face - 1] += 1;
    }
    ui.cumulativeCounts.forEach((el, idx) => { el.textContent = String(state.cumulative[idx]); });
  }

  function updateParityReport(sum, players = [ui.oddPlayer.value,ui.evenPlayer.value]) {
    const parity = (sum % 2 === 0) ? 'even' : 'odd';
    const winnerRaw = players[parity === 'odd' ? 0 : 1];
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

  async function doRoll(instant=false, fromKeyboard=false) {
    if(state.rolling || !state.ready)return;
    if (match?.done()) { match.next(); return; }
    document.dispatchEvent(new Event('rp:tool-start'));
    state.rolling = true;
    setRollingLock(true);
    const held = state.held;
    const finalValues = Array.from({length:state.diceCount},(_,i) =>
      held.has(i) ? state.last[i] : secureRandomInt6());
    if (!instant && ui.sound.checked) { try { rollSoundStart(); } catch {} }
    await stage.animate(finalValues, instant ? 0 : Math.round(state.durationSec*1000), held);
    if (!instant && ui.sound.checked) { try { rollSoundEnd(); } catch {} }
    const sum = finalValues.reduce((a, b) => a + b, 0);
    state.last = finalValues;
    ui.banner.textContent = finalValues.join(' · ');
    updateCumulativeStats(finalValues.filter((_,i)=>!held.has(i)));
    updateParityReport(sum);
    document.dispatchEvent(new CustomEvent('rp:dice-result', { detail: { rolls: finalValues.slice(), held: [...held] } }));

    state.rolling = false;
    ui.rollLabel.textContent = t('roll');
    setRollingLock(false);
    // The animation disables the roll button. Respect focus moved during the roll.
    if (fromKeyboard && document.activeElement === document.body) {
      ui.rollButton.focus({preventScroll:true});
    }
  }

  function wireEvents() {
    ui.diceCount.addEventListener('input', () => {
      if (state.rolling) return;
      if (state.diceCount === Number(ui.diceCount.value)) return;
      state.diceCount = Math.max(1, Math.min(12, Number(ui.diceCount.value) || 1));
      updateCountUI();
      clearCurrent();
    });

    ui.rollDuration.addEventListener('input', () => {
      if (state.rolling) return;
      state.durationSec = Math.max(1, Math.min(6, Number(ui.rollDuration.value) || 1));
      updateDurationUI();
    });

    ui.rollButton.addEventListener('click', event => doRoll(false,
      event.detail === 0 && document.activeElement === ui.rollButton));
    document.addEventListener('rp:dice-mounted', mountControls, {once:true});
    document.addEventListener('rp:dice-ready', clearCurrent);
  }

  function init() {
    state.diceCount = 1;
    state.durationSec = 1.8;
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


    wireEvents();
    state.ready = true;
    setRollingLock(false);
  }

  init();
  // Set the probability worksheet only. Applying the count to a live roll stays explicit.
  document.getElementById('ds-sums')?.addEventListener('click',event=>{
    const button=event.target.closest('button[data-sum]');
    const count=document.getElementById('oc-n');
    if(!button||!count?.onchange)return;
    count.value=button.dataset.dice==='3'?'3':'2';
    count.dispatchEvent(new Event('change'));
    document.getElementById('oc-op').value=button.dataset.op;
    const sum=document.getElementById('oc-target');
    sum.value=button.dataset.sum;
    sum.dispatchEvent(new Event('change'));
    count.focus({preventScroll:true});
    document.getElementById('outcome-lab').scrollIntoView({block:'center'});
  });
  const table=window.RPChanceTable;
  const prior=table.localeSession('dice',()=>({
    count:state.diceCount,seconds:state.durationSec,sound:ui.sound.checked,
    players:[ui.oddPlayer.value,ui.evenPlayer.value],show:!!state.last.length,
    held:[...state.held],series:match.snapshot()
  }),()=>state.rolling);
  function resume(data){
    if(!data||!table.validPair(data.players)||!Number.isInteger(data.count)||data.count<1||data.count>12||
       !Number.isFinite(data.seconds)||data.seconds<1||data.seconds>6||!Array.isArray(data.held)||
       data.held.length>=data.count||!data.held.every(i=>Number.isInteger(i)&&i>=0&&i<data.count))return;
    const saved=match.replay(data.series);
    if(!saved)return;
    const {rows,score}=saved,last=rows.at(-1);
    const names=score.target&&score.round?score.names:data.players;
    [ui.oddPlayer.value,ui.evenPlayer.value]=names;
    ui.sound.checked=data.sound!==false;
    ui.diceCount.value=String(data.count);ui.rollDuration.value=String(data.seconds);
    for(const field of [ui.diceCount,ui.rollDuration])field.dispatchEvent(new Event('input',{bubbles:true}));
    match.restore(saved);
    if(last){
      for(const r of rows.slice(0,-1))state.parityTotals[r.side]++;
      updateCumulativeStats(rows.flatMap(r=>r.rolls.filter((_,i)=>!r.held.includes(i))));
      updateParityReport(last.total,last.score.names);
      document.dispatchEvent(new CustomEvent('rp:dice-log',{detail:rows.filter(r=>!r.held.length).map(r=>({rolls:r.rolls}))}));
    }
    if(data.show&&last&&score.round&&last.rolls.length===data.count){
      state.last=last.rolls.slice();
      if(!score.target)state.held=new Set(data.held);
      stage.restore(state.last);ui.banner.textContent=state.last.join(' · ');
    }else match.clearResult();
    setRollingLock(false);
  }
  if(prior)document.addEventListener('DOMContentLoaded',()=>resume(prior),{once:true});
})();
