(function () {
  const utils = window.RLTUtils || {};
  const config = window.__TEAM_GENERATOR_CONFIG__ || {};
  const Random = window.RLTRandom || {
    float: () => Math.random(),
    shuffle: (list) => {
      const out = Array.isArray(list) ? list.slice() : [];
      for (let i = out.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
      }
      return out;
    }
  };

  const STORAGE_KEY = "rlt-team-generator-state-v1";
  const MAX_TEAM_COUNT = 12;
  const Plan = window.TeamPlan, editorText = window.TeamEditor.t;
  let editor;
  const DEFAULT_SAMPLE_RANDOM = [
    "김민수",
    "박지수",
    "이서연",
    "최도윤",
    "정하린",
    "윤시우",
    "한지호",
    "서가은"
  ];
  const DEFAULT_SAMPLE_BALANCED = [
    "김민수\t98",
    "박지수\t94",
    "이서연\t91",
    "최도윤\t89",
    "정하린\t84",
    "윤시우\t82",
    "한지호\t79",
    "서가은\t76",
    "임주원\t73",
    "오나현\t70",
    "강도현\t66",
    "신아린\t63"
  ];
  const messages = Object.assign({
    memberCount: "{count}명",
    teamCountText: "{count}팀",
    scoreText: "{value}점",
    scoreMissing: "평균 {score}",
    modeBeforeGenerate: "생성 전",
    modeRandom: "완전 랜덤",
    modeBalanced: "점수 밸런스",
    summaryNoScore: "점수 미사용",
    summaryParticipants: "참가자 {count}명",
    resultMetaDefault: "이름만 붙여넣으면 랜덤 팀이 생성되고, 점수를 함께 넣으면 더 균형 있게 나뉩니다. 대결 후 각자 점수를 입력하면 승리 팀도 바로 확인할 수 있습니다.",
    resultMetaBalanced: "입력된 점수 분포를 기준으로 여러 번 시뮬레이션 후 가장 안정적인 배치를 선택했습니다. 완벽한 동일 점수는 보장하지 않지만, 실제 점수 편차를 줄이도록 조정합니다.",
    resultMetaRandom: "참가자 명단을 무작위로 섞어 순수 랜덤 팀을 생성했습니다.",
    warningHeaderSkipped: "첫 줄 헤더는 자동으로 제외했습니다.",
    warningMaxTeamCount: "팀 수는 최대 {max}팀까지 지원합니다.",
    warningTeamCountAdjusted: "참가자 수보다 팀 수가 많아서 {count}팀으로 자동 조정했습니다.",
    warningBalancedFallback: "점수 정보가 없어서 이번 배정은 완전 랜덤으로 처리했습니다.",
    warningMissingScores: "숫자 점수가 없는 {count}명은 팀을 나눌 때만 평균 {score}으로 계산했습니다.",
    teamCountHintDefault: "명단을 붙여넣으면 예상 팀 크기가 바로 계산됩니다.",
    teamCountHintSingle: "참가자가 1명이면 팀 생성이 불가능합니다.",
    teamCountHintSized: "{teamCount}팀 기준 예상 인원수: {sizes}",
    validationMinPlayers: "최소 2명 이상의 명단이 필요합니다.",
    toastNeedPlayers: "참가자 2명 이상이 필요합니다.",
    cardEyebrow: "Team {index}",
    cardTitle: "{index}팀",
    cardAssigned: "{count}명 배정",
    cardBadgeAverage: "Average",
    cardBadgeMembers: "Members",
    cardTotalLabel: "총점 {value}",
    plainMode: "모드",
    plainTeamCount: "팀 수",
    plainParticipantCount: "참가자 수",
    plainTeamLayout: "팀 구성",
    plainGeneratedAt: "생성 시각",
    plainTeamHeader: "{index}팀 ({members}{scorePart})",
    plainScorePart: " / 총점 {total}",
    plainMemberScore: " - {score}",
    plainMemberMissing: " - 평균 반영 {score}",
    toastCsvSaved: "CSV 파일을 저장했습니다.",
    toastCopied: "팀 결과를 복사했습니다.",
    scoreToggleBtn: "점수입력",
    scorePanelTitle: "팀원 점수 입력",
    scoreSummaryPending: "팀을 나눈 뒤 팀원 점수를 개별 입력하면 팀 평균과 총점을 계산합니다.",
    scoreSummaryPartial: "{entered}/{count}명 입력됨. 모든 팀원 점수를 입력하면 승리 팀을 계산합니다.",
    scoreSummaryWinner: "승리 팀: {team} (평균 {average} / 총점 {total})",
    scoreSummaryTie: "공동 1위: {teams} (평균 {average})",
    scoreStatusPending: "대기",
    scoreStatusPartial: "입력중",
    scoreStatusWinner: "승리",
    scoreStatusTie: "동점",
    scoreInputLabel: "{member} 점수",
    scoreInputPlaceholder: "점수",
    scoreEntryProgress: "{entered}/{count}명 입력",
    cardMatchAverageLabel: "팀 평균",
    cardMatchTotalLabel: "총점 {value}",
    plainWinnerLabel: "승팀",
    plainTieLabel: "공동 1위",
    plainScoreProgressLabel: "점수 입력",
    plainTeamAverageLabel: "팀 평균",
    plainTeamTotalLabel: "팀 총점",
    plainMemberMatchScore: " / 개인 점수 {score}"
  }, config.messages || {});
  const localeTag = config.localeTag || document.documentElement.lang || "ko-KR";
  const SAMPLE_RANDOM = Array.isArray(config.sampleRandom) && config.sampleRandom.length
    ? config.sampleRandom
    : DEFAULT_SAMPLE_RANDOM;
  const SAMPLE_BALANCED = Array.isArray(config.sampleBalanced) && config.sampleBalanced.length
    ? config.sampleBalanced
    : DEFAULT_SAMPLE_BALANCED;
  const runtimeParams = new URLSearchParams(window.location.search);
  const isLocalQaMode = window.__TEAM_GENERATOR_LOCAL_QA__ === true
    || runtimeParams.get("qa") === "1"
    || document.documentElement.getAttribute("data-team-generator-qa") === "true";
  const qaCase = runtimeParams.get("qa_case") || "score-entry";
  const shouldQaAutofill = isLocalQaMode && runtimeParams.get("qa_autofill") === "1";

  function t(key, vars) {
    const template = Object.prototype.hasOwnProperty.call(messages, key) ? messages[key] : key;
    if (!vars) return String(template);
    return String(template).replace(/\{(\w+)\}/g, (_, name) => (
      Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : ""
    ));
  }

  const ui = {
    useSuffix: document.getElementById("team-use-suffix"),
    fullscreenToggle: document.getElementById("fullscreen-toggle"),
    fullscreenIcon: document.getElementById("fullscreen-icon"),
    fullscreenLabel: document.getElementById("fullscreen-label"),
    fullscreenHint: document.getElementById("fullscreen-hint"),
    fullscreenHintText: document.getElementById("fullscreen-hint-text"),
    workspaceShell: document.getElementById("workspace-shell"),
    rosterInput: document.getElementById("roster-input"),
    teamCount: document.getElementById("team-count"),
    teamCountHint: document.getElementById("team-count-hint"),
    quickTeamButtons: Array.from(document.querySelectorAll("[data-team-count]")),
    generateBtn: document.getElementById("generate-btn"),
    rerollBtn: document.getElementById("reroll-btn"),
    copyBtn: document.getElementById("copy-btn"),
    exportBtn: document.getElementById("export-btn"),
    resultPanel: document.getElementById("team-results-panel"),
    clearBtn: document.getElementById("clear-btn"),
    sampleRandomBtn: document.getElementById("sample-random-btn"),
    sampleBalancedBtn: document.getElementById("sample-balanced-btn"),
    participantCount: document.getElementById("participant-count"),
    scoredCount: document.getElementById("scored-count"),
    missingCount: document.getElementById("missing-count"),
    emptyState: document.getElementById("empty-state"),
    teamGrid: document.getElementById("team-grid"),
    toast: document.getElementById("toast"),
    scoreToggleBtn: null
  };

  const state = {
    parsed: parseRoster(""),
    result: null,
    toastTimer: null,
    fullscreenHintTimer: null,
    scoreEditorOpen: false,
    aliases: [],
    exchanged: false,
    memberScoreInputs: []
  };

  function fallbackDownload(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  function downloadText(filename, content, mime) {
    if (typeof utils.downloadText === "function") {
      utils.downloadText(filename, content, mime);
      return;
    }
    fallbackDownload(filename, content);
  }

  function formatNow() {
    if (typeof utils.formatNow === "function") return utils.formatNow(localeTag);
    return new Date().toLocaleString(localeTag);
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatScore(value) {
    if (!Number.isFinite(value)) return "-";
    if (Math.abs(value - Math.round(value)) < 1e-9) return String(Math.round(value));
    return value.toFixed(2).replace(/\.?0+$/, "");
  }

  function formatMemberCount(count) {
    return t("memberCount", { count });
  }

  function formatTeamCount(count) {
    return t("teamCountText", { count });
  }

  function formatScoreText(value) {
    return t("scoreText", { value: formatScore(value) });
  }

  function formatTeamLabel(index) {
    return state.aliases[index] || defaultTeamLabel(index);
  }

  function defaultTeamLabel(index) {
    return t("cardTitle", { index: index + 1 });
  }

  function normalizeMemberScoreInputs(result) {
    if (!result) {
      state.memberScoreInputs = [];
      return;
    }

    state.memberScoreInputs = result.teams.map((team, teamIndex) => {
      const currentTeam = Array.isArray(state.memberScoreInputs[teamIndex]) ? state.memberScoreInputs[teamIndex] : [];
      return team.members.map((_, memberIndex) => {
        const value = currentTeam[memberIndex];
        return typeof value === "string" ? value : "";
      });
    });
  }

  function resetMemberScoreInputs(result) {
    state.memberScoreInputs = result ? result.teams.map((team) => team.members.map(() => "")) : [];
  }

  function parseScoreToken(raw) {
    const n = window.TeamScore(raw);
    return Number.isFinite(n) ? n : null;
  }
  function pasteMatchScores(event){
    const field=event.target;
    if(event.defaultPrevented||!state.result||!state.scoreEditorOpen||
       !field.matches('input[data-member-score-input]'))return;
    const raw=event.clipboardData?.getData('text/plain');
    if(!raw||!/[\r\n\t]/.test(raw.replace(/\r?\n$/,'')))return;
    event.preventDefault();
    const data=window.RPickPaste.rows(raw);
    const width=data.reduce((n,row)=>Math.max(n,row.length),0);
    const review=window.TeamEditor.reviewScores;
    const fail=(msg,line)=>review([],line?'#'+line+' · '+msg:msg);
    if(!width||width>2)return fail(editorText.pasteScores);
    const result=state.result,teams=result.teams,changes=[];
    const group=Number(field.dataset.teamIndex),start=Number(field.dataset.memberIndex);
    const header=data[0].map(columnType);
    const paired=width===2;
    const skip=header.includes('score')&&(!paired||header.includes('name'));
    const scoreCol=paired?(skip?header.indexOf('score'):1):0;
    const lookup=new Map(),seen=new Set();
    if(paired)teams.forEach((team,g)=>team.members.forEach((person,k)=>{
      const key=person.name.trim().normalize('NFC');
      lookup.set(key,lookup.has(key)?null:[g,k]);
    }));
    for(let i=Number(skip);i<data.length;i++){
      const row=data[i];
      if(!row.some(Boolean))continue;
      let g=group,k=start+i-Number(skip);
      if(paired){
        const key=(row[1-scoreCol]||'').normalize('NFC');
        const pos=lookup.get(key);
        if(!pos||seen.has(key))return fail(editorText.pasteNames,i+1);
        seen.add(key);[g,k]=pos;
      }else if(k>=teams[g].members.length)return fail(editorText.pasteSize,i+1);
      const input=row[scoreCol]||'',value=parseScoreToken(input);
      if(!input||value===null)return fail(editorText.scoreError,i+1);
      changes.push({g,k,input,team:formatTeamLabel(g),name:result.labels.get(teams[g].members[k].id),
        value:String(value),old:state.memberScoreInputs[g][k]});
    }
    if(!changes.length)return fail(editorText.pasteScores);
    review(changes,null,()=>{
      if(state.result!==result||!state.scoreEditorOpen||!field.isConnected)return;
      for(const {g,k,input} of changes){
        state.memberScoreInputs[g][k]=input;
        const el=ui.teamGrid.querySelector('[data-member-score-input="'+g+'-'+k+'"]');
        el.value=input;
        el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');
      }
      renderSummary(result);syncRenderedScoreState(result);
    });
  }

  function invalidScore(value){
    return !!String(value??'').trim()&&parseScoreToken(value)===null;
  }

  function parseRosterLine(line, scoreHeader) {
    const matched = String(line || "").match(/^(.*?)(\s*(?:,|\/|\|)\s*|\s+)(-?\d+(?:[.,]\d+)?)$/);
    if (matched) {
      // A space is part of names like "Group 07". Keep explicit separators and Excel columns.
      const ambiguous = !scoreHeader && !matched[2].trim();
      const useScore = !ambiguous || !!ui.useSuffix?.checked;
      return {
        ambiguous,
        name: useScore ? matched[1].trim() : line.trim(),
        score: useScore ? parseScoreToken(matched[3]) : null
      };
    }

    return { name: String(line || "").trim(), score: null };
  }

  function columnType(label) {
    // Turkish capital İ lowercases to i plus a combining dot. Fold this
    // in headings only; never normalize a participant's displayed spelling.
    const compact = label.toLowerCase().replace(/i\u0307/g, "i").replace(/[\s_.-]+/g, "");
    if (/^(?:names?|fullname|participant|player|member|nickname|membername|playername|studentname|이름|성명|학생명|참가자|참가자명|플레이어|닉네임|名前|参加者|氏名|姓名|名字|成员|成員|玩家|membre|joueur|nomcomplet|nom|mitglied|teilnehmer|nome|participante|nombre|nombrecompleto|miembro|नाम|खिलाड़ी|सदस्य|الاسم|المشارك|اللاعب|имя|участник|игрок|nama|namalengkap|peserta|anggota|isim|oyuncu|ad|adsoyad|giocatore|membro|tên|họvàtên|họtên|ngườichơi|thànhviên|ชื่อ|ผู้เล่น|naam|deelnemer|speler)$/.test(compact)) return "name";
    if (/^(?:scores?|rating|mmr|points?|점수|평점|성적|총점|실력|티어|スコア|点数|得点|評点|分数|分數|得分|評分|puntaje|puntuación|puntos|note|bewertung|punkte|punktzahl|pontuação|pontos|स्कोर|अंक|रेटिंग|النتيجة|النقاط|التقييم|очки|баллы|рейтинг|skor|puan|punteggio|punti|điểm|xếphạng|แต้ม|คะแนน|punten|beoordeling)$/.test(compact)) return "score";
    return "";
  }

  function parseRoster(rawText) {
    // A wheel handoff has already resolved each cell to one literal name.
    if (ui.rosterInput?.dataset.fromWheel === "1") {
      const players = String(rawText || "").split(/\r\n?|\n/).filter(name => name.trim())
        .map((name, i) => ({ id: i + 1, name, score: 0, hasScore: false }));
      return { players, scoredCount: 0, missingCount: players.length, headerSkipped: false, imputedScore: null, invalidRatings: [] };
    }
    // Keep empty columns. A score by itself must never become a participant.
    const cells = window.RPickPaste?.rows
      ? window.RPickPaste.rows(rawText)
      : String(rawText || "").split(/\r\n?|\n/).map(line => line.split("\t").map(cell => cell.trim()));
    const players = [];
    let ambiguous = false;
    const invalidRatings = [];
    let sawHeader = false;
    function add(name, score = null) {
      if (!name) return;
      players.push({
        id: players.length + 1,
        name,
        score: score === null ? 0 : score,
        hasScore: score !== null
      });
    }

    // A pasted table may reorder the name and score columns. Infer columns
    // per block, then impute missing scores once across the combined roster.
    function appendBlock(rows) {
      const first = rows[0] || [];
      const columns = first.map(columnType);
      const namedHeader = first.length > 1 && columns.includes("name") &&
        (columns.includes("score") || first.every(cell => parseScoreToken(cell) === null));
      const nameColumn = namedHeader ? columns.indexOf("name") : -1;
      const scoreColumn = namedHeader ? columns.indexOf("score") : -1;
      const titles = first.length === 1 ? first[0].split(/[\s,|/]+/).map(columnType) : [];
      const namesOnlyHeader = rows.length > 1 && first.length === 1 && columns[0] === "name";
      const headerSkipped = namedHeader || namesOnlyHeader || (titles.includes("name") && titles.includes("score"));
      if (headerSkipped) { sawHeader = true; rows.shift(); }

      // Without headings, distinguish a names-only grid from name/score pairs.
      const pairs = rows.filter(row => row.length > 1);
      const numbered = pairs.some(row => row[0] && row[1]) &&
        pairs.every(row => (!row[0] || /^\d+$/.test(row[0])) && parseScoreToken(row[1]) === null);
      const nameIndex = nameColumn >= 0 ? nameColumn : numbered ? 1 : 0;
      const scored = scoreColumn >= 0 || pairs.some(row => row.some((cell, i) => i > nameIndex && parseScoreToken(cell) !== null));
      rows.forEach(row => {
        if (row.length === 1 && !namedHeader) {
          const parsed = namesOnlyHeader ? { name: row[0], score: null } : parseRosterLine(row[0], headerSkipped);
          if (parsed.ambiguous) ambiguous = true;
          add(parsed.name, parsed.score);
        } else if (nameColumn < 0 && !numbered && !scored) {
          row.forEach(cell => add(cell));
        } else {
          let score = null;
          if (scoreColumn >= 0) {
            const cell = row[scoreColumn];
            score = parseScoreToken(cell);
            // Only an explicit score column can identify a typo. Empty cells,
            // a names-only grid and wheel transfers are legitimate entries.
            if (row[nameIndex] && cell?.trim() && score === null) invalidRatings.push(players.length + 1);
          } else if (nameColumn < 0) {
            for (let i = row.length - 1; i > nameIndex && score === null; i--) score = parseScoreToken(row[i]);
          }
          add(row[nameIndex], score);
        }
      });
    }

    const rows = cells.filter(row => row.some(Boolean));
    let start = 0;
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const headings = row.length > 1 ? row.map(columnType) : [];
      const repeatedTitle = row.length === 1 && rows[start].length === 1 &&
        row[0] === rows[start][0] && columnType(row[0]) === "name" &&
        i > start + 1 && i + 1 < rows.length;
      // Excel keeps empty cells as tabs. A new single-column range must
      // not inherit a previous table's second or third name column.
      const singleAfterTable = row.length === 1 && rows[i-1].length > 1;
      const sameTitles = row.length === rows[start].length && row.every((v,j)=>v === rows[start][j]);
      const hasIdentifier = row.some(v=>/^(?:id|no\.?|#|번호|학번|番号|序号|編號|nº|nr\.?|رقم|номер|ลำดับ)$/iu.test(v));
      const tableHeader = headings.includes("name") && (headings.includes("score") ||
        ((sameTitles || hasIdentifier) && i+1 < rows.length && row.every(v=>parseScoreToken(v) === null)));
      if (!repeatedTitle && !singleAfterTable && !tableHeader) continue;
      appendBlock(rows.slice(start, i));
      start = i;
    }
    appendBlock(rows.slice(start));

    const scoredPlayers = players.filter((player) => player.hasScore);
    const scoredCount = scoredPlayers.length;
    const missingCount = Math.max(0, players.length - scoredCount);
    const imputedScore = scoredCount > 0
      ? scoredPlayers.reduce((sum, player) => sum + player.score, 0) / scoredCount
      : null;

    const normalizedPlayers = players.map((player) => (
      player.hasScore
        ? player
        : Object.assign({}, player, {
          score: imputedScore === null ? 0 : imputedScore
        })
    ));

    return {
      players: normalizedPlayers,
      scoredCount,
      missingCount,
      invalidRatings,
      ambiguous,
      headerSkipped: sawHeader,
      imputedScore
    };
  }

  function getSelectedMode() {
    const active = document.querySelector('input[name="team-mode"]:checked');
    return active ? active.value : "random";
  }

  function setSelectedMode(mode) {
    const target = document.querySelector(`input[name="team-mode"][value="${mode}"]`);
    if (target) target.checked = true;
  }

  function normalizeTeamCount(requested, playerCount) {
    const parsed = Math.floor(Number(requested) || 2);
    const maxByPlayers = playerCount >= 2 ? Math.min(playerCount, MAX_TEAM_COUNT) : MAX_TEAM_COUNT;
    return Math.min(Math.max(parsed, 2), Math.max(2, maxByPlayers));
  }

  function computeCapacities(playerCount, teamCount) {
    const base = Math.floor(playerCount / teamCount);
    const extra = playerCount % teamCount;
    return Array.from({ length: teamCount }, (_, index) => base + (index < extra ? 1 : 0));
  }

  function createTeams(capacities) {
    return capacities.map((capacity, index) => ({
      id: index,
      capacity,
      members: [],
      total: 0
    }));
  }

  function sortTeamMembers(team, sortByScore) {
    if (!sortByScore) {
      team.members.sort((left, right) => left.id - right.id);
      return;
    }
    team.members.sort((left, right) => {
      if (right.score !== left.score) return right.score - left.score;
      if (left.hasScore !== right.hasScore) return Number(right.hasScore) - Number(left.hasScore);
      return left.id - right.id;
    });
  }

  function finalizeTeams(teams, sortByScore) {
    teams.forEach((team) => sortTeamMembers(team, sortByScore));
    return teams;
  }

  function assignRandomTeams(players, capacities) {
    const teams = createTeams(capacities);
    const slots = [];
    capacities.forEach((capacity, teamIndex) => {
      for (let i = 0; i < capacity; i += 1) slots.push(teamIndex);
    });

    const shuffledPlayers = Random.shuffle(players);
    const shuffledSlots = Random.shuffle(slots);
    shuffledPlayers.forEach((player, index) => {
      const team = teams[shuffledSlots[index]];
      team.members.push(player);
      team.total += player.score;
    });

    return finalizeTeams(teams, players.some((player) => player.hasScore));
  }

  function assignBalancedTeams(players, capacities) {
    return finalizeTeams(Plan.balanced(players, capacities, Random), true);
  }

  // Keep the last committed edit only for this draw. Match scores can
  // change after editing, so map the latest inputs back by player ID on undo.
  const priorEdit = new WeakMap();
  const undoEdit = document.createElement('button');
  undoEdit.id = 'tm-undo-edit';
  undoEdit.type = 'button';
  undoEdit.className = document.getElementById('reroll-btn').className;
  undoEdit.textContent = editorText.undoEdit;
  undoEdit.onclick = () => {
    const prior = priorEdit.get(state.result);
    if (!prior) return;
    const scores = Plan.scoreMap(state.result.teams, state.memberScoreInputs);
    Object.assign(state, prior);
    state.memberScoreInputs = Plan.relocate(state.result.teams, scores);
    renderSummary(state.result);
    renderTeams(state.result);
    updateActionState();
    document.getElementById('tm-edit').focus({preventScroll:true});
  };

  function applyChanges(groups, aliases, exchanged) {
    const current = state.result;
    if (!current) return false;
    const teams = Plan.resolve(groups, current.parsed.players, current.capacities);
    if (!teams) return false;
    const scores = Plan.scoreMap(current.teams, state.memberScoreInputs);
    if (!exchanged && aliases.every((v,i) => v === (state.aliases[i] || ''))) return true;
    const prior = { result: current, aliases: state.aliases, exchanged: state.exchanged };
    priorEdit.delete(current);
    state.aliases = aliases;
    state.exchanged = state.exchanged || exchanged;
    state.result = buildResult(current.parsed, teams, current.requestedMode, current.effectiveMode, current.capacities);
    state.result.generatedAt = current.generatedAt;
    priorEdit.set(state.result, prior);
    state.memberScoreInputs = Plan.relocate(teams, scores);
    renderSummary(state.result);
    renderTeams(state.result);
    updateActionState();
    return true;
  }

  function buildResult(parsed, teams, requestedMode, effectiveMode, capacities) {
    const totals = teams.map((team) => team.total);
    const averages = teams.map((team) => team.members.length ? team.total / team.members.length : 0);
    const maxTotal = totals.length ? Math.max(...totals) : 0;
    const minTotal = totals.length ? Math.min(...totals) : 0;
    const maxAverage = averages.length ? Math.max(...averages) : 0;
    const minAverage = averages.length ? Math.min(...averages) : 0;

    return {
      teams,
      capacities,
      parsed,
      labels: Plan.labels(parsed.players),
      requestedMode,
      effectiveMode,
      generatedAt: formatNow(),
      totalScore: totals.reduce((sum, value) => sum + value, 0),
      teamAverages: averages,
      teamTotals: totals,
      scoreRange: maxTotal - minTotal,
      averageRange: maxAverage - minAverage
    };
  }

  function getScoreboardTone(mode) {
    switch (mode) {
      case "winner":
        return {
          panel: "border-emerald-200 bg-emerald-50/70",
          badge: "bg-emerald-100 text-emerald-700",
          card: "border-emerald-300 bg-emerald-50/40",
          pill: "bg-emerald-100 text-emerald-700"
        };
      case "tie":
        return {
          panel: "border-sky-200 bg-sky-50/70",
          badge: "bg-sky-100 text-sky-700",
          card: "border-sky-300 bg-sky-50/40",
          pill: "bg-sky-100 text-sky-700"
        };
      case "partial":
        return {
          panel: "border-amber-200 bg-amber-50/70",
          badge: "bg-amber-100 text-amber-700",
          card: "border-amber-300 bg-amber-50/40",
          pill: "bg-amber-100 text-amber-700"
        };
      default:
        return {
          panel: "border-slate-200 bg-slate-50/80",
          badge: "bg-slate-200 text-slate-600",
          card: "border-slate-200 bg-white/95",
          pill: "bg-slate-100 text-slate-600"
        };
    }
  }

  function getWinningTeamMode(scoreboard, teamIndex) {
    if (!scoreboard || !Array.isArray(scoreboard.winnerIndices)) return "none";
    if (scoreboard.mode !== "winner" && scoreboard.mode !== "tie") return "none";
    return scoreboard.winnerIndices.includes(teamIndex) ? scoreboard.mode : "none";
  }

  function computeScoreboard(result) {
    if (!result || !Array.isArray(result.teams) || !result.teams.length) {
      return {
        mode: "empty",
        teamStats: [],
        enteredMemberCount: 0,
        totalMembers: 0,
        winnerIndices: [],
        topAverage: null,
        hasAny: false,
        isComplete: false,
        summaryBody: t("scoreSummaryPending"),
        statusLabel: t("scoreStatusPending")
      };
    }

    normalizeMemberScoreInputs(result);

    const teamStats = result.teams.map((team, teamIndex) => {
      const memberValues = team.members.map((_, memberIndex) => parseScoreToken(state.memberScoreInputs[teamIndex][memberIndex]));
      const enteredCount = memberValues.filter((value) => value !== null).length;
      const total = memberValues.reduce((sum, value) => sum + (value === null ? 0 : value), 0);
      const average = enteredCount ? total / enteredCount : null;
      return {
        memberValues,
        enteredCount,
        pendingCount: Math.max(0, team.members.length - enteredCount),
        total,
        average,
        complete: enteredCount === team.members.length && team.members.length > 0
      };
    });

    const enteredMemberCount = teamStats.reduce((sum, teamStat) => sum + teamStat.enteredCount, 0);
    const totalMembers = result.teams.reduce((sum, team) => sum + team.members.length, 0);
    const allComplete = teamStats.length > 0 && teamStats.every((teamStat) => teamStat.complete);

    if (enteredMemberCount === 0) {
      return {
        mode: "empty",
        teamStats,
        enteredMemberCount,
        totalMembers,
        winnerIndices: [],
        topAverage: null,
        hasAny: false,
        isComplete: false,
        summaryBody: t("scoreSummaryPending"),
        statusLabel: t("scoreStatusPending")
      };
    }

    if (!allComplete) {
      return {
        mode: "partial",
        teamStats,
        enteredMemberCount,
        totalMembers,
        winnerIndices: [],
        topAverage: null,
        hasAny: true,
        isComplete: false,
        summaryBody: t("scoreSummaryPartial", {
          entered: enteredMemberCount,
          count: totalMembers
        }),
        statusLabel: t("scoreStatusPartial")
      };
    }

    const topAverage = Math.max(...teamStats.map((teamStat) => teamStat.average));
    const winnerIndices = teamStats.reduce((list, teamStat, index) => {
      if (Math.abs(teamStat.average - topAverage) < 1e-9) list.push(index);
      return list;
    }, []);
    const teamLabels = winnerIndices.map((index) => formatTeamLabel(index)).join(", ");

    if (winnerIndices.length === 1) {
      const winnerTeamStat = teamStats[winnerIndices[0]];
      return {
        mode: "winner",
        teamStats,
        enteredMemberCount,
        totalMembers,
        winnerIndices,
        topAverage,
        hasAny: true,
        isComplete: true,
        summaryBody: t("scoreSummaryWinner", {
          team: teamLabels,
          average: formatScoreText(topAverage),
          total: formatScoreText(winnerTeamStat.total)
        }),
        statusLabel: t("scoreStatusWinner")
      };
    }

    return {
      mode: "tie",
      teamStats,
      enteredMemberCount,
      totalMembers,
      winnerIndices,
      topAverage,
      hasAny: true,
      isComplete: true,
      summaryBody: t("scoreSummaryTie", {
        teams: teamLabels,
        average: formatScoreText(topAverage)
      }),
      statusLabel: t("scoreStatusTie")
    };
  }

  function ensureScoreUi() {
    if (!ui.scoreToggleBtn && ui.rerollBtn && ui.rerollBtn.parentElement) {
      const button = document.createElement("button");
      button.id = "score-toggle-btn";
      button.type = "button";
      button.className = "rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";
      button.textContent = t("scoreToggleBtn");
      button.setAttribute("aria-expanded", "false");
      ui.rerollBtn.insertAdjacentElement("beforebegin", button);
      ui.scoreToggleBtn = button;
    }
  }

  function updateScoreToggleButton() {
    if (!ui.scoreToggleBtn) return;
    const active = !!state.scoreEditorOpen;
    let tip=document.getElementById('tm-score-paste');
    if(!tip&&ui.teamGrid){
      tip=document.createElement('p');tip.id='tm-score-paste';
      tip.textContent=editorText.pasteScores;ui.teamGrid.before(tip);
    }
    if(tip)tip.hidden=!active||!state.result;
    ui.scoreToggleBtn.textContent = t("scoreToggleBtn");
    ui.scoreToggleBtn.setAttribute("aria-expanded", active ? "true" : "false");
    ui.scoreToggleBtn.classList.toggle("bg-slate-900", active);
    ui.scoreToggleBtn.classList.toggle("border-slate-900", active);
    ui.scoreToggleBtn.classList.toggle("text-white", active);
    ui.scoreToggleBtn.classList.toggle("bg-white", !active);
    ui.scoreToggleBtn.classList.toggle("border-slate-200", !active);
    ui.scoreToggleBtn.classList.toggle("text-slate-600", !active);
  }

  function getTeamMetricView(team, teamStat, showRosterScores, preferMatchScores) {
    if (preferMatchScores) {
      if (teamStat && teamStat.enteredCount > 0) {
        return {
          label: t("cardMatchAverageLabel"),
          value: formatScoreText(teamStat.average),
          meta: t("cardMatchTotalLabel", { value: formatScore(teamStat.total) })
        };
      }

      return {
        label: t("cardMatchAverageLabel"),
        value: "-",
        meta: t("cardMatchTotalLabel", { value: formatScore(0) })
      };
    }

    if (teamStat && teamStat.enteredCount > 0) {
      return {
        label: t("cardMatchAverageLabel"),
        value: formatScoreText(teamStat.average),
        meta: t("cardMatchTotalLabel", { value: formatScore(teamStat.total) })
      };
    }

    if (showRosterScores) {
      return {
        label: t("cardBadgeAverage"),
        value: formatScoreText(team.members.length ? team.total / team.members.length : 0),
        meta: t("cardTotalLabel", { value: formatScore(team.total) })
      };
    }

    return {
      label: t("cardBadgeMembers"),
      value: formatMemberCount(team.members.length),
      meta: ""
    };
  }

  function syncRenderedScoreState(result) {
    if (!result || !ui.teamGrid) return;
    const showRosterScores = result.parsed.scoredCount > 0 || result.effectiveMode === "balanced";
    const scoreboard = computeScoreboard(result);
    const preferMatchScores = state.scoreEditorOpen || scoreboard.hasAny;

    result.teams.forEach((team, index) => {
      const teamStat = scoreboard.teamStats[index];
      const winningMode = getWinningTeamMode(scoreboard, index);
      const tone = getScoreboardTone(winningMode);
      const view = getTeamMetricView(team, teamStat, showRosterScores, preferMatchScores);
      const card = ui.teamGrid.querySelector(`[data-team-card="${index}"]`);
      const pill = ui.teamGrid.querySelector(`[data-team-winner-pill="${index}"]`);
      const statLabel = ui.teamGrid.querySelector(`[data-team-stat-label="${index}"]`);
      const statValue = ui.teamGrid.querySelector(`[data-team-stat-value="${index}"]`);
      const statMeta = ui.teamGrid.querySelector(`[data-team-stat-meta="${index}"]`);

      if (card) {
        card.className = `rounded-2xl border p-4 shadow-sm ${winningMode === "none" ? "border-slate-200 bg-white/95" : tone.card}`;
      }
      if (pill) {
        if (winningMode === "none") {
          pill.className = "mt-2 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold invisible";
          pill.textContent = t("scoreStatusTie");
          pill.setAttribute("aria-hidden", "true");
        } else {
          pill.className = `mt-2 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${tone.pill}`;
          pill.textContent = winningMode === "winner" ? t("scoreStatusWinner") : t("scoreStatusTie");
          pill.setAttribute("aria-hidden", "false");
        }
      }
      if (statLabel) statLabel.textContent = view.label;
      if (statValue) statValue.textContent = view.value;
      if (statMeta) {
        statMeta.textContent = view.meta || "\u00A0";
        statMeta.className = `mt-1 min-h-[1rem] whitespace-nowrap text-[11px] leading-4 text-slate-300${view.meta ? "" : " opacity-0"}`;
      }

      // Score fields are already current. Avoid rescanning every card for every input event.
    });
  }

  const ratingWarning = document.createElement("p");
  ratingWarning.id = "tm-bad-ratings";
  ratingWarning.setAttribute("role", "status");
  ui.rosterInput.after(ratingWarning);
  function ratingMessage(parsed) {
    const ids = parsed.invalidRatings;
    if (!ids?.length) return "";
    const format = new Intl.NumberFormat(document.documentElement.lang, {useGrouping:false});
    const positions = ids.slice(0, 3).map(format.format).join(", ") + (ids.length > 3 ? "…" : "");
    return editorText.number + " " + positions + " · " + editorText.scoreError;
  }

  function renderSummary(result, transferWarning = "") {
    dismissManual();
    shareOption.hidden=!result||!(result.parsed.scoredCount||state.memberScoreInputs.some(team=>team.some(v=>v.trim())));
    if(shareOption.hidden)includeScores.checked=false;
    ensureScoreUi();
    updateScoreToggleButton();
    let note = document.getElementById("team-result-note");
    if (result && !note) {
      note = document.createElement("p");
      note.id = "team-result-note";
      note.setAttribute("role", "status");
      ui.teamGrid.before(note);
    }
    if (!note) return;
    const notices = [];
    if (transferWarning) notices.push(transferWarning);
    if (result) {
      const invalid = ratingMessage(result.parsed);
      if (invalid) notices.push(invalid);
      if (state.memberScoreInputs.some(team=>team.some(invalidScore))) notices.push(editorText.scoreError);
      if (result.requestedMode !== result.effectiveMode) notices.push(t("warningBalancedFallback"));
      if (result.effectiveMode === "balanced" && result.parsed.missingCount) {
        notices.push(t("warningMissingScores", {
          count: result.parsed.missingCount,
          score: formatScoreText(result.parsed.imputedScore)
        }));
      }
      if (result.parsed.headerSkipped) notices.push(t("warningHeaderSkipped"));
    }
    const message = notices.join(" ");
    if (note.textContent !== message) note.textContent = message;
    note.hidden = !message;
  }

  function renderTeams(result) {
    includeScores.checked=false;
    if (!result) {
      ui.emptyState.classList.remove("hidden");
      ui.teamGrid.innerHTML = "";
      return;
    }

    normalizeMemberScoreInputs(result);
    const showRosterScores = result.parsed.scoredCount > 0 || result.effectiveMode === "balanced";
    const scoreboard = computeScoreboard(result);
    const preferMatchScores = state.scoreEditorOpen || scoreboard.hasAny;
    const showMemberScoreInputs = state.scoreEditorOpen;
    ui.emptyState.classList.add("hidden");
    ui.teamGrid.innerHTML = result.teams.map((team, index) => {
      const teamStat = scoreboard.teamStats[index];
      const winningMode = getWinningTeamMode(scoreboard, index);
      const highlightTone = getScoreboardTone(winningMode);
      const articleTone = winningMode === "none" ? "border-slate-200 bg-white/95" : highlightTone.card;
      const metricView = getTeamMetricView(team, teamStat, showRosterScores, preferMatchScores);
      const memberHtml = team.members.map((member, memberIndex) => {
        const label = result.labels.get(member.id);
        const rosterScoreBadge = showRosterScores && !preferMatchScores
          ? `<span class="inline-flex h-9 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-center text-[11px] font-semibold tabular-nums text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">${member.hasScore ? formatScoreText(member.score) : t("scoreMissing", { score: formatScoreText(member.score) })}</span>`
          : "";
        const matchScoreBadge = !showMemberScoreInputs && preferMatchScores && teamStat.memberValues[memberIndex] !== null
          ? `<span class="inline-flex h-9 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-center text-[11px] font-semibold tabular-nums text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">${formatScoreText(teamStat.memberValues[memberIndex])}</span>`
          : "";
        const scoreInput = showMemberScoreInputs
          ? `
            <input
              data-member-score-input="${index}-${memberIndex}"
              data-team-index="${index}"
              data-member-index="${memberIndex}"
              type="text"
              inputmode="decimal"
              ${invalidScore(state.memberScoreInputs[index][memberIndex])?'aria-invalid="true" aria-describedby="team-result-note"':''}
              autocomplete="off"
              class="h-9 w-full rounded-xl border border-slate-300 bg-white px-2 text-center text-[13px] font-semibold tabular-nums text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.7)] outline-none transition focus:border-slate-900"
              placeholder="${escapeHtml(t("scoreInputPlaceholder"))}"
              value="${escapeHtml(state.memberScoreInputs[index][memberIndex])}"
              aria-label="${escapeHtml(t("scoreInputLabel", { member: label }))}"
            />
          `
          : "";
        const trailingUi = scoreInput || matchScoreBadge || rosterScoreBadge || `<span aria-hidden="true" class="block h-9 w-full rounded-xl border border-transparent"></span>`;
        return `
          <li class="grid min-w-0 grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5">
            <bdi class="tm-member min-w-0 pr-1 text-[13px] font-semibold text-slate-800">${escapeHtml(label)}</bdi>
            <span class="flex h-9 w-[4.5rem] items-center justify-self-end">${trailingUi}</span>
          </li>
        `;
      }).join("");
      const winnerPillText = winningMode === "winner" ? t("scoreStatusWinner") : t("scoreStatusTie");
      const winnerPillHtml = `<p data-team-winner-pill="${index}" class="mt-2 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${winningMode === "none" ? "invisible" : highlightTone.pill}" aria-hidden="${winningMode === "none" ? "true" : "false"}">${winnerPillText}</p>`;
      const statMetaHtml = `<p data-team-stat-meta="${index}" class="mt-1 min-h-[1rem] whitespace-nowrap text-[11px] leading-4 text-slate-300${metricView.meta ? "" : " opacity-0"}">${metricView.meta ? escapeHtml(metricView.meta) : "&nbsp;"}</p>`;

      return `
        <article data-team-card="${index}" class="rounded-2xl border p-4 shadow-sm ${articleTone}">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">${t("cardEyebrow", { index: index + 1 })}</p>
              <h3 class="mt-1 text-xl font-semibold tracking-tight text-slate-900">${escapeHtml(formatTeamLabel(index))}</h3>
              <p class="mt-1 text-sm text-slate-500">${t("cardAssigned", { count: team.members.length })}</p>
              ${winnerPillHtml}
            </div>
            <div class="min-h-[4.75rem] min-w-[7.5rem] rounded-2xl bg-slate-900 px-3 py-2 text-right text-white shadow-sm">
              <p data-team-stat-label="${index}" class="text-[11px] uppercase tracking-[0.18em] text-slate-300">${metricView.label}</p>
              <p data-team-stat-value="${index}" class="mt-1 text-lg font-semibold">${metricView.value}</p>
              ${statMetaHtml}
            </div>
          </div>
          <ul class="mt-4 grid grid-cols-2 gap-2">${memberHtml}</ul>
        </article>
      `;
    }).join("");
    syncRenderedScoreState(result);
  }

  // On short screens the main action can sit below the fold. Reuse it from
  // the results pane once a list is ready and omit controls that need a result.
  let readyView;
  function mountTeamPreview() {
    const title = document.createElement("h3"), sizes = document.createElement("p");
    const make = document.createElement("button"), view = document.createElement("div");
    view.id = "team-ready";
    make.type = "button";
    make.textContent = document.getElementById("generate-btn-label").textContent;
    make.addEventListener("click", () => {
      ui.generateBtn.click();
      if (state.result) {
        const title = document.getElementById("results-title");
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      }
    });
    view.append(title, sizes, make);
    ui.emptyState.append(view);
    if (demo) {
      // The quiz already has a roster and team count. On phones show the
      // existing submit action above those fields, in keyboard order too.
      const narrow = window.matchMedia("(max-width: 899px)");
      const row = ui.generateBtn.parentElement;
      // pick-tools later moves the roster next to the mode controls. The
      // fixed panel heading remains first in either initialization order.
      const heading = row.parentElement.firstElementChild;
      const origin = document.createComment("team submit");
      row.before(origin);
      const position = () => {
        const focused = document.activeElement === ui.generateBtn;
        row.classList.toggle("team-demo-start", narrow.matches);
        if (narrow.matches) heading.after(row);
        else origin.after(row);
        if (focused) ui.generateBtn.focus({ preventScroll: true });
      };
      position();
      narrow.addEventListener?.("change", position);
    }
    const label = document.getElementById("participants-label").textContent;
    readyView = () => {
      view.hidden = ui.generateBtn.disabled || !!state.result;
      if (view.hidden) return;
      title.textContent = label + " · " + ui.participantCount.textContent;
      sizes.textContent = ui.teamCountHint.textContent;
    };
    readyView();
  }

  function updateActionState() {
    const canGenerate = state.parsed.players.length >= 2;
    ui.generateBtn.disabled = !canGenerate;
    ui.rerollBtn.disabled = !canGenerate;
    readyView?.();
    ui.copyBtn.disabled = !state.result;
    ui.exportBtn.disabled = !state.result;
    editor?.refresh();
    if (priorEdit.has(state.result)) {
      if (!undoEdit.isConnected) document.getElementById('tm-edit').after(undoEdit);
    } else undoEdit.remove();
    const next = document.getElementById('team-next');
    if (next) {
      next.hidden = !state.result;
      const score = next.querySelector('a[href$="/team-scoreboard/"]');
      if (score) score.hidden = !state.result || state.result.teams.length < 2 || state.result.teams.length > 12;
      const pool = next.querySelector('a[href$="/group-stage/"]');
      if (pool) pool.hidden = !state.result || state.result.teams.length < 4;
      const pair = next.querySelector('a[href$="#pairs"]');
      if (pair) pair.hidden = !state.result || state.result.parsed.players.length > 200;
      const check = next.querySelector('a[href$="#balance"]');
      if (check) check.hidden = !state.result || state.result.teams.reduce((n, team) => n + team.members.length, 0) > 300;
    }
    if (ui.scoreToggleBtn) ui.scoreToggleBtn.disabled = !state.result;
  }

  function setQuickTeamButtonsActive(teamCount) {
    ui.quickTeamButtons.forEach((button) => {
      const active = Number(button.dataset.teamCount) === teamCount;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("bg-slate-900", active);
      button.classList.toggle("text-white", active);
      button.classList.toggle("border-slate-900", active);
      button.classList.toggle("bg-white", !active);
      button.classList.toggle("text-slate-600", !active);
      button.classList.toggle("border-slate-200", !active);
    });
  }

  // While comparing settings keep one completed lineup in this tab only.
  // A roster edit, new draw or change in score parsing discards it.
  let previousLineup=null;
  // Scripted range replacement skips native undo in some browsers. A
  // single in-memory checkpoint expires on the next edit or new draw.
  let lastRoster, pasteCheckpoint;
  const undoRoster = document.createElement('button');
  undoRoster.type = 'button';
  undoRoster.className = 'rp-paste';
  undoRoster.id = 'tm-undo-paste';
  undoRoster.textContent = editorText.undoPaste;
  undoRoster.setAttribute('aria-controls', 'roster-input');
  undoRoster.setAttribute('aria-keyshortcuts', 'Control+Z Meta+Z');
  function forgetRosterPaste() {
    pasteCheckpoint = null;
    undoRoster.remove();
  }
  function captureRosterPaste() {
    if (!lastRoster?.roster.trim()) return;
    const {result, aliases, exchanged, memberScoreInputs, scoreEditorOpen} = state;
    pasteCheckpoint = {
      input:lastRoster, previousLineup,
      lineup:{result, aliases, exchanged, memberScoreInputs, scoreEditorOpen}
    };
    document.getElementById('roster-label').parentElement.append(undoRoster);
  }
  undoRoster.onclick = () => {
    if (!pasteCheckpoint) return;
    const {input, lineup, previousLineup:alternate} = pasteCheckpoint;
    forgetRosterPaste();
    const field = ui.rosterInput;
    field.value = input.roster;
    for (const flag of ['fromWheel','example']) {
      if (input[flag]) field.dataset[flag] = '1';
      else delete field.dataset[flag];
    }
    if (ui.useSuffix) ui.useSuffix.checked = input.useSuffix;
    ui.teamCount.value = input.teamCount;
    setSelectedMode(input.mode);
    Object.assign(state, lineup);
    previousLineup = alternate;
    refreshPreview();
    renderSummary(state.result);
    renderTeams(state.result);
    updateActionState();
    field.focus({preventScroll:true});
    field.setSelectionRange(field.value.length,field.value.length);
  };
  ui.rosterInput.addEventListener('keydown',event=>{
    if (!pasteCheckpoint || event.isComposing || event.defaultPrevented || event.repeat || event.shiftKey || event.altKey) return;
    if ((event.ctrlKey || event.metaKey) && event.code === 'KeyZ') {
      event.preventDefault();
      undoRoster.click();
    }
  });

  function changeTeamSettings(){
    forgetRosterPaste();
    const teamCount=Number(ui.teamCount.value),mode=getSelectedMode();
    const matches=result=>result.teams.length===teamCount&&result.requestedMode===mode;
    if(state.result&&matches(state.result)){
      refreshPreview();
      return;
    }
    if(state.result){
      const {result,aliases,memberScoreInputs,exchanged,scoreEditorOpen}=state;
      previousLineup={result,aliases,memberScoreInputs,exchanged,scoreEditorOpen};
    }
    if(previousLineup&&matches(previousLineup.result)){
      Object.assign(state,previousLineup);
      previousLineup=null;
      renderSummary(state.result);
      renderTeams(state.result);
    }else if(state.result)invalidateResult(true);
    refreshPreview();
  }

  function invalidateResult(keepLineup=false) {
    if(!keepLineup)previousLineup=null;
    state.result = null;
    state.aliases = [];
    state.exchanged = false;
    state.scoreEditorOpen = false;
    state.memberScoreInputs = [];
    renderSummary(null);
    renderTeams(null);
    updateActionState();
  }

  // A team size is an upper bound, not a reason to drop leftover players.
  // Only an explicit Apply action changes the count, through the normal edit path.
  const capacity=document.getElementById("team-cap");
  function previewCapacity(){
    if(!capacity)return;
    const size=document.getElementById("cap-size"),apply=document.getElementById("cap-apply");
    const players=state.parsed.players.length;
    const minimum=Math.max(1,Math.ceil(players/MAX_TEAM_COUNT));
    size.min=String(minimum);
    const valid=Number.isSafeInteger(size.valueAsNumber)&&size.valueAsNumber>=minimum;
    const count=valid&&players>=2?Math.max(2,Math.ceil(players/size.valueAsNumber)):0;
    const plan=document.getElementById("cap-plan");
    size.setAttribute("aria-invalid",String(players>=2&&!valid));
    if(!apply.dataset.label)apply.dataset.label=apply.textContent;
    apply.textContent=apply.dataset.label+(count?" · "+formatTeamCount(count):"");
    apply.disabled=!count||Number(ui.teamCount.value)===count;
    plan.textContent=players<2?ui.teamCountHint.textContent:!valid?
      capacity.dataset.min.replace("{min}",minimum.toLocaleString(document.documentElement.lang)):
      t("teamCountHintSized",{teamCount:count,sizes:computeCapacities(players,count).map(formatMemberCount).join(" / ")});
    return count;
  }
  if(capacity){
    const size=document.getElementById("cap-size");
    size.addEventListener("input",previewCapacity);
    document.getElementById("cap-apply").addEventListener("click",()=>{
      const count=previewCapacity();
      if(!count||Number(ui.teamCount.value)===count)return;
      ui.teamCount.value=String(count);
      changeTeamSettings();
      capacity.open=false;
      capacity.querySelector("summary").focus({preventScroll:true});
    });
  }

  function refreshPreview() {
    lastRoster = rosterSnapshot();
    state.parsed = parseRoster(ui.rosterInput.value);
    ui.teamCountHint.hidden = state.parsed.players.length === 0;
    const invalid = ratingMessage(state.parsed);
    if (ratingWarning.textContent !== invalid) ratingWarning.textContent = invalid;
    if (invalid) {
      ui.rosterInput.setAttribute("aria-invalid", "true");
      ui.rosterInput.setAttribute("aria-describedby", "roster-hint tm-bad-ratings");
    } else {
      ui.rosterInput.removeAttribute("aria-invalid");
      ui.rosterInput.setAttribute("aria-describedby", "roster-hint");
    }
    if (ui.useSuffix) ui.useSuffix.parentElement.hidden = !state.parsed.ambiguous;
    const requestedTeamCount = Math.floor(Number(ui.teamCount.value) || 2);
    const effectiveTeamCount = normalizeTeamCount(requestedTeamCount, state.parsed.players.length);
    const requestedMode = getSelectedMode();
    const effectiveMode = requestedMode === "balanced" && state.parsed.scoredCount === 0 ? "random" : requestedMode;

    ui.participantCount.textContent = formatMemberCount(state.parsed.players.length);
    ui.scoredCount.textContent = formatMemberCount(state.parsed.scoredCount);
    ui.missingCount.textContent = formatMemberCount(state.parsed.missingCount);

    if (state.parsed.players.length >= 2) {
      const plan = computeCapacities(state.parsed.players.length, effectiveTeamCount);
      ui.teamCountHint.textContent = t("teamCountHintSized", {
        teamCount: effectiveTeamCount,
        sizes: plan.map((size) => formatMemberCount(size)).join(" / ")
      });
    } else if (state.parsed.players.length === 1) {
      ui.teamCountHint.textContent = t("teamCountHintSingle");
    } else {
      ui.teamCountHint.textContent = t("teamCountHintDefault");
    }

    previewCapacity();
    setQuickTeamButtonsActive(Math.min(effectiveTeamCount, MAX_TEAM_COUNT));
    updateActionState();
    saveState();
  }

  function rosterSnapshot() {
    return {
      roster: ui.rosterInput.value,
      fromWheel: ui.rosterInput.dataset.fromWheel === "1",
      example: ui.rosterInput.dataset.example === "1",
      useSuffix: !!ui.useSuffix?.checked,
      teamCount: ui.teamCount.value,
      mode: getSelectedMode()
    };
  }

  // Preserve live results only while switching languages. Autosave keeps its
  // original scope of input roster and settings, without post-match scores.
  const demo = window.PickActivity?.active?.key === "quiz" ? window.PickActivity.quiz() : null;
  const planned = demo ? null : window.RPickPaste?.fromChooser?.("team");
  const draft = isLocalQaMode ? null : window.RosterDraft?.connect(STORAGE_KEY, rosterSnapshot,
    () => ({ ...rosterSnapshot(), current: Plan.capture(state.result, state.aliases, state.memberScoreInputs, state.exchanged) }),
    planned ? { roster: planned.names.join("\n"), fromWheel: true, teamCount: planned.teamCount, mode: "random", useSuffix: false } : null, demo);

  function restoreTeams() {
    const saved = draft?.initial?.current;
    if (!saved || state.parsed.players.length < 2) return;
    const n = normalizeTeamCount(ui.teamCount.value, state.parsed.players.length);
    const capacities = computeCapacities(state.parsed.players.length, n);
    const value = Plan.read(saved, state.parsed.players, capacities, capacities.map((_,i)=>defaultTeamLabel(i)));
    if (!value) return;
    const mode = getSelectedMode();
    const effective = mode === "balanced" && !state.parsed.scoredCount ? "random" : mode;
    state.result = buildResult(state.parsed, value.teams, mode, effective, capacities);
    state.result.generatedAt = value.created;
    state.aliases = value.names;
    state.exchanged = value.exchanged;
    state.memberScoreInputs = value.values;
    renderSummary(state.result);
    renderTeams(state.result);
    updateActionState();
  }

  function saveState() {
    draft?.save();
  }

  function loadState() {
    if (isLocalQaMode) return;
    try {
      const saved = draft?.initial;
      if (!saved) return;
      if (saved && typeof saved.roster === "string") ui.rosterInput.value = saved.roster;
      if (demo && saved.example) ui.rosterInput.dataset.example = "1";
      if (saved.fromWheel) {
        ui.rosterInput.dataset.fromWheel = "1";
        ui.rosterInput.addEventListener("input", (event) => {
          if (event.isTrusted || event.inputType) delete ui.rosterInput.dataset.fromWheel;
        }, { capture: true, once: true });
      }
      if (ui.useSuffix && saved) ui.useSuffix.checked = saved.useSuffix === true;
      if (saved && saved.teamCount) ui.teamCount.value = String(saved.teamCount);
      if (saved && saved.mode) setSelectedMode(saved.mode);
    } catch (error) {}
  }

  function generateTeams(action) {
    const current=state.result?state:previousLineup;
    if (current && (current.exchanged || current.memberScoreInputs.some(set => set.some(score => score.trim()))) &&
      !window.confirm(editorText.reroll)) return;
    if (action?.currentTarget === ui.generateBtn || action?.currentTarget === ui.rerollBtn) document.dispatchEvent(new Event('rp:tool-start'));
    state.parsed = parseRoster(ui.rosterInput.value);
    const requestedTeamCount = Math.floor(Number(ui.teamCount.value) || 2);

    if (state.parsed.players.length < 2) {
      invalidateResult();
      showToast(t("toastNeedPlayers"));
      return;
    }

    const effectiveTeamCount = normalizeTeamCount(requestedTeamCount, state.parsed.players.length);
    ui.teamCount.value = String(effectiveTeamCount);

    const requestedMode = getSelectedMode();
    const effectiveMode = requestedMode === "balanced" && state.parsed.scoredCount === 0 ? "random" : requestedMode;
    const capacities = computeCapacities(state.parsed.players.length, effectiveTeamCount);
    const keepScoreEditorOpen = state.scoreEditorOpen;
    const teams = effectiveMode === "balanced"
      ? assignBalancedTeams(state.parsed.players, capacities)
      : assignRandomTeams(state.parsed.players, capacities);

    forgetRosterPaste();
    lastRoster = rosterSnapshot();
    previousLineup=null;
    state.result = buildResult(state.parsed, teams, requestedMode, effectiveMode, capacities);
    if (state.aliases.length !== teams.length) state.aliases = teams.map(() => "");
    state.exchanged = false;
    state.scoreEditorOpen = keepScoreEditorOpen;
    resetMemberScoreInputs(state.result);
    renderSummary(state.result);
    renderTeams(state.result);
    updateActionState();
    saveState();
    if (action?.currentTarget === ui.generateBtn || action?.currentTarget === ui.rerollBtn) {
      document.dispatchEvent(new Event('rp:tool-result'));
      // On shorter laptop screens the generate button can be below the fold.
      // Keep the resulting actions in view. The single-column layout handles its own focus.
      if (window.matchMedia('(min-width: 900px)').matches) {
        const next = document.getElementById('team-next');
        const panel = document.getElementById('team-results-panel');
        if (next && panel && !next.hidden) {
          const rect = next.getBoundingClientRect();
          if (rect.top < 0 || rect.bottom > window.innerHeight) {
            panel.scrollIntoView({ block: 'start', behavior: 'instant' });
          }
        }
      }
    }
  }

  function buildPlainText(result) {
    const scoreboard = computeScoreboard(result);
    const lines = [
      `${t("plainMode")}: ${result.effectiveMode === "balanced" ? t("modeBalanced") : t("modeRandom")}`,
      `${t("plainTeamCount")}: ${result.teams.length}`,
      `${t("plainParticipantCount")}: ${result.parsed.players.length}`,
      `${t("plainTeamLayout")}: ${result.teams.map((team) => formatMemberCount(team.members.length)).join(" / ")}`,
      `${t("plainGeneratedAt")}: ${result.generatedAt}`
    ];

    if (state.exchanged) lines.push(editorText.edited);
    if (scoreboard.mode === "winner") {
      const winnerTeamStat = scoreboard.teamStats[scoreboard.winnerIndices[0]];
      lines.push(`${t("plainWinnerLabel")}: ${formatTeamLabel(scoreboard.winnerIndices[0])} (${t("plainTeamAverageLabel")}: ${formatScoreText(scoreboard.topAverage)}, ${t("plainTeamTotalLabel")}: ${formatScoreText(winnerTeamStat.total)})`);
    } else if (scoreboard.mode === "tie") {
      lines.push(`${t("plainTieLabel")}: ${scoreboard.winnerIndices.map((index) => formatTeamLabel(index)).join(", ")} (${t("plainTeamAverageLabel")}: ${formatScoreText(scoreboard.topAverage)})`);
    } else if (scoreboard.mode === "partial") {
      lines.push(`${t("plainScoreProgressLabel")}: ${scoreboard.enteredMemberCount}/${scoreboard.totalMembers}`);
    }

    result.teams.forEach((team, index) => {
      const scorePart = (result.parsed.scoredCount > 0 || result.effectiveMode === "balanced")
        ? t("plainScorePart", { total: formatScoreText(team.total) })
        : "";
      const teamStat = scoreboard.teamStats[index];
      lines.push("");
      if (state.aliases[index]) {
        lines.push([formatTeamLabel(index), formatMemberCount(team.members.length), scorePart.trim()].filter(Boolean).join(" · "));
      } else {
        lines.push(t("plainTeamHeader", {
          index: index + 1,
          members: formatMemberCount(team.members.length),
          scorePart
        }));
      }
      if (teamStat && teamStat.enteredCount > 0) {
        lines.push(`${t("plainScoreProgressLabel")}: ${teamStat.enteredCount}/${team.members.length}`);
        lines.push(`${t("plainTeamAverageLabel")}: ${formatScoreText(teamStat.average)}`);
        lines.push(`${t("plainTeamTotalLabel")}: ${formatScoreText(teamStat.total)}`);
      }
      team.members.forEach((member, memberIndex) => {
        const rosterSuffix = (result.parsed.scoredCount > 0 || result.effectiveMode === "balanced")
          ? (member.hasScore
            ? t("plainMemberScore", { score: formatScoreText(member.score) })
            : t("plainMemberMissing", { score: formatScoreText(member.score) }))
          : "";
        const matchValue = teamStat ? teamStat.memberValues[memberIndex] : null;
        const matchSuffix = matchValue === null ? "" : t("plainMemberMatchScore", { score: formatScoreText(matchValue) });
        lines.push(`${member.name}${rosterSuffix}${matchSuffix}`);
      });
    });

    return lines.join("\n");
  }

  // Empty scores are optional. A typed but invalid score must not silently
  // become an empty cell in a score-bearing export.
  function checkExportScores(dialog){
    if(!state.result)return false;
    const group=state.memberScoreInputs.findIndex(values=>values.some(invalidScore));
    if(group<0)return true;
    const member=state.memberScoreInputs[group].findIndex(invalidScore);
    if(dialog?.open)dialog.close();
    if(!state.scoreEditorOpen){
      const requested=includeScores.checked;
      state.scoreEditorOpen=true;
      renderSummary(state.result);
      renderTeams(state.result);
      includeScores.checked=requested;
      updateActionState();
    }
    const field=ui.teamGrid.querySelector('[data-member-score-input="'+group+'-'+member+'"]');
    field?.focus();
    field?.select();
    showToast(editorText.scoreError);
    return false;
  }

  function exportCsv() {
    if (!state.result || (includeScores.checked&&!checkExportScores())) return;
    const scoreboard = computeScoreboard(state.result);
    const include=includeScores.checked;
    const rows = [["team_no", "team_label", "member_name", "score", "score_input", "team_size", "team_total", "mode", "generated_at", "member_match_score", "team_match_average", "team_match_total", "winner_status"]];
    state.result.teams.forEach((team, index) => {
      const teamStat = scoreboard.teamStats[index];
      const winnerStatus = scoreboard.winnerIndices.includes(index)
        ? (scoreboard.mode === "winner" ? "winner" : scoreboard.mode === "tie" ? "tie" : "")
        : "";
      team.members.forEach((member, memberIndex) => {
        rows.push([
          index + 1,
          formatTeamLabel(index),
          member.name,
          include?member.score:"",
          include?(member.hasScore?"yes":"no"):"",
          team.members.length,
          include?team.total:"",
          state.exchanged ? "manual" : state.result.effectiveMode,
          state.result.generatedAt,
          !include||teamStat.memberValues[memberIndex] === null ? "" : teamStat.memberValues[memberIndex],
          !include||teamStat.average === null ? "" : teamStat.average,
          include&&teamStat.enteredCount > 0 ? teamStat.total : "",
          include?winnerStatus:""
        ]);
      });
    });
    const csv = rows.map((row) => row.map(Plan.csvField).join(",")).join("\n");
    downloadText(`team-generator-${Date.now()}.csv`, `\uFEFF${csv}`, "text/csv;charset=utf-8");
    showToast(t("toastCsvSaved"));
  }

  const includeScores=document.createElement('input');
  const shareOption=document.createElement('label');
  const manualLabel=document.createElement('label');
  const manual=document.createElement('textarea');
  includeScores.id='tm-copy-scores';includeScores.type='checkbox';
  includeScores.autocomplete='off';includeScores.checked=false;
  shareOption.id='tm-score-setting';shareOption.hidden=true;
  shareOption.append(includeScores,editorText.copyScores);
  manual.id='tm-manual';manual.readOnly=true;manual.dir='auto';
  manual.dataset.clarityMask='true';
  manualLabel.id='tm-manual-label';manualLabel.hidden=true;
  manualLabel.append(editorText.copyPrompt,manual);
  ui.teamGrid.before(shareOption,manualLabel);
  let copyVersion=0;
  function dismissManual(){
    copyVersion++;
    manualLabel.hidden=true;manual.value='';
  }
  manual.onblur=dismissManual;
  manual.onkeydown=event=>{
    if(event.key==='Escape'){event.preventDefault();ui.copyBtn.focus()}
  };
  includeScores.onchange=dismissManual;

  async function copyResults() {
    if(!state.result||(includeScores.checked&&!checkExportScores()))return;
    dismissManual();
    const version=copyVersion;
    const text=includeScores.checked?buildPlainText(state.result):state.result.teams.map((team,i)=>
      [formatTeamLabel(i),...team.members.map(member=>'• '+member.name)].join('\n')
    ).join('\n\n');
    try{
      await navigator.clipboard.writeText(text);
      if(version===copyVersion)showToast(t("toastCopied"));
    }catch{
      if(version!==copyVersion)return;
      manual.value=text;manualLabel.hidden=false;
      manual.focus();manual.select();
    }
  }

  function showToast(message) {
    if (!ui.toast) return;
    ui.toast.textContent = message;
    ui.toast.classList.remove("opacity-0", "translate-y-3", "pointer-events-none");
    ui.toast.classList.add("opacity-100", "translate-y-0");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      ui.toast.classList.add("opacity-0", "translate-y-3", "pointer-events-none");
      ui.toast.classList.remove("opacity-100", "translate-y-0");
    }, 1800);
  }

  function getFullscreenEnterLabel() {
    if (!ui.fullscreenLabel) return "";
    return ui.fullscreenLabel.dataset.enter || ui.fullscreenLabel.textContent || "";
  }

  function getFullscreenExitLabel() {
    if (!ui.fullscreenLabel) return "";
    return ui.fullscreenLabel.dataset.exit || getFullscreenEnterLabel();
  }

  function updateFullscreenButton() {
    if (!ui.fullscreenLabel || !ui.fullscreenIcon) return;
    const active = !!document.fullscreenElement;
    ui.fullscreenIcon.setAttribute("icon", active ? "solar:minimize-linear" : "solar:maximize-linear");
    ui.fullscreenLabel.textContent = active ? getFullscreenExitLabel() : getFullscreenEnterLabel();
  }

  function showFullscreenHint() {
    if (isLocalQaMode) return;
    if (!ui.fullscreenHint || window.innerWidth < 768) return;
    ui.fullscreenHint.classList.remove("hidden");
    window.clearTimeout(state.fullscreenHintTimer);
    state.fullscreenHintTimer = window.setTimeout(() => {
      ui.fullscreenHint.classList.add("hidden");
    }, 2400);
  }

  function scrollWorkspaceIntoView() {
    if (!ui.workspaceShell) return;
    const top = ui.workspaceShell.getBoundingClientRect().top + window.scrollY - 8;
    window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "auto" });
  }

  function syncFullscreenLayout() {
    const active = !!document.fullscreenElement;
    document.body.classList.toggle("team-fullscreen-active", active);
    updateFullscreenButton();
    if (!active) return;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(scrollWorkspaceIntoView);
    });
  }

  async function toggleFullscreen() {
    if (isLocalQaMode) return;
    if (!document.fullscreenEnabled) return;
    if (ui.fullscreenHint) ui.fullscreenHint.classList.add("hidden");
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {}
  }

  // Only the balance checker receives roster numbers and input ratings. Never send match scores.
  // Save only on an intentional same-tab trip to the selected destination.
  function openTeamTool(event) {
    if (!state.result || event.defaultPrevented || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const link = event.target.closest('#team-next a[href$="/team-scoreboard/"],a[href$="/bracket-maker/"],a[href$="/round-robin/"],a[href$="/group-stage/"],a[href$="/presentation-order/"],a[href$="/classroom-jobs/"],a[href$="/guides/balanced-team-generator/#balance"],a[href$="/guides/classroom-random-picker/#pairs"]');
    if (!link || link.origin !== location.origin || (link.target && link.target !== '_self')) return;
    const route = link.pathname.split('/').filter(Boolean).pop();
    if (route === 'team-scoreboard' && (state.result.teams.length < 2 || state.result.teams.length > 12)) return;
    // The projection screen and its exports need only the team aliases.
    const entry = route === 'team-scoreboard' ? {
      created: Date.now(), names: state.result.teams.map((_, i) => formatTeamLabel(i))
    } : route === "classroom-random-picker" ? {
      created: Date.now(), roster: state.result.parsed.players.map(player => player.name)
    } : {
      created: Date.now(),
      names: state.result.teams.map((_, i) => formatTeamLabel(i)),
      teams: state.result.teams.map(team => team.members.map(member => member.name))
    };
    if (route === "balanced-team-generator") {
      const {plain, rating} = window.TeamScore.balance;
      for (const team of state.result.teams) {
        const p = team.members.find(member => !plain(member.name) || (member.hasScore && !rating(member.score)));
        if (!p) continue;
        event.preventDefault();
        const field = !plain(p.name)
          ? [editorText.name, editorText.textRange] : [editorText.score, editorText.scoreRange];
        renderSummary(state.result, [link.textContent, editorText.number + ' ' + p.id, ...field].join(' · '));
        document.getElementById('team-result-note').scrollIntoView({block:'nearest'});
        return;
      }
      entry.ids = state.result.teams.map(team => team.members.map(p => p.id));
      entry.scores = state.result.teams.map(team => team.members.map(p => p.hasScore ? p.score : null));
    }
    event.preventDefault();
    try {
      sessionStorage.setItem('rp:' + route + ':teams', JSON.stringify(entry));
      location.assign(link.href);
    } catch {
      showToast(document.getElementById('team-next').dataset.storageError);
    }
  }

  function bindEvents() {
    document.addEventListener('click', openTeamTool);
    if (!isLocalQaMode && ui.fullscreenToggle) ui.fullscreenToggle.addEventListener("click", toggleFullscreen);
    if (!isLocalQaMode) document.addEventListener("fullscreenchange", syncFullscreenLayout);

    ui.useSuffix?.addEventListener("change", () => {
      forgetRosterPaste();
      invalidateResult();
      refreshPreview();
    });
    ui.rosterInput.addEventListener("input", (event) => {
      forgetRosterPaste();
      if (event.inputType === "insertFromPaste") captureRosterPaste();
      if (event.isTrusted || event.inputType) delete ui.rosterInput.dataset.fromWheel;
      if (ui.rosterInput.dataset.fromWheel === "1" && !event.isTrusted && !event.inputType) {
        draft?.pause?.();
        if (ui.useSuffix) ui.useSuffix.checked = false;
      }
      if (ui.useSuffix && (!ui.rosterInput.value || event.inputType === "insertFromPaste")) ui.useSuffix.checked = false;
      invalidateResult();
      refreshPreview();
    });

    ui.teamCount.addEventListener("input",changeTeamSettings);
    document.querySelectorAll('input[name="team-mode"]').forEach(input=>{
      input.addEventListener("change",changeTeamSettings);
    });
    ui.quickTeamButtons.forEach(button=>{
      button.addEventListener("click",()=>{
        if(ui.teamCount.value===button.dataset.teamCount)return;
        ui.teamCount.value=button.dataset.teamCount;
        changeTeamSettings();
      });
    });

    ui.generateBtn.addEventListener("click", generateTeams);
    ui.rerollBtn.addEventListener("click", generateTeams);
    ui.copyBtn.addEventListener("click", copyResults);
    ui.exportBtn.addEventListener("click", exportCsv);
    if (ui.scoreToggleBtn) {
      ui.scoreToggleBtn.addEventListener("click", () => {
        if (!state.result) return;
        state.scoreEditorOpen = !state.scoreEditorOpen;
        renderSummary(state.result);
        renderTeams(state.result);
        updateActionState();
      });
    }
    if (ui.teamGrid) {
      ui.teamGrid.addEventListener("paste",pasteMatchScores);
      ui.teamGrid.addEventListener("input", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement) || !target.hasAttribute("data-member-score-input") || !state.result) return;
        const teamIndex = Number(target.getAttribute("data-team-index"));
        const memberIndex = Number(target.getAttribute("data-member-index"));
        if (!Number.isInteger(teamIndex) || !Number.isInteger(memberIndex) || !state.memberScoreInputs[teamIndex]) return;
        state.memberScoreInputs[teamIndex][memberIndex] = target.value;
        if(invalidScore(target.value)){
          target.setAttribute('aria-invalid','true');
          target.setAttribute('aria-describedby','team-result-note');
        }else{
          target.removeAttribute('aria-invalid');
          target.removeAttribute('aria-describedby');
        }
        renderSummary(state.result);
        syncRenderedScoreState(state.result);
      });
    }

    if (ui.clearBtn) {
      ui.clearBtn.addEventListener("click", () => {
        ui.rosterInput.value = "";
        invalidateResult();
        refreshPreview();
      });
    }

    if (ui.sampleRandomBtn) {
      ui.sampleRandomBtn.addEventListener("click", () => {
        ui.rosterInput.value = SAMPLE_RANDOM.join("\n");
        ui.teamCount.value = "2";
        setSelectedMode("random");
        invalidateResult();
        refreshPreview();
        generateTeams();
      });
    }

    if (ui.sampleBalancedBtn) {
      ui.sampleBalancedBtn.addEventListener("click", () => {
        ui.rosterInput.value = SAMPLE_BALANCED.join("\n");
        ui.teamCount.value = "3";
        setSelectedMode("balanced");
        invalidateResult();
        refreshPreview();
        generateTeams();
      });
    }
  }

  function buildQaDeterministicTeams(players, capacities) {
    const fixedLayout = capacities.length === 3 && players.length >= 6 && capacities.every((capacity) => capacity === 2)
      ? [[0, 5], [1, 4], [2, 3]]
      : null;

    if (fixedLayout) {
      return fixedLayout.map((indexes, teamIndex) => {
        const members = indexes.map((index) => players[index]).filter(Boolean);
        return {
          id: teamIndex,
          capacity: capacities[teamIndex],
          members,
          total: members.reduce((sum, member) => sum + member.score, 0)
        };
      });
    }

    let cursor = 0;
    return capacities.map((capacity, teamIndex) => {
      const members = players.slice(cursor, cursor + capacity);
      cursor += capacity;
      return {
        id: teamIndex,
        capacity,
        members,
        total: members.reduce((sum, member) => sum + member.score, 0)
      };
    });
  }

  function applyLocalQaCase() {
    document.documentElement.setAttribute("data-team-generator-qa-case", qaCase);

    if (!isLocalQaMode) return;
    if (!shouldQaAutofill || qaCase === "empty") {
      document.documentElement.setAttribute("data-team-generator-qa-ready", "true");
      return;
    }

    const qaLines = SAMPLE_BALANCED.slice(0, 6);
    ui.rosterInput.value = qaLines.join("\n");
    ui.teamCount.value = "3";
    setSelectedMode("balanced");
    refreshPreview();

    state.parsed = parseRoster(ui.rosterInput.value);
    const capacities = computeCapacities(state.parsed.players.length, 3);
    const teams = buildQaDeterministicTeams(state.parsed.players, capacities);

    state.result = buildResult(state.parsed, teams, "balanced", "balanced", capacities);
    state.scoreEditorOpen = qaCase === "score-entry";
    resetMemberScoreInputs(state.result);

    if (qaCase === "score-entry") {
      const qaScoreInputs = [["21", "18"], ["17", "16"], ["14", "12"]];
      state.memberScoreInputs = state.result.teams.map((team, teamIndex) => team.members.map((_, memberIndex) => (
        qaScoreInputs[teamIndex] && qaScoreInputs[teamIndex][memberIndex]
          ? qaScoreInputs[teamIndex][memberIndex]
          : ""
      )));
    }

    renderSummary(state.result);
    renderTeams(state.result);
    updateActionState();
    document.documentElement.setAttribute("data-team-generator-qa-ready", "true");
  }

  function init() {
    ensureScoreUi();
    editor = window.TeamEditor.mount({
      state, apply: applyChanges, teamLabel: formatTeamLabel, defaultLabel: defaultTeamLabel,
      countLabel: formatMemberCount, teamCount: formatTeamCount, scoreLabel: formatScoreText,
      scoreboard: computeScoreboard, toast: showToast, checkExportScores
    });
    loadState();
    renderSummary(null);
    renderTeams(null);
    bindEvents();
    refreshPreview();
    restoreTeams();
    if (planned && ui.rosterInput.value === planned.names.join("\n")) document.dispatchEvent(new Event('rp:tool-handoff'));
    syncFullscreenLayout();
    showFullscreenHint();
    applyLocalQaCase();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountTeamPreview, { once: true });
    else mountTeamPreview();
  }

  init();
})();
