/* Party draw labels used by the controls, canvas and CSV export.
 * The locale generator uses this same translator in Node. */
(function () {
  'use strict';
  const blocks = [];
  function add(strings) { blocks.push(strings); }
  add({
    "en": "Prizes|Passengers|Start the bus|Stalls|Teams|Open the market|Finish order|Cross the bridge|Start the race|1st|2nd|Prize {n}|Group name|Capacity|Rank|Name|Time (s)|Group|{n} of {m} participants",
    "ja": "賞の設定|乗客|バスを出発させる|屋台|チーム|夜市を開く|ゴール順|橋を渡る|レース開始|1等|2等|{n}等|グループ名|定員|順位|名前|時間（秒）|グループ|全{m}人中{n}人",
    "zh-cn": "奖项|乘客|发车|摊位|队伍|夜市开张|完赛顺序|开始过桥|开始比赛|一等奖|二等奖|{n}等奖|组名|名额|排名|姓名|用时（秒）|分组|已分配 {n} 人，共 {m} 人",
    "zh-tw": "獎項|乘客|發車|攤位|隊伍|夜市開張|完賽順序|開始過橋|開始比賽|一等獎|二等獎|{n} 等獎|組名|名額|名次|姓名|時間（秒）|分組|已分配 {n} 人，共 {m} 人",
    "es": "Premios|Pasajeros|Arrancar el bus|Puestos|Equipos|Abrir el mercado|Orden de llegada|Cruzar el puente|Iniciar carrera|1.º|2.º|Premio {n}|Nombre del grupo|Plazas|Puesto|Nombre|Tiempo (s)|Grupo|{n} de {m} participantes",
    "fr": "Lots|Passagers|Démarrer le bus|Stands|Équipes|Ouvrir le marché|Classement|Traverser le pont|Lancer la course|1er|2e|Lot {n}|Nom du groupe|Places|Rang|Nom|Temps (s)|Groupe|{n} sur {m} participants",
    "de": "Preise|Fahrgäste|Bus starten|Stände|Teams|Markt öffnen|Zieleinlauf|Brücke überqueren|Rennen starten|1. Platz|2. Platz|Preis {n}|Gruppenname|Plätze|Platz|Name|Zeit (s)|Gruppe|{n} von {m} Personen",
    "pt-br": "Prêmios|Passageiros|Dar a partida|Barracas|Equipes|Abrir a feira|Classificação|Cruzar a ponte|Iniciar corrida|1º|2º|Prêmio {n}|Nome do grupo|Vagas|Posição|Nome|Tempo (s)|Grupo|{n} de {m} participantes",
    "it": "Premi|Passeggeri|Avvia il bus|Banchi|Squadre|Apri il mercato|Ordine d’arrivo|Attraversa il ponte|Avvia la gara|1°|2°|Premio {n}|Nome del gruppo|Posti|Posizione|Nome|Tempo (s)|Gruppo|{n} su {m} partecipanti",
    "ru": "Призы|Пассажиры|Отправить автобус|Лавки|Команды|Открыть рынок|Порядок финиша|Перейти мост|Начать заплыв|1-е|2-е|Приз {n}|Имя группы|Мест|Место|Имя|Время (с)|Группа|Участники — {n} из {m}",
    "ar": "الجوائز|الركاب|تشغيل الحافلة|الأكشاك|الفرق|فتح السوق|ترتيب الوصول|عبور الجسر|بدء السباق|الأول|الثاني|الجائزة {n}|اسم المجموعة|السعة|المركز|الاسم|الوقت (ث)|المجموعة|{n} من أصل {m} مشاركًا",
    "hi": "इनाम|यात्री|बस चलाएँ|दुकानें|टीमें|बाज़ार खोलें|अंतिम क्रम|पुल पार करें|दौड़ शुरू करें|पहला|दूसरा|इनाम {n}|समूह का नाम|सीटें|स्थान|नाम|समय (सेकंड)|समूह|{m} में से {n} प्रतिभागी",
    "tr": "Ödüller|Yolcular|Otobüsü çalıştır|Tezgâhlar|Takımlar|Pazarı aç|Bitiş sırası|Köprüyü geç|Yarışı başlat|1.|2.|{n}. ödül|Grup adı|Kapasite|Sıra|İsim|Süre (sn)|Grup|{m} katılımcıdan {n} kişi",
    "id": "Hadiah|Penumpang|Jalankan bus|Kios|Tim|Buka pasar|Urutan finis|Seberangi jembatan|Mulai lomba|Ke-1|Ke-2|Hadiah {n}|Nama grup|Kapasitas|Peringkat|Nama|Waktu (d)|Grup|{n} dari {m} peserta",
    "vi": "Giải|Hành khách|Cho xe chạy|Quầy|Đội|Mở chợ|Thứ tự về đích|Qua cầu|Bắt đầu đua|Nhất|Nhì|Giải {n}|Tên nhóm|Số chỗ|Hạng|Tên|Thời gian (giây)|Nhóm|{n} trên {m} người",
    "th": "รางวัล|ผู้โดยสาร|ออกรถ|ร้านค้า|ทีม|เปิดตลาด|ลำดับเข้าเส้นชัย|ข้ามสะพาน|เริ่มแข่ง|ที่ 1|ที่ 2|รางวัลที่ {n}|ชื่อกลุ่ม|จำนวนที่นั่ง|อันดับ|ชื่อ|เวลา (วินาที)|กลุ่ม|{n} จาก {m} คน",
    "nl": "Prijzen|Reizigers|Start de bus|Kramen|Teams|Open de markt|Eindstand|Steek de brug over|Start de race|1e|2e|Prijs {n}|Groepsnaam|Aantal plaatsen|Plaats|Naam|Tijd (s)|Groep|{n} van {m} deelnemers"
  });

  add({
    "en": "Enter 2 to 60 names.|Enter a name for each group.|Use a positive whole number.|Too many seats for this list.|Match the total to your list.|Check your settings|Enter your names|Skip to results|New draw|Waiting for the first finish|No results yet.|Sample list · Paste to replace.",
    "ja": "2〜60人の名前を入力してください。|各グループに名前を付けてください。|1以上の整数を入力してください。|座席が人数より多くなっています。|定員の合計を参加人数に合わせてください。|設定を確認してください|名簿を入力してください|結果までスキップ|再抽選|最初の到着を待っています|まだ結果はありません。|入力例・貼り付けると置き換わります",
    "zh-cn": "请输入 2 到 60 个名字。|请为每组命名。|请输入正整数。|座位数超过了人数。|总名额应与名单人数一致。|请检查设置|请输入名单|直接看结果|重新抽签|等待第一人到达|暂无结果。|示例名单，粘贴即可替换。",
    "zh-tw": "請輸入 2 到 60 個名字。|請為每組命名。|請輸入正整數。|座位數超過了人數。|總名額應與名單人數一致。|請檢查設定|請輸入名單|直接看結果|重新抽籤|等待第一人抵達|尚無結果。|範例名單，貼上即可取代。",
    "es": "Escribe entre 2 y 60 nombres.|Pon nombre a cada grupo.|Usa un número entero positivo.|Hay más plazas que personas.|Iguala las plazas al número de participantes.|Revisa la configuración|Introduce los nombres|Ver resultados|Nuevo sorteo|Esperando la primera llegada|Aún no hay resultados.|Ejemplo · Pega tu lista para sustituirlo.",
    "fr": "Entrez de 2 à 60 noms.|Nommez chaque groupe.|Entrez un entier positif.|Il y a trop de places pour cette liste.|Prévoyez une place par participant.|Vérifiez les réglages|Saisissez les noms|Voir les résultats|Nouveau tirage|En attente de la première arrivée|Aucun résultat pour le moment.|Exemple · Collez votre liste pour le remplacer.",
    "de": "Gib 2 bis 60 Namen ein.|Benenne jede Gruppe.|Gib eine ganze Zahl ab 1 ein.|Mehr Plätze als Personen.|Die Zahl der Plätze muss zur Liste passen.|Einstellungen prüfen|Namen eingeben|Zum Ergebnis|Neu auslosen|Warte auf die erste Ankunft|Noch kein Ergebnis.|Beispiel · Zum Ersetzen Liste einfügen.",
    "pt-br": "Insira de 2 a 60 nomes.|Dê um nome a cada grupo.|Use um número inteiro positivo.|Há mais vagas do que pessoas.|Ajuste o total de vagas ao número de pessoas.|Confira as configurações|Insira os nomes|Ver resultados|Novo sorteio|Aguardando a primeira chegada|Ainda não há resultados.|Exemplo · Cole sua lista para substituir.",
    "it": "Inserisci da 2 a 60 nomi.|Dai un nome a ogni gruppo.|Usa un numero intero positivo.|Ci sono più posti che persone.|Prevedi un posto per partecipante.|Verifica le impostazioni|Inserisci i nomi|Vai ai risultati|Nuovo sorteggio|In attesa del primo arrivo|Ancora nessun risultato.|Esempio · Incolla il tuo elenco per sostituirlo.",
    "ru": "Введите от 2 до 60 имён.|Назовите каждую группу.|Введите целое число от 1.|Мест больше, чем участников.|Число мест должно совпадать с числом участников.|Проверьте настройки|Введите имена|К результатам|Новый розыгрыш|Ожидаем первого участника|Результатов пока нет.|Пример · Вставьте свой список для замены.",
    "ar": "أدخل من 2 إلى 60 اسمًا.|أدخل اسمًا لكل مجموعة.|أدخل عددًا صحيحًا موجبًا.|المقاعد أكثر من المشاركين.|اجعل مجموع المقاعد مساويًا لعدد المشاركين.|تحقق من الإعدادات|أدخل الأسماء|عرض النتائج|قرعة جديدة|بانتظار أول من يصل|لا توجد نتائج بعد.|قائمة تجريبية، الصق قائمتك لاستبدالها.",
    "hi": "2 से 60 नाम लिखें।|हर समूह का नाम लिखें।|1 या उससे बड़ी पूर्ण संख्या लिखें।|सीटें लोगों से ज़्यादा हैं।|सीटों की कुल संख्या लोगों के बराबर रखें।|सेटिंग जाँचें|नाम दर्ज करें|नतीजे देखें|नया ड्रॉ|पहले खिलाड़ी का इंतज़ार है|अभी कोई नतीजा नहीं।|उदाहरण · बदलने के लिए अपनी सूची पेस्ट करें।",
    "tr": "2 ile 60 arasında isim girin.|Her gruba bir ad verin.|Pozitif bir tam sayı girin.|Koltuk sayısı katılımcıdan fazla.|Toplam kontenjanı kişi sayısına eşitleyin.|Ayarları kontrol edin|İsimleri girin|Sonuçlara geç|Yeni çekiliş|İlk varan bekleniyor|Henüz sonuç yok.|Örnek · Değiştirmek için listenizi yapıştırın.",
    "id": "Masukkan 2 hingga 60 nama.|Beri nama setiap grup.|Masukkan bilangan bulat positif.|Kursi melebihi jumlah peserta.|Samakan jumlah kursi dengan peserta.|Periksa pengaturan|Masukkan nama|Lihat hasil|Undi lagi|Menunggu yang pertama tiba|Belum ada hasil.|Contoh · Tempel daftar Anda untuk menggantinya.",
    "vi": "Nhập từ 2 đến 60 tên.|Đặt tên cho từng nhóm.|Nhập một số nguyên dương.|Số chỗ nhiều hơn số người.|Đặt tổng số chỗ bằng số người.|Kiểm tra cài đặt|Nhập danh sách tên|Xem kết quả|Bốc thăm lại|Đang chờ người đầu tiên|Chưa có kết quả.|Danh sách mẫu · Dán để thay thế.",
    "th": "กรอก 2–60 ชื่อ|ใส่ชื่อให้ทุกกลุ่ม|กรอกจำนวนเต็มตั้งแต่ 1 ขึ้นไป|มีที่นั่งมากกว่าจำนวนคน|ปรับจำนวนที่นั่งรวมให้เท่ากับจำนวนคน|ตรวจสอบการตั้งค่า|กรอกรายชื่อ|ข้ามไปดูผล|จับฉลากใหม่|กำลังรอคนแรกเข้าเส้นชัย|ยังไม่มีผล|รายชื่อตัวอย่าง · วางเพื่อแทนที่",
    "nl": "Voer 2 tot 60 namen in.|Geef elke groep een naam.|Vul een positief geheel getal in.|Er zijn meer plaatsen dan mensen.|Zorg voor één plaats per deelnemer.|Controleer de instellingen|Voer de namen in|Naar de uitslag|Opnieuw loten|Wachten op de eerste aankomst|Nog geen uitslag.|Voorbeeld · Plak je eigen lijst om dit te vervangen."
  });

  add({
    "en": "Finished. Replay to see the same round.|Round interrupted. Please restart.|Live · Results appear as players finish.|Copied|Press Ctrl+C to copy the selection.|Clear the entire list?",
    "ja": "終了しました。「リプレイ」で同じゲームを確認できます。|中断しました。もう一度始めてください。|進行中・到着順に結果が表示されます。|コピーしました|Ctrl+Cで選択範囲をコピーしてください。|名簿をすべて消しますか？",
    "zh-cn": "已结束，点击回放可查看本轮。|本轮中断，请重新开始。|进行中，结果会按到达顺序显示。|已复制|按 Ctrl+C 复制所选内容。|确定清空整个名单吗？",
    "zh-tw": "已結束，點選重播即可查看本輪。|本輪中斷，請重新開始。|進行中，結果會依抵達順序顯示。|已複製|按 Ctrl+C 複製所選內容。|確定清空整份名單嗎？",
    "es": "Fin de la ronda. Pulsa Repetir para verla de nuevo.|Ronda interrumpida. Vuelve a empezar.|En juego · Verás los resultados al llegar.|Copiado|Pulsa Ctrl+C para copiar la selección.|¿Borrar toda la lista?",
    "fr": "Terminé. Sélectionnez « Revoir » pour revoir la manche.|Manche interrompue. Relancez le jeu.|En cours · Les résultats s’affichent à chaque arrivée.|Copié|Appuyez sur Ctrl+C pour copier la sélection.|Effacer toute la liste ?",
    "de": "Fertig. Mit „Wiederholen“ siehst du dieselbe Runde.|Runde unterbrochen. Starte erneut.|Live · Die Ergebnisse erscheinen beim Zieleinlauf.|Kopiert|Kopiere die Auswahl mit Strg+C.|Die gesamte Liste löschen?",
    "pt-br": "Fim da rodada. Toque em Rever para assistir de novo.|Rodada interrompida. Inicie novamente.|Ao vivo · Os resultados aparecem a cada chegada.|Copiado|Pressione Ctrl+C para copiar a seleção.|Apagar toda a lista?",
    "it": "Gara finita. Seleziona Rivedi per guardarla di nuovo.|Turno interrotto. Riavvia la partita.|In corso · I risultati appaiono a ogni arrivo.|Copiato|Premi Ctrl+C per copiare la selezione.|Cancellare l’intero elenco?",
    "ru": "Готово. Нажмите «Повтор», чтобы посмотреть раунд ещё раз.|Раунд прерван. Начните заново.|В игре · Результаты появляются по мере финиша.|Скопировано|Нажмите Ctrl+C, чтобы скопировать выделенное.|Очистить весь список?",
    "ar": "انتهت الجولة. اختر إعادة العرض لمشاهدتها مرة أخرى.|توقفت الجولة. ابدأ من جديد.|مباشر · تظهر النتائج عند وصول المشاركين.|تم النسخ|اضغط على Ctrl+C لنسخ التحديد.|هل تريد مسح القائمة بالكامل؟",
    "hi": "दौर पूरा हुआ। वही दौर देखने के लिए फिर देखें दबाएँ।|दौर रुक गया। फिर से शुरू करें।|जारी है · पहुँचते ही नतीजे दिखेंगे।|कॉपी हो गया|चुने गए नतीजे कॉपी करने के लिए Ctrl+C दबाएँ।|पूरी सूची हटाएँ?",
    "tr": "Bitti. Aynı turu izlemek için Tekrar izle’ye basın.|Tur yarıda kaldı. Yeniden başlatın.|Canlı · Katılımcılar bitirdikçe sonuçlar görünür.|Kopyalandı|Seçimi kopyalamak için Ctrl+C’ye basın.|Tüm liste silinsin mi?",
    "id": "Selesai. Pilih Putar ulang untuk melihat ronde ini lagi.|Ronde terhenti. Mulai lagi.|Berlangsung · Hasil muncul saat peserta tiba.|Disalin|Tekan Ctrl+C untuk menyalin pilihan.|Hapus seluruh daftar?",
    "vi": "Đã xong. Chọn Xem lại để xem đúng lượt này.|Lượt chơi bị gián đoạn. Hãy bắt đầu lại.|Đang chơi · Kết quả hiện ra khi từng người về đích.|Đã sao chép|Nhấn Ctrl+C để sao chép phần đã chọn.|Xóa toàn bộ danh sách?",
    "th": "จบรอบแล้ว กดดูซ้ำเพื่อชมรอบเดิม|รอบนี้หยุดชะงัก โปรดเริ่มใหม่|กำลังแข่ง · ผลจะแสดงเมื่อแต่ละคนเข้าเส้นชัย|คัดลอกแล้ว|กด Ctrl+C เพื่อคัดลอกส่วนที่เลือก|ล้างรายชื่อทั้งหมดไหม",
    "nl": "Klaar. Kies Terugkijken om dezelfde ronde te zien.|Ronde onderbroken. Begin opnieuw.|Bezig · De uitslag verschijnt bij elke aankomst.|Gekopieerd|Druk op Ctrl+C om de selectie te kopiëren.|De hele lijst wissen?"
  });

  add({
    "en": "The draw ends when the seats fill up.|People at the same stall are a team.|A splash can lead to a comeback.|Line up in the order the ducks finish.",
    "ja": "席が埋まると抽選終了です。|同じ屋台に入った人がチームになります。|水に落ちても跳ね返って逆転できます。|アヒルがゴールした順に並びます。",
    "zh-cn": "座位满了，抽签就结束。|进入同一个摊位的人组成一队。|落水后还能弹回来反超。|按小鸭到达终点的先后排序。",
    "zh-tw": "座位滿了，抽籤就結束。|進入同一個攤位的人組成一隊。|落水後還能彈回橋上反超。|依小鴨抵達終點的先後排序。",
    "es": "El sorteo acaba al llenarse el bus.|Quienes lleguen al mismo puesto formarán un equipo.|Caer al agua también puede ayudar a remontar.|El orden lo decide la llegada de los patos.",
    "fr": "Le tirage se termine quand le bus est plein.|Les joueurs du même stand forment une équipe.|Même après une chute dans l’eau, on peut remonter.|Suivez l’ordre d’arrivée des canards.",
    "de": "Die Ziehung endet, sobald alle Plätze belegt sind.|Wer am selben Stand landet, gehört zum selben Team.|Auch nach einem Sturz ins Wasser kannst du aufholen.|Die Enten bestimmen die Reihenfolge im Ziel.",
    "pt-br": "O sorteio termina quando o ônibus lota.|Quem chegar à mesma barraca fica na mesma equipe.|Mesmo caindo na água, ainda dá para virar o jogo.|Siga a ordem de chegada dos patos.",
    "it": "Il sorteggio finisce quando tutti i posti sono occupati.|Chi arriva allo stesso banco fa squadra.|Anche chi cade in acqua può rimontare.|Segui l’ordine di arrivo delle paperelle.",
    "ru": "Розыгрыш заканчивается, когда все места заняты.|Кто попал в одну лавку, тот в одной команде.|Даже после падения в воду можно вырваться вперёд.|Порядок определяют утки на финише.",
    "ar": "تنتهي القرعة عند امتلاء المقاعد.|من يصلون إلى الكشك نفسه يشكلون فريقًا.|يمكنك العودة إلى الصدارة حتى بعد السقوط في الماء.|يُحدَّد الترتيب بحسب وصول البط إلى خط النهاية.",
    "hi": "सभी सीटें भरने पर ड्रॉ खत्म होता है।|एक दुकान पर पहुँचने वाले एक ही टीम में होंगे।|पानी में गिरने के बाद भी आगे निकल सकते हैं।|बत्तखों के पहुँचने के हिसाब से क्रम तय होगा।",
    "tr": "Tüm koltuklar dolunca çekiliş biter.|Aynı tezgâha gidenler takım olur.|Suya düşsen de yeniden öne geçebilirsin.|Sırayı ördeklerin bitiş çizgisini geçişi belirler.",
    "id": "Undian selesai saat semua kursi terisi.|Peserta di kios yang sama menjadi satu tim.|Meski tercebur, kamu masih bisa menyusul.|Ikuti urutan bebek mencapai garis finis.",
    "vi": "Bốc thăm kết thúc khi xe hết chỗ.|Những người vào cùng quầy thuộc cùng một đội.|Rơi xuống nước vẫn có thể bật lên vượt đối thủ.|Xếp theo thứ tự vịt về đích.",
    "th": "การจับฉลากสิ้นสุดเมื่อที่นั่งเต็ม|คนที่เข้าร้านเดียวกันจะอยู่ทีมเดียวกัน|ตกน้ำแล้วก็ยังเด้งขึ้นมาแซงได้|เรียงตามลำดับเป็ดที่เข้าเส้นชัย",
    "nl": "De loting stopt zodra alle plaatsen bezet zijn.|Wie bij dezelfde kraam komt, zit in hetzelfde team.|Zelfs na een duik kun je nog terugkomen.|De volgorde volgt de aankomst van de eenden."
  });

  add({
    "en": "Ring Escape|Flag race|Escape order|Start escape|Get through the rotating gap.|Survival order|Last survivor|First out|Triple ring|Remaining|Flags",
    "ja": "リング脱出|旗取り競争|脱出順|脱出開始|回転する輪の隙間を抜けよう。|生き残り順|最後まで残る|最初に脱出|三重リング|残り|旗",
    "zh-cn": "圆环逃脱|夺旗赛|逃脱顺序|开始逃脱|穿过旋转圆环上的缺口。|生存排名|最后留下|最先逃脱|三重圆环|剩余|旗帜",
    "zh-tw": "圓環逃脫|奪旗賽|逃脫順序|開始逃脫|穿過旋轉圓環的缺口。|生存排名|最後留下|最先逃脫|三重圓環|剩餘|旗幟",
    "es": "Escapa del aro|Captura la bandera|Orden de salida|Escapar|Cruza la abertura del aro mientras gira.|Supervivencia|Último en pie|Primero en salir|Triple aro|Quedan|Banderas",
    "fr": "Évasion du cercle|Course aux drapeaux|Ordre de sortie|S’échapper|Passez par l’ouverture du cercle en rotation.|Survie|Dernier en jeu|Premier sorti|Triple cercle|Restants|Drapeaux",
    "de": "Ringflucht|Flaggenrennen|Ausbruchsfolge|Ausbruch starten|Schlüpfe durch die Lücke im rotierenden Ring.|Überlebensrang|Zuletzt übrig|Zuerst draußen|Dreifachring|Übrig|Flaggen",
    "pt-br": "Fuga do aro|Pega-bandeira|Ordem de saída|Iniciar fuga|Passe pela abertura do aro em movimento.|Sobrevivência|Último em jogo|Primeiro a sair|Aro triplo|Restantes|Bandeiras",
    "it": "Fuga dall’anello|Gara di bandiere|Ordine di uscita|Inizia la fuga|Passa dal varco nell’anello in rotazione.|Sopravvivenza|Ultimo in gara|Primo a uscire|Triplo anello|Rimasti|Bandiere",
    "ru": "Побег из кольца|Гонка за флагами|Порядок выхода|Начать побег|Пройдите в разрыв вращающегося кольца.|Выживание|Последний в игре|Первый на выходе|Три кольца|Осталось|Флаги",
    "ar": "الهروب من الحلقة|سباق الأعلام|ترتيب الخروج|بدء الهروب|اعبر الفتحة في الحلقة الدوارة.|ترتيب البقاء|آخر من يبقى|أول من يخرج|ثلاث حلقات|المتبقي|الأعلام",
    "hi": "घेरे से बचें|झंडों की दौड़|निकास क्रम|निकलें|घूमते घेरे की खुली जगह से निकलें।|बचे रहने का क्रम|आखिरी खिलाड़ी|पहले निकलें|तीन घेरे|शेष|झंडे",
    "tr": "Halkadan kaçış|Bayrak yarışı|Çıkış sırası|Kaçışı başlat|Dönen halkadaki boşluktan geç.|Hayatta kalma|Son kalan|İlk çıkan|Üç halka|Kalan|Bayraklar",
    "id": "Lolos dari cincin|Balap bendera|Urutan keluar|Mulai kabur|Lewati celah pada cincin yang berputar.|Urutan bertahan|Terakhir bertahan|Pertama keluar|Tiga cincin|Tersisa|Bendera",
    "vi": "Thoát vòng|Đua cướp cờ|Thứ tự thoát|Bắt đầu thoát|Vượt qua khe hở trên vòng đang quay.|Thứ tự trụ lại|Trụ lại cuối|Thoát trước|Ba vòng|Còn lại|Cờ",
    "th": "หนีออกจากวง|แข่งชิงธง|ลำดับที่ออก|เริ่มหนี|ลอดช่องว่างของวงแหวนที่หมุนอยู่|อันดับการอยู่รอด|อยู่คนสุดท้าย|ออกก่อน|สามวง|เหลือ|ธง",
    "nl": "Uit de ring|Vlaggenrace|Volgorde van ontsnappen|Ontsnap|Ga door de opening in de draaiende ring.|Overlevingsrang|Laatste over|Eerste buiten|Drie ringen|Over|Vlaggen"
  });

  add({
    "en": "Alex Mia Oliver Ella Jamie Noah Emma Liam|Tteokbokki|Sundae|Tempura|Fish cake|Hotteok|START|FINISH|Race complete!|BUS|Seats left|All aboard!|Last seat!",
    "ja": "はる ひな そら けん ゆい りく みお れん|トッポギ|スンデ|天ぷら|おでん|ホットク|出発|ゴール|全員ゴール！|バス|残りの席|乗車完了！|最後の1席！",
    "zh-cn": "小明 小雨 小杰 小雅 小林 小宇 小安 小月|炒年糕|米肠|炸物|鱼饼|糖饼|起点|终点|比赛结束！|巴士|剩余座位|满员发车！|最后一座！",
    "zh-tw": "小明 小雨 小傑 小雅 小林 小宇 小安 小月|辣炒年糕|血腸|炸物|魚板|糖餅|起點|終點|比賽結束！|公車|剩餘座位|滿座發車！|最後一個座位！",
    "es": "Ana Leo Vera Hugo Eva Nico Inés Luis|Tteokbokki|Sundae|Tempura|Pastel de pez|Hotteok|SALIDA|META|¡Fin de la carrera!|BUS|Plazas libres|¡Todos a bordo!|¡Última plaza!",
    "fr": "Léa Hugo Zoé Louis Jade Paul Emma Sami|Tteokbokki|Sundae|Tempura|Beignet|Hotteok|DÉPART|ARRIVÉE|Course terminée !|BUS|Places libres|En route !|Dernière place !",
    "de": "Mia Emil Laura Finn Leo Lina Ben Ella|Tteokbokki|Sundae|Tempura|Fischküchlein|Hotteok|START|ZIEL|Rennen beendet!|BUS|Freie Plätze|Alle an Bord!|Letzter Platz!",
    "pt-br": "Ana Leo Bia Caio Iara Davi Lúcia João|Tteokbokki|Sundae|Tempurá|Bolinho|Hotteok|LARGADA|FIM|Fim da corrida!|ÔNIBUS|Vagas livres|Todos a bordo!|Última vaga!",
    "it": "Anna Luca Sara Marco Carla Paolo Eva Ugo|Tteokbokki|Sundae|Tempura|Frittella|Hotteok|VIA|ARRIVO|Gara conclusa!|BUS|Posti liberi|Tutti a bordo!|Ultimo posto!",
    "ru": "Лена Илья Мила Анна Оля Иван Дима Лев|Ттокпокки|Сундэ|Темпура|Омук|Хотток|СТАРТ|ФИНИШ|Финиш!|АВТОБУС|Свободно|Все на борту!|Последнее место!",
    "ar": "ليلى آدم نور عمر سلمى سليم ريم زيد|توكبوكي|سونديه|تمبورا|كعك السمك|هوتوك|بداية|نهاية|انتهى السباق!|حافلة|مقاعد خالية|اكتمل الركوب!|آخر مقعد!",
    "hi": "आरव मीरा जय सिया अंश रिया देव नेहा|टोकबोकी|सुन्दे|तेम्पुरा|फिश केक|होटोक|आरंभ|अंत|दौड़ पूरी!|बस|खाली सीटें|सभी सवार!|आखिरी सीट!",
    "tr": "Ece Ali Elif Can Ada Arda Ela Cem|Tteokbokki|Sundae|Tempura|Balık köftesi|Hotteok|BAŞLA|BİTİŞ|Yarış bitti!|OTOBÜS|Boş koltuk|Herkes bindi!|Son koltuk!",
    "id": "Ayu Budi Dian Raka Siti Eka Arif Wati|Tteokbokki|Sundae|Tempura|Otak-otak|Hotteok|MULAI|FINIS|Lomba selesai!|BUS|Sisa kursi|Semua naik!|Kursi terakhir!",
    "vi": "Lan Nam Hoa An Minh Mai Huy Linh|Bánh gạo|Dồi|Đồ chiên|Chả cá|Bánh ngọt|ĐẦU|ĐÍCH|Đã về đích!|XE BUÝT|Ghế trống|Đã lên xe!|Ghế cuối!",
    "th": "เมย์ บอย แพร ก้อง ฟ้า ต้น แก้ว โอม|ต๊อกบกกี|ซุนแด|เทมปุระ|ออมุก|โฮต็อก|เริ่ม|เส้นชัย|จบการแข่งขัน!|รถบัส|ที่นั่งว่าง|ขึ้นครบแล้ว!|ที่นั่งสุดท้าย!",
    "nl": "Lotte Daan Eva Sem Noor Bram Isa Finn|Tteokbokki|Sundae|Tempura|Viskoekje|Hotteok|START|FINISH|Race afgelopen!|BUS|Vrije plaatsen|Iedereen aan boord!|Laatste plek!"
  });
  add({
    "en": "Copy results",
    "ja": "結果をコピー",
    "zh-cn": "复制结果",
    "zh-tw": "複製結果",
    "es": "Copiar resultados",
    "fr": "Copier les résultats",
    "de": "Ergebnis kopieren",
    "pt-br": "Copiar resultados",
    "it": "Copia risultati",
    "ru": "Копировать итог",
    "ar": "نسخ النتائج",
    "hi": "नतीजे कॉपी करें",
    "tr": "Sonucu kopyala",
    "id": "Salin hasil",
    "vi": "Sao chép kết quả",
    "th": "คัดลอกผล",
    "nl": "Uitslag kopiëren"
  });
  function forLanguage(locale) {
    const messages = new Map();
    for (const block of blocks) {
      const keys = block.en.split('|');
      const local = (block[locale] || block.en).split('|');
      if (keys.length !== local.length) throw new Error('Party translations out of sync for ' + locale);
      keys.forEach((key,i)=>messages.set(key,local[i]));
    }
    messages.set('2–60 names · One per cell', hints[locale] || hints.en);
    if (locale === 'ko') {
      messages.set('BUS','버스');
      messages.set('START','출발');
      messages.set('FINISH','도착');
    }
    function translate(value) {
      if (Array.isArray(value)) return value.map(translate);
      if (typeof value !== 'string' || !value) return value;
      const key = value.trimEnd();
      if (messages.has(key)) return messages.get(key) + value.slice(key.length);
      const prize = /^Prize (\d+)$/.exec(value);
      if (prize) return messages.get('Prize {n}').replace('{n}',prize[1]);
      const total = /^(\d+) of (\d+) participants$/.exec(value);
      if (total) return messages.get('{n} of {m} participants').replace('{n}',total[1]).replace('{m}',total[2]);
      return value;
    }
    return translate;
  }
  const hints = {
    "en": "2–60 names · One per cell",
    "ja": "2〜60人・1セルに1人",
    "zh-cn": "2–60 人，每格一人",
    "zh-tw": "2–60 人，每格一人",
    "es": "2–60 nombres · Uno por celda",
    "fr": "2 à 60 noms · Un par cellule",
    "de": "2–60 Namen · Einer pro Zelle",
    "pt-br": "2 a 60 nomes · Um por célula",
    "it": "2–60 nomi · Uno per cella",
    "ru": "2–60 имён · Одно в ячейке",
    "ar": "من 2 إلى 60 اسمًا، اسم في كل خلية",
    "hi": "2–60 नाम · हर सेल में एक",
    "tr": "2–60 isim · Hücre başına bir isim",
    "id": "2–60 nama · Satu per sel",
    "vi": "2–60 tên · Mỗi ô một tên",
    "th": "2–60 ชื่อ · หนึ่งชื่อต่อเซลล์",
    "nl": "2–60 namen · Eén per cel"
  };
  if (typeof module === 'object' && module.exports) module.exports = forLanguage;
  else window.partyT = forLanguage(document.documentElement.lang.toLowerCase());
})();

