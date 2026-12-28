(function () {
  const { parseEntries, detectLocale, downloadCsv } = window.RLTUtils;
  const Random = window.RLTRandom || {
    bool: () => Math.random() >= 0.5,
    choice: (list) => {
      if (!Array.isArray(list) || !list.length) return undefined;
      return list[Math.floor(Math.random() * list.length)];
    },
    float: () => Math.random()
  };

  const i18n = {
    ko: {
      title: '무작위 번호 추첨기 | 로또·난수·랜덤번호 뽑기 Randomly Pick',
      desc: '무작위 번호 추첨, 난수추첨, 랜덤번호 추첨을 지원하는 Randomly Pick 로또 추첨기. 6/45 기본 모드와 커스텀 명단 추첨, CSV 저장을 제공합니다.',
      ogTitle: '무작위 번호 추첨기 | 로또·난수·랜덤번호 뽑기 Randomly Pick',
      ogDesc: '무작위 번호 추첨, 난수추첨, 랜덤번호 추첨을 지원하는 온라인 로또 추첨기.',
      twTitle: '무작위 번호 추첨기 | 로또·난수·랜덤번호 뽑기 Randomly Pick',
      twDesc: '난수추첨과 랜덤번호 추첨을 빠르게 처리하는 로또 번호 추첨기',
      navSpin: '룰렛돌리기',
      navLotto: '로또추첨기',
      navHistory: '사다리타기',
      navCoin: '코인던지기',
      navDice: '주사위굴리기',
      navGuide: '가이드',
      fullscreenHint: '전체화면을 눌러주세요!',
      fullscreen: '전체화면',
      fullscreenExit: '화면해제',
      heroTitle: '로또 번호 추첨기',
      heroTitleCustom: '랜덤 추첨기',
      heroSubtitle: '기본 로또 번호부터 명단 입력까지 지원합니다.',
      tabBasic: '번호 범위',
      tabCustom: '엑셀·직접 입력',
      quickFor: '{n} 중 {k}',
      labelTotalBalls: "끝 번호",
      rangeFrom: "시작 번호",
      enlarge: "크게 보기",
      closeView: "닫기",
      previousPage: "이전",
      nextPage: "다음",
      rangeDigits: "0부터 999999까지 정수로 입력하세요.",
      rangeOrder: "끝 번호는 시작 번호와 같거나 커야 합니다.",
      rangeLimit: "한 번에 최대 10,000개 번호를 넣을 수 있습니다.",
      adjustCount: "{n}개로 변경",
      exhausted: "남은 번호가 없습니다. 초기화하면 다시 뽑을 수 있습니다.",
      labelDrawCount: "개수",
      labelCustomDrawCount: '뽑을 개수',
      customPlaceholder: '이름이나 번호를 입력하세요. 줄바꿈, 쉼표, 공백 자동 인식',
      labelSound: '효과음 재생',
      labelSpeed: '추첨 속도',
      speed1: '느림', speed2: '보통', speed3: '빠름',
      btnQuick: '빠른 추첨',
      btnDraw: '추첨 시작',
      statusReady: '설정을 확인하고 추첨 시작을 누르세요.',
      statusDrawing: '추첨이 진행 중입니다...',
      statusDone: '추첨이 완료되었습니다.',
      statusErrorNum: '입력값을 확인해주세요.',
      resultTitle: '이번 추첨 결과',
      sortOrder: '추첨순',
      sortAsc: '오름차순',
      btnCopy: '결과 복사',
      copyColumn: '한 열로 복사', copied: '복사 완료', copyPrompt: '선택된 결과를 복사하세요.',
      historyTitle: '추첨 기록',
      btnExport: 'CSV 저장',
      historyEmpty: '아직 기록이 없습니다.',
      guideTitle: '자주 묻는 질문',
      faq1Q: "007처럼 앞에 0을 붙이려면?",
      faq1A: "시작 번호에 007, 끝 번호에 12를 입력하세요. 007, 008, 009, 010, 011, 012 중에서 뽑습니다.",
      faq2Q: "같은 번호를 다시 뽑을 수 있나요?",
      faq2A: "다음 추첨에서는 앞서 나온 번호가 빠집니다. ‘초기화’를 누르면 기록은 남고 모든 번호가 다시 들어갑니다.",
      faq3Q: '추첨 기록은 어떻게 저장하나요?',
      faq3A: "추첨 기록에서 Excel을 누르면 당첨자별 명단과 회차별 집계를 두 시트로 저장해요. 경품별로 뽑으면 CSV에도 당첨자와 경품이 한 줄씩 기록돼요.",
      faq4Q: '입력 데이터는 안전한가요?',
      faq4A: '입력 데이터는 브라우저 내부에서만 처리되며 외부 서버로 전송되거나 저장되지 않습니다.',
      footerTerms: '이용약관',
      footerPrivacy: '개인정보처리방침',
      copied: '복사되었습니다!',
      noCopy: '복사할 결과가 없습니다.'
    },
    en: {
      title: 'Random Number Generator & Lucky Draw | Randomly Pick',
      desc: 'Free random number generator and lucky draw tool with smooth animation, custom list picks, and CSV export.',
      ogTitle: 'Random Number Generator & Lucky Draw | Randomly Pick',
      ogDesc: 'Generate random numbers, run lucky draws, and pick winners from custom lists instantly.',
      twTitle: 'Random Number Generator & Lucky Draw | Randomly Pick',
      twDesc: 'Run random number picks and lucky draws with fast animation and export.',
      navSpin: 'Wheel of Names',
      navLotto: 'Lucky Draw',
      navHistory: 'Ladder Draw',
      navCoin: 'Coin Flip',
      navDice: 'Dice Roll',
      navGuide: 'Guide',
      fullscreenHint: 'Tap Fullscreen for focus mode.',
      fullscreen: 'Fullscreen',
      fullscreenExit: 'Exit Full',
      heroTitle: 'Random Name Picker',
      heroTitleCustom: 'Random Ball Draw',
      heroSubtitle: 'Random Name Picker with smooth animation for giveaways, classrooms, team picks, and instant custom list draws.',
      tabBasic: 'Number range',
      tabCustom: 'Excel or list',
      quickFor: '{k} of {n}',
      labelTotalBalls: "To",
      rangeFrom: "From",
      enlarge: "Large view",
      closeView: "Close",
      previousPage: "Previous",
      nextPage: "Next",
      rangeDigits: "Enter whole numbers from 0 to 999999.",
      rangeOrder: "The last number must be at least the first.",
      rangeLimit: "Use up to 10,000 numbers at a time.",
      adjustCount: "Set count to {n}",
      exhausted: "No numbers left. Reset to draw again.",
      labelDrawCount: "Picks",
      labelCustomDrawCount: 'Draw Count',
      customPlaceholder: 'Enter names or items. New lines, commas, and spaces are detected automatically.',
      labelSound: 'Sound Effects',
      labelSpeed: 'Speed',
      speed1: 'Slow', speed2: 'Normal', speed3: 'Fast',
      btnQuick: 'Quick Draw',
      btnDraw: 'Start Draw',
      statusReady: 'Check settings and press Start.',
      statusDrawing: 'Drawing in progress...',
      statusDone: 'Draw complete.',
      statusErrorNum: 'Check input values.',
      resultTitle: 'Current Result',
      sortOrder: 'Order',
      sortAsc: 'Ascending',
      btnCopy: 'Copy',
      copyColumn: 'Copy as column', copied: 'Copied', copyPrompt: 'Copy the selected results.',
      historyTitle: 'Draw History',
      btnExport: 'Export CSV',
      historyEmpty: 'No history yet.',
      guideTitle: 'FAQ',
      faq1Q: "How do I keep leading zeros?",
      faq1A: "Enter 007 as the first number and 12 as the last. The draw uses six tickets, numbered 007 through 012.",
      faq2Q: "Can a number come up twice?",
      faq2A: "Each pick leaves the pool. Reset brings all the numbers back and keeps your draw history.",
      faq3Q: 'How do I save the history?',
      faq3A: "Choose Excel in Draw History for separate sheets of winners and round totals. For prize draws, the CSV also lists one winner and prize per row.",
      faq4Q: 'Is my data safe?',
      faq4A: 'Yes. All processing is local in your browser. No input is sent to external servers.',
      footerTerms: 'Terms',
      footerPrivacy: 'Privacy',
      copied: 'Copied!',
      noCopy: 'Nothing to copy.'
    }
  };
  i18n.ja = {
    ...i18n.en,
    title: 'ランダム抽選ツール | 数字・名前のオンライン抽選',
    desc: '数字抽選と名前抽選をすばやく実行。アニメーション抽選、履歴保存、CSV出力に対応。',
    ogTitle: 'ランダム抽選ツール | 数字・名前のオンライン抽選',
    ogDesc: '数字や名前をランダム抽選して、そのまま履歴管理できる抽選ツール。',
    twTitle: 'ランダム抽選ツール | 数字・名前のオンライン抽選',
    twDesc: '数字抽選・名前抽選を高速に実行し、結果を保存できます。',
    navSpin: 'ルーレット',
    navLotto: 'ラッキードロー',
    navHistory: 'あみだくじ',
    navCoin: 'コイントス',
    navDice: 'サイコロ',
    navGuide: 'ガイド',
    fullscreenHint: '集中モードは全画面を押してください。',
    fullscreen: '全画面',
    fullscreenExit: '終了',
    heroTitle: 'ランダム抽選ツール',
    heroTitleCustom: 'カスタム抽選',
    heroSubtitle: '数字・名前をスムーズに抽選して、結果をすぐに確認できます。',
    tabBasic: '番号の範囲',
    tabCustom: 'Excel・名簿',
    quickFor: '{n}から{k}',
    labelTotalBalls: "終了番号",
    rangeFrom: "開始番号",
    enlarge: "拡大表示",
    closeView: "閉じる",
    previousPage: "前へ",
    nextPage: "次へ",
    rangeDigits: "0～999999の整数を入力してください。",
    rangeOrder: "終了番号は開始番号以上にしてください。",
    rangeLimit: "一度に指定できる番号は最大10,000個です。",
    adjustCount: "{n}個に変更",
    exhausted: "番号が残っていません。リセットすると再び抽選できます。",
    labelDrawCount: "抽選数",
    labelCustomDrawCount: '抽選数',
    customPlaceholder: '名前または項目を入力。改行・カンマ・空白を自動認識します。',
    labelSound: '効果音',
    labelSpeed: '抽選速度',
    speed1: '遅い', speed2: '標準', speed3: '速い',
    btnQuick: 'クイック抽選',
    btnDraw: '抽選開始',
    statusReady: '設定を確認して抽選開始を押してください。',
    statusDrawing: '抽選中です...',
    statusDone: '抽選が完了しました。',
    statusErrorNum: '入力値を確認してください。',
    resultTitle: '今回の結果',
    sortOrder: '抽選順',
    sortAsc: '昇順',
    btnCopy: 'コピー',
    copyColumn: '縦にコピー', copied: 'コピー済み', copyPrompt: '選択した結果をコピーしてください。',
    historyTitle: '抽選履歴',
    btnExport: 'CSV保存',
    historyEmpty: '履歴がありません。',
    guideTitle: 'よくある質問',
    faq1Q: "007のように先頭にゼロを付けるには？",
    faq1A: "開始番号に007、終了番号に12を入力してください。007から012までの6枚が、すべて3桁で表示されます。",
    faq2Q: "同じ番号がもう一度出ることはありますか？",
    faq2A: "当選した番号は次の抽選から外れます。リセットすると履歴を残したまま、すべての番号が戻ります。",
    faq3Q: '履歴は保存できますか？',
    faq3A: "抽選履歴の Excel を押すと、当選者一覧と回別の集計を別々のシートに保存できます。賞品別の抽選では CSV にも当選者と賞品が1人ずつ記録されます。",
    faq4Q: '入力データは安全ですか？',
    faq4A: 'すべてブラウザ内で処理され、外部サーバーに送信されません。',
    footerTerms: '利用規約',
    footerPrivacy: 'プライバシー',
    copied: 'コピーしました！',
    noCopy: 'コピーできる結果がありません。'
  };
  i18n["zh-cn"] = {
    ...i18n.en,
    title: '随机抽签工具 | 数字与名单抽取',
    desc: '免费随机抽签工具，支持顺滑动画、自定义名单抽取和 CSV 导出。',
    ogTitle: '随机抽签工具 | 数字与名单抽取',
    ogDesc: '快速随机抽取数字或名单，并保存历史记录。',
    twTitle: '随机抽签工具 | 数字与名单抽取',
    twDesc: '快速进行数字与名单抽签，支持结果导出。',
    navSpin: '转盘',
    navLotto: '幸运抽签',
    navHistory: '爬梯抽签',
    navCoin: '抛硬币',
    navDice: '掷骰子',
    navGuide: '指南',
    fullscreenHint: '点击全屏进入专注模式。',
    fullscreen: '全屏',
    fullscreenExit: '退出全屏',
    heroTitle: '随机抽签',
    heroTitleCustom: '自定义名单抽签',
    heroSubtitle: '适用于活动抽奖、课堂点名、分组选择的随机抽签工具。',
    tabBasic: '数字范围',
    tabCustom: 'Excel 或名单',
    quickFor: '{n}选{k}',
    labelTotalBalls: "结束号码",
    rangeFrom: "起始号码",
    enlarge: "放大查看",
    closeView: "关闭",
    previousPage: "上一页",
    nextPage: "下一页",
    rangeDigits: "请输入 0 到 999999 之间的整数。",
    rangeOrder: "结束号码不能小于起始号码。",
    rangeLimit: "每次最多可用 10,000 个号码。",
    adjustCount: "改为 {n} 个",
    exhausted: "号码已抽完。重置后可重新抽取。",
    labelDrawCount: "抽取数量",
    labelCustomDrawCount: '抽取数量',
    customPlaceholder: '请输入姓名或项目。自动识别换行、逗号和空格。',
    labelSound: '音效',
    labelSpeed: '速度',
    speed1: '慢',
    speed2: '标准',
    speed3: '快',
    btnQuick: '快速抽签',
    btnDraw: '开始抽签',
    statusReady: '请检查设置后点击开始。',
    statusDrawing: '正在抽签...',
    statusDone: '抽签完成。',
    statusErrorNum: '请检查输入值。',
    resultTitle: '本次结果',
    sortOrder: '抽取顺序',
    sortAsc: '升序',
    btnCopy: '复制',
    copyColumn: '复制为一列', copied: '已复制', copyPrompt: '请复制选中的结果。',
    historyTitle: '抽签记录',
    btnExport: '导出 CSV',
    historyEmpty: '暂无记录。',
    guideTitle: '常见问题',
    faq1Q: "如何保留号码开头的零？",
    faq1A: "起始号码填 007，结束号码填 12。参加抽取的 6 个号码都会显示为三位数，从 007 到 012。",
    faq2Q: "同一个号码会重复抽中吗？",
    faq2A: "抽中的号码会从下一轮移除。重置后所有号码重新加入，抽取记录会保留。",
    faq3Q: '如何保存抽签记录？',
    faq3A: "在抽奖记录中点击 Excel，将中奖名单和各轮汇总保存到两个工作表。按奖项抽取时，CSV 也会逐行列出中奖者和对应奖项。",
    faq4Q: '输入数据安全吗？',
    faq4A: '安全。所有处理都在你的浏览器本地完成，不会上传到外部服务器。',
    footerTerms: '使用条款',
    footerPrivacy: '隐私政策',
    copied: '已复制！',
    noCopy: '没有可复制的结果。'
  };
  i18n["zh-tw"] = {
    ...i18n.en,
    title: '隨機抽籤工具 | 數字與名單抽取',
    desc: '免費隨機抽籤工具，支援流暢動畫、自訂名單抽取與 CSV 匯出。',
    ogTitle: '隨機抽籤工具 | 數字與名單抽取',
    ogDesc: '快速隨機抽出數字或名單，並保存歷史紀錄。',
    twTitle: '隨機抽籤工具 | 數字與名單抽取',
    twDesc: '快速進行數字與名單抽籤，支援結果匯出。',
    navSpin: '轉盤',
    navLotto: '幸運抽籤',
    navHistory: '爬梯抽籤',
    navCoin: '擲硬幣',
    navDice: '擲骰子',
    navGuide: '指南',
    fullscreenHint: '點擊全螢幕進入專注模式。',
    fullscreen: '全螢幕',
    fullscreenExit: '離開全螢幕',
    heroTitle: '隨機抽籤',
    heroTitleCustom: '自訂名單抽籤',
    heroSubtitle: '適用於抽籤活動、課堂點名、分組挑選的隨機抽籤工具。',
    tabBasic: '數字範圍',
    tabCustom: 'Excel 或名單',
    quickFor: '{n}選{k}',
    labelTotalBalls: "結束號碼",
    rangeFrom: "起始號碼",
    enlarge: "放大檢視",
    closeView: "關閉",
    previousPage: "上一頁",
    nextPage: "下一頁",
    rangeDigits: "請輸入 0 到 999999 之間的整數。",
    rangeOrder: "結束號碼不可小於起始號碼。",
    rangeLimit: "每次最多可用 10,000 個號碼。",
    adjustCount: "改為 {n} 個",
    exhausted: "號碼已抽完。重設後可重新抽取。",
    labelDrawCount: "抽取數量",
    labelCustomDrawCount: '抽取數量',
    customPlaceholder: '請輸入姓名或項目。自動辨識換行、逗號與空白。',
    labelSound: '音效',
    labelSpeed: '速度',
    speed1: '慢',
    speed2: '標準',
    speed3: '快',
    btnQuick: '快速抽籤',
    btnDraw: '開始抽籤',
    statusReady: '請確認設定後點擊開始。',
    statusDrawing: '抽籤進行中...',
    statusDone: '抽籤完成。',
    statusErrorNum: '請檢查輸入值。',
    resultTitle: '本次結果',
    sortOrder: '抽取順序',
    sortAsc: '遞增',
    btnCopy: '複製',
    copyColumn: '複製成一欄', copied: '已複製', copyPrompt: '請複製選取的結果。',
    historyTitle: '抽籤紀錄',
    btnExport: '匯出 CSV',
    historyEmpty: '尚無紀錄。',
    guideTitle: '常見問題',
    faq1Q: "如何保留號碼開頭的零？",
    faq1A: "起始號碼填 007，結束號碼填 12。從 007 到 012 共 6 個號碼，都會以三位數顯示。",
    faq2Q: "同一個號碼會重複抽中嗎？",
    faq2A: "抽中的號碼不會參加下一輪。重設後會放回所有號碼，並保留抽取紀錄。",
    faq3Q: '如何保存抽籤紀錄？',
    faq3A: "在抽獎紀錄按 Excel，將中獎名單和各回合統計存成兩張工作表。分獎項抽獎時，CSV 也會逐列列出中獎人和對應的獎項。",
    faq4Q: '輸入資料安全嗎？',
    faq4A: '安全。所有處理都在你的瀏覽器本地完成，不會傳送到外部伺服器。',
    footerTerms: '使用條款',
    footerPrivacy: '隱私權政策',
    copied: '已複製！',
    noCopy: '沒有可複製的結果。'
  };
                i18n.es = {
          ...i18n.en,
          title: 'Sorteador Aleatorio | Números y Nombres',
          desc: 'Sorteador aleatorio gratis con animación fluida, lista personalizada y exportación CSV.',
          ogTitle: 'Sorteador Aleatorio | Números y Nombres',
          ogDesc: 'Genera números o nombres al azar y guarda el historial de resultados.',
          twTitle: 'Sorteador Aleatorio | Números y Nombres',
          twDesc: 'Sortea números y nombres rápidamente con exportación.',
          navSpin: 'Ruleta',
          navLotto: 'Sorteo',
          navHistory: 'Escalera',
          navCoin: 'Moneda',
          navDice: 'Dados',
          navGuide: 'Guía',
          fullscreenHint: 'Pulsa pantalla completa para modo enfoque.',
          fullscreen: 'Pantalla completa',
          fullscreenExit: 'Salir de pantalla completa',
          heroTitle: 'Sorteo Aleatorio',
          heroTitleCustom: 'Sorteo de Lista',
          heroSubtitle: 'Extrae números o nombres en segundos con animación suave.',
          tabBasic: 'Números',
          tabCustom: 'Excel o lista',
          quickFor: '{k} de {n}',
          labelTotalBalls: "Hasta",
          rangeFrom: "Desde",
          enlarge: "Ampliar",
          closeView: "Cerrar",
          previousPage: "Anterior",
          nextPage: "Siguiente",
          rangeDigits: "Usa enteros del 0 al 999999.",
          rangeOrder: "El último número no puede ser menor que el primero.",
          rangeLimit: "Elige hasta 10.000 números por sorteo.",
          adjustCount: "Cambiar a {n}",
          exhausted: "No quedan números. Reinicia para volver a sortear.",
          labelDrawCount: "Cantidad",
          labelCustomDrawCount: 'Cantidad a sortear',
          customPlaceholder: 'Ingresa nombres o elementos. Se detectan saltos de línea, comas y espacios automáticamente.',
          labelSound: 'Efectos de sonido',
          labelSpeed: 'Velocidad',
          speed1: 'Lento',
          speed2: 'Normal',
          speed3: 'Rápido',
          btnQuick: 'Sorteo rápido',
          btnDraw: 'Iniciar sorteo',
          statusReady: 'Revisa la configuración y pulsa iniciar.',
          statusDrawing: 'Sorteando...',
          statusDone: 'Sorteo completado.',
          statusErrorNum: 'Revisa los valores ingresados.',
          resultTitle: 'Resultado actual',
          sortOrder: 'Orden',
          sortAsc: 'Ascendente',
          btnCopy: 'Copiar',
          copyColumn: 'Copiar en columna', copied: 'Copiado', copyPrompt: 'Copia los resultados seleccionados.',
          historyTitle: 'Historial',
          btnExport: 'Exportar CSV',
          historyEmpty: 'Aún no hay historial.',
          guideTitle: 'FAQ',
          faq1Q: "¿Cómo conservo los ceros a la izquierda?",
          faq1A: "Escribe 007 en «Desde» y 12 en «Hasta». Los seis números del sorteo se mostrarán con tres cifras, del 007 al 012.",
          faq2Q: "¿Puede repetirse un número?",
          faq2A: "Los números que salen se retiran del sorteo. Al reiniciar vuelven todos y se conserva el historial.",
          faq3Q: '¿Cómo guardo el historial?',
          faq3A: "Pulsa Excel en el historial para guardar los ganadores y el resumen por ronda en dos hojas. En los sorteos por premios, el CSV también muestra un ganador y su premio por fila.",
          faq4Q: '¿Mis datos están seguros?',
          faq4A: 'Sí. Todo se procesa localmente en tu navegador.',
          footerTerms: 'Términos',
          footerPrivacy: 'Privacidad',
          copied: '¡Copiado!',
          noCopy: 'No hay resultados para copiar.'
        };
                i18n.fr = {
          ...i18n.en,
          title: 'Tirage Aléatoire | Nombres et Noms',
          desc: 'Outil de tirage aléatoire gratuit avec animation fluide, liste personnalisée et export CSV.',
          ogTitle: 'Tirage Aléatoire | Nombres et Noms',
          ogDesc: 'Tirez des numéros ou des noms aléatoirement et conservez l’historique.',
          twTitle: 'Tirage Aléatoire | Nombres et Noms',
          twDesc: 'Tirage rapide de numéros et noms avec export.',
          navSpin: 'Roulette',
          navLotto: 'Tirage',
          navHistory: 'Échelle',
          navCoin: 'Pile ou Face',
          navDice: 'Dés',
          navGuide: 'Guide',
          fullscreenHint: 'Appuyez sur plein écran pour le mode focus.',
          fullscreen: 'Plein écran',
          fullscreenExit: 'Quitter le plein écran',
          heroTitle: 'Tirage Aléatoire',
          heroTitleCustom: 'Tirage Liste Personnalisée',
          heroSubtitle: 'Tirez des numéros ou des noms en quelques secondes.',
          tabBasic: 'Numéros',
          tabCustom: 'Excel ou liste',
          quickFor: '{k} sur {n}',
          labelTotalBalls: "À",
          rangeFrom: "De",
          enlarge: "Agrandir",
          closeView: "Fermer",
          previousPage: "Précédent",
          nextPage: "Suivant",
          rangeDigits: "Saisissez des entiers de 0 à 999999.",
          rangeOrder: "Le dernier numéro doit être supérieur ou égal au premier.",
          rangeLimit: "Limitez la plage à 10 000 numéros.",
          adjustCount: "Passer à {n}",
          exhausted: "Tous les numéros sont sortis. Réinitialisez pour recommencer.",
          labelDrawCount: "Quantité",
          labelCustomDrawCount: 'Nombre de tirages',
          customPlaceholder: 'Entrez des noms ou des éléments. Les retours à la ligne, virgules et espaces sont détectés automatiquement.',
          labelSound: 'Effets sonores',
          labelSpeed: 'Vitesse',
          speed1: 'Lent',
          speed2: 'Normal',
          speed3: 'Rapide',
          btnQuick: 'Tirage rapide',
          btnDraw: 'Lancer le tirage',
          statusReady: 'Vérifiez les paramètres puis lancez le tirage.',
          statusDrawing: 'Tirage en cours...',
          statusDone: 'Tirage terminé.',
          statusErrorNum: 'Vérifiez les valeurs saisies.',
          resultTitle: 'Résultat actuel',
          sortOrder: 'Ordre',
          sortAsc: 'Croissant',
          btnCopy: 'Copier',
          copyColumn: 'Copier en colonne', copied: 'Copié', copyPrompt: 'Copiez les résultats sélectionnés.',
          historyTitle: 'Historique',
          btnExport: 'Exporter CSV',
          historyEmpty: 'Aucun historique pour le moment.',
          guideTitle: 'FAQ',
          faq1Q: "Comment garder les zéros au début des numéros ?",
          faq1A: "Saisissez 007 comme premier numéro et 12 comme dernier. Les six numéros s’affichent sur trois chiffres, de 007 à 012.",
          faq2Q: "Un numéro peut-il sortir deux fois ?",
          faq2A: "Chaque numéro tiré est retiré. La réinitialisation remet tous les numéros en jeu et conserve l’historique.",
          faq3Q: 'Comment enregistrer l\'historique ?',
          faq3A: "Cliquez sur Excel dans l’historique. Une feuille indique les gagnants, l’autre résume les tirages. Pour un tirage par lot, chaque ligne du CSV indique aussi un gagnant et son lot.",
          faq4Q: 'Mes données sont-elles sécurisées ?',
          faq4A: 'Oui. Le traitement se fait localement dans votre navigateur.',
          footerTerms: 'Conditions',
          footerPrivacy: 'Confidentialité',
          copied: 'Copié !',
          noCopy: 'Aucun résultat à copier.'
        };
                i18n.de = {
          ...i18n.en,
          title: 'Zufallsziehung | Zahlen und Namen',
          desc: 'Kostenloses Zufallsziehungs-Tool mit sanfter Animation, benutzerdefinierter Liste und CSV-Export.',
          ogTitle: 'Zufallsziehung | Zahlen und Namen',
          ogDesc: 'Zahlen oder Namen zufällig ziehen und Verlauf speichern.',
          twTitle: 'Zufallsziehung | Zahlen und Namen',
          twDesc: 'Schnelle Ziehung von Zahlen und Namen mit Export.',
          navSpin: 'Rad',
          navLotto: 'Auslosung',
          navHistory: 'Leiter',
          navCoin: 'Münzwurf',
          navDice: 'Würfel',
          navGuide: 'Anleitung',
          fullscreenHint: 'Für Fokusmodus Vollbild antippen.',
          fullscreen: 'Vollbild',
          fullscreenExit: 'Vollbild beenden',
          heroTitle: 'Zufallsziehung',
          heroTitleCustom: 'Benutzerdefinierte Ziehung',
          heroSubtitle: 'Ziehe Zahlen oder Namen in Sekunden mit weicher Animation.',
          tabBasic: 'Zahlen',
          tabCustom: 'Excel oder Liste',
          quickFor: '{k} aus {n}',
          labelTotalBalls: "Bis",
          rangeFrom: "Von",
          enlarge: "Großansicht",
          closeView: "Schließen",
          previousPage: "Zurück",
          nextPage: "Weiter",
          rangeDigits: "Gib ganze Zahlen von 0 bis 999999 ein.",
          rangeOrder: "Die letzte Zahl darf nicht kleiner als die erste sein.",
          rangeLimit: "Wähle einen Bereich mit höchstens 10.000 Zahlen.",
          adjustCount: "Auf {n} ändern",
          exhausted: "Keine Zahlen mehr übrig. Setze die Ziehung zurück, um neu zu beginnen.",
          labelDrawCount: "Anzahl",
          labelCustomDrawCount: 'Anzahl Ziehungen',
          customPlaceholder: 'Namen oder Einträge eingeben. Zeilenumbrüche, Kommas und Leerzeichen werden automatisch erkannt.',
          labelSound: 'Soundeffekte',
          labelSpeed: 'Geschwindigkeit',
          speed1: 'Langsam',
          speed2: 'Normal',
          speed3: 'Schnell',
          btnQuick: 'Sofort ziehen',
          btnDraw: 'Ziehung starten',
          statusReady: 'Einstellungen prüfen und Start drücken.',
          statusDrawing: 'Ziehung läuft...',
          statusDone: 'Ziehung abgeschlossen.',
          statusErrorNum: 'Eingabewerte prüfen.',
          resultTitle: 'Aktuelles Ergebnis',
          sortOrder: 'Reihenfolge',
          sortAsc: 'Aufsteigend',
          btnCopy: 'Kopieren',
          copyColumn: 'Als Spalte kopieren', copied: 'Kopiert', copyPrompt: 'Kopiere die markierten Ergebnisse.',
          historyTitle: 'Verlauf',
          btnExport: 'CSV exportieren',
          historyEmpty: 'Noch kein Verlauf.',
          guideTitle: 'FAQ',
          faq1Q: "Wie behalte ich führende Nullen bei?",
          faq1A: "Gib bei „Von“ 007 und bei „Bis“ 12 ein. Alle sechs Losnummern von 007 bis 012 erscheinen dreistellig.",
          faq2Q: "Kann eine Zahl zweimal gezogen werden?",
          faq2A: "Gezogene Zahlen scheiden aus. Beim Zurücksetzen kommen alle Zahlen wieder in die Auswahl. Der Verlauf bleibt erhalten.",
          faq3Q: 'Wie speichere ich den Verlauf?',
          faq3A: "Klicke im Verlauf auf Excel. Du erhältst ein Blatt mit den Gewinnern und eins mit der Übersicht nach Runden. Bei einer Preisziehung enthält auch die CSV eine Zeile pro Gewinner mit dem jeweiligen Preis.",
          faq4Q: 'Sind meine Daten sicher?',
          faq4A: 'Ja. Alles wird lokal im Browser verarbeitet.',
          footerTerms: 'Nutzungsbedingungen',
          footerPrivacy: 'Datenschutz',
          copied: 'Kopiert!',
          noCopy: 'Keine Ergebnisse zum Kopieren.'
        };
    i18n['pt-br'] = {
    ...i18n.en,
    title: 'Sorteador Aleatório | Números e Nomes',
    desc: 'Ferramenta gratuita de sorteio aleatório com animação fluida, lista personalizada e exportação CSV.',
    ogTitle: 'Sorteador Aleatório | Números e Nomes',
    ogDesc: 'Sorteie números ou nomes rapidamente e salve o histórico.',
    twTitle: 'Sorteador Aleatório | Números e Nomes',
    twDesc: 'Sorteio rápido de números e nomes com exportação.',
    navSpin: 'Roleta',
    navLotto: 'Sorteio',
    navHistory: 'Escada',
          navCoin: 'Moeda',
    navDice: 'Dados',
    navGuide: 'Guia',
    heroTitle: 'Sorteio Aleatório',
    heroTitleCustom: 'Sorteio com Lista',
    heroSubtitle: 'Sorteie números ou nomes em segundos com animação suave.',
    tabBasic: 'Números',
    tabCustom: 'Excel ou lista',
    quickFor: '{k} de {n}',
    btnDraw: 'Iniciar sorteio',
    historyTitle: 'Histórico',
    fullscreenHint: "Use a tela cheia para ver o sorteio.",
    fullscreen: "Tela cheia",
    fullscreenExit: "Sair da tela cheia",
    labelTotalBalls: "Até",
    rangeFrom: "De",
    enlarge: "Ampliar",
    closeView: "Fechar",
    previousPage: "Anterior",
    nextPage: "Próxima",
    rangeDigits: "Digite números inteiros de 0 a 999999.",
    rangeOrder: "O último número não pode ser menor que o primeiro.",
    rangeLimit: "Use no máximo 10.000 números por intervalo.",
    adjustCount: "Alterar para {n}",
    exhausted: "Não há mais números. Reinicie para sortear de novo.",
    labelDrawCount: "Quantidade",
    labelCustomDrawCount: "Quantidade a sortear",
    customPlaceholder: "Digite nomes ou números separados por espaços, vírgulas ou quebras de linha. Você também pode colar uma coluna do Excel.",
    labelSound: "Efeitos sonoros",
    labelSpeed: "Velocidade",
    speed1: "Lenta",
    speed2: "Normal",
    speed3: "Rápida",
    btnQuick: "Sorteio rápido",
    statusReady: "Confira os ajustes e clique em Iniciar sorteio.",
    statusDrawing: "Sorteio em andamento…",
    statusDone: "Sorteio concluído.",
    statusErrorNum: "Confira os valores informados.",
    resultTitle: "Resultado atual",
    sortOrder: "Ordem do sorteio",
    sortAsc: "Ordem crescente",
    btnCopy: "Copiar",
    copyColumn: 'Copiar em coluna', copied: 'Copiado', copyPrompt: 'Copie os resultados selecionados.',
    btnExport: "Salvar CSV",
    historyEmpty: "Ainda não há resultados.",
    guideTitle: "Perguntas frequentes",
    faq1Q: "Como manter os zeros à esquerda?",
    faq1A: "Digite 007 em “De” e 12 em “Até”. Os seis números do sorteio aparecem com três dígitos, de 007 a 012.",
    faq2Q: "Um número pode sair duas vezes?",
    faq2A: "Os números sorteados saem da lista. Ao reiniciar, todos voltam e o histórico fica salvo na página.",
    faq3Q: "Como salvo o histórico?",
    faq3A: "Clique em Excel no histórico para salvar uma planilha com os ganhadores e outra com o resumo por rodada. No sorteio por prêmio, o CSV também traz um ganhador e seu prêmio em cada linha.",
    faq4Q: "O que acontece com os dados que eu digito?",
    faq4A: "O navegador processa os nomes e números no seu dispositivo. Os dados da lista não são enviados ao servidor. Salve o resultado antes de sair.",
    copied: "Copiado!",
    noCopy: "Ainda não há resultados para copiar.",
    footerTerms: 'Termos',
    footerPrivacy: 'Privacidade'
  };
                i18n.hi = {
          ...i18n.en,
          title: 'रैंडम ड्रॉ टूल | नंबर और नाम चयन',
          desc: 'मुफ्त रैंडम ड्रॉ टूल जिसमें स्मूथ एनीमेशन, कस्टम सूची और CSV एक्सपोर्ट शामिल है।',
          ogTitle: 'रैंडम ड्रॉ टूल | नंबर और नाम चयन',
          ogDesc: 'नंबर या नाम तुरंत चुनें और हिस्ट्री सेव करें।',
          twTitle: 'रैंडम ड्रॉ टूल | नंबर और नाम चयन',
          twDesc: 'तेज़ नंबर और नाम ड्रॉ के लिए ऑनलाइन टूल।',
          navSpin: 'रूलेट',
          navLotto: 'ड्रॉ',
          navHistory: 'लैडर',
          navCoin: 'कॉइन',
          navDice: 'डाइस',
          navGuide: 'गाइड',
          fullscreenHint: 'फोकस मोड के लिए फुलस्क्रीन दबाएं।',
          fullscreen: 'फुलस्क्रीन',
          fullscreenExit: 'फुलस्क्रीन बंद करें',
          heroTitle: 'रैंडम ड्रॉ',
          heroTitleCustom: 'कस्टम सूची ड्रॉ',
          heroSubtitle: 'स्मूथ एनीमेशन के साथ नंबर या नाम जल्दी चुनें।',
          tabBasic: 'संख्या सीमा',
          tabCustom: 'Excel या सूची',
          quickFor: '{n} में से {k}',
          labelTotalBalls: "अंत",
          rangeFrom: "शुरुआत",
          enlarge: "बड़ा देखें",
          closeView: "बंद करें",
          previousPage: "पिछला",
          nextPage: "अगला",
          rangeDigits: "0 से 999999 तक की पूर्ण संख्या डालें।",
          rangeOrder: "अंतिम नंबर पहले नंबर से छोटा नहीं हो सकता।",
          rangeLimit: "एक बार में अधिकतम 10,000 नंबर रखें।",
          adjustCount: "संख्या {n} करें",
          exhausted: "सभी नंबर निकल गए हैं। फिर से ड्रॉ करने के लिए रीसेट करें।",
          labelDrawCount: "कितने",
          labelCustomDrawCount: 'ड्रॉ संख्या',
          customPlaceholder: 'नाम या आइटम दर्ज करें। नई पंक्ति, कॉमा और स्पेस अपने आप पहचाने जाते हैं।',
          labelSound: 'साउंड इफेक्ट',
          labelSpeed: 'स्पीड',
          speed1: 'धीमा',
          speed2: 'सामान्य',
          speed3: 'तेज़',
          btnQuick: 'तुरंत ड्रा',
          btnDraw: 'ड्रॉ शुरू करें',
          statusReady: 'सेटिंग जांचें और शुरू करें दबाएं।',
          statusDrawing: 'ड्रॉ जारी है...',
          statusDone: 'ड्रॉ पूरा हुआ।',
          statusErrorNum: 'इनपुट मान जांचें।',
          resultTitle: 'वर्तमान परिणाम',
          sortOrder: 'क्रम',
          sortAsc: 'आरोही',
          btnCopy: 'कॉपी',
          copyColumn: 'एक कॉलम में कॉपी करें', copied: 'कॉपी हो गया', copyPrompt: 'चुने हुए नतीजे कॉपी करें।',
          historyTitle: 'इतिहास',
          btnExport: 'CSV निर्यात',
          historyEmpty: 'अभी कोई हिस्ट्री नहीं।',
          guideTitle: 'सामान्य प्रश्न',
          faq1Q: "नंबर की शुरुआत में शून्य कैसे रखें?",
          faq1A: "पहला नंबर 007 और आखिरी नंबर 12 लिखें। ड्रॉ में 007 से 012 तक के छह नंबर तीन अंकों में दिखेंगे।",
          faq2Q: "क्या एक ही नंबर दो बार निकल सकता है?",
          faq2A: "जो नंबर निकलता है वह अगले ड्रॉ से हट जाता है। रीसेट करने पर सभी नंबर लौट आते हैं और इतिहास बना रहता है।",
          faq3Q: 'हिस्ट्री कैसे सेव करूँ?',
          faq3A: "इतिहास में Excel चुनें। एक शीट में विजेताओं की सूची और दूसरी में हर राउंड का सारांश मिलेगा। इनाम के हिसाब से ड्रॉ करने पर CSV की हर पंक्ति में भी विजेता और उसका इनाम दिखेगा।",
          faq4Q: 'क्या मेरा डेटा सुरक्षित है?',
          faq4A: 'हाँ। सारा प्रोसेस आपके ब्राउज़र में लोकली होता है।',
          footerTerms: 'नियम',
          footerPrivacy: 'गोपनीयता',
          copied: 'कॉपी हो गया!',
          noCopy: 'कॉपी करने के लिए कुछ नहीं।'
        };
                i18n.ar = {
          ...i18n.en,
          title: 'مولد أرقام عشوائي | سحب سريع أونلاين',
          desc: 'أداة سحب عشوائي مجانية مع حركة سلسة وقائمة مخصصة وتصدير CSV.',
          ogTitle: 'مولد أرقام عشوائي | سحب سريع أونلاين',
          ogDesc: 'اسحب الأرقام أو الأسماء بسرعة واحفظ السجل.',
          twTitle: 'مولد أرقام عشوائي | سحب سريع أونلاين',
          twDesc: 'سحب أرقام وأسماء بسرعة مع حفظ النتائج.',
          navSpin: 'العجلة',
          navLotto: 'السحب',
          navHistory: 'السلم',
          navCoin: 'العملة',
          navDice: 'النرد',
          navGuide: 'الدليل',
          fullscreenHint: 'اضغط ملء الشاشة لوضع التركيز.',
          fullscreen: 'ملء الشاشة',
          fullscreenExit: 'إنهاء ملء الشاشة',
          heroTitle: 'سحب عشوائي',
          heroTitleCustom: 'سحب من قائمة مخصصة',
          heroSubtitle: 'سحب أرقام أو أسماء بسرعة مع حفظ النتائج.',
          tabBasic: 'نطاق الأرقام',
          tabCustom: 'Excel أو قائمة',
          quickFor: '{k} من {n}',
          labelTotalBalls: "إلى",
          rangeFrom: "من",
          enlarge: "تكبير النتائج",
          closeView: "إغلاق",
          previousPage: "السابق",
          nextPage: "التالي",
          rangeDigits: "أدخل أعدادًا صحيحة من 0 إلى 999999.",
          rangeOrder: "يجب ألا يقل الرقم الأخير عن الأول.",
          rangeLimit: "اختر نطاقًا لا يتجاوز 10,000 رقم.",
          adjustCount: "تغيير العدد إلى {n}",
          exhausted: "نفدت الأرقام. أعد الضبط للسحب مجددًا.",
          labelDrawCount: "العدد",
          labelCustomDrawCount: 'عدد السحوبات',
          customPlaceholder: 'أدخل أسماء أو عناصر. يتم اكتشاف السطر الجديد والفاصلة والمسافة تلقائيًا.',
          labelSound: 'المؤثرات الصوتية',
          labelSpeed: 'السرعة',
          speed1: 'بطيء',
          speed2: 'عادي',
          speed3: 'سريع',
          btnQuick: 'سحب سريع',
          btnDraw: 'ابدأ السحب',
          statusReady: 'تحقق من الإعدادات ثم اضغط بدء.',
          statusDrawing: 'جارٍ السحب...',
          statusDone: 'اكتمل السحب.',
          statusErrorNum: 'تحقق من القيم المدخلة.',
          resultTitle: 'النتيجة الحالية',
          sortOrder: 'الترتيب',
          sortAsc: 'تصاعدي',
          btnCopy: 'نسخ',
          copyColumn: 'نسخ كعمود', copied: 'تم النسخ', copyPrompt: 'انسخ النتائج المحددة.',
          historyTitle: 'السجل',
          btnExport: 'تصدير CSV',
          historyEmpty: 'لا يوجد سجل بعد.',
          guideTitle: 'الأسئلة الشائعة',
          faq1Q: "كيف أحتفظ بالأصفار في بداية الرقم؟",
          faq1A: "أدخل 007 في خانة «من» و12 في خانة «إلى». ستظهر الأرقام الستة من 007 إلى 012 بثلاث خانات.",
          faq2Q: "هل يمكن سحب الرقم نفسه مرتين؟",
          faq2A: "يُستبعد كل رقم مسحوب من الجولات التالية. تعيد إعادة الضبط جميع الأرقام وتُبقي سجل السحب.",
          faq3Q: 'كيف أحفظ السجل؟',
          faq3A: "اختر Excel من السجل لحفظ قائمة الفائزين وملخص الجولات في ورقتين منفصلتين. في السحب حسب الجائزة يضمّ كل صف في ملف CSV أيضًا فائزًا وجائزته.",
          faq4Q: 'هل بياناتي آمنة؟',
          faq4A: 'نعم. كل المعالجة تتم محليًا داخل متصفحك.',
          footerTerms: 'الشروط',
          footerPrivacy: 'الخصوصية',
          copied: 'تم النسخ!',
          noCopy: 'لا توجد نتائج للنسخ.'
        };
                i18n.ru = {
          ...i18n.en,
          title: 'Генератор Случайных Чисел | Быстрый Розыгрыш',
          desc: 'Бесплатный инструмент случайной жеребьевки с плавной анимацией, пользовательским списком и экспортом CSV.',
          ogTitle: 'Генератор Случайных Чисел | Быстрый Розыгрыш',
          ogDesc: 'Быстро выбирайте числа или имена и сохраняйте историю.',
          twTitle: 'Генератор Случайных Чисел | Быстрый Розыгрыш',
          twDesc: 'Быстрый розыгрыш чисел и имен с сохранением результатов.',
          navSpin: 'Колесо',
          navLotto: 'Розыгрыш',
          navHistory: 'Лестница',
          navCoin: 'Монета',
          navDice: 'Кости',
          navGuide: 'Гид',
          fullscreenHint: 'Нажмите полноэкранный режим для фокуса.',
          fullscreen: 'Полный экран',
          fullscreenExit: 'Выйти из полного экрана',
          heroTitle: 'Случайный Розыгрыш',
          heroTitleCustom: 'Розыгрыш по списку',
          heroSubtitle: 'Быстрый выбор чисел или имен с сохранением истории.',
          tabBasic: 'Числа',
          tabCustom: 'Excel или список',
          quickFor: '{k} из {n}',
          labelTotalBalls: "До",
          rangeFrom: "От",
          enlarge: "Увеличить",
          closeView: "Закрыть",
          previousPage: "Назад",
          nextPage: "Далее",
          rangeDigits: "Введите целые числа от 0 до 999999.",
          rangeOrder: "Последнее число не может быть меньше первого.",
          rangeLimit: "В диапазоне может быть до 10 000 чисел.",
          adjustCount: "Выбрать {n}",
          exhausted: "Чисел не осталось. Сбросьте выбор, чтобы начать заново.",
          labelDrawCount: "Количество",
          labelCustomDrawCount: 'Количество выборов',
          customPlaceholder: 'Введите имена или элементы. Переносы строк, запятые и пробелы распознаются автоматически.',
          labelSound: 'Звуковые эффекты',
          labelSpeed: 'Скорость',
          speed1: 'Медленно',
          speed2: 'Нормально',
          speed3: 'Быстро',
          btnQuick: 'Быстрый розыгрыш',
          btnDraw: 'Начать розыгрыш',
          statusReady: 'Проверьте настройки и нажмите старт.',
          statusDrawing: 'Розыгрыш идет...',
          statusDone: 'Розыгрыш завершен.',
          statusErrorNum: 'Проверьте введенные значения.',
          resultTitle: 'Текущий результат',
          sortOrder: 'Порядок',
          sortAsc: 'По возрастанию',
          btnCopy: 'Копировать',
          copyColumn: 'Копировать в столбец', copied: 'Скопировано', copyPrompt: 'Скопируйте выделенные результаты.',
          historyTitle: 'История',
          btnExport: 'Экспорт CSV',
          historyEmpty: 'История пока пуста.',
          guideTitle: 'FAQ',
          faq1Q: "Как сохранить нули в начале номера?",
          faq1A: "Введите 007 в поле «От» и 12 в поле «До». Все шесть номеров от 007 до 012 будут трёхзначными.",
          faq2Q: "Может ли число выпасть дважды?",
          faq2A: "Выпавшие числа исключаются из следующих розыгрышей. Сброс возвращает все числа и сохраняет историю.",
          faq3Q: 'Как сохранить историю?',
          faq3A: "Нажмите Excel в истории. На одном листе будут победители, на другом — сводка по раундам. При розыгрыше по призам каждая строка CSV тоже содержит победителя и его приз.",
          faq4Q: 'Мои данные в безопасности?',
          faq4A: 'Да. Обработка выполняется локально в браузере.',
          footerTerms: 'Условия',
          footerPrivacy: 'Конфиденциальность',
          copied: 'Скопировано!',
          noCopy: 'Нет данных для копирования.'
        };
                i18n.id = {
          ...i18n.en,
          title: 'Generator Angka Acak | Lucky Draw Online',
          desc: 'Alat undian acak gratis dengan animasi halus, daftar kustom, dan ekspor CSV.',
          ogTitle: 'Generator Angka Acak | Lucky Draw Online',
          ogDesc: 'Pilih angka atau nama secara acak dan simpan riwayat hasil.',
          twTitle: 'Generator Angka Acak | Lucky Draw Online',
          twDesc: 'Undian angka dan nama cepat dengan fitur ekspor.',
          navSpin: 'Roda',
          navLotto: 'Undian',
          navHistory: 'Tangga',
          navCoin: 'Koin',
          navDice: 'Dadu',
          navGuide: 'Panduan',
          fullscreenHint: 'Ketuk layar penuh untuk mode fokus.',
          fullscreen: 'Layar penuh',
          fullscreenExit: 'Keluar layar penuh',
          heroTitle: 'Undian Acak',
          heroTitleCustom: 'Undian Daftar Kustom',
          heroSubtitle: 'Tarik angka atau nama dengan cepat dan simpan hasil.',
          tabBasic: 'Angka',
          tabCustom: 'Excel atau daftar',
          quickFor: '{k} dari {n}',
          labelTotalBalls: "Sampai",
          rangeFrom: "Dari",
          enlarge: "Perbesar",
          closeView: "Tutup",
          previousPage: "Sebelumnya",
          nextPage: "Berikutnya",
          rangeDigits: "Masukkan bilangan bulat dari 0 hingga 999999.",
          rangeOrder: "Angka terakhir tidak boleh lebih kecil dari angka pertama.",
          rangeLimit: "Pilih rentang hingga 10.000 angka.",
          adjustCount: "Ubah ke {n}",
          exhausted: "Angka sudah habis. Atur ulang untuk mengundi lagi.",
          labelDrawCount: "Jumlah",
          labelCustomDrawCount: 'Jumlah undian',
          customPlaceholder: 'Masukkan nama atau item. Baris baru, koma, dan spasi terdeteksi otomatis.',
          labelSound: 'Efek suara',
          labelSpeed: 'Kecepatan',
          speed1: 'Lambat',
          speed2: 'Normal',
          speed3: 'Cepat',
          btnQuick: 'Undian cepat',
          btnDraw: 'Mulai Undian',
          statusReady: 'Periksa pengaturan lalu tekan mulai.',
          statusDrawing: 'Sedang mengundi...',
          statusDone: 'Undian selesai.',
          statusErrorNum: 'Periksa nilai input.',
          resultTitle: 'Hasil saat ini',
          sortOrder: 'Urutan',
          sortAsc: 'Naik',
          btnCopy: 'Salin',
          copyColumn: 'Salin sebagai kolom', copied: 'Tersalin', copyPrompt: 'Salin hasil yang dipilih.',
          historyTitle: 'Riwayat',
          btnExport: 'Ekspor CSV',
          historyEmpty: 'Belum ada riwayat.',
          guideTitle: 'FAQ',
          faq1Q: "Bagaimana cara mempertahankan nol di depan angka?",
          faq1A: "Isi Dari dengan 007 dan Sampai dengan 12. Keenam nomor undian dari 007 sampai 012 akan tampil dengan tiga digit.",
          faq2Q: "Bisakah angka yang sama muncul dua kali?",
          faq2A: "Angka yang sudah keluar tidak ikut undian berikutnya. Atur ulang untuk mengembalikan semua angka tanpa menghapus riwayat.",
          faq3Q: 'Bagaimana menyimpan riwayat?',
          faq3A: "Pilih Excel di riwayat untuk menyimpan daftar pemenang dan rangkuman per putaran di dua lembar terpisah. Untuk undian per hadiah, setiap baris CSV juga memuat satu pemenang dan hadiahnya.",
          faq4Q: 'Apakah data saya aman?',
          faq4A: 'Ya. Semua proses berjalan lokal di browser Anda.',
          footerTerms: 'Ketentuan',
          footerPrivacy: 'Privasi',
          copied: 'Tersalin!',
          noCopy: 'Tidak ada hasil untuk disalin.'
        };
                i18n.tr = {
          ...i18n.en,
          title: 'Rastgele Sayı Üretici | Hızlı Çekiliş',
          desc: 'Akıcı animasyon, özel liste ve CSV dışa aktarma sunan ücretsiz rastgele çekiliş aracı.',
          ogTitle: 'Rastgele Sayı Üretici | Hızlı Çekiliş',
          ogDesc: 'Sayı veya isimleri hızlıca çekin ve geçmişi kaydedin.',
          twTitle: 'Rastgele Sayı Üretici | Hızlı Çekiliş',
          twDesc: 'Hızlı sayı ve isim çekilişi için çevrimiçi araç.',
          navSpin: 'Çark',
          navLotto: 'Çekiliş',
          navHistory: 'Merdiven',
          navCoin: 'Yazı Tura',
          navDice: 'Zar',
          navGuide: 'Rehber',
          fullscreenHint: 'Odak modu için tam ekranı açın.',
          fullscreen: 'Tam ekran',
          fullscreenExit: 'Tam ekrandan çık',
          heroTitle: 'Rastgele Çekiliş',
          heroTitleCustom: 'Özel Liste Çekilişi',
          heroSubtitle: 'Numara veya isim çekilişini hızlıca yapın ve kaydedin.',
          tabBasic: 'Sayı aralığı',
          tabCustom: 'Excel veya liste',
          quickFor: '{n} içinden {k}',
          labelTotalBalls: "Bitiş",
          rangeFrom: "Başlangıç",
          enlarge: "Büyüt",
          closeView: "Kapat",
          previousPage: "Önceki",
          nextPage: "Sonraki",
          rangeDigits: "0 ile 999999 arasında tam sayılar girin.",
          rangeOrder: "Bitiş sayısı başlangıçtan küçük olamaz.",
          rangeLimit: "En fazla 10.000 sayılık bir aralık seçin.",
          adjustCount: "{n} olarak ayarla",
          exhausted: "Sayı kalmadı. Tekrar çekmek için sıfırlayın.",
          labelDrawCount: "Adet",
          labelCustomDrawCount: 'Çekiliş sayısı',
          customPlaceholder: 'Ad veya öğe girin. Satır sonu, virgül ve boşluk otomatik algılanır.',
          labelSound: 'Ses efektleri',
          labelSpeed: 'Hız',
          speed1: 'Yavaş',
          speed2: 'Normal',
          speed3: 'Hızlı',
          btnQuick: 'Hızlı çekiliş',
          btnDraw: 'Çekilişi Başlat',
          statusReady: 'Ayarları kontrol edin ve başlatın.',
          statusDrawing: 'Çekiliş sürüyor...',
          statusDone: 'Çekiliş tamamlandı.',
          statusErrorNum: 'Giriş değerlerini kontrol edin.',
          resultTitle: 'Geçerli sonuç',
          sortOrder: 'Sıra',
          sortAsc: 'Artan',
          btnCopy: 'Kopyala',
          copyColumn: 'Sütun olarak kopyala', copied: 'Kopyalandı', copyPrompt: 'Seçili sonuçları kopyalayın.',
          historyTitle: 'Geçmiş',
          btnExport: 'CSV dışa aktar',
          historyEmpty: 'Henüz geçmiş yok.',
          guideTitle: 'SSS',
          faq1Q: "Numaranın başındaki sıfırları nasıl korurum?",
          faq1A: "Başlangıca 007, bitişe 12 yazın. 007 ile 012 arasındaki altı numara da üç basamaklı görünür.",
          faq2Q: "Aynı sayı iki kez çıkar mı?",
          faq2A: "Çıkan sayılar sonraki çekilişe katılmaz. Sıfırladığınızda tüm sayılar geri gelir ve geçmiş korunur.",
          faq3Q: 'Geçmişi nasıl kaydederim?',
          faq3A: "Geçmişte Excel düğmesine basın. Kazananlar ve tur özetleri ayrı sayfalara kaydedilir. Ödüle göre çekilişte CSV dosyasının her satırında da bir kazanan ve ödülü bulunur.",
          faq4Q: 'Verilerim güvenli mi?',
          faq4A: 'Evet. Tüm işlem tarayıcınızda yerel olarak yapılır.',
          footerTerms: 'Koşullar',
          footerPrivacy: 'Gizlilik',
          copied: 'Kopyalandı!',
          noCopy: 'Kopyalanacak sonuç yok.'
        };
  i18n.it = {
    ...i18n.en,
    title: 'Generatore Casuale | Numeri e Nomi',
    desc: 'Strumento di estrazione casuale con animazione fluida, liste personalizzate ed esportazione CSV.',
    ogTitle: 'Generatore Casuale | Numeri e Nomi',
    ogDesc: 'Estrai numeri o nomi in pochi secondi e salva la cronologia.',
    twTitle: 'Generatore Casuale | Numeri e Nomi',
    twDesc: 'Estrazione rapida con risultati immediati e salvataggio.',
    navSpin: 'Ruota',
    navLotto: 'Sorteggio',
    navHistory: 'Scala',
    navCoin: 'Moneta',
    navDice: 'Dadi',
    navGuide: 'Guida',
    fullscreenHint: 'Premi schermo intero per la modalità focus.',
    fullscreen: 'Schermo intero',
    fullscreenExit: 'Esci',
    heroTitle: 'Estrazione Casuale',
    heroTitleCustom: 'Estrazione Lista Personalizzata',
    heroSubtitle: 'Estrai numeri o nomi rapidamente con animazione fluida.',
    tabBasic: 'Numeri',
    tabCustom: 'Excel o elenco',
    quickFor: '{k} su {n}',
    labelTotalBalls: "A",
    rangeFrom: "Da",
    enlarge: "Ingrandisci",
    closeView: "Chiudi",
    previousPage: "Indietro",
    nextPage: "Avanti",
    rangeDigits: "Inserisci numeri interi da 0 a 999999.",
    rangeOrder: "Il numero finale non può essere inferiore a quello iniziale.",
    rangeLimit: "Scegli un intervallo di massimo 10.000 numeri.",
    adjustCount: "Imposta {n}",
    exhausted: "Non restano numeri. Reimposta per ricominciare.",
    labelDrawCount: "Quantità",
    labelCustomDrawCount: 'Numero Estrazioni',
    customPlaceholder: 'Inserisci nomi o elementi. Righe, virgole e spazi vengono riconosciuti automaticamente.',
    labelSound: 'Effetti Sonori',
    labelSpeed: 'Velocità',
    speed1: 'Lenta', speed2: 'Normale', speed3: 'Veloce',
    btnQuick: 'Estrazione rapida',
    btnDraw: 'Avvia Estrazione',
    statusReady: 'Controlla le impostazioni e premi Avvia.',
    statusDrawing: 'Estrazione in corso...',
    statusDone: 'Estrazione completata.',
    statusErrorNum: 'Controlla i valori inseriti.',
    resultTitle: 'Risultato Corrente',
    sortOrder: 'Ordine',
    sortAsc: 'Crescente',
    btnCopy: 'Copia',
    copyColumn: 'Copia in colonna', copied: 'Copiato', copyPrompt: 'Copia i risultati selezionati.',
    historyTitle: 'Cronologia',
    btnExport: 'Esporta CSV',
    historyEmpty: 'Nessuna cronologia.',
    guideTitle: 'FAQ',
    faq1Q: "Come mantengo gli zeri iniziali?",
    faq1A: "Inserisci 007 in «Da» e 12 in «A». I sei numeri da 007 a 012 appariranno tutti con tre cifre.",
    faq2Q: "Un numero può uscire due volte?",
    faq2A: "I numeri estratti sono esclusi dalle estrazioni successive. Reimpostando, tutti i numeri tornano disponibili e la cronologia resta intatta.",
    faq3Q: 'Come salvo la cronologia?',
    faq3A: "Scegli Excel nella cronologia per salvare i vincitori e il riepilogo per turno in due fogli. Nelle estrazioni per premio, anche il CSV riporta un vincitore e il suo premio per ogni riga.",
    faq4Q: 'I miei dati sono al sicuro?',
    faq4A: 'Sì. Tutto viene elaborato localmente nel browser.',
    footerTerms: 'Termini',
    footerPrivacy: 'Privacy',
    copied: 'Copiato!',
    noCopy: 'Nessun risultato da copiare.'
  };
  i18n.vi = {
    ...i18n.en,
    title: 'Bốc Thăm Ngẫu Nhiên | Số và Danh Sách',
    desc: 'Công cụ bốc thăm ngẫu nhiên với animation mượt, danh sách tùy chỉnh và xuất CSV.',
    ogTitle: 'Bốc Thăm Ngẫu Nhiên | Số và Danh Sách',
    ogDesc: 'Rút số hoặc tên nhanh chóng và lưu lịch sử kết quả.',
    twTitle: 'Bốc Thăm Ngẫu Nhiên | Số và Danh Sách',
    twDesc: 'Bốc thăm nhanh, xem kết quả ngay và xuất dữ liệu.',
    navSpin: 'Vòng quay',
    navLotto: 'Bốc thăm',
    navHistory: 'Cầu thang',
    navCoin: 'Tung xu',
    navDice: 'Xúc xắc',
    navGuide: 'Hướng dẫn',
    fullscreenHint: 'Nhấn toàn màn hình để tập trung.',
    fullscreen: 'Toàn màn hình',
    fullscreenExit: 'Thoát',
    heroTitle: 'Bốc Thăm Ngẫu Nhiên',
    heroTitleCustom: 'Bốc Thăm Danh Sách',
    heroSubtitle: 'Rút số hoặc tên nhanh với hiệu ứng mượt.',
    tabBasic: 'Dãy số',
    tabCustom: 'Excel hoặc danh sách',
    quickFor: '{k} trong {n}',
    labelTotalBalls: "Đến",
    rangeFrom: "Từ",
    enlarge: "Phóng to",
    closeView: "Đóng",
    previousPage: "Trang trước",
    nextPage: "Trang sau",
    rangeDigits: "Nhập số nguyên từ 0 đến 999999.",
    rangeOrder: "Số cuối phải lớn hơn hoặc bằng số đầu.",
    rangeLimit: "Mỗi dãy có tối đa 10.000 số.",
    adjustCount: "Đổi thành {n}",
    exhausted: "Đã hết số. Đặt lại để quay tiếp.",
    labelDrawCount: "Số lượng",
    labelCustomDrawCount: 'Số lượng rút',
    customPlaceholder: 'Nhập tên hoặc mục. Tự nhận diện xuống dòng, dấu phẩy và khoảng trắng.',
    labelSound: 'Âm thanh',
    labelSpeed: 'Tốc độ',
    speed1: 'Chậm', speed2: 'Vừa', speed3: 'Nhanh',
    btnQuick: 'Rút nhanh',
    btnDraw: 'Bắt đầu rút',
    statusReady: 'Kiểm tra cài đặt và nhấn Bắt đầu.',
    statusDrawing: 'Đang bốc thăm...',
    statusDone: 'Bốc thăm hoàn tất.',
    statusErrorNum: 'Vui lòng kiểm tra dữ liệu nhập.',
    resultTitle: 'Kết quả hiện tại',
    sortOrder: 'Thứ tự rút',
    sortAsc: 'Tăng dần',
    btnCopy: 'Sao chép',
    copyColumn: 'Sao chép theo cột', copied: 'Đã sao chép', copyPrompt: 'Sao chép kết quả đã chọn.',
    historyTitle: 'Lịch sử',
    btnExport: 'Xuất CSV',
    historyEmpty: 'Chưa có lịch sử.',
    guideTitle: 'FAQ',
    faq1Q: "Làm sao để giữ số 0 ở đầu?",
    faq1A: "Nhập 007 vào ô Từ và 12 vào ô Đến. Cả sáu số từ 007 đến 012 đều sẽ hiển thị đủ ba chữ số.",
    faq2Q: "Một số có thể được chọn hai lần không?",
    faq2A: "Số đã trúng sẽ bị loại khỏi các lượt sau. Đặt lại để đưa tất cả các số trở lại mà vẫn giữ lịch sử.",
    faq3Q: 'Lưu lịch sử như thế nào?',
    faq3A: "Chọn Excel trong lịch sử để lưu danh sách người trúng và tổng kết từng lượt ở hai trang tính riêng. Khi bốc thăm theo giải, mỗi hàng trong tệp CSV cũng ghi một người trúng và giải thưởng.",
    faq4Q: 'Dữ liệu có an toàn không?',
    faq4A: 'Có. Dữ liệu chỉ xử lý cục bộ trong trình duyệt.',
    footerTerms: 'Điều khoản',
    footerPrivacy: 'Riêng tư',
    copied: 'Đã sao chép!',
    noCopy: 'Không có kết quả để sao chép.'
  };
  i18n.th = {
    ...i18n.en,
    title: 'สุ่มรายชื่อและตัวเลข | เครื่องมือจับสลาก',
    desc: 'เครื่องมือสุ่มรายชื่อ/ตัวเลข พร้อมแอนิเมชันลื่นไหล รายการกำหนดเอง และส่งออก CSV',
    ogTitle: 'สุ่มรายชื่อและตัวเลข | เครื่องมือจับสลาก',
    ogDesc: 'สุ่มตัวเลขหรือรายชื่อได้รวดเร็ว พร้อมบันทึกประวัติผลลัพธ์',
    twTitle: 'สุ่มรายชื่อและตัวเลข | เครื่องมือจับสลาก',
    twDesc: 'จับสลากรวดเร็ว ดูผลทันที และส่งออกข้อมูลได้',
    navSpin: 'วงล้อ',
    navLotto: 'จับสลาก',
    navHistory: 'บันได',
    navCoin: 'โยนเหรียญ',
    navDice: 'ทอยเต๋า',
    navGuide: 'คู่มือ',
    fullscreenHint: 'กดเต็มหน้าจอเพื่อโหมดโฟกัส',
    fullscreen: 'เต็มหน้าจอ',
    fullscreenExit: 'ออก',
    heroTitle: 'จับสลากแบบสุ่ม',
    heroTitleCustom: 'จับสลากจากรายการ',
    heroSubtitle: 'สุ่มชื่อหรือเลขได้รวดเร็วด้วยแอนิเมชันลื่นไหล',
    tabBasic: 'ช่วงตัวเลข',
    tabCustom: 'Excel หรือรายชื่อ',
    quickFor: '{k} จาก {n}',
    labelTotalBalls: "สิ้นสุด",
    rangeFrom: "เริ่มต้น",
    enlarge: "ขยายผลลัพธ์",
    closeView: "ปิด",
    previousPage: "ก่อนหน้า",
    nextPage: "ถัดไป",
    rangeDigits: "กรอกจำนวนเต็มตั้งแต่ 0 ถึง 999999",
    rangeOrder: "เลขสุดท้ายต้องไม่น้อยกว่าเลขแรก",
    rangeLimit: "กำหนดช่วงได้สูงสุด 10,000 หมายเลข",
    adjustCount: "เปลี่ยนเป็น {n}",
    exhausted: "สุ่มครบทุกหมายเลขแล้ว กดรีเซ็ตเพื่อเริ่มใหม่",
    labelDrawCount: "จำนวน",
    labelCustomDrawCount: 'จำนวนที่สุ่ม',
    customPlaceholder: 'กรอกชื่อหรือรายการ ระบบแยกบรรทัดใหม่ เครื่องหมายจุลภาค และช่องว่างอัตโนมัติ',
    labelSound: 'เสียงเอฟเฟกต์',
    labelSpeed: 'ความเร็ว',
    speed1: 'ช้า', speed2: 'ปกติ', speed3: 'เร็ว',
    btnQuick: 'สุ่มเร็ว',
    btnDraw: 'เริ่มสุ่ม',
    statusReady: 'ตรวจสอบการตั้งค่าแล้วกดเริ่มสุ่ม',
    statusDrawing: 'กำลังสุ่ม...',
    statusDone: 'สุ่มเสร็จแล้ว',
    statusErrorNum: 'กรุณาตรวจสอบค่าที่กรอก',
    resultTitle: 'ผลลัพธ์ปัจจุบัน',
    sortOrder: 'ลำดับสุ่ม',
    sortAsc: 'เรียงจากน้อยไปมาก',
    btnCopy: 'คัดลอก',
    copyColumn: 'คัดลอกเป็นคอลัมน์', copied: 'คัดลอกแล้ว', copyPrompt: 'คัดลอกผลลัพธ์ที่เลือก',
    historyTitle: 'ประวัติ',
    btnExport: 'ส่งออก CSV',
    historyEmpty: 'ยังไม่มีประวัติ',
    guideTitle: 'FAQ',
    faq1Q: "จะเก็บเลขศูนย์ด้านหน้าไว้ได้อย่างไร",
    faq1A: "ใส่ 007 ในช่องเริ่มต้นและ 12 ในช่องสิ้นสุด หมายเลขทั้งหกตั้งแต่ 007 ถึง 012 จะแสดงเป็นเลขสามหลัก",
    faq2Q: "เลขเดิมจะออกซ้ำได้ไหม",
    faq2A: "เลขที่ออกแล้วจะถูกตัดออกจากรอบถัดไป กดรีเซ็ตเพื่อนำเลขทั้งหมดกลับมาโดยยังเก็บประวัติไว้",
    faq3Q: 'บันทึกประวัติอย่างไร?',
    faq3A: "เลือก Excel ในประวัติเพื่อบันทึกรายชื่อผู้ชนะและสรุปแต่ละรอบแยกกันสองแผ่นงาน หากจับรางวัลตามประเภท ไฟล์ CSV ก็จะแสดงผู้ชนะแต่ละคนพร้อมรางวัลในแต่ละแถว",
    faq4Q: 'ข้อมูลปลอดภัยหรือไม่?',
    faq4A: 'ปลอดภัย ข้อมูลประมวลผลในเบราว์เซอร์ของคุณเท่านั้น',
    footerTerms: 'ข้อกำหนด',
    footerPrivacy: 'ความเป็นส่วนตัว',
    copied: 'คัดลอกแล้ว!',
    noCopy: 'ไม่มีผลลัพธ์ให้คัดลอก'
  };
  i18n.nl = {
    ...i18n.en,
    title: 'Willekeurige Trekker | Nummers en Namen',
    desc: 'Tool voor willekeurige trekking met soepele animatie, aangepaste lijsten en CSV-export.',
    ogTitle: 'Willekeurige Trekker | Nummers en Namen',
    ogDesc: 'Kies snel willekeurige nummers of namen en bewaar de geschiedenis.',
    twTitle: 'Willekeurige Trekker | Nummers en Namen',
    twDesc: 'Snelle trekking met directe resultaten en export.',
    navSpin: 'Namenrad',
    navLotto: 'Loting',
    navHistory: 'Ladder',
    navCoin: 'Munt',
    navDice: 'Dobbelsteen',
    navGuide: 'Gids',
    fullscreenHint: 'Druk op fullscreen voor focusmodus.',
    fullscreen: 'Fullscreen',
    fullscreenExit: 'Afsluiten',
    heroTitle: 'Willekeurige Trekking',
    heroTitleCustom: 'Trekking met Eigen Lijst',
    heroSubtitle: 'Trek snel nummers of namen met vloeiende animatie.',
    tabBasic: 'Getallen',
    tabCustom: 'Excel of lijst',
    quickFor: '{k} uit {n}',
    labelTotalBalls: "Tot en met",
    rangeFrom: "Van",
    enlarge: "Vergroten",
    closeView: "Sluiten",
    previousPage: "Vorige",
    nextPage: "Volgende",
    rangeDigits: "Voer gehele getallen van 0 tot en met 999999 in.",
    rangeOrder: "Het laatste getal mag niet kleiner zijn dan het eerste.",
    rangeLimit: "Kies een bereik met maximaal 10.000 getallen.",
    adjustCount: "Wijzig naar {n}",
    exhausted: "Alle getallen zijn getrokken. Reset om opnieuw te beginnen.",
    labelDrawCount: "Aantal",
    labelCustomDrawCount: 'Aantal trekkingen',
    customPlaceholder: 'Voer namen of items in. Nieuwe regels, komma’s en spaties worden automatisch herkend.',
    labelSound: 'Geluidseffecten',
    labelSpeed: 'Snelheid',
    speed1: 'Langzaam', speed2: 'Normaal', speed3: 'Snel',
    btnQuick: 'Snelle trekking',
    btnDraw: 'Start trekking',
    statusReady: 'Controleer de instellingen en druk op Start.',
    statusDrawing: 'Trekking bezig...',
    statusDone: 'Trekking voltooid.',
    statusErrorNum: 'Controleer de ingevoerde waarden.',
    resultTitle: 'Huidig resultaat',
    sortOrder: 'Volgorde',
    sortAsc: 'Oplopend',
    btnCopy: 'Kopiëren',
    copyColumn: 'Als kolom kopiëren', copied: 'Gekopieerd', copyPrompt: 'Kopieer de geselecteerde resultaten.',
    historyTitle: 'Geschiedenis',
    btnExport: 'Exporteer CSV',
    historyEmpty: 'Nog geen geschiedenis.',
    guideTitle: 'FAQ',
    faq1Q: "Hoe behoud ik de nullen vooraan?",
    faq1A: "Vul 007 in bij ‘Van’ en 12 bij ‘Tot en met’. Alle zes de nummers van 007 tot en met 012 verschijnen met drie cijfers.",
    faq2Q: "Kan hetzelfde getal twee keer vallen?",
    faq2A: "Getrokken getallen doen niet meer mee. Met een reset komen alle getallen terug en blijft de geschiedenis bewaard.",
    faq3Q: 'Hoe sla ik de geschiedenis op?',
    faq3A: "Kies Excel in de geschiedenis voor een werkblad met winnaars en een met de totalen per ronde. Bij een trekking per prijs staat in het CSV-bestand ook per rij een winnaar met de bijbehorende prijs.",
    faq4Q: 'Zijn mijn gegevens veilig?',
    faq4A: 'Ja. Alles wordt lokaal in je browser verwerkt.',
    footerTerms: 'Voorwaarden',
    footerPrivacy: 'Privacy',
    copied: 'Gekopieerd!',
    noCopy: 'Niets om te kopiëren.'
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

  // Labels by locale: pool reset, available items, insufficient pool, remove history item.
  const drawLabels = {
    ko: ['초기화', '남은 공', '뽑을 개수를 줄이거나 공을 초기화하세요.', '기록 삭제'],
    en: ['Reset', 'Remaining', 'Reduce the draw count or reset the pool.', 'Delete entry'],
    ja: ['リセット', '残り', '抽選数を減らすかリセットしてください。', '履歴を削除'],
    'zh-cn': ['重置', '剩余', '请减少抽取数量或重置。', '删除记录'],
    'zh-tw': ['重設', '剩餘', '請減少抽取數量或重設。', '刪除紀錄'],
    es: ['Reiniciar', 'Quedan', 'Reduce la cantidad o reinicia el sorteo.', 'Eliminar registro'],
    fr: ['Réinitialiser', 'Restants', 'Réduisez le nombre ou réinitialisez le tirage.', 'Supprimer'],
    de: ['Zurücksetzen', 'Übrig', 'Anzahl verringern oder zurücksetzen.', 'Eintrag löschen'],
    'pt-br': ['Reiniciar', 'Restantes', 'Reduza a quantidade ou reinicie o sorteio.', 'Excluir registro'],
    hi: ['रीसेट', 'शेष', 'संख्या घटाएँ या रीसेट करें।', 'रिकॉर्ड हटाएँ'],
    ar: ['إعادة ضبط', 'المتبقي', 'قلّل العدد أو أعد ضبط السحب.', 'حذف السجل'],
    ru: ['Сбросить', 'Осталось', 'Уменьшите количество или сбросьте выборку.', 'Удалить запись'],
    id: ['Atur ulang', 'Tersisa', 'Kurangi jumlah atau atur ulang undian.', 'Hapus entri'],
    tr: ['Sıfırla', 'Kalan', 'Çekiliş sayısını azaltın veya sıfırlayın.', 'Kaydı sil'],
    it: ['Reimposta', 'Rimasti', 'Riduci la quantità o reimposta il sorteggio.', 'Elimina voce'],
    vi: ['Đặt lại', 'Còn lại', 'Giảm số lượng hoặc đặt lại.', 'Xóa mục'],
    th: ['รีเซ็ต', 'คงเหลือ', 'ลดจำนวนที่สุ่มหรือรีเซ็ต', 'ลบรายการ'],
    nl: ['Resetten', 'Over', 'Verlaag het aantal of reset de trekking.', 'Verwijder regel']
  };
  const ballColors = ['#bfccdd', '#e3e8f0', '#acbfd5', '#dae1eb', '#cdd9e6', '#d1d9e4'];
  const state = {
    locale: detectLocale(),
    mode: 'basic',
    directory: null,
    used: {basic:new Set(),custom:new Set()},
    pool: [],
    availableIds: [],
    currentResult: [],
    currentPrize: '',
    prizes: null,
    history: [],lastDraw:0,
    drawing: false,
    sortMode: 'order',
    quickMode: false,
    balls: [],
    raf: null,
    audio: null,
    fullscreenHintTimer: null
  };

  const ui = {
    langTrigger: document.getElementById('lang-trigger'),
    langButtonLabel: document.getElementById('lang-button-label'),
    langCurrentFlag: document.getElementById('lang-current-flag'),
    langMenu: document.getElementById('lang-menu'),
    langSearch: document.getElementById('lang-search'),
    langList: document.getElementById('lang-list'),
    langTriggerMobile: document.getElementById('lang-trigger-mobile'),
    langCurrentFlagMobile: document.getElementById('lang-current-flag-mobile'),
    langMenuMobile: document.getElementById('lang-menu-mobile'),
    langSearchMobile: document.getElementById('lang-search-mobile'),
    langListMobile: document.getElementById('lang-list-mobile'),
    fullscreenToggle: document.getElementById('fullscreen-toggle'),
    fullscreenIcon: document.getElementById('fullscreen-icon'),
    fullscreenLabel: document.getElementById('fullscreen-label'),
    fullscreenHint: document.getElementById('fullscreen-hint'),
    fullscreenHintText: document.getElementById('fullscreen-hint-text'),
    tabBasicBtn: document.getElementById('tab-btn-basic'),
    tabCustomBtn: document.getElementById('tab-btn-custom'),
    customHint: document.getElementById('custom-list-hint'),
    tabBasic: document.getElementById('tab-basic'),
    tabCustom: document.getElementById('tab-custom'),
    quickRanges: document.querySelectorAll('#draw-presets button'),
    inpFirst: document.getElementById('input-range-start'),
    inpTotal: document.getElementById('input-total-balls'),
    inpDrawBasic: document.getElementById('input-draw-count'),
    inpCustomList: document.getElementById('custom-list'),
    inpDrawCustom: document.getElementById('input-custom-draw-count'),
    togSound: document.getElementById('toggle-sound'),
    sliderSpeed: document.getElementById('slider-speed'),
    labelSpeedVal: document.getElementById('label-speed-val'),
    btnQuick: document.getElementById('btn-quick-draw'),
    btnReset: document.getElementById('btn-reset'),
    btnDraw: document.getElementById('btn-draw'),
    btnResetMobile: document.getElementById('btn-reset-mobile'),
    btnDrawMobile: document.getElementById('btn-draw-mobile'),
    statusBanner: document.getElementById('status-banner'),
    machineWrap: document.getElementById('machine-wrap'),
    resultSlots: document.getElementById('result-slots'),
    btnSortOrder: document.getElementById('sort-order'),
    btnSortAsc: document.getElementById('sort-asc'),
    btnCopy: document.getElementById('btn-copy'),
    historyList: document.getElementById('history-list'),
    btnExport: document.getElementById('btn-export'),
    canvas: document.getElementById('lotto-canvas'),
    footerContact: document.getElementById('footer-contact')
  };

  const ctx = ui.canvas.getContext('2d');
  const CX = 300;
  const CY = 300;
  const RADIUS = 276;

  function getBallRadius(count) {
    if (count > 100) return Math.max(6, Math.min(18, Math.floor(190 / Math.sqrt(count))));
    if (count > 65) return 18;
    if (count > 45) return 22;
    if (count > 20) return 26;
    return 34;
  }

  function setupTickets(){
    const byId=id=>document.getElementById('ticket-'+id);
    const modal=byId('dialog'),open=byId('open'),apply=byId('apply');
    if(!modal||!open||!window.PickTickets)return;
    const history=byId('history'),warn=byId('warn'),first=byId('first'),paper=byId('print');
    const messages=JSON.parse(byId('errors').textContent);
    const fmt=new Intl.NumberFormat(state.locale).format;
    let prior=[];
    function preview(){
      const data=window.PickTickets.build({
        start:first.value,end:byId('last').value,prefix:byId('prefix').value,
        skip:byId('skip').value,previous:history.checked?prior:[]
      });
      const {names,error,token}=data;
      apply.disabled=!!error;
      if(paper)paper.disabled=!!error;
      byId('counts').hidden=!names;
      byId('ready').textContent=names?fmt(names.length)+' / '+fmt(data.size):'';
      byId('omitted').textContent=names?fmt(data.excluded+data.history):'';
      byId('error').hidden=!error;
      byId('error').textContent=error?messages[error]+(token?' · '+token:''):'';
      const show=names?.length>6?[...names.slice(0,3),'…',...names.slice(-2)]:names||[];
      byId('sample').textContent=show.join(' · ');
      byId('sample').hidden=!show.length;
      return error?null:names;
    }
    open.addEventListener('click',()=>{
      if(state.drawing)return;
      prior=state.history.flatMap(row=>row.results);
      history.disabled=prior.length===0;
      history.checked=!history.disabled;
      warn.hidden=!ui.inpCustomList.value.trim();
      preview();modal.showModal();first.select();
    });
    modal.addEventListener('input',preview);
    history.addEventListener('change',preview);
    modal.addEventListener('close',()=>{prior=[]});
    byId('cancel').addEventListener('click',()=>modal.close());
    // Creating a sheet never navigates away from an active winner history.
    if(paper&&window.PickSheet)paper.addEventListener('click',()=>{
      const names=preview();
      if(!names||state.drawing)return;
      let child;
      try{
        const url=new URL(paper.dataset.target,location.origin);
        if(url.origin!==location.origin)throw Error('target');
        child=window.open('about:blank','_blank');
        if(!child)throw Error('popup');
        child.opener=null;
        if(!PickSheet.transfer(names,PickSheet.keys.incoming,child.sessionStorage,Date.now()))throw Error('handoff');
        child.location.replace(url.href);
      }catch{
        if(child)child.close();
        byId('error').textContent=paper.dataset.error;byId('error').hidden=false;
      }
    });
    apply.addEventListener('click',()=>{
      const pool=preview();
      if(!pool||state.drawing||state.directory)return;
      // Creating a new range honors this dialog's explicit exclusion settings.
      state.used.custom.clear();
      if(window.RPickPaste)window.RPickPaste.replace(ui.inpCustomList,pool);
      else ui.inpCustomList.value=pool.join('\n');
      ui.inpCustomList.scrollTop=0;
      if(state.mode==='custom')preparePool();
      else switchTab('custom');
      modal.close();
      ui.inpDrawCustom.focus();
      ui.inpDrawCustom.select();
    });
    ui.btnTicket=open;
    ui.ledger=window.RPRecords?.attach(ui.historyList,()=>window.PickPrizes.entries(ui.exportHistory()));
    ui.skipLabel=messages.finish;
  }

  // Only the on-screen board is paged. Exports, copy, history and the
  // random draw always use every result in the original data model.
  function setupResultPages(button){
    const nav=document.createElement('div');
    nav.id='draw-pages';
    nav.dir=state.locale==='ar'?'rtl':'ltr';
    nav.hidden=true;
    const previous=button('previousPage','draw-prev'),next=button('nextPage','draw-next');
    const range=document.createElement('select');
    range.dir='ltr';
    range.setAttribute('aria-label',t('resultTitle'));
    for(const [control,symbol] of [[previous,'‹'],[next,'›']]){
      control.setAttribute('aria-label',control.textContent);
      control.textContent=symbol;
    }
    for(const control of [previous,range,next])control.setAttribute('aria-controls','result-slots');
    nav.append(previous,range,next);
    ui.resultSlots.after(nav);
    const limit=120;
    let entries=[],size=0;
    function show(start){
      const stop=Math.min(start+limit,size);
      range.value=String(start);
      previous.disabled=start===0;
      next.disabled=stop>=size;
      const fragment=document.createDocumentFragment();
      for(let i=start;i<stop;i++)fragment.append(createResultBallNode(entries[i]));
      ui.resultSlots.replaceChildren(fragment);
      ui.resultSlots.scrollTop=0;
      ui.resultSlots.style.setProperty('--slots',Math.max(1,stop-start));
      ui.pageOffset=start;
    }
    range.onchange=()=>show(Number(range.value));
    previous.onclick=()=>show(ui.pageOffset-limit);
    next.onclick=()=>show(ui.pageOffset+limit);
    ui.showResults=(list,count)=>{
      size=count;
      entries=list;
      nav.hidden=size<=limit;
      range.replaceChildren();
      if(!nav.hidden){
        const fmt=new Intl.NumberFormat(state.locale);
        for(let i=0;i<size;i+=limit){
          range.add(new Option(fmt.format(i+1)+'–'+fmt.format(Math.min(i+limit,size))+' / '+fmt.format(size),String(i)));
        }
      }
      show(0);
    };
  }

  function setupResultView(sort) {
    const button=(key,id)=>{
      const element=document.createElement('button');
      element.type='button';element.textContent=t(key);element.id=id;
      return element;
    };
    setupResultPages(button);
    const launch=ui.enlarge=button('enlarge','draw-enlarge');
    launch.setAttribute('aria-haspopup','dialog');
    sort.after(launch);
    const dialog=document.createElement('dialog');
    dialog.id='draw-screen';
    dialog.dir=state.locale==='ar'?'rtl':'ltr';
    dialog.dataset.clarityMask='true';
    dialog.setAttribute('aria-labelledby','draw-screen-title');
    const head=document.createElement('header'), title=document.createElement('h2');
    title.id='draw-screen-title';title.dir='auto';
    const close=button('closeView','draw-screen-close');
    head.append(title,close);
    const board=document.createElement('ol'),footer=document.createElement('footer');
    const previous=button('previousPage','draw-screen-prev'),next=button('nextPage','draw-screen-next');
    const page=document.createElement('output');
    page.dir='ltr';page.setAttribute('aria-live','polite');
    footer.append(previous,page,next);
    dialog.append(head,board,footer);
    document.body.append(dialog);
    let labels=[],offset=0;
    const perPage=12;
    function show(start){
      offset=start;
      const slice=labels.slice(start,start+perPage);
      previous.disabled=start===0;next.disabled=start+perPage>=labels.length;
      page.textContent=(start/perPage+1)+' / '+Math.ceil(labels.length/perPage);
      board.replaceChildren();
      board.start=start+1;
      board.style.setProperty('--columns',slice.length===1?1:slice.length<=4?2:slice.length<=9?3:4);
      const len=Math.max(...slice.map(s=>s.length));
      board.className=(len>6?'words ':len>3?'codes ':'')+(slice.length===1?'solo':'');
      for(const label of slice){
        const item=document.createElement('li'),value=document.createElement('bdi');
        value.textContent=label;item.append(value);board.append(item);
      }
      board.scrollTop=0;
    }
    launch.onclick=()=>{
      if(state.drawing||!state.currentResult.length)return;
      // Use only public labels. Never read the private ticket/name lookup.
      labels=orderedResults(state.currentResult).map(item=>item.label);
      title.textContent=state.currentPrize||t('resultTitle');
      footer.hidden=labels.length<=perPage;
      show(ui.pageOffset);
      dialog.showModal();
    };
    previous.onclick=()=>{if(offset)show(offset-perPage)};
    next.onclick=()=>{if(offset+perPage<labels.length)show(offset+perPage)};
    close.onclick=()=>dialog.close();
    dialog.onclose=()=>{labels=[];board.replaceChildren();title.textContent=''};
    dialog.onkeydown=e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();
      ((e.key==='ArrowLeft')===(dialog.dir==='rtl')?next:previous).click();
    };
  }

  function setupRoundView(){
    const dialog=document.createElement('dialog');
    dialog.id='draw-round';
    dialog.dir=state.locale==='ar'?'rtl':'ltr';
    dialog.dataset.clarityMask='true';
    dialog.setAttribute('aria-labelledby','draw-round-title');
    const title=document.createElement('h2'),info=document.createElement('p');
    title.id='draw-round-title';
    const list=document.createElement('textarea');
    list.readOnly=true;
    list.dir='auto';
    list.setAttribute('aria-labelledby',title.id);
    const actions=document.createElement('div');
    const close=document.createElement('button'),copy=document.createElement('button');
    close.autofocus=true;
    close.type=copy.type='button';
    close.textContent=t('closeView');copy.textContent=t('copyColumn');
    const status=document.createElement('p');
    status.setAttribute('role','status');
    const exact=matchOption('draw-round-exact');
    const search=document.createElement('input'),hits=document.createElement('output');
    search.type='search';search.id='draw-round-find';search.dir='auto';
    search.spellcheck=false;search.autocomplete='off';
    hits.setAttribute('for',search.id);hits.dir='ltr';
    let shown=[],revision=0;
    function updateResults(){
      if(!round)return;
      revision++;
      const term=search.value.trim(),label=roundText[state.locale]||roundText.en;
      exact.label.hidden=!term;
      if(!term)exact.box.checked=false;
      shown=term?round.results.filter(ticketFilter(term,exact.box.checked)):round.results;
      const count=shown.length.toLocaleString(state.locale);
      status.textContent=shown.length?'':label[2];
      hits.hidden=search.hidden;
      hits.textContent=count+' / '+round.results.length.toLocaleString(state.locale);
      list.value=shown.join('\n');
      list.scrollTop=0;
      copy.disabled=!shown.length;
      copy.textContent=t('copyColumn')+(term?' ('+count+')':'');
    }
    search.oninput=exact.box.onchange=updateResults;
    search.onkeydown=e=>{
      if(e.key==='Escape'&&search.value){e.preventDefault();search.value='';updateResults()}
    };
    actions.append(close,copy);
    dialog.append(title,info,search,exact.label,hits,list,status,actions);
    document.body.append(dialog);
    let round;
    close.onclick=()=>dialog.close();
    dialog.onclose=()=>{
      if(dialog.open)return;
      round=null;shown=[];revision++;search.value=hits.textContent='';
      title.textContent=info.textContent=status.textContent=list.value='';
    };
    copy.onclick=async()=>{
      const active=round;
      if(!active||!shown.length)return;
      const text=columnText(shown),request=++revision;
      try{
        await navigator.clipboard.writeText(text);
        if(dialog.open&&round===active&&revision===request)status.textContent=t('copied');
      }catch{
        if(!dialog.open||round!==active||revision!==request)return;
        status.textContent=t('copyPrompt');
        list.value=text;
        list.focus();list.select();
      }
    };
    ui.openRound=index=>{
      if(state.drawing||dialog.open||!state.history[index])return;
      // Keep the private ticket directory out of the shared view.
      round=state.history[index];
      title.textContent=t('historyTitle')+' '+round.draw;
      info.textContent=[round.prize,round.time,t('labelDrawCount')+' '+round.results.length].filter(Boolean).join(' · ');
      status.textContent='';
      search.hidden=round.results.length<=10;
      search.placeholder=(roundText[state.locale]||roundText.en)[3];
      search.setAttribute('aria-label',search.placeholder);
      const outer=roundSearch.value.trim();
      exact.box.checked=logExact.box.checked;
      search.value=!search.hidden&&outer&&round.results.some(ticketFilter(outer,exact.box.checked))?outer:'';
      updateResults();
      dialog.showModal();
      close.focus();
      list.scrollTop=0;
    };
  }

  function setupDrawFeedback(){
    const note=ui.problem=document.createElement('div');
    note.id='draw-problem';note.hidden=true;
    const message=ui.problemText=document.createElement('span');
    message.id='draw-issue';message.setAttribute('role','status');
    const fix=ui.adjust=document.createElement('button');
    fix.type='button';
    fix.onclick=()=>{
      if(state.drawing||state.prizes||!state.availableIds.length)return;
      const input=state.mode==='basic'?ui.inpDrawBasic:ui.inpDrawCustom;
      input.value=String(Math.min(10000,state.availableIds.length));
      refreshCount();
      input.focus({preventScroll:true});
    };
    note.append(message,fix);
    ui.tabCustom.after(note);
    for(const field of [ui.inpFirst,ui.inpTotal,ui.inpDrawBasic,ui.inpDrawCustom]){
      field.setAttribute('aria-describedby','draw-issue');
    }
  }

  function setupDraw() {
    const grid = document.getElementById('lotto-controls-panel').parentNode;
    grid.classList.add('rp-lotto-grid');
    // The launch controls belong next to the draw, even when there is a long
    // list of prizes or winners. Keep one tab stop per action at each width.
    const launch=document.createElement('div');
    launch.id='rp-draw-launch';
    launch.append(ui.btnDraw,ui.btnDrawMobile,ui.btnQuick);
    document.getElementById('lotto-stage-panel').prepend(launch);
    ui.btnReset.after(document.getElementById('lotto-mobile-actions'));
    for (const [id, icon] of [['btn-reset','rotate-ccw'],['btn-quick-draw','wand-sparkles'],['btn-export','download']]) {
      document.querySelector('#' + id + ' iconify-icon')?.replaceWith(window.RLTUtils.drawIcon(icon));
    }
    document.querySelector('#lotto-results-panel h2 iconify-icon')?.replaceWith(window.RLTUtils.drawIcon('history'));
    const header = document.createElement('div');
    header.className = 'rp-slots-header';
    header.innerHTML = '<h2 id="label-result-title"></h2><button type="button" id="btn-copy"><span id="label-btn-copy"></span></button>';
    const column=ui.btnColumn=document.createElement('button');
    column.type='button';column.id='draw-copy-column';column.textContent=t('copyColumn');
    header.append(column);
    const manual=ui.manual=document.createElement('textarea');
    manual.hidden=true;manual.readOnly=true;manual.dir='auto';manual.id='draw-copy-manual';
    manual.dataset.clarityMask='true';manual.setAttribute('aria-label',t('copyPrompt'));
    const message=ui.copyMessage=document.createElement('span');
    message.setAttribute('role','status');message.id='draw-copy-feedback';
    ui.resultSlots.before(header,message,manual);
    const sort = document.createElement('div');
    sort.className = 'rp-draw-actions';
    sort.innerHTML = '<button type="button" id="sort-order"></button><button type="button" id="sort-asc"></button>';
    ui.resultSlots.after(sort);
    setupResultView(sort);
    setupRoundView();
    setupDrawFeedback();
    ui.btnSortOrder = sort.firstElementChild;
    ui.btnSortAsc = sort.lastElementChild;
    ui.btnCopy = document.getElementById('btn-copy');
    ui.resultSlots.setAttribute('aria-live', 'polite');
    ui.statusBanner.setAttribute('role', 'status');
    ui.remaining = document.createElement('output');
    ui.remaining.id = 'rp-remaining';
    ui.btnReset.before(ui.remaining);
    ui.btnReset.append(document.createElement('span'));
    ui.btnReset.lastElementChild.id = 'label-btn-reset';
    for (const [input, id] of [[ui.inpTotal,'label-total-balls'],[ui.inpDrawBasic,'label-draw-count'],
      [ui.inpCustomList,'tab-btn-custom'],[ui.inpDrawCustom,'label-custom-draw-count'],[ui.sliderSpeed,'label-speed']]) {
      input.setAttribute('aria-labelledby', id);
    }
  }

  function t(key) {
    const pack = i18n[state.locale] || i18n.en;
    return pack[key] || i18n.en[key] || i18n.ko[key] || key;
  }

  function getLocaleLabel(locale) {
    const row = localeNames[locale];
    if (!row) return locale;
    return `${row.native} (${row.en})`;
  }

  function getLocaleFlagUrl(locale) {
    const row = localeNames[locale];
    const code = row && row.flag ? row.flag : "us";
    return `https://flagcdn.com/w20/${code}.png`;
  }

  function getFooterContactLabel(locale) {
    const labels = {
      ko: '문의하기',
      en: 'Contact',
      ja: 'お問い合わせ',
      'zh-cn': '联系',
      'zh-tw': '聯絡',
      es: 'Contacto',
      fr: 'Contact',
      de: 'Kontakt',
      'pt-br': 'Contato',
      hi: 'संपर्क',
      ar: 'تواصل',
      ru: 'Контакты',
      id: 'Kontak',
      tr: 'İletişim',
      it: 'Contatti',
      vi: 'Liên hệ',
      th: 'ติดต่อ',
      nl: 'Contact'
    };
    return labels[locale] || labels.en;
  }

  function renderLanguageList(query, listEl) {
    if (!listEl) return;
    const q = String(query || "").trim().toLowerCase();
    const filtered = LANG_OPTIONS.filter((code) => {
      if (!q) return true;
      const row = localeNames[code];
      const haystack = `${code} ${row.native} ${row.en}`.toLowerCase();
      return haystack.includes(q);
    });
    listEl.innerHTML = filtered.map((code) => {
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

  function openLangMenu(menuEl, searchEl, listEl) {
    if (!menuEl) return;
    menuEl.classList.remove("hidden");
    renderLanguageList(searchEl ? searchEl.value : '', listEl);
    if (searchEl) window.setTimeout(() => searchEl.focus(), 0);
  }

  function closeLangMenu(menuEl) {
    if (!menuEl) return;
    menuEl.classList.add("hidden");
  }

  function closeAllLangMenus() {
    closeLangMenu(ui.langMenu);
    closeLangMenu(ui.langMenuMobile);
  }

  function selectLocale(locale) {
    if (!LANG_SET.has(locale)) return;
    state.locale = locale;
    try { localStorage.setItem('rlt-lang', locale); } catch (e) {}
    try {
      const url = new URL(window.location.href);
      const currentToolMatch = url.pathname.match(/^\/(?:(ko|en|ja|zh-cn|zh-tw|es|fr|de|pt-br|hi|ar|ru|id|tr|it|vi|th|nl)\/)?(roulette|luckydraw|ladder|coinflip|dice)\/?$/i);
      if (currentToolMatch) {
        const tool = currentToolMatch[2].toLowerCase();
        const nextPath = locale === 'ko' ? `/${tool}/` : `/${locale}/${tool}/`;
        window.location.assign(`${nextPath}${url.hash}`);
        return;
      } else {
        if (locale === 'ko') url.searchParams.delete('lang');
        else url.searchParams.set('lang', locale);
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch (e) {}
    applyI18n();
    closeAllLangMenus();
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

  function setText(id, key) {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key);
  }

  const numberHeading = document.getElementById('hero-title').textContent;
  function applyI18n() {
    document.documentElement.lang = state.locale;


    setText('nav-spin', 'navSpin');
    setText('nav-lotto', 'navLotto');
    setText('nav-history', 'navHistory');
    setText('nav-coin', 'navCoin');
    setText('nav-dice', 'navDice');
    setText('nav-guide', 'navGuide');
    setText('tab-btn-basic', 'tabBasic');
    setText('tab-btn-custom', 'tabCustom');
    setText('label-total-balls', 'labelTotalBalls');
    setText('label-draw-count', 'labelDrawCount');
    setText('label-custom-draw-count', 'labelCustomDrawCount');
    if (ui.inpCustomList) ui.inpCustomList.placeholder = t('customPlaceholder');
    setText('label-sound', 'labelSound');
    setText('label-speed', 'labelSpeed');
    setText('label-btn-quick', 'btnQuick');
    setText('label-btn-draw', 'btnDraw');
    setText('label-btn-draw-mobile', 'btnDraw');
    const [reset] = drawLabels[state.locale] || drawLabels.en;
    document.getElementById('label-btn-reset').textContent = reset;
    if (ui.btnResetMobile) document.getElementById('label-btn-reset-mobile').textContent = reset;
    setText('label-result-title', 'resultTitle');
    setText('sort-order', 'sortOrder');
    setText('sort-asc', 'sortAsc');
    setText('label-btn-copy', 'btnCopy');
    setText('label-history-title', 'historyTitle');
    setText('label-btn-export', 'btnExport');
    setText('guide-title', 'guideTitle');
    setText('faq1-q', 'faq1Q');
    setText('faq1-a', 'faq1A');
    setText('faq2-q', 'faq2Q');
    setText('faq2-a', 'faq2A');
    setText('faq3-q', 'faq3Q');
    setText('faq3-a', 'faq3A');
    setText('faq4-q', 'faq4Q');
    setText('faq4-a', 'faq4A');
    setText('footer-terms', 'footerTerms');
    setText('footer-privacy', 'footerPrivacy');
    if (document.getElementById('footer-terms')) document.getElementById('footer-terms').textContent = t('footerTerms');
    if (document.getElementById('footer-privacy')) document.getElementById('footer-privacy').textContent = t('footerPrivacy');
    if (ui.footerContact) ui.footerContact.textContent = getFooterContactLabel(state.locale);
    ui.statusBanner.textContent = t('statusReady');
    ui.fullscreenLabel.textContent = document.fullscreenElement ? t('fullscreenExit') : t('fullscreen');
    if (ui.fullscreenHintText) ui.fullscreenHintText.textContent = t('fullscreenHint');
    const localeUi = localeUiLabels[state.locale] || localeUiLabels.en;
    ui.langButtonLabel.textContent = localeUi.button;
    ui.langSearch.placeholder = localeUi.search;
    if (ui.langSearchMobile) ui.langSearchMobile.placeholder = localeUi.search;
    if (ui.langTrigger) ui.langTrigger.setAttribute('aria-label', localeUi.aria);
    if (ui.langTriggerMobile) ui.langTriggerMobile.setAttribute('aria-label', localeUi.aria);
    ui.langCurrentFlag.src = getLocaleFlagUrl(state.locale);
    ui.langCurrentFlag.alt = (localeNames[state.locale] && localeNames[state.locale].native) || state.locale;
    if (ui.langCurrentFlagMobile) {
      ui.langCurrentFlagMobile.src = getLocaleFlagUrl(state.locale);
      ui.langCurrentFlagMobile.alt = (localeNames[state.locale] && localeNames[state.locale].native) || state.locale;
    }
    renderLanguageList(ui.langSearch.value, ui.langList);
    if (ui.langListMobile) renderLanguageList(ui.langSearchMobile ? ui.langSearchMobile.value : '', ui.langListMobile);
    syncLangLinks();

    updateSpeedLabel();
    renderHistory();
    renderSlots(state.currentResult);
    applyModeHeading();
    updateCustomHint();
  }

  function applyModeHeading() {
    const titleEl = document.getElementById('hero-title');
    if (!titleEl) return;
    titleEl.textContent = state.mode === 'custom' ? t('heroTitleCustom') : numberHeading;
  }

  function updateCustomHint() {
    if (!ui.customHint) return;
    const showHint = state.locale === 'en' && state.mode === 'basic';
    ui.customHint.classList.toggle('hidden', !showHint);
  }

  function updateSpeedLabel() {
    ui.labelSpeedVal.textContent = t(`speed${ui.sliderSpeed.value}`);
  }

  function showFullscreenHint() {
    if (!ui.fullscreenHint) return;
    ui.fullscreenHint.classList.remove('hidden');
    clearTimeout(state.fullscreenHintTimer);
    state.fullscreenHintTimer = setTimeout(() => {
      ui.fullscreenHint.classList.add('hidden');
    }, 4200);
  }

  class Ball {
    constructor(id, label, radius) {
      this.id = id;
      this.label = String(label);
      this.r = radius;
      const theta = id * 2.39996323;
      const dist = Math.min(RADIUS - radius, Math.sqrt(id + 0.5) * radius * 1.38);
      this.x = CX + dist * Math.cos(theta);
      this.y = CY + dist * Math.sin(theta);
      this.vx = (Math.random() - 0.5) * 4;
      this.vy = (Math.random() - 0.5) * 4;
      this.state = 'mixing';
      this.color = ballColors[id % ballColors.length];
    }

    update() {
      if (this.state === 'drawn') return;

      if (this.state === 'suction') {
        const tx = CX;
        const ty = CY - RADIUS - 20;
        this.vx = (tx - this.x) * 0.09;
        this.vy = (ty - this.y) * 0.09;
        this.x += this.vx;
        this.y += this.vy;
        if (this.y < ty + 26) this.state = 'drawn';
        return;
      }

      this.vy += 0.25;
      if (this.y > CY + 40 && Math.abs(this.x - CX) < 110) {
        this.vy -= Math.random() * 1.2 + 0.5;
        this.vx += (Math.random() - 0.5) * 0.8;
      }

      this.vx *= 0.99;
      this.vy *= 0.99;
      this.x += this.vx;
      this.y += this.vy;

      const dx = this.x - CX;
      const dy = this.y - CY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > RADIUS - this.r) {
        const nx = dx / dist;
        const ny = dy / dist;
        this.x = CX + nx * (RADIUS - this.r);
        this.y = CY + ny * (RADIUS - this.r);
        const dot = this.vx * nx + this.vy * ny;
        this.vx = (this.vx - 2 * dot * nx) * 0.8;
        this.vy = (this.vy - 2 * dot * ny) * 0.8;
      }
    }

    draw(context) {
      if (this.state === 'drawn') return;
      context.beginPath();
      context.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      context.fillStyle = this.color;
      context.fill();
      context.strokeStyle = 'rgba(255,255,255,0.9)';
      context.lineWidth = 2;
      context.stroke();
      context.fillStyle = '#182239';
      context.font = `bold ${this.r * 0.88}px Pretendard, system-ui, sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      // When only part of a large drum fits, don't suggest only those tickets can win.
      if(state.availableIds.length<=160 && this.label.length<=6)context.fillText(this.label, this.x, this.y + 1, this.r * 1.65);
    }
  }

  function resolveCollisions() {
    for (let i = 0; i < state.balls.length; i++) {
      const a = state.balls[i];
      if (a.state !== 'mixing') continue;
      for (let j = i + 1; j < state.balls.length; j++) {
        const b = state.balls[j];
        if (b.state !== 'mixing') continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const min = a.r + b.r;
        if (dist > 0 && dist < min) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (min - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          a.vx -= nx * 0.3;
          a.vy -= ny * 0.3;
          b.vx += nx * 0.3;
          b.vy += ny * 0.3;
        }
      }
    }
  }

  // Pause only the decorative drum. The draw and its timers are independent.
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let drumVisible=true;
  function loop() {
    state.raf=null;
    if(!drumVisible||document.hidden)return;
    ctx.clearRect(0,0,600,600);
    const moving=state.balls.length>0&&!reducedMotion.matches;
    if(moving){
      for(const ball of state.balls)ball.update();
      resolveCollisions();
    }
    for(const ball of state.balls)ball.draw(ctx);
    if(moving)state.raf=requestAnimationFrame(loop);
  }
  function refreshDrum(){
    cancelAnimationFrame(state.raf);
    loop();
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      const visible=entries[entries.length-1].isIntersecting;
      if(visible===drumVisible)return;
      drumVisible=visible;
      refreshDrum();
    });
    observer.observe(ui.canvas);
  }
  document.addEventListener('visibilitychange',refreshDrum);
  reducedMotion.addEventListener?.('change',refreshDrum);

  function pickNextBallId(available) {
    if (!available.length) return null;
    if(window.PickTickets&&Random.index)return window.PickTickets.take(available,Random.index(available.length));
    const id=Random.choice(available);
    available.splice(available.indexOf(id),1);
    return id;
  }

  function initEngine(pool) {
    cancelAnimationFrame(state.raf);
    const r = getBallRadius(state.availableIds.length);
    // Large custom lists still draw from the complete pool. Bound canvas work only.
    state.balls = state.availableIds.slice(0, 160).map(id => new Ball(id, pool[id], r));
    loop();
  }

  function customPool(){
    const rows = window.RPickPaste ? RPickPaste.entries(ui.inpCustomList) : parseEntries(ui.inpCustomList.value, {allowDuplicates:true});
    const unique = Array.from(new Set(rows)),note=document.getElementById('ticket-unique');
    if(note){
      note.hidden=rows.length===unique.length;
      note.querySelector('b').textContent=unique.length+' / '+rows.length;
    }
    return unique;
  }

  function eligibleIds(){
    const used=state.used[state.mode];
    if(window.PickDrawFile)return window.PickDrawFile.eligible(state.pool,used);
    return state.pool.flatMap((name,i)=>used.has(name)?[]:[i]);
  }

  function syncCustomPoolSmooth() {
    if(state.prizes||state.drawing||state.directory)return;
    state.currentPrize='';
    state.pool=customPool();
    state.availableIds=eligibleIds();
    state.currentResult=[];
    const radius=getBallRadius(state.availableIds.length);
    const oldByLabel=new Map(state.balls.map(b=>[b.label,b]));
    state.balls=state.availableIds.slice(0,160).map(id=>{
      const label=state.pool[id],existing=oldByLabel.get(label);
      if(!existing)return new Ball(id,label,radius);
      existing.id=id;
      existing.color=ballColors[id%ballColors.length];
      existing.r=radius;
      return existing;
    });
    renderSlots([]);
    if(!state.raf)loop();
  }

  const undoResetLabels={
    "ko": "초기화 취소",
    "en": "Undo reset",
    "ja": "リセットを取り消す",
    "zh-cn": "撤销重置",
    "zh-tw": "復原重設",
    "es": "Deshacer reinicio",
    "fr": "Annuler la remise à zéro",
    "de": "Zurücksetzen rückgängig machen",
    "pt-br": "Desfazer reinício",
    "hi": "रीसेट वापस लें",
    "ar": "التراجع عن إعادة الضبط",
    "ru": "Отменить сброс",
    "id": "Batalkan reset",
    "tr": "Sıfırlamayı geri al",
    "it": "Annulla ripristino",
    "vi": "Hoàn tác đặt lại",
    "th": "เลิกทำการรีเซ็ต",
    "nl": "Reset ongedaan maken"
  };
  // A reset is reversible only for this exact pool and only before a new draw.
  // File loads, edits and mode changes all replace the pool array.
  let resetPoint=null;
  function resetLabel(){
    if(resetPoint&&(state.pool!==resetPoint.pool||state.mode!==resetPoint.mode||
        state.prizes||state.drawing))resetPoint=null;
    const label=resetPoint?undoResetLabels[state.locale]:(drawLabels[state.locale]||drawLabels.en)[0];
    for(const id of ['label-btn-reset','label-btn-reset-mobile']){
      const node=document.getElementById(id);
      if(node&&node.textContent!==label)node.textContent=label;
    }
  }
  function resetPool(){
    if(state.prizes||state.drawing)return;
    resetLabel();
    if(resetPoint){
      const {used,result,prize,order}=resetPoint;
      resetPoint=null;
      state.used[state.mode]=used;
      state.availableIds=eligibleIds();
      state.currentResult=result;
      state.currentPrize=prize;
      state.sortMode=order;
      renderSlots(result);
      initEngine(state.pool);
      return;
    }
    const used=state.used[state.mode];
    const saved={mode:state.mode,used,result:state.currentResult,
      prize:state.currentPrize,order:state.sortMode};
    state.used[state.mode]=new Set();
    preparePool();
    if(used.size){
      resetPoint={...saved,pool:state.pool};
      resetLabel();
    }
  }
  // Keep numeric identity separate from the printed width of a ticket.
  function readRange(first, last) {
    const normalize = s => s.trim().replace(/[０-９٠-٩۰-۹०-९๐-๙]/g, ch => {
      const code = ch.charCodeAt(0);
      return String(code - [0xff10,0x0e50,0x0966,0x06f0,0x0660].find(n => code >= n));
    });
    const a = normalize(first), b = normalize(last);
    if (!/^\d{1,6}$/.test(a) || !/^\d{1,6}$/.test(b)) return {error:'rangeDigits'};
    const from = Number(a), to = Number(b), size = to - from + 1;
    if (size <= 0) return {error:'rangeOrder'};
    if (size > 10000) return {error:'rangeLimit'};
    const width = Math.max(a.startsWith('0') ? a.length : 1, b.startsWith('0') ? b.length : 1);
    return {pool:Array.from({length:size}, (_,i) => String(from+i).padStart(width,'0'))};
  }

  function preparePool() {
    if(state.prizes||state.drawing)return;
    state.currentPrize='';
    state.pool = [];
    if (state.mode === 'basic') {
      const range = readRange(ui.inpFirst.value,ui.inpTotal.value);
      state.rangeError=range.error;
      state.pool=range.pool||[];
      // Changing only the printed width must not put a winner back into the drum.
      if(state.pool.length && state.used.basic.size){
        const width=state.pool[0].startsWith('0')?state.pool[0].length:1;
        state.used.basic=new Set(Array.from(state.used.basic,n=>String(Number(n)).padStart(width,'0')));
      }
    } else {
      state.pool = customPool();
    }
    state.availableIds = eligibleIds();
    state.currentResult = [];
    renderSlots([]);
    initEngine(state.pool);
  }

  function switchTab(mode) {
    if (state.prizes || state.drawing || state.directory && mode!=='custom' || (state.mode === mode && ui.tabBasicBtn.hasAttribute('aria-pressed'))) return;
    showMode(mode);
    preparePool();
  }

  function showMode(mode){
    state.mode = mode;
    ui.tabBasicBtn.setAttribute('aria-pressed', String(mode === 'basic'));
    ui.tabCustomBtn.setAttribute('aria-pressed', String(mode === 'custom'));
    if (mode === 'basic') {
      ui.tabBasic.classList.add('active');
      ui.tabCustom.classList.remove('active');
      ui.tabBasicBtn.className = 'flex-1 py-2.5 text-xs font-semibold rounded-xl bg-white shadow-sm text-slate-900 border border-slate-200/60';
      ui.tabCustomBtn.className = 'flex-1 py-2.5 text-xs font-medium rounded-xl text-slate-500 hover:text-slate-900';
    } else {
      ui.tabCustom.classList.add('active');
      ui.tabBasic.classList.remove('active');
      ui.tabCustomBtn.className = 'flex-1 py-2.5 text-xs font-semibold rounded-xl bg-white shadow-sm text-slate-900 border border-slate-200/60';
      ui.tabBasicBtn.className = 'flex-1 py-2.5 text-xs font-medium rounded-xl text-slate-500 hover:text-slate-900';
    }
    applyModeHeading();
    updateCustomHint();
  }

  function readSession(){
    const {mode,pool,directory,history,prizes}=state;
    const basic=mode==='basic';
    const count=Number(ui.prizes?.regularCount?.(basic)??(basic?ui.inpDrawBasic:ui.inpDrawCustom).value);
    const drawCount=Number.isSafeInteger(count)&&count>=1&&count<=10000?count:1;
    return {mode,pool,used:state.used[mode],directory,history,lastDraw:state.lastDraw,prizes,drawCount,
      order:state.sortMode,speed:Number(ui.sliderSpeed.value),prize:state.currentPrize,
      last:state.currentResult.map(item=>item.label),customPresent:!!ui.inpCustomList.value.trim()};
  }

  function restoreSession(data){
    if(state.drawing)return;
    const {directory,used,availableIds,currentResult}=window.PickDrawFile.recover(data);
    const basic=data.mode==='basic';
    state.prizes=null;
    state.directory=null;
    ui.prizes?.update();
    // Files store just the active pool. Clear any stale values on the other tab.
    ui.inpFirst.value=basic?data.pool[0]:ui.inpFirst.defaultValue;
    ui.inpTotal.value=basic?data.pool.at(-1):ui.inpTotal.defaultValue;
    state.rangeError=null;
    ui.inpDrawBasic.value=basic?String(data.drawCount):ui.inpDrawBasic.defaultValue;
    ui.inpDrawCustom.value=basic?ui.inpDrawCustom.defaultValue:String(data.drawCount);
    const custom=basic?[]:data.pool;
    if(window.RPickPaste)window.RPickPaste.replace(ui.inpCustomList,custom);
    else ui.inpCustomList.value=custom.join('\n');
    ui.inpCustomList.scrollTop=0;
    const note=document.getElementById('ticket-unique');
    if(note)note.hidden=true;
    ui.sliderSpeed.value=String(data.speed);
    updateSpeedLabel();
    state.used={basic:new Set(),custom:new Set()};
    state.used[data.mode]=used;
    Object.assign(state,{pool:data.pool,availableIds,directory,
      history:data.history.map((item,i)=>({...item,draw:item.draw??i+1})),
      lastDraw:data.lastDraw??data.history.at(-1)?.draw??data.history.length,
      currentResult,currentPrize:data.prize,prizes:data.prizes,sortMode:data.order,quickMode:false});
    showMode(data.mode);
    renderHistory();
    renderSlots(state.currentResult);
    initEngine(state.pool);
  }

  function getDrawCount() {
    if(state.prizes)return state.prizes[0]?.count||0;
    const input = state.mode === 'basic' ? ui.inpDrawBasic : ui.inpDrawCustom;
    const val = Number(input.value);
    return input.validity.valid && Number.isSafeInteger(val) && val >= 1 ? val : 0;
  }

  function matchesRange(button) {
    return ui.inpFirst.value==='1' && ui.inpTotal.value===button.dataset.pool &&
      ui.inpDrawBasic.validity.valid&&Number(ui.inpDrawBasic.value)===Number(button.dataset.picks);
  }
  function rangeLocked() {
    return state.mode!=='basic'||state.drawing||!!state.prizes||!!state.directory;
  }
  function syncRanges() {
    for(const button of ui.quickRanges) {
      button.disabled=rangeLocked();
      button.setAttribute('aria-pressed',String(matchesRange(button)));
    }
  }
  function chooseRange(button) {
    if(rangeLocked()||matchesRange(button))return;
    ui.inpFirst.value='1';
    ui.inpTotal.value=button.dataset.pool;
    ui.inpDrawBasic.value=button.dataset.picks;
    // Just like typing the numbers, a preset must keep prior winners excluded.
    preparePool();
  }

  function updateAvailability() {
    resetLabel();
    syncRanges();
    for(const input of [ui.inpFirst,ui.inpTotal])input.toggleAttribute('data-wide',input.value.trim().length>=6);
    const [, remaining] = drawLabels[state.locale] || drawLabels.en;
    const count = getDrawCount();
    const left = state.availableIds.length;
    const finished=state.prizes?.length===0;
    const basic=state.mode==='basic';
    const rangeError=basic&&state.rangeError;
    const limit=Math.min(left,10000);
    const invalid=!!left&&(!count||count>limit);
    const exhausted=!!state.pool.length&&!left;
    const error=finished?'':rangeError?t(rangeError):
      exhausted?t('exhausted'):invalid?remaining+' '+left+' · '+t(basic?'labelDrawCount':'labelCustomDrawCount')+' 1–'+limit:'';
    ui.inpFirst.disabled=rangeLocked();
    ui.btnColumn.hidden=state.drawing||state.currentResult.length<2;
    ui.enlarge.hidden=!state.currentResult.length||state.drawing;
    ui.problem.hidden=!error||state.drawing;
    if(ui.problemText.textContent!==error)ui.problemText.textContent=error;
    ui.adjust.hidden=!invalid||!!state.prizes;
    ui.adjust.textContent=t('adjustCount').replace('{n}',String(limit));
    for(const input of [ui.inpFirst,ui.inpTotal])input.setAttribute('aria-invalid',String(!!rangeError));
    ui.inpDrawBasic.setAttribute('aria-invalid',String(basic&&invalid));
    ui.inpDrawCustom.setAttribute('aria-invalid',String(!basic&&invalid));
    ui.syncCounts?.forEach(sync=>sync());
    ui.remaining.textContent = remaining + ' ' + left + ' / ' + state.pool.length;
    ui.statusBanner.textContent = state.drawing ? t('statusDrawing') : '';
    for (const button of [ui.btnDraw, ui.btnDrawMobile]) {
      if (button) button.disabled = state.drawing || finished || !left || !!error;
    }
    ui.btnQuick.disabled=state.drawing?state.quickMode:finished||!left||!!error;
    document.getElementById('label-btn-quick').textContent=state.drawing&&ui.skipLabel?ui.skipLabel:t('btnQuick');
    for (const button of [ui.btnCopy, ui.btnSortOrder, ui.btnSortAsc]) button.disabled = state.drawing || !state.currentResult.length;
    for (const button of [ui.tabBasicBtn, ui.tabCustomBtn, ui.sliderSpeed]) button.disabled = state.drawing;
    ui.prizes?.update();
    ui.directory?.update();
    ui.files?.lock(state.drawing);
    const keep=document.getElementById('draw-file-hint');
    if(keep)keep.hidden=!!state.prizes||!left||state.mode==='basic'||!state.used.custom.size;
  }

  function getResultBallVisual(id) {
    return { background: ballColors[id % ballColors.length], color: '#182239' };
  }

  function createResultBallNode(item) {
    const node = document.createElement('div');
    if (!item) {
      node.className = 'result-ball empty';
      node.setAttribute('aria-hidden','true');
      return node;
    }
    const visual = getResultBallVisual(item.id);
    node.className = 'result-ball';
    node.style.background = visual.background;
    node.style.color = visual.color;
    node.textContent = item.label;
    node.title = item.label;
    return node;
  }

  async function animateResultTransfer(item, speed) {
    if (!ui.machineWrap || !ui.resultSlots) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = ui.resultSlots.querySelector('.result-ball.empty');
    if (!target) return;
    const bottom=target.getBoundingClientRect().bottom-ui.resultSlots.getBoundingClientRect().bottom;
    if(bottom>0)ui.resultSlots.scrollTop+=bottom+4;

    const machineRect = ui.machineWrap.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (!machineRect.width || !targetRect.width) return;

    const startX = machineRect.left + (CX / 600) * machineRect.width;
    const startY = machineRect.top + ((CY - RADIUS - 20) / 600) * machineRect.height;
    const endX = targetRect.left + targetRect.width / 2;
    const endY = targetRect.top + targetRect.height / 2;

    const visual = getResultBallVisual(item.id);
    const fly = document.createElement('div');
    fly.className = 'draw-fly-ball';
    fly.style.left = `${startX}px`;
    fly.style.top = `${startY}px`;
    fly.style.background = visual.background;
    fly.style.color = visual.color;
    fly.textContent = item.label;
    document.body.appendChild(fly);

    const duration = speed === 1 ? 820 : (speed === 2 ? 620 : 460);
    const peak = Math.max(30, Math.min(96, Math.abs(endY - startY) * 0.38));
    const curve = (Math.random() * 18 + 10) * (Math.random() < 0.5 ? -1 : 1);
    const rotateStart = (Math.random() * 22 - 11);

    await new Promise((resolve) => {
      const started = performance.now();
      const tick = (now) => {
        if(state.quickMode){fly.remove();resolve();return}
        const progress = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const sideDrift = Math.sin(Math.PI * eased) * curve;
        const x = startX + (endX - startX) * eased + sideDrift;
        const y = startY + (endY - startY) * eased - Math.sin(Math.PI * eased) * peak;
        const scale = 1.16 - eased * 0.22 + Math.sin(Math.PI * eased) * 0.04;
        const rot = rotateStart * (1 - eased) + 5 * eased;

        fly.style.left = `${x}px`;
        fly.style.top = `${y}px`;
        fly.style.transform = `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`;
        fly.style.boxShadow = `inset 0 -2px 6px rgba(15,23,42,0.08), 0 ${10 + (1 - eased) * 6}px ${18 + (1 - eased) * 8}px rgba(15,23,42,0.2)`;
        fly.style.opacity = progress > 0.8 ? String((1 - progress) / 0.2) : '1';

        if (progress < 1) {
          requestAnimationFrame(tick);
          return;
        }

        const ring = document.createElement('div');
        ring.className = 'draw-land-ring';
        ring.style.left = `${endX}px`;
        ring.style.top = `${endY}px`;
        document.body.appendChild(ring);
        setTimeout(() => ring.remove(), 380);

        fly.remove();
        resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  function orderedResults(results) {
    if (state.sortMode !== 'asc' || state.drawing) return results;
    const collator = new Intl.Collator(state.locale, { numeric: true });
    return [...results].sort((a, b) => collator.compare(a.label, b.label));
  }

  function refreshCount(){
    if(state.currentResult.length)updateAvailability();
    else renderSlots([]);
  }

  function renderSlots(results) {
    resetCopy();
    const list = orderedResults(results);
    const slots = list.length && !state.drawing ? list.length : Math.min(getDrawCount(), state.availableIds.length, 100);
    // A set of short codes (including 007) fits in one row on a phone.
    // Use the full pool so the animation and the finished draw use the same
    // slot geometry. A single longer label keeps the normal text list.
    const custom = state.mode === 'custom' || state.pool.at(-1)?.length>3;
    const shortCode = value => /^\d{1,3}$/.test(value);
    const compact = custom && state.pool.length > 0 && state.pool.every(shortCode)
      && list.every(item => shortCode(item.label));
    ui.resultSlots.classList.toggle('rp-list-slots', custom);
    ui.resultSlots.classList.toggle('rp-code-slots', compact);
    ui.resultSlots.classList.toggle('rp-number-slots', custom && state.mode==='basic');
    ui.btnSortOrder.setAttribute('aria-pressed', String(state.sortMode === 'order'));
    ui.btnSortAsc.setAttribute('aria-pressed', String(state.sortMode === 'asc'));
    ui.showResults(list,Math.max(slots,list.length));
    updateAvailability();
  }

  const undoLabels = {"ko":"실행 취소","en":"Undo","ja":"元に戻す","zh-cn":"撤销","zh-tw":"復原","es":"Deshacer","fr":"Annuler","de":"Rückgängig","pt-br":"Desfazer","hi":"पहले जैसा करें","ar":"تراجع","ru":"Отменить","id":"Urungkan","tr":"Geri al","it":"Annulla","vi":"Hoàn tác","th":"เลิกทำ","nl":"Ongedaan maken"};
  const clearLabels = {
    "ko": [
      "기록 비우기",
      "추첨 기록 {n}건을 모두 지울까요? 현재 남은 항목은 바뀌지 않습니다."
    ],
    "en": [
      "Clear history",
      "Clear all {n} draws from history? The entries available for the next draw will stay the same."
    ],
    "ja": [
      "履歴を消去",
      "抽選履歴を全{n}件消去しますか？次の抽選の対象は変わりません。"
    ],
    "zh-cn": [
      "清空记录",
      "清空全部 {n} 条抽取记录吗？下次可抽取的项目不变。"
    ],
    "zh-tw": [
      "清空紀錄",
      "清空全部 {n} 筆抽取紀錄嗎？下次可抽取的項目不變。"
    ],
    "es": [
      "Borrar historial",
      "¿Borrar los {n} sorteos del historial? Las opciones para el próximo sorteo no cambiarán."
    ],
    "fr": [
      "Effacer l’historique",
      "Effacer les {n} tirages de l’historique ? Les éléments disponibles pour le prochain tirage ne changent pas."
    ],
    "de": [
      "Verlauf löschen",
      "Alle {n} Ziehungen aus dem Verlauf löschen? Die Auswahl für die nächste Ziehung bleibt gleich."
    ],
    "pt-br": [
      "Limpar histórico",
      "Apagar os {n} sorteios do histórico? Os itens disponíveis para o próximo sorteio não mudam."
    ],
    "hi": [
      "इतिहास मिटाएँ",
      "सभी {n} ड्रॉ का इतिहास मिटाएँ? अगले ड्रॉ के लिए उपलब्ध प्रविष्टियाँ नहीं बदलेंगी।"
    ],
    "ar": [
      "مسح السجل",
      "هل تريد مسح السحوبات كلها ({n})؟ لن تتغير العناصر المتاحة للسحب التالي."
    ],
    "ru": [
      "Очистить историю",
      "Удалить все записи из истории ({n})? Набор участников следующего розыгрыша не изменится."
    ],
    "id": [
      "Hapus riwayat",
      "Hapus semua {n} undian dari riwayat? Pilihan untuk undian berikutnya tidak berubah."
    ],
    "tr": [
      "Geçmişi temizle",
      "Geçmişteki {n} çekiliş silinsin mi? Sonraki çekilişe katılacaklar değişmez."
    ],
    "it": [
      "Cancella cronologia",
      "Cancellare tutte le estrazioni dalla cronologia ({n})? Le voci disponibili per la prossima estrazione restano invariate."
    ],
    "vi": [
      "Xóa lịch sử",
      "Xóa cả {n} lượt rút khỏi lịch sử? Các mục có thể rút ở lượt tiếp theo không thay đổi."
    ],
    "th": [
      "ล้างประวัติ",
      "ล้างประวัติการจับสลากทั้ง {n} ครั้งไหม รายการที่ยังจับได้ในรอบถัดไปจะไม่เปลี่ยนแปลง"
    ],
    "nl": [
      "Geschiedenis wissen",
      "Alle {n} trekkingen uit de geschiedenis wissen? De beschikbare opties voor de volgende trekking blijven gelijk."
    ]
  };
  const roundText={
    "ko": [
      "번호·경품 검색",
      "저장할 때는 전체 회차가 포함됩니다.",
      "검색 결과가 없습니다.",
      "당첨 번호 검색",
      "검색된 회차의 당첨자 전원만 내보내기"
    ],
    "en": [
      "Search numbers or prizes",
      "Exports include all rounds.",
      "No matches.",
      "Search winning tickets",
      "Export all winners from matching rounds only"
    ],
    "ja": [
      "番号・賞品を検索",
      "保存には全回が含まれます。",
      "該当する結果はありません。",
      "当選番号を検索",
      "検索に一致した回の当選者全員のみを書き出す"
    ],
    "zh-cn": [
      "搜索号码或奖品",
      "导出时包括所有轮次。",
      "没有匹配结果。",
      "搜索中奖号码",
      "仅导出匹配轮次的全部中奖者"
    ],
    "zh-tw": [
      "搜尋號碼或獎品",
      "匯出時包含所有輪次。",
      "沒有符合的結果。",
      "搜尋中獎號碼",
      "只匯出符合搜尋條件之回合的所有得獎者"
    ],
    "es": [
      "Buscar número o premio",
      "Se exportan todas las rondas.",
      "Sin resultados.",
      "Buscar número ganador",
      "Exportar a todos los ganadores solo de las rondas encontradas"
    ],
    "fr": [
      "Numéro ou lot",
      "L’export inclut tous les tirages.",
      "Aucun résultat.",
      "Rechercher un numéro gagnant",
      "Exporter tous les gagnants des tours trouvés uniquement"
    ],
    "de": [
      "Nummer oder Preis suchen",
      "Der Export enthält alle Runden.",
      "Keine Treffer.",
      "Gewinnnummer suchen",
      "Alle Gewinner nur aus den gefundenen Runden exportieren"
    ],
    "pt-br": [
      "Buscar número ou prêmio",
      "A exportação inclui todas as rodadas.",
      "Nenhum resultado.",
      "Buscar número sorteado",
      "Exportar todos os ganhadores apenas das rodadas encontradas"
    ],
    "hi": [
      "नंबर या इनाम खोजें",
      "फ़ाइल में सभी राउंड शामिल हैं।",
      "कोई नतीजा नहीं मिला।",
      "विजेता नंबर खोजें",
      "सिर्फ़ खोज में मिले राउंड के सभी विजेता निर्यात करें"
    ],
    "ar": [
      "ابحث عن رقم أو جائزة",
      "يشمل التصدير جميع الجولات.",
      "لا توجد نتائج.",
      "ابحث عن رقم فائز",
      "تصدير جميع الفائزين من الجولات المطابقة فقط"
    ],
    "ru": [
      "Номер или приз",
      "В файл войдут все розыгрыши.",
      "Нет совпадений.",
      "Найти выигрышный номер",
      "Экспортировать всех победителей только из найденных раундов"
    ],
    "id": [
      "Cari nomor atau hadiah",
      "Semua putaran ikut diekspor.",
      "Tidak ada hasil.",
      "Cari nomor pemenang",
      "Ekspor semua pemenang hanya dari ronde yang cocok"
    ],
    "tr": [
      "Numara veya ödül ara",
      "Tüm turlar dışa aktarılır.",
      "Sonuç bulunamadı.",
      "Kazanan numarayı ara",
      "Yalnızca eşleşen turlardaki tüm kazananları dışa aktar"
    ],
    "it": [
      "Cerca numero o premio",
      "Il file include tutte le estrazioni.",
      "Nessun risultato.",
      "Cerca numero vincente",
      "Esporta tutti i vincitori dei soli turni trovati"
    ],
    "vi": [
      "Tìm số hoặc giải thưởng",
      "Tệp xuất gồm tất cả các lượt rút.",
      "Không có kết quả.",
      "Tìm số trúng thưởng",
      "Chỉ xuất tất cả người trúng trong các lượt tìm thấy"
    ],
    "th": [
      "ค้นหาหมายเลขหรือรางวัล",
      "ไฟล์ที่ส่งออกมีผลทุกรอบ",
      "ไม่พบผลลัพธ์",
      "ค้นหาหมายเลขที่ถูกรางวัล",
      "ส่งออกผู้ชนะทุกคนเฉพาะรอบที่ค้นพบ"
    ],
    "nl": [
      "Zoek nummer of prijs",
      "De export bevat alle rondes.",
      "Geen resultaten.",
      "Zoek winnend nummer",
      "Alle winnaars van alleen de gevonden rondes exporteren"
    ]
  };
  function matchOption(id){
    const box=document.createElement('input'),label=document.createElement('label');
    box.type='checkbox';box.id=id;label.className='draw-exact';
    label.append(box,document.createTextNode(ui.historyList.dataset.exact));
    return {box,label};
  }
  const logExact=matchOption('draw-log-exact');
  const roundTools=document.createElement('div'),roundSearch=document.createElement('input');
  const roundPage=document.createElement('select'),roundHits=document.createElement('output'),roundScope=document.createElement('p');
  const roundSize=100;
  const exportMatches=document.createElement('input'),exportRounds=document.createElement('label');
  const exportSummary=document.createElement('span');
  exportMatches.type='checkbox';exportMatches.id='draw-export-matches';
  exportRounds.append(exportMatches,exportSummary);
  let selectedRounds=null;
  // A matching round always travels with all its winners and corresponding names.
  // Never filter the private directory, session file or eligibility with this control.
  ui.exportHistory=()=>selectedRounds&&exportMatches.checked?selectedRounds:state.history;
  exportMatches.onchange=()=>ui.prizes?.history();
  let pageIndex=0,previousList;
  roundTools.id='draw-log-tools';roundTools.hidden=true;
  roundTools.setAttribute('data-clarity-mask','true');
  roundSearch.type='search';roundSearch.id='draw-log-search';roundSearch.dir='auto';
  roundSearch.autocomplete='off';roundSearch.spellcheck=false;
  roundPage.id='draw-log-page';roundPage.dir='ltr';
  roundHits.setAttribute('for',roundSearch.id);roundHits.dir='ltr';
  for(const el of [roundSearch,roundPage])el.setAttribute('aria-controls',ui.historyList.id);
  roundTools.append(roundSearch,roundHits,roundPage,roundScope);
  ui.historyList.before(roundTools);
  roundSearch.oninput=logExact.box.onchange=()=>{pageIndex=0;renderHistory();ui.historyList.scrollTop=0};
  roundPage.onchange=()=>{pageIndex=roundPage.selectedIndex;renderHistory();ui.historyList.scrollTop=0};
  const fold=value=>value.normalize('NFC').toLocaleLowerCase(state.locale);
  // Codes printed on tickets commonly use ASCII ID even in Turkish.
  function ticketFilter(text,exact=false){
    const term=fold(text);
    const code=state.locale==='tr'?text.normalize('NFC').toLowerCase():'';
    const match=(a,b)=>exact?a===b:a.includes(b);
    return value=>match(fold(value),term)||(code&&match(value.normalize('NFC').toLowerCase(),code));
  }
  function visibleRounds(append,restore){
    const [search,scope,empty]=roundText[state.locale]||roundText.en;
    if(append||previousList!==state.history||!state.history.length){
      roundSearch.value='';pageIndex=0;previousList=state.history;
      ui.historyList.scrollTop=0;
    }
    const small=state.history.length<=10;
    const grouped=small&&state.history.length>1&&(
      state.history.some(row=>!!row.prize)||state.history.reduce((sum,row)=>sum+row.results.length,0)>10
    );
    roundTools.hidden=small&&!grouped&&!roundSearch.value;
    roundSearch.placeholder=search;roundSearch.setAttribute('aria-label',search);
    roundPage.setAttribute('aria-label',t('historyTitle')+' · #');
    const term=fold(roundSearch.value.trim());
    if(!term)logExact.box.checked=false;
    const accepts=ticketFilter(roundSearch.value.trim(),logExact.box.checked);
    // Only visible draws and prize labels are searchable, never private directory names.
    const matches=term?[]:null;
    if(matches)state.history.forEach((row,i)=>{if(accepts(row.prize||'')||row.results.some(accepts))matches.push(i)});
    const size=matches?matches.length:state.history.length;
    if(restore!=null){
      const offset=matches?matches.indexOf(restore):restore;
      if(offset<0){roundSearch.value='';return visibleRounds(false,restore)}
      pageIndex=Math.floor((size-1-offset)/roundSize);
    }
    const pages=Math.ceil(size/roundSize);
    pageIndex=Math.max(0,Math.min(pageIndex,pages-1));
    roundHits.hidden=!term;roundHits.textContent=term?size.toLocaleString(state.locale):'';
    roundScope.hidden=!term&&pages<=1;
    selectedRounds=matches?.map(i=>state.history[i])??null;
    if(!term){
      exportMatches.checked=false;roundScope.textContent=scope;
    }else{
      const n=selectedRounds.reduce((sum,row)=>sum+row.results.length,0);
      exportSummary.textContent=(roundText[state.locale]||roundText.en)[4]+' ('+n.toLocaleString(state.locale)+')';
      if(roundScope.firstChild!==exportRounds)roundScope.replaceChildren(exportRounds,logExact.label);
    }
    roundPage.hidden=pages<=1;
    roundPage.replaceChildren();
    if(pages>1){
      for(let i=size,n=1;i>0;i-=roundSize,n++){
        roundPage.add(new Option(term?n+' / '+pages:state.history[i-1].draw+'–'+state.history[Math.max(0,i-roundSize)].draw));
      }
      roundPage.selectedIndex=pageIndex;
    }
    const ids=[],end=size-pageIndex*roundSize;
    for(let i=end-1;i>=Math.max(0,end-roundSize);i--)ids.push(matches?matches[i]:i);
    return {ids,term,empty};
  }
  const removedRecords=[];
  const actions=document.createElement('div');
  const clearRecords=document.createElement('button');
  const undoRecord=document.createElement('button');
  actions.id='draw-record-actions';
  clearRecords.type=undoRecord.type='button';
  clearRecords.id='draw-clear-records';
  undoRecord.id='draw-undo-record';
  actions.append(undoRecord,clearRecords);
  ui.historyList.after(actions);
  clearRecords.onclick=()=>{
    if(state.drawing||!state.history.length)return;
    const prompt=(clearLabels[state.locale]||clearLabels.en)[1];
    if(!window.confirm(prompt.replace('{n}',state.history.length.toLocaleString(state.locale))))return;
    removedRecords.push({list:state.history,index:0,rows:state.history.splice(0),reset:state.lastDraw});
    state.lastDraw=0;
    renderHistory();
    undoRecord.focus({preventScroll:true});
  };
  undoRecord.onclick=()=>{
    if(state.drawing||removedRecords.at(-1)?.list!==state.history)return;
    const {index,rows,reset}=removedRecords.pop();
    if(reset){
      for(const row of state.history)row.draw+=reset;
      state.lastDraw+=reset;
    }
    // New rounds may follow the deletion. Keep their order and eligibility.
    const newer=state.history.splice(index);
    for(const row of rows)state.history.push(row);
    for(const row of newer)state.history.push(row);
    renderHistory(false,index+rows.length-1);
    ui.historyList.querySelector('[data-history-index="'+(index+rows.length-1)+'"]')?.focus();
  };

  function renderHistory(append=false,restore=null) {
    const {ids,term,empty}=visibleRounds(append,restore);
    if(removedRecords.length&&removedRecords.at(-1).list!==state.history)removedRecords.length=0;
    undoRecord.hidden=!removedRecords.length;
    undoRecord.textContent=undoLabels[state.locale]||undoLabels.en;
    clearRecords.hidden=!!term||!state.history.length;
    clearRecords.textContent=(clearLabels[state.locale]||clearLabels.en)[0];
    actions.hidden=clearRecords.hidden&&undoRecord.hidden;
    ui.btnExport.disabled = !state.history.length;
    ui.prizes?.history();
    if(ui.ledger)ui.ledger.hidden=!state.history.length;
    if (!state.history.length) {
      ui.historyList.innerHTML = `<div class="h-full min-h-[140px] flex flex-col items-center justify-center text-slate-400"><p>${t('historyEmpty')}</p></div>`;
      ui.historyList.firstElementChild.prepend(window.RLTUtils.drawIcon('clipboard-list', 25));
      return;
    }
    if(!ids.length){
      const message=document.createElement('p');
      message.className='draw-no-rounds';message.textContent=empty;
      ui.historyList.replaceChildren(message);
      return;
    }
    // A new draw leaves all earlier indices intact. Imports, undo and deletion
    // rebuild the rows so the delete controls still refer to the right round.
    const pane=ui.historyList;
    const single=append&&state.history.length>1&&state.history.length<=roundSize&&pane.childElementCount===state.history.length-1&&pane.firstElementChild.querySelector('[data-round]')?.dataset.round===String(state.history.length-2);
    const markup=i=>`
      <div class="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group">
        <div class="flex items-center gap-3 min-w-0">
          <span class="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-medium text-slate-500" style="width:auto;min-width:24px;flex:none;padding-inline:4px">${state.history[i].draw}</span>
          <div class="min-w-0">
            <button type="button" data-round="${i}" aria-haspopup="dialog"><span class="rp-history-value text-sm font-medium text-slate-900"></span><span class="block text-[11px] text-slate-400"></span></button>
          </div>
        </div>
        <button type="button" style="min-width:44px;min-height:44px;flex:none" data-history-index="${i}" class="text-slate-400 hover:text-red-500 transition-all" aria-label="${(drawLabels[state.locale] || drawLabels.en)[3]} ${state.history[i].draw}">
          <span aria-hidden="true">×</span>
        </button>
      </div>
    `;
    if(single)pane.insertAdjacentHTML('afterbegin',markup(state.history.length-1));
    else pane.innerHTML=ids.map(markup).join('');
    const values=single?[pane.firstElementChild.querySelector('.rp-history-value')]:pane.querySelectorAll('.rp-history-value');
    values.forEach((node,index)=>{
      const i=ids[index],row=state.history[i];
      node.textContent=row.results.join(', ');
      node.dir='auto';
      const open=node.parentElement;
      open.setAttribute('aria-label',t('historyTitle')+' '+row.draw+' · '+row.results.slice(0,3).join(', ')+' · '+t('enlarge'));
      node.nextElementSibling.textContent=row.time+(row.results.length>1?' · '+t('labelDrawCount')+' '+row.results.length:'');
      if(row.prize){
        const badge=document.createElement('strong');
        badge.className='pdraw-history-prize';
        badge.dir='auto';badge.textContent=row.prize;
        open.before(badge);
      }
    });
  }

  function setLocked(flag) {
    state.drawing = flag;
    exportMatches.disabled=roundSearch.disabled=roundPage.disabled=flag;
    undoRecord.disabled = clearRecords.disabled = flag;
    for (const button of ui.historyList.querySelectorAll('[data-history-index],[data-round]')) button.disabled = flag;
    ui.btnDraw.disabled = flag;
    if (ui.btnDrawMobile) ui.btnDrawMobile.disabled = flag;
    ui.btnQuick.disabled = flag;
    ui.btnReset.disabled = flag;
    if (ui.btnResetMobile) ui.btnResetMobile.disabled = flag;
    ui.inpTotal.disabled = flag;
    ui.inpDrawBasic.disabled = flag;
    ui.inpCustomList.disabled = flag;
    ui.inpDrawCustom.disabled = flag;
    if (ui.btnTicket) ui.btnTicket.disabled = flag;
    if (ui.ledger) ui.ledger.disabled = flag;
    updateAvailability();
  }

  function tone(freq, dur, type, vol) {
    if (!ui.togSound.checked) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!state.audio) state.audio = new AudioCtx();
    if (state.audio.state === 'suspended') state.audio.resume();
    const osc = state.audio.createOscillator();
    const gain = state.audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, state.audio.currentTime);
    gain.gain.setValueAtTime(0.0001, state.audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(vol || 0.05, state.audio.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, state.audio.currentTime + dur);
    osc.connect(gain); gain.connect(state.audio.destination);
    osc.start(); osc.stop(state.audio.currentTime + dur + 0.02);
  }

  // A reveal completes the current draw. Wake only its active delay,
  // leaving the selected ticket and the remaining pool untouched.
  let wakeDraw=null,justRevealed=false;
  function pauseDraw(ms){
    return new Promise(resolve=>{
      const finish=()=>{
        clearTimeout(timer);
        wakeDraw=null;
        resolve();
      };
      const timer=setTimeout(finish,ms);
      wakeDraw=finish;
    });
  }
  async function drawSequence(skip) {
    if (state.drawing) return;
    document.dispatchEvent(new Event('rp:tool-start'));
    const drawCount = getDrawCount();
    if (!drawCount || drawCount > state.availableIds.length) {
      updateAvailability();
      return;
    }
    resetPoint=null;resetLabel();
    skip = skip || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    state.sortMode = 'order';
    state.quickMode=skip;
    state.currentPrize=state.prizes?.[0]?.name||'';
    // Instant draws run to completion in one task. Keep the logical guard
    // but avoid building and measuring a transient empty result board.
    const instant=skip;
    state.currentResult = [];
    if(instant)state.drawing=true;
    else {
      setLocked(true);
      renderSlots([]);
    }

    if (!instant && window.innerWidth < 1024) {
      ui.resultSlots.scrollIntoView({ block: 'nearest', behavior:'instant' });
    }

    const available = [...state.availableIds];
    const count = drawCount;

    const speed = Number(ui.sliderSpeed.value);
    const suctionDelay = skip ? 0 : (speed === 1 ? 700 : speed === 2 ? 450 : 250);
    const between = skip ? 0 : (speed === 1 ? 1050 : speed === 2 ? 700 : 420);

    for (let i = 0; i < count; i++) {
      if (!available.length) break;
      skip=skip||state.quickMode;
      const selectedId = pickNextBallId(available);
      if (selectedId == null) break;
      const label = state.pool[selectedId];
      const picked = { id: selectedId, label };

      const ball = state.balls.find((b) => b.id === selectedId);
      if (ball && !skip) {
        ball.state = 'suction';
        tone(650, 0.06, 'triangle', 0.04);
        await pauseDraw(suctionDelay);
      }

      if (!skip&&!state.quickMode) await animateResultTransfer(picked, speed);
      skip=skip||state.quickMode;

      state.currentResult.push(picked);
      if (!skip) {
        const slot = ui.resultSlots.querySelector('.result-ball.empty');
        if (slot) slot.replaceWith(createResultBallNode(picked));
        else ui.resultSlots.append(createResultBallNode(picked));
        tone(420, 0.09, 'sine', 0.06);
      }

      if (!skip && i < count - 1) await pauseDraw(between);
    }

    tone(523, 0.2, 'triangle', 0.07);

    const time = new Date().toLocaleTimeString(state.locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const save = [...state.currentResult];
    if(save.length){
      const results=save.map(r=>r.label);
      for(const name of results)state.used[state.mode].add(name);
      const row={draw:++state.lastDraw,time,prize:state.currentPrize,results};
      if(state.directory&&state.mode==='custom')row.people=window.PickTicketNames.match(state.directory,results);
      state.history.push(row);
    }
    if(state.prizes?.length){
      state.prizes[0].count-=save.length;
      if(!state.prizes[0].count)state.prizes.shift();
    }
    renderHistory(!!save.length);
    // Reveal a new draw without moving the page or disrupting edits to older rows.

    state.availableIds = [...available];
    const displayed = new Map(state.balls.map(b => [b.id, b]));
    state.balls = available.slice(0, 160).map(id => displayed.get(id) || new Ball(id, state.pool[id], getBallRadius(available.length)));
    if (!state.raf) loop();

    if(instant)state.drawing=false;
    else setLocked(false);
    renderSlots(state.currentResult);
    if(save.length)ui.historyList.scrollTop=0;
    if(instant && window.innerWidth<1024)ui.resultSlots.scrollIntoView({block:'nearest',behavior:'instant'});
    if (state.currentResult.length) document.dispatchEvent(new Event('rp:tool-result'));
  }

  function exportCsv() {
    const output=ui.exportHistory();
    if (!output.length||state.drawing) return;
    const labels=JSON.parse(document.getElementById('pdraw-labels').textContent);
    const awards=output.some(row=>row.prize);
    const header=awards?labels.columns:[labels.columns[0],labels.columns[2],t('resultTitle')];
    const rows=awards?window.PickPrizes.entries(output,labels.pending):
      output.map(item=>[item.draw,item.time,item.results.join(' | ')]);
    downloadCsv(`rlt-lotto-${Date.now()}.csv`,[header,...rows]);
  }

  function columnText(labels) {
    return labels.map(label=>{
      const cell=label.replace(/[\t\r\n]+/g,' ').replace(/^(?=\s*[=+\-@＝＋－＠])/u,"'");
      return cell.includes('"')?'"'+cell.replaceAll('"','""')+'"':cell;
    }).join('\r\n')+'\r\n';
  }
  let copyVersion=0,copyTimer;
  function resetCopy() {
    ++copyVersion;
    clearTimeout(copyTimer);
    ui.manual.hidden=true;ui.manual.value='';
    ui.copyMessage.textContent='';
    ui.btnColumn.classList.remove('copied');ui.btnCopy.classList.remove('copied');
  }
  async function copyResult(event) {
    if (state.drawing || !state.currentResult.length) return;
    resetCopy();
    const version=copyVersion,button=event.currentTarget;
    const labels=orderedResults(state.currentResult).map(r=>r.label);
    const asColumn=button===ui.btnColumn;
    const text=asColumn?columnText(labels):labels.join(', ');
    try {
      await navigator.clipboard.writeText(text);
      if(version!==copyVersion)return;
      button.classList.add('copied');
      ui.copyMessage.textContent=t('copied');
      copyTimer=setTimeout(resetCopy,1800);
    } catch {
      if(version!==copyVersion)return;
      ui.copyMessage.textContent=t('copyPrompt');
      ui.manual.value=text;ui.manual.hidden=false;
      ui.manual.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();button.focus()}};
      ui.manual.focus();ui.manual.select();
    }
  }

  function bind() {
    if (ui.langTrigger) {
      ui.langTrigger.addEventListener('click', (event) => {
        event.stopPropagation();
        if (ui.langMenu.classList.contains('hidden')) openLangMenu(ui.langMenu, ui.langSearch, ui.langList);
        else closeLangMenu(ui.langMenu);
      });
    }
    if (ui.langTriggerMobile) {
      ui.langTriggerMobile.addEventListener('click', (event) => {
        event.stopPropagation();
        if (ui.langMenuMobile.classList.contains('hidden')) openLangMenu(ui.langMenuMobile, ui.langSearchMobile, ui.langListMobile);
        else closeLangMenu(ui.langMenuMobile);
      });
    }
    if (ui.langSearch) ui.langSearch.addEventListener('input', () => renderLanguageList(ui.langSearch.value, ui.langList));
    if (ui.langSearchMobile) ui.langSearchMobile.addEventListener('input', () => renderLanguageList(ui.langSearchMobile.value, ui.langListMobile));

    if (ui.langList) {
      ui.langList.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-lang]');
        if (!btn) return;
        selectLocale(btn.getAttribute('data-lang'));
      });
    }
    if (ui.langListMobile) {
      ui.langListMobile.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-lang]');
        if (!btn) return;
        selectLocale(btn.getAttribute('data-lang'));
      });
    }

    document.addEventListener('click', (event) => {
      const inDesktop = ui.langMenu && (ui.langMenu.contains(event.target) || (ui.langTrigger && ui.langTrigger.contains(event.target)));
      const inMobile = ui.langMenuMobile && (ui.langMenuMobile.contains(event.target) || (ui.langTriggerMobile && ui.langTriggerMobile.contains(event.target)));
      if (inDesktop || inMobile) return;
      closeAllLangMenus();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeAllLangMenus();
    });

    ui.tabBasicBtn.addEventListener('click', () => switchTab('basic'));
    ui.tabCustomBtn.addEventListener('click', () => switchTab('custom'));

    ui.quickRanges.forEach(button=>button.addEventListener('click',()=>chooseRange(button)));
    for(const input of [ui.inpFirst,ui.inpTotal])input.addEventListener('input', () => !state.drawing && preparePool());
    ui.syncCounts=[ui.inpDrawBasic,ui.inpDrawCustom].map(field=>window.PickPrizes.bindCount(field));
    for (const input of [ui.inpDrawBasic, ui.inpDrawCustom]) {
      input.addEventListener('input', () => { if (!state.drawing) refreshCount(); });
    }
    ui.inpCustomList.addEventListener('input', () => {
      if (state.drawing) return;
      if (state.mode === 'custom') {
        syncCustomPoolSmooth();
      } else {
        preparePool();
      }
    });

    ui.sliderSpeed.addEventListener('input', updateSpeedLabel);

    ui.btnDraw.addEventListener('click', () => drawSequence(false));
    if (ui.btnDrawMobile) ui.btnDrawMobile.addEventListener('click', () => drawSequence(false));
    for(const button of [ui.btnDraw,ui.btnDrawMobile,ui.btnQuick]){
      button?.addEventListener('keydown',event=>{
        if(event.key==='Enter'&&event.repeat)event.preventDefault();
      });
    }
    ui.btnQuick.addEventListener('click',event=>{
      if(state.drawing){
        state.quickMode=true;justRevealed=true;
        ui.btnQuick.disabled=true;
        wakeDraw?.();
        return;
      }
      if(justRevealed&&event.detail>1)return;
      justRevealed=false;
      drawSequence(true);
    });
    ui.btnReset.addEventListener('click', resetPool);
    if (ui.btnResetMobile) ui.btnResetMobile.addEventListener('click', resetPool);

    ui.btnSortOrder.addEventListener('click', () => { state.sortMode = 'order'; renderSlots(state.currentResult); });
    ui.btnSortAsc.addEventListener('click', () => { state.sortMode = 'asc'; renderSlots(state.currentResult); });

    ui.btnCopy.setAttribute('aria-label',t('btnCopy'));
    ui.btnColumn.setAttribute('aria-label',t('copyColumn'));
    ui.manual.onblur=resetCopy;
    ui.btnColumn.addEventListener('click',copyResult);
    ui.btnCopy.addEventListener('click',copyResult);
    ui.btnExport.addEventListener('click', exportCsv);

    ui.historyList.addEventListener('click', (event) => {
      const open=event.target.closest('button[data-round]');
      if(open)return ui.openRound(Number(open.dataset.round));
      const target = event.target.closest('button[data-history-index]');
      if (!target || state.drawing) return;
      const idx = Number(target.getAttribute('data-history-index'));
      if (Number.isNaN(idx)) return;
      removedRecords.push({list:state.history,index:idx,rows:state.history.splice(idx,1)});
      renderHistory();
      undoRecord.focus();
    });

    ui.fullscreenToggle.addEventListener('click', async () => {
      if (ui.fullscreenHint) ui.fullscreenHint.classList.add('hidden');
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    });
    document.addEventListener('fullscreenchange', () => {
      ui.fullscreenIcon.setAttribute('icon', document.fullscreenElement ? 'solar:minimize-linear' : 'solar:maximize-linear');
      ui.fullscreenLabel.textContent = document.fullscreenElement ? t('fullscreenExit') : t('fullscreen');
    });
  }

  try {
    setupDraw();
    setupTickets();
    ui.prizes=window.PickPrizes?.attach(state,ui,()=>renderSlots(state.currentResult));
    ui.directory=window.PickTicketNames?.attach(state,ui);
    ui.files=window.PickDrawFile?.mount({read:readSession,apply:restoreSession,locked:()=>state.drawing,lang:state.locale});
    bind();
    applyI18n();
    let transferred=null;
    try{
      if(window.PickSheet)transferred=PickSheet.receive(PickSheet.keys.out,sessionStorage,Date.now());
    }catch{}
    const sample=window.PickActivity?.active;
    const demo=sample?.key==='draw'?window.PickDrawFile?.validate(window.PickActivity.draw(sample.prizes)):null;
    const planned=demo?null:window.RPickPaste?.fromChooser?.('draw');
    if(demo){
      restoreSession(demo);
    }else if(planned||transferred){
      RPickPaste.replace(ui.inpCustomList,planned?.names||transferred);
      ui.inpDrawCustom.value=String(planned?.winners||1);
      switchTab('custom');
      document.dispatchEvent(new Event('rp:tool-handoff'));
    }else switchTab(state.mode);
    showFullscreenHint();
  } catch (error) {
    console.error('[lotto] initialization failed:', error);
  } finally {
    document.documentElement.classList.remove('i18n-pending');
  }
})();
