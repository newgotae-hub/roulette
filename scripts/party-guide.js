/* Local classroom examples. Each row uses the same two role quotas as the bus
 * controls. The eight names below illustrate a possible result, not a live draw. */
'use strict';
const forLanguage = require('../assets/js/party-i18n.js');
const exercises = {
  "ko": {
    "title": "학생 8명과 함께하는 수업 추첨",
    "intro": "엑셀에서 이름이 적힌 열만 복사해 붙여넣고 명단에 8명으로 표시되는지 확인하세요. 빈칸은 건너뛰지만, 같은 이름이 두 칸에 있으면 구슬도 두 개 생깁니다. 동명이인은 {a}와 {b}처럼 구분하고, 한 사람을 두 번 적었다면 한 줄을 지우세요.",
    "roles": ["진행자", "토론자", "미탑승"],
    "bus": "토론 수업에서 첫 번째 줄을 ‘진행자’ 1명, 두 번째 줄을 ‘토론자’ 3명으로 설정하세요. 구슬이 핀과 회전 날개에 부딪힌 뒤 버스 입구를 통과한 순서로 자리가 찹니다. 네 번째 구슬이 타면 추첨이 끝납니다. 아래는 한 가지 예입니다.",
    "market": "같은 명단으로 모둠을 만들려면 가게를 세 곳으로 맞추고 ‘균등 배정’을 누르세요. 가게마다 두 자리씩 두고 남는 두 자리를 위에서부터 한 자리씩 더합니다. 이 기능은 모둠별 인원수를 맞춥니다. 성적이나 실력은 반영하지 않습니다.",
    "absence": "정원이 찬 가게에 닿은 구슬은 튕겨 나와 다른 가게로 갑니다. 한 명이 결석했다면 먼저 명단에서 빼고 다시 균등 배정하세요. 7명은 3명, 2명, 2명으로 나뉩니다.",
    "order": ["발표 순서는 어떻게 정하나요?", "전원이 발표한다면 오리나 흔들다리 경주에서 결승선을 통과한 순서를 쓰세요. 원 탈출은 국기가 그려진 공 전체가 바깥 고리를 벗어나야 기록됩니다. ‘먼저 탈출’은 첫 탈출자가, ‘최후 생존’은 마지막 탈출자가 1등입니다. ‘다중 링’에서는 회전하는 고리 세 개를 모두 지나야 합니다."],
    "review": ["결과를 두고 의견이 갈릴 때", "게임은 1초를 120단계로 나눠 구슬의 움직임을 계산합니다. 같은 단계에서 두 구슬이 입구를 지나면 그 짧은 순간에도 어느 구슬이 먼저 통과했는지 계산합니다. ‘결과 바로 보기’를 누르면 남은 움직임을 계산해 바로 순위를 보여 줍니다. 경기 장면을 확인할 때는 ‘다시 보기’를 누르세요. ‘새로 뽑기’를 누르면 출발 조건이 달라집니다. 명단을 수정하거나 새로고침하기 전에 순위와 도착 시간을 엑셀이나 CSV로 저장하세요."],
    "links": ["교실에서 추첨하는 법", "추첨 기록 남기기"]
  },
  "en": {
    "title": "A classroom draw with eight students",
    "intro": "Paste just the name column from Excel and check that the counter reads 8. Blank cells are skipped. Two cells with the same name create two marbles. Label classmates who share a name {a} and {b}, or delete the extra row if it was a copying mistake.",
    "roles": ["Moderator", "Panelists", "No seat"],
    "bus": "For a class discussion, rename the first prize “Moderator” and give it one seat. Give “Panelists” three seats on the second row. The marbles bounce off pins and rotating arms. The first one through the bus gate gets the first role. The next three fill the panel and end the draw. Here’s one possible result.",
    "market": "Use the same list for group work. Choose three stalls and select Balance. Each stall gets two places, then the two spare places go to the first two stalls. This balances headcount only, without using grades or skill levels.",
    "absence": "A full stall bounces new marbles back toward an opening. If someone is absent, remove their name and balance again. Seven students split into groups of 3, 2 and 2.",
    "order": ["Who presents first?", "Use the ducks or the bridge for a full speaking order. The finish line determines each place. In Ring Escape, the entire flag disk must clear the outer rim. First out rewards the earliest exit. Last survivor rewards the latest. Triple ring requires passing all three moving openings."],
    "review": ["Checking a close finish", "The marbles move in 120 simulation steps per second. If two cross the gate in one step, the game compares when each crossed within that step. Skip to results finishes the calculations. Replay repeats the start conditions. New draw changes them. Save the ranks and times as an Excel or CSV file before editing the list or refreshing."],
    "links": ["Classroom draw tips", "Keeping a draw record"]
  },
  "ja": {
    "title": "8人の授業で役割を決める例",
    "intro": "Excelの名前の列だけを貼り付け、人数が8人になっているか確認します。空欄は飛ばしますが、同じ名前が2つあればビー玉も2つです。同名の生徒は{a}、{b}と区別し、同じ人を二度入力した場合は片方を消します。",
    "roles": ["司会", "討論者", "乗車なし"],
    "bus": "討論の授業なら、賞の1行目を「司会」1人、2行目を「討論者」3人に設定します。ビー玉はピンや回転する羽根にぶつかりながら進みます。バスの入口を最初に通過した人が司会、続く3人が討論者になり、そこで抽選終了です。結果の一例を示します。",
    "market": "同じ名簿で班を作るときは屋台を3つにして「均等に分ける」を選びます。まず各班に2人ずつ、残りの2人分を上から順に1人ずつ加えます。成績や技能は考慮せず、人数をそろえます。",
    "absence": "満員の屋台ではビー玉が跳ね返り、別の屋台を目指します。欠席者が1人いれば、名簿から外してもう一度均等に分けます。7人なら3人、2人、2人です。",
    "order": ["発表の順番はどう決める？", "全員が発表する日はアヒルや橋のレースでゴールした順を使えます。リング脱出では国旗の円盤全体が外側の輪を越えた時点で記録します。「最初に脱出」では最初に出た人、「最後まで残る」では最後に出た人が1位です。三重リングでは回る3つの輪をすべて通過します。"],
    "review": ["僅差の結果を確認するには", "ビー玉の動きは1秒を120段階に分けて計算します。同じ段階で2人が入口を通過しても、その中での通過時刻を比べます。スキップしても残りの計算は続きます。リプレイは同じ出発条件を使い、再抽選では条件が変わります。名簿の編集や再読み込みの前に、順位と時間をExcelまたはCSVで保存しましょう。"],
    "links": ["授業での抽選のコツ", "抽選記録の残し方"]
  },
  "zh-cn": {
    "title": "用 8 名学生的名单安排课堂讨论",
    "intro": "从 Excel 只复制姓名列，粘贴后确认人数是 8。空白格会跳过，两个同名的单元格会生成两颗弹珠。如果是两名同学重名，可以写成“{a}”和“{b}”。如果是同一人重复出现，请删掉一行。",
    "roles": ["主持人", "讨论嘉宾", "未上车"],
    "bus": "把第一个奖项改为“主持人”，设 1 个名额。第二个改为“讨论嘉宾”，设 3 个名额。弹珠会撞上钉子和旋转叶片。第一个穿过车门的人当主持人，接下来的三人当嘉宾。第四人上车后抽签结束。下面是一种可能的结果。",
    "market": "用同一份名单分组时，设置 3 个摊位，选择“平均分配”。每个摊位先分到 2 个名额，再把剩下的 2 个名额依次补给前两个摊位。这里平衡的是人数，不考虑成绩或能力。",
    "absence": "满员的摊位会把后来的弹珠弹回，让它们转向还有空位的摊位。如果有一人请假，先从名单中删除，再重新分配。7 人分成 3 人、2 人和 2 人三组。",
    "order": ["谁先发言？", "如果人人都要发言，可以按小鸭或过桥比赛的完赛顺序排。圆环逃脱要求整颗国旗球越过最外圈才算出界。“最先逃脱”按离开的先后排名，“最后留下”则是最后离开的人夺冠。三重圆环需要通过三道旋转的缺口。"],
    "review": ["两颗弹珠几乎同时到达怎么办？", "游戏每秒分 120 步计算弹珠的运动。即使两颗球在同一步穿过车门，也会比较它们在这一步内的通过时间。直接看结果会完成余下计算，回放使用相同的起始条件，重新抽签则更换起始条件。编辑名单或刷新前，请将排名和用时保存为 Excel 或 CSV 文件。"],
    "links": ["课堂抽签技巧", "如何保留抽签记录"]
  },
  "zh-tw": {
    "title": "用 8 位學生的名單安排課堂討論",
    "intro": "從 Excel 只複製姓名欄，貼上後確認人數是 8。空白儲存格會跳過，同一個名字出現兩次就有兩顆彈珠。同名的同學可用「{a}」和「{b}」區分。若是同一人重複輸入，請刪掉一列。",
    "roles": ["主持人", "與談人", "未上車"],
    "bus": "第一個獎項改為「主持人」，設 1 個名額。第二個改為「與談人」，設 3 個名額。彈珠會撞上釘子和旋轉葉片。第一個通過車門的人當主持人，接下來三人當與談人。第四人上車就結束抽籤。下方是一種可能的結果。",
    "market": "用原來的名單分組時，設定 3 個攤位並選「平均分配」。每個攤位先分到 2 個名額，剩下的 2 個名額再依序分給前兩個攤位。這個功能只平衡人數，不計入成績或能力。",
    "absence": "滿員的攤位會彈回後來的彈珠，讓它們往還有空位的攤位移動。若有一人請假，先從名單移除再重新分配。7 人會分成 3 人、2 人、2 人三組。",
    "order": ["誰先發言？", "若每個人都要發言，可以用小鴨或過橋比賽的完賽順序。圓環逃脫要等整顆國旗球越過最外圈才算離開。「最先逃脫」由第一個出去的人獲勝，「最後留下」由最後出去的人獲勝。三重圓環要通過三道旋轉的缺口。"],
    "review": ["兩顆彈珠幾乎同時抵達怎麼辦？", "遊戲每秒分 120 步計算彈珠的移動。即使兩顆球在同一步通過車門，也會比較這一步內的通過時間。直接看結果會算完剩下的步驟，重播採用相同的起始條件，重新抽籤則會改變起始條件。編輯名單或重新整理前，請將名次與時間存成 Excel 或 CSV 檔。"],
    "links": ["課堂抽籤技巧", "如何保留抽籤紀錄"]
  },
  "es": {
    "title": "Un debate en clase con 8 alumnos",
    "intro": "Pega solo la columna de nombres de Excel y comprueba que el contador marque 8. Las celdas vacías se omiten. Dos celdas con el mismo nombre generan dos canicas. Usa {a} y {b} si son personas distintas. Si se repitió una fila por error, bórrala.",
    "roles": ["Moderación", "Debate", "Sin plaza"],
    "bus": "Llama «Moderación» al primer premio y dale una plaza. Al segundo, «Debate», dale tres. Las canicas rebotan contra clavijas y aspas. La primera que cruza la puerta del bus da a su alumno el papel de moderador. Las tres siguientes completan el debate y cierran el sorteo. Un posible resultado sería el siguiente.",
    "market": "Para repartir la misma clase en equipos, elige tres puestos y pulsa Repartir. Cada puesto recibe dos plazas y los dos primeros reciben una más. Solo se ajusta el tamaño de los equipos, sin tener en cuenta las notas.",
    "absence": "Un puesto lleno devuelve la canica hacia otro con plazas. Si falta alguien, quita su nombre y vuelve a repartir. Con siete alumnos salen grupos de 3, 2 y 2.",
    "order": ["¿Quién expone primero?", "Para dar turno a todos, sigue el orden de llegada de los patos o del puente. En el aro debe salir el disco entero de la bandera. Gana quien salga primero o, en Último en pie, quien salga al final. En Triple aro hay que pasar por tres aberturas giratorias."],
    "review": ["Cómo comprobar una llegada ajustada", "El juego calcula 120 pasos por segundo. Si dos canicas cruzan la puerta en un paso, compara el instante del cruce dentro de ese paso. Ver resultados completa el cálculo. Repetir conserva las condiciones de partida y Nuevo sorteo las cambia. Guarda los puestos y tiempos en Excel o CSV antes de editar la lista o recargar."],
    "links": ["Sorteos en clase", "Registro del sorteo"]
  },
  "fr": {
    "title": "Organiser un débat à huit en classe",
    "intro": "Collez uniquement la colonne des noms d’Excel et vérifiez que le compteur indique 8. Les cellules vides sont ignorées. Un nom présent deux fois donne deux billes. Distinguez les homonymes avec {a} et {b} ou supprimez la ligne copiée par erreur.",
    "roles": ["Animation", "Débat", "Sans place"],
    "bus": "Nommez le premier lot « Animation » et attribuez-lui une place. Réservez trois places au second lot, « Débat ». Les billes rebondissent contre les plots et les pales. La première à franchir la porte du bus désigne la personne qui anime le débat. Les trois suivantes y participent. Voici un exemple de tirage terminé.",
    "market": "Pour former trois équipes avec cette même liste, choisissez trois stands et cliquez sur Équilibrer. Chaque stand reçoit deux places, puis les deux premiers en reçoivent une de plus. Seuls les effectifs comptent, sans prise en compte des notes.",
    "absence": "Un stand complet renvoie la bille vers un stand libre. En cas d’absence, retirez le nom de la liste puis relancez la répartition. Les sept élèves forment des groupes de 3, 2 et 2.",
    "order": ["Qui présente en premier ?", "Pour faire passer toute la classe, suivez l’ordre d’arrivée des canards ou de la course sur le pont. Pour sortir du cercle, tout le disque du drapeau doit franchir le bord extérieur. Le premier sorti gagne, sauf en mode Dernier en jeu, où le dernier sorti gagne. Le triple cercle impose trois ouvertures mobiles."],
    "review": ["Vérifier une arrivée serrée", "La simulation avance à raison de 120 pas par seconde. Si deux billes passent la porte au même pas, leur instant de passage les départage. Voir les résultats termine le calcul. Revoir reprend le même départ et Nouveau tirage le modifie. Enregistrez les rangs et les temps au format Excel ou CSV avant de modifier la liste ou d’actualiser la page."],
    "links": ["Tirage en classe", "Conserver les résultats"]
  },
  "de": {
    "title": "Ein Los für jede der acht Personen",
    "intro": "Füge nur die Namensspalte aus Excel ein. Der Zähler sollte 8 anzeigen. Leere Zellen zählen nicht. Zwei gleich beschriftete Zellen ergeben zwei Kugeln. Unterscheide gleichnamige Kinder mit {a} und {b}. Entferne versehentlich doppelt kopierte Zeilen.",
    "roles": ["Moderation", "Diskussion", "Ohne Platz"],
    "bus": "Benenne den ersten Preis in „Moderation“ um und vergib einen Platz. Für „Diskussion“ in der zweiten Zeile vergibst du drei Plätze. Die Kugeln prallen an Stiften und Dreharmen ab. Wer zuerst durch die Bustür kommt, moderiert. Die nächsten drei diskutieren. Damit endet die Ziehung. So könnte das Ergebnis aussehen.",
    "market": "Für Gruppenarbeit mit derselben Liste wählst du drei Stände und klickst auf „Aufteilen“. Jeder Stand bekommt zwei Plätze. Die beiden übrigen Plätze gehen an die ersten zwei Stände. Das gleicht die Gruppengröße aus. Noten spielen dabei keine Rolle.",
    "absence": "Ein voller Stand lässt die Kugel zu einem freien Platz zurückspringen. Fehlt jemand, streiche den Namen vor dem erneuten Aufteilen. Sieben Kinder bilden Gruppen mit 3, 2 und 2 Personen.",
    "order": ["Wer trägt zuerst vor?", "Für die Reihenfolge aller Vorträge zählt der Zieleinlauf beim Entenrennen oder auf der Brücke. Beim Ring muss die ganze Flaggenscheibe den äußeren Rand passieren. Es gewinnt die erste Scheibe draußen, bei „Zuletzt übrig“ die letzte. Beim Dreifachring warten drei rotierende Öffnungen."],
    "review": ["Bei knappem Ausgang", "Die Simulation rechnet mit 120 Schritten pro Sekunde. Passieren zwei Kugeln die Tür im selben Schritt, zählt der genaue Zeitpunkt innerhalb des Schritts. „Zum Ergebnis“ beendet die Berechnung. „Wiederholen“ nutzt dieselben Startbedingungen, „Neu auslosen“ andere. Speichere Plätze und Zeiten im Excel- oder CSV-Format, bevor du die Liste änderst oder die Seite neu lädst."],
    "links": ["Auslosen im Unterricht", "Ergebnis festhalten"]
  },
  "pt-br": {
    "title": "Um debate com oito alunos",
    "intro": "Cole apenas a coluna de nomes do Excel e confira se o contador mostra 8. Células vazias são ignoradas. Duas células com o mesmo nome geram duas bolinhas. Para alunos com o mesmo nome, use {a} e {b}. Se a linha foi copiada duas vezes por engano, apague uma delas.",
    "roles": ["Mediação", "Debate", "Sem vaga"],
    "bus": "Chame o primeiro prêmio de “Mediação” e reserve uma vaga. No segundo, “Debate”, reserve três. As bolinhas batem nos pinos e nas pás giratórias. Quem passa primeiro pela porta do ônibus conduz a conversa. Os três seguintes participam do debate e encerram o sorteio. Veja um exemplo.",
    "market": "Para formar equipes com a mesma lista, escolha três barracas e toque em Equilibrar. Cada uma recebe duas vagas, e as duas primeiras ganham mais uma. A divisão considera só o número de pessoas, sem usar as notas.",
    "absence": "Uma barraca lotada rebate a bolinha em direção a outra com vaga. Se alguém faltar, retire o nome e refaça a divisão. Os sete alunos ficam em grupos de 3, 2 e 2.",
    "order": ["Quem apresenta primeiro?", "Para dar a vez a todos, siga a ordem de chegada dos patos ou da corrida na ponte. Na fuga do aro, o disco inteiro da bandeira precisa passar pela borda externa. Vence quem sair primeiro ou, em Último em jogo, quem sair por último. No aro triplo há três aberturas giratórias."],
    "review": ["Como conferir uma chegada apertada", "O jogo calcula 120 passos por segundo. Se duas bolinhas cruzarem a porta no mesmo passo, vale o instante da passagem dentro dele. Ver resultados conclui o cálculo. Rever usa as mesmas condições de partida. Novo sorteio muda essas condições. Salve as posições e os tempos em Excel ou CSV antes de editar a lista ou atualizar a página."],
    "links": ["Sorteio em sala de aula", "Como registrar o resultado"]
  },
  "it": {
    "title": "Un dibattito in classe con otto studenti",
    "intro": "Incolla solo la colonna dei nomi da Excel e verifica che il contatore segni 8. Le celle vuote non contano. Due celle con lo stesso nome generano due biglie. Distingui gli omonimi con {a} e {b}. Se hai copiato due volte una riga, cancellane una.",
    "roles": ["Moderazione", "Dibattito", "Senza posto"],
    "bus": "Chiama il primo premio «Moderazione» e assegna un posto. Al secondo, «Dibattito», assegnane tre. Le biglie rimbalzano tra pioli e pale rotanti. Chi varca per primo la porta del bus modera il dibattito. I tre successivi partecipano e il sorteggio finisce. Ecco un esempio.",
    "market": "Per formare gruppi con lo stesso elenco, scegli tre banchi e premi Bilancia. Ogni banco riceve due posti. I due posti rimasti vanno uno per ciascuno ai primi due banchi. Il calcolo considera solo il numero di persone, senza usare i voti.",
    "absence": "Un banco pieno respinge la biglia verso un altro con posti liberi. Se manca uno studente, togli il suo nome e ripeti la divisione. Con sette studenti i gruppi sono da 3, 2 e 2.",
    "order": ["Chi presenta per primo?", "Per dare un turno a tutti segui l’ordine di arrivo delle paperelle o della gara sul ponte. Nella fuga dall’anello deve uscire l’intero disco con la bandiera. Vince chi esce per primo o, in Ultimo in gara, chi esce per ultimo. Nel triplo anello ci sono tre varchi rotanti."],
    "review": ["Verificare un arrivo ravvicinato", "Il gioco calcola 120 passi al secondo. Se due biglie passano la porta nello stesso passo, conta l’istante preciso del passaggio. Vai ai risultati completa il calcolo. Rivedi mantiene le condizioni iniziali, Nuovo sorteggio le cambia. Salva posizioni e tempi in formato Excel o CSV prima di modificare l’elenco o ricaricare la pagina."],
    "links": ["Sorteggi in classe", "Conservare i risultati"]
  },
  "ru": {
    "title": "Как распределить роли между восемью учениками",
    "intro": "Скопируйте из Excel только столбец с именами. Счётчик должен показать 8. Пустые ячейки пропускаются, а два одинаковых имени дают два шарика. Для тёзок используйте пометки {a} и {b}. Если случайно вставили одну строку дважды, удалите лишнюю.",
    "roles": ["Ведущий", "Участники", "Без места"],
    "bus": "В первой строке призов укажите «Ведущий» и одно место, во второй — «Участники» и три места. Шарики отскакивают от штырей и вращающихся лопастей. Игрок, чей шарик первым попал в дверь автобуса, ведёт дискуссию. Следующие трое участвуют в ней. На этом розыгрыш заканчивается. Вот пример.",
    "market": "Для работы в группах выберите три лавки и нажмите «Поровну». Сначала каждой лавке достаётся по два места, затем первым двум добавляется ещё по одному. Учитывается только численность групп, оценки учеников не влияют на состав.",
    "absence": "Шарик отскакивает от заполненной лавки к свободной. Если один ученик не пришёл, уберите его из списка и повторите распределение. Семеро разделятся на группы из 3, 2 и 2 человек.",
    "order": ["Кто выступает первым?", "Чтобы определить порядок всех выступлений, используйте результаты заплыва или забега по мосту. Для выхода из кольца весь диск с флагом должен оказаться за внешним ободом. Побеждает первый вышедший, а в режиме «Последний в игре» — последний. В тройном кольце нужно пройти три вращающихся проёма."],
    "review": ["Как проверить спорный финиш", "Движение рассчитывается за 120 шагов в секунду. Если два шарика проходят дверь за один шаг, сравнивается время пересечения внутри шага. Кнопка «К результатам» завершает вычисления. Повтор сохраняет стартовые условия, новый розыгрыш их меняет. Перед правкой списка или обновлением страницы сохраните места и время в файле Excel или CSV."],
    "links": ["Жеребьёвка на уроке", "Как сохранить результаты"]
  },
  "ar": {
    "title": "توزيع أدوار النقاش على ثمانية طلاب",
    "intro": "الصق عمود الأسماء فقط من Excel وتحقق من ظهور العدد 8. تُتجاهل الخلايا الفارغة، ويعطي تكرار الاسم في خليتين كرتين. ميّز بين طالبين يحملان الاسم نفسه بكتابة {a} و{b}. وإذا نسخت الصف مرتين بالخطأ فاحذف الصف الزائد.",
    "roles": ["إدارة النقاش", "المتحدثون", "بلا مقعد"],
    "bus": "سمِّ الجائزة الأولى «إدارة النقاش» وخصص لها مقعدًا واحدًا. سمِّ الثانية «المتحدثون» وخصص لها ثلاثة مقاعد. ترتد الكرات عن الأوتاد والأذرع الدوارة. يدير النقاش صاحب أول كرة تعبر باب الحافلة، ويتحدث الثلاثة التالون ثم تنتهي القرعة. هذا مثال لنتيجة محتملة.",
    "market": "لتقسيم الطلاب إلى فرق اختر ثلاثة أكشاك واضغط على «بالتساوي». يحصل كل كشك على مكانين، ثم يحصل كل من الكشكين الأول والثاني على مكان إضافي. يراعي التقسيم عدد الأفراد فقط ولا يعتمد على الدرجات.",
    "absence": "عندما يمتلئ الكشك ترتد الكرة نحو كشك به مكان شاغر. إذا غاب أحد الطلاب، احذف اسمه وأعد التقسيم. يتوزع الطلاب السبعة على ثلاث فرق من 3 و2 و2.",
    "order": ["من يقدم عرضه أولًا؟", "لترتيب عروض الجميع اعتمد ترتيب الوصول في سباق البط أو على الجسر. في لعبة الحلقة يجب أن يخرج قرص العلم كاملًا من الإطار الخارجي. يفوز أول من يخرج، وفي وضع «آخر من يبقى» يفوز آخر من يخرج. أما الحلقات الثلاث فتتطلب عبور ثلاث فتحات دوارة."],
    "review": ["كيف نفصل بين وصولين متقاربين؟", "تحسب اللعبة حركة الكرات في 120 خطوة في الثانية. إذا عبرت كرتان الباب في الخطوة نفسها تُقارَن لحظتا العبور داخلها. يكمل «عرض النتائج» الحساب، وتعيد «إعادة العرض» ظروف الانطلاق نفسها، بينما تغيرها القرعة الجديدة. احفظ المراكز والأوقات في ملف Excel أو CSV قبل تعديل القائمة أو تحديث الصفحة."],
    "links": ["القرعة داخل الفصل", "توثيق النتائج"]
  },
  "hi": {
    "title": "आठ विद्यार्थियों में चर्चा की भूमिकाएँ बाँटें",
    "intro": "Excel से सिर्फ़ नाम वाला कॉलम पेस्ट करें और देखें कि गिनती 8 है। खाली सेल छोड़ दिए जाते हैं। दो सेल में एक ही नाम होने पर दो कंचे मिलेंगे। एक जैसे नाम वाले दो विद्यार्थियों को {a} और {b} लिखें। एक पंक्ति गलती से दो बार आ गई हो तो एक हटा दें।",
    "roles": ["संचालक", "वक्ता", "सीट नहीं मिली"],
    "bus": "पहले इनाम का नाम “संचालक” रखकर एक सीट दें। दूसरी पंक्ति में “वक्ता” के लिए तीन सीटें रखें। कंचे खूंटियों और घूमती पंखुड़ियों से टकराते हैं। बस का दरवाज़ा पहले पार करने वाला चर्चा चलाएगा। उसके बाद आने वाले तीन विद्यार्थी वक्ता होंगे। चौथी सीट भरते ही ड्रॉ खत्म होगा। यहाँ एक उदाहरण है।",
    "market": "इसी सूची को टीमों में बाँटने के लिए तीन दुकानें चुनें और “बराबर बाँटें” दबाएँ। हर दुकान को पहले दो जगहें मिलती हैं। बची दो जगहों में से पहली दो दुकानों को एक-एक और मिलती है। बँटवारा संख्या से होता है, अंकों से नहीं।",
    "absence": "भरी दुकान से कंचा उछलकर खाली जगह की ओर जाता है। अगर एक विद्यार्थी अनुपस्थित है तो उसका नाम हटाकर फिर से बाँटें। सात विद्यार्थियों की टीमें 3, 2 और 2 की होंगी।",
    "order": ["पहले कौन बोलेगा?", "सबकी बारी तय करने के लिए बत्तखों या पुल की दौड़ में पहुँचने का क्रम लें। घेरे से निकलने के लिए झंडे वाला पूरा गोला बाहरी घेरे को पार करे। पहले निकलने वाला जीतता है। “आखिरी खिलाड़ी” में सबसे अंत में निकलना जीत है। तीन घेरों में तीन घूमते रास्तों से निकलना होता है।"],
    "review": ["करीबी नतीजा कैसे जाँचें?", "खेल हर सेकंड में 120 चरणों में कंचों की चाल गिनता है। एक ही चरण में दो कंचे दरवाज़ा पार करें तो उस चरण के अंदर का समय देखा जाता है। “नतीजे देखें” बाकी गणना पूरी करता है। “फिर देखें” में शुरुआती स्थितियाँ वही रहती हैं, नए ड्रॉ में बदलती हैं। सूची बदलने या पेज रीफ़्रेश करने से पहले स्थान और समय वाली Excel या CSV फ़ाइल सहेज लें।"],
    "links": ["कक्षा में ड्रॉ", "नतीजों का रिकॉर्ड"]
  },
  "tr": {
    "title": "Sekiz öğrenciyle sınıf tartışması",
    "intro": "Excel’den yalnızca isim sütununu yapıştırın ve sayacın 8 gösterdiğini kontrol edin. Boş hücreler atlanır. Aynı isim iki hücredeyse iki misket oluşur. Adaşları {a} ve {b} diye ayırın. Yanlışlıkla iki kez kopyalanan satırı silin.",
    "roles": ["Yönetici", "Konuşmacılar", "Yer bulamayanlar"],
    "bus": "İlk ödüle “Yönetici” adını verip bir koltuk ayırın. İkinci satırda “Konuşmacılar” için üç koltuk belirleyin. Misketler çivilere ve dönen kollara çarpar. Otobüs kapısından ilk geçen tartışmayı yönetir, sonraki üç kişi konuşur. Dördüncü koltuk dolunca çekiliş biter. İşte olası bir sonuç.",
    "market": "Aynı listeyi takımlara ayırmak için üç tezgâh seçip Dengele’ye basın. Her tezgâha ikişer yer verilir. Kalan iki yer ilk iki tezgâha birer tane eklenir. Yalnızca kişi sayısı dengelenir, notlar hesaba katılmaz.",
    "absence": "Dolu tezgâh misketi boş yeri olan bir tezgâha sektirir. Bir öğrenci gelmediyse adını silip yeniden dengeleyin. Yedi kişi 3, 2 ve 2 kişilik gruplara ayrılır.",
    "order": ["Sunuma kim başlayacak?", "Herkesin sırasını belirlemek için ördek veya köprü yarışındaki bitiş sırasını kullanın. Halkadan kaçışta bayraklı diskin tamamı dış çemberi geçmelidir. İlk çıkan kazanır. Son kalan modunda son çıkan kazanır. Üç halka modunda üç döner açıklıktan geçmek gerekir."],
    "review": ["Başa baş bitişi kontrol etme", "Saniyede 120 hareket adımı hesaplanır. Aynı adımda kapıyı geçen iki misketin o adım içindeki geçiş anları karşılaştırılır. Sonuçlara geç kalan hesabı tamamlar. Tekrar izle başlangıç koşullarını korur, yeni çekiliş değiştirir. Listeyi düzenlemeden veya sayfayı yenilemeden önce sıraları ve süreleri Excel veya CSV olarak kaydedin."],
    "links": ["Sınıfta çekiliş", "Sonuçları kaydetme"]
  },
  "id": {
    "title": "Membagi peran diskusi untuk delapan siswa",
    "intro": "Tempel kolom nama saja dari Excel. Pastikan jumlahnya 8. Sel kosong dilewati, tetapi dua sel berisi nama yang sama menghasilkan dua kelereng. Bedakan dua siswa bernama sama dengan {a} dan {b}. Hapus baris tambahan jika tersalin dua kali.",
    "roles": ["Moderator", "Panelis", "Tanpa kursi"],
    "bus": "Beri nama hadiah pertama “Moderator” dengan satu kursi. Pada baris kedua, beri “Panelis” tiga kursi. Kelereng memantul dari pasak dan lengan berputar. Siswa pertama yang melewati pintu bus menjadi moderator. Tiga siswa berikutnya menjadi panelis dan undian pun selesai. Ini contoh hasilnya.",
    "market": "Untuk kerja kelompok dengan daftar yang sama, pilih tiga kios dan tekan Ratakan. Setiap kios mendapat dua tempat. Dua tempat tersisa dibagi satu per satu ke dua kios pertama. Pembagian hanya menyeimbangkan jumlah anggota, tanpa memperhitungkan nilai.",
    "absence": "Kios penuh memantulkan kelereng ke arah kios yang masih kosong. Jika satu siswa absen, hapus namanya lalu ratakan lagi. Tujuh siswa terbagi dalam kelompok berisi 3, 2 dan 2 orang.",
    "order": ["Siapa yang presentasi dulu?", "Untuk memberi giliran kepada semua siswa, ikuti urutan finis balap bebek atau lomba di jembatan. Dalam permainan cincin, seluruh cakram bendera harus melewati tepi terluar. Yang keluar pertama menang, sedangkan mode Terakhir bertahan memilih yang terakhir keluar. Tiga cincin memiliki tiga celah berputar yang harus dilewati."],
    "review": ["Memeriksa hasil yang nyaris bersamaan", "Permainan menghitung 120 langkah gerak tiap detik. Jika dua kelereng melewati pintu pada langkah yang sama, waktu lintas dalam langkah itu menentukan urutan. Lihat hasil menuntaskan perhitungan. Putar ulang memakai kondisi awal yang sama, sedangkan undian baru mengubahnya. Unduh peringkat dan waktu dalam format Excel atau CSV sebelum mengedit daftar atau memuat ulang halaman."],
    "links": ["Undian di kelas", "Mencatat hasil"]
  },
  "vi": {
    "title": "Chia vai cho buổi thảo luận tám học sinh",
    "intro": "Chỉ dán cột tên từ Excel rồi kiểm tra số người là 8. Ô trống được bỏ qua. Hai ô cùng tên tạo ra hai viên bi. Nếu hai bạn trùng tên, ghi {a} và {b} để phân biệt. Nếu vô tình dán hai lần, hãy xóa dòng thừa.",
    "roles": ["Điều phối", "Thảo luận", "Không lên xe"],
    "bus": "Đổi tên giải đầu thành “Điều phối” và đặt một chỗ. Ở dòng thứ hai, dành ba chỗ cho “Thảo luận”. Bi nảy khi chạm chốt và cánh quay. Người đầu tiên qua cửa xe điều phối buổi học. Ba bạn tiếp theo tham gia thảo luận và lượt bốc thăm kết thúc. Đây là một ví dụ.",
    "market": "Để chia đội với cùng danh sách, chọn ba quầy và nhấn Chia đều. Mỗi quầy nhận hai chỗ trước, rồi hai quầy đầu nhận thêm mỗi quầy một chỗ. Cách này cân bằng số người, không xét điểm học tập.",
    "absence": "Quầy đã đầy đẩy bi về phía quầy còn chỗ. Nếu một bạn vắng, hãy xóa tên bạn ấy rồi chia đều lại. Bảy bạn sẽ vào ba đội gồm 3, 2 và 2 người.",
    "order": ["Ai thuyết trình trước?", "Dùng thứ tự về đích khi đua vịt hoặc qua cầu để xếp lượt cho cả lớp. Trong trò thoát vòng, cả đĩa có hình cờ phải ra ngoài vành ngoài cùng. Người thoát đầu tiên thắng. Ở chế độ Trụ lại cuối, người ra sau cùng thắng. Chế độ Ba vòng yêu cầu vượt ba khe xoay."],
    "review": ["Kiểm tra kết quả sát nút", "Mỗi giây trò chơi tính 120 bước chuyển động. Hai viên bi qua cửa trong cùng một bước được xếp theo thời điểm đi qua trong bước đó. Xem kết quả tính nốt các bước còn lại. Xem lại giữ nguyên điều kiện xuất phát, bốc thăm lại sẽ đổi điều kiện. Lưu thứ hạng và thời gian dưới dạng Excel hoặc CSV trước khi sửa danh sách hoặc tải lại trang."],
    "links": ["Bốc thăm trong lớp", "Ghi lại kết quả"]
  },
  "th": {
    "title": "แบ่งหน้าที่อภิปรายในชั้นเรียน 8 คน",
    "intro": "วางเฉพาะคอลัมน์ชื่อจาก Excel แล้วดูว่าจำนวนคนเป็น 8 ระบบจะข้ามเซลล์ว่าง แต่ถ้าชื่อเดียวกันอยู่สองเซลล์จะได้ลูกแก้วสองลูก ถ้าเป็นคนละคนให้ใช้ {a} และ {b} แยกกัน ถ้าคัดลอกแถวซ้ำโดยไม่ตั้งใจให้ลบแถวที่เกิน",
    "roles": ["ผู้ดำเนินรายการ", "ผู้ร่วมอภิปราย", "ไม่ได้ขึ้นรถ"],
    "bus": "เปลี่ยนรางวัลแถวแรกเป็น “ผู้ดำเนินรายการ” 1 ที่นั่ง แถวที่สองเป็น “ผู้ร่วมอภิปราย” 3 ที่นั่ง ลูกแก้วจะชนหมุดและแขนหมุน ลูกแรกที่ผ่านประตูรถได้เป็นผู้ดำเนินรายการ อีกสามลูกถัดไปเป็นผู้ร่วมอภิปราย เมื่อครบสี่ที่นั่งก็จบการจับฉลาก ตัวอย่างผลเป็นดังนี้",
    "market": "เมื่อต้องการแบ่งกลุ่มด้วยรายชื่อเดิม เลือกสามร้านแล้วกด “แบ่งเท่า ๆ กัน” แต่ละร้านได้สองที่ก่อน แล้วสองร้านแรกได้เพิ่มร้านละหนึ่งที่ การแบ่งนี้ดูเฉพาะจำนวนคน ไม่ใช้คะแนนเรียน",
    "absence": "ร้านที่เต็มจะเด้งลูกแก้วไปทางร้านที่ยังว่าง หากมีคนขาดเรียนให้ลบชื่อแล้วแบ่งใหม่ นักเรียน 7 คนจะแบ่งเป็นกลุ่มละ 3, 2 และ 2 คน",
    "order": ["ใครนำเสนอก่อน", "ใช้ลำดับเข้าเส้นชัยของเป็ดหรือการข้ามสะพานเมื่อทุกคนต้องได้พูด ในเกมหนีออกจากวง แผ่นธงต้องพ้นขอบนอกทั้งแผ่นจึงจะนับ คนที่ออกก่อนชนะ เว้นแต่เลือก “อยู่คนสุดท้าย” ซึ่งคนออกสุดท้ายจะชนะ ส่วนโหมดสามวงต้องผ่านช่องหมุนครบสามช่อง"],
    "review": ["ตรวจสอบผลที่สูสีกัน", "เกมคำนวณการเคลื่อนที่ 120 ขั้นต่อวินาที หากลูกแก้วผ่านประตูในขั้นเดียวกันจะเปรียบเทียบเวลาที่ผ่านภายในขั้นนั้น การข้ามไปดูผลจะคำนวณขั้นที่เหลือจนจบ ดูซ้ำใช้เงื่อนไขเริ่มต้นเดิม ส่วนจับฉลากใหม่จะเปลี่ยนเงื่อนไข บันทึกอันดับและเวลาเป็นไฟล์ Excel หรือ CSVก่อนแก้รายชื่อหรือโหลดหน้าใหม่"],
    "links": ["จับฉลากในห้องเรียน", "บันทึกผลการจับฉลาก"]
  },
  "nl": {
    "title": "Een klassendebat met acht leerlingen",
    "intro": "Plak alleen de kolom met namen uit Excel. Controleer of de teller op 8 staat. Lege cellen tellen niet mee. Twee cellen met dezelfde naam leveren twee knikkers op. Gebruik {a} en {b} voor naamgenoten. Verwijder een per ongeluk dubbel geplakte rij.",
    "roles": ["Gespreksleider", "Panelleden", "Geen plaats"],
    "bus": "Noem de eerste prijs ‘Gespreksleider’ en geef die één plaats. Reserveer op de tweede regel drie plaatsen voor ‘Panelleden’. De knikkers botsen tegen pinnen en draaiende armen. Wie als eerste door de busdeur komt, leidt het gesprek. De volgende drie vormen het panel. Daarmee eindigt de loting. Dit is een mogelijke uitslag.",
    "market": "Kies voor groepswerk met dezelfde lijst drie kramen en klik op Verdelen. Elke kraam krijgt twee plaatsen. De eerste twee krijgen er elk één bij. Het spel verdeelt de aantallen zonder rekening te houden met cijfers.",
    "absence": "Een volle kraam kaatst een knikker terug naar een vrije plek. Ontbreekt er iemand? Verwijder die naam en verdeel opnieuw. Zeven leerlingen vormen groepjes van 3, 2 en 2.",
    "order": ["Wie presenteert als eerste?", "Neem voor alle sprekers de finishvolgorde van de eenden of de brugrace. Bij de ring moet het hele schijfje met de vlag voorbij de buitenrand zijn. De eerste die ontsnapt wint, behalve bij Laatste over. Dan wint de laatste. Bij Drie ringen moet iedereen door drie draaiende openingen."],
    "review": ["Een spannende finish controleren", "Het spel berekent 120 stappen per seconde. Gaan twee knikkers in dezelfde stap door de deur, dan telt het tijdstip binnen die stap. Naar de uitslag voltooit de berekening. Terugkijken gebruikt dezelfde startvoorwaarden. Opnieuw loten verandert ze. Bewaar de plaatsen en tijden als Excel- of CSV-bestand voordat je de lijst bewerkt of de pagina vernieuwt."],
    "links": ["Loten in de klas", "De uitslag bewaren"]
  }
};

function escape(value) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function renderGuide(lang,base,labels){
  const ex=exercises[lang], tr=forLanguage(lang);
  const sample=lang==='ko'?'민준 서연 지후 하윤 유진 수아 지민 도윤':tr('Alex Mia Oliver Ella Jamie Noah Emma Liam');
  const names=sample.split(' ');
  // Two classmates share a first name. Keep both in the worked example.
  names[3]=names[0]+' B';
  names[0]+=' A';
  if(new Set(names).size!==8)throw new Error('Expected 8 distinct example labels for '+lang);
  const name=index=>'<bdi>'+escape(names[index])+'</bdi>';
  const intro=escape(ex.intro).replace('{a}',name(0)).replace('{b}',name(3));
  const rows=[[2],[3,5,1],[0,4,6,7]].map((ids,i)=>
    '<div><dt>'+escape(ex.roles[i])+' <b>'+ids.length+'</b></dt><dd>'+
      ids.map(name).join(lang==='ar'?'، ':lang==='ja'||lang.startsWith('zh')?'、':', ')+'</dd></div>'
  ).join('');
  const shops=lang==='ko'?['떡볶이','순대','튀김']:tr(['Tteokbokki','Sundae','Tempura']);
  const stalls=shops.map((shop,i)=>{
    const places=i===2?2:3;
    return '<div><dt>'+escape(shop)+'</dt><dd><span aria-hidden="true">'+
      '<i></i>'.repeat(places)+'</span><b>'+places+'</b></dd></div>';
  }).join('');
  const topics=[ex.order,ex.review].map(([title,content])=>
    '<div class="party-explain"><h3>'+escape(title)+'</h3><p>'+escape(content)+'</p></div>'
  ).join('\n');
  const routes=['guides/classroom-random-picker/','guides/winner-records/','','games/'];
  const links=[...ex.links,labels.wheel,labels.games].map((title,i)=>
    '<a href="'+base+routes[i]+'">'+escape(title)+'</a>').join('');
  return [
    '<section class="party-notes" data-adsense-content="party" data-ad-after aria-labelledby="party-guide-title">',
    '<h2 id="party-guide-title">'+escape(ex.title)+'</h2>',
    '<p class="party-intro">'+intro+'</p>',
    '<div class="party-classroom">',
    '<div><h3>'+escape(labels.bus)+'</h3><p>'+escape(ex.bus)+'</p><dl class="party-seats">'+rows+'</dl></div>',
    '<div><h3>'+escape(labels.market)+'</h3><p>'+escape(ex.market)+'</p><dl class="party-stalls">'+stalls+'</dl><p>'+escape(ex.absence)+'</p></div>',
    '</div>',topics,'</section>','<div class="party-reading">'+links+'</div>'
  ].join('\n');
}
module.exports={renderGuide};

