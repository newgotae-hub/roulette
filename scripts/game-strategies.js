// Mini-game exercises, indexed by the same game order as game-page-content.
// Each pack contains navigation, four recommendations and 14 question/answer pairs.
const {slugs} = require('./game-page-content');
const copy = {};
const source = `ko
지금 어떤 게임이 좋을까요?|한 수 연습|풀이 보기|다음 수를 생각해 보세요
한 번만 재려면 기본 모드, 다섯 번의 평균을 비교하려면 스프린트를 고르세요.|숫자를 하나씩 좁혀 가는 퍼즐이에요. 손이 느려도 추리로 풀 수 있어요.|한 기기에서 번갈아 두세요. 혼자라면 컴퓨터와 대결할 수 있어요.|각자 오늘의 도전으로 시작해 같은 출발판에서 누가 더 큰 수를 만드는지 겨뤄 보세요.
오른쪽으로 움직이는 뱀이 왼쪽 위 사과를 먹으려면?|바로 왼쪽을 누르면 반대 방향 입력이라 무시됩니다. 위로 한 칸 이동한 다음 왼쪽으로 꺾으세요. 두 방향을 한꺼번에 누르면 첫 회전을 놓칠 수 있어요.
첫 줄이 1, 빈칸, 3, 빈칸입니다. 두 번째 칸에는 어떤 수가 들어갈까요?|남은 수는 2와 4입니다. 바로 아래 칸에 이미 4가 있으니 여기는 2, 첫 줄 끝은 4로 결정됩니다.
2, 2, 4, 4를 왼쪽으로 한 번 밀면 12가 만들어질까요?|새 타일이 나오기 전 줄에는 4와 8이 남습니다. 두 쌍을 따로 합쳐 얻은 점수는 12점이에요. 새로 합친 타일은 같은 동작에서 또 합쳐지지 않습니다.
콤보가 0일 때 한 번에 깨지는 벽돌 세 개를 연달아 맞히면 몇 점일까요?|첫 타격은 10점, 다음은 12점, 세 번째는 14점으로 총 36점입니다. 공을 놓치면 콤보가 초기화되니 무리한 각도보다 안정적인 반사를 택하세요.
위치를 아는 세 쌍을 먼저 맞히면 몇 점일까요?|연속으로 맞히면 12점, 14점, 16점으로 총 42점입니다. 중간에 틀리면 다음 짝은 다시 12점이니 낯선 카드를 열기 전에 아는 짝부터 찾으세요.
왼쪽 위 모서리에 1이 있고 오른쪽과 아래는 이미 열렸습니다. 지뢰는 어디일까요?|모서리와 맞닿은 세 칸 중 닫힌 칸은 오른쪽 아래 하나입니다. 대각선도 이웃에 포함되므로 그 칸에 깃발을 꽂으세요.
스프린트에서 160, 180, 200, 220, 240ms가 나왔습니다. 두 번째 기록과 비교할 값은?|다섯 기록의 합은 1,000ms, 평균은 200ms입니다. 가장 빨랐던 160ms는 한 번의 기록이므로 다음 스프린트 평균과 구분하세요.
같은 색 구슬 네 개가 한 줄에 있습니다. 오른쪽 끝 빈칸에 바로 아래 구슬을 옮기면?|다섯 개가 사라져 10점을 얻고 이번에는 새 구슬 세 개가 나오지 않습니다. 대각선으로 줄을 완성할 수는 있지만, 이동 경로는 가로나 세로로 열려 있어야 해요.
다섯 개짜리 묶음과 여섯 개짜리 묶음 중 남은 횟수를 지키는 쪽은?|같은 색 여섯 개 이상을 한 번에 터뜨리면 사용한 횟수 하나를 돌려받습니다. 모서리끼리만 닿은 거품은 묶음에 들어가지 않아요.
세 번째 순서가 ① ② ②였습니다. 다음 차례에 ④가 추가되면 몇 번 누를까요?|① ② ② ④ 순으로 네 번 누르세요. 같은 색이 연달아 빛나도 두 번 따로 입력합니다. 새 색만 누르지 말고 처음부터 반복하세요.
마지막 줄만 13, 빈칸, 14, 15입니다. 두 번 만에 끝내려면?|14를 눌러 왼쪽으로 옮기고 이어서 15를 누르세요. 빈칸이 오른쪽 아래로 이동하면서 위에서 맞춰 둔 세 줄은 그대로 남습니다.
맨 아래 왼쪽부터 상대 돌이 세 개 이어졌습니다. 내 차례에 어느 열을 막아야 할까요?|왼쪽에서 네 번째 열에 놓으세요. 돌이 바닥까지 떨어져 상대의 가로줄을 막습니다. 다른 열에 놓으면 상대가 다음 수로 이길 수 있어요.
하트 6을 클로버 7과 다이아몬드 7 중 어디에 올릴 수 있을까요?|검은색 클로버 7 위에 놓으세요. 펼쳐진 열에서는 한 단계 낮은 수를 다른 색 위에 쌓습니다. 비어 있는 열에는 킹만 놓을 수 있어요.
연습판에서 MODE와 MORE는 M과 O가 같습니다. 어디서 갈라질까요?|O에서 오른쪽 D로 간 뒤 아래 E로 가면 MODE입니다. O에서 아래 R로 간 뒤 오른쪽 E로 가면 MORE가 됩니다. 다른 단어를 찾을 때는 같은 칸을 다시 써도 돼요.

en
Which game fits this break?|Try a move|Show the solution|Think one move ahead
Pick Classic for one reaction time or Sprint to compare five attempts.|Prefer deduction to speed? Work through a four-by-four grid one missing digit at a time.|Take turns on one screen, or choose the computer as your opponent.|Start the daily challenge on separate devices and compare the highest tiles you reach from the same opening.
The snake is heading right. How can it reach the apple above and to its left?|A direct reversal is ignored. Turn up, let the head advance one cell, then turn left. Entering both turns before the next step can cost you the first turn.
The top row reads 1, blank, 3, blank. What belongs in the second cell?|Only 2 and 4 are missing. The 4 directly below rules out another 4 in that column. Place 2 in the second cell and 4 at the end.
Slide 2, 2, 4, 4 left once. Do you make a 12 tile?|Before a new tile appears, the pairs become 4 and 8. You score 12 points. Neither new tile can merge a second time on this move.
Starting at zero combo, what are three consecutive hits on single-hit bricks worth?|The hits earn 10, 12 and 14 points for a total of 36. Losing a ball resets the combo, so protect a long run with a safe return.
How much are three known pairs worth if you turn them over in a row?|Successive matches earn 12, 14 and 16 points, adding up to 42. A miss resets the next match to 12, so cash in known pairs before exploring.
The top-left corner shows 1. The cells to its right and below are open. Where is the mine?|The corner has only three neighbors. The covered cell diagonally down and right must contain the mine. Flag it before exploring farther.
A Sprint gives 160, 180, 200, 220 and 240 ms. Which time should you compare with your next Sprint?|The five times total 1,000 ms, so compare your average of 200 ms. The 160 ms result measures your fastest single attempt.
Four matching balls are in a row. What happens if you move the fifth ball up into the gap at the end?|You clear five balls for 10 points and avoid the three new arrivals this turn. Lines may run diagonally, but movement needs an open horizontal or vertical path.
If you have a choice of five or six bubbles, which group preserves your move count?|Pop at least six connected bubbles to get the spent move back. Bubbles that only touch at a corner do not count toward the group.
The third sequence was ① ② ②. How many taps do you need when ④ is added?|Tap ① ② ② ④, four taps in all. Repeat the whole sequence from the start and give consecutive flashes on the same pad separate taps.
Only the last row is unfinished. It reads 13, gap, 14, 15. Can you finish in two moves?|Tap 14 to slide it left, then tap 15. The gap ends up at bottom right without disturbing any of the three solved rows.
Your opponent has three discs at the left end of the bottom row. Where do you block?|Play the fourth column from the left. Your disc reaches the floor and blocks the horizontal line. Any other column leaves an immediate win open.
Can the 6 of hearts go on the 7 of clubs or the 7 of diamonds?|Use the black 7 of clubs. On the tableau, build down one rank and alternate colors. An empty column only accepts a king.
MODE and MORE both start with M and O on the practice board. Where do they split?|From O, go right to D and down to E for MODE. Go down to R and right to E for MORE. A different word can reuse cells you have already visited.

ja
どのゲームを選ぶ？|一手を考えよう|解き方を見る|次の一手を考えよう
1回ならクラシック、5回の平均ならスプリント。|速さよりも推理で4×4の空きマスを埋めよう。|同じ画面で交互に遊ぶか、コンピューターと対戦しよう。|日替わりで同じ初期配置から始め、最大の数字を比べよう。
右向きの蛇が左上のリンゴを取るには？|いきなり左には曲がれません。上に1マス進んだのを確認してから左を押します。
上段が1、空き、3、空きなら2マス目は？|残りは2と4。真下に4があるので2マス目は2、最後は4です。
2、2、4、4を左に寄せると12ができますか？|新しいタイルが出る前は4と8です。得点は12。合体直後のタイルは同じ手で再び合体しません。
コンボ0から一撃で壊れるブロックに3回連続で当てると？|10、12、14点で計36点。ボールを失うとコンボが切れるので確実に返します。
わかっている3組を続けて当てると何点？|12、14、16点で計42点。間違うと次は12点に戻るので、知っている組を優先しましょう。
左上が1で右と下が開いていたら地雷はどこ？|角の隣は3マスだけ。閉じた右斜め下に必ず地雷があるので旗を立てます。
スプリントの5回のうち次回と比べる数字は？|合計1,000msを5で割った平均200msを比べます。160msは1回の最速記録です。
同色4個の端の空きマスに下から5個目を動かすと？|5個が消えて10点。新しい3個は出ません。斜めに並べられますが移動は上下左右だけです。
5個と6個のどちらを消すと手数が減らない？|同じ色が6個以上つながると1手戻ります。角でしか接しない泡は数えません。
① ② ②に④が加わると何回押す？|① ② ② ④の4回。最初から繰り返し、同じボタンが続いても2回押します。
最下段の13、空き、14、15を2手で直すには？|14、15の順に押すと左に動きます。上3段を崩さず右下が空きます。
相手が最下段の左に3個並べたらどこを防ぐ？|左から4列目に落とせば横の並びを止められます。ほかの列では次の手で負けます。
ハートの6はクラブの7とダイヤの7のどちらに重ねる？|黒いクラブの7です。場札は色を交互にして1ずつ下げます。空き列にはキングだけ置けます。
練習のMODEとMOREはどこで分かれる？|Oから右のD、下のEでMODE。下のR、右のEでMORE。別の単語では同じマスを再利用できます。

zh-cn
玩哪一款？|试着走一步|查看解法|想想下一步
经典模式测一次，冲刺模式比较五次的平均值。|不用拼手速，靠推理逐格填满4×4方格。|共用一块屏幕轮流下棋，或与电脑对战。|分别打开每日挑战，从相同布局开始，比比谁合出的数字更大。
蛇头向右，如何吃到左上方的苹果？|直接向左掉头无效。先向上走一格，等蛇头移动后再向左转。
第一行是1、空格、3、空格，第二格填什么？|还缺2和4。正下方已有4，因此第二格填2，末格填4。
把2、2、4、4向左滑一次，会出现12吗？|新方块出现前留下4和8，得分是12。刚合成的方块在这一步不会再次合并。
从零连击开始，连续打中三块一击即碎的砖能得几分？|分别得10、12、14分，共36分。丢球会重置连击，优先稳稳接住。
连续翻对三组已知的牌能得多少分？|12、14、16分合计42分。失误后下一对回到12分，先翻确定的牌。
左上角是1，右边和下边都已翻开，雷在哪里？|角落只有三个邻格。唯一盖住的右下角必有雷，在那里插旗。
冲刺模式的五次成绩中，用哪个数字和下次比较？|总计1,000毫秒，除以5得到平均200毫秒。160毫秒只是最快的一次。
把第五颗球从下方移到四颗同色球末端会怎样？|消去五颗得10分，本轮不增加三颗新球。可以斜向连线，但移动路径只能横走或竖走。
消除五颗还是六颗泡泡可以保留步数？|一次消除至少六颗相连的同色泡泡就能返还一步。只在对角接触的不相连。
① ② ②之后增加④，这轮要点几次？|从头按① ② ② ④，一共四次。同一按钮连续闪两次也要分开按两次。
末行是13、空格、14、15，如何两步完成？|依次点14和15向左移动。前三行不变，空格就到了右下角。
对手占了底行左边三格，要挡哪一列？|下在左起第四列，棋子落到底部就挡住横线。下别列对方下一步就能赢。
红桃6放在梅花7还是方块7上？|选黑色的梅花7。排列区颜色交替，数字逐次减一，空列只能放K。
练习中的MODE和MORE从哪一步分开？|从O向右到D再向下到E得到MODE，向下到R再向右到E得到MORE。不同单词可以重复使用格子。

zh-tw
想玩哪一款？|試著走一步|查看解法|想想下一步
經典模式測一次，衝刺模式比較五次的平均值。|不用拚手速，靠推理逐格填滿4×4方格。|共用一個螢幕輪流下棋，或與電腦對戰。|分別開啟每日挑戰，從相同配置開始，比比誰合出的數字更大。
蛇頭朝右，如何吃到左上方的蘋果？|直接向左迴轉無效。先向上走一格，等蛇頭移動後再向左轉。
第一列是1、空格、3、空格，第二格填什麼？|還缺2和4。正下方已有4，因此第二格填2，末格填4。
把2、2、4、4向左滑一次，會出現12嗎？|新方塊出現前留下4和8，得分是12。剛合成的方塊在這一步不會再合併。
從零連擊開始，連續打中三塊一擊即碎的磚能得幾分？|分別得10、12、14分，共36分。掉球會重設連擊，優先穩穩接住。
連續翻對三組已知的牌能得多少分？|12、14、16分合計42分。失誤後下一對回到12分，先翻確定的牌。
左上角是1，右邊和下方都已翻開，地雷在哪裡？|角落只有三個鄰格。唯一蓋住的右下格必有地雷，在那裡插旗。
衝刺模式的五次成績中，用哪個數字和下次比較？|總計1,000毫秒，除以5得到平均200毫秒。160毫秒只是最快的一次。
把第五顆球從下方移到四顆同色球末端會怎樣？|消去五顆得10分，這回合不增加三顆新球。可以斜向連線，但路徑只能橫走或直走。
消除五顆還是六顆泡泡可以保留步數？|一次消除至少六顆相連的同色泡泡就能補回一步。只在對角接觸的不相連。
① ② ②之後增加④，這輪要點幾次？|從頭按① ② ② ④，一共四次。同一按鈕連續閃兩次也要分開按兩次。
末列是13、空格、14、15，如何兩步完成？|依序點14和15向左移動。前三列不變，空格就到了右下角。
對手佔了底列左邊三格，要擋哪一欄？|下在左起第四欄，棋子落到底部就擋住橫線。下別欄對方下一步就能贏。
紅心6放在梅花7還是方塊7上？|選黑色的梅花7。排列區顏色交替，數字逐次減一，空欄只能放K。
練習中的MODE和MORE從哪一步分開？|從O向右到D再向下到E得到MODE，向下到R再向右到E得到MORE。不同單字可以重複用同一格。

es
¿Qué te apetece jugar?|Prueba una jugada|Ver solución|Piensa tu siguiente jugada
Elige clásico para un intento o esprint para la media de cinco.|Deduce las cifras de una cuadrícula de 4 × 4 sin prisas.|Comparte el dispositivo por turnos o juega contra la máquina.|Comparad la ficha mayor desde el mismo inicio en el reto diario.
¿Cómo giras de derecha a izquierda hacia la manzana?|El giro directo se ignora. Sube una casilla y espera a avanzar antes de girar a la izquierda.
¿Qué falta en la segunda casilla de la primera fila?|Faltan 2 y 4. El 4 de debajo obliga a poner 2 aquí y 4 al final.
¿Sale un 12 al mover 2, 2, 4, 4 a la izquierda?|Quedan 4 y 8 antes de la nueva ficha. Ganas 12 puntos. Cada ficha se fusiona una sola vez.
¿Cuánto valen tres ladrillos simples desde cero?|10, 12 y 14 suman 36. Si pierdes la pelota se corta el combo.
¿Cuánto suman tres parejas seguidas?|12 + 14 + 16 son 42 puntos. Un fallo reinicia en 12, así que resuelve primero las parejas conocidas.
Hay un 1 en la esquina y dos vecinas abiertas. ¿Dónde está la mina?|Solo queda tapada la diagonal inferior derecha. Cuenta entre las tres vecinas y debe llevar bandera.
¿Qué dato comparas tras cinco intentos de esprint?|Divide 1.000 ms entre cinco. La media es 200 ms, aunque el mejor intento sea 160 ms.
¿Qué pasa al subir la quinta bola hasta el extremo de la fila?|Ganas 10 puntos y no entran tres bolas nuevas. Puedes alinear en diagonal, pero no moverte así.
¿Cinco o seis burbujas para conservar el turno?|Seis conectadas devuelven la jugada. Las que solo se tocan en diagonal no cuentan.
Si añades ④ a ① ② ②, ¿cuántos toques son?|Cuatro. Repite ① ② ② ④ desde el principio y pulsa dos veces el segundo botón.
¿Cómo terminas la última fila en dos movimientos?|Toca 14 y luego 15. Ambos van a la izquierda sin mover las tres filas superiores.
¿Dónde bloqueas las tres fichas del rival en la base?|Elige la cuarta columna desde la izquierda. Cualquier otra deja la victoria a tu rival.
¿El 6 de corazones va sobre el 7 de tréboles o de diamantes?|Sobre el de tréboles. Baja un valor y alterna colores. Solo un rey abre una columna vacía.
¿Dónde se separan MODE y MORE en la práctica?|Desde O, ve a la derecha a D o baja a R y acaba en E. Puedes reutilizar casillas entre palabras.

fr
Quel jeu choisir ?|À vous de jouer|Voir la solution|Trouvez le prochain coup
Un essai en classique ou la moyenne de cinq en sprint.|Complétez la grille 4 × 4 par déduction, à votre rythme.|Jouez à tour de rôle sur un écran ou contre l’ordinateur.|Comparez vos tuiles maximales à partir du même plateau du jour.
Comment revenir à gauche vers la pomme ?|Le demi-tour direct est ignoré. Montez d’une case puis tournez à gauche.
Quel chiffre placer en deuxième position en haut ?|Il manque 2 et 4. Le 4 en dessous impose 2 ici et 4 en fin de ligne.
Un glissement à gauche donne-t-il 12 ?|Avant la nouvelle tuile, il reste 4 et 8, soit 12 points. Chaque tuile fusionne une fois.
Combien rapportent trois briques simples en partant de zéro ?|10, 12 et 14 font 36 points. Perdre la balle remet le combo à zéro.
Que valent trois paires de suite ?|12 + 14 + 16 font 42. Une erreur ramène le gain à 12, donc faites les paires connues d’abord.
Le coin affiche 1 et deux cases voisines sont ouvertes. Où est la mine ?|La diagonale en bas à droite est la seule voisine cachée. Marquez-la d’un drapeau.
Quelle mesure comparer après ces cinq essais ?|Divisez 1 000 ms par cinq. La moyenne est de 200 ms, le meilleur essai de 160 ms.
Que gagnez-vous en remontant la cinquième bille en bout de ligne ?|10 points et aucune nouvelle bille. Les diagonales comptent pour une ligne, pas pour le déplacement.
Cinq ou six bulles pour conserver un coup ?|Six bulles reliées rendent le coup joué. Un contact par les coins ne compte pas.
On ajoute ④ à ① ② ②. Combien de pressions ?|Quatre. Reprenez ① ② ② ④ depuis le début en appuyant deux fois sur la deuxième touche.
Comment finir la dernière ligne en deux coups ?|Touchez 14 puis 15. Les deux glissent à gauche sans déranger les trois lignes du haut.
Où bloquer les trois jetons adverses en bas ?|Jouez dans la quatrième colonne depuis la gauche. Ailleurs, l’adversaire gagne au prochain tour.
Le 6 de cœur va-t-il sur le 7 de trèfle ou de carreau ?|Sur le trèfle. Descendez d’un rang en alternant les couleurs. Seul un roi commence une colonne vide.
Où divergent MODE et MORE à l’entraînement ?|Depuis O, allez à droite vers D ou descendez vers R, puis terminez par E. Deux mots peuvent partager des cases.

de
Welches Spiel passt?|Ein Zug zum Üben|Lösung anzeigen|Finde den nächsten Zug
Klassisch misst einen Versuch, Sprint den Schnitt aus fünf.|Löse das 4×4-Gitter in Ruhe durch Ausschließen.|Spielt abwechselnd an einem Gerät oder gegen den Computer.|Vergleicht beim Tagesrätsel die höchste Kachel vom gleichen Startfeld aus.
Wie kommst du von rechts zur Frucht links oben?|Direkt umkehren geht nicht. Gehe erst ein Feld nach oben, dann nach links.
Was gehört oben ins zweite Feld?|2 und 4 fehlen. Die 4 darunter erzwingt hier die 2 und rechts die 4.
Ergibt ein Wisch nach links eine 12?|Vor der neuen Kachel bleiben 4 und 8. Die 12 sind Punkte. Jede Kachel verschmilzt nur einmal.
Was bringen drei einfache Steine bei Kombo null?|10, 12 und 14 ergeben 36 Punkte. Mit dem Ball verlierst du auch die Kombo.
Wie viel zählen drei Paare in Folge?|12 + 14 + 16 ergeben 42. Nach einem Fehler gibt es wieder 12. Decke bekannte Paare zuerst auf.
Oben links steht 1. Zwei Nachbarn sind offen. Wo ist die Mine?|Nur das Feld rechts darunter ist noch verdeckt. Es zählt diagonal mit und braucht eine Flagge.
Welchen Wert vergleichst du nach dem Sprint?|1.000 ms geteilt durch fünf ergeben 200 ms im Schnitt. 160 ms war nur der schnellste Versuch.
Was bringt die fünfte Kugel am Reihenende?|Schiebe sie nach oben für 10 Punkte ohne neue Kugeln. Reihen zählen diagonal, Wege nur waagerecht oder senkrecht.
Fünf oder sechs Blasen, um den Zug zu behalten?|Sechs zusammenhängende Blasen erstatten den Zug. Berührung an der Ecke reicht nicht.
Zu ① ② ② kommt ④. Wie oft tippst du?|Viermal. Wiederhole ① ② ② ④ von vorn und tippe zweimal auf die zweite Taste.
Wie löst du die letzte Reihe in zwei Zügen?|Tippe 14 und dann 15 an. Beide rutschen nach links, die oberen drei Reihen bleiben erhalten.
Wo blockierst du die drei gegnerischen Steine unten?|In der vierten Spalte von links. Jede andere Spalte lässt den Sieg im nächsten Zug zu.
Kommt die Herzsechs auf die Kreuz- oder die Karosieben?|Auf die schwarze Kreuzsieben. Wechsle die Farbe und gehe einen Rang abwärts. Leerstellen brauchen einen König.
Wo trennen sich MODE und MORE in der Übung?|Gehe vom O rechts zum D oder hinunter zum R, dann zum E. Verschiedene Wörter dürfen Felder teilen.

pt-br
Qual jogo escolher?|Teste uma jogada|Ver solução|Pense na próxima jogada
O clássico mede uma tentativa e o sprint calcula a média de cinco.|Complete a grade 4 × 4 por dedução, sem pressa.|Jogue em dupla no mesmo aparelho ou enfrente o computador.|Partam do mesmo tabuleiro diário e comparem a maior peça.
Como voltar à esquerda para pegar a maçã?|A inversão direta é ignorada. Suba uma casa antes de virar à esquerda.
O que entra na segunda casa da primeira linha?|Faltam 2 e 4. O 4 logo abaixo exige 2 aqui e 4 no fim.
Deslizar para a esquerda cria um 12?|Restam 4 e 8 antes da nova peça. Você ganha 12 pontos. Cada peça só se funde uma vez.
Quanto valem três blocos simples com o combo zerado?|10, 12 e 14 somam 36 pontos. Perder a bola zera o combo.
Quanto valem três pares seguidos?|12 + 14 + 16 somam 42. Um erro reduz o próximo acerto a 12. Comece pelos pares conhecidos.
O canto mostra 1 e dois vizinhos estão abertos. Cadê a mina?|A única casa fechada fica na diagonal inferior direita. Marque essa casa com uma bandeira.
Qual resultado comparar depois do sprint?|Divida 1.000 ms por cinco. A média é 200 ms. O melhor tempo isolado foi 160 ms.
O que acontece ao subir a quinta bola no fim da fila?|Você ganha 10 pontos sem receber três bolas novas. Linhas diagonais valem, movimentos diagonais não.
Cinco ou seis bolhas para manter o número de jogadas?|Seis bolhas ligadas devolvem a jogada. As que só encostam pelos cantos não contam.
Se ④ vier após ① ② ②, quantos toques são?|Quatro. Repita ① ② ② ④ desde o começo, tocando o segundo botão duas vezes.
Como terminar a última linha em duas jogadas?|Toque em 14 e depois em 15. Ambos deslizam para a esquerda sem mexer nas três linhas acima.
Onde bloquear as três fichas do adversário na base?|Jogue na quarta coluna da esquerda. Qualquer outra deixa o rival vencer no próximo turno.
O 6 de copas vai sobre o 7 de paus ou de ouros?|Sobre o de paus, preto. Alterne cores descendo um valor. Só o rei pode abrir uma coluna vazia.
Onde MODE e MORE se separam no treino?|Do O, vá à direita para D ou desça até R e termine em E. Palavras diferentes podem compartilhar casas.

hi
कौन सा खेल चुनें?|एक चाल आज़माएँ|हल देखें|अगली चाल सोचें
क्लासिक में एक कोशिश और स्प्रिंट में पाँच का औसत देखें।|बिना जल्दी किए तर्क से 4 × 4 के खाने भरें।|एक ही स्क्रीन पर बारी-बारी खेलें या कंप्यूटर से मुकाबला करें।|एक ही दैनिक बोर्ड से शुरू करके सबसे बड़ी टाइल की तुलना करें।
ऊपर बाएँ सेब तक कैसे पहुँचें?|सीधे उलटी दिशा में नहीं मुड़ सकते। पहले एक खाना ऊपर जाएँ, फिर बाएँ मुड़ें।
ऊपर की पंक्ति के दूसरे खाने में क्या आएगा?|2 और 4 बचे हैं। नीचे 4 है, इसलिए यहाँ 2 और अंत में 4 रखें।
एक बार बाएँ खिसकाने से 12 बनेगा?|नई टाइल से पहले 4 और 8 बचते हैं। अंक 12 मिलते हैं। हर टाइल एक बार जुड़ती है।
शून्य से तीन सामान्य ईंटें लगातार तोड़ने पर कितने अंक मिलेंगे?|10, 12 और 14 मिलाकर 36 अंक। गेंद गँवाने से कॉम्बो टूटता है।
लगातार तीन जोड़ों के कितने अंक हैं?|12 + 14 + 16 यानी 42। गलती के बाद फिर 12 मिलते हैं इसलिए पहले परिचित जोड़े खोलें।
कोने में 1 है और दो पड़ोसी खुले हैं। सुरंग कहाँ है?|नीचे दाईं तरफ तिरछा खाना ही बंद है। वहाँ झंडा लगाएँ।
स्प्रिंट में किस समय की तुलना करें?|1,000 मिलीसेकंड को पाँच से भाग दें। औसत 200 है और सबसे तेज़ कोशिश 160 थी।
पाँचवीं गेंद ऊपर खिसकाकर कतार पूरी करने पर क्या होगा?|10 अंक मिलेंगे और नई गेंदें नहीं आएँगी। तिरछी कतार मान्य है, तिरछी चाल नहीं।
चाल बचाने के लिए पाँच या छह बुलबुले?|छह जुड़े बुलबुले फोड़ने से चाल वापस मिलती है। केवल कोने पर छूने वाले नहीं गिने जाते।
① ② ② के बाद ④ जुड़ने पर कितनी बार टैप करें?|चार बार। शुरू से ① ② ② ④ दोहराएँ और दूसरा बटन दो बार दबाएँ।
आखिरी पंक्ति दो चाल में कैसे पूरी होगी?|14 और फिर 15 दबाएँ। ऊपर की तीन पंक्तियाँ बदले बिना दोनों बाएँ जाएँगे।
नीचे विरोधी की तीन गोटियाँ कहाँ रोकें?|बाएँ से चौथा कॉलम चुनें। दूसरी जगह खेलने से विरोधी अगले ही दाँव में जीत जाएगा।
पान का 6 चिड़ी के 7 पर रखें या ईंट के 7 पर?|काली चिड़ी के 7 पर। एक अंक कम करते हुए रंग बदलें। खाली कॉलम में सिर्फ राजा रखें।
अभ्यास में MODE और MORE के रास्ते कहाँ बदलते हैं?|O से दाएँ D या नीचे R पर जाएँ और E पर खत्म करें। अलग शब्दों में एक ही खाना फिर ले सकते हैं।

ar
أي لعبة تناسبك؟|جرّب حركة|عرض الحل|فكّر في الخطوة التالية
اختر الكلاسيكي لمحاولة واحدة أو السريع لمتوسط خمس محاولات.|أكمل شبكة 4 × 4 بالاستبعاد على مهلك.|تناوبا على شاشة واحدة أو واجه الحاسوب.|ابدؤوا بلوحة اليوم نفسها وقارنوا أكبر رقم.
كيف تصل إلى التفاحة أعلى اليسار؟|لا يمكنك عكس الاتجاه مباشرة. اصعد خانة ثم انعطف يسارًا.
ما الرقم في الخانة الثانية من يسار الصف الأول؟|ينقص 2 و4. وجود 4 تحتها يعني وضع 2 هنا و4 في النهاية.
هل ينتج عن سحبة واحدة لليسار رقم 12؟|قبل ظهور بلاطة جديدة يتبقى 4 و8. تكسب 12 نقطة وتندمج كل بلاطة مرة واحدة.
كم تكسب من ثلاث طوبات عادية متتالية بدءًا من الصفر؟|مجموع 10 و12 و14 هو 36 نقطة. فقدان الكرة يقطع التتابع.
ما قيمة ثلاثة أزواج متتالية؟|مجموع 12 و14 و16 هو 42. الخطأ يعيد المكافأة إلى 12 فابدأ بالأزواج المعروفة.
تظهر 1 في الزاوية وخانتان مفتوحتان بجوارها. أين اللغم؟|الخانة القطرية أسفل اليمين هي الوحيدة المغلقة. ضع علمًا هناك.
ما الرقم الذي تقارنه في النمط السريع؟|اقسم 1000 على خمسة. المتوسط 200 مللي ثانية وأسرع محاولة 160.
ماذا يحدث إذا رفعت الكرة الخامسة إلى آخر الصف؟|تكسب 10 نقاط ولا تظهر كرات جديدة. الخط القطري مقبول لكن الحركة القطرية ممنوعة.
خمس فقاعات أم ست للحفاظ على الحركة؟|ست فقاعات متصلة تسترد الحركة. التلامس عند الزوايا فقط لا يكفي.
كم ضغطة بعد إضافة الزر الرابع إلى الأول والثاني والثاني؟|أربع ضغطات. ابدأ بالأول ثم الثاني مرتين ثم الرابع.
كيف تنهي الصف الأخير بحركتين؟|اضغط 14 ثم 15. تتحركان يسارًا دون تغيير الصفوف الثلاثة العليا.
أين توقف أقراص الخصم الثلاثة في الأسفل؟|اختر العمود الرابع من اليسار. أي عمود آخر يتيح للخصم الفوز فورًا.
أين تضع ستة القلوب، على سبعة السباتي أم الديناري؟|اختر السبعة السوداء. انزل رتبة وبدّل اللون. الملك وحده يبدأ عمودًا فارغًا.
أين يفترق مسارا MODE وMORE في التدريب؟|من O اذهب يمينًا إلى D أو انزل إلى R ثم اختم بحرف E. يمكن لكلمتين مشاركة الخانات.

ru
Во что сыграть?|Пробный ход|Показать решение|Найдите следующий ход
Классика измеряет одну попытку, спринт — среднее пяти.|Решайте сетку 4 × 4 методом исключения без спешки.|Играйте вдвоём за одним экраном или против компьютера.|Сравните наибольшие плитки с одинаковой стартовой позиции дня.
Как повернуть к яблоку слева вверху?|Разворот сразу влево не сработает. Пройдите клетку вверх, затем сверните влево.
Что поставить во вторую клетку сверху?|Остались 2 и 4. Четвёрка снизу исключает повтор, поэтому здесь 2, в конце 4.
Получится ли 12 за один сдвиг влево?|До появления новой плитки останутся 4 и 8. Вы получите 12 очков. Повторного слияния за ход нет.
Сколько дадут три простых кирпича с нуля?|10, 12 и 14 дают 36 очков. Потеря мяча обнуляет комбо.
Сколько стоят три пары подряд?|12 + 14 + 16 дают 42. После ошибки снова будет 12. Начните с известных пар.
В углу 1, два соседа открыты. Где мина?|Закрыта лишь клетка по диагонали справа внизу. Поставьте там флажок.
Что сравнивать после спринта?|Разделите 1 000 мс на пять. Среднее равно 200 мс, а 160 мс — лучшая попытка.
Что даст пятый шар в конце ряда?|Сдвиньте его вверх и получите 10 очков без новых шаров. Линия может быть косой, путь — нет.
Пять или шесть пузырьков сохраняют ход?|Шесть соединённых пузырьков возвращают ход. Касания углами не считаются.
После ① ② ② добавили ④. Сколько нажатий?|Четыре. Повторите ① ② ② ④ с начала, нажав вторую кнопку дважды.
Как завершить нижний ряд за два хода?|Нажмите 14, затем 15. Обе плитки сдвинутся влево, не затронув три верхних ряда.
Где перекрыть три нижние фишки соперника?|В четвёртом столбце слева. Иначе соперник победит следующим ходом.
Куда положить шестёрку червей, на семёрку треф или бубен?|На чёрную семёрку треф. Уменьшайте ранг на один, чередуя цвета. Пустой столбец начинает король.
Где расходятся MODE и MORE на тренировке?|От O вправо к D или вниз к R, затем к E. В разных словах клетки могут повторяться.

id
Pilih gim yang cocok|Coba satu langkah|Lihat jawaban|Tentukan langkah berikutnya
Klasik mengukur satu percobaan, sprint menghitung rata-rata lima.|Isi kotak 4 × 4 dengan logika tanpa terburu-buru.|Main bergiliran di satu layar atau lawan komputer.|Bandingkan ubin tertinggi dari posisi awal harian yang sama.
Bagaimana menuju apel di kiri atas?|Berbalik langsung tidak bisa. Naik satu kotak lalu belok kiri.
Apa isi kotak kedua baris atas?|Tersisa 2 dan 4. Karena ada 4 di bawahnya, isi 2 di sini dan 4 di ujung.
Apakah sekali geser ke kiri menghasilkan 12?|Sebelum ubin baru muncul, tersisa 4 dan 8. Skor bertambah 12. Tiap ubin hanya bergabung sekali.
Berapa nilai tiga bata biasa dari kombo nol?|10, 12, dan 14 berjumlah 36. Kehilangan bola menghapus kombo.
Berapa nilai tiga pasangan berturut-turut?|12 + 14 + 16 menjadi 42. Salah tebak mengembalikan nilai ke 12. Buka pasangan yang sudah pasti dahulu.
Sudut menunjukkan 1 dan dua tetangga terbuka. Di mana ranjaunya?|Hanya kotak diagonal kanan bawah yang tertutup. Pasang bendera di sana.
Apa yang dibandingkan setelah sprint?|Bagi 1.000 md dengan lima. Rata-ratanya 200 md, sedangkan waktu tercepat 160 md.
Apa hasil menggeser bola kelima ke atas di ujung baris?|Dapat 10 poin tanpa bola baru. Garis boleh diagonal tetapi gerakan tidak.
Lima atau enam gelembung agar langkah tidak berkurang?|Enam gelembung terhubung mengembalikan satu langkah. Sentuhan sudut tidak dihitung.
Setelah ① ② ② ditambah ④, berapa ketukan?|Empat. Ulangi ① ② ② ④ dari awal dan ketuk tombol kedua dua kali.
Bagaimana menyelesaikan baris akhir dalam dua langkah?|Ketuk 14 lalu 15. Keduanya bergeser ke kiri tanpa mengubah tiga baris atas.
Di mana memblokir tiga keping lawan di bawah?|Pilih kolom keempat dari kiri. Kolom lain memberi lawan kemenangan langsung.
Enam hati bisa ditaruh pada tujuh keriting atau wajik?|Pilih tujuh keriting hitam. Turun satu angka dan ganti warna. Hanya raja boleh mengisi kolom kosong.
Di mana MODE dan MORE berpisah saat latihan?|Dari O ke kanan menuju D atau turun ke R, lalu akhiri di E. Kata berbeda boleh memakai kotak yang sama.

tr
Hangi oyunu seçmeli?|Bir hamle dene|Çözümü göster|Sonraki hamleyi bul
Klasik tek denemeyi, sprint beş denemenin ortalamasını ölçer.|4 × 4 kareyi acele etmeden eleme yoluyla doldur.|Aynı cihazda sırayla veya bilgisayara karşı oyna.|Günlük oyunda aynı dizilimden başlayıp en büyük taşları karşılaştırın.
Sol üstteki elmaya nasıl dönersin?|Doğrudan geri dönüş geçersizdir. Bir kare yukarı çıktıktan sonra sola dön.
İlk satırın ikinci karesine ne gelir?|2 ve 4 eksik. Altta 4 olduğu için buraya 2, sona 4 gelir.
Sola bir kez kaydırınca 12 oluşur mu?|Yeni taştan önce 4 ve 8 kalır. 12 puan alırsın. Her taş bir kez birleşir.
Sıfırdan üç normal tuğla kaç puan eder?|10, 12 ve 14 toplam 36 eder. Topu kaçırınca kombo sıfırlanır.
Arka arkaya üç çift kaç puan eder?|12 + 14 + 16 toplam 42 eder. Hata sonrası yeniden 12 alırsın. Önce bildiğin çiftleri aç.
Köşede 1 var ve iki komşu açık. Mayın nerede?|Yalnız sağ alt çapraz komşu kapalı. Bayrağı oraya koy.
Sprintte hangi sonucu karşılaştırırsın?|1.000 ms’yi beşe böl. Ortalama 200 ms, en hızlı deneme ise 160 ms.
Beşinci topu yukarı kaydırıp sırayı tamamlarsan ne olur?|Yeni top gelmeden 10 puan alırsın. Çapraz sıra geçerlidir ama çapraz hareket edemezsin.
Hamleyi korumak için beş mi altı mı?|Bağlı altı baloncuk hamleyi geri verir. Yalnız köşeden değenler sayılmaz.
① ② ② dizisine ④ eklenirse kaç dokunuş gerekir?|Dört. ① ② ② ④ dizisini baştan tekrarla ve ikinci düğmeye iki kez dokun.
Son satır iki hamlede nasıl biter?|Önce 14, sonra 15’e dokun. Üstteki üç satır değişmeden ikisi de sola kayar.
Alttaki üç rakip pulu nerede durdurursun?|Soldan dördüncü sütunda. Başka bir sütun rakibe hemen kazanma fırsatı verir.
Kupa 6, sinek 7’ye mi karo 7’ye mi gider?|Siyah sinek 7’ye. Bir değer inerken renk değiştir. Boş sütuna yalnız papaz gelir.
Alıştırmada MODE ve MORE nerede ayrılır?|O’dan sağdaki D’ye veya alttaki R’ye geç, E’de bitir. Farklı kelimeler aynı kareleri kullanabilir.

it
Quale gioco scegliere?|Prova una mossa|Mostra soluzione|Trova la prossima mossa
Una prova in modalità classica o la media di cinque nello sprint.|Completa la griglia 4 × 4 con calma, per esclusione.|Giocate a turno sullo stesso dispositivo o contro il computer.|Partite dalla stessa griglia giornaliera e confrontate la tessera più alta.
Come tornare a sinistra verso la mela?|L’inversione diretta viene ignorata. Sali di una casella prima di girare a sinistra.
Cosa va nella seconda casella della prima riga?|Mancano 2 e 4. Il 4 sotto impone il 2 qui e il 4 alla fine.
Uno scorrimento a sinistra crea un 12?|Prima della nuova tessera restano 4 e 8. Guadagni 12 punti. Ogni tessera si fonde una volta sola.
Quanto valgono tre mattoni semplici partendo da zero?|10, 12 e 14 fanno 36 punti. Se perdi la pallina, azzeri la combo.
Quanto valgono tre coppie di fila?|12 + 14 + 16 fanno 42. Un errore riporta il premio a 12. Parti dalle coppie sicure.
L’angolo mostra 1 e due vicine sono aperte. Dov’è la mina?|L’unica vicina coperta è in diagonale in basso a destra. Mettici una bandiera.
Quale valore confrontare dopo lo sprint?|Dividi 1.000 ms per cinque. La media è 200 ms. Il miglior tentativo è 160 ms.
Cosa ottieni spostando la quinta pallina in alto a fine fila?|10 punti e nessuna pallina nuova. Le linee diagonali valgono, le mosse diagonali no.
Cinque o sei bolle per conservare la mossa?|Sei bolle collegate restituiscono la mossa. Quelle che si toccano solo agli angoli non contano.
Aggiungi ④ a ① ② ②. Quanti tocchi servono?|Quattro. Ripeti ① ② ② ④ dall’inizio e tocca due volte il secondo pulsante.
Come chiudere l’ultima riga in due mosse?|Tocca 14 e poi 15. Scorrono a sinistra senza spostare le tre righe sopra.
Dove bloccare le tre pedine avversarie in basso?|Scegli la quarta colonna da sinistra. In ogni altra colonna lasci la vittoria all’avversario.
Il 6 di cuori va sul 7 di fiori o di quadri?|Sul 7 di fiori nero. Scendi di un valore alternando i colori. Solo il re apre una colonna vuota.
Dove si separano MODE e MORE in allenamento?|Dalla O vai a destra alla D o scendi alla R, poi termina con E. Le parole possono condividere caselle.

vi
Nên chơi trò nào?|Thử một nước đi|Xem lời giải|Tìm nước đi tiếp theo
Chế độ cổ điển đo một lần, nước rút tính trung bình năm lần.|Dùng phép loại trừ để giải bảng 4 × 4 theo nhịp của bạn.|Chơi luân phiên trên một máy hoặc đấu với máy.|Bắt đầu với cùng bảng hằng ngày rồi so sánh ô lớn nhất.
Làm sao quay về quả táo phía trên bên trái?|Không thể quay đầu ngay. Đi lên một ô rồi mới rẽ trái.
Ô thứ hai hàng trên là số mấy?|Còn thiếu 2 và 4. Ngay bên dưới có 4 nên điền 2 tại đây và 4 ở cuối.
Vuốt trái một lần có tạo ô 12 không?|Trước khi ô mới xuất hiện chỉ có 4 và 8. Bạn được 12 điểm. Mỗi ô chỉ ghép một lần.
Ba viên gạch thường liên tiếp từ đầu được bao nhiêu điểm?|10, 12 và 14 cộng lại là 36. Mất bóng sẽ ngắt chuỗi.
Ba cặp liên tiếp được bao nhiêu điểm?|12 + 14 + 16 bằng 42. Sai một lần thì cặp sau chỉ được 12. Lật các cặp đã biết trước.
Góc có số 1 và hai ô cạnh đã mở. Mìn ở đâu?|Chỉ còn ô chéo dưới bên phải chưa mở. Hãy cắm cờ tại đó.
Nên so sánh kết quả nào sau vòng nước rút?|Chia 1.000 ms cho năm. Trung bình là 200 ms, còn 160 ms là lần nhanh nhất.
Đưa viên bi thứ năm lên cuối hàng thì sao?|Bạn được 10 điểm và không có bi mới. Có thể xếp hàng chéo nhưng không thể đi chéo.
Năm hay sáu bóng để giữ lượt?|Sáu bóng nối nhau sẽ hoàn lượt. Bóng chỉ chạm ở góc không được tính.
Thêm ④ vào ① ② ② thì chạm mấy lần?|Bốn lần. Lặp lại ① ② ② ④ từ đầu, chạm nút thứ hai hai lần.
Giải hàng cuối trong hai bước thế nào?|Chạm 14 rồi 15. Cả hai trượt sang trái mà không làm đảo ba hàng trên.
Chặn ba quân đối thủ ở hàng dưới tại đâu?|Chọn cột thứ tư từ trái. Đi cột khác thì đối thủ có thể thắng ngay.
Đặt 6 cơ lên 7 tép hay 7 rô?|Chọn 7 tép màu đen. Giảm một bậc và đổi màu. Chỉ lá K được vào cột trống.
MODE và MORE rẽ ở đâu khi luyện tập?|Từ O sang phải đến D hoặc xuống R rồi đến E. Các từ khác nhau được dùng lại ô.

th
เลือกเล่นเกมไหนดี|ลองคิดหนึ่งตา|ดูเฉลย|คิดหาตาต่อไป
คลาสสิกวัดครั้งเดียว ส่วนสปรินต์เฉลี่ยห้าครั้ง|ใช้เหตุผลเติมตาราง 4 × 4 โดยไม่ต้องรีบ|ผลัดกันเล่นบนจอเดียวหรือแข่งกับคอมพิวเตอร์|เริ่มจากกระดานรายวันเดียวกันแล้วเทียบเลขสูงสุด
จะเลี้ยวไปหาแอปเปิลทางซ้ายบนอย่างไร|กลับทิศทันทีไม่ได้ ขึ้นหนึ่งช่องก่อนแล้วจึงหันซ้าย
ช่องที่สองแถวบนควรใส่เลขอะไร|ขาด 2 และ 4 ด้านล่างมี 4 แล้ว จึงใส่ 2 ตรงนี้และ 4 ที่ท้ายแถว
ปัดซ้ายครั้งเดียวจะได้เลข 12 ไหม|ก่อนได้แผ่นใหม่จะเหลือ 4 กับ 8 คะแนนเพิ่ม 12 แต่ละแผ่นรวมได้ครั้งเดียว
ตีอิฐธรรมดาสามก้อนติดกันเริ่มจากศูนย์ได้กี่คะแนน|10 บวก 12 บวก 14 รวม 36 ถ้าทำบอลตกคอมโบจะเริ่มใหม่
จับคู่ถูกสามคู่ติดกันได้กี่คะแนน|12 + 14 + 16 เท่ากับ 42 ถ้าพลาดจะกลับไปได้ 12 ให้เปิดคู่ที่รู้ก่อน
มุมมีเลข 1 และเปิดข้างเคียงแล้วสองช่อง ระเบิดอยู่ไหน|เหลือช่องปิดเพียงช่องเดียวทางขวาล่างแนวทแยง ให้ปักธงที่นั่น
ควรเทียบค่าใดหลังเล่นสปรินต์|นำ 1,000 มิลลิวินาทีหารห้า เฉลี่ย 200 มิลลิวินาที ส่วน 160 คือครั้งที่เร็วที่สุด
เลื่อนบอลลูกที่ห้าขึ้นไปท้ายแถวจะเกิดอะไรขึ้น|ได้ 10 คะแนนและไม่มีบอลใหม่ เรียงแนวทแยงได้แต่เดินทแยงไม่ได้
ห้าหรือหกฟองจึงจะไม่เสียตา|หกฟองที่เชื่อมกันจะคืนหนึ่งตา ฟองที่แตะกันแค่มุมไม่นับ
เพิ่ม ④ ต่อจาก ① ② ② ต้องแตะกี่ครั้ง|สี่ครั้ง เริ่มใหม่ตั้งแต่ ① ② ② ④ โดยแตะปุ่มที่สองสองครั้ง
จะแก้แถวสุดท้ายในสองครั้งอย่างไร|แตะ 14 แล้วแตะ 15 ทั้งคู่เลื่อนไปซ้ายโดยไม่รบกวนสามแถวบน
จะขวางหมากสามตัวแถวล่างที่ไหน|เลือกคอลัมน์ที่สี่จากซ้าย ถ้าเลือกที่อื่นคู่แข่งจะชนะตาถัดไป
วาง 6 โพแดงบน 7 ดอกจิกหรือ 7 ข้าวหลามตัด|เลือก 7 ดอกจิกสีดำ ลดทีละหนึ่งและสลับสี ช่องว่างเริ่มได้ด้วยคิงเท่านั้น
ในแบบฝึกหัด MODE กับ MORE แยกทางตรงไหน|จาก O ไปทางขวาหา D หรือลงไปหา R แล้วจบที่ E คำต่างกันใช้ช่องซ้ำได้

nl
Welk spel past bij jou?|Probeer een zet|Toon de oplossing|Bedenk je volgende zet
Klassiek meet één poging, sprint het gemiddelde van vijf.|Vul het rooster van 4 × 4 rustig in door cijfers uit te sluiten.|Speel om de beurt op één scherm of tegen de computer.|Begin met hetzelfde dagbord en vergelijk de hoogste tegels.
Hoe draai je naar de appel linksboven?|Meteen omkeren lukt niet. Ga één vakje omhoog en stuur dan naar links.
Wat hoort bovenaan in het tweede vakje?|2 en 4 ontbreken. Door de 4 eronder komt hier 2 en aan het einde 4.
Krijg je met één veeg naar links een 12?|Voor de nieuwe tegel verschijnen 4 en 8. Je verdient 12 punten. Elke tegel versmelt maar één keer.
Wat leveren drie gewone stenen vanaf combo nul op?|10, 12 en 14 geven samen 36 punten. Verlies je de bal, dan vervalt je combo.
Hoeveel zijn drie paren op rij waard?|12 + 14 + 16 is 42. Na een fout krijg je weer 12. Pak eerst de paren die je kent.
In de hoek staat 1 en twee buren zijn open. Waar ligt de mijn?|Alleen de buur schuin rechtsonder is nog dicht. Zet daar een vlag.
Welk resultaat vergelijk je na de sprint?|Deel 1.000 ms door vijf voor het gemiddelde van 200 ms. 160 ms was de snelste poging.
Wat levert de vijfde bal aan het eind van de rij op?|Schuif omhoog voor 10 punten zonder nieuwe ballen. Een lijn mag schuin lopen, een route niet.
Vijf of zes bellen om je zet te behouden?|Zes verbonden bellen geven de zet terug. Bellen die alleen op de hoek raken, tellen niet mee.
Na ① ② ② komt ④. Hoe vaak tik je?|Vier keer. Herhaal ① ② ② ④ vanaf het begin en tik twee keer op de tweede knop.
Hoe los je de laatste rij in twee zetten op?|Tik op 14 en dan 15. Beide schuiven naar links zonder de bovenste drie rijen te verstoren.
Waar blokkeer je de drie schijven onderaan?|Kies de vierde kolom van links. Elke andere kolom geeft je tegenstander de winst.
Past harten zes op klaveren zeven of ruiten zeven?|Op de zwarte klaveren zeven. Ga één rang omlaag en wissel van kleur. Alleen een koning kan op een lege plek.
Waar splitsen MODE en MORE in de oefening?|Ga vanaf O rechts naar D of omlaag naar R en eindig bij E. Woorden mogen vakjes delen.`;
for (const pack of source.split('\n\n')) {
  const [lang, titles, recommendations, ...questions] = pack.split('\n');
  const [choose, example, reveal, move] = titles.split('|');
  const choices = recommendations.split('|');
  if (!move || choices.length !== 4 || questions.length !== slugs.length) throw Error('Incomplete strategy copy: '+lang);
  const tips = {};
  questions.forEach((row, i) => {
    const [question, answer] = row.split('|');
    if (!question || !answer) throw Error('Missing strategy: '+lang+' '+i);
    tips[slugs[i]] = {question, answer};
  });
  copy[lang] = {choose, example, reveal, move, choices, tips};
}
module.exports = copy;
