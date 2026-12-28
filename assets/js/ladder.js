(function () {
  const { detectLocale } = window.RLTUtils;
  const dict = window.RLTI18N;
  const Random = window.RLTRandom || {
    bool: () => Math.random() >= 0.5,
    float: () => Math.random(),
    shuffle: (list) => {
      const out = Array.isArray(list) ? list.slice() : [];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
      }
      return out;
    }
  };

  const VIEW_W = 1000;
  const VIEW_H = 800;
  const STORAGE_KEY = "rlt-ladder-state";
  const Plan = window.LadderPlan, fields = window.LadderPanel.t;
  const MAX_PARTICIPANTS = Plan.max;
  let panel;
  const COMPLEXITY_DEFAULT = "3";
  const SPEED_DEFAULT = "1";
  const PATH_COLORS = [
    "#5146ed", "#bd4345", "#087462", "#955900", "#8144bd",
    "#be123c", "#0369a1", "#334155", "#4d7c0f", "#9f1239"
  ];

  const state = {
    locale: detectLocale(),
    participants: [],
    results: [],
    ladderData: null,
    remainder: "",
    times: {},
    completedRoutes: new Set(),
    queue: [],
    playing: false,
    fullscreenHintTimer: null,
  };

  const ui = {
    navSpin: document.getElementById("nav-spin"),
    navLotto: document.getElementById("nav-lotto"),
    navLadder: document.getElementById("nav-ladder"),
    navCoin: document.getElementById("nav-coin"),
    navDice: document.getElementById("nav-dice"),
    mnavCoin: document.getElementById("mnav-coin"),
    mnavDice: document.getElementById("mnav-dice"),
    fullscreenHint: document.getElementById("fullscreen-hint"),
    fullscreenHintText: document.getElementById("fullscreen-hint-text"),
    langTrigger: document.getElementById("lang-trigger"),
    langButtonLabel: document.getElementById("lang-button-label"),
    langCurrentFlag: document.getElementById("lang-current-flag"),
    langMenu: document.getElementById("lang-menu"),
    langSearch: document.getElementById("lang-search"),
    langList: document.getElementById("lang-list"),
    langTriggerMobile: document.getElementById("lang-trigger-mobile"),
    langCurrentFlagMobile: document.getElementById("lang-current-flag-mobile"),
    langMenuMobile: document.getElementById("lang-menu-mobile"),
    langSearchMobile: document.getElementById("lang-search-mobile"),
    langListMobile: document.getElementById("lang-list-mobile"),
    fullscreenBtn: document.getElementById("fullscreen-toggle"),
    fullscreenIcon: document.getElementById("fullscreen-icon"),
    fullscreenLabel: document.getElementById("fullscreen-label"),
    heroTitle: document.getElementById("hero-title"),
    heroSub: document.getElementById("hero-subtitle"),
    guideTitle: document.getElementById("guide-title"),
    guideSubtitle: document.getElementById("guide-subtitle"),
    guideStep1Title: document.getElementById("guide-step1-title"),
    guideStep1Body: document.getElementById("guide-step1-body"),
    guideStep2Title: document.getElementById("guide-step2-title"),
    guideStep2Body: document.getElementById("guide-step2-body"),
    guideStep3Title: document.getElementById("guide-step3-title"),
    guideStep3Body: document.getElementById("guide-step3-body"),
    faqTitle: document.getElementById("faq-title"),
    faq1Q: document.getElementById("faq1-q"),
    faq1A: document.getElementById("faq1-a"),
    faq2Q: document.getElementById("faq2-q"),
    faq2A: document.getElementById("faq2-a"),
    faq3Q: document.getElementById("faq3-q"),
    faq3A: document.getElementById("faq3-a"),
    faq4Q: document.getElementById("faq4-q"),
    faq4A: document.getElementById("faq4-a"),
    faq5Q: document.getElementById("faq5-q"),
    faq5A: document.getElementById("faq5-a"),
    faq6Q: document.getElementById("faq6-q"),
    faq6A: document.getElementById("faq6-a"),
    faq7Q: document.getElementById("faq7-q"),
    faq7A: document.getElementById("faq7-a"),
    faq8Q: document.getElementById("faq8-q"),
    faq8A: document.getElementById("faq8-a"),
    presetClass: document.getElementById("preset-class"),
    presetTeam: document.getElementById("preset-team"),
    presetSeat: document.getElementById("preset-seat"),
    labelParticipants: document.getElementById("label-participants"),
    participantsLimitHint: document.getElementById("participants-limit-hint"),
    labelResults: document.getElementById("label-results"),
    countParticipants: document.getElementById("count-participants"),
    countResults: document.getElementById("count-results"),
    inputParticipants: document.getElementById("input-participants"),
    inputResults: document.getElementById("input-results"),
    mismatchAlert: document.getElementById("mismatch-alert"),
    mismatchText: document.getElementById("mismatch-text"),
    btnAutoFill: document.getElementById("btn-autofill"),
    btnAutoTrim: document.getElementById("btn-autotrim"),
    btnClearParticipants: document.getElementById("btn-clear-participants"),
    btnClearResults: document.getElementById("btn-clear-results"),
    labelComplexity: document.getElementById("label-complexity"),
    labelSpeed: document.getElementById("label-speed"),
    sliderComplexity: document.getElementById("slider-complexity"),
    sliderSpeed: document.getElementById("slider-speed"),
    btnGenerate: document.getElementById("btn-generate"),
    nodesTop: document.getElementById("nodes-top"),
    nodesBottom: document.getElementById("nodes-bottom"),
    svg: document.getElementById("ladder-svg"),
    gBg: document.getElementById("lines-bg"),
    gRungs: document.getElementById("lines-rungs"),
    gActive: document.getElementById("lines-active"),
    ladderEmpty: document.getElementById("ladder-empty"),
    emptyMain: document.getElementById("empty-main"),
    emptySub: document.getElementById("empty-sub"),
    btnPlayAll: document.getElementById("btn-playall"),
    labelPlayAll: document.getElementById("label-playall"),
    btnPlayAllFooter: document.getElementById("btn-playall-footer"),
    labelPlayAllFooter: document.getElementById("label-playall-footer"),
    progressText: document.getElementById("progress-text"),
    resultsCard: document.getElementById("results-card"),
    resultTitle: document.getElementById("label-result-title"),
    resultsList: document.getElementById("results-list"),
    noResults: document.getElementById("label-no-results"),
    footerTerms: document.getElementById("footer-terms"),
    footerPrivacy: document.getElementById("footer-privacy"),
    footerContact: document.getElementById("footer-contact"),
    metaDescription: document.getElementById("meta-description"),
    metaOgTitle: document.getElementById("meta-og-title"),
    metaOgDescription: document.getElementById("meta-og-description"),
    metaTwitterTitle: document.getElementById("meta-twitter-title"),
    metaTwitterDescription: document.getElementById("meta-twitter-description")
  };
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
  if (!LANG_SET.has(state.locale)) state.locale = "en";

  function t(key, vars) {
    const pack = dict[state.locale] || dict.en;
    let text = pack[key] || dict.en[key] || dict.ko[key] || key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        text = text.replace(`{${k}}`, vars[k]);
      });
    }
    return text;
  }

  function getLocaleFlagUrl(locale) {
    const row = localeNames[locale];
    const code = row && row.flag ? row.flag : "us";
    return `https://flagcdn.com/w20/${code}.png`;
  }

  function getLocaleLabel(locale) {
    const row = localeNames[locale];
    if (!row) return locale;
    return `${row.native} (${row.en})`;
  }

  function getFooterContactLabel(locale) {
    const labels = {
      ko: "문의하기",
      en: "Contact",
      ja: "お問い合わせ",
      "zh-cn": "联系",
      "zh-tw": "聯絡",
      es: "Contacto",
      fr: "Contact",
      de: "Kontakt",
      "pt-br": "Contato",
      hi: "संपर्क",
      ar: "تواصل",
      ru: "Контакты",
      id: "Kontak",
      tr: "İletişim",
      it: "Contatti",
      vi: "Liên hệ",
      th: "ติดต่อ",
      nl: "Contact"
    };
    return labels[locale] || labels.en;
  }

  function renderLanguageList(query, listEl) {
    const target = listEl || ui.langList;
    if (!target) return;
    const q = String(query || "").trim().toLowerCase();
    const filtered = LANG_OPTIONS.filter((code) => {
      if (!q) return true;
      const row = localeNames[code];
      const haystack = `${code} ${row.native} ${row.en}`.toLowerCase();
      return haystack.includes(q);
    });
    target.innerHTML = filtered.map((code) => {
      const active = state.locale === code;
      const row = localeNames[code] || { native: code, en: code };
      return `
        <button type="button" data-lang="${code}" class="w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${active ? "bg-slate-900 text-white" : "hover:bg-slate-100 text-slate-700"}">
          <span class="inline-flex items-center gap-2">
            <img src="${getLocaleFlagUrl(code)}" alt="${row.en}" class="w-4 h-3 rounded-[2px] object-cover border border-slate-200">
            <span>${getLocaleLabel(code)}</span>
          </span>
        </button>
      `;
    }).join("");
  }

  function syncLangLinks() {
    const toolPathRegex = /^\/(?:(ko|en|ja|zh-cn|zh-tw|es|fr|de|pt-br|hi|ar|ru|id|tr|it|vi|th|nl)\/)?(roulette|luckydraw|ladder|coinflip|dice)\/?$/i;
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

  function toolPath(tool) {
    return state.locale === "ko" ? `/${tool}/` : `/${state.locale}/${tool}/`;
  }

  function openLangMenu() {
    if (!ui.langMenu || !ui.langSearch) return;
    ui.langMenu.classList.remove("hidden");
    renderLanguageList(ui.langSearch.value, ui.langList);
    window.setTimeout(() => ui.langSearch.focus(), 0);
  }

  function openLangMenuMobile() {
    if (!ui.langMenuMobile || !ui.langSearchMobile) return;
    ui.langMenuMobile.classList.remove("hidden");
    renderLanguageList(ui.langSearchMobile.value, ui.langListMobile);
    window.setTimeout(() => ui.langSearchMobile.focus(), 0);
  }

  function closeAllLangMenus() {
    if (ui.langMenu) ui.langMenu.classList.add("hidden");
    if (ui.langMenuMobile) ui.langMenuMobile.classList.add("hidden");
  }

  function updateFullscreenButton() {
    const active = !!document.fullscreenElement;
    ui.fullscreenIcon.setAttribute("icon", active ? "solar:minimize-linear" : "solar:maximize-linear");
    ui.fullscreenLabel.textContent = active ? t("fullscreenExit") : t("fullscreen");
    document.body.classList.toggle("is-fullscreen", active);
  }

  function setProgress(running) {
    resetCopy();
    const total = state.ladderData ? state.ladderData.n : 0;
    const count = state.completedRoutes.size;
    ui.progressText.textContent = count + " / " + total;
    ui.progressText.setAttribute("aria-label", (running ? t("progressRunning") : t("resultTitle")) + " " + ui.progressText.textContent);
    const busy = running || state.queue.length > 0;
    panel?.update(busy);
    for (const control of [ui.inputParticipants, ui.inputResults, ui.presetTeam, ui.presetSeat, ui.presetClass,
      ui.btnClearParticipants, ui.btnClearResults, ui.btnAutoFill, ui.btnAutoTrim, ui.sliderComplexity, ui.btnGenerate]) {
      if (control) control.disabled = busy;
    }
    ui.sliderComplexity.disabled = busy || count > 0;
    for (const button of [ui.btnPlayAll, ui.btnPlayAllFooter]) {
      if (button) button.disabled = count >= total || (running && !state.queue.length);
    }
    for (const button of ui.downloadActions.children) button.disabled = !count || busy;
  }

  function setupBoard() {
    const shell = document.getElementById("ladder-shell");
    const track = document.createElement("div");
    track.className = "rp-ladder-track";
    track.append(ui.nodesTop, ui.svg.parentNode, ui.nodesBottom);
    shell.prepend(track);
    ui.track = track;
    ui.labelParticipants.parentNode.querySelector("iconify-icon")?.replaceWith(window.RLTUtils.drawIcon("users-round"));
    ui.labelResults.parentNode.querySelector("iconify-icon")?.replaceWith(window.RLTUtils.drawIcon("list"));
    ui.ladderEmpty.querySelector("iconify-icon")?.replaceWith(window.RLTUtils.drawIcon("waypoints", 32));
    ui.inputParticipants.setAttribute("aria-labelledby", "label-participants");
    ui.inputResults.setAttribute("aria-labelledby", "label-results");
    ui.sliderComplexity.setAttribute("aria-labelledby", "label-complexity");
    ui.sliderSpeed.setAttribute("aria-labelledby", "label-speed");
    for (const slider of [ui.sliderSpeed, ui.sliderComplexity]) slider.parentNode.removeAttribute("aria-hidden");
    ui.copied=document.createElement('span');
    ui.copied.id='lp-copy-status';ui.copied.setAttribute('role','status');
    ui.resultsList.before(ui.copied);
    ui.resultsList.setAttribute("aria-live", "polite");
    ui.progressText.setAttribute("role", "status");
    ui.downloadActions = document.createElement("div");
    ui.downloadActions.className = "rp-draw-actions";
    ui.resultTitle.parentNode.append(ui.progressText, ui.downloadActions);
    for (const format of ["copy", "txt", "csv"]) {
      const button = document.createElement("button");
      button.id = "ladder-" + format;
      button.type = "button";
      button.textContent = t(format);
      button.addEventListener("click", () => exportResults(format));
      ui.downloadActions.append(button);
    }
  }

  // Tab-separated text for pasting into a spreadsheet. Keep quoted cells
  // together and prevent a label from being interpreted as a formula.
  function clipboardRows(rows){
    return rows.map(row=>row.map(value=>{
      const cell=String(value).replace(/[\r\n\t]+/g,' ').replace(/^(?=\s*[=+\-@＝＋－＠])/u,"'");
      return cell.includes('"')?'"'+cell.replaceAll('"','""')+'"':cell;
    }).join('\t')).join('\r\n')+'\r\n';
  }
  let copyAttempt=0,copyTimer;
  const copyNote=document.createElement('label'),manualCopy=document.createElement('textarea');
  copyNote.id='lp-copy-note';copyNote.hidden=true;
  manualCopy.id='lp-manual-copy';manualCopy.dir='auto';manualCopy.readOnly=true;
  manualCopy.dataset.clarityMask='true';
  copyNote.append(fields.copyPrompt,manualCopy);
  ui.resultsList.before(copyNote);
  function resetCopy(){
    ++copyAttempt;
    if(ui.copied)ui.copied.textContent='';
    clearTimeout(copyTimer);
    manualCopy.value='';copyNote.hidden=true;
    const button=document.getElementById('ladder-copy');
    if(button)button.classList.remove('lp-copied');
  }
  manualCopy.onblur=resetCopy;
  manualCopy.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();document.getElementById('ladder-copy').focus()}
  };
  async function copyMatches(rows){
    resetCopy();
    const id=copyAttempt,value=clipboardRows(rows);
    try{
      await navigator.clipboard.writeText(value);
      if(id!==copyAttempt)return;
      document.getElementById('ladder-copy').classList.add('lp-copied');
      ui.copied.textContent=fields.copied;
      copyTimer=setTimeout(resetCopy,1800);
    }catch{
      if(id!==copyAttempt)return;
      manualCopy.value=value;copyNote.hidden=false;
      manualCopy.focus();manualCopy.select();
    }
  }

  async function exportResults(format) {
    if (!state.ladderData || !state.completedRoutes.size || state.playing) return;
    const rows = Plan.revealed(state).map(r => [r.name, r.label]);
    const name = "randomly-pick-ladder-" + Date.now();
    if (format === "csv") {
      window.RLTUtils.downloadCsv(name + ".csv", [[t("labelParticipants"), t("labelResults")], ...rows]);
      return;
    }
    const text = rows.map(row => row.join("\t")).join("\r\n");
    if (format === "txt") {
      window.RLTUtils.downloadText(name + ".txt", "\uFEFF" + text);
    } else await copyMatches(rows);
  }

  function setPlayAllUi(active) {
    const text = active ? t("stopAll") : t("playAll");
    if (ui.labelPlayAll) ui.labelPlayAll.textContent = text;
    if (ui.labelPlayAllFooter) ui.labelPlayAllFooter.textContent = text;
    if (ui.btnPlayAll) ui.btnPlayAll.classList.toggle("animate-pulse", active);
    if (ui.btnPlayAllFooter) ui.btnPlayAllFooter.classList.toggle("animate-pulse", active);
  }

  function applyI18n() {
    document.documentElement.lang = state.locale;


    ui.navSpin.textContent = t("navSpin");
    ui.navLotto.textContent = t("navLotto");
    ui.navLadder.textContent = t("navLadder");
    if (ui.navCoin) ui.navCoin.textContent = t("navCoin");
    if (ui.navDice) ui.navDice.textContent = t("navDice");
    ui.fullscreenHintText.textContent = t("fullscreenHint");
    ui.heroSub.textContent = t("heroSub");
    ui.guideTitle.textContent = t("guideTitle");
    if (!ui.guideSubtitle.textContent.trim()) ui.guideSubtitle.textContent = t("guideSubtitle");
    ui.guideStep1Title.textContent = t("guideStep1Title");
    ui.guideStep1Body.textContent = t("guideStep1Body");
    ui.guideStep2Title.textContent = t("guideStep2Title");
    ui.guideStep2Body.textContent = t("guideStep2Body");
    ui.guideStep3Title.textContent = t("guideStep3Title");
    ui.guideStep3Body.textContent = t("guideStep3Body");
    ui.faqTitle.textContent = t("faqTitle");
    ui.faq1Q.textContent = t("faq1Q");
    ui.faq1A.textContent = t("faq1A");
    ui.faq2Q.textContent = t("faq2Q");
    ui.faq2A.textContent = t("faq2A");
    ui.faq3Q.textContent = t("faq3Q");
    ui.faq3A.textContent = t("faq3A");
    ui.faq4Q.textContent = t("faq4Q");
    ui.faq4A.textContent = t("faq4A");
    ui.faq5Q.textContent = t("faq5Q");
    ui.faq5A.textContent = t("faq5A");
    ui.faq6Q.textContent = t("faq6Q");
    ui.faq6A.textContent = t("faq6A");
    ui.faq7Q.textContent = t("faq7Q");
    ui.faq7A.textContent = t("faq7A");
    ui.faq8Q.textContent = t("faq8Q");
    ui.faq8A.textContent = t("faq8A");
    ui.presetClass.textContent = t("presetClass");
    ui.presetTeam.textContent = t("presetTeam");
    ui.presetSeat.textContent = t("presetSeat");
    ui.labelParticipants.textContent = t("labelParticipants");
    if (ui.participantsLimitHint) ui.participantsLimitHint.textContent = t("maxEntries", { n: MAX_PARTICIPANTS });
    ui.labelResults.textContent = t("labelResults");
    ui.inputParticipants.placeholder = t("phParticipants");
    ui.inputResults.placeholder = t("phResults");
    ui.mismatchText.textContent = t("mismatch");
    ui.btnAutoFill.textContent = t("autoFill");
    ui.btnAutoTrim.textContent = t("autoTrim");
    if (ui.btnClearParticipants) ui.btnClearParticipants.textContent = t("clearAll");
    if (ui.btnClearResults) ui.btnClearResults.textContent = t("clearAll");
    ui.labelComplexity.textContent = t("complexity");
    ui.labelSpeed.textContent = t("speed");
    ui.btnGenerate.textContent = t("btnGenerate");
    setPlayAllUi(state.queue.length > 0);
    ui.emptyMain.textContent = t("emptyMain");
    ui.emptySub.textContent = t("emptySub");
    ui.resultTitle.textContent = t("resultTitle");
    if (ui.noResults) ui.noResults.textContent = t("noResults");
    for (const button of ui.downloadActions.children) button.textContent = t(button.id.slice(7));
    var localeUi = localeUiLabels[state.locale] || localeUiLabels.en;
    var langButtonText = localeUi.button;
    var langSearchPlaceholder = localeUi.search;
    ui.footerTerms.textContent = t("footerTerms");
    ui.footerPrivacy.textContent = t("footerPrivacy");
    if (ui.footerContact) ui.footerContact.textContent = getFooterContactLabel(state.locale);
    ui.langButtonLabel.textContent = langButtonText;
    ui.langSearch.placeholder = langSearchPlaceholder;
    if (ui.langSearchMobile) ui.langSearchMobile.placeholder = langSearchPlaceholder;
    if (ui.langTrigger) ui.langTrigger.setAttribute("aria-label", localeUi.aria);
    if (ui.langTriggerMobile) ui.langTriggerMobile.setAttribute("aria-label", localeUi.aria);
    ui.langCurrentFlag.src = getLocaleFlagUrl(state.locale);
    ui.langCurrentFlag.alt = (localeNames[state.locale] && localeNames[state.locale].native) || state.locale;
    if (ui.langCurrentFlagMobile) {
      ui.langCurrentFlagMobile.src = getLocaleFlagUrl(state.locale);
      ui.langCurrentFlagMobile.alt = (localeNames[state.locale] && localeNames[state.locale].native) || state.locale;
    }

    updateCounts();
    setProgress(false);
    updateFullscreenButton();
    renderLanguageList(ui.langSearch.value, ui.langList);
    if (ui.langListMobile) renderLanguageList(ui.langSearchMobile ? ui.langSearchMobile.value : "", ui.langListMobile);
    syncLangLinks();
    document.documentElement.classList.remove("i18n-pending");
  }

  function setLocale(locale) {
    if (!LANG_SET.has(locale)) return;
    state.locale = locale;
    try {
      localStorage.setItem("rlt-lang", locale);
    } catch (e) {}
    try {
      const url = new URL(window.location.href);
      const currentToolMatch = url.pathname.match(/^\/(?:(ko|en|ja|zh-cn|zh-tw|es|fr|de|pt-br|hi|ar|ru|id|tr|it|vi|th|nl)\/)?(roulette|luckydraw|ladder|coinflip|dice)\/?$/i);
      if (currentToolMatch) {
        const tool = currentToolMatch[2].toLowerCase();
        const nextPath = locale === "ko" ? `/${tool}/` : `/${locale}/${tool}/`;
        window.location.assign(`${nextPath}${url.hash}`);
        return;
      } else {
        if (locale === "ko") url.searchParams.delete("lang");
        else url.searchParams.set("lang", locale);
        window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
      }
    } catch (e) {}
    applyI18n();
    renderNodes();
    renderResultsTable();
  }

  function parseLadderEntries(text, options) {
    const opts = options || {};
    const allowDuplicates = !!opts.allowDuplicates;
    const tokens = String(text || "")
      .split(ui.inputParticipants.dataset.sheet === "1" ? /[\r\n\t]+/g : /[\n\r\t,;|/\\·•ㆍ،，、]+/g)
      .map((v) => v.trim())
      .filter(Boolean);

    if (allowDuplicates) return tokens;

    const seen = new Set();
    const out = [];
    for (const token of tokens) {
      if (!seen.has(token)) {
        seen.add(token);
        out.push(token);
      }
    }
    return out;
  }

  function parseResultEntries(text, options) {
    const opts = options || {};
    const allowDuplicates = !!opts.allowDuplicates;
    const chunks = String(text || "")
      .split(ui.inputResults.dataset.sheet === "1" ? /[\r\n\t]+/g : /[\n\r\t,]+/g)
      .map((v) => v.trim())
      .filter(Boolean);
    const tokens = [];

    // A spreadsheet cell is literal, even if a product name ends in (2).
    if (ui.inputResults.dataset.sheet === "1") return allowDuplicates ? chunks : [...new Set(chunks)];
    for (const chunk of chunks) {
      const pattern = /(.+?)\s*[\(（]\s*(\d+)\s*[\)）]/g;
      let cursor = 0;
      let hasCountPattern = false;
      let match;

      while ((match = pattern.exec(chunk)) !== null) {
        hasCountPattern = true;
        const prefix = chunk.slice(cursor, match.index).trim();
        if (prefix) tokens.push(prefix);

        const label = (match[1] || "").trim();
        const count = Number(match[2]);
        if (label && Number.isFinite(count) && count > 0) {
          for (let i = 0; i < count && tokens.length <= MAX_PARTICIPANTS; i++) tokens.push(label);
        }
        cursor = match.index + match[0].length;
      }

      if (!hasCountPattern) {
        tokens.push(chunk);
        continue;
      }

      const suffix = chunk.slice(cursor).trim();
      if (suffix) tokens.push(suffix);
    }

    if (allowDuplicates) return tokens;
    const seen = new Set();
    const out = [];
    for (const token of tokens) {
      if (!seen.has(token)) {
        seen.add(token);
        out.push(token);
      }
    }
    return out;
  }

  function joinResults(items) {
    return items.join(ui.inputResults.dataset.sheet === "1" ? "\n" : ", ");
  }

  function parsedParticipants() {
    return parseLadderEntries(ui.inputParticipants.value, { allowDuplicates: false });
  }

  function parsedResults() {
    return parseResultEntries(ui.inputResults.value, { allowDuplicates: true });
  }

  function updateCounts() {
    const p = parsedParticipants();
    const r = parsedResults();
    panel?.duplicate(parseLadderEntries(ui.inputParticipants.value, {allowDuplicates: true}).length - p.length);
    ui.countParticipants.textContent = t("countPeople", { n: p.length });
    ui.countResults.textContent = t("countItems", { n: r.length });
    ui.btnAutoFill.hidden = p.length <= r.length || p.length > MAX_PARTICIPANTS;
    ui.btnAutoTrim.hidden = p.length >= r.length || p.length > MAX_PARTICIPANTS;
    if (ui.participantsLimitHint) ui.participantsLimitHint.classList.toggle("hidden", p.length <= MAX_PARTICIPANTS);
    if (state.ladderData && (JSON.stringify(p) !== JSON.stringify(state.participants) ||
        JSON.stringify(r) !== JSON.stringify(state.results))) {
      state.ladderData = null;
      state.participants = [];
      state.results = [];
      state.times = {};
      state.completedRoutes.clear();
      ui.track.hidden = true;
      ui.ladderEmpty.classList.remove("hidden");
      renderResultsTable();
      setProgress(false);
    }
    ui.mismatchAlert.classList.toggle("hidden", !(p.length > 0 && p.length <= MAX_PARTICIPANTS && p.length !== r.length));
  }

  // Keep the last automatic edit in memory only. Restoring a revealed ladder
  // must reuse its paths and timestamps, never shuffle the prizes again.
  const undoEdit=document.createElement('button');
  undoEdit.type='button';undoEdit.id='lp-undo-edit';
  undoEdit.textContent=fields.undo;
  let priorEdit=null, lastSnapshot=null;
  for(const field of [ui.inputParticipants,ui.inputResults]){
    field.addEventListener('keydown',e=>{
      if(priorEdit?.field!==field||!priorEdit.paste||e.isComposing||e.repeat||e.defaultPrevented||e.altKey||e.shiftKey)return;
      if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();undoEdit.click()}
    });
  }
  function forgetEdit(){
    priorEdit=null;
    undoEdit.removeAttribute('aria-keyshortcuts');
    undoEdit.remove();
  }
  function rememberEdit(field,snapshot=ladderSnapshot(),paste=false){
    priorEdit={field,snapshot,paste};
    if(paste)undoEdit.setAttribute('aria-keyshortcuts','Control+Z Meta+Z');
    else undoEdit.removeAttribute('aria-keyshortcuts');
    field.after(undoEdit);
  }
  undoEdit.onclick=()=>{
    if(!priorEdit||state.playing||state.queue.length)return;
    const {field,snapshot}=priorEdit;
    forgetEdit();
    snapshot.speed=ui.sliderSpeed.value;
    snapshot.complexity=ui.sliderComplexity.value;
    for(const input of [ui.inputParticipants,ui.inputResults]){
      delete input.dataset.sheet;
      delete input.dataset.example;
    }
    state.remainder='';
    restoreState(snapshot);
    updateCounts();
    setProgress(false);
    saveState();
    field.focus();
  };

  function autoFillResults() {
    const p = parsedParticipants();
    const r = parsedResults();
    if (p.length <= r.length) return;
    if (p.length > MAX_PARTICIPANTS) return;
    rememberEdit(ui.inputResults);
    const out = buildBalancedResults(r, p.length);
    state.remainder = "";
    delete ui.inputResults.dataset.example;
    ui.inputResults.value = joinResults(out);
    updateCounts();
    saveState();
  }

  function autoTrimResults() {
    const p = parsedParticipants();
    const r = parsedResults();
    if (!p.length || r.length <= p.length) return;
    rememberEdit(ui.inputResults);
    delete ui.inputResults.dataset.example;
    ui.inputResults.value = joinResults(r.slice(0, p.length));
    updateCounts();
    saveState();
  }

  function clearParticipants() {
    if(!ui.inputParticipants.value)return;
    rememberEdit(ui.inputParticipants);
    delete ui.inputParticipants.dataset.example;
    delete ui.inputParticipants.dataset.sheet;
    ui.inputParticipants.value = "";
    updateCounts();
    saveState();
  }

  function clearResults() {
    if(!ui.inputResults.value)return;
    rememberEdit(ui.inputResults);
    state.remainder = "";
    delete ui.inputResults.dataset.example;
    delete ui.inputResults.dataset.sheet;
    ui.inputResults.value = "";
    updateCounts();
    saveState();
  }

  function mayReplace() {
    return !state.playing && !state.queue.length &&
      (!state.completedRoutes.size || window.confirm(fields.restart));
  }

  function applyPlan(model) {
    if (!mayReplace()) return false;
    state.remainder = model.remainder;
    window.RPickPaste.replace(ui.inputResults, model.names);
    buildLadder();
    return true;
  }

  function loadPreset(type) {
    const n = parsedParticipants().length;
    if (!Plan.eligible(n)) {
      updateCounts();
      ui.inputParticipants.focus();
      window.alert(fields.bound);
      return;
    }
    applyPlan({names: Plan.preset(type,n,fields), remainder: type === "seat" ? fields.out : ""});
  }

  function showExample() {
    const localizedResults = {
      ko: "A팀(3), B팀(3)",
      en: "Team A(3), Team B(3)",
      ja: "Aチーム(3), Bチーム(3)",
      "zh-cn": "A队(3), B队(3)",
      "zh-tw": "A隊(3), B隊(3)",
      es: "Equipo A(3), Equipo B(3)",
      fr: "Équipe A(3), Équipe B(3)",
      de: "Team A(3), Team B(3)",
      "pt-br": "Time A(3), Time B(3)",
      hi: "टीम A(3), टीम B(3)",
      ar: "فريق A(3), فريق B(3)",
      ru: "Команда A(3), Команда B(3)",
      id: "Tim A(3), Tim B(3)",
      tr: "Takım A(3), Takım B(3)",
      it: "Squadra A(3), Squadra B(3)",
      vi: "Đội A(3), Đội B(3)",
      th: "ทีม A(3), ทีม B(3)",
      nl: "Team A(3), Team B(3)"
    };

    let sample;
    const mobile = window.matchMedia && window.matchMedia("(max-width: 1023px)").matches;
    if (state.locale === "ja") {
      sample = {
        participants: mobile ? ["太郎", "花子", "健太", "美咲", "翔太", "葵"] : ["太郎", "花子", "健太", "美咲", "翔太", "葵", "大輝", "結衣"],
        results: localizedResults.ja
      };
    } else if (state.locale === "ko") {
      sample = {
        participants: mobile ? ["민수", "서연", "지후", "하린", "도윤", "지우"] : ["민수", "서연", "지후", "하린", "도윤", "지우", "예준", "소윤"],
        results: localizedResults.ko
      };
    } else {
      sample = {
        participants: mobile ? ["Alex", "Emma", "Liam", "Mia", "Noah", "Ava"] : ["Alex", "Emma", "Liam", "Mia", "Noah", "Ava", "Ethan", "Zoe"],
        results: localizedResults[state.locale] || localizedResults.en
      };
    }

    ui.inputParticipants.value = sample.participants.slice(0, 6).join(mobile ? ", " : "\n");
    ui.inputResults.value = sample.results;
    ui.inputParticipants.dataset.example = ui.inputResults.dataset.example = "1";
    buildLadder();
  }

  function getX(col, n) {
    const gap = VIEW_W / n;
    return gap * col + gap / 2;
  }

  function getY(row, maxRows) {
    return (row / maxRows) * VIEW_H;
  }

  function drawBase() {
    if (!state.ladderData) return;
    const { n, rows, rungs } = state.ladderData;
    ui.svg.setAttribute("viewBox", `0 0 ${VIEW_W} ${VIEW_H}`);
    ui.gBg.innerHTML = "";
    ui.gRungs.innerHTML = "";
    ui.gActive.innerHTML = "";

    for (let i = 0; i < n; i++) {
      const x = getX(i, n);
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", x);
      line.setAttribute("y1", 0);
      line.setAttribute("x2", x);
      line.setAttribute("y2", VIEW_H);
      line.setAttribute("stroke", "#cbd5e1");
      line.setAttribute("stroke-width", "4");
      line.setAttribute("vector-effect", "non-scaling-stroke");
      ui.gBg.appendChild(line);
    }

    rungs.forEach((r) => {
      const y = getY(r.row, rows);
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", getX(r.col, n));
      line.setAttribute("y1", y);
      line.setAttribute("x2", getX(r.col + 1, n));
      line.setAttribute("y2", y);
      line.setAttribute("stroke", "#cbd5e1");
      line.setAttribute("stroke-width", "4");
      line.setAttribute("vector-effect", "non-scaling-stroke");
      ui.gRungs.appendChild(line);
    });
  }

  function buildPathD(route) {
    const { n, rows } = state.ladderData;
    return route.pathNodes
      .map((pt, i) => `${i ? "L" : "M"} ${getX(pt.col, n)} ${getY(pt.row, rows)}`)
      .join(" ");
  }

  function paintCompletedPathsDim() {
    ui.gActive.querySelectorAll("path").forEach((p) => {
      p.style.opacity = "0.2";
      p.setAttribute("stroke", "#94a3b8");
      p.setAttribute("stroke-width", "3");
    });
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return `rgba(15,23,42,${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function normalizeLabel(text) {
    return String(text || "").trim().toLowerCase();
  }

  function getSemanticColorByLabel(label) {
    const key = normalizeLabel(label);
    const liveSet = new Set([normalizeLabel(fields.live), "생존", "o", "live", "survive", "pass", "win", "당첨"]);
    const dieSet = new Set([normalizeLabel(fields.out), "사망", "x", "die", "eliminate", "fail", "lose", "탈락"]);
    if (liveSet.has(key)) return "#0f766e";
    if (dieSet.has(key)) return "#be123c";
    return null;
  }

  function getLabelColor(label, fallbackIndex) {
    const semantic = getSemanticColorByLabel(label);
    if (semantic) return semantic;

    const normalized = normalizeLabel(label);
    const counts = new Map();
    for (const value of state.results) {
      const k = normalizeLabel(value);
      counts.set(k, (counts.get(k) || 0) + 1);
    }

    // Keep existing route colors when all labels are unique.
    if ((counts.get(normalized) || 0) <= 1) return PATH_COLORS[fallbackIndex % PATH_COLORS.length];

    const repeatedLabels = Array.from(counts.entries())
      .filter(([, count]) => count > 1)
      .map(([k]) => k)
      .sort();

    const palette = ["#5146ed", "#bd4345", "#087462", "#955900", "#8144bd", "#0369a1"];
    const idx = Math.max(0, repeatedLabels.indexOf(normalized));
    return palette[idx % palette.length];
  }

  // This read-only diagram never advances or replays a live draw.
  function inspectPath(index){
    if(state.playing||state.queue.length||!state.ladderData||!state.completedRoutes.has(index))return;
    const ids=[...state.completedRoutes].sort((a,b)=>a-b);
    const dlg=document.getElementById('lp-trace'),svg=dlg.querySelector('svg');
    const prev=document.getElementById('lp-prev'),next=document.getElementById('lp-next');
    const person=document.getElementById('lp-person'),prize=document.getElementById('lp-prize');
    const time=document.getElementById('lp-time');
    const element=(tag,attrs)=>{
      const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
      svg.append(node);return node;
    };
    let current=ids.indexOf(index);
    function show(offset){
      current=(current+offset+ids.length)%ids.length;
      const start=ids[current],route=state.ladderData.routes[start],end=route.end,n=state.ladderData.n;
      const label=state.results[end];
      const color=getLabelColor(label,start);
      person.textContent='#'+(start+1).toLocaleString(state.locale)+' · '+state.participants[start];
      prize.textContent='#'+(end+1).toLocaleString(state.locale)+' · '+label;
      time.textContent=state.times[start]||'';
      svg.replaceChildren();
      for(const group of [ui.gBg,ui.gRungs]){
        for(const line of group.children){
          const clone=line.cloneNode(false);
          clone.setAttribute('stroke-width',n>25?'1':'1.5');
          svg.append(clone);
        }
      }
      element('path',{d:buildPathD(route),fill:'none',stroke:color,'stroke-width':n>25?3:4,
        'vector-effect':'non-scaling-stroke','stroke-linecap':'round','stroke-linejoin':'round'});
      for(const [x,y] of [[getX(start,n),0],[getX(end,n),VIEW_H]]){
        element('circle',{cx:x,cy:y,r:13,fill:color,stroke:'#fff','stroke-width':3});
      }
      dlg.scrollTop=0;
    }
    prev.hidden=next.hidden=ids.length<2;
    prev.onclick=()=>show(-1);next.onclick=()=>show(1);
    dlg.onkeydown=e=>{
      if(ids.length<2||e.ctrlKey||e.altKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();show((e.key==='ArrowRight')!==(state.locale==='ar')?1:-1);
    };
    dlg.onclose=()=>{
      if(dlg.open)return;
      person.textContent=prize.textContent=time.textContent='';
      svg.replaceChildren();prev.onclick=next.onclick=dlg.onkeydown=null;
    };
    show(0);dlg.showModal();
  }
  function labelOutcome(node, index, end) {
    const outcome = state.participants[index] + " · " + state.results[end];
    node.title = outcome+' · '+fields.trace;
    node.setAttribute("aria-label",node.title);
    node.setAttribute('aria-haspopup','dialog');
  }

  function applyMatchColor(startIndex, endIndex, color) {
    const topNode = ui.nodesTop.children[startIndex];
    if (topNode) {
      labelOutcome(topNode, startIndex, endIndex);
      topNode.style.borderColor = color;
      topNode.style.backgroundColor = hexToRgba(color, 0.12);
      topNode.style.color = color;
    }

    const resultNode = document.getElementById(`result-node-${endIndex}`);
    if (resultNode) {
      resultNode.style.borderColor = color;
      resultNode.style.backgroundColor = hexToRgba(color, 0.12);
      resultNode.style.color = color;
      resultNode.classList.add("highlight");
      setTimeout(() => resultNode.classList.remove("highlight"), 700);
    }

    const cell = document.getElementById(`table-result-${startIndex}`);
    const row = document.getElementById(`table-row-${startIndex}`);
    if (cell) {
      cell.style.color = color;
      cell.classList.remove("text-slate-400");
      cell.classList.add("font-bold");
    }
    if (row) {
      labelOutcome(row,startIndex,endIndex);
      row.setAttribute('role','button');row.tabIndex=0;
      row.onclick=()=>inspectPath(startIndex);
      row.onkeydown=e=>{
        if(e.key!=='Enter'&&e.key!==' ')return;
        e.preventDefault();if(!e.repeat)inspectPath(startIndex);
      };
      row.style.borderColor = hexToRgba(color, 0.35);
      row.style.backgroundColor = hexToRgba(color, 0.08);
    }
  }

  function renderNodes() {
    ui.nodesTop.innerHTML = "";
    ui.nodesBottom.innerHTML = "";
    if (!state.ladderData) return;

    ui.track.hidden = false;
    ui.track.style.setProperty("--columns", state.ladderData.n);
    // Keep common name endings and team letters readable on narrow displays.
    const words = [...state.participants, ...state.results];
    const measure = document.createElement("canvas").getContext("2d");
    measure.font = '650 14px "Pretendard Variable", system-ui, sans-serif';
    const width = Math.ceil(Math.max(...words.map(word => measure.measureText(word).width)));
    ui.track.style.setProperty("--label-width", Math.min(132, width) + "px");
    ui.track.parentNode.scrollLeft = 0;
    const fontClass = state.ladderData.n > 12 ? "text-[10px]" : "text-[11px]";

    state.participants.forEach((name, i) => {
      const btn = document.createElement("button");
      btn.className = `ladder-node w-12 h-8 ${fontClass} font-medium rounded border border-slate-200 bg-white text-slate-700 shadow-sm truncate px-1 flex-shrink-0`;
      btn.textContent = name;
      btn.title = name;
      btn.dir = "auto";
      btn.addEventListener("click", () => state.completedRoutes.has(i)?inspectPath(i):playRoute(i));
      ui.nodesTop.appendChild(btn);
    });

    state.results.forEach((label, i) => {
      const item = document.createElement("div");
      item.className = `result-node w-12 h-8 ${fontClass} font-medium rounded border border-slate-200 bg-white text-slate-700 shadow-sm truncate px-1 flex items-center justify-center flex-shrink-0`;
      item.id = `result-node-${i}`;
      item.textContent = label;
      item.title = label;
      item.dir = "auto";
      const color = getLabelColor(label, i);
      item.style.background = hexToRgba(color, 0.1);
      item.style.color = color;
      ui.nodesBottom.appendChild(item);
    });

    state.completedRoutes.forEach((idx) => {
      const node = ui.nodesTop.children[idx];
      if (node) {
        node.classList.add("done");
        labelOutcome(node, idx, state.ladderData.routes[idx].end);
      }
    });
  }

  function renderResultsTable() {
    if (!state.participants.length || !state.ladderData) {
      ui.resultsList.innerHTML = `<div class="col-span-full h-20 flex items-center justify-center text-slate-400"><p class="text-xs">${t("noResults")}</p></div>`;
      return;
    }

    ui.resultsList.innerHTML = "";
    state.participants.forEach((name, i) => {
      const row = document.createElement("div");
      row.className = "p-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors";
      row.id = `table-row-${i}`;
      const entry = document.createElement("p");
      const result = document.createElement("p");
      entry.textContent = name;
      result.id = "table-result-" + i;
      result.textContent = "?";
      row.append(entry, result);
      ui.resultsList.appendChild(row);
    });
  }

  function drawCompletedStaticPaths() {
    if (!state.ladderData || !state.completedRoutes.size) return;
    state.completedRoutes.forEach((idx) => {
      const route = state.ladderData.routes[idx];
      if (!route) return;
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", buildPathD(route));
      p.setAttribute("stroke", "#94a3b8");
      p.setAttribute("stroke-width", "3");
      p.setAttribute("fill", "none");
      p.setAttribute("stroke-linecap", "round");
      p.setAttribute("stroke-linejoin", "round");
      p.setAttribute("vector-effect", "non-scaling-stroke");
      p.style.opacity = "0.2";
      ui.gActive.appendChild(p);
    });
  }

  async function playRoute(index) {
    if (!state.ladderData || state.playing || state.completedRoutes.has(index)) return;
    document.dispatchEvent(new Event('rp:tool-start'));
    state.playing = true;
    setProgress(true);

    paintCompletedPathsDim();

    const route = state.ladderData.routes[index];
    const color = getLabelColor(state.results[route.end], index);
    const d = buildPathD(route);

    Array.from(ui.nodesTop.children).forEach((node) => node.classList.remove("active"));
    ui.nodesTop.children[index].classList.add("active");
    const shell = ui.track.parentNode;
    if (shell.scrollWidth > shell.clientWidth) {
      const x = ui.nodesTop.children[index].offsetLeft + ui.nodesTop.children[index].offsetWidth / 2;
      shell.scrollTo({left: x - shell.clientWidth / 2, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
    }

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("stroke", "#5146ed");
    path.setAttribute("stroke-width", "4");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("vector-effect", "non-scaling-stroke");
    ui.gActive.appendChild(path);

    // Non-scaling SVG strokes use screen pixels. Account for the responsive aspect ratio.
    const rect = ui.svg.getBoundingClientRect();
    const len = route.pathNodes.slice(1).reduce((total, point, i) => {
      const from = route.pathNodes[i];
      return total + Math.abs(point.col - from.col) * rect.width / state.ladderData.n
        + Math.abs(point.row - from.row) * rect.height / state.ladderData.rows;
    }, 0);
    path.style.strokeDasharray = String(len);
    path.style.strokeDashoffset = String(len);
    path.getBoundingClientRect();

    const speed = Math.max(1, Math.min(5, Number(ui.sliderSpeed.value) || Number(SPEED_DEFAULT)));
    const speedRatio = (speed - 1) / 4;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2200 - 1600 * speedRatio;
    path.style.transition = `stroke-dashoffset ${duration}ms linear`;
    path.style.strokeDashoffset = "0";

    if (duration) await new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        path.removeEventListener("transitionend", onEnd);
        clearTimeout(hardFallbackTimer);
        resolve();
      };
      const onEnd = (event) => {
        finish();
      };
      path.addEventListener("transitionend", onEnd, { once: true });
      // Hard fallback in case browser throttles animation frames heavily.
      const hardFallbackTimer = setTimeout(finish, duration + 120);
    });

    path.style.strokeDasharray = "none";
    ui.nodesTop.children[index].classList.remove("active");
    ui.nodesTop.children[index].classList.add("done");

    const cell = document.getElementById(`table-result-${index}`);
    const row = document.getElementById(`table-row-${index}`);
    if (cell) {
      cell.textContent = state.results[route.end];
      cell.classList.remove("text-slate-400");
      cell.classList.add("text-slate-900");
    }
    if (row) row.classList.add("bg-slate-50", "border-slate-200");
    applyMatchColor(index, route.end, color);

    state.completedRoutes.add(index);
    document.dispatchEvent(new Event('rp:tool-result'));
    state.times[index] = new Date().toLocaleString(state.locale);

    state.playing = false;
    setProgress(false);
    saveState();
  }

  async function togglePlayAll() {
    if (!state.ladderData) return;
    if (state.queue.length > 0) {
      state.queue = [];
      setPlayAllUi(false);
      return;
    }
    if (state.playing) return;
    if (window.innerWidth < 1024) ui.track.parentNode.scrollIntoView({block: "nearest"});

    const remaining = [];
    for (let i = 0; i < state.participants.length; i++) {
      if (!state.completedRoutes.has(i)) remaining.push(i);
    }
    if (!remaining.length) return;

    state.queue = remaining;
    setPlayAllUi(true);

    while (state.queue.length > 0) {
      const next = state.queue.shift();
      await playRoute(next);
      await new Promise((r) => setTimeout(r, 0));
    }

    state.queue = [];
    setPlayAllUi(false);
    if (window.innerWidth < 1024 && state.completedRoutes.size === state.ladderData?.n) {
      ui.resultsCard.scrollIntoView({block: "nearest"});
    }
  }

  function buildLadder() {
    if (state.playing) return;
    const participants = parsedParticipants();
    let results = parsedResults();

    if (participants.length < 2) {
      alert(t("minTwo"));
      return;
    }

    if (participants.length > MAX_PARTICIPANTS) {
      alert(t("maxEntries", { n: MAX_PARTICIPANTS }));
      return;
    }

    if (participants.length !== results.length) {
      updateCounts();
      ui.inputResults.focus();
      return;
    }
    forgetEdit();
    results = interleaveResults(results);
    results = Random.shuffle(results);
    ui.inputResults.value = joinResults(results);
    state.participants = participants;
    state.results = results;
    state.completedRoutes.clear();
    state.queue = [];
    state.playing = false;

    state.times = {};
    state.ladderData = Plan.make(participants.length, ui.sliderComplexity.value, Random);
    updateCounts();

    ui.ladderEmpty.classList.add("hidden");
    drawBase();
    renderNodes();
    renderResultsTable();
    setProgress(false);

    saveState();
  }

  function buildBalancedResults(results, targetLength) {
    const out = Array.isArray(results) ? results.slice() : [];
    if (targetLength <= out.length) return out.slice(0, targetLength);

    if (!out.length) {
      for (let i = 0; i < targetLength; i++) out.push(`${t("fillLabel")} ${i + 1}`);
      return out;
    }

    const order = [];
    const counts = new Map();
    for (const value of out) {
      if (!counts.has(value)) {
        counts.set(value, 0);
        order.push(value);
      }
      counts.set(value, counts.get(value) + 1);
    }

    while (out.length < targetLength) {
      let pick = order[0];
      let minCount = counts.get(pick);
      for (let i = 1; i < order.length; i++) {
        const label = order[i];
        const c = counts.get(label);
        if (c < minCount) {
          pick = label;
          minCount = c;
        }
      }
      out.push(pick);
      counts.set(pick, counts.get(pick) + 1);
    }
    return out;
  }

  function interleaveResults(results) {
    const list = Array.isArray(results) ? results.filter((x) => String(x || "").trim()) : [];
    if (list.length <= 2) return list;

    const order = [];
    const buckets = new Map();
    for (const value of list) {
      if (!buckets.has(value)) {
        buckets.set(value, []);
        order.push(value);
      }
      buckets.get(value).push(value);
    }
    if (order.length <= 1) return list;

    const out = [];
    let added;
    do {
      added = false;
      for (const label of order) {
        const bucket = buckets.get(label);
        if (!bucket || !bucket.length) continue;
        out.push(bucket.shift());
        added = true;
      }
    } while (added);
    return out;
  }

  function showMatches() {
    ui.gActive.replaceChildren();
    drawCompletedStaticPaths();
    for (const idx of state.completedRoutes) {
      const route = state.ladderData.routes[idx];
      const cell = document.getElementById("table-result-" + idx);
      cell.textContent = state.results[route.end];
      ui.nodesTop.children[idx].classList.add("done");
      applyMatchColor(idx,route.end,getLabelColor(state.results[route.end],idx));
    }
    setProgress(false);
  }

  function revealRemaining() {
    if (state.playing || state.queue.length || !state.ladderData) return;
    document.dispatchEvent(new Event('rp:tool-start'));
    const now = new Date().toLocaleString(state.locale);
    for (let idx = 0; idx < state.ladderData.n; idx++) {
      if (state.completedRoutes.has(idx)) continue;
      state.completedRoutes.add(idx);
      state.times[idx] = now;
    }
    showMatches();
    saveState();
    if (state.completedRoutes.size) document.dispatchEvent(new Event('rp:tool-result'));
    if (window.innerWidth < 1024) ui.resultsCard.scrollIntoView({block: "nearest"});
  }

  function ladderSnapshot() {
    return {
      locale: state.locale,
      exampleParticipants: ui.inputParticipants.dataset.example === "1",
      exampleResults: ui.inputResults.dataset.example === "1",
      participantCells: ui.inputParticipants.dataset.sheet === "1",
      resultCells: ui.inputResults.dataset.sheet === "1",
      remainder: state.remainder,
      times: state.times,
      participantsText: ui.inputParticipants.value,
      resultsText: ui.inputResults.value,
      speed: ui.sliderSpeed.value,
      complexity: ui.sliderComplexity.value,
      completedRoutes: Array.from(state.completedRoutes),
      ladderData: state.ladderData
    };
  }

  const draft = window.RosterDraft?.connect(STORAGE_KEY, ladderSnapshot);

  function saveState() {
    lastSnapshot=ladderSnapshot();
    draft?.save();
  }

  function restoreState(saved=draft?.initial) {
    ui.sliderComplexity.value = COMPLEXITY_DEFAULT;
    ui.sliderSpeed.value = SPEED_DEFAULT;
    try {
      if (!saved) {
        showExample();
        return;
      }

      if (saved.exampleParticipants) ui.inputParticipants.dataset.example = "1";
      if (saved.exampleResults) ui.inputResults.dataset.example = "1";
      if (saved.participantCells) ui.inputParticipants.dataset.sheet = "1";
      if (saved.resultCells) ui.inputResults.dataset.sheet = "1";
      ui.inputParticipants.value = saved.participantsText || "";
      ui.inputResults.value = saved.resultsText || "";
      ui.sliderComplexity.value = saved.complexity ?? COMPLEXITY_DEFAULT;
      ui.sliderSpeed.value = saved.speed ?? SPEED_DEFAULT;

      const participants = parsedParticipants();
      const results = parsedResults();

      const n = participants.length;
      const verified = Plan.restore(saved.ladderData,n);
      if (typeof saved.remainder === "string" && results.includes(saved.remainder)) state.remainder = saved.remainder;
      if (n === results.length && verified) {
        state.participants = participants;
        state.results = results.slice(0, participants.length);
        ui.inputResults.value = joinResults(state.results);
        state.ladderData = verified;
        state.completedRoutes = new Set(Array.isArray(saved.completedRoutes) ? saved.completedRoutes.filter(i => Number.isInteger(i) && i >= 0 && i < n) : []);

        ui.ladderEmpty.classList.add("hidden");
        drawBase();
        renderNodes();
        renderResultsTable();
        for (const idx of state.completedRoutes) {
          const time = saved.times?.[idx];
          if (typeof time === "string" && time.length <= 120) state.times[idx] = time;
        }
        showMatches();
      }
    } catch (e) {
      if (!ui.inputParticipants.value && !ui.inputResults.value) showExample();
    }
  }

  function toggleFullscreen() {
    if (ui.fullscreenHint) ui.fullscreenHint.classList.add("hidden");
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      return;
    }
    document.exitFullscreen().catch(() => {});
  }

  function showFullscreenHint() {
    if (!ui.fullscreenHint) return;
    ui.fullscreenHint.classList.remove("hidden");
    window.clearTimeout(state.fullscreenHintTimer);
    state.fullscreenHintTimer = window.setTimeout(() => {
      ui.fullscreenHint.classList.add("hidden");
    }, 4200);
  }

  function bindEvents() {
    ui.nodesTop.addEventListener("keydown", event => {
      if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const nodes = ui.nodesTop.children;
      const current = Array.prototype.indexOf.call(nodes, event.target);
      if (current < 0) return;
      const step = getComputedStyle(ui.nodesTop).direction === "rtl" ? -1 : 1;
      let next;
      switch (event.key) {
        case "ArrowRight": next = current + step; break;
        case "ArrowLeft": next = current - step; break;
        case "Home": next = 0; break;
        case "End": next = nodes.length - 1; break;
        default: return;
      }
      event.preventDefault();
      nodes[next]?.focus();
    });
    if (ui.langTrigger) {
      ui.langTrigger.addEventListener("click", (event) => {
        event.stopPropagation();
        if (ui.langMenu && ui.langMenu.classList.contains("hidden")) openLangMenu();
        else closeAllLangMenus();
      });
    }
    if (ui.langSearch) ui.langSearch.addEventListener("input", () => renderLanguageList(ui.langSearch.value, ui.langList));
    if (ui.langList) {
      ui.langList.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-lang]");
        if (!btn) return;
        setLocale(btn.getAttribute("data-lang"));
        closeAllLangMenus();
      });
    }
    if (ui.langTriggerMobile) {
      ui.langTriggerMobile.addEventListener("click", (event) => {
        event.stopPropagation();
        if (ui.langMenuMobile && ui.langMenuMobile.classList.contains("hidden")) openLangMenuMobile();
        else closeAllLangMenus();
      });
    }
    if (ui.langSearchMobile) ui.langSearchMobile.addEventListener("input", () => renderLanguageList(ui.langSearchMobile.value, ui.langListMobile));
    if (ui.langListMobile) {
      ui.langListMobile.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-lang]");
        if (!btn) return;
        setLocale(btn.getAttribute("data-lang"));
        closeAllLangMenus();
      });
    }
    document.addEventListener("click", (event) => {
      const inDesktop = ui.langMenu && (ui.langMenu.contains(event.target) || (ui.langTrigger && ui.langTrigger.contains(event.target)));
      const inMobile = ui.langMenuMobile && (ui.langMenuMobile.contains(event.target) || (ui.langTriggerMobile && ui.langTriggerMobile.contains(event.target)));
      if (inDesktop || inMobile) return;
      closeAllLangMenus();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeAllLangMenus();
    });

    for(const field of [ui.inputParticipants,ui.inputResults]){
      field.addEventListener('input',event=>{
        forgetEdit();
        const old=lastSnapshot;
        if(field===ui.inputResults)state.remainder='';
        updateCounts();
        if(event.inputType==='insertFromPaste'&&old&&!state.ladderData){
          const hasContent=field===ui.inputParticipants
            ?old.participantsText&&!old.exampleParticipants
            :old.resultsText&&!old.exampleResults;
          if(hasContent||old.ladderData)rememberEdit(field,old,true);
        }
        saveState();
      });
    }

    ui.btnAutoFill.addEventListener("click", autoFillResults);
    ui.btnAutoTrim.addEventListener("click", autoTrimResults);
    if (ui.btnClearParticipants) ui.btnClearParticipants.addEventListener("click", clearParticipants);
    if (ui.btnClearResults) ui.btnClearResults.addEventListener("click", clearResults);
    ui.btnGenerate.addEventListener("click", () => {
      if (mayReplace()) {
        document.dispatchEvent(new Event('rp:tool-start'));
        buildLadder();
      }
    });
    ui.btnPlayAll.addEventListener("click", togglePlayAll);
    if (ui.btnPlayAllFooter) ui.btnPlayAllFooter.addEventListener("click", togglePlayAll);

    ui.sliderComplexity.addEventListener("input", () => {
      if (state.completedRoutes.size) return;
      if (ui.sliderComplexity.value === "") ui.sliderComplexity.value = COMPLEXITY_DEFAULT;
      saveState();
      if (state.playing) return;
      if (!state.ladderData) return;
      if (parsedParticipants().length < 2) return;
      state.queue = [];
      setPlayAllUi(false);
      buildLadder();
    });
    ui.sliderSpeed.addEventListener("input", () => {
      if (ui.sliderSpeed.value === "") ui.sliderSpeed.value = SPEED_DEFAULT;
      saveState();
    });

    ui.fullscreenBtn.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", updateFullscreenButton);

    ui.presetClass.addEventListener("click", () => loadPreset("class"));
    ui.presetTeam.addEventListener("click", () => loadPreset("team"));
    ui.presetSeat.addEventListener("click", () => loadPreset("seat"));

    // Prevent persistent focus flash on button click.
    document.addEventListener("pointerup", (event) => {
      const btn = event.target && event.target.closest ? event.target.closest("button") : null;
      if (btn && typeof btn.blur === "function") btn.blur();
    });
  }

  // Preserve repeated rows here. Duplicates are counted by updateCounts().
  window.RPickPaste?.setManualParser?.(ui.inputParticipants, text =>
    parseLadderEntries(text, {allowDuplicates: true}));
  window.RPickPaste?.setManualParser?.(ui.inputResults, text =>
    parseResultEntries(text, {allowDuplicates: true}));
  setupBoard();
  panel = window.LadderPanel.mount({
    state, participants: parsedParticipants, results: parsedResults,
    labels: () => [t("labelParticipants"),t("labelResults")],
    apply: applyPlan, instant: revealRemaining
  });
  restoreState();
  lastSnapshot=ladderSnapshot();
  bindEvents();
  applyI18n();
  updateCounts();
  setProgress(false);
  showFullscreenHint();
})();
