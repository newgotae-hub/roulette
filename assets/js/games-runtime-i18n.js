// Text for UI elements updated by the game engines. Load after the inline
// page dictionary and before the individual game.
(() => {
  'use strict';
  const locales = ['ja', 'zh-cn', 'zh-tw', 'es', 'fr', 'de', 'pt-br', 'hi', 'ar', 'ru', 'id', 'tr', 'it', 'vi', 'th', 'nl'];
  const lang = (document.documentElement.lang || '').toLowerCase();
  const locale = ({ 'zh-hans': 'zh-cn', 'zh-hant': 'zh-tw', pt: 'pt-br' })[lang] || lang;
  const game = location.pathname.match(/\/games\/([\w-]+)/)?.[1];
  const index = locales.indexOf(locale);
  if (!game) return;
  const key = '__' + game.toUpperCase().replace(/-/g, '_') + '_COPY__';
  if (locale === 'ko' || locale === 'ko-kr') {
    // These states were missing from the original Korean game pages.
    const extra = {
      'bubble-pop': {
        selectionSingle: '방울 1개', shuffleReadyStatus: '같은 색끼리 붙어 있는 방울이 없습니다. 섞기를 눌러 보세요.',
        selectionTapAgain: '한 번 더 누르면 터집니다.', bestOpening: '추천', chainBonusStatus: '연쇄 보너스',
        moveRefundStatus: '남은 횟수 +1'
      },
      'sequence-flash': {
        replayButton: '다시 보기', restartButton: '다시 시작',
        coralLabel: '산호색', skyLabel: '하늘색', mintLabel: '민트색', amberLabel: '주황색'
      },
      'sliding-puzzle': { emptyCellLabel: '빈칸', cellLabel: '타일' },
      'color-lines': { cellLabel: '칸' },
      'sudoku-mini': { cellLabel: '스도쿠 칸' },
      'reaction-tap': {
        grades: ['완벽해요', '빨라요', '좋아요', '안정적이에요'], targetAria: '반응 속도 측정 버튼',
        modeLabels: { classic: '기본', sprint: '5회 연속', daily: '오늘의 도전' },
        phaseLabels: { ready: '준비', waiting: '대기 중', armed: '지금!', feedback: '결과', complete: '완료' },
        kickers: { ready: '눌러서 시작', waiting: '초록색을 기다리세요', armed: '지금 누르세요!', complete: '다시 하기' },
        statuses: {
          ready: '큰 버튼을 눌러 시작하세요.', waiting: '초록색으로 바뀔 때까지 기다리세요.',
          armed: '지금 누르세요!', feedback: '결과를 확인하세요.', hit: '좋아요!',
          falseStart: '너무 일찍 눌렀어요.', complete: '측정을 마쳤습니다. 새 기록에 도전해 보세요.'
        },
        details: {
          ready: '초록색으로 바뀌면 바로 누르세요.', waiting: '신호까지 {ms} ms', armed: '지금 누르세요!',
          hit: '반응 시간 {ms} ms', falseStart: '너무 빨랐어요!', dailyComplete: '오늘의 도전을 마쳤습니다.',
          complete: '버튼을 누르면 다시 시작합니다.'
        },
        startButton: '시작'
      }
    };
    if (extra[game]) window[key] = Object.assign({}, window[key], extra[game]);
    return;
  }
  if (index === -1) return;

  // Each line follows the locale order above. Only unpack the active language.
  const w = {};
  function words(fields, rows) {
    const values = rows[index].split('|');
    fields.split(' ').forEach((field, i) => { w[field] = values[i]; });
  }

  words("start reset restart resume pause undo clear next daily classic free timed ready play paused done lost timeout stuck", [
    "スタート|リセット|もう一度|再開|一時停止|元に戻す|消す|新しい盤面|今日の挑戦|クラシック|フリー|タイム制|準備OK|プレイ中|一時停止中|クリア！|ゲームオーバー|時間切れ|手詰まり",
    "开始|重置|再来一次|继续|暂停|撤销|清除|新开一局|每日挑战|经典|自由|限时|准备就绪|游戏中|已暂停|过关！|游戏结束|时间到|无路可走",
    "開始|重設|再玩一次|繼續|暫停|復原|清除|新局|每日挑戰|經典|自由|限時|準備就緒|遊戲中|已暫停|過關！|遊戲結束|時間到|無路可走",
    "Iniciar|Restablecer|Reintentar|Continuar|Pausar|Deshacer|Borrar|Nuevo tablero|Reto diario|Clásico|Libre|Contrarreloj|Listo|En juego|En pausa|¡Completado!|Fin del juego|Se acabó el tiempo|Sin movimientos",
    "Jouer|Réinitialiser|Rejouer|Reprendre|Pause|Annuler|Effacer|Nouvelle grille|Défi du jour|Classique|Libre|Chrono|Prêt|En jeu|En pause|Bravo !|Partie terminée|Temps écoulé|Plus de coups",
    "Start|Zurücksetzen|Neustart|Weiter|Pause|Rückgängig|Löschen|Neues Feld|Tagesaufgabe|Klassisch|Frei|Auf Zeit|Bereit|Im Spiel|Pausiert|Geschafft!|Spiel vorbei|Zeit abgelaufen|Keine Züge mehr",
    "Iniciar|Redefinir|Jogar de novo|Continuar|Pausar|Desfazer|Limpar|Novo tabuleiro|Desafio diário|Clássico|Livre|Contra o tempo|Pronto|Em jogo|Em pausa|Concluído!|Fim de jogo|Tempo esgotado|Sem jogadas",
    "शुरू करें|रीसेट|फिर खेलें|जारी रखें|रोकें|पूर्ववत करें|मिटाएँ|नया बोर्ड|आज की चुनौती|क्लासिक|मुक्त|समय सीमा|तैयार|खेल जारी है|रुका हुआ|पूरा हुआ!|खेल खत्म|समय खत्म|कोई चाल नहीं बची",
    "ابدأ|إعادة ضبط|العب مجددًا|متابعة|إيقاف مؤقت|تراجع|مسح|لوحة جديدة|تحدي اليوم|كلاسيكي|حر|ضد الوقت|جاهز|جارٍ اللعب|متوقف مؤقتًا|أحسنت!|انتهت اللعبة|انتهى الوقت|لا حركات متبقية",
    "Начать|Сброс|Ещё раз|Продолжить|Пауза|Отменить|Очистить|Новое поле|Задача дня|Классика|Свободная игра|На время|Готово|В игре|Пауза|Успех!|Игра окончена|Время вышло|Нет ходов",
    "Mulai|Atur ulang|Main lagi|Lanjutkan|Jeda|Urungkan|Hapus|Papan baru|Tantangan harian|Klasik|Bebas|Berwaktu|Siap|Bermain|Dijeda|Berhasil!|Permainan usai|Waktu habis|Tak ada langkah",
    "Başlat|Sıfırla|Tekrar oyna|Devam et|Duraklat|Geri al|Sil|Yeni tahta|Günün görevi|Klasik|Serbest|Süreli|Hazır|Oyunda|Duraklatıldı|Başardın!|Oyun bitti|Süre doldu|Hamle kalmadı",
    "Inizia|Ripristina|Rigioca|Riprendi|Pausa|Annulla|Cancella|Nuova griglia|Sfida del giorno|Classico|Libero|A tempo|Pronto|In gioco|In pausa|Completato!|Fine partita|Tempo scaduto|Nessuna mossa",
    "Bắt đầu|Đặt lại|Chơi lại|Tiếp tục|Tạm dừng|Hoàn tác|Xóa|Bảng mới|Thử thách ngày|Cổ điển|Tự do|Tính giờ|Sẵn sàng|Đang chơi|Đã tạm dừng|Hoàn thành!|Kết thúc|Hết giờ|Hết nước đi",
    "เริ่ม|รีเซ็ต|เล่นอีกครั้ง|เล่นต่อ|พัก|ย้อนกลับ|ล้าง|กระดานใหม่|ภารกิจวันนี้|คลาสสิก|อิสระ|จับเวลา|พร้อม|กำลังเล่น|หยุดชั่วคราว|สำเร็จ!|จบเกม|หมดเวลา|ไม่มีตาเดิน",
    "Start|Herstellen|Opnieuw|Doorgaan|Pauze|Ongedaan|Wissen|Nieuw bord|Daguitdaging|Klassiek|Vrij|Op tijd|Klaar|Bezig|Gepauzeerd|Gelukt!|Spel voorbij|Tijd om|Geen zetten meer"
  ]);
  words("cell board row col empty none selected invalid good turn dailyNote again", [
    "マス|盤面|行|列|空き|なし|選択中|そこには置けません|正解！|あなたの番|今日は全員同じ条件でスタート。|もう一度挑戦しよう。",
    "格子|棋盘|行|列|空格|无|已选择|这里不能放|答对了！|轮到你了|今天大家的起点都相同。|再试一次吧。",
    "格子|棋盤|列|欄|空格|無|已選取|這裡不能放|答對了！|輪到你了|今天大家的起點都相同。|再試一次吧。",
    "Casilla|Tablero|Fila|Columna|Vacía|Ninguna|Selección|Movimiento no válido|¡Bien!|Tu turno|Hoy todos empiezan en las mismas condiciones.|Inténtalo de nuevo.",
    "Case|Grille|Ligne|Colonne|Vide|Aucune|Sélection|Coup impossible|Bien joué !|À toi|Même départ pour tout le monde aujourd’hui.|Essaie encore.",
    "Feld|Spielfeld|Zeile|Spalte|Leer|Keine|Auswahl|Ungültiger Zug|Sehr gut!|Du bist dran|Heute starten alle mit denselben Bedingungen.|Versuch es noch einmal.",
    "Casa|Tabuleiro|Linha|Coluna|Vazia|Nenhuma|Seleção|Jogada inválida|Muito bem!|Sua vez|Hoje todos começam nas mesmas condições.|Tente de novo.",
    "खाना|बोर्ड|पंक्ति|स्तंभ|खाली|कोई नहीं|चयन|यह चाल संभव नहीं|शाबाश!|आपकी बारी|आज सभी एक जैसी स्थिति से शुरू करते हैं।|फिर कोशिश करें।",
    "خانة|اللوحة|صف|عمود|فارغة|لا شيء|التحديد|حركة غير صالحة|أحسنت!|دورك|ينطلق الجميع اليوم من نقطة البداية نفسها.|حاول مرة أخرى.",
    "Клетка|Поле|Строка|Столбец|Пусто|Нет|Выбор|Так ходить нельзя|Отлично!|Ваш ход|Сегодня у всех одинаковые стартовые условия.|Попробуйте ещё раз.",
    "Petak|Papan|Baris|Kolom|Kosong|Tidak ada|Pilihan|Langkah tidak valid|Bagus!|Giliranmu|Hari ini semua pemain memulai dengan kondisi yang sama.|Coba lagi.",
    "Kare|Tahta|Satır|Sütun|Boş|Yok|Seçili|Geçersiz hamle|Harika!|Sıra sende|Bugün herkes aynı koşullarda başlar.|Tekrar dene.",
    "Casella|Griglia|Riga|Colonna|Vuota|Nessuna|Selezione|Mossa non valida|Bravo!|Tocca a te|Oggi tutti partono dalle stesse condizioni.|Riprova.",
    "Ô|Bảng|Hàng|Cột|Trống|Không có|Đã chọn|Nước đi không hợp lệ|Đúng rồi!|Lượt của bạn|Hôm nay mọi người đều có cùng điểm xuất phát.|Hãy thử lại.",
    "ช่อง|กระดาน|แถว|คอลัมน์|ว่าง|ไม่มี|เลือกแล้ว|ย้ายไปที่นี่ไม่ได้|เก่งมาก!|ตาคุณ|วันนี้ทุกคนเริ่มต้นเหมือนกัน|ลองอีกครั้ง",
    "Vak|Speelbord|Rij|Kolom|Leeg|Geen|Selectie|Ongeldige zet|Goed zo!|Jouw beurt|Iedereen begint vandaag op dezelfde manier.|Probeer het opnieuw."
  ]);

  const retry = w.lost + ' · ' + w.again;
  const common = {
    startButton: w.start, restartButton: w.restart, replayButton: w.restart,
    resetButton: w.reset, resetLabel: w.reset, pauseButton: w.pause, resumeButton: w.resume,
    clearButton: w.clear, undoButton: w.undo, newButton: w.next, dailyButton: w.daily,
    readyLabel: w.ready, playingLabel: w.play, pausedLabel: w.paused, pausedStatus: w.paused,
    completeLabel: w.done, clearedLabel: w.done, wonLabel: w.done, wonStatus: w.done,
    clearedStatus: w.done, solvedStatus: w.good, invalidStatus: w.invalid,
    gameoverLabel: w.lost, gameoverStatus: retry, lostLabel: w.lost, lostStatus: retry,
    stuckLabel: w.stuck, stuckStatus: w.stuck, timeoutLabel: w.timeout, timeoutStatus: w.timeout,
    modeLabel: w.classic, classicModeLabel: w.classic, timedModeLabel: w.timed, freeModeLabel: w.free,
    dailyModeLabel: w.daily, dailyReadyStatus: w.dailyNote, dailyStatus: w.dailyNote, dailyHint: w.dailyNote,
    selectionNone: w.none, noSelectionLabel: w.none, selectedLabel: w.selected,
    mobileFlowGameover: w.again, mobileFlowComplete: w.again, mobileFlowCleared: w.again,
    ariaBoard: w.board, rowLabel: w.row, columnLabel: w.col, cellLabel: w.cell, emptyCellLabel: w.empty
  };
  let local;
  if (game === 'word-swipe') {
    words("wordTrace word wrongWord duplicate", [
      "隣り合う文字をつないで英単語を作ろう。|目標の単語|該当する単語がありません。|見つけた単語です。",
      "连接相邻字母，拼出英语单词。|目标单词|没有匹配的单词。|已找到这个单词。",
      "連接相鄰字母，拼出英文單字。|目標單字|沒有符合的單字。|已找到這個單字。",
      "Une letras vecinas para formar palabras en inglés.|Palabra objetivo|No coincide con ninguna palabra.|Ya la encontraste.",
      "Relie les lettres voisines pour former des mots anglais.|Mot à trouver|Aucun mot ne correspond.|Mot déjà trouvé.",
      "Verbinde benachbarte Buchstaben zu englischen Wörtern.|Gesuchtes Wort|Kein passendes Wort.|Schon gefunden.",
      "Ligue letras vizinhas para formar palavras em inglês.|Palavra-alvo|Nenhuma palavra corresponde.|Você já encontrou essa palavra.",
      "पास के अक्षर जोड़कर अंग्रेज़ी शब्द बनाएँ।|लक्ष्य शब्द|कोई शब्द मेल नहीं खाता।|यह शब्द मिल चुका है।",
      "صِل الحروف المتجاورة لتكوين كلمات إنجليزية.|الكلمة المطلوبة|لا توجد كلمة مطابقة.|وجدت هذه الكلمة من قبل.",
      "Соединяйте соседние буквы в английские слова.|Искомое слово|Нет подходящих слов.|Слово уже найдено.",
      "Hubungkan huruf yang bersebelahan untuk membentuk kata bahasa Inggris.|Kata target|Tidak ada kata yang cocok.|Kata ini sudah ditemukan.",
      "Bitişik harfleri birleştirerek İngilizce kelimeler oluştur.|Hedef kelime|Eşleşen kelime yok.|Bu kelimeyi zaten buldun.",
      "Unisci le lettere vicine per formare parole inglesi.|Parola da trovare|Nessuna parola corrisponde.|Parola già trovata.",
      "Nối các chữ cái liền kề để tạo từ tiếng Anh.|Từ cần tìm|Không có từ phù hợp.|Đã tìm thấy từ này.",
      "ลากเชื่อมตัวอักษรที่อยู่ติดกันให้เป็นคำภาษาอังกฤษ|คำเป้าหมาย|ไม่พบคำที่ตรงกัน|พบคำนี้แล้ว",
      "Verbind aangrenzende letters tot Engelse woorden.|Gezocht woord|Geen passend woord.|Dit woord is al gevonden."
    ]);
    local = {
      hint: w.wordTrace, readyStatus: w.wordTrace, mobileFlowReady: w.wordTrace,
      mobileFlowPlaying: w.wordTrace, invalidStatus: w.wrongWord, duplicateStatus: w.duplicate,
      targetWordLabel: w.word, solvedFormatPrefix: '', solvedFormatMiddle: ' / ', solvedFormatSuffix: ''
    };
  } else if (game === 'sudoku-mini' || game === 'sliding-puzzle' || game === 'number-merge') {
    words("digit wrongDigit slide goal merge swipe", [
      "空きマスを選んで数字を入れよう。|数字が違います。|空きマスの隣のタイルをタップ。|1～15を順番に並べ、右下を空けよう。|同じ数字を合体させよう。|スワイプまたは矢印キーで移動。",
      "选择空格并填入数字。|数字不对。|点按空格旁的数字块。|按顺序排好 1–15，右下角留空。|合并相同数字。|滑动或用方向键移动。",
      "選擇空格並填入數字。|數字不對。|點選空格旁的數字方塊。|依序排好 1–15，右下角留空。|合併相同數字。|滑動或用方向鍵移動。",
      "Elige una casilla vacía e introduce un número.|Número incorrecto.|Toca una ficha junto al hueco.|Ordena del 1 al 15 y deja libre la esquina inferior derecha.|Combina números iguales.|Desliza o usa las flechas.",
      "Choisis une case vide et saisis un chiffre.|Chiffre incorrect.|Touche une tuile à côté du vide.|Range les nombres de 1 à 15 en laissant le coin inférieur droit vide.|Fusionne les nombres identiques.|Balaye l’écran ou utilise les flèches.",
      "Wähle ein leeres Feld und gib eine Zahl ein.|Falsche Zahl.|Tippe auf einen Stein neben der Lücke.|Ordne 1 bis 15 der Reihe nach an. Unten rechts bleibt die Lücke.|Füge gleiche Zahlen zusammen.|Wische oder nutze die Pfeiltasten.",
      "Escolha uma casa vazia e insira um número.|Número incorreto.|Toque em uma peça ao lado do espaço vazio.|Ordene de 1 a 15 e deixe o canto inferior direito livre.|Junte números iguais.|Deslize ou use as setas.",
      "खाली खाना चुनकर अंक भरें।|गलत अंक।|खाली खाने के पास की टाइल पर टैप करें।|1 से 15 तक क्रम में लगाएँ और नीचे दायाँ कोना खाली रखें।|समान अंक वाली टाइलें मिलाएँ।|स्वाइप करें या तीर कुंजियाँ दबाएँ।",
      "اختر خانة فارغة وأدخل رقمًا.|رقم خاطئ.|اضغط على قطعة بجوار الفراغ.|رتّب الأرقام من 1 إلى 15 واترك الزاوية اليمنى السفلية فارغة.|ادمج الأرقام المتساوية.|اسحب أو استخدم مفاتيح الأسهم.",
      "Выберите пустую клетку и введите цифру.|Неверная цифра.|Нажмите на плитку рядом с пустой клеткой.|Расставьте числа от 1 до 15. Оставьте правый нижний угол пустым.|Объединяйте одинаковые числа.|Проведите пальцем или нажмите стрелку.",
      "Pilih petak kosong dan masukkan angka.|Angka salah.|Ketuk ubin di sebelah petak kosong.|Urutkan 1–15 dan kosongkan sudut kanan bawah.|Gabungkan angka yang sama.|Geser atau gunakan tombol panah.",
      "Boş kareyi seçip bir rakam gir.|Yanlış rakam.|Boşluğa bitişik bir taşa dokun.|1–15 arasını sırala ve sağ alt köşeyi boş bırak.|Aynı sayıları birleştir.|Kaydır veya ok tuşlarını kullan.",
      "Scegli una casella vuota e inserisci una cifra.|Cifra errata.|Tocca una tessera accanto allo spazio vuoto.|Ordina da 1 a 15 e lascia vuoto l’angolo in basso a destra.|Unisci i numeri uguali.|Scorri o usa le frecce.",
      "Chọn ô trống rồi nhập số.|Sai số rồi.|Chạm vào ô bên cạnh ô trống.|Xếp từ 1 đến 15 và để trống góc dưới bên phải.|Ghép các số giống nhau.|Vuốt hoặc dùng phím mũi tên.",
      "เลือกช่องว่างแล้วใส่ตัวเลข|ตัวเลขไม่ถูกต้อง|แตะแผ่นที่ติดกับช่องว่าง|เรียง 1 ถึง 15 โดยเว้นมุมขวาล่างไว้|รวมตัวเลขที่เหมือนกัน|ปัดหรือใช้ปุ่มลูกศร",
      "Kies een leeg vak en vul een cijfer in.|Verkeerd cijfer.|Tik op een tegel naast het lege vak.|Zet 1 t/m 15 op volgorde en laat de rechteronderhoek leeg.|Voeg gelijke getallen samen.|Veeg of gebruik de pijltjestoetsen."
    ]);
    if (game === 'sudoku-mini') {
      local = {
        hint: w.digit, readyStatus: w.digit, resetButton: w.next, invalidStatus: w.wrongDigit,
        mobileFlowReady: w.digit, mobileFlowPlaying: w.digit
      };
    } else if (game === 'sliding-puzzle') {
      local = {
        modeLabels: { classic: w.classic, daily: w.daily, timed: w.timed },
        modeNotes: { classic: w.slide, daily: w.dailyNote + ' · 10:00', timed: w.timed + ' · 07:00' },
        phaseLabels: { ready: w.ready, playing: w.play, solved: w.done, timeout: w.timeout },
        statuses: { ready: w.slide, playing: w.goal, solved: w.done, timeout: w.timeout },
        presetLabels: { qa: 'QA', standard: w.classic }, goalText: w.goal
      };
    } else {
      local = {
        readyStatus: w.swipe, playingStatus: w.merge, mobileHint: w.swipe + ' (WASD)',
        movedStatus: w.good + ' ' + w.merge, staticStatus: w.invalid + ' · ' + w.again,
        undoStatus: '↶ ' + w.undo + ' · 1', newButton: w.restart
      };
    }
  } else if (game === 'memory-match') {
    words("flip cards pairs mismatch left right up down sun moon leaf wave pulse prism anchor ember", [
      "めくる|カードを1枚めくろう。|同じ絵柄のペアを探そう。|違うカードです。もうすぐ裏返ります。|左|右|上|下|太陽|月|葉|波|鼓動|プリズム|いかり|残り火",
      "翻牌|点击翻开一张牌。|找出相同的牌。|两张牌不同，即将盖回。|左|右|上|下|太阳|月亮|叶子|波浪|脉搏|棱镜|锚|余烬",
      "翻牌|點選翻開一張牌。|找出相同的牌。|兩張牌不同，即將蓋回。|左|右|上|下|太陽|月亮|葉子|波浪|脈搏|稜鏡|錨|餘燼",
      "Girar|Toca una carta para darle la vuelta.|Busca las parejas.|No coinciden. Se volverán a ocultar.|Izquierda|Derecha|Arriba|Abajo|Sol|Luna|Hoja|Ola|Pulso|Prisma|Ancla|Brasa",
      "Retourner|Touche une carte pour la retourner.|Retrouve les paires.|Les cartes sont différentes. Elles vont se retourner.|Gauche|Droite|Haut|Bas|Soleil|Lune|Feuille|Vague|Pouls|Prisme|Ancre|Braise",
      "Aufdecken|Tippe eine Karte an, um sie aufzudecken.|Finde die Paare.|Kein Paar. Die Karten drehen sich gleich um.|Links|Rechts|Oben|Unten|Sonne|Mond|Blatt|Welle|Puls|Prisma|Anker|Glut",
      "Virar|Toque para virar uma carta.|Encontre os pares.|As cartas são diferentes e vão virar de volta.|Esquerda|Direita|Cima|Baixo|Sol|Lua|Folha|Onda|Pulso|Prisma|Âncora|Brasa",
      "पलटें|पत्ता पलटने के लिए टैप करें।|एक जैसे पत्तों की जोड़ियाँ खोजें।|जोड़ी नहीं मिली। दोनों पत्ते फिर छिप जाएँगे।|बाएँ|दाएँ|ऊपर|नीचे|सूरज|चाँद|पत्ती|लहर|धड़कन|प्रिज़्म|लंगर|अंगारा",
      "اقلب|اضغط على بطاقة لقلبها.|اعثر على الأزواج المتطابقة.|البطاقتان مختلفتان وستُقلبان من جديد.|يسار|يمين|أعلى|أسفل|شمس|قمر|ورقة|موجة|نبض|موشور|مرساة|جمرة",
      "Открыть|Нажмите на карту, чтобы открыть её.|Найдите пары.|Карты разные. Сейчас они снова закроются.|Влево|Вправо|Вверх|Вниз|Солнце|Луна|Лист|Волна|Пульс|Призма|Якорь|Уголёк",
      "Balik|Ketuk untuk membuka kartu.|Cari pasangan kartu.|Tidak cocok. Kartu akan tertutup lagi.|Kiri|Kanan|Atas|Bawah|Matahari|Bulan|Daun|Ombak|Denyut|Prisma|Jangkar|Bara",
      "Çevir|Bir kartı çevirmek için dokun.|Eşleri bul.|Eşleşmedi. Kartlar tekrar kapanacak.|Sol|Sağ|Yukarı|Aşağı|Güneş|Ay|Yaprak|Dalga|Nabız|Prizma|Çapa|Köz",
      "Gira|Tocca una carta per girarla.|Trova le coppie.|Le carte sono diverse e si copriranno di nuovo.|Sinistra|Destra|Su|Giù|Sole|Luna|Foglia|Onda|Battito|Prisma|Ancora|Brace",
      "Lật|Chạm để lật một thẻ.|Tìm các cặp giống nhau.|Hai thẻ khác nhau và sẽ úp lại.|Trái|Phải|Lên|Xuống|Mặt trời|Mặt trăng|Lá|Sóng|Nhịp tim|Lăng kính|Mỏ neo|Than hồng",
      "พลิก|แตะเพื่อพลิกไพ่|จับคู่ไพ่ที่เหมือนกัน|ไพ่ไม่เหมือนกัน กำลังคว่ำกลับ|ซ้าย|ขวา|ขึ้น|ลง|ดวงอาทิตย์|ดวงจันทร์|ใบไม้|คลื่น|ชีพจร|ปริซึม|สมอ|ถ่านไฟ",
      "Omdraaien|Tik op een kaart om die om te draaien.|Vind de paren.|Geen paar. De kaarten draaien zo weer om.|Links|Rechts|Omhoog|Omlaag|Zon|Maan|Blad|Golf|Hartslag|Prisma|Anker|Gloed"
    ]);
    local = {
      statusReady: w.cards, statusReadyDaily: w.dailyNote + ' ' + w.cards,
      statusPlayingStart: w.cards, statusPlaying: w.pairs, statusResolving: w.mismatch, statusComplete: w.done,
      resolvingLabel: '…', cardBackLabel: w.flip, flipButton: w.flip,
      mobileFlowResolving: w.mismatch, mobileFlowReady: w.pairs,
      mobileHint: w.cards, hint: '↑ ↓ ← → · Enter / Space · ' + w.flip,
      leftLabel: w.left, rightLabel: w.right, upLabel: w.up, downLabel: w.down,
      cards: { sun: w.sun, moon: w.moon, leaf: w.leaf, wave: w.wave, pulse: w.pulse, prism: w.prism, anchor: w.anchor, ember: w.ember }
    };
  } else if (game === 'connect-four') {
    words("red yellow disc draw win choose full drop cpu pair cpuWait turnN best", [
      "赤|黄|コマ|引き分け|勝利！|列を選んでコマを落とそう。|満杯|落とす|CPU対戦|2人対戦|CPUが考えています…|の番|今日のベスト",
      "红方|黄方|棋子|平局|获胜！|选择一列落子。|已满|落子|人机对战|双人对战|电脑思考中…|走棋|今日最佳",
      "紅方|黃方|棋子|平手|獲勝！|選一欄落子。|已滿|落子|電腦對戰|雙人對戰|電腦思考中…|走棋|今日最佳",
      "Rojo|Amarillo|Ficha|Empate|¡Victoria!|Elige una columna para soltar la ficha.|Llena|Soltar|Contra CPU|Dos jugadores|La CPU está pensando…|Turno|Mejor de hoy",
      "Rouge|Jaune|Jeton|Égalité|Victoire !|Choisis une colonne pour y lâcher un jeton.|Pleine|Jouer|Contre l’ordi|Deux joueurs|L’ordinateur réfléchit…|À jouer|Record du jour",
      "Rot|Gelb|Stein|Unentschieden|Sieg!|Wähle eine Spalte für deinen Stein.|Voll|Setzen|Gegen CPU|Zwei Spieler|Die CPU überlegt…|am Zug|Tagesrekord",
      "Vermelho|Amarelo|Ficha|Empate|Vitória!|Escolha uma coluna para soltar a ficha.|Cheia|Soltar|Contra a CPU|Dois jogadores|A CPU está pensando…|Vez|Melhor do dia",
      "लाल|पीला|गोटी|बराबरी|जीत!|गोटी डालने के लिए स्तंभ चुनें।|भरा|डालें|कंप्यूटर के विरुद्ध|दो खिलाड़ी|कंप्यूटर सोच रहा है…|की बारी|आज का सर्वश्रेष्ठ",
      "الأحمر|الأصفر|قرص|تعادل|فوز!|اختر عمودًا لإسقاط القرص.|ممتلئ|أسقط|ضد الحاسوب|لاعبان|الحاسوب يفكّر…|الدور|أفضل نتيجة اليوم",
      "Красный|Жёлтый|Фишка|Ничья|Победа!|Выберите столбец для фишки.|Полон|Ход|Против компьютера|На двоих|Компьютер думает…|Ход|Рекорд дня",
      "Merah|Kuning|Keping|Seri|Menang!|Pilih kolom untuk menjatuhkan keping.|Penuh|Taruh|Lawan CPU|Dua pemain|CPU sedang berpikir…|Giliran|Terbaik hari ini",
      "Kırmızı|Sarı|Pul|Berabere|Kazandı!|Pulu bırakmak için bir sütun seç.|Dolu|Bırak|Bilgisayara karşı|İki oyuncu|Bilgisayar düşünüyor…|Sıra|Günün en iyisi",
      "Rosso|Giallo|Pedina|Pareggio|Vittoria!|Scegli una colonna per inserire il gettone.|Piena|Gioca|Contro CPU|Due giocatori|La CPU sta pensando…|Turno|Record di oggi",
      "Đỏ|Vàng|Quân cờ|Hòa|Thắng!|Chọn một cột để thả quân.|Đầy|Thả|Đấu với máy|Hai người|Máy đang tính…|Lượt|Kỷ lục hôm nay",
      "แดง|เหลือง|หมาก|เสมอ|ชนะ!|เลือกคอลัมน์เพื่อหย่อนหมาก|เต็ม|หย่อน|แข่งกับคอม|ผู้เล่นสองคน|คอมกำลังคิด…|ตาเดิน|สถิติวันนี้",
      "Rood|Geel|Schijf|Gelijkspel|Gewonnen!|Kies een kolom om je schijf te laten vallen.|Vol|Zet|Tegen CPU|Twee spelers|De computer denkt na…|Aan zet|Dagrecord"
    ]);
    local = {
      columnFullLabel: w.full, discLabel: w.disc, drawLabel: w.draw, drawStatus: w.draw,
      playerOneLabel: w.red, playerTwoLabel: w.yellow, noWinnerLabel: w.none, wonLabel: w.win,
      cpuOnButton: 'CPU ✓', cpuOffButton: 'CPU ✕', cpuThinkingStatus: w.cpuWait,
      cpuHint: w.cpu + ' · ' + w.choose, localHint: w.pair + ' · ' + w.choose,
      mobileFlowCpu: w.cpu + ' · ' + w.choose, mobileFlowLocal: w.pair + ' · ' + w.choose,
      modeCpuBadge: w.cpu, modeCpuLabel: w.cpu, modeLocalBadge: w.pair, modeLocalLabel: w.pair,
      modeDailyBadge: w.daily, modeDailyLabel: w.daily, dailyBestLabel: w.best,
      dailyDrawStatus: w.daily + ' · ' + w.draw, dailyWinStatus: '· ' + w.win + ' · ' + w.daily,
      dailyTurnBadge: w.turnN, turnBadgeSuffix: '· ' + w.turnN, turnStatusSuffix: '· ' + w.choose,
      winStatusSuffix: '· ' + w.win, dropColumnLabel: w.drop + ' · ' + w.col,
      dropHereLabel: w.drop, readyStatus: w.choose, firstPlayNote: w.choose
    };
  } else if (game === 'minesweeper') {
    words("reveal flag mine explosion hidden flagged adjacent safe mark removeFlag opened", [
      "開く|旗|地雷|爆発！|未開封|旗あり|周囲の地雷|最初のマスは安全です。|地雷がありそうなマスに旗を立てよう。|先に旗を外してください。|すでに開いています。",
      "翻开|插旗|地雷|触雷！|未翻开|已插旗|周围地雷数|第一格是安全的。|在可能有雷的格子插旗。|请先移除旗子。|此格已翻开。",
      "翻開|插旗|地雷|踩到地雷！|未翻開|已插旗|周圍地雷數|第一格是安全的。|在可能有地雷的格子插旗。|請先移除旗子。|此格已翻開。",
      "Abrir|Bandera|Mina|¡Explosión!|Oculta|Con bandera|Minas adyacentes|La primera casilla es segura.|Marca las posibles minas con banderas.|Quita primero la bandera.|Ya está abierta.",
      "Ouvrir|Drapeau|Mine|Explosion !|Masquée|Marquée|Mines voisines|La première case est sûre.|Marque les mines possibles d’un drapeau.|Retire d’abord le drapeau.|Case déjà ouverte.",
      "Aufdecken|Flagge|Mine|Explosion!|Verdeckt|Markiert|Benachbarte Minen|Das erste Feld ist sicher.|Markiere vermutete Minen mit einer Flagge.|Entferne zuerst die Flagge.|Schon aufgedeckt.",
      "Revelar|Bandeira|Mina|Explosão!|Oculta|Marcada|Minas vizinhas|A primeira casa é segura.|Marque possíveis minas com bandeiras.|Remova a bandeira primeiro.|Casa já aberta.",
      "खोलें|झंडा|सुरंग|विस्फोट!|बंद|झंडा लगा है|पास की सुरंगें|पहला खाना सुरक्षित है।|संभावित सुरंगों पर झंडा लगाएँ।|पहले झंडा हटाएँ।|पहले ही खुल चुका है।",
      "اكشف|عَلَم|لغم|انفجار!|مخفية|عليها عَلَم|الألغام المجاورة|الخانة الأولى آمنة.|ضع عَلَمًا حيث تتوقع وجود لغم.|أزل العَلَم أولًا.|الخانة مكشوفة بالفعل.",
      "Открыть|Флаг|Мина|Взрыв!|Закрыто|С флагом|Мин рядом|Первая клетка безопасна.|Отмечайте флагами возможные мины.|Сначала уберите флаг.|Клетка уже открыта.",
      "Buka|Bendera|Ranjau|Meledak!|Tertutup|Ditandai|Ranjau di sekitar|Petak pertama aman.|Tandai dugaan ranjau dengan bendera.|Hapus bendera dulu.|Petak sudah terbuka.",
      "Aç|Bayrak|Mayın|Patladı!|Kapalı|Bayraklı|Komşu mayınlar|İlk kare güvenli.|Mayın olduğunu düşündüğün karelere bayrak koy.|Önce bayrağı kaldır.|Kare zaten açık.",
      "Scopri|Bandiera|Mina|Esplosione!|Coperta|Segnalata|Mine vicine|La prima casella è sicura.|Segna le possibili mine con una bandiera.|Prima togli la bandiera.|Casella già scoperta.",
      "Mở|Cắm cờ|Mìn|Nổ mìn!|Chưa mở|Đã cắm cờ|Số mìn xung quanh|Ô đầu tiên luôn an toàn.|Cắm cờ vào ô bạn nghi có mìn.|Hãy bỏ cờ trước.|Ô đã mở.",
      "เปิด|ปักธง|ระเบิด|ระเบิดแล้ว!|ยังไม่เปิด|ปักธงแล้ว|ระเบิดรอบข้าง|ช่องแรกปลอดภัย|ปักธงตรงช่องที่สงสัยว่ามีระเบิด|เอาธงออกก่อน|ช่องนี้เปิดแล้ว",
      "Openen|Vlag|Mijn|Ontploft!|Verborgen|Gemarkeerd|Mijnen rondom|Het eerste vak is veilig.|Markeer mogelijke mijnen met een vlag.|Haal eerst de vlag weg.|Vak is al open."
    ]);
    local = {
      revealToolLabel: w.reveal, flagToolLabel: w.flag, mineCellLabel: w.mine,
      explodedCellLabel: w.explosion, hiddenCellLabel: w.hidden, flaggedCellLabel: w.flagged,
      numberCellLabel: w.adjacent, newBoardLabel: w.next, dailyBoardLabel: w.daily,
      readyStatus: w.safe, hint: w.mark, playingStatus: w.mark, flaggingStatus: w.mark,
      revealBlockedStatus: w.removeFlag, flagOnRevealedStatus: w.opened,
      lostLabel: w.explosion, lostStatus: w.explosion + ' ' + w.again
    };
  } else if (game === 'solitaire-mini') {
    words("stock waste draw recycle top foundation pile faceUp faceDown auto seed solitaire choosePile", [
      "山札|捨て札|引く|戻す|一番上|組札|場札|表向き|裏向き|自動|シード|カードを引いて、Aからマーク別に重ねよう。|移動先の山を選ぼう。",
      "牌堆|弃牌|抽牌|回收|顶牌|收牌区|列牌|正面朝上|背面朝上|自动|种子|抽一张牌，从 A 开始按花色收牌。|选择要移到的牌堆。",
      "牌堆|棄牌|抽牌|回收|頂牌|收牌區|列牌|正面朝上|背面朝上|自動|種子|抽一張牌，從 A 開始依花色收牌。|選擇要移到的牌堆。",
      "Mazo|Descarte|Robar|Reciclar|Superior|Base|Columna|Boca arriba|Boca abajo|Auto|Semilla|Roba una carta y ordena cada palo desde el as.|Elige una pila de destino.",
      "Pioche|Défausse|Piocher|Recycler|Dessus|Fondation|Colonne|Face visible|Face cachée|Auto|Graine|Pioche et classe chaque couleur à partir de l’as.|Choisis la pile de destination.",
      "Stapel|Ablage|Ziehen|Recyceln|Oben|Zielstapel|Spalte|Offen|Verdeckt|Auto|Startwert|Ziehe eine Karte und sortiere jede Farbe ab dem Ass.|Wähle einen Zielstapel.",
      "Monte|Descarte|Comprar|Reciclar|Topo|Base|Coluna|Virada para cima|Virada para baixo|Auto|Semente|Compre uma carta e ordene cada naipe a partir do ás.|Escolha a pilha de destino.",
      "गड्डी|खुले पत्ते|निकालें|दोहराएँ|ऊपरी पत्ता|आधार|स्तंभ|खुला पत्ता|बंद पत्ता|स्वतः|सीड|पत्ता निकालें और इक्के से हर सूट का क्रम बनाएँ।|पत्ता रखने के लिए ढेर चुनें।",
      "الرزمة|المكشوفة|اسحب|أعد|أعلى ورقة|الأساس|عمود|مكشوفة|مقلوبة|تلقائي|البذرة|اسحب ورقة ورتّب كل نوع بدءًا من الآس.|اختر كومة لنقل الورقة إليها.",
      "Колода|Сброс|Взять|Вернуть|Сверху|База|Столбец|Лицом вверх|Рубашкой вверх|Авто|Код|Берите карты и собирайте каждую масть с туза.|Выберите стопку для переноса.",
      "Dek|Buangan|Ambil|Ulang|Teratas|Fondasi|Kolom|Terbuka|Tertutup|Otomatis|Kode|Ambil kartu dan susun tiap jenis mulai dari as.|Pilih tumpukan tujuan.",
      "Deste|Açık kartlar|Çek|Geri koy|Üst kart|Hedef|Sütun|Açık|Kapalı|Otomatik|Tohum|Kart çek ve her türü astan başlayarak sırala.|Hedef desteyi seç.",
      "Mazzo|Scarti|Pesca|Ricicla|In cima|Base|Colonna|Scoperta|Coperta|Auto|Seme iniziale|Pesca una carta e ordina ogni seme a partire dall’asso.|Scegli la pila di destinazione.",
      "Bộ bài|Bài bỏ|Rút|Trộn lại|Lá trên|Chồng đích|Cột|Ngửa|Úp|Tự động|Mã|Rút bài và xếp từng chất từ quân Át.|Chọn chồng bài đích.",
      "กองจั่ว|กองทิ้ง|จั่ว|วนใหม่|ใบบน|กองหลัก|คอลัมน์|หงาย|คว่ำ|อัตโนมัติ|รหัส|จั่วไพ่แล้วเรียงแต่ละดอกเริ่มจากเอซ|เลือกกองที่จะย้ายไป",
      "Stapel|Afleg|Pak|Terugleggen|Bovenste|Basis|Kolom|Open|Gesloten|Auto|Startcode|Pak een kaart en sorteer elke soort vanaf de aas.|Kies de stapel waar de kaart heen moet."
    ]);
    local = {
      readyStatus: w.solitaire, selectedStatus: w.choosePile, timedReadyStatus: '01:00 · ' + w.solitaire,
      drawLabel: w.draw, drawnLabel: w.draw + ' ·', drawButton: w.draw, recycleLabel: w.recycle,
      autoButton: w.auto, dailyLabel: w.daily, seedLabel: w.seed, timerOffLabel: '—',
      stockLabel: w.stock, wasteLabel: w.waste, stockWasteLabel: w.stock + ' / ' + w.waste,
      wasteTopLabel: w.top, emptyWasteLabel: w.empty, faceUpLabel: w.faceUp, faceDownLabel: w.faceDown,
      foundationRowLabel: w.foundation, foundationStartLabel: w.foundation + ' · A',
      tableauLabel: w.pile, tableauPileLabel: w.pile, tableauSelectedHint: w.choosePile,
      wasteSelectedHint: w.choosePile, invalidTargetHint: w.invalid, emptyStockHint: w.stock + ' · ' + w.empty,
      autoMoveHint: w.auto + ' · ' + w.stuck, autoMoveDoneHint: w.auto + ' · ' + w.done
    };
  } else if (game === 'sequence-flash' || game === 'reaction-tap') {
    words("watch repeat coral sky mint amber replay wait tap soon result sprint perfect fast solid steady", [
      "光る順番を覚えよう。|同じ順番でタップ！|コーラル|空色|ミント|琥珀|もう一度見る|緑を待とう|今タップ！|早すぎ！|結果|5回勝負|完璧|速い|好調|安定",
      "记住闪烁顺序。|按相同顺序点击！|珊瑚红|天蓝|薄荷绿|琥珀黄|再看一次|等待绿灯|现在点！|太早了！|结果|冲刺|完美|很快|不错|平稳",
      "記住閃爍順序。|按相同順序點選！|珊瑚紅|天藍|薄荷綠|琥珀黃|再看一次|等待綠燈|現在點！|太早了！|結果|衝刺|完美|很快|不錯|平穩",
      "Memoriza la secuencia.|¡Toca en el mismo orden!|Coral|Celeste|Menta|Ámbar|Ver de nuevo|Espera al verde|¡Toca ya!|¡Muy pronto!|Resultado|Esprint|Perfecto|Rápido|Muy bien|Constante",
      "Mémorise la séquence.|Touche dans le même ordre !|Corail|Ciel|Menthe|Ambre|Revoir|Attends le vert|Touche !|Trop tôt !|Résultat|Sprint|Parfait|Rapide|Très bien|Régulier",
      "Merke dir die Reihenfolge.|Tippe in derselben Reihenfolge!|Koralle|Himmelblau|Minzgrün|Bernstein|Erneut zeigen|Warte auf Grün|Jetzt!|Zu früh!|Ergebnis|Sprint|Perfekt|Schnell|Gut|Stabil",
      "Memorize a sequência.|Toque na mesma ordem!|Coral|Azul-céu|Menta|Âmbar|Rever|Espere o verde|Toque já!|Cedo demais!|Resultado|Sprint|Perfeito|Rápido|Muito bem|Constante",
      "क्रम याद करें।|उसी क्रम में टैप करें!|मूंगा|आसमानी|पुदीना|अंबर|फिर देखें|हरे रंग का इंतज़ार करें|अब टैप करें!|बहुत जल्दी!|नतीजा|स्प्रिंट|बेहतरीन|तेज़|बढ़िया|स्थिर",
      "احفظ ترتيب الأضواء.|اضغط بالترتيب نفسه!|مرجاني|سماوي|نعناعي|كهرماني|عرض مجددًا|انتظر الأخضر|اضغط الآن!|مبكرًا جدًا!|النتيجة|سباق|ممتاز|سريع|جيد|ثابت",
      "Запомните порядок вспышек.|Нажмите в том же порядке!|Коралловый|Голубой|Мятный|Янтарный|Повторить|Ждите зелёного|Жмите!|Рано!|Результат|Спринт|Идеально|Быстро|Хорошо|Стабильно",
      "Ingat urutan lampu.|Ketuk dengan urutan yang sama!|Koral|Biru langit|Mint|Kuning madu|Lihat lagi|Tunggu hijau|Ketuk!|Terlalu awal!|Hasil|Sprint|Sempurna|Cepat|Bagus|Stabil",
      "Işıkların sırasını ezberle.|Aynı sırayla dokun!|Mercan|Gök mavisi|Nane|Kehribar|Tekrar göster|Yeşili bekle|Şimdi dokun!|Çok erken!|Sonuç|Sprint|Kusursuz|Hızlı|İyi|Dengeli",
      "Memorizza la sequenza.|Tocca nello stesso ordine!|Corallo|Celeste|Menta|Ambra|Rivedi|Aspetta il verde|Tocca ora!|Troppo presto!|Risultato|Sprint|Perfetto|Veloce|Bene|Costante",
      "Ghi nhớ thứ tự đèn sáng.|Chạm theo đúng thứ tự!|San hô|Xanh trời|Bạc hà|Hổ phách|Xem lại|Chờ màu xanh lá|Chạm ngay!|Quá sớm!|Kết quả|Nước rút|Hoàn hảo|Nhanh|Tốt|Ổn định",
      "จำลำดับไฟกะพริบ|แตะตามลำดับเดิม!|ปะการัง|ฟ้า|มิ้นต์|อำพัน|ดูอีกครั้ง|รอสีเขียว|แตะเลย!|เร็วเกินไป!|ผล|สปีด|ยอดเยี่ยม|เร็ว|ดี|สม่ำเสมอ",
      "Onthoud de volgorde.|Tik in dezelfde volgorde!|Koraal|Hemelsblauw|Mint|Amber|Nogmaals zien|Wacht op groen|Tik nu!|Te vroeg!|Resultaat|Sprint|Perfect|Snel|Goed|Stabiel"
    ]);
    if (game === 'sequence-flash') {
      local = {
        showingLabel: w.watch, inputLabel: w.turn, successLabel: w.good,
        coralLabel: w.coral, skyLabel: w.sky, mintLabel: w.mint, amberLabel: w.amber,
        replayButton: w.replay, showingStatus: w.watch, inputStatus: w.repeat, successStatus: w.good,
        previewIdle: w.watch, readyStatus: w.watch, hint: w.repeat,
        mobileFlowReady: w.watch, mobileFlowWatch: w.watch, mobileFlowInput: w.repeat
      };
    } else {
      const notes = { classic: '1× · ' + w.wait, sprint: '5× · ' + w.wait, daily: '5× · ' + w.dailyNote };
      local = {
        grades: [w.perfect, w.fast, w.solid, w.steady], targetAria: w.tap,
        modeLabels: { classic: w.classic, sprint: w.sprint, daily: w.daily },
        modeDescriptions: notes, modeNotes: notes,
        phaseLabels: { ready: w.ready, waiting: w.wait, armed: w.tap, feedback: w.result, complete: w.done },
        kickers: { ready: w.start, waiting: w.wait, armed: w.tap, complete: w.restart },
        statuses: {
          ready: w.wait, waiting: w.wait, armed: w.tap, feedback: w.result, hit: w.good,
          falseStart: w.soon, complete: w.done
        },
        details: {
          ready: w.wait, waiting: '{ms} ms', armed: w.tap, hit: w.result + ' · {ms} ms',
          falseStart: w.soon, dailyComplete: w.daily + ' · ' + w.done, complete: w.done
        }
      };
    }
  } else if (game === 'bubble-pop' || game === 'color-lines') {
    words("bubbleTitle bubbles pop againTap shuffle shuffled refund chain best line move freeCell blocked cleared", [
      "バブルポップ|個|同じ色の泡を2つ以上選ぼう。|もう一度タップで割る。|シャッフルしよう。|並べ替えました。|あと1手追加|連鎖ボーナス|おすすめ|同じ色のボールを一列に5個並べよう。|ボールを選んで空きマスに移動。|道が通る空きマスを選ぼう。|道がふさがっています。|ライン消去！",
      "泡泡消除|个泡泡|选择至少两个相邻的同色泡泡。|再点一次消除。|请重新洗牌。|已重新排列。|步数 +1|连击奖励|推荐|将五颗同色球排成一线。|选择彩球并移动到空格。|选择可到达的空格。|路线被挡住了。|已消除一行！",
      "泡泡消除|個泡泡|選擇至少兩個相鄰的同色泡泡。|再點一次消除。|請重新洗牌。|已重新排列。|步數 +1|連擊獎勵|推薦|將五顆同色球排成一直線。|選擇彩球並移到空格。|選擇可到達的空格。|路線被擋住了。|已連線消除！",
      "Explota burbujas|burbujas|Elige al menos dos burbujas juntas del mismo color.|Toca de nuevo para explotarlas.|Mezcla las burbujas.|Burbujas mezcladas.|+1 movimiento|Bono en cadena|Sugerencia|Alinea cinco bolas del mismo color.|Mueve una bola a una casilla vacía.|Elige una casilla con camino libre.|Camino bloqueado.|¡Línea eliminada!",
      "Éclate les bulles|bulles|Choisis au moins deux bulles voisines de même couleur.|Retouche pour les éclater.|Mélange les bulles.|Bulles mélangées.|+1 coup|Bonus en chaîne|Conseil|Aligne cinq billes de même couleur.|Déplace une bille sur une case vide.|Choisis une case accessible.|Chemin bloqué.|Ligne effacée !",
      "Blasen platzen|Blasen|Wähle mindestens zwei gleichfarbige Nachbarn.|Tippe zum Platzen erneut.|Mische die Blasen.|Neu gemischt.|+1 Zug|Kettenbonus|Tipp|Bilde eine Reihe aus fünf gleichfarbigen Kugeln.|Ziehe eine Kugel auf ein leeres Feld.|Wähle ein erreichbares leeres Feld.|Weg blockiert.|Reihe entfernt!",
      "Estoure as bolhas|bolhas|Escolha duas ou mais bolhas vizinhas da mesma cor.|Toque de novo para estourar.|Embaralhe as bolhas.|Bolhas embaralhadas.|+1 jogada|Bônus em cadeia|Dica|Alinhe cinco bolas da mesma cor.|Mova uma bola para uma casa vazia.|Escolha uma casa com caminho livre.|Caminho bloqueado.|Linha eliminada!",
      "बुलबुले फोड़ें|बुलबुले|एक ही रंग के कम से कम दो पास के बुलबुले चुनें।|फोड़ने के लिए फिर टैप करें।|बुलबुले फेरें।|बुलबुले फेर दिए गए।|+1 चाल|शृंखला बोनस|सुझाव|एक ही रंग की पाँच गेंदें एक पंक्ति में लगाएँ।|गेंद को खाली खाने में ले जाएँ।|खुले रास्ते वाला खाली खाना चुनें।|रास्ता बंद है।|पंक्ति हटा दी गई!",
      "فرقعة الفقاعات|فقاعات|اختر فقاعتين متجاورتين على الأقل من اللون نفسه.|اضغط مجددًا لفرقعتها.|اخلط الفقاعات.|تم خلط الفقاعات.|حركة إضافية|مكافأة التسلسل|اقتراح|رتّب خمس كرات من لون واحد على خط واحد.|انقل كرة إلى خانة فارغة.|اختر خانة فارغة يمكن الوصول إليها.|المسار مسدود.|أُزيل الخط!",
      "Лопни пузыри|пуз.|Выберите от двух соседних пузырей одного цвета.|Нажмите ещё раз, чтобы лопнуть.|Перемешайте поле.|Поле перемешано.|+1 ход|Бонус за цепочку|Подсказка|Соберите в ряд пять шаров одного цвета.|Переместите шар на пустую клетку.|Выберите доступную пустую клетку.|Путь закрыт.|Линия убрана!",
      "Pecah gelembung|gelembung|Pilih minimal dua gelembung sewarna yang berdampingan.|Ketuk lagi untuk memecahkan.|Acak gelembung.|Gelembung diacak.|+1 langkah|Bonus berantai|Saran|Sejajarkan lima bola sewarna.|Pindahkan bola ke petak kosong.|Pilih petak kosong yang bisa dicapai.|Jalur terhalang.|Baris terhapus!",
      "Balon patlat|balon|Aynı renkte en az iki komşu balon seç.|Patlatmak için tekrar dokun.|Balonları karıştır.|Balonlar karıştı.|+1 hamle|Zincir bonusu|İpucu|Aynı renkten beş topu hizala.|Bir topu boş kareye taşı.|Ulaşılabilir boş bir kare seç.|Yol kapalı.|Sıra temizlendi!",
      "Scoppia le bolle|bolle|Scegli almeno due bolle vicine dello stesso colore.|Tocca ancora per scoppiarle.|Mescola le bolle.|Bolle mescolate.|+1 mossa|Bonus catena|Suggerimento|Allinea cinque palline dello stesso colore.|Sposta una pallina in una casella vuota.|Scegli una casella vuota raggiungibile.|Passaggio bloccato.|Linea rimossa!",
      "Nổ bong bóng|bong bóng|Chọn ít nhất hai bóng cùng màu liền nhau.|Chạm lần nữa để làm nổ.|Hãy xáo trộn bóng.|Đã xáo trộn bóng.|+1 lượt|Thưởng chuỗi|Gợi ý|Xếp năm bóng cùng màu thẳng hàng.|Di chuyển bóng vào ô trống.|Chọn ô trống có đường đi.|Đường bị chặn.|Đã xóa hàng!",
      "เจาะฟองสบู่|ฟอง|เลือกฟองสีเดียวกันที่ติดกันอย่างน้อยสองฟอง|แตะอีกครั้งให้แตก|สลับฟองสบู่|สลับฟองแล้ว|+1 ตา|โบนัสต่อเนื่อง|แนะนำ|เรียงลูกบอลสีเดียวกันห้าลูกในแนวเดียวกัน|ย้ายลูกบอลไปช่องว่าง|เลือกช่องว่างที่มีทางไปถึง|ทางถูกปิด|ลบแถวแล้ว!",
      "Bellen knappen|bellen|Kies minstens twee aangrenzende bellen van dezelfde kleur.|Tik nogmaals om ze te laten knappen.|Schud de bellen.|Bellen geschud.|+1 zet|Ketenbonus|Tip|Zet vijf ballen van dezelfde kleur op een rij.|Verplaats een bal naar een leeg vak.|Kies een bereikbaar leeg vak.|Pad geblokkeerd.|Rij gewist!"
    ]);
    if (game === 'bubble-pop') {
      local = {
        modeLabel: w.bubbleTitle, canvasTitle: w.bubbleTitle, canvasSub: w.againTap,
        hint: w.pop, mobileHint: w.pop, readyStatus: w.pop, playingStatus: w.againTap,
        selectionSuffix: w.bubbles, selectionSingle: '1 · ' + w.pop, selectionStatus: w.selected,
        selectionTapAgain: w.againTap, singleBubbleStatus: w.pop, needGroupStatus: w.pop,
        moveRefundStatus: w.refund, chainBonusStatus: w.chain, shuffleReadyStatus: w.shuffle,
        shuffleStatus: w.shuffled, clearStatus: w.selected + ' · ' + w.none, popStatus: w.good,
        gameoverLabel: w.stuck, gameoverStatus: w.stuck + ' · ' + w.again, bestOpening: w.best
      };
    } else {
      local = {
        resetButton: w.next, readyStatus: w.move, hint: w.line, selectedStatus: w.freeCell,
        mobileFlowReady: w.move, mobileFlowSelected: w.freeCell, clearStatus: w.cleared,
        spawnClearStatus: w.cleared, blockedStatus: w.blocked, emptyStatus: w.move,
        moveStatus: w.good + ' ' + w.line
      };
    }
  } else if (game === 'snake' || game === 'brick-breaker') {
    words("steer apple wrap wrapHint wall body streak bonus bonusApple paddle breakBricks bounce rebound", [
      "スワイプか矢印キーで方向転換。|リンゴを食べ、壁を避けよう。|壁抜け|端を通ると反対側に出ます。|壁に衝突！|自分の体に衝突！|連続|ボーナス|ボーナスリンゴ|左右にドラッグしてバーを移動。|ボールを返してブロックを壊そう。|壁で反射！|ナイスレシーブ！",
      "滑动或按方向键转向。|吃苹果，避开墙壁。|穿墙|越过边缘会从对面出现。|撞墙了！|撞到自己了！|连击|奖励|奖励苹果|左右拖动挡板。|接住球，击碎砖块。|撞墙反弹！|接得好！",
      "滑動或按方向鍵轉向。|吃蘋果，避開牆壁。|穿牆|越過邊緣會從對面出現。|撞牆了！|撞到自己了！|連擊|獎勵|獎勵蘋果|左右拖曳擋板。|接住球，擊碎磚塊。|撞牆反彈！|接得好！",
      "Desliza o usa las flechas para girar.|Come manzanas y evita los muros.|Sin muros|Cruza un borde para salir por el opuesto.|¡Choque con el muro!|¡Chocaste contigo!|Racha|Bono|Manzana extra|Arrastra la pala a izquierda o derecha.|Devuelve la pelota para romper los ladrillos.|Rebote en la pared.|¡Buena devolución!",
      "Balaye ou utilise les flèches pour tourner.|Mange les pommes et évite les murs.|Sans murs|Traverse un bord pour ressortir à l’opposé.|Mur heurté !|Tu as touché ta queue !|Série|Bonus|Pomme bonus|Fais glisser la raquette horizontalement.|Renvoie la balle pour casser les briques.|Rebond sur le mur.|Bien renvoyé !",
      "Wische oder lenke mit den Pfeiltasten.|Friss Äpfel und meide die Wände.|Ohne Wände|Am Rand kommst du auf der Gegenseite heraus.|Wand getroffen!|Dich selbst getroffen!|Serie|Bonus|Bonusapfel|Ziehe den Schläger nach links oder rechts.|Spiele den Ball zurück und zerstöre die Steine.|Von der Wand abgeprallt.|Gut zurückgespielt!",
      "Deslize ou use as setas para virar.|Coma maçãs e evite as paredes.|Sem paredes|Atravesse a borda para sair do lado oposto.|Bateu na parede!|Bateu em si mesmo!|Sequência|Bônus|Maçã bônus|Arraste a barra para os lados.|Rebata a bola para quebrar os tijolos.|A bola bateu na parede.|Boa defesa!",
      "मुड़ने के लिए स्वाइप करें या तीर कुंजियाँ दबाएँ।|सेब खाएँ और दीवारों से बचें।|बिना दीवार|किनारा पार करके दूसरी ओर निकलें।|दीवार से टकरा गए!|खुद से टकरा गए!|लगातार|बोनस|बोनस सेब|पैडल को दाएँ या बाएँ खिसकाएँ।|गेंद लौटाकर ईंटें तोड़ें।|गेंद दीवार से उछली।|बढ़िया बचाव!",
      "اسحب أو استخدم الأسهم لتغيير الاتجاه.|كُل التفاح وتجنّب الجدران.|بلا جدران|اعبر الحافة لتظهر من الجهة المقابلة.|اصطدمت بالجدار!|اصطدمت بجسمك!|سلسلة|مكافأة|تفاحة إضافية|اسحب المضرب يمينًا ويسارًا.|رُدّ الكرة لكسر الطوب.|ارتدت الكرة عن الجدار.|صدّ رائع!",
      "Проведите пальцем или нажмите стрелку для поворота.|Собирайте яблоки и избегайте стен.|Без стен|Выйдите за край, чтобы появиться напротив.|Удар о стену!|Столкновение с хвостом!|Серия|Бонус|Бонусное яблоко|Перемещайте платформу влево и вправо.|Отбивайте мяч и разбивайте кирпичи.|Отскок от стены.|Отлично отбито!",
      "Geser atau gunakan tombol panah untuk berbelok.|Makan apel dan hindari dinding.|Tanpa dinding|Lewati tepi untuk muncul di sisi lain.|Menabrak dinding!|Menabrak diri sendiri!|Beruntun|Bonus|Apel bonus|Geser pemukul ke kiri atau kanan.|Pantulkan bola untuk menghancurkan bata.|Bola memantul dari dinding.|Pantulan bagus!",
      "Yön vermek için kaydır veya ok tuşlarını kullan.|Elmaları ye, duvarlardan kaçın.|Duvarsız|Kenarı geçince karşı taraftan çıkarsın.|Duvara çarptın!|Kendine çarptın!|Seri|Bonus|Bonus elma|Raketi sağa sola sürükle.|Topu geri sektirerek tuğlaları kır.|Top duvardan sekti.|Güzel karşılama!",
      "Scorri o usa le frecce per girare.|Mangia le mele ed evita i muri.|Senza muri|Oltrepassa un bordo per uscire da quello opposto.|Hai colpito il muro!|Hai urtato la coda!|Serie|Bonus|Mela bonus|Trascina la barra a destra e a sinistra.|Respingi la palla per rompere i mattoni.|Rimbalzo sul muro.|Bella risposta!",
      "Vuốt hoặc dùng phím mũi tên để rẽ.|Ăn táo và tránh tường.|Xuyên tường|Qua mép này để xuất hiện ở mép đối diện.|Đâm vào tường!|Đâm vào thân mình!|Chuỗi|Thưởng|Táo thưởng|Kéo thanh đỡ sang trái hoặc phải.|Đỡ bóng để phá gạch.|Bóng bật vào tường.|Đỡ tốt!",
      "ปัดหรือใช้ปุ่มลูกศรเพื่อเลี้ยว|กินแอปเปิลและหลบกำแพง|ไร้กำแพง|ข้ามขอบแล้วจะออกอีกด้าน|ชนกำแพง!|ชนตัวเอง!|ต่อเนื่อง|โบนัส|แอปเปิลโบนัส|ลากไม้รับลูกไปทางซ้ายหรือขวา|รับลูกบอลเพื่อทำลายอิฐ|ลูกบอลเด้งจากกำแพง|รับได้ดี!",
      "Veeg of gebruik de pijltjes om te sturen.|Eet appels en ontwijk de muren.|Zonder muren|Ga over de rand en kom aan de overkant uit.|Tegen de muur!|Jezelf geraakt!|Reeks|Bonus|Bonusappel|Sleep de balk naar links of rechts.|Kaats de bal terug en breek de stenen.|De bal stuitert tegen de muur.|Goed teruggekaatst!"
    ]);
    if (game === 'snake') {
      local = {
        modeClassicLabel: w.classic, modeTimedLabel: w.timed, modeWrapLabel: w.wrap, wrapModeLabel: w.wrap,
        modeClassicNote: w.apple, modeTimedNote: w.timed + ' · ' + w.apple, modeWrapNote: w.wrapHint,
        startLabel: w.start, startingLabel: w.play, pauseLabel: w.pause, resumeLabel: w.resume,
        restartLabel: w.restart, playingTag: w.play, statusReady: w.steer, statusPlaying: w.play,
        statusPaused: w.paused, statusWin: w.done, statusGameOver: w.lost, statusTimeout: w.timeout,
        hitBodyStatus: w.body, hitWallStatus: w.wall, timerIdleLabel: '—',
        mobileHint: w.steer, mobileHintTimed: w.steer, mobileHintWrap: w.steer, mobileHintClassic: w.steer,
        streakLabel: w.streak, streakIdleLabel: w.streak + ' ×0',
        bonusActiveLabel: w.bonusApple, bonusRewardLabel: w.bonus + ' +{points}',
        bonusNextLabel: w.bonus + ' →', bonusReadyLabel: w.bonus + ' ✓'
      };
    } else {
      local = {
        readyStatus: w.breakBricks, playingStatus: w.breakBricks, hint: '← → · ' + w.paddle, mobileHint: w.paddle,
        mobileFlowReady: w.paddle, mobileFlowPlaying: w.breakBricks, mobileFlowPaused: w.resume,
        loseLifeStatus: '♥ −1 · ' + w.paddle, paddleHitStatus: w.rebound,
        brickHitStatus: w.good, wallHitStatus: w.bounce
      };
    }
  }

  if (!local) return;
  window.RPGameCopy = window[key] = Object.assign({}, window[key], common, local);
})();


