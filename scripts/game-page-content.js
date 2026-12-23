// One record per locale. The first four rows translate shared labels.
// Game rows follow the linked gallery order, with title, goal, controls and rule.
const keys = `home|games|party|mini|random|all|arcade|puzzleCat|memory|strategy|guides|how|more|board|controls|language|intro
start|pause|reset|shuffle|clear|new|daily|undo|classic|timed|wrap|duo|cpu|free|flip|reveal|flag|draw|auto|sprint|practice|ready|none
score|best|lives|combo|bricks|speed|moves|target|selection|next|dailyBest|lines|balls|mode|turn|red|yellow|status|matches|pairs|mines|flags|safe|time|highest
hits|round|average|streak|miss|coral|blue|mint|amber|blank|length|reward|stock|waste|foundation|tableau|progress|mistakes|wordCount|word|path|left|right|up|down|center|column`.split('\n').map(row => row.split('|'));
const slugs = ["snake","sudoku-mini","number-merge","brick-breaker","memory-match","minesweeper","reaction-tap","color-lines","bubble-pop","sequence-flash","sliding-puzzle","connect-four","solitaire-mini","word-swipe"];
const content = {};
const raw = `ja
ホーム|ゲーム|抽選ゲーム|ミニゲーム|おまかせ|すべて|アーケード|パズル|記憶|戦略|ガイド|遊び方|ほかのゲーム|ゲーム盤|操作|言語|スネークや数独など、ブラウザですぐ遊べる14種類のミニゲームです。
開始|一時停止|リセット|シャッフル|クリア|新しいゲーム|日替わり|戻す|クラシック|時間制限|壁抜け|2人対戦|CPU対戦|フリー|めくる|開く|旗|カードを引く|自動移動|スプリント|練習|準備完了|なし
得点|最高記録|残機|コンボ|残りのブロック|速度|手数|目標|選択中|次の色|今日の最高|消した列|ボール|モード|手番|赤|黄|状態|正解ペア|残りペア|地雷|旗|残りの安全マス|時間|最大の数字
成功|ラウンド|平均|連続成功|ミス|コーラル|青|ミント|琥珀|空きマス|長さ|ボーナス|山札|捨て札|組札|場札|進捗|間違い|発見数|探す単語|経路|左|右|上|下|中央|列
スネーク|リンゴを食べてしっぽを避けよう。|矢印キーかWASDで曲がります。スマホでは進みたい方向にスワイプします。|壁抜けでは反対側に出ます。時間制限では終了までに得点を稼ぎましょう。
ミニ数独|4×4の数独を解こう。|空きマスを選び、1〜4の数字を入力します。|各行、各列、2×2の枠で同じ数字は一度だけ使えます。
数字合体|同じ数字を重ねて大きくしよう。|スワイプか矢印キーで全体を移動します。|同じ数字が重なると2倍になります。最大の数字は隅に残しましょう。
ブロック崩し|ボールですべてのブロックを壊そう。|左右のキーかボタンを長押ししてバーを動かします。|バーの端で打ち返すと角度が変わります。
神経衰弱|絵柄を覚えて8組をそろえよう。|カードを2枚ずつめくります。違う絵柄はすぐに裏返ります。|場所を覚えて同じ絵柄のカードを選びましょう。
マインスイーパー|数字をヒントに地雷を避けよう。|数字は周囲8マスの地雷の数です。|地雷には旗を立て、安全なマスだけを開きます。
反応速度テスト|合図が変わったらすぐタップ。|開始して合図を待ちます。早すぎるとミスです。|クラシックは1回、スプリントは5回の平均を測ります。
カラーライン|同じ色のボールを5個並べよう。|ボールを選び、道がつながっている空きマスを押します。|縦、横、斜めに5個そろうと消えます。消せないと3個増えます。
バブルポップ|同じ色の泡をまとめて消そう。|隣り合う同色の泡を2個以上選び、もう一度押して消します。|残りの手数に注意して、大きなかたまりを狙いましょう。
色の記憶|光った色の順番を再現しよう。|4色のボタンが光り終わるまで待ちます。|同じ順でタップします。長くなったら2〜3個ずつ覚えましょう。
15パズル|1から15まで順番に並べよう。|空きマスの隣の数字を押して動かします。|左上から行ごとに並べ、右下を空けます。
四目並べ|先に4個のコマをつなげよう。|列を選ぶとコマが一番下の空きマスに落ちます。|縦、横、斜めのいずれかに4個並べれば勝ちです。
ミニソリティア|マークごとにカードを並べよう。|カードを選んでから移動先を押します。|同じマークの小さい数字から組札に重ね、手詰まりなら山札を引きます。
英単語さがし|文字をなぞって英単語を探そう。|縦、横、斜めに隣り合う文字をつなげて英単語を5つ作ります。|1語につき同じマスは一度だけ使えます。練習は上の行のPLAYから始めましょう。

zh-cn
首页|游戏|抽奖游戏|小游戏|随机玩一个|全部|街机|益智|记忆|策略|指南|玩法|更多游戏|游戏区|操作|语言|在浏览器中畅玩贪吃蛇、迷你数独等14款小游戏。
开始|暂停|重置|洗牌|清除|新游戏|每日挑战|撤销|经典|限时|穿墙|双人|人机对战|自由|翻牌|揭开|插旗|抽牌|自动移动|冲刺|练习|就绪|无
得分|最佳|生命|连击|剩余砖块|速度|步数|目标|已选|下一组颜色|今日最佳|消除行数|球数|模式|回合|红方|黄方|状态|已配对|剩余对数|地雷|旗子|剩余安全格|时间|最大数字
命中|轮次|平均|连续命中|失误|珊瑚红|蓝色|薄荷绿|琥珀色|空格|长度|奖励|牌堆|弃牌堆|收牌区|排列区|进度|错误|已找到|目标单词|当前路径|左|右|上|下|中间|列
贪吃蛇|吃掉苹果，避开自己的尾巴。|用方向键或WASD转向，手机上可以滑动。|穿墙模式会从对面出现。限时模式要在时间结束前多吃苹果。
迷你数独|解开4×4数独。|点选空格，再选择1至4中的一个数字。|每行、每列和每个2×2小宫内的数字不能重复。
数字合并|合并相同数字，得到更大的数字。|滑动或按方向键移动所有方块。|相同数字合并后翻倍。试着把最大数字留在角落。
打砖块|反弹小球，清除所有砖块。|按住左右方向键或按钮移动挡板。|用挡板边缘接球可以改变反弹角度。
记忆翻牌|记住图案，配出8对卡片。|每次翻开两张牌，不相同的牌会翻回去。|记住每个图案的位置，再翻出相同的一对。
扫雷|根据数字避开地雷。|数字表示周围8格中的地雷数量。|用小旗标出地雷，再揭开安全的格子。
反应速度测试|信号变化时立即点击。|开始后等待信号，提前点击算失误。|经典模式测一次，冲刺模式取五轮平均值。
彩球连线|让5个同色球排成一线。|选择一个球，再点选有通路的空格。|横、竖或斜向排满5个就能消除，否则会新增3个球。
泡泡消除|消除成组的同色泡泡。|点击相邻的两个或更多同色泡泡，再点一次消除。|尽量消除大组泡泡，在步数用完前达标。
闪光记忆|按亮起的顺序重复颜色。|等待四个彩色按钮闪烁完毕。|按相同顺序点击。序列较长时，每两三个颜色分成一组记。
数字华容道|按顺序排列1至15。|点击空格旁的数字将它滑入空格。|从左上角逐行排列，右下角留空。
四子棋|抢先连成四子。|点选一列，棋子会落到最低的空位。|横向、竖向或斜向连成四子即可获胜。
迷你纸牌|按花色整理纸牌。|先选一张牌，再点选要放的位置。|把同花色的牌从小到大放入收牌区，无法移动时抽牌。
英文寻词|连接字母，找出英文单词。|横向、竖向或斜向连接相邻字母，找出五个英文单词。|每个单词内同一格只能用一次。练习时先找第一行的PLAY。

zh-tw
首頁|遊戲|抽獎遊戲|小遊戲|隨機選一款|全部|街機|益智|記憶|策略|指南|玩法|更多遊戲|遊戲區|操作|語言|直接用瀏覽器玩貪食蛇、迷你數獨等14款小遊戲。
開始|暫停|重設|洗牌|清除|新遊戲|每日挑戰|復原|經典|限時|穿牆|雙人|電腦對戰|自由|翻牌|翻開|插旗|抽牌|自動移動|衝刺|練習|就緒|無
得分|最佳|生命|連擊|剩餘磚塊|速度|步數|目標|已選|下一組顏色|今日最佳|消除排數|球數|模式|回合|紅方|黃方|狀態|已配對|剩餘對數|地雷|旗子|剩餘安全格|時間|最大數字
命中|輪次|平均|連續命中|失誤|珊瑚紅|藍色|薄荷綠|琥珀色|空格|長度|獎勵|牌堆|棄牌堆|收牌區|排列區|進度|錯誤|已找到|目標單字|目前路徑|左|右|上|下|中間|欄
貪食蛇|吃掉蘋果，避開自己的尾巴。|用方向鍵或WASD轉向，手機上可以滑動。|穿牆模式會從對面出現。限時模式要在時間結束前多吃蘋果。
迷你數獨|解開4×4數獨。|點選空格，再選擇1到4的數字。|每列、每欄和每個2×2小宮內的數字不能重複。
數字合併|合併相同數字，得到更大的數字。|滑動或按方向鍵移動所有方塊。|相同數字合併後翻倍。試著把最大數字留在角落。
打磚塊|反彈小球，清除所有磚塊。|按住左右方向鍵或按鈕移動擋板。|用擋板邊緣接球可以改變反彈角度。
記憶翻牌|記住圖案，配出8對卡片。|每次翻開兩張牌，不相同的牌會蓋回去。|記住每個圖案的位置，再翻出相同的一對。
踩地雷|根據數字避開地雷。|數字表示周圍8格中的地雷數量。|用小旗標出地雷，再翻開安全的格子。
反應速度測試|訊號改變時立刻點擊。|開始後等待訊號，提早點擊算失誤。|經典模式測一次，衝刺模式取五輪平均值。
彩球連線|讓5個同色球排成一線。|選擇一個球，再點選有通路的空格。|橫、直或斜向排滿5個就能消除，否則會新增3個球。
泡泡消除|消除成群的同色泡泡。|點選相鄰的兩個以上同色泡泡，再點一次消除。|盡量消除大群泡泡，在步數用完前達標。
閃光記憶|按亮起的順序重複顏色。|等待四個彩色按鈕閃爍完畢。|依照相同順序點選。順序較長時，把顏色分成兩三個一組來記。
數字滑塊|依序排列1到15。|點選空格旁的數字，將它滑入空格。|從左上角逐列排列，右下角留空。
四子棋|搶先連成四子。|點選一欄，棋子會落到最低的空位。|橫向、直向或斜向連成四子就能獲勝。
迷你接龍|依花色整理撲克牌。|先選一張牌，再點選要放的位置。|把同花色的牌從小到大放入收牌區，無法移動時抽牌。
英文尋字|連接字母，找出英文單字。|橫向、直向或斜向連接相鄰字母，找出五個英文單字。|每個單字裡同一格只能用一次。練習時先找第一列的PLAY。

es
Inicio|Juegos|Sorteos|Minijuegos|Al azar|Todos|Arcade|Puzles|Memoria|Estrategia|Guías|Cómo jugar|Más juegos|Tablero|Controles|Idioma|Juega a la serpiente, al minisudoku y a otros 12 minijuegos en el navegador.
Empezar|Pausa|Reiniciar|Mezclar|Borrar|Nueva partida|Reto diario|Deshacer|Clásico|Contrarreloj|Sin paredes|2 jugadores|Contra la CPU|Libre|Girar|Destapar|Bandera|Robar carta|Automático|Esprint|Práctica|Listo|Ninguno
Puntos|Récord|Vidas|Combo|Ladrillos|Velocidad|Movimientos|Objetivo|Selección|Próximos colores|Récord de hoy|Líneas|Bolas|Modo|Turno|Rojo|Amarillo|Estado|Parejas|Pares restantes|Minas|Banderas|Casillas seguras|Tiempo|Ficha mayor
Aciertos|Ronda|Media|Racha|Fallos|Coral|Azul|Menta|Ámbar|Hueco|Longitud|Premio|Mazo|Descarte|Bases|Columnas|Progreso|Errores|Palabras|Palabra|Recorrido|Izquierda|Derecha|Arriba|Abajo|Centro|Columna
La serpiente|Come manzanas y esquiva tu cola.|Usa las flechas, WASD o desliza el dedo para girar.|Sin paredes puedes cruzar los bordes. A contrarreloj, suma puntos antes de que se acabe el tiempo.
Minisudoku|Resuelve un sudoku de 4 × 4.|Toca una casilla vacía y elige del 1 al 4.|No repitas cifras en ninguna fila, columna ni bloque de 2 × 2.
Fusión de números|Une fichas del mismo valor.|Desliza el dedo o pulsa las flechas para mover todas las fichas.|Dos iguales se unen y duplican su valor. Guarda la mayor en una esquina.
Rompebloques|Derriba los ladrillos con la pelota.|Mantén pulsada la flecha izquierda o derecha para mover la pala.|Golpea con el borde para cambiar el ángulo del rebote.
Parejas|Encuentra las ocho parejas.|Gira dos cartas. Si son distintas, se volverán a ocultar.|Recuerda las posiciones y busca dos dibujos iguales.
Buscaminas|Usa las pistas para evitar las minas.|Cada número indica cuántas minas hay en las ocho casillas vecinas.|Marca las minas con banderas y destapa las casillas seguras.
Reflejos|Toca en cuanto cambie la señal.|Empieza la ronda y espera la señal. Adelantarse cuenta como fallo.|El modo clásico mide un intento. El esprint calcula la media de cinco.
Líneas de colores|Alinea cinco bolas del mismo color.|Selecciona una bola y una casilla vacía con camino libre.|Forma líneas horizontales, verticales o diagonales. Si no eliminas ninguna, aparecen tres bolas.
Burbujas|Explota grupos del mismo color.|Toca dos o más burbujas contiguas del mismo color y vuelve a tocar para explotarlas.|Busca grupos grandes antes de quedarte sin movimientos.
Secuencia de luces|Repite los colores en orden.|Observa los cuatro botones y espera a que dejen de iluminarse.|Tócalos en el mismo orden. Memoriza grupos de dos o tres.
Puzle del 15|Ordena las fichas del 1 al 15.|Toca una ficha junto al hueco para deslizarla.|Empieza por arriba a la izquierda y deja el hueco abajo a la derecha.
Cuatro en raya|Conecta cuatro fichas antes que tu rival.|Elige una columna. La ficha caerá al hueco más bajo.|Gana quien alinee cuatro en horizontal, vertical o diagonal.
Minisolitario|Ordena las cartas por palos.|Elige una carta y toca su destino.|Llena las bases por palo de menor a mayor. Roba una carta si no puedes mover.
Busca palabras|Traza palabras en inglés.|Une letras vecinas en horizontal, vertical o diagonal para hallar cinco palabras en inglés.|Usa cada casilla una vez por palabra. En la práctica, empieza con PLAY en la primera fila.

fr
Accueil|Jeux|Tirages|Mini-jeux|Au hasard|Tous|Arcade|Réflexion|Mémoire|Stratégie|Guides|Comment jouer|Autres jeux|Plateau|Commandes|Langue|Jouez au serpent, au mini-sudoku et à 12 autres jeux dans votre navigateur.
Jouer|Pause|Réinitialiser|Mélanger|Effacer|Nouvelle partie|Défi du jour|Annuler|Classique|Chrono|Sans murs|2 joueurs|Contre l’ordi|Libre|Retourner|Révéler|Drapeau|Piocher|Auto|Sprint|Entraînement|Prêt|Aucun
Score|Record|Vies|Combo|Briques|Vitesse|Coups|Objectif|Sélection|À venir|Record du jour|Lignes|Billes|Mode|Tour|Rouge|Jaune|État|Paires|Paires restantes|Mines|Drapeaux|Cases sûres|Temps|Tuile max.
Réussites|Manche|Moyenne|Série|Ratés|Corail|Bleu|Menthe|Ambre|Case vide|Longueur|Bonus|Pioche|Défausse|Fondations|Tableau|Progression|Erreurs|Mots trouvés|Mot cible|Trajet|Gauche|Droite|Haut|Bas|Centre|Colonne
Le serpent|Mangez les pommes sans toucher votre queue.|Utilisez les flèches, les touches WASD ou glissez le doigt pour tourner.|Sans murs, traversez les bords. En mode chrono, marquez avant la fin du temps imparti.
Mini-sudoku|Résolvez un sudoku de 4 × 4.|Touchez une case vide et choisissez un chiffre de 1 à 4.|Ne répétez aucun chiffre dans une ligne, une colonne ou un bloc de 2 × 2.
Fusion de nombres|Fusionnez les tuiles identiques.|Faites glisser le doigt ou utilisez les flèches pour tout déplacer.|Deux tuiles égales doublent de valeur. Gardez la plus grande dans un coin.
Casse-briques|Brisez les briques avec la balle.|Maintenez la flèche gauche ou droite pour déplacer la raquette.|Renvoyez la balle avec le bord pour changer son angle.
Jeu des paires|Retrouvez les huit paires.|Retournez deux cartes. Si elles diffèrent, elles se cachent à nouveau.|Mémorisez les emplacements et associez les dessins identiques.
Démineur|Évitez les mines grâce aux indices.|Chaque chiffre indique le nombre de mines dans les huit cases voisines.|Marquez les mines avec des drapeaux et ouvrez les cases sûres.
Réflexes|Touchez dès que le signal change.|Lancez la manche et attendez le signal. Un départ anticipé est une erreur.|Le mode classique mesure un essai. Le sprint donne la moyenne de cinq.
Lignes de couleurs|Alignez cinq billes de même couleur.|Sélectionnez une bille puis une case vide accessible.|Les lignes horizontales, verticales ou diagonales disparaissent. Sinon trois billes arrivent.
Bulles|Éclatez des groupes de même couleur.|Touchez au moins deux bulles voisines de même couleur, puis touchez à nouveau.|Visez les grands groupes avant d’épuiser vos coups.
Séquence lumineuse|Répétez les couleurs dans l’ordre.|Observez les quatre touches jusqu’à la fin de la séquence.|Touchez-les dans le même ordre. Retenez les couleurs par deux ou trois.
Taquin|Rangez les tuiles de 1 à 15.|Touchez une tuile voisine de la case vide pour la déplacer.|Commencez en haut à gauche et laissez le dernier espace en bas à droite.
Quatre en ligne|Alignez quatre jetons avant votre adversaire.|Choisissez une colonne pour faire tomber un jeton dans la case libre la plus basse.|Formez une ligne horizontale, verticale ou diagonale de quatre jetons.
Mini-solitaire|Triez les cartes par enseigne.|Choisissez une carte puis sa destination.|Remplissez chaque fondation dans l’ordre croissant et piochez si vous êtes bloqué.
Mots cachés|Tracez des mots en anglais.|Reliez les lettres voisines, même en diagonale, pour trouver cinq mots anglais.|Une case ne sert qu’une fois par mot. À l’entraînement, commencez par PLAY sur la première ligne.

de
Startseite|Spiele|Losspiele|Minispiele|Zufallsspiel|Alle|Arcade|Rätsel|Gedächtnis|Strategie|Anleitungen|Spielregeln|Weitere Spiele|Spielfeld|Steuerung|Sprache|Spiele Snake, Mini-Sudoku und zwölf weitere Minispiele direkt im Browser.
Start|Pause|Neu starten|Mischen|Löschen|Neues Spiel|Tagesaufgabe|Zurück|Klassisch|Zeitlimit|Ohne Wände|Zu zweit|Gegen CPU|Frei|Aufdecken|Öffnen|Flagge|Karte ziehen|Automatisch|Sprint|Übung|Bereit|Keine
Punkte|Rekord|Leben|Kombo|Steine übrig|Tempo|Züge|Ziel|Auswahl|Nächste Farben|Tagesrekord|Linien|Kugeln|Modus|Am Zug|Rot|Gelb|Status|Paare|Paare übrig|Minen|Flaggen|Sichere Felder|Zeit|Größte Kachel
Treffer|Runde|Mittelwert|Serie|Fehler|Koralle|Blau|Mint|Bernstein|Lücke|Länge|Bonus|Stapel|Ablage|Zielstapel|Auslage|Fortschritt|Fehler|Gefundene Wörter|Suchwort|Pfad|Links|Rechts|Oben|Unten|Mitte|Spalte
Snake|Friss Äpfel und meide deinen Schwanz.|Lenke mit den Pfeiltasten, WASD oder einer Wischbewegung.|Ohne Wände gelangst du auf die andere Seite. Im Zeitmodus zählt jeder Apfel.
Mini-Sudoku|Löse ein Sudoku im Format 4 × 4.|Wähle ein leeres Feld und eine Zahl von 1 bis 4.|Keine Zahl darf in einer Zeile, Spalte oder einem 2×2-Block doppelt stehen.
Zahlenfusion|Verbinde gleiche Zahlen.|Wische oder drücke eine Pfeiltaste, um alle Kacheln zu bewegen.|Gleiche Zahlen verschmelzen zum Doppelten. Halte die größte Zahl in einer Ecke.
Steinebrecher|Zerstöre alle Steine mit dem Ball.|Halte die linke oder rechte Taste gedrückt, um den Schläger zu bewegen.|Triff den Ball am Rand, um seinen Winkel zu ändern.
Paare finden|Finde alle acht Kartenpaare.|Decke zwei Karten auf. Verschiedene Motive werden wieder verdeckt.|Merke dir die Orte und decke zwei gleiche Motive auf.
Minesweeper|Nutze die Zahlen, um Minen zu meiden.|Jede Zahl zählt die Minen auf den acht Nachbarfeldern.|Markiere Minen mit Flaggen und öffne die sicheren Felder.
Reaktionstest|Tippe, sobald das Signal wechselt.|Starte die Runde und warte auf das Signal. Zu frühes Tippen zählt als Fehler.|Klassisch misst einen Versuch, der Sprint den Mittelwert aus fünf.
Farblinien|Reihe fünf gleichfarbige Kugeln auf.|Wähle eine Kugel und ein erreichbares freies Feld.|Waagerechte, senkrechte und diagonale Linien verschwinden. Sonst kommen drei Kugeln hinzu.
Blasen platzen|Löse gleichfarbige Gruppen auf.|Tippe auf mindestens zwei benachbarte Blasen gleicher Farbe und dann erneut.|Wähle große Gruppen, bevor dir die Züge ausgehen.
Farbenfolge|Wiederhole die Farben in der richtigen Reihenfolge.|Beobachte die vier leuchtenden Tasten bis zum Ende der Folge.|Tippe sie in derselben Reihenfolge an. Merke dir zwei oder drei Farben auf einmal.
Schiebepuzzle|Ordne die Zahlen von 1 bis 15.|Tippe auf eine Kachel neben der Lücke, um sie zu verschieben.|Beginne links oben. Die Lücke gehört zum Schluss nach rechts unten.
Vier in einer Reihe|Verbinde zuerst vier Steine.|Wähle eine Spalte. Dein Stein fällt auf den tiefsten freien Platz.|Vier waagerecht, senkrecht oder diagonal verbundene Steine gewinnen.
Mini-Solitär|Sortiere die Karten nach Farbe.|Wähle eine Karte und dann ihr Ziel.|Bilde aufsteigende Zielstapel derselben Kartenfarbe. Ziehe eine Karte, wenn kein Zug möglich ist.
Wortsuche|Finde englische Wörter im Gitter.|Verbinde benachbarte Buchstaben auch diagonal zu fünf englischen Wörtern.|Nutze jedes Feld nur einmal pro Wort. Beginne in der Übung oben mit PLAY.

pt-br
Início|Jogos|Sorteios|Minijogos|Jogo aleatório|Todos|Arcade|Quebra-cabeças|Memória|Estratégia|Guias|Como jogar|Mais jogos|Tabuleiro|Controles|Idioma|Jogue Cobrinha, Sudoku Mini e mais 12 minijogos direto no navegador.
Iniciar|Pausar|Reiniciar|Embaralhar|Limpar|Novo jogo|Desafio diário|Desfazer|Clássico|Cronometrado|Sem paredes|2 jogadores|Contra a CPU|Livre|Virar|Revelar|Bandeira|Comprar carta|Automático|Sprint|Treino|Pronto|Nenhum
Pontos|Recorde|Vidas|Combo|Blocos|Velocidade|Jogadas|Meta|Seleção|Próximas cores|Recorde de hoje|Linhas|Bolas|Modo|Vez|Vermelho|Amarelo|Estado|Pares|Pares restantes|Minas|Bandeiras|Casas seguras|Tempo|Maior peça
Acertos|Rodada|Média|Sequência|Erros|Coral|Azul|Menta|Âmbar|Espaço livre|Tamanho|Bônus|Monte|Descarte|Fundações|Colunas|Progresso|Erros|Palavras|Palavra-alvo|Caminho|Esquerda|Direita|Cima|Baixo|Centro|Coluna
Cobrinha|Coma maçãs sem bater na cauda.|Use as setas, WASD ou deslize o dedo para virar.|Sem paredes, você sai do outro lado. No modo cronometrado, pontue antes de o tempo acabar.
Sudoku Mini|Resolva um sudoku 4 × 4.|Toque em uma casa vazia e escolha de 1 a 4.|Não repita números em uma linha, coluna ou bloco 2 × 2.
Junte os números|Una peças do mesmo valor.|Deslize ou use as setas para mover todas as peças.|Duas iguais dobram de valor. Mantenha a maior em um canto.
Quebra-blocos|Rebata a bola e destrua os blocos.|Segure a seta esquerda ou direita para mover a barra.|Rebata com a ponta para mudar o ângulo da bola.
Jogo da memória|Encontre os oito pares.|Vire duas cartas por vez. Figuras diferentes voltam a ficar ocultas.|Lembre a posição de cada figura e encontre seu par.
Campo minado|Siga as pistas para evitar minas.|O número indica quantas minas estão nas oito casas vizinhas.|Marque minas com bandeiras e abra as casas seguras.
Teste de reflexos|Toque assim que o sinal mudar.|Inicie a rodada e espere o sinal. Tocar antes conta como erro.|O clássico mede uma tentativa. O sprint mostra a média de cinco.
Linhas de cores|Alinhe cinco bolas da mesma cor.|Escolha uma bola e uma casa vazia com caminho livre.|Linhas horizontais, verticais e diagonais somem. Sem uma linha, surgem três bolas.
Bolhas|Estoure grupos da mesma cor.|Toque em duas ou mais bolhas vizinhas da mesma cor e toque de novo para estourar.|Priorize grupos grandes antes de acabar as jogadas.
Sequência de luzes|Repita as cores na ordem certa.|Veja os quatro botões e espere o fim da sequência.|Toque na mesma ordem. Memorize grupos de duas ou três cores.
Jogo do 15|Ordene as peças de 1 a 15.|Toque em uma peça ao lado do espaço vazio para movê-la.|Comece no alto à esquerda e deixe o espaço vazio embaixo à direita.
Quatro em linha|Alinhe quatro fichas antes do rival.|Escolha uma coluna. A ficha cai até a casa livre mais baixa.|Faça uma linha de quatro na horizontal, vertical ou diagonal.
Paciência Mini|Organize as cartas por naipe.|Escolha uma carta e depois o destino.|Preencha cada fundação em ordem crescente. Compre uma carta se não houver jogadas.
Caça-palavras|Trace palavras em inglês.|Ligue letras vizinhas, inclusive na diagonal, e encontre cinco palavras em inglês.|Não repita casas na mesma palavra. No treino, comece com PLAY na primeira linha.

hi
होम|खेल|ड्रॉ गेम|मिनी गेम|कोई भी खेल|सभी|आर्केड|पहेलियाँ|याददाश्त|रणनीति|गाइड|कैसे खेलें|और खेल|खेल का बोर्ड|कंट्रोल|भाषा|स्नेक, मिनी सुडोकू और 12 अन्य छोटे खेल सीधे ब्राउज़र में खेलें।
शुरू करें|रोकें|फिर से|फेंटें|मिटाएँ|नया खेल|आज की चुनौती|वापस लें|क्लासिक|समय सीमा|बिना दीवार|दो खिलाड़ी|कंप्यूटर से|मुक्त|पलटें|खोलें|झंडा|पत्ता उठाएँ|अपने आप|स्प्रिंट|अभ्यास|तैयार|कोई नहीं
अंक|सर्वश्रेष्ठ|जीवन|कॉम्बो|बची ईंटें|गति|चालें|लक्ष्य|चयन|अगले रंग|आज का सर्वश्रेष्ठ|कतारें|गेंदें|मोड|बारी|लाल|पीला|स्थिति|जोड़े|बचे जोड़े|बारूदी सुरंगें|झंडे|सुरक्षित खाने|समय|सबसे बड़ा अंक
सही निशाने|दौर|औसत|लगातार सही|चूक|मूंगा|नीला|पुदीना|सुनहरा|खाली खाना|लंबाई|इनाम|गड्डी|खुले पत्ते|आधार|कतारें|प्रगति|गलतियाँ|मिले शब्द|शब्द|रास्ता|बाएँ|दाएँ|ऊपर|नीचे|बीच|कॉलम
स्नेक|सेब खाएँ और अपनी पूँछ से बचें।|मुड़ने के लिए तीर, WASD या स्वाइप का उपयोग करें।|बिना दीवार मोड में आप दूसरे किनारे पर पहुँच जाते हैं। समय सीमा में जल्दी अंक बनाएँ।
मिनी सुडोकू|4 × 4 का सुडोकू हल करें।|खाली खाना चुनें और 1 से 4 में से एक अंक चुनें।|हर पंक्ति, कॉलम और 2 × 2 के खंड में हर अंक सिर्फ एक बार रखें।
अंक मिलाएँ|बराबर संख्या वाली टाइलें जोड़ें।|स्वाइप या तीर से सभी टाइलें खिसकाएँ।|एक जैसी टाइलें मिलकर दोगुनी हो जाती हैं। बड़ी टाइल कोने में रखें।
ईंटें तोड़ें|गेंद से सारी ईंटें तोड़ें।|पैडल चलाने के लिए बायाँ या दायाँ बटन दबाए रखें।|गेंद की दिशा बदलने के लिए पैडल के किनारे से मारें।
जोड़े खोजें|ताश के आठ जोड़े खोजें।|दो कार्ड पलटें। अलग चित्र फिर छिप जाएँगे।|हर चित्र की जगह याद रखें और एक जैसे चित्र मिलाएँ।
माइनस्वीपर|अंकों से सुरंगों का पता लगाएँ।|अंक आसपास के आठ खानों में सुरंगों की संख्या बताता है।|सुरंगों पर झंडे लगाएँ और सुरक्षित खाने खोलें।
प्रतिक्रिया जाँच|संकेत बदलते ही टैप करें।|शुरू करके संकेत का इंतज़ार करें। पहले टैप करने पर चूक मानी जाएगी।|क्लासिक एक कोशिश का समय और स्प्रिंट पाँच का औसत मापता है।
रंगीन कतार|एक रंग की पाँच गेंदें मिलाएँ।|गेंद चुनें और फिर खुला रास्ता वाला खाली खाना चुनें।|सीधी या तिरछी कतार गायब होती है। नहीं तो तीन गेंदें आती हैं।
बुलबुले|एक रंग के बुलबुलों को फोड़ें।|पास के दो या अधिक एक जैसे बुलबुले चुनें और फिर टैप करें।|चालें खत्म होने से पहले बड़े समूह खोजें।
रंगों का क्रम|रंगों का क्रम दोहराएँ।|चारों बटनों की चमक रुकने तक देखें।|उसी क्रम में टैप करें। दो या तीन रंग एक साथ याद रखें।
15 की पहेली|1 से 15 तक क्रम में लगाएँ।|खाली खाने के पास की टाइल को टैप कर खिसकाएँ।|ऊपर बाईं ओर से शुरू करें और नीचे दायाँ खाना खाली रखें।
चार की कतार|पहले चार गोटियाँ एक कतार में लगाएँ।|कॉलम चुनें। गोटी सबसे नीचे के खाली खाने में गिरेगी।|चार गोटियाँ आड़ी, खड़ी या तिरछी मिलाकर जीतें।
मिनी सॉलिटेयर|पत्ते निशान के अनुसार लगाएँ।|एक पत्ता चुनें और फिर उसकी जगह।|एक निशान के पत्ते छोटे से बड़े क्रम में लगाएँ। चाल न हो तो नया पत्ता लें।
शब्द खोज|अंग्रेज़ी शब्द खोजें।|पास के अक्षरों को आड़ा, खड़ा या तिरछा जोड़कर पाँच अंग्रेज़ी शब्द बनाएँ।|हर शब्द में एक खाना एक बार ही लें। अभ्यास में पहली पंक्ति से PLAY खोजें।

ar
الرئيسية|الألعاب|ألعاب السحب|ألعاب صغيرة|لعبة عشوائية|الكل|أركيد|ألغاز|ذاكرة|استراتيجية|أدلة|طريقة اللعب|ألعاب أخرى|لوحة اللعب|التحكم|اللغة|العب الثعبان والسودوكو المصغر و12 لعبة أخرى في المتصفح مباشرة.
ابدأ|إيقاف مؤقت|إعادة|خلط|مسح|لعبة جديدة|تحدي اليوم|تراجع|كلاسيكي|مؤقت|بلا جدران|لاعبان|ضد الحاسوب|حر|اقلب|اكشف|علم|اسحب ورقة|نقل تلقائي|سريع|تدريب|جاهز|لا شيء
النقاط|الأفضل|المحاولات|تتابع|الطوب المتبقي|السرعة|الحركات|الهدف|المحدد|الألوان التالية|أفضل نتيجة اليوم|الخطوط|الكرات|النمط|الدور|الأحمر|الأصفر|الحالة|الأزواج|الأزواج المتبقية|الألغام|الأعلام|الخانات الآمنة|الوقت|أكبر رقم
الإصابات|الجولة|المتوسط|سلسلة نجاح|الإخفاقات|مرجاني|أزرق|نعناعي|كهرماني|الخانة الفارغة|الطول|المكافأة|الرزمة|المكشوفة|الأساسات|الأعمدة|التقدم|الأخطاء|الكلمات المكتشفة|الكلمة المطلوبة|المسار|يسار|يمين|أعلى|أسفل|وسط|العمود
الثعبان|كُل التفاح وتجنب ذيلك.|غيّر الاتجاه بالأسهم أو مفاتيح WASD أو بالسحب على الشاشة.|في نمط بلا جدران تظهر من الجانب الآخر. في النمط المؤقت اجمع النقاط قبل انتهاء الوقت.
سودوكو مصغر|حل سودوكو بحجم 4 × 4.|اختر خانة فارغة ثم رقمًا من 1 إلى 4.|لا تكرر رقمًا في أي صف أو عمود أو مربع بحجم 2 × 2.
دمج الأرقام|ادمج البلاطات المتساوية.|اسحب أو استخدم الأسهم لتحريك كل البلاطات.|تتضاعف القيمة عند دمج رقمين متساويين. أبقِ الرقم الأكبر في الزاوية.
تحطيم الطوب|اضرب الكرة لتحطيم الطوب.|اضغط باستمرار على اليمين أو اليسار لتحريك المضرب.|غيّر زاوية الارتداد بضرب الكرة بطرف المضرب.
مطابقة البطاقات|اعثر على الأزواج الثمانية.|اقلب بطاقتين. إذا اختلفتا فستختفي الصورتان مجددًا.|تذكر الأماكن وطابق الصور المتشابهة.
كاسحة الألغام|تجنب الألغام بمساعدة الأرقام.|يشير الرقم إلى عدد الألغام في الخانات الثماني المحيطة.|ضع أعلامًا على الألغام واكشف الخانات الآمنة.
اختبار سرعة الاستجابة|اضغط فور تغير الإشارة.|ابدأ وانتظر الإشارة. الضغط المبكر خطأ.|يقيس النمط الكلاسيكي محاولة واحدة والسريع متوسط خمس محاولات.
خطوط ملونة|صف خمس كرات بلون واحد.|حدد كرة ثم خانة فارغة يصلها مسار مفتوح.|تختفي الخطوط الأفقية والرأسية والقطرية. وإلا تظهر ثلاث كرات.
الفقاعات|فرقع مجموعات من لون واحد.|اختر فقاعتين متجاورتين أو أكثر باللون نفسه ثم اضغط مرة أخرى.|ابحث عن مجموعات كبيرة قبل نفاد الحركات.
ذاكرة الألوان|كرر الألوان بالترتيب.|راقب الأزرار الأربعة حتى ينتهي الوميض.|اضغط بالترتيب نفسه. احفظ لونين أو ثلاثة معًا.
لغز الأرقام|رتب الأرقام من 1 إلى 15.|اضغط على بلاطة بجوار الفراغ لتحريكها.|ابدأ من أعلى اليسار واترك الفراغ أسفل اليمين.
أربعة على خط|كوّن صفًا من أربعة أقراص أولًا.|اختر عمودًا ليسقط القرص في أدنى خانة فارغة.|اربط أربعة أقراص أفقيًا أو رأسيًا أو قطريًا للفوز.
سوليتير مصغر|رتب الأوراق حسب النوع.|اختر ورقة ثم وجهتها.|رتب كل نوع تصاعديًا في الأساسات. اسحب ورقة إذا تعذرت الحركة.
البحث عن الكلمات|ابحث عن كلمات إنجليزية.|اربط الحروف المتجاورة حتى قطريًا لتكوين خمس كلمات إنجليزية.|استخدم كل خانة مرة واحدة في الكلمة. في التدريب ابدأ بكلمة PLAY في الصف الأول.

ru
Главная|Игры|Розыгрыши|Мини-игры|Наугад|Все|Аркады|Головоломки|Память|Стратегия|Инструкции|Как играть|Другие игры|Игровое поле|Управление|Язык|Играйте в змейку, мини-судоку и ещё 12 мини-игр прямо в браузере.
Начать|Пауза|Заново|Перемешать|Очистить|Новая игра|Задача дня|Отменить|Классика|На время|Без стен|Вдвоём|С компьютером|Свободно|Перевернуть|Открыть|Флажок|Взять карту|Автоход|Спринт|Тренировка|Готово|Нет
Очки|Рекорд|Жизни|Комбо|Кирпичи|Скорость|Ходы|Цель|Выбор|Следующие цвета|Рекорд дня|Линии|Шары|Режим|Ход|Красные|Жёлтые|Статус|Пары|Осталось пар|Мины|Флажки|Безопасные клетки|Время|Максимум
Попадания|Раунд|Среднее|Серия|Промахи|Коралловый|Синий|Мятный|Янтарный|Пустая клетка|Длина|Бонус|Колода|Сброс|Базы|Столбцы|Прогресс|Ошибки|Найдено слов|Слово|Путь|Влево|Вправо|Вверх|Вниз|Центр|Столбец
Змейка|Ешьте яблоки и избегайте хвоста.|Поворачивайте стрелками, клавишами WASD или смахиванием.|Без стен можно проходить сквозь края. В игре на время успейте набрать очки.
Мини-судоку|Решите судоку 4 × 4.|Выберите пустую клетку и цифру от 1 до 4.|Цифры не должны повторяться в строке, столбце и блоке 2 × 2.
Слияние чисел|Соединяйте одинаковые числа.|Сдвигайте все плитки стрелками или смахиванием.|При слиянии число удваивается. Держите наибольшее в углу.
Кирпичики|Разбейте мячом все кирпичи.|Удерживайте левую или правую стрелку для движения платформы.|Удар краем меняет угол отскока.
Найди пару|Найдите восемь пар карт.|Открывайте по две карты. Разные картинки снова закроются.|Запоминайте позиции и открывайте одинаковые картинки.
Сапёр|Обходите мины по подсказкам.|Число показывает количество мин в восьми соседних клетках.|Ставьте флажки на мины и открывайте безопасные клетки.
Тест реакции|Нажмите сразу после смены сигнала.|Начните раунд и ждите. Раннее нажатие считается ошибкой.|Классика измеряет одну попытку, спринт — среднее пяти.
Цветные линии|Соберите пять шаров одного цвета в линию.|Выберите шар и свободную клетку с открытым путём.|Линии исчезают по горизонтали, вертикали или диагонали. Иначе появятся три шара.
Пузырьки|Лопайте группы одного цвета.|Нажмите на два или более соседних пузырька одного цвета, затем нажмите ещё раз.|Ищите большие группы, пока не закончились ходы.
Вспышки|Повторите цвета по порядку.|Дождитесь, пока четыре кнопки перестанут мигать.|Нажмите в том же порядке. Запоминайте по два или три цвета.
Пятнашки|Расставьте числа от 1 до 15.|Нажмите на плитку рядом с пустой клеткой.|Начните слева сверху, оставьте свободным правый нижний угол.
Четыре в ряд|Соберите ряд из четырёх фишек.|Выберите столбец. Фишка упадёт на свободное место внизу.|Для победы выстройте четыре фишки по горизонтали, вертикали или диагонали.
Мини-пасьянс|Разложите карты по мастям.|Выберите карту и место назначения.|Заполняйте базы по мастям от младших карт к старшим. Нет хода — берите карту.
Поиск слов|Ищите английские слова.|Соединяйте соседние буквы, в том числе по диагонали, и найдите пять английских слов.|Не используйте клетку дважды в одном слове. На тренировке начните с PLAY в первой строке.

id
Beranda|Gim|Undian|Gim mini|Pilih acak|Semua|Arkade|Teka-teki|Memori|Strategi|Panduan|Cara bermain|Gim lainnya|Papan|Kontrol|Bahasa|Mainkan Ular, Sudoku Mini, dan 12 gim mini lainnya langsung di peramban.
Mulai|Jeda|Atur ulang|Acak|Hapus|Gim baru|Harian|Urungkan|Klasik|Berwaktu|Tanpa dinding|2 pemain|Lawan CPU|Bebas|Balik|Buka|Bendera|Ambil kartu|Otomatis|Sprint|Latihan|Siap|Tidak ada
Skor|Rekor|Nyawa|Kombo|Bata|Kecepatan|Langkah|Target|Pilihan|Warna berikut|Rekor hari ini|Garis|Bola|Mode|Giliran|Merah|Kuning|Status|Pasangan|Sisa pasangan|Ranjau|Bendera|Kotak aman|Waktu|Ubin tertinggi
Tepat|Ronde|Rata-rata|Beruntun|Meleset|Koral|Biru|Mint|Kuning tua|Kotak kosong|Panjang|Bonus|Tumpukan|Buangan|Fondasi|Kolom|Progres|Kesalahan|Kata ditemukan|Kata target|Jalur|Kiri|Kanan|Atas|Bawah|Tengah|Kolom
Ular|Makan apel dan hindari ekormu.|Gunakan panah, WASD, atau usap untuk berbelok.|Tanpa dinding, ular muncul di sisi seberang. Dalam mode berwaktu, kumpulkan poin sebelum waktu habis.
Sudoku Mini|Pecahkan sudoku 4 × 4.|Ketuk kotak kosong dan pilih angka 1 hingga 4.|Gunakan tiap angka sekali per baris, kolom, dan blok 2 × 2.
Gabung angka|Satukan angka yang sama.|Usap atau tekan panah untuk menggeser semua ubin.|Dua ubin sama menjadi dua kali lipat. Simpan nilai terbesar di sudut.
Pecah bata|Pantulkan bola dan hancurkan bata.|Tahan tombol kiri atau kanan untuk menggeser pemukul.|Pantulkan dengan ujung pemukul untuk mengubah sudut.
Cari pasangan|Temukan delapan pasang kartu.|Balik dua kartu. Gambar berbeda akan tertutup lagi.|Ingat letaknya dan pasangkan gambar yang sama.
Penyapu ranjau|Gunakan petunjuk untuk menghindari ranjau.|Angka menunjukkan jumlah ranjau di delapan kotak sekitar.|Tandai ranjau dengan bendera dan buka kotak aman.
Uji reaksi|Ketuk begitu sinyal berubah.|Mulai dan tunggu sinyal. Ketukan terlalu dini dianggap salah.|Klasik mengukur satu percobaan. Sprint menghitung rata-rata lima percobaan.
Garis warna|Jajarkan lima bola sewarna.|Pilih bola lalu kotak kosong dengan jalur terbuka.|Garis mendatar, tegak, atau diagonal akan hilang. Jika tidak, tiga bola muncul.
Gelembung|Pecahkan kelompok sewarna.|Ketuk dua atau lebih gelembung sewarna yang bersebelahan, lalu ketuk lagi.|Cari kelompok besar sebelum langkah habis.
Urutan cahaya|Ulangi warna sesuai urutan.|Amati empat tombol sampai berhenti menyala.|Ketuk dalam urutan yang sama. Ingat dua atau tiga warna sekaligus.
Puzzle geser|Urutkan angka 1 hingga 15.|Ketuk ubin di samping kotak kosong untuk menggesernya.|Mulai di kiri atas dan sisakan kotak kanan bawah.
Empat sebaris|Jajarkan empat keping lebih dulu.|Pilih kolom. Keping jatuh ke tempat kosong paling bawah.|Buat garis mendatar, tegak, atau diagonal dengan empat keping.
Solitaire Mini|Urutkan kartu menurut jenisnya.|Pilih kartu lalu tujuannya.|Isi fondasi dari kecil ke besar. Ambil kartu saat tidak bisa bergerak.
Cari kata|Temukan kata bahasa Inggris.|Hubungkan huruf yang bersebelahan, termasuk diagonal, untuk menemukan lima kata bahasa Inggris.|Gunakan tiap kotak sekali per kata. Saat latihan, mulai dengan PLAY di baris atas.

tr
Ana sayfa|Oyunlar|Çekilişler|Mini oyunlar|Rastgele|Tümü|Atari|Bulmaca|Hafıza|Strateji|Rehberler|Nasıl oynanır?|Diğer oyunlar|Oyun alanı|Kontroller|Dil|Yılan, Mini Sudoku ve 12 mini oyunu daha doğrudan tarayıcıda oynayın.
Başla|Duraklat|Sıfırla|Karıştır|Temizle|Yeni oyun|Günlük|Geri al|Klasik|Süreli|Duvarsız|2 oyuncu|Bilgisayara karşı|Serbest|Çevir|Aç|Bayrak|Kart çek|Otomatik|Sprint|Alıştırma|Hazır|Yok
Puan|Rekor|Can|Kombo|Tuğla|Hız|Hamle|Hedef|Seçim|Sıradaki renkler|Günün rekoru|Çizgi|Top|Mod|Sıra|Kırmızı|Sarı|Durum|Eşleşme|Kalan çift|Mayın|Bayrak|Güvenli kare|Süre|En büyük taş
İsabet|Tur|Ortalama|Seri|Kaçan|Mercan|Mavi|Nane|Kehribar|Boş kare|Uzunluk|Ödül|Deste|Açık kartlar|Temel|Sütunlar|İlerleme|Hata|Bulunan kelimeler|Hedef kelime|Yol|Sol|Sağ|Yukarı|Aşağı|Orta|Sütun
Yılan|Elmaları ye, kuyruğuna çarpma.|Ok tuşlarıyla, WASD ile veya kaydırarak dön.|Duvarsız modda karşı kenardan çıkarsın. Süreli modda süre bitmeden puan topla.
Mini Sudoku|4 × 4 sudoku çöz.|Boş kareye dokun ve 1 ile 4 arasında bir rakam seç.|Her satır, sütun ve 2 × 2 kutuda rakamları bir kez kullan.
Sayı birleştirme|Aynı sayıları birleştir.|Tüm taşları kaydırarak veya oklarla hareket ettir.|Eşit taşlar birleşince değer ikiye katlanır. En büyük taşı köşede tut.
Tuğla kırma|Topla tüm tuğlaları kır.|Raketi taşımak için sol veya sağ tuşu basılı tut.|Topa kenarla vurarak açıyı değiştir.
Çiftleri bul|Sekiz kart çiftini eşleştir.|İki kart çevir. Farklı resimler yeniden kapanır.|Resimlerin yerini hatırla ve eşlerini bul.
Mayın tarlası|İpuçlarıyla mayınlardan kaçın.|Sayı, komşu sekiz karedeki mayın sayısını gösterir.|Mayınları bayrakla işaretle ve güvenli kareleri aç.
Tepki testi|İşaret değişince hemen dokun.|Turu başlat ve işareti bekle. Erken dokunmak hatadır.|Klasik mod tek denemeyi, sprint beş denemenin ortalamasını ölçer.
Renkli çizgiler|Aynı renkte beş topu hizala.|Bir top seç ve yolu açık boş kareye dokun.|Yatay, dikey veya çapraz çizgiler silinir. Aksi halde üç top gelir.
Baloncuklar|Aynı renkteki grupları patlat.|Yan yana aynı renkte en az iki baloncuğa dokun ve tekrar dokunarak patlat.|Hamleler bitmeden büyük grupları seç.
Renk dizisi|Renkleri sırayla tekrarla.|Dört düğmenin yanıp sönmesi bitene kadar bekle.|Aynı sırayla dokun. Renkleri ikişer veya üçer hatırla.
15 bulmacası|Taşları 1’den 15’e sırala.|Kaydırmak için boşluğun yanındaki taşa dokun.|Sol üstten başla ve sağ altı boş bırak.
Dörtlü sıra|Dört pulu rakibinden önce hizala.|Bir sütun seç. Pul en alttaki boş yere düşer.|Yatay, dikey veya çapraz dört pul dizerek kazan.
Mini solitaire|Kartları simgelerine göre sırala.|Kartı ve ardından hedefini seç.|Aynı tür kartları küçükten büyüğe diz. Hamle yoksa kart çek.
Kelime avı|İngilizce kelimeler bul.|Çaprazlar dahil komşu harfleri birleştirerek beş İngilizce kelime bul.|Her kareyi kelime başına bir kez kullan. Alıştırmada üst satırdaki PLAY ile başla.

it
Home|Giochi|Estrazioni|Minigiochi|Gioco casuale|Tutti|Arcade|Rompicapi|Memoria|Strategia|Guide|Come giocare|Altri giochi|Tabellone|Comandi|Lingua|Gioca a Snake, Sudoku Mini e altri 12 minigiochi nel browser.
Inizia|Pausa|Ricomincia|Mescola|Cancella|Nuova partita|Sfida del giorno|Annulla|Classico|A tempo|Senza muri|2 giocatori|Contro CPU|Libero|Gira|Scopri|Bandiera|Pesca|Automatico|Sprint|Allenamento|Pronto|Nessuno
Punti|Record|Vite|Combo|Mattoni|Velocità|Mosse|Obiettivo|Selezione|Prossimi colori|Record di oggi|Linee|Palline|Modalità|Turno|Rosso|Giallo|Stato|Coppie|Coppie rimaste|Mine|Bandiere|Caselle sicure|Tempo|Tessera più alta
Centri|Round|Media|Serie|Errori|Corallo|Blu|Menta|Ambra|Spazio vuoto|Lunghezza|Bonus|Mazzo|Scarti|Basi|Colonne|Progresso|Errori|Parole trovate|Parola|Percorso|Sinistra|Destra|Su|Giù|Centro|Colonna
Snake|Mangia le mele ed evita la coda.|Usa le frecce, WASD o scorri il dito per girare.|Senza muri riappari dal lato opposto. A tempo, fai più punti prima dello scadere.
Sudoku Mini|Risolvi un sudoku 4 × 4.|Tocca una cella vuota e scegli da 1 a 4.|Non ripetere cifre in una riga, colonna o riquadro 2 × 2.
Unisci i numeri|Unisci tessere dello stesso valore.|Scorri o usa le frecce per spostare tutte le tessere.|Due tessere uguali raddoppiano il valore. Tieni la più alta in un angolo.
Rompimattoni|Elimina i mattoni con la pallina.|Tieni premuta la freccia destra o sinistra per muovere la barra.|Colpisci con il bordo per cambiare angolazione.
Trova le coppie|Trova le otto coppie di carte.|Gira due carte. Se sono diverse si coprono di nuovo.|Ricorda dove si trovano i disegni e abbina quelli uguali.
Campo minato|Segui gli indizi per evitare le mine.|Il numero conta le mine nelle otto caselle vicine.|Segna le mine con le bandiere e scopri le caselle sicure.
Prova di riflessi|Tocca appena cambia il segnale.|Inizia e aspetta il segnale. Toccare troppo presto è un errore.|Il classico misura un tentativo, lo sprint la media di cinque.
Linee colorate|Allinea cinque palline dello stesso colore.|Scegli una pallina e una casella vuota raggiungibile.|Le linee orizzontali, verticali o diagonali scompaiono. Altrimenti arrivano tre palline.
Bolle|Scoppia gruppi dello stesso colore.|Tocca almeno due bolle vicine dello stesso colore e tocca ancora.|Punta ai gruppi grandi prima di finire le mosse.
Sequenza luminosa|Ripeti i colori in ordine.|Osserva i quattro pulsanti fino alla fine della sequenza.|Toccali nello stesso ordine. Ricorda due o tre colori alla volta.
Gioco del 15|Metti in ordine i numeri da 1 a 15.|Tocca una tessera accanto allo spazio vuoto per spostarla.|Parti in alto a sinistra e lascia libero l’angolo in basso a destra.
Quattro in fila|Allinea quattro pedine per primo.|Scegli una colonna. La pedina cade nello spazio libero più basso.|Vinci con quattro pedine in orizzontale, verticale o diagonale.
Solitario Mini|Ordina le carte per seme.|Tocca la carta e poi la destinazione.|Riempi le basi in ordine crescente. Pesca una carta se non puoi muovere.
Cerca parole|Trova parole inglesi nella griglia.|Unisci lettere vicine anche in diagonale per trovare cinque parole inglesi.|Usa ogni casella una sola volta per parola. In allenamento inizia con PLAY nella prima riga.

vi
Trang chủ|Trò chơi|Bốc thăm|Trò chơi nhỏ|Chọn ngẫu nhiên|Tất cả|Điện tử|Giải đố|Trí nhớ|Chiến thuật|Hướng dẫn|Cách chơi|Trò chơi khác|Bàn chơi|Điều khiển|Ngôn ngữ|Chơi Rắn săn mồi, Sudoku mini và 12 trò chơi khác ngay trên trình duyệt.
Bắt đầu|Tạm dừng|Chơi lại|Trộn|Xóa|Ván mới|Hằng ngày|Hoàn tác|Cổ điển|Tính giờ|Xuyên tường|Hai người|Đấu với máy|Tự do|Lật|Mở|Cắm cờ|Rút bài|Tự động|Nước rút|Luyện tập|Sẵn sàng|Không
Điểm|Kỷ lục|Mạng|Liên hoàn|Gạch còn lại|Tốc độ|Lượt đi|Mục tiêu|Đã chọn|Màu tiếp theo|Kỷ lục hôm nay|Hàng|Bi|Chế độ|Lượt|Đỏ|Vàng|Trạng thái|Cặp|Cặp còn lại|Mìn|Cờ|Ô an toàn|Thời gian|Ô lớn nhất
Trúng|Vòng|Trung bình|Chuỗi|Trượt|San hô|Xanh lam|Bạc hà|Hổ phách|Ô trống|Chiều dài|Thưởng|Chồng bài|Bài bỏ|Chồng đích|Cột bài|Tiến độ|Lỗi|Từ đã tìm|Từ cần tìm|Đường đi|Trái|Phải|Lên|Xuống|Giữa|Cột
Rắn săn mồi|Ăn táo và tránh đụng đuôi.|Dùng phím mũi tên, WASD hoặc vuốt để đổi hướng.|Chế độ xuyên tường đưa rắn sang mép đối diện. Khi tính giờ, hãy ghi điểm trước lúc hết giờ.
Sudoku mini|Giải sudoku 4 × 4.|Chạm vào ô trống rồi chọn số từ 1 đến 4.|Mỗi số chỉ xuất hiện một lần trong từng hàng, cột và khối 2 × 2.
Ghép số|Ghép các ô có cùng giá trị.|Vuốt hoặc nhấn mũi tên để di chuyển mọi ô.|Hai ô giống nhau sẽ gộp thành số gấp đôi. Giữ ô lớn nhất ở góc.
Phá gạch|Đỡ bóng để phá hết gạch.|Giữ nút trái hoặc phải để di chuyển thanh đỡ.|Đỡ bóng bằng mép thanh để đổi góc nảy.
Tìm cặp|Ghép đủ tám cặp thẻ.|Lật hai thẻ mỗi lần. Hai hình khác nhau sẽ úp lại.|Nhớ vị trí từng hình rồi tìm cặp giống nhau.
Dò mìn|Dựa vào con số để tránh mìn.|Số cho biết lượng mìn trong tám ô xung quanh.|Cắm cờ lên ô có mìn và mở ô an toàn.
Thử phản xạ|Chạm ngay khi tín hiệu đổi.|Bắt đầu và đợi tín hiệu. Chạm sớm sẽ tính là trượt.|Chế độ cổ điển đo một lần. Nước rút tính trung bình năm lần.
Xếp bi màu|Xếp năm viên bi cùng màu thành hàng.|Chọn bi rồi chọn ô trống có đường đi.|Hàng ngang, dọc hoặc chéo sẽ biến mất. Nếu không, ba viên mới xuất hiện.
Bong bóng|Làm nổ nhóm bóng cùng màu.|Chạm vào ít nhất hai bóng cùng màu cạnh nhau rồi chạm lần nữa.|Ưu tiên nhóm lớn trước khi hết lượt.
Nhớ màu|Lặp lại màu theo thứ tự.|Quan sát bốn nút đến khi hết nhấp nháy.|Chạm đúng thứ tự. Nên ghi nhớ từng nhóm hai hoặc ba màu.
Trượt số|Sắp xếp từ 1 đến 15.|Chạm ô số cạnh ô trống để trượt.|Bắt đầu từ góc trên trái và để trống góc dưới phải.
Bốn quân một hàng|Xếp bốn quân liên tiếp trước đối thủ.|Chọn cột để quân rơi xuống ô trống thấp nhất.|Nối bốn quân theo hàng ngang, dọc hoặc chéo để thắng.
Xếp bài mini|Xếp các lá bài theo chất.|Chọn một lá rồi chọn nơi đặt.|Xếp từng chất từ nhỏ đến lớn. Rút thêm bài nếu không đi được.
Tìm từ|Tìm các từ tiếng Anh.|Nối các chữ cái kề nhau theo hàng ngang, dọc hoặc chéo để tìm năm từ tiếng Anh.|Mỗi ô chỉ dùng một lần trong một từ. Khi luyện tập, bắt đầu với PLAY ở hàng trên cùng.

th
หน้าหลัก|เกม|เกมจับฉลาก|มินิเกม|สุ่มเกม|ทั้งหมด|อาร์เคด|ปริศนา|ความจำ|กลยุทธ์|คู่มือ|วิธีเล่น|เกมอื่น ๆ|กระดาน|การควบคุม|ภาษา|เล่นเกมงู ซูโดกุมินิ และอีก 12 เกมได้ทันทีในเบราว์เซอร์
เริ่ม|หยุดชั่วคราว|เริ่มใหม่|สับใหม่|ล้าง|เกมใหม่|รายวัน|ย้อนกลับ|คลาสสิก|จับเวลา|ทะลุกำแพง|สองคน|แข่งกับคอม|อิสระ|พลิก|เปิด|ปักธง|จั่วไพ่|อัตโนมัติ|สปรินต์|ฝึกซ้อม|พร้อม|ไม่มี
คะแนน|สถิติ|ชีวิต|คอมโบ|อิฐที่เหลือ|ความเร็ว|จำนวนครั้ง|เป้าหมาย|ที่เลือก|สีถัดไป|สถิติวันนี้|แถว|ลูกบอล|โหมด|ตาเดิน|แดง|เหลือง|สถานะ|คู่ที่พบ|คู่ที่เหลือ|กับระเบิด|ธง|ช่องปลอดภัย|เวลา|ตัวเลขสูงสุด
เข้าเป้า|รอบ|เฉลี่ย|ต่อเนื่อง|พลาด|ปะการัง|น้ำเงิน|เขียวมิ้นต์|อำพัน|ช่องว่าง|ความยาว|รางวัล|กองจั่ว|กองทิ้ง|กองหลัก|แถวไพ่|ความคืบหน้า|ผิดพลาด|คำที่พบ|คำเป้าหมาย|เส้นทาง|ซ้าย|ขวา|ขึ้น|ลง|กลาง|คอลัมน์
เกมงู|กินแอปเปิลและอย่าชนหางตัวเอง|กดลูกศร ปุ่ม WASD หรือปัดหน้าจอเพื่อเลี้ยว|โหมดทะลุกำแพงจะพาไปโผล่อีกฝั่ง ส่วนโหมดจับเวลาให้ทำคะแนนก่อนหมดเวลา
ซูโดกุมินิ|แก้ซูโดกุขนาด 4 × 4|เลือกช่องว่างแล้วกดตัวเลข 1 ถึง 4|ห้ามมีตัวเลขซ้ำในแต่ละแถว คอลัมน์ และกรอบ 2 × 2
รวมตัวเลข|จับคู่แผ่นตัวเลขที่เท่ากัน|ปัดหน้าจอหรือกดลูกศรเพื่อเลื่อนทุกแผ่น|เลขที่เท่ากันจะรวมเป็นสองเท่า เก็บเลขสูงสุดไว้ที่มุม
ทำลายอิฐ|เด้งลูกบอลให้ทำลายอิฐทั้งหมด|กดปุ่มซ้ายหรือขวาค้างไว้เพื่อเลื่อนแถบรับลูก|ใช้ขอบแถบรับลูกเพื่อเปลี่ยนมุมสะท้อน
จับคู่ภาพ|หาภาพให้ครบแปดคู่|พลิกการ์ดทีละสองใบ ภาพที่ต่างกันจะคว่ำกลับ|จำตำแหน่งภาพแล้วเลือกคู่ที่เหมือนกัน
กู้ระเบิด|ใช้ตัวเลขช่วยหลบกับระเบิด|ตัวเลขบอกจำนวนกับระเบิดในแปดช่องรอบตัว|ปักธงในช่องที่มีกับระเบิดแล้วเปิดช่องปลอดภัย
ทดสอบปฏิกิริยา|แตะทันทีเมื่อสัญญาณเปลี่ยน|เริ่มเกมแล้วรอสัญญาณ ถ้าแตะเร็วไปจะถือว่าพลาด|คลาสสิกวัดครั้งเดียว ส่วนสปรินต์ใช้ค่าเฉลี่ยห้าครั้ง
เรียงลูกบอลสี|เรียงลูกบอลสีเดียวกันห้าลูก|เลือกลูกบอลแล้วแตะช่องว่างที่มีทางไปถึง|แนวนอน แนวตั้ง หรือแนวทแยงจะหายไป หากเรียงไม่ได้จะมีลูกใหม่สามลูก
ฟองสบู่|ทำให้กลุ่มฟองสีเดียวกันแตก|แตะฟองสีเดียวกันที่ติดกันอย่างน้อยสองฟอง แล้วแตะอีกครั้ง|เลือกกลุ่มใหญ่ก่อนหมดจำนวนครั้ง
จำลำดับสี|แตะสีตามลำดับเดิม|ดูไฟบนปุ่มสี่ปุ่มจนกว่าจะหยุดกะพริบ|แตะตามลำดับเดิม ลองจำทีละสองหรือสามสี
เลื่อนตัวเลข|เรียงตัวเลข 1 ถึง 15|แตะแผ่นตัวเลขข้างช่องว่างเพื่อเลื่อน|เริ่มจากมุมซ้ายบนและเว้นมุมขวาล่างไว้
สี่ตัวเรียง|เรียงหมากสี่ตัวให้ได้ก่อนคู่แข่ง|เลือกคอลัมน์ให้หมากตกลงในช่องว่างล่างสุด|เรียงหมากสี่ตัวในแนวนอน แนวตั้ง หรือแนวทแยงเพื่อชนะ
โซลิแทร์มินิ|เรียงไพ่แยกตามดอก|เลือกไพ่แล้วเลือกจุดที่จะวาง|เรียงไพ่ดอกเดียวกันจากน้อยไปมาก เมื่อเดินไม่ได้ให้จั่วไพ่
ค้นหาคำ|ลากหาอักษรเป็นคำภาษาอังกฤษ|เชื่อมตัวอักษรที่อยู่ติดกันรวมถึงแนวทแยงเพื่อหาคำภาษาอังกฤษห้าคำ|ใช้แต่ละช่องได้ครั้งเดียวต่อคำ ในโหมดฝึกซ้อมให้เริ่มที่ PLAY บนแถวแรก

nl
Home|Spellen|Lotingen|Minispellen|Willekeurig|Alles|Arcade|Puzzels|Geheugen|Strategie|Uitleg|Spelregels|Meer spellen|Speelveld|Bediening|Taal|Speel Snake, Mini-sudoku en twaalf andere minispellen direct in je browser.
Start|Pauze|Opnieuw|Schudden|Wissen|Nieuw spel|Daguitdaging|Ongedaan|Klassiek|Op tijd|Zonder muren|2 spelers|Tegen CPU|Vrij|Omdraaien|Openen|Vlag|Kaart trekken|Automatisch|Sprint|Oefenen|Klaar|Geen
Score|Record|Levens|Combo|Stenen|Snelheid|Zetten|Doel|Selectie|Volgende kleuren|Dagrecord|Lijnen|Ballen|Spelvorm|Beurt|Rood|Geel|Status|Paren|Paren over|Mijnen|Vlaggen|Veilige vakjes|Tijd|Hoogste tegel
Treffers|Ronde|Gemiddelde|Reeks|Missers|Koraal|Blauw|Mint|Amber|Leeg vak|Lengte|Bonus|Stapel|Aflegstapel|Doelstapels|Speelveld|Voortgang|Fouten|Woorden|Zoekwoord|Pad|Links|Rechts|Omhoog|Omlaag|Midden|Kolom
Snake|Eet appels en ontwijk je staart.|Stuur met de pijltjes, WASD of een veegbeweging.|Zonder muren kom je aan de andere kant uit. Op tijd scoor je voor de klok afloopt.
Mini-sudoku|Los een sudoku van 4 × 4 op.|Tik op een leeg vakje en kies 1 tot en met 4.|Gebruik elk cijfer maar één keer per rij, kolom en blok van 2 × 2.
Getallen samenvoegen|Voeg gelijke getallen samen.|Veeg of druk op de pijltjes om alle tegels te verplaatsen.|Gelijke tegels worden samen dubbel zoveel waard. Houd de hoogste in een hoek.
Stenenbreker|Breek alle stenen met de bal.|Houd links of rechts ingedrukt om het batje te bewegen.|Raak de bal met de rand om de hoek te veranderen.
Paren zoeken|Vind de acht paren.|Draai twee kaarten om. Verschillende plaatjes draaien weer terug.|Onthoud de plaatsen en zoek gelijke plaatjes bij elkaar.
Mijnenveger|Ontwijk de mijnen met de cijfers.|Elk cijfer telt de mijnen in de acht vakjes eromheen.|Zet vlaggen op mijnen en open alleen veilige vakjes.
Reactietest|Tik zodra het signaal verandert.|Start en wacht op het signaal. Te vroeg tikken is een misser.|Klassiek meet één poging. Sprint geeft het gemiddelde van vijf.
Kleurlijnen|Zet vijf ballen van één kleur op een rij.|Kies een bal en dan een bereikbaar leeg vakje.|Horizontale, verticale en diagonale lijnen verdwijnen. Anders komen er drie ballen bij.
Bellen knappen|Laat bellen van dezelfde kleur knappen.|Tik op minstens twee aangrenzende bellen van één kleur. Tik nogmaals om ze te laten knappen.|Kies grote groepen voordat je zetten op zijn.
Lichtvolgorde|Herhaal de kleuren in volgorde.|Kijk hoe de vier knoppen oplichten en wacht tot de reeks stopt.|Tik in dezelfde volgorde. Onthoud twee of drie kleuren tegelijk.
Schuifpuzzel|Zet de tegels van 1 tot 15 op volgorde.|Tik naast het lege vak om een tegel te verschuiven.|Begin linksboven en laat het vak rechtsonder leeg.
Vier op een rij|Maak als eerste een rij van vier.|Kies een kolom. De schijf valt op de laagste vrije plek.|Vier op een rij wint, ook verticaal of diagonaal.
Mini-patience|Sorteer de kaarten per soort.|Kies een kaart en vervolgens de bestemming.|Bouw de doelstapels op van laag naar hoog. Trek een kaart als je vastzit.
Woorden zoeken|Zoek Engelse woorden in het rooster.|Verbind aangrenzende letters, ook diagonaal, om vijf Engelse woorden te vinden.|Gebruik elk vakje één keer per woord. Begin bij het oefenen bovenaan met PLAY.`;
for (const block of raw.split(/\n\n/)) {
  const [locale, ...lines] = block.split('\n');
  const ui = {}, games = {};
  for (const row of keys) {
    const fields = lines.shift().split('|');
    if (fields.length !== row.length) throw Error('Invalid label count for ' + locale);
    row.forEach((key, i) => { ui[key] = fields[i]; });
  }
  for (const slug of slugs) {
    const [title, goal, how, rule] = lines.shift().split('|');
    if (!rule) throw Error('Incomplete game ' + locale + '/' + slug);
    games[slug] = {title, goal, how, rule};
  }
  if (lines.length) throw Error('Extra game information for ' + locale);
  content[locale] = {ui, games};
}
module.exports = {slugs, content};
