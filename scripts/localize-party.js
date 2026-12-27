/* Run from any directory with node scripts/localize-party.js [--check].
 * English supplies the markup. English and Korean keep their own controls.
 * The classroom example and alternate links are generated for every locale. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const forLanguage = require('../assets/js/party-i18n.js');
const {renderGuide}=require('./party-guide');
const root = path.resolve(__dirname, '..');
const locales = ['ko','en','ja','zh-cn','zh-tw','es','fr','de','pt-br','hi','ar','ru','id','tr','it','vi','th','nl'];
const prefix = lang => lang === 'ko' ? '/' : '/' + lang + '/';
const url = lang => 'https://randomly-pick.com' + prefix(lang) + 'party/';
const file = lang => path.join(root, prefix(lang), 'party', 'index.html');
const links = [...locales,'x-default'].map(lang =>
  '<link rel="alternate" hreflang="' + lang + '" href="' + url(lang === 'x-default' ? 'en' : lang) + '">'
).join('\n');
function withAlternates(html) {
  const original = /(?:<link rel="alternate" hreflang="[^"]+" href="[^"]+">\s*)+/;
  if (!original.test(html)) throw new Error('Missing hreflang block');
  const lineEnd = html.includes('\r\n') ? '\r\n' : '\n';
  return html.replace(original,links.split('\n').join(lineEnd)+lineEnd);
}

function staticCopy(lang) {
  const dict = new Map();
  function add(block) {
    const words = block[lang].split('|'), keys = block.en.split('|');
    if (keys.length !== words.length) throw new Error('Missing party copy in ' + lang);
    keys.forEach((key,i) => dict.set(key,words[i]));
  }
  add({
    "en": "Party draws|Game selection|Last Bus|Pick winners|Night Market|Make teams|Duck Rapids|Set an order|Wobble Bridge|Obstacle race",
    "ja": "抽選ゲーム|ゲーム選択|最終バス|当選者を決める|夜市|チーム分け|アヒルの急流下り|順番決め|ぐらぐら橋|障害物レース",
    "zh-cn": "抽签游戏|选择游戏|末班车|抽取获奖者|夜市|随机分组|小鸭漂流|决定顺序|摇摇桥|障碍赛",
    "zh-tw": "抽籤遊戲|選擇遊戲|末班車|抽出得獎者|夜市|隨機分組|小鴨漂流|決定順序|搖搖橋|障礙賽",
    "es": "Juegos de sorteo|Elegir juego|Último bus|Elegir ganadores|Mercado nocturno|Formar equipos|Patos en el río|Fijar el orden|Puente colgante|Con obstáculos",
    "fr": "Jeux de tirage|Choisir un jeu|Dernier bus|Tirer au sort|Marché de nuit|Faire des équipes|Canards express|Définir un ordre|Pont instable|Course à obstacles",
    "de": "Losspiele|Spiel wählen|Letzter Bus|Gewinner ziehen|Nachtmarkt|Teams bilden|Entenrennen|Reihenfolge|Wackelbrücke|Hindernislauf",
    "pt-br": "Jogos de sorteio|Escolher jogo|Último ônibus|Sortear ganhadores|Feira noturna|Formar equipes|Patos no rio|Definir a ordem|Ponte bamba|Com obstáculos",
    "it": "Giochi a sorte|Scegli il gioco|Ultimo bus|Estrai i vincitori|Mercato notturno|Crea squadre|Paperelle in gara|Decidi l’ordine|Ponte sospeso|Corsa a ostacoli",
    "ru": "Игры для жеребьёвки|Выбор игры|Последний рейс|Розыгрыш призов|Ночной рынок|Разбить на команды|Утиный заплыв|Задать порядок|Шаткий мост|Бег с препятствиями",
    "ar": "ألعاب القرعة|اختر لعبة|آخر حافلة|اختيار الفائزين|السوق الليلي|تكوين فرق|سباق البط|تحديد الترتيب|الجسر المتأرجح|سباق الحواجز",
    "hi": "ड्रॉ के खेल|खेल चुनें|आखिरी बस|विजेता चुनें|रात का बाज़ार|टीमें बनाएँ|बत्तखों की दौड़|क्रम तय करें|डगमगाता पुल|बाधा दौड़",
    "tr": "Çekiliş oyunları|Oyun seçimi|Son otobüs|Kazananları seç|Gece pazarı|Takım kur|Ördek yarışı|Sırayı belirle|Sallanan köprü|Engelli koşu",
    "id": "Permainan undian|Pilih permainan|Bus terakhir|Undi pemenang|Pasar malam|Bentuk tim|Balap bebek|Atur urutan|Jembatan goyang|Lomba rintangan",
    "vi": "Trò chơi bốc thăm|Chọn trò chơi|Chuyến xe cuối|Chọn người trúng|Chợ đêm|Chia đội|Vịt vượt thác|Xếp thứ tự|Cầu lắc lư|Vượt chướng ngại",
    "th": "เกมจับฉลาก|เลือกเกม|รถเที่ยวสุดท้าย|สุ่มผู้ชนะ|ตลาดกลางคืน|แบ่งทีม|เป็ดล่องแก่ง|จัดลำดับ|สะพานโยก|แข่งข้ามสิ่งกีดขวาง",
    "nl": "Lootspellen|Kies een spel|Laatste bus|Winnaars loten|Nachtmarkt|Teams maken|Eendenrace|Volgorde bepalen|Wiebelbrug|Hindernisrace"
  });

  add({
    "en": "Names|Clear|Sample|Paste from Excel or enter one name per line.|2–60 names · One per cell|Balance|Remove group|Add group|Everyone gets a finish position.|Progress|Sound effects|Playback speed|Winners|Replay|Copy results|How does the draw work?|Back to the wheel|Mini games|Privacy",
    "ja": "名簿|クリア|入力例|Excelから貼り付けるか、1行に1人ずつ入力してください。|2〜60人・1セルに1人|均等に分ける|グループを減らす|グループを増やす|全員に順位がつきます。|進行状況|効果音|再生速度|当選者|リプレイ|結果をコピー|抽選の仕組み|ルーレットに戻る|ミニゲーム|プライバシー",
    "zh-cn": "名单|清空|示例|从 Excel 粘贴，或每行输入一个名字。|2–60 人，每格一人|平均分配|减少组数|增加组数|每人都会获得一个名次。|进度|音效|播放速度|获奖者|回放|复制结果|如何抽签？|返回转盘|小游戏|隐私政策",
    "zh-tw": "名單|清空|範例|從 Excel 貼上，或每行輸入一個名字。|2–60 人，每格一人|平均分配|減少組數|增加組數|每個人都有名次。|進度|音效|播放速度|得獎者|重播|複製結果|如何抽籤？|回到轉盤|小遊戲|隱私權政策",
    "es": "Nombres|Borrar|Ejemplo|Pega desde Excel o escribe un nombre por línea.|2–60 nombres · Uno por celda|Repartir|Quitar grupo|Añadir grupo|Cada persona tendrá un puesto.|Progreso|Efectos de sonido|Velocidad de reproducción|Ganadores|Repetir|Copiar resultados|¿Cómo funciona el sorteo?|Volver a la ruleta|Minijuegos|Privacidad",
    "fr": "Noms|Effacer|Exemple|Collez une liste Excel ou entrez un nom par ligne.|2 à 60 noms · Un par cellule|Équilibrer|Retirer un groupe|Ajouter un groupe|Tout le monde sera classé.|Progression|Effets sonores|Vitesse de lecture|Gagnants|Revoir|Copier les résultats|Comment fonctionne le tirage ?|Retour à la roue|Mini-jeux|Confidentialité",
    "de": "Namen|Leeren|Beispiel|Aus Excel einfügen oder pro Zeile einen Namen eingeben.|2–60 Namen · Einer pro Zelle|Aufteilen|Gruppe entfernen|Gruppe hinzufügen|Alle erhalten einen Platz.|Fortschritt|Toneffekte|Wiedergabegeschwindigkeit|Gewinner|Wiederholen|Ergebnis kopieren|Wie funktioniert die Auslosung?|Zurück zum Glücksrad|Minispiele|Datenschutz",
    "pt-br": "Nomes|Limpar|Exemplo|Cole do Excel ou digite um nome por linha.|2 a 60 nomes · Um por célula|Equilibrar|Remover grupo|Adicionar grupo|Todos recebem uma colocação.|Progresso|Efeitos sonoros|Velocidade de reprodução|Ganhadores|Rever|Copiar resultados|Como funciona o sorteio?|Voltar à roleta|Minijogos|Privacidade",
    "it": "Nomi|Svuota|Esempio|Incolla da Excel o inserisci un nome per riga.|2–60 nomi · Uno per cella|Bilancia|Togli un gruppo|Aggiungi un gruppo|Ogni partecipante avrà una posizione.|Avanzamento|Effetti sonori|Velocità di riproduzione|Vincitori|Rivedi|Copia risultati|Come funziona il sorteggio?|Torna alla ruota|Minigiochi|Privacy",
    "ru": "Имена|Очистить|Пример|Вставьте из Excel или введите по одному имени в строке.|2–60 имён · Одно в ячейке|Поровну|Убрать группу|Добавить группу|Каждый получит место в списке.|Ход игры|Звуковые эффекты|Скорость воспроизведения|Победители|Повтор|Копировать итог|Как проходит жеребьёвка?|К колесу|Мини-игры|Конфиденциальность",
    "ar": "الأسماء|مسح|مثال|الصق من Excel أو أدخل اسمًا واحدًا في كل سطر.|من 2 إلى 60 اسمًا، اسم في كل خلية|بالتساوي|حذف مجموعة|إضافة مجموعة|لكل مشارك مركز في الترتيب.|التقدم|المؤثرات الصوتية|سرعة التشغيل|الفائزون|إعادة العرض|نسخ النتائج|كيف تجري القرعة؟|العودة إلى العجلة|ألعاب صغيرة|الخصوصية",
    "hi": "नाम|हटाएँ|उदाहरण|Excel से पेस्ट करें या हर पंक्ति में एक नाम लिखें।|2–60 नाम · हर सेल में एक|बराबर बाँटें|समूह हटाएँ|समूह जोड़ें|हर खिलाड़ी को एक स्थान मिलेगा।|प्रगति|ध्वनि प्रभाव|चलने की गति|विजेता|फिर देखें|नतीजे कॉपी करें|ड्रॉ कैसे होता है?|पहिए पर लौटें|छोटे खेल|गोपनीयता",
    "tr": "İsimler|Temizle|Örnek|Excel’den yapıştırın veya her satıra bir isim yazın.|2–60 isim · Hücre başına bir isim|Dengele|Grup çıkar|Grup ekle|Herkes bir sıra alır.|İlerleme|Ses efektleri|Oynatma hızı|Kazananlar|Tekrar izle|Sonucu kopyala|Çekiliş nasıl yapılır?|Çarka dön|Mini oyunlar|Gizlilik",
    "id": "Nama|Hapus|Contoh|Tempel dari Excel atau ketik satu nama per baris.|2–60 nama · Satu per sel|Ratakan|Hapus grup|Tambah grup|Semua peserta mendapat peringkat.|Progres|Efek suara|Kecepatan pemutaran|Pemenang|Putar ulang|Salin hasil|Bagaimana cara mengundi?|Kembali ke roda|Gim mini|Privasi",
    "vi": "Danh sách|Xóa|Ví dụ|Dán từ Excel hoặc nhập mỗi tên một dòng.|2–60 tên · Mỗi ô một tên|Chia đều|Bớt nhóm|Thêm nhóm|Mọi người đều được xếp hạng.|Tiến độ|Hiệu ứng âm thanh|Tốc độ phát|Người trúng|Xem lại|Sao chép kết quả|Bốc thăm như thế nào?|Quay lại vòng quay|Trò chơi nhỏ|Quyền riêng tư",
    "th": "รายชื่อ|ล้าง|ตัวอย่าง|วางจาก Excel หรือพิมพ์บรรทัดละหนึ่งชื่อ|2–60 ชื่อ · หนึ่งชื่อต่อเซลล์|แบ่งเท่า ๆ กัน|ลดกลุ่ม|เพิ่มกลุ่ม|ทุกคนจะได้อันดับเมื่อเข้าเส้นชัย|ความคืบหน้า|เสียงประกอบ|ความเร็วในการเล่น|ผู้ชนะ|ดูซ้ำ|คัดลอกผล|จับฉลากอย่างไร|กลับไปที่วงล้อ|มินิเกม|ความเป็นส่วนตัว",
    "nl": "Namen|Wissen|Voorbeeld|Plak uit Excel of typ één naam per regel.|2–60 namen · Eén per cel|Verdelen|Groep verwijderen|Groep toevoegen|Iedereen krijgt een plaats.|Voortgang|Geluidseffecten|Afspeelsnelheid|Winnaars|Terugkijken|Uitslag kopiëren|Hoe werkt de loting?|Terug naar het rad|Minispellen|Privacy"
  });

  add({
    "en": "Plinko Picker, Random Teams & Duck Race|Paste 2 to 60 names from Excel to draw winners, create balanced-size teams or set a speaking order. Play Last Bus, Night Market and Duck Rapids with one list.",
    "ja": "抽選ゲーム・ランダムチーム分け・アヒルレース|Excelから2〜60人の名簿を貼り付けて、当選者や発表順を決めたり、人数をそろえてチーム分けしたりできます。最終バス、夜市、アヒルの急流下りで遊べます。",
    "zh-cn": "弹珠抽签、随机分组和小鸭竞速|从 Excel 粘贴 2 到 60 个名字，用同一份名单玩末班车、夜市和小鸭漂流，抽取获奖者、平均分组或决定发言顺序。",
    "zh-tw": "彈珠抽籤、隨機分組與小鴨競速|從 Excel 貼上 2 至 60 個名字，用同一份名單玩末班車、夜市和小鴨漂流，抽出得獎者、平均分組或決定發言順序。",
    "es": "Sorteo con canicas, equipos al azar y carrera de patos|Pega de 2 a 60 nombres desde Excel. Sortea premios en el último bus, forma equipos en el mercado o decide los turnos con una carrera de patos.",
    "fr": "Tirage à billes, équipes au hasard et course de canards|Collez 2 à 60 noms depuis Excel. Tirez des gagnants avec le dernier bus, formez des équipes au marché ou fixez l’ordre de passage avec les canards.",
    "de": "Murmelziehung, Zufallsteams und Entenrennen|Füge 2 bis 60 Namen aus Excel ein. Verlose Plätze im letzten Bus, bilde gleich große Teams am Nachtmarkt oder lege die Reihenfolge per Entenrennen fest.",
    "pt-br": "Sorteio de bolinhas, equipes aleatórias e corrida de patos|Cole de 2 a 60 nomes do Excel. Sorteie prêmios no último ônibus, forme equipes na feira ou defina a ordem das apresentações com uma corrida de patos.",
    "it": "Sorteggio con biglie, squadre casuali e gara di paperelle|Incolla da 2 a 60 nomi da Excel. Estrai i vincitori sull’ultimo bus, crea squadre al mercato o scegli l’ordine dei turni con la gara di paperelle.",
    "ru": "Жеребьёвка с шариками, случайные команды и утиный заплыв|Вставьте от 2 до 60 имён из Excel. Разыграйте места в автобусе, разделитесь на команды на ночном рынке или определите очерёдность с помощью утиного заплыва.",
    "ar": "قرعة الكرات وتكوين فرق عشوائية وسباق البط|الصق من 2 إلى 60 اسمًا من Excel. اختر الفائزين في لعبة آخر حافلة أو وزّع الفرق في السوق الليلي أو حدد ترتيب المشاركين بسباق البط.",
    "hi": "कंचों का ड्रॉ, रैंडम टीमें और बत्तखों की दौड़|Excel से 2 से 60 नाम पेस्ट करें। आखिरी बस में विजेता चुनें, रात के बाज़ार में टीमें बनाएँ या बत्तखों की दौड़ से बोलने का क्रम तय करें।",
    "tr": "Misket çekilişi, rastgele takımlar ve ördek yarışı|Excel’den 2–60 isim yapıştırın. Son otobüste kazananları seçin, gece pazarında takım kurun veya ördek yarışıyla konuşma sırasını belirleyin.",
    "id": "Undian kelereng, tim acak, dan balap bebek|Tempel 2–60 nama dari Excel. Pilih pemenang di bus terakhir, bagi tim di pasar malam, atau tentukan giliran bicara dengan balap bebek.",
    "vi": "Bốc thăm bằng bi, chia đội ngẫu nhiên và đua vịt|Dán 2–60 tên từ Excel. Chọn người trúng trên chuyến xe cuối, chia đội ở chợ đêm hoặc dùng trò đua vịt để xếp thứ tự phát biểu.",
    "th": "จับฉลากด้วยลูกแก้ว สุ่มแบ่งทีม และแข่งเป็ด|วาง 2–60 ชื่อจาก Excel ใช้รายชื่อเดียวกันสุ่มผู้ชนะในเกมรถเที่ยวสุดท้าย แบ่งทีมที่ตลาดกลางคืน หรือจัดลำดับการพูดด้วยการแข่งเป็ด",
    "nl": "Knikkerspel, willekeurige teams en eendenrace|Plak 2 tot 60 namen uit Excel. Loot winnaars in de laatste bus, maak teams op de nachtmarkt of bepaal de spreekvolgorde met een eendenrace."
  });

  const tr = forLanguage(lang);
  return function translate(value) {
    const key = value.trim();
    if (!key || ['−','+','1×','CSV'].includes(key)) return value;
    const suffix = ' | Randomly Pick';
    const title = key.endsWith(suffix);
    const match = title ? key.slice(0,-suffix.length) : key;
    const answer = dict.get(match) ?? tr(match);
    if (answer === match && !dict.has(match)) throw new Error('Missing ' + lang + ' translation for ' + key);
    const escaped = answer.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
    return value.replace(key,()=>escaped+(title ? suffix : ''));
  };
}

const guideLabels={"ko":"가이드","en":"Guides","ja":"ガイド","zh-cn":"指南","zh-tw":"指南","es":"Guías","fr":"Guides","de":"Anleitungen","pt-br":"Guias","hi":"गाइड","ar":"أدلة","ru":"Инструкции","id":"Panduan","tr":"Rehberler","it":"Guide","vi":"Hướng dẫn","th":"คู่มือ","nl":"Uitleg"};
const {FOOTER_LABELS}=require('./legal-shared');
const publisherMeta='<meta name="google-adsense-account" content="ca-pub-1010168647313500">';
const loader='<script defer src="/assets/js/third-party-loader.js"></script>';
function attachAds(html,lang){
  const navigation=['about','guides','privacy','terms','contact'].map(k=>'<a id="footer-'+k+'" href="'+prefix(lang)+k+'/">'+(FOOTER_LABELS[lang][k]||guideLabels[lang])+'</a>').join('');
  const footer='<footer class="party-footer">'+navigation+'</footer>';
  const tr=lang==='en'?s=>s:lang==='ko'?null:staticCopy(lang);
  const labels=lang==='ko'
    ? {bus:'막차 타기',market:'야시장',wheel:'룰렛으로 돌아가기',games:'미니게임'}
    : {bus:tr('Last Bus'),market:tr('Night Market'),wheel:tr('Back to the wheel'),games:tr('Mini games')};
  if(!html.includes('<!--party-guide-->'))throw new Error('Party guide slot not found for '+lang);
  html=html.replace('<!--party-guide-->',()=>renderGuide(lang,prefix(lang),labels));
  return html.replace(/<html lang="[^"]+">/,tag=>tag.slice(0,-1)+' data-third-party="ads">')
    .replace('<head>','<head>\n'+publisherMeta+'\n'+loader)
    .replace('</main>', '</main>'+footer);
}
const {links:drawLinks,stripLinks,version}=require('./build-search-pages');
function source(lang){
  return require('./marble-panel').clean(stripLinks(fs.readFileSync(file(lang),'utf8'))).replace(/\r\n/g,'\n').replace(' data-third-party="ads"','')
    .replace(publisherMeta+'\n','').replace(/<script defer src="\/assets\/js\/third-party-loader\.js(?:\?v=[a-f0-9]+)?"><\/script>\n/,'')
    .replace(/<section class="party-notes"[^>]*>[\s\S]*?<\/section>(?:\s*<div class="party-reading">[\s\S]*?<\/div>)?/,'<!--party-guide-->')
    .replace(/<footer class="party-footer">.*?<\/footer>/,'');
}
const template = source('en');
const pages = new Map([['en',withAlternates(template)],['ko',withAlternates(source('ko'))]]);
for (const lang of locales.slice(2)) {
  const translate = staticCopy(lang);
  let page = template.replace('<html lang="en">','<html lang="'+lang+'">')
    .replaceAll(url('en'),url(lang))
    .replaceAll('href="/en/','href="'+prefix(lang))
    .replace(/(<title>)([^<]+)(<\/title>)/g,(_,head,txt,end)=>head+translate(txt)+end)
    .replace(/(<meta (?:name="description"|property="og:(?:title|description)") content=")([^"]+)"/g,(_,head,txt)=>head+translate(txt)+'"')
    .replace(/((?:aria-label|placeholder)=")([^"]+)"/g,(_,head,txt)=>head+translate(txt)+'"')
    .replace(/<main>([\s\S]*?)<\/main>/,part => part.replace(/>([^<>]+)</g,(_,txt)=>'>'+translate(txt)+'<'));
  if (lang === 'ar') page = page.replace('<main>','<main dir="rtl">').replace('<canvas ','<canvas dir="ltr" ');
  pages.set(lang,withAlternates(page));
}
const check = process.argv.includes('--check');
let changed=0;
for (const [lang,original] of pages) {
  const report=require('./party-report').addReport(require('./column-dialog').columnPrompt(drawLinks(attachAds(original,lang),lang),lang),lang);
  // Translate the structured trail as well as the visible heading when this
  // generator runs independently of build-search-pages.
  const html=require('./local-search').enrich(version(report));
  const target = file(lang);
  if (fs.existsSync(target) && fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n') === html) continue;
  changed++;
  if (check) { console.error('Stale party HTML for ' + lang); process.exitCode=1; }
  else { fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html); }
}
console.log('Party pages checked', pages.size, 'changes', changed);

