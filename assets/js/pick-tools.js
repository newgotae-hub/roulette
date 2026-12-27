(() => {
  'use strict';

  const id = name => document.getElementById(name);
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };

  // Additional interface copy for the three tools. Existing page dictionaries
  // continue to supply tool names, settings, progress and result text.
  const labels = {
    ko: ['앞면 개수로 홀짝 맞히기', '합계로 홀짝 맞히기', '홀수', '짝수', '이름 (선택)', '합계', '평균', '기록', 'CSV 저장', '예시 넣기', '비우기'],
    en: ['Predict the number of heads', 'Predict the total', 'Odd', 'Even', 'Name (optional)', 'Total', 'Average', 'History', 'Export CSV', 'Try sample', 'Clear'],
    ja: ['表の枚数を予想', '合計を予想', '奇数', '偶数', '名前（任意）', '合計', '平均', '履歴', 'CSV 保存', '例を入力', 'クリア'],
    'zh-cn': ['猜正面数量的奇偶', '猜总和的奇偶', '奇数', '偶数', '姓名（可选）', '总计', '平均', '记录', '导出 CSV', '填入示例', '清空'],
    'zh-tw': ['猜正面數量的奇偶', '猜總和的奇偶', '奇數', '偶數', '姓名（選填）', '總計', '平均', '紀錄', '匯出 CSV', '填入範例', '清空'],
    es: ['Número de caras', 'Suma de los dados', 'Impar', 'Par', 'Nombre (opcional)', 'Total', 'Media', 'Historial', 'Exportar CSV', 'Probar ejemplo', 'Borrar'],
    fr: ['Nombre de faces', 'Somme des dés', 'Impair', 'Pair', 'Nom (facultatif)', 'Total', 'Moyenne', 'Historique', 'Exporter CSV', 'Exemple', 'Effacer'],
    de: ['Anzahl der Kopfseiten', 'Augensumme', 'Ungerade', 'Gerade', 'Name (optional)', 'Summe', 'Durchschnitt', 'Verlauf', 'CSV speichern', 'Beispiel', 'Leeren'],
    'pt-br': ['Número de caras', 'Soma dos dados', 'Ímpar', 'Par', 'Nome (opcional)', 'Total', 'Média', 'Histórico', 'Exportar CSV', 'Ver exemplo', 'Limpar'],
    hi: ['हेड्स की संख्या', 'पासों का योग', 'विषम', 'सम', 'नाम (वैकल्पिक)', 'योग', 'औसत', 'इतिहास', 'CSV सहेजें', 'उदाहरण भरें', 'साफ़ करें'],
    ar: ['عدد مرات ظهور الوجه', 'مجموع النرد', 'فردي', 'زوجي', 'الاسم (اختياري)', 'المجموع', 'المتوسط', 'السجل', 'حفظ CSV', 'مثال', 'مسح'],
    ru: ['Число орлов', 'Сумма очков', 'Нечётное', 'Чётное', 'Имя (необязательно)', 'Сумма', 'Среднее', 'История', 'Скачать CSV', 'Пример', 'Очистить'],
    id: ['Jumlah sisi kepala', 'Jumlah mata dadu', 'Ganjil', 'Genap', 'Nama (opsional)', 'Total', 'Rata-rata', 'Riwayat', 'Ekspor CSV', 'Isi contoh', 'Hapus'],
    tr: ['Tura sayısı', 'Zar toplamı', 'Tek', 'Çift', 'Ad (isteğe bağlı)', 'Toplam', 'Ortalama', 'Geçmiş', 'CSV indir', 'Örnek ekle', 'Temizle'],
    it: ['Numero di teste', 'Somma dei dadi', 'Dispari', 'Pari', 'Nome (facoltativo)', 'Totale', 'Media', 'Cronologia', 'Esporta CSV', 'Esempio', 'Cancella'],
    vi: ['Số mặt ngửa', 'Tổng điểm', 'Lẻ', 'Chẵn', 'Tên (tùy chọn)', 'Tổng', 'Trung bình', 'Lịch sử', 'Xuất CSV', 'Dùng ví dụ', 'Xóa'],
    th: ['จำนวนด้านหัว', 'ผลรวมของลูกเต๋า', 'คี่', 'คู่', 'ชื่อ (ไม่บังคับ)', 'ผลรวม', 'เฉลี่ย', 'ประวัติ', 'บันทึก CSV', 'ดูตัวอย่าง', 'ล้าง'],
    nl: ['Aantal keer kop', 'Som van de ogen', 'Oneven', 'Even', 'Naam (optioneel)', 'Totaal', 'Gemiddelde', 'Geschiedenis', 'CSV opslaan', 'Voorbeeld', 'Wissen']
  };

  function teams(lang, copy) {
    const full = id('fullscreen-toggle');
    if (document.fullscreenEnabled && full && !id('rp-full')) {
      full.className = 'rp-plain';
      const placeFull = () => {
        const target = document.fullscreenElement ? id('team-results-panel').firstElementChild : id('hero-section');
        target.append(full);
        full.setAttribute('aria-label', id('fullscreen-label').textContent);
      };
      placeFull();
      document.addEventListener('fullscreenchange', placeFull);
    }
    const roster = id('roster-input');
    const rosterBlock = roster.parentElement;
    const summary = id('participant-count').parentElement.parentElement;
    const modeBlock = id('mode-label').parentElement;
    // Move the nodes themselves, so keyboard order follows reading order.
    modeBlock.before(rosterBlock, summary);
    rosterBlock.classList.add('rp-roster');
    summary.classList.add('rp-participants');
    modeBlock.classList.add('rp-team-modes');
    roster.setAttribute('aria-describedby', 'roster-hint');
    id('team-count').setAttribute('aria-describedby', 'team-count-hint');
    id('team-count-hint').setAttribute('aria-live', 'polite');
    id('team-grid').setAttribute('aria-labelledby', 'results-title');
    if (lang === 'ko') {
      id('hero-title').textContent = '팀 나누기';
      id('roster-hint').textContent = '엑셀에서 이름 한 열이나 이름과 점수 두 열을 붙여넣으세요.';
      id('empty-title').textContent = '여기에 팀별 명단이 표시돼요';
      id('empty-body').textContent = '두 명 이상 입력하고 팀 수를 정해 주세요.\n팀을 나눈 뒤에는 경기 점수도 기록할 수 있어요.';
      id('mode-balanced-title').textContent = '점수 균형';
    }
    const config = window.__TEAM_GENERATOR_CONFIG__ || {};
    // Keep the sample short enough to fit the textarea on a phone.
    if (config.sampleBalanced?.length) roster.placeholder = config.sampleBalanced.slice(0, 3).join('\n');
    const count = id('team-count');
    const countRow = count.parentElement;
    countRow.classList.add('rp-counts');
    const stepper = node('div', 'rp-stepper');
    const minus = node('button', '', '−');
    const plus = node('button', '', '+');
    countRow.prepend(stepper);
    stepper.append(minus, count, plus);
    [minus, plus].forEach((btn, index) => {
      btn.type = 'button';
      btn.setAttribute('aria-label', id('team-count-label').textContent + (index ? ' +1' : ' −1'));
      btn.addEventListener('click', () => {
        const old = count.value;
        if (index) count.stepUp();
        else count.stepDown();
        if (old !== count.value) count.dispatchEvent(new Event('input', {bubbles: true}));
      });
    });
    const example = node('button', 'rp-quiet', copy[9]);
    const clear = node('button', 'rp-quiet', copy[10]);
    example.type = clear.type = 'button';
    const action = node('div', 'rp-roster-actions');
    action.append(example, clear);
    id('roster-label').after(action);
    roster.before(id('roster-hint'));
    const refresh = () => {
      example.hidden = !!roster.value;
      clear.hidden = !roster.value;
    };
    const setRoster = text => {
      roster.value = text;
      roster.dispatchEvent(new Event('input', {bubbles: true}));
      roster.focus({preventScroll: true});
    };
    example.addEventListener('click', () => {setRoster(config.sampleBalanced.join('\n'));roster.dataset.example='1';roster.select()});
    clear.addEventListener('click', () => setRoster(''));
    roster.addEventListener('input', refresh);
    refresh();

    const art = node('div', 'rp-team-art');
    art.setAttribute('aria-hidden', 'true');
    // Two groups with distinct colors and the same number of people.
    for (let n = 0; n < 2; n++) {
      const group = node('div', 'rp-team-group');
      group.append(node('i', ''), node('i', ''), node('i', ''));
      art.append(group);
    }
    id('empty-state').firstElementChild.replaceWith(art);
    id('generate-btn').addEventListener('click', () => {
      if (window.matchMedia('(max-width: 899px)').matches && id('team-grid').children.length) {
        const panel = id('team-results-panel');
        panel.tabIndex = -1;
        panel.focus({preventScroll: true});
        panel.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      }
    });
  }

  function diceHistory(lang, copy, stage) {
    if (window.RPDiceSeries && id('ds-target')) return window.RPDiceSeries.mount(lang, copy, stage);
    const history = [];
    const list = node('ol', 'rp-rolls');
    const group = node('div', 'rp-dice-log');
    const head = node('div', 'rp-log-head');
    const title = node('h3', '', copy[7]);
    const save = node('button', 'rp-quiet', copy[8]);
    save.type = 'button';
    save.id = 'export-history';
    save.disabled = true;
    head.append(title, save);
    group.append(head, list);
    id('dice-history-panel').firstElementChild.append(group);
    const result = node('div', 'rp-dice-total');
    result.setAttribute('aria-live', 'polite');
    const sum = node('strong', '', '—');
    const mean = node('strong', '', '—');
    const left = node('span', '', copy[5]);
    const right = node('span', '', copy[6]);
    left.append(sum);
    right.append(mean);
    result.append(left, right);
    stage.prepend(result);
    const format = new Intl.NumberFormat(lang, {maximumFractionDigits: 2});
    document.addEventListener('rp:dice-result', event => {
      const rolls = event.detail.rolls;
      const total = rolls.reduce((a, b) => a + b, 0);
      const average = Number((total / rolls.length).toFixed(2));
      const time = new Date();
      const parity = copy[total % 2 ? 2 : 3];
      history.push([history.length + 1, time.toISOString(), rolls.length, rolls.join(' / '), total, average, parity]);
      sum.textContent = format.format(total);
      mean.textContent = format.format(average);
      const entry = node('li', '');
      entry.append(node('span', '', '#' + history.length), node('span', '', rolls.join(' · ')), node('b', '', String(total)));
      list.prepend(entry);
      list.scrollTop = 0;
      save.disabled = false;
    });
    save.addEventListener('click', () => {
      const header = lang === 'ko'
        ? ['순번', '시각 (UTC)', '개수', '눈', '합계', '평균', '홀짝']
        : ['No.', 'Time (UTC)', 'Count', 'Faces', copy[5], copy[6], id('parity-title').textContent];
      const csv = [header, ...history].map(row => row.map(value =>
        '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\r\n');
      const link = node('a', '');
      link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], {type:'text/csv;charset=utf-8'}));
      link.download = 'rlt-dice-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  }

  function chanceTools(isCoin, lang, copy) {
    const kind = isCoin ? 'coin' : 'dice';
    const controls = id(kind + '-controls-panel').firstElementChild;
    const stage = id(kind + '-stage-panel');
    const board = id(isCoin ? 'coins-wrap' : 'dice-wrap');
    const mainButton = id(isCoin ? 'flip-button' : 'roll-button');
    const count = id(kind + '-count');
    const duration = id(isCoin ? 'flip-duration' : 'roll-duration');
    const banner = id('banner');
    banner.setAttribute('role', 'status');
    const action = node('div', 'rp-stage-action');
    action.append(banner, mainButton);
    stage.append(action);
    controls.classList.add('rp-settings');
    const card = id(kind + '-history-panel').firstElementChild;
    card.classList.add('rp-stats');
    const side = id(isCoin ? 'odd-even-name-label' : 'bet-label');
    side.textContent = copy[isCoin ? 0 : 1];
    side.parentElement.classList.add('rp-sides');
    if (isCoin && lang === 'ko') {
      id('count-label').textContent = '동전 개수';
      id('export-label').textContent = copy[8];
    }
    ['odd', 'even'].forEach((part, index) => {
      const field = id(part + '-player');
      const label = node('label', 'rp-player', copy[2 + index]);
      field.before(label);
      label.append(field);
      field.placeholder = copy[4];
      field.setAttribute('aria-describedby', side.id);
      field.rows = 1;
    });

    for (const [input, label] of [[count, 'count-label'], [duration, 'duration-label']]) {
      input.setAttribute('aria-labelledby', label);
      const update = () => {
        const ratio = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min));
        input.style.setProperty('--rp-progress', (ratio * 100) + '%');
        input.setAttribute('aria-valuetext', id(input === count ? 'count-value' : 'duration-value').textContent);
      };
      input.addEventListener('input', update);
      update();
    }
    const setKeys = () => {
      for (const slot of board.children) slot.setAttribute('aria-label', mainButton.textContent.trim());
    };
    new MutationObserver(setKeys).observe(board, {childList: true});
    setKeys();
    if (isCoin) {
      const winner = node('output', 'rp-match');
      controls.lastElementChild.append(winner);
      const lock = () => {
        for (const field of [count, duration, id('odd-player'), id('even-player')]) field.disabled = mainButton.disabled;
      };
      new MutationObserver(lock).observe(mainButton, {attributes: true, attributeFilter: ['disabled']});
      lock();
      document.addEventListener('rp:coin-result', event => {
        const odd = event.detail.heads % 2;
        const name = id((odd ? 'odd' : 'even') + '-player').value.trim();
        winner.textContent = [copy[odd ? 2 : 3], name].filter(Boolean).join(' · ');
        const history = id('history-list');
        history.scrollTop = history.scrollHeight;
      });
    } else {
      diceHistory(lang, copy, action);
    }
  }

  function init() {
    const page = document.body.dataset.rpPage;
    const lang = document.documentElement.lang.toLowerCase();
    const copy = labels[lang] || labels.en;
    if (page === 'team-generator') teams(lang, copy);
    if (page === 'dice' || page === 'coinflip') chanceTools(page === 'coinflip', lang, copy);
  }

  // The team dictionary runs on DOMContentLoaded. The model pages have
  // already booted when this script runs, so don't wait for external modules.
  if (document.readyState === 'complete' || id('roll-button') || id('flip-button')) init();
  else document.addEventListener('DOMContentLoaded', init, {once: true});
})();

