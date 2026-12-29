/* The wheel uses the same participants, rendering and draw state in every locale. */
(() => {
  'use strict';
  const {lang, icon, base, names: toolNames} = window.RPick;
  const $ = id=>document.getElementById(id);
  const copy=JSON.parse($('rp-copy').textContent);
  const actionsCopy=JSON.parse($('wheel-actions-copy').textContent);
  const labels={
    ko:'민준 서연 지훈 하윤 도윤 수아 예준 지우|이름이나 항목 추가|추가|여러 개 입력|섞기|추첨 설정|색상 변경|전체 삭제|닫기|예시 명단|명단 편집|한 장 제외|한 번 더|이 명단으로 팀 나누기|명단을 모두 지울까요?|돌리는 중|예시 불러오기|항목 삭제|명단을 붙여넣으세요|추첨 완료|남은 응모권 {count}장|같은 이름이 또 뽑힐 수 있어요.|당첨 내역 보기',
    en:'Alex Mia Jamie Noah Luna Kai Ella Max|Add a name or choice|Add|Bulk edit|Shuffle|Settings|Change colors|Clear all|Close|Sample list|Edit entries|Remove one entry|Spin again|Use this list for teams|Clear all entries?|Spinning|Try a sample|Delete entry|Paste a list|Draw complete|Entries left · {count}|This name can win again.|View draw history',
    ja:'太郎 花子 健太 美咲 翔太 葵 大輝 結衣|名前や項目を追加|追加|一括入力|シャッフル|抽選設定|配色変更|全て削除|閉じる|サンプル|リスト編集|1口除外|もう一度|チーム分けに使う|全て削除しますか？|抽選中|例を使う|項目を削除|リストを貼り付け|抽選終了|残り{count}口|同じ名前が再び当たることがあります。|当選履歴を見る',
    'zh-cn':'小明 小雨 小杰 小雅 小林 小楠 小宇 小梦|添加姓名或选项|添加|批量输入|打乱|抽奖设置|配色|全部清空|关闭|示例|编辑名单|移除一次机会|再抽一次|用此名单分组|清空名单？|抽奖中|加载示例|删除|粘贴名单|抽奖结束|剩余 {count} 次机会|这个名字还能再次中奖。|查看中奖记录',
    'zh-tw':'小明 小雨 小傑 小雅 小林 小楠 小宇 小夢|加入姓名或選項|加入|批次輸入|打亂|抽獎設定|配色|全部清空|關閉|範例|編輯名單|移除一次機會|再抽一次|用此名單分組|清空名單？|抽獎中|載入範例|刪除|貼上名單|抽獎結束|剩餘 {count} 次機會|這個名字還能再次中獎。|查看中獎紀錄',
    es:'Ana Leo Hugo Zoe Lucas Alma Alex Mia|Añadir una opción|Añadir|Editar lista|Mezclar|Opciones|Colores|Borrar todo|Cerrar|Ejemplo|Editar|Quitar una participación|Girar de nuevo|Formar equipos|¿Borrar la lista?|Girando|Ejemplo|Eliminar|Pegar lista|Sorteo terminado|Participaciones restantes · {count}|Este nombre puede volver a salir.|Ver historial',
    fr:'Ana Léo Hugo Zoé Lucas Alma Alex Mia|Ajouter un nom|Ajouter|Modifier|Mélanger|Réglages|Couleurs|Tout effacer|Fermer|Exemple|Modifier|Retirer une participation|Relancer|Former des équipes|Effacer la liste ?|En cours|Exemple|Supprimer|Coller une liste|Tirage terminé|Participations restantes · {count}|Ce nom peut gagner à nouveau.|Voir l’historique',
    de:'Anna Leo Hugo Zoe Lukas Emil Alex Mia|Namen hinzufügen|Hinzufügen|Liste ändern|Mischen|Optionen|Farben|Alle löschen|Schließen|Beispiel|Bearbeiten|Ein Los entfernen|Erneut drehen|Teams bilden|Liste löschen?|Drehen|Beispiel|Löschen|Liste einfügen|Ziehung beendet|Übrige Lose · {count}|Dieser Name kann erneut gewinnen.|Verlauf ansehen',
    'pt-br':'Ana Leo Hugo Zoe Lucas Alma Alex Mia|Adicionar nome|Adicionar|Editar lista|Embaralhar|Opções|Cores|Limpar|Fechar|Exemplo|Editar|Retirar uma chance|Girar de novo|Formar times|Limpar lista?|Girando|Exemplo|Excluir|Colar lista|Sorteio concluído|Chances restantes · {count}|Este nome pode sair de novo.|Ver histórico',
    it:'Anna Leo Ugo Zoe Luca Alma Alex Mia|Aggiungi nome|Aggiungi|Modifica|Mescola|Opzioni|Colori|Cancella|Chiudi|Esempio|Modifica|Togli una partecipazione|Gira ancora|Crea squadre|Cancellare tutto?|In corso|Esempio|Elimina|Incolla elenco|Estrazione conclusa|Partecipazioni rimaste · {count}|Questo nome può uscire di nuovo.|Vedi cronologia',
    ru:'Аня Лев Ира Олег Макс Даша Маша Юра|Добавить имя|Добавить|Весь список|Перемешать|Настройки|Цвета|Очистить|Закрыть|Пример|Изменить|Убрать один билет|Ещё раз|Разделить на команды|Очистить список?|Вращение|Пример|Удалить|Вставить список|Розыгрыш завершён|Осталось билетов · {count}|Это имя может выпасть снова.|Показать результаты',
    ar:'سارة علي نور كريم عمر ليلى آدم مريم|أضف اسماً|إضافة|تعديل القائمة|خلط|الإعدادات|الألوان|مسح الكل|إغلاق|مثال|تعديل|حذف فرصة واحدة|مرة أخرى|إنشاء فرق|مسح القائمة؟|جارٍ الدوران|مثال|حذف|الصق القائمة|اكتمل السحب|الفرص المتبقية · {count}|قد يفوز هذا الاسم مجددًا.|عرض سجل السحب',
    hi:'आरव सिया रवि मीरा रोहन रिया राज काव्या|नाम जोड़ें|जोड़ें|सूची बदलें|मिलाएँ|सेटिंग|रंग|साफ़ करें|बंद करें|उदाहरण|बदलें|एक पर्ची हटाएँ|फिर घुमाएँ|टीमें बनाएँ|सूची हटाएँ?|घूम रहा है|उदाहरण|हटाएँ|सूची डालें|ड्रॉ पूरा हुआ|बची पर्चियाँ · {count}|यह नाम फिर जीत सकता है।|पिछले नतीजे देखें',
    tr:'Ada Efe Ela Can Mert Ece Ali Oya|Ad ekle|Ekle|Düzenle|Karıştır|Ayarlar|Renkler|Temizle|Kapat|Örnek|Düzenle|Bir hakkı sil|Tekrar çevir|Takım oluştur|Liste silinsin mi?|Dönüyor|Örnek|Sil|Listeyi yapıştır|Çekiliş bitti|Kalan hak · {count}|Bu ad tekrar kazanabilir.|Geçmişi gör',
    id:'Ari Citra Bima Dewi Eko Fitri Adi Ayu|Tambah nama|Tambah|Edit daftar|Acak|Pengaturan|Warna|Hapus semua|Tutup|Contoh|Edit|Hapus satu entri|Putar lagi|Buat tim|Hapus daftar?|Berputar|Contoh|Hapus|Tempel daftar|Undian selesai|Sisa entri · {count}|Nama ini bisa menang lagi.|Lihat riwayat',
    vi:'An Hà Minh Mai Hùng Lan Nam Vy|Thêm tên|Thêm|Sửa danh sách|Trộn|Cài đặt|Màu|Xóa hết|Đóng|Ví dụ|Sửa|Bỏ một lượt|Quay tiếp|Chia đội|Xóa danh sách?|Đang quay|Ví dụ|Xóa|Dán danh sách|Đã quay xong|Còn {count} lượt|Tên này có thể trúng lại.|Xem lịch sử',
    th:'พลอย ต้น แก้ว มิน เมย์ นนท์ ปอ ฟ้า|เพิ่มชื่อ|เพิ่ม|แก้ไขรายชื่อ|สลับ|ตั้งค่า|สี|ล้างทั้งหมด|ปิด|ตัวอย่าง|แก้ไข|ลบหนึ่งสิทธิ์|หมุนอีกครั้ง|แบ่งทีม|ล้างรายชื่อ?|กำลังหมุน|ตัวอย่าง|ลบ|วางรายชื่อ|จับรางวัลเสร็จแล้ว|เหลือ {count} สิทธิ์|ชื่อนี้มีโอกาสชนะอีก|ดูประวัติการจับรางวัล',
    nl:'Anna Leo Hugo Zoë Lucas Emma Alex Mia|Naam toevoegen|Toevoegen|Lijst bewerken|Schudden|Instellingen|Kleuren|Wissen|Sluiten|Voorbeeld|Bewerken|Eén lot weghalen|Opnieuw|Teams maken|Lijst wissen?|Draaien|Voorbeeld|Verwijderen|Plak de lijst|Trekking voltooid|Loten over · {count}|Deze naam kan opnieuw winnen.|Geschiedenis bekijken'
  };
  const [timeLabel,storageError]={"ko":["시각","저장 공간이 차단되어 있어요. 명단을 복사해 주세요."],"en":["Time","Storage unavailable. Please copy the list."],"ja":["時刻","保存できません。名簿をコピーしてください。"],"zh-cn":["时间","无法保存，请复制名单。"],"zh-tw":["時間","無法儲存，請複製名單。"],"es":["Hora","No se pudo guardar. Copia la lista."],"fr":["Heure","Stockage indisponible. Copiez la liste."],"de":["Uhrzeit","Speichern nicht möglich. Liste kopieren."],"pt-br":["Hora","Não foi possível salvar. Copie a lista."],"hi":["समय","सहेज नहीं सके। सूची कॉपी करें।"],"ar":["الوقت","تعذّر الحفظ. انسخ القائمة."],"ru":["Время","Сохранение недоступно. Скопируйте список."],"id":["Waktu","Gagal menyimpan. Salin daftar."],"tr":["Saat","Kaydedilemedi. Listeyi kopyalayın."],"it":["Ora","Salvataggio non disponibile. Copia la lista."],"vi":["Thời gian","Không lưu được. Hãy sao chép danh sách."],"th":["เวลา","บันทึกไม่ได้ โปรดคัดลอกรายชื่อ"],"nl":["Tijd","Opslaan mislukt. Kopieer de lijst."]}[lang];
  const L=labels[lang].split('|');
  const purpose=window.RPWheelLibrary?.terms;
  if(purpose)L[11]=purpose[2];
  const [completeLabel,remainingLabel,repeatLabel,historyLabel]=L.slice(19);
  // Index zero is the unpainted, high-contrast wheel. Keep color themes opt-in.
  const palettes=[
    ['#f6f8fb','#dce2eb','#e8edf4'],
    ['#766bfa','#ffa98a','#ffda69','#79dfbd','#7ab9ff','#c3a0fa','#ff95b6','#9be0ef'],
    ['#84d9cd','#8da8ff','#94e3f0','#bfa4f6','#89d7b7','#accbfc','#91c7ce','#a5eddb'],
    ['#ff939e','#ffcf77','#ffa990','#f7a6dd','#ffe299','#ff957f','#ffc1ae','#f987b3'],
    ['#e4e6fc','#bfbbfe','#d3dbff','#a7b3f4','#d5cff7','#abb9ff','#e7deff','#d0c6fb']
  ];
  const app=$('roulette');
  const say=(n,size)=>icon(n,size||18);
  const tool=(id,ico,label)=>'<button class="rp-plain" id="'+id+'" type="button" aria-label="'+label+'" title="'+label+'">'+say(ico)+'<span>'+label+'</span></button>';
  const close='<button type="button" class="rp-close" data-close aria-label="'+L[8]+'">'+say('x')+'</button>';
  const opt=(name,label,checked)=>'<label class="rp-option"><span>'+label+'</span><input type="checkbox" role="switch" id="'+name+'" '+(checked?'checked':'')+'></label>';
  const ko=lang==='ko';
  const [oddsTitle,searchName,nameTitle,ticketsTitle,chanceTitle,noNames,moreNames,tapHint,repeatOnly,listedTimes]=copy.odds;
  const [peopleLabel,ticketLabel]={
   "ko": ["이름","응모권"],
   "en": ["Names","Tickets"],
   "ja": ["名前","口数"],
   "zh-cn": ["姓名","票数"],
   "zh-tw": ["姓名","票數"],
   "es": ["Nombres","Boletos"],
   "fr": ["Noms","Billets"],
   "de": ["Namen","Lose"],
   "pt-br": ["Nomes","Bilhetes"],
   "it": ["Nomi","Biglietti"],
   "nl": ["Namen","Loten"],
   "ru": ["Имена","Билеты"],
   "tr": ["İsim","Bilet"],
   "id": ["Nama","Tiket"],
   "vi": ["Tên","Số vé"],
   "ar": ["الأسماء","التذاكر"],
   "hi": ["नाम","टिकट"],
   "th": ["ชื่อ","สิทธิ์"]
  }[lang];
  // A row can be a ticket, whereas a sector represents one distinct name.
  // For food, countries etc. use the local heading for items instead of names.
  const entryLabel=purpose&&copy.odds[2]===purpose[0]?purpose[0]:peopleLabel;
  function entrySummary(distinct,tickets){
    if(distinct===tickets)return renderString(copy.count,'count',tickets.toLocaleString(lang));
    return entryLabel+' '+distinct.toLocaleString(lang)+' · '+ticketLabel+' '+tickets.toLocaleString(lang);
  }
  app.innerHTML=
    '<div class="rp-stage" data-clarity-mask="true" id="roulette-center">'+
    '<div class="rp-disc"><div class="rp-pointer" aria-hidden="true"><svg viewBox="0 0 48 52"><path d="M5 6 Q3 1 9 3 L22 9 Q24 10 26 9 L39 3 Q45 1 43 6 L27 46 Q24 52 21 46 Z" fill="currentColor" stroke="white" stroke-width="2.5"/></svg></div>'+
    '<div id="wheel-shadow"><canvas id="wheel" width="1280" height="1280"></canvas></div>'+
    '<button id="spin-button" class="rp-spin" type="button"><span>'+(ko?'시작':lang==='ja'?'回す':lang==='en'?'Spin':copy.spinButtonLabel)+'</span></button><div id="confetti-layer" aria-hidden="true"></div></div>'+
    '<div class="rp-stage-bar"><bdi id="rp-active-prize"></bdi>'+tool('rp-palette','palette',L[6])+'<button type="button" id="rp-series-open" aria-haspopup="dialog" aria-label="'+copy.series.title+'" title="'+copy.series.title+'">'+say('list',17)+'<span>'+copy.series.title+'</span></button><bdi id="rp-pointer-name" data-clarity-mask="true" aria-hidden="true"></bdi><p id="winner-banner" dir="auto" tabindex="-1" role="status" aria-live="polite"></p>'+tool('rp-shuffle','shuffle',L[4])+'<button id="rp-stop" type="button">'+copy.series.stop+'</button></div></div>'+
    '<section class="rp-editor" data-clarity-mask="true" id="roulette-controls" aria-labelledby="rp-list-title">'+
    '<div class="rp-card-head"><h2><span id="rp-list-title">'+say('users-round')+(ko&&!purpose?'명단 입력':copy.rosterTitle)+'</span><button id="rp-inspect" type="button" aria-haspopup="dialog" title="'+oddsTitle+'" disabled><span id="rp-distinct" hidden></span><b id="participant-count" aria-live="polite"></b>'+say('chevron-down',14)+'</button></h2><button id="reset-list" type="button">'+say('trash-2',15)+(ko?'초기화':L[7])+'</button></div>'+
    '<div id="roster-card"><div id="rp-import"><span role="status"><button type="button" id="rp-repeats" aria-haspopup="dialog" hidden></button></span><button type="button" hidden id="rp-restore-list">'+say('rotate-ccw',15)+copy.series.restore+'</button><button type="button" id="rp-sample">'+(ko?'예시 넣기':L[16])+'</button></div><textarea id="participant-list" spellcheck="false" autocomplete="off" aria-labelledby="rp-list-title" data-clarity-mask="true"></textarea><p id="rp-list-error" hidden></p><span id="rp-slice-hint" hidden>'+tapHint+'</span></div>'+
    '<div id="rp-settings">'+opt('allow-duplicates',ko?'중복 참여':copy.allowDuplicatesLabel,true)+opt('auto-exclude',copy.autoExcludeLabel,false)+opt('sound-toggle',ko?'효과음 재생':copy.soundLabel,true)+
    '<label class="rp-option" for="spin-duration">'+copy.durationLabel+'<b id="spin-duration-label"></b></label><input id="spin-duration" type="range" min="2" max="10" value="4"></div></section>'+
    '<section id="history-card" class="rp-editor" aria-labelledby="rp-history-title" data-clarity-mask="true"><div class="rp-card-head"><h2 id="rp-history-title">'+say('history')+copy.historyTitle+'<b id="rp-wins"></b></h2><button id="export-history" type="button">'+say('download',16)+(ko?'엑셀 저장':copy.exportLabel)+'</button></div><div id="history-list" data-clarity-mask="true"></div></section>'+
    '<div id="rp-bridge"><button type="button" id="rp-to-party">'+say('party-popper',17)+'<span>'+(ko?'게임으로 뽑기':toolNames[2])+'</span>'+say('arrow-right',16)+'</button><button type="button" id="rp-to-teams">'+say('users-round',17)+'<span>'+L[13]+'</span>'+say('arrow-right',16)+'</button></div>'+
    '<dialog id="rp-odds" aria-labelledby="rp-odds-title" data-clarity-mask="true">'+
    '<div class="rp-dialog-top"><h2 id="rp-odds-title">'+oddsTitle+'</h2>'+close+'</div>'+
    '<input type="search" id="rp-name-search" autocomplete="off" spellcheck="false" placeholder="'+searchName+'" aria-label="'+searchName+'">'+
    '<label id="rp-duplicates-filter" hidden><input type="checkbox" id="rp-only-repeated">'+repeatOnly+'</label>'+
    '<div id="rp-odds-scroll" tabindex="0"><table aria-labelledby="rp-odds-title"><thead><tr><th scope="col">'+nameTitle+'</th><th scope="col">'+ticketsTitle+'</th><th scope="col">'+chanceTitle+'</th></tr></thead><tbody id="rp-matches"></tbody></table>'+
    '<p role="status" id="rp-no-names" hidden>'+noNames+'</p><button id="rp-more-names" type="button" hidden>'+moreNames+'</button></div>'+
    '<button id="rp-edit-weights" type="button" hidden></button><p role="status" id="rp-edit-weights-error" hidden></p></dialog>'+
    '<dialog id="rp-leave-weights" aria-labelledby="rp-leave-name" aria-describedby="rp-leave-detail">'+
    '<h2 id="rp-leave-name"></h2><p id="rp-leave-detail"></p><form method="dialog"><button value="cancel" autofocus></button><button value="go" class="rp-primary"></button></form></dialog>'+
    '<dialog id="rp-series-setup" aria-labelledby="rp-setup-title" aria-describedby="rp-rule">'+
    '<div class="rp-dialog-top"><h2 id="rp-setup-title">'+copy.series.title+'</h2>'+close+'</div>'+
    '<form id="rp-series-form"><label for="rp-series-count">'+copy.series.count+' <small id="rp-series-limit" dir="ltr"></small></label>'+
    '<div class="rp-number"><button type="button" id="rp-series-minus" aria-label="'+copy.series.count+' −1">−</button>'+
    '<input type="number" inputmode="numeric" step="1" required min="1" id="rp-series-count" aria-describedby="rp-series-limit rp-count-note rp-rule">'+
    '<button type="button" id="rp-series-plus" aria-label="'+copy.series.count+' +1">+</button></div>'+
    '<div id="rp-count-help"><span id="rp-count-note" role="status" aria-atomic="true"></span>'+
    '<button type="button" id="rp-count-fix" aria-controls="rp-series-count" hidden></button></div>'+
    '<label id="rp-step-option"><input type="checkbox" id="rp-step-mode"><span>'+copy.series.pause+'</span></label>'+
    '<p id="rp-rule">'+copy.series.rule+'</p>'+
    '<button class="rp-primary" type="submit" id="rp-series-start">'+copy.spinButtonLabel+'</button></form></dialog>'+
    '<dialog id="rp-step" aria-labelledby="rp-step-winner" aria-describedby="rp-step-position" data-clarity-mask="true">'+
    '<p id="rp-step-position" dir="ltr"></p><h2 id="rp-step-winner" dir="auto"></h2>'+
    '<button type="button" id="rp-step-next" class="rp-primary">'+copy.series.next+'</button>'+
    '<button type="button" id="rp-step-finish">'+copy.series.finish+'</button></dialog>'+
    '<dialog id="rp-series-report" aria-labelledby="rp-report-title" aria-describedby="rp-series-total" data-clarity-mask="true">'+
    '<div class="rp-dialog-top"><h2 id="rp-report-title">'+copy.historyTitle+' <small id="rp-series-total" dir="ltr"></small></h2>'+close+'</div>'+
    '<ol id="rp-series-list" tabindex="0" aria-label="'+copy.historyTitle+'"></ol>'+
    '<button type="button" id="rp-resume-series" class="rp-primary" hidden></button><div class="rp-series-actions"><button type="button" id="rp-copy-series"></button>'+
    '<button type="button" class="rp-primary" id="rp-series-excel">'+say('download',18)+copy.series.excel+'</button></div>'+
    '<p role="alert" id="rp-series-error" hidden></p><button type="button" id="rp-series-restore">'+say('rotate-ccw',16)+copy.series.restore+'</button></dialog>'+
    '<dialog id="rp-record-detail" aria-labelledby="rp-record-heading" aria-describedby="rp-record-name" data-clarity-mask="true">'+
    '<div class="rp-dialog-top"><h2 id="rp-record-heading"></h2>'+close+'</div><time></time>'+
    '<p id="rp-record-name" dir="auto" tabindex="0"></p><button id="rp-copy-record" type="button"></button></dialog>'+
    '<dialog id="rp-award" aria-labelledby="rp-result" aria-describedby="rp-round"><div class="rp-dialog-top">'+close+'</div><div id="rp-award-effects" aria-hidden="true"></div><div class="rp-medal">'+say('trophy',38)+'</div><h2 id="rp-result" data-clarity-mask="true"></h2>'+
    '<p id="rp-round"></p><div class="rp-result-tools"><button id="rp-remove" type="button">'+L[11]+'</button><button type="button" id="rp-again" class="rp-primary">'+L[12]+'</button>'+
    '<button type="button" id="rp-finish" class="rp-primary" hidden>'+historyLabel+'</button></div><button type="button" id="rp-remove-same" hidden></button></dialog>';
  const text=$('participant-list'), sound=$('sound-toggle'), dup=$('allow-duplicates'), exclude=$('auto-exclude');
  // Match keyboard order to the first task. Keep the same inputs on rotation.
  const editor=$('roulette-controls'),stage=$('roulette-center'),settings=$('rp-settings');
  const compact=matchMedia('(max-width:630px)');
  const exclusionRow=$('auto-exclude').closest('label'),exclusionText=exclusionRow.querySelector('span');
  function arrange(){
    const focus=document.activeElement;
    const keepFocus=settings.contains(focus)||exclusionRow.contains(focus);
    if(compact.matches){
      // The rule for the next draw belongs beside the mobile roster.
      if(exclusionRow.parentElement!==editor)editor.append(exclusionRow);
      (slot.isConnected?slot:stage).after(settings);
      settings.prepend($('rp-slice-hint'));
      settings.setAttribute('role','group');
      settings.setAttribute('aria-label',L[5]);
    }else{
      settings.removeAttribute('role');settings.removeAttribute('aria-label');
      editor.append(settings);
      $('roster-card').append($('rp-slice-hint'));
      if(exclusionRow.parentElement!==settings)$('allow-duplicates').closest('label').after(exclusionRow);
    }
    if(keepFocus&&document.activeElement!==focus)focus.focus({preventScroll:true});
  }
  stage.before(editor);
  // Reuse the live wheel. A second canvas could disagree with the pointer,
  // duplicate a spin or lose a pending exclusion on the way back.
  const projector=document.createElement('dialog'),slot=document.createComment('wheel');
  const enlarge=document.createElement('button'),leave=document.createElement('button');
  projector.id='rp-wheel-view';
  projector.setAttribute('aria-label',copy.enlarge);
  const zoomIcon='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">'+
    '<circle cx="10" cy="10" r="7.2"/><path d="m15.2 15.2 6 6M10 6.8v6.4M6.8 10h6.4"/></svg>';
  for(const [button,id,label,icon] of [[enlarge,'rp-zoom',copy.enlarge,zoomIcon],[leave,'rp-zoom-exit',L[8],say('x',20)]]){
    button.type='button';button.id=id;button.title=label;
    button.setAttribute('aria-label',label);button.innerHTML=icon;
  }
  enlarge.setAttribute('aria-haspopup','dialog');
  enlarge.setAttribute('aria-controls',projector.id);
  stage.append(enlarge);projector.append(leave);app.append(projector);
  function returnWheel(){
    if(!slot.isConnected)return;
    slot.replaceWith(stage);arrange();draw();
  }
  function dismissView(){
    if(projector.open)projector.close();
    returnWheel();
  }
  enlarge.onclick=()=>{
    if(projector.open||state.busy||pendingAward||!state.entries.length)return;
    hidePeek();
    stage.before(slot);projector.append(stage);
    projector.showModal();draw();
    $('spin-button').focus({preventScroll:true});
  };
  leave.onclick=dismissView;
  projector.onclose=()=>{
    if(projector.open)return;
    returnWheel();
    if(document.activeElement===document.body||document.activeElement===leave){
      (state.entries.length?enlarge:text).focus({preventScroll:true});
    }
  };
  arrange();
  compact.addEventListener?.('change',arrange);
  // On a phone, use space in the existing scrolling toolbar for the
  // language suggestion. Keep the original switch and dismissal handlers.
  document.addEventListener('DOMContentLoaded',()=>{
    const hint=$('rp-language-hint'),header=document.querySelector('header.rp-header');
    const nav=header?.querySelector('.rp-main-nav');
    if(!hint||!nav)return;
    function placeHint(){
      if(!hint.isConnected)return;
      const focus=document.activeElement;
      if(compact.matches)nav.querySelector('a').after(hint);
      else if(hint.parentElement===nav)header.before(hint);
      if(hint.contains(focus)&&document.activeElement!==focus)focus.focus({preventScroll:true});
    }
    placeHint();
    compact.addEventListener?.('change',placeHint);
  });
  const spinLabel=$('spin-button').querySelector('span'), readyLabel=spinLabel.textContent;
  const canvas=$('wheel'),ctx=canvas.getContext('2d'), award=$('rp-award');
  const state={raw:[],entries:[],history:[],palette:0,busy:false,rotation:0,example:false};
  let hasSeriesDraft=false;
  if(lang==='ar')award.dir='rtl';
  let pendingAward=null,drawnRing;
  let filePanel,library;
  const collection=window.RPWheelLibrary;
  const sample=L[0].split(' ');
  // This drawing layer never becomes the roster, even for a fraction of a spin.
  const trialSlices=sample.map((name,start)=>({name,label:name,start,count:1}));
  const [tryLabel,tryTitle,tryNote,tryEnter,tryLead]=copy.trial;
  const subtitle=$('hero-subtitle'),regularLead=subtitle?.textContent;
  let trial=false;
  const renderString=(value,key,repl)=>value.replace('{'+key+'}',()=>String(repl));
  const paste=window.RPickPaste;
  const sayStatus=(message,kind='')=>{const el=$('winner-banner');el.textContent=message;el.dataset.tone=kind};
  // Preserve roster indices for exports and single-ticket removal. Only the
  // dial groups equal names, in order of first appearance.
  let sectors=[],ticketOrder=[];
  const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  function ringNames(names){
    // Only shorten the visible copy. Keep literal short names reserved so
    // an abbreviation cannot silently impersonate another entry.
    if(names.every(name=>name.length<=10))return names;
    const used=new Set(names);
    const parts=names.map(name=>name.length<=10?null:
      graphemes?Array.from(graphemes.segment(name),p=>p.segment):Array.from(name));
    const base=parts.map((p,i)=>{
      if(!p||p.length<=10)return names[i];
      // A final short word or bib number is more useful than a cut-off year.
      let length=1;
      while(length<4&&!/\s/u.test(p[p.length-length-1]))length++;
      return p.slice(0,9-length).join('').trimEnd()+'…'+p.slice(-length).join('');
    });
    const groups=new Map();
    base.forEach((label,i)=>{
      if(label===names[i])return;
      if(!groups.has(label))groups.set(label,[]);
      groups.get(label).push(i);
    });
    for(const [label,ids] of groups){
      if(ids.length===1&&!used.has(label)){used.add(label);continue}
      // Move the window to the first difference in a shared prefix.
      const ref=parts[ids[0]];
      let pivot=0;
      while(pivot<ref.length&&ids.every(i=>parts[i][pivot]===ref[pivot]))pivot++;
      for(const i of ids){
        const p=parts[i],start=Math.max(1,Math.min(p.length-9,pivot-3));
        let candidate='…'+p.slice(start,start+8).join('')+'…';
        // If even that collides, keep the literal name rather than inventing a suffix.
        if(used.has(candidate))candidate=names[i];
        base[i]=candidate;
        used.add(candidate);
      }
    }
    return base;
  }
  function groupDial(entries,unique,counts){
    if(unique){
      ticketOrder=entries.map((_,i)=>i);
      sectors=entries.map((name,start)=>({name,start,count:1}));
    }else{
      // Reserve each sector at the first occurrence. Fill its ticket slots
      // in original row order without allocating a list for every name.
      const next=new Map();
      sectors=[];ticketOrder=new Array(entries.length);
      let start=0;
      for(let i=0;i<entries.length;i++){
        const name=entries[i];
        let slot=next.get(name);
        if(slot===undefined){
          const count=counts.get(name);
          sectors.push({name,start,count});
          slot=start;start+=count;
        }
        ticketOrder[slot]=i;
        next.set(name,slot+1);
      }
    }
    if(sectors.length<=165){
      const labels=ringNames(sectors.map(s=>s.name));
      sectors.forEach((s,i)=>{s.label=labels[i]});
    }
  }
  function color(i){
    const pal=palettes[state.palette],last=i>0&&i===sectors.length-1;
    if(!state.palette)return pal[last&&i%2===0?2:i%2];
    return pal[last&&i%pal.length===0?3:i%pal.length];
  }
  function labelInk(hex){
    const [r,g,b]=hex.slice(1).match(/../g).map(pair=>{
      const v=parseInt(pair,16)/255;
      return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
    });
    const light=.2126*r+.7152*g+.0722*b;
    return light<.179?'#fff':light<.24?'#000':'#131c2d';
  }
  function drawDial(){
    // A continuous light face, with minute marks restricted to the unused outer edge.
    const wash=ctx.createLinearGradient(0,-640,0,640);
    wash.addColorStop(0,'#f5f7fa');wash.addColorStop(1,'#e8edf3');
    ctx.beginPath();ctx.arc(0,0,640,0,2*Math.PI);ctx.fillStyle=wash;ctx.fill();
    ctx.save();ctx.lineCap='round';
    for(let i=0;i<60;i++){
      const major=i%5===0;
      ctx.strokeStyle=major?'#8895a8':'#bbc5d2';ctx.lineWidth=major?5:3;
      ctx.beginPath();ctx.moveTo(0,major?592:606);ctx.lineTo(0,620);ctx.stroke();
      ctx.rotate(Math.PI/30);
    }
    ctx.restore();
  }
  // Space labels on a separate ring. Only the real sector centers determine
  // the pointer and odds. Average the two tightest circular layouts so a
  // crowded run expands equally in both directions, including across zero.
  function ringLayout(step,groups=sectors){
    const centers=groups.map(s=>(s.start+(s.count-1)/2)*step);
    const count=centers.length,turn=2*Math.PI;
    const gaps=centers.map((c,i)=>(centers[i+1]??(centers[0]+turn))-c);
    const minGap=Math.min(...gaps);
    const density=Math.max(0,Math.min(1,(count-16)/9));
    const radial=count>19||minGap<.23;
    const radius=radial?Math.round(435-52*density):502;
    const spacing=Math.min(turn/count,radial ? .16 : .26);
    const positions=centers.map((c,i)=>{
      if(minGap>=spacing)return c;
      let forward=0,backward=0;
      for(let j=1;j<count;j++){
        const prev=centers[(i-j+count)%count]-(j>i?turn:0);
        const next=centers[(i+j)%count]+(i+j>=count?turn:0);
        forward=Math.max(forward,prev+j*spacing-c);
        backward=Math.min(backward,next-j*spacing-c);
      }
      return c+(forward+backward)/2;
    });
    return {positions,radial,radius};
  }
  // Reserve the original and derived labels first. When last-column
  // numbers distinguish otherwise similar entries, keep the entire ID.
  function fitRingLabel(ctx,sector,width,reserved){
    const label=sector.label;
    const digits=sector.name.match(/\p{Nd}+$/u)?.[0];
    if(!digits||digits===sector.name)return label;
    const preserveID=digits.length<=10&&!label.endsWith(digits);
    if(!preserveID&&ctx.measureText(label).width<=width*1.15)return label;
    const prefix=sector.name.slice(0,-digits.length).trimEnd();
    const parts=graphemes?Array.from(graphemes.segment(prefix),p=>p.segment):Array.from(prefix);
    if(!preserveID&&parts.length+digits.length<=5)return label;
    let best=preserveID?sector.name:label;
    for(let length=Math.min(6,parts.length-1);length>0;length--){
      const candidate=parts.slice(0,length).join('').trimEnd()+'…'+digits;
      if(reserved.has(candidate))continue;
      const measured=ctx.measureText(candidate).width;
      if(measured<ctx.measureText(best).width)best=candidate;
      if(measured<=width*1.1)break;
    }
    reserved.add(best);
    return best;
  }
  // In dense fields individual names no longer fit. Index marks refer
  // to clockwise groups, just like the previous/next controls, not tickets.
  function dialMarks(groups,step){
    const turn=2*Math.PI,marks=[];
    const wanted=groups.length/10;
    const unit=10**Math.floor(Math.log10(wanted));
    const stride=Math.max(2,Math.round(wanted/unit)*unit);
    for(let i=0;i<groups.length;i=i===0?stride-1:i+stride){
      const group=groups[i],angle=(group.start+(group.count-1)/2)*step;
      if(marks.length&&(angle-marks.at(-1).angle<.42||turn-angle+marks[0].angle<.42))continue;
      marks.push({angle,index:i});
    }
    return marks;
  }
  function drawScale(ring){
    const turn=2*Math.PI;
    ctx.save();
    ctx.lineCap='round';
    for(let i=0;i<60;i++){
      ctx.strokeStyle='#a4afbf';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(0,-507);ctx.lineTo(0,-516);ctx.stroke();
      ctx.rotate(turn/60);
    }
    ctx.font='630 44px "Pretendard Variable",system-ui,sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='ltr';
    for(const {angle,index} of ring.marks){
      ctx.save();ctx.rotate(angle);
      ctx.strokeStyle='#344b6824';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(0,-182);ctx.lineTo(0,-479);ctx.stroke();
      ctx.beginPath();ctx.arc(0,-474,index?6:10,0,turn);ctx.fillStyle=index?'#657b94':'#18283c';ctx.fill();
      ctx.strokeStyle='#33465f';ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(0,-501);ctx.lineTo(0,-528);ctx.stroke();
      ctx.translate(0,-563);
      if(Math.cos(angle+state.rotation*Math.PI/180)<0)ctx.rotate(Math.PI);
      ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='#ffffffd9';
      ctx.strokeText('#'+(index+1),0,0,176);
      ctx.fillStyle='#18283c';ctx.fillText('#'+(index+1),0,0,176);
      ctx.restore();
    }
    ctx.restore();
  }
  function draw(){
    hidePeek();

    const face=trial?trialSlices:sectors;
    const n=trial?sample.length:state.entries.length, pieces=face.length||(state.palette?8:0), a=2*Math.PI/(n||pieces||1);
    ctx.clearRect(0,0,1280,1280);ctx.save();ctx.translate(640,640);
    if(!pieces)drawDial();
    const showNames=n>0&&pieces<=165;
    stage.classList.toggle('rp-packed',!!n&&pieces>=24);
    const reserved=showNames?new Set(face.flatMap(s=>[s.name,s.label])):null;
    // Keep short mobile labels near 12 CSS pixels, without enlarging
    // the disc or changing the desktop face. The arc still limits width.
    // Dense wheels use the index scale and never paint individual labels.
    // Reading a width here would synchronously lay out the entire new roster.
    const faceWidth=showNames?canvas.clientWidth:0;
    const cap=!showNames?0:purpose&&pieces<5?60:innerWidth<=830?Math.min(68,Math.max(48,Math.round(15360/(faceWidth||300)))):43;
    const ring=showNames?ringLayout(a,face):n?{radius:493,marks:dialMarks(sectors,a)}:{radius:639};
    // On small screens a visible outer label can still be too small to read.
    const labelPixels=showNames?1.42*(ring.radius+20)*Math.tan(Math.PI/Math.max(4,pieces))*faceWidth/1280:0;
    $('rp-slice-hint').hidden=!n||showNames&&labelPixels>=8;
    const stagger=showNames&&pieces>=48;
    if(stagger)ring.radius=344;
    if(showNames)ring.labels=[];
    drawnRing=ring;
    // The rim is part of each sector. Label spacing never changes the paint radius.
    const {radial,radius}=ring,edge=639;
    const swatch=collection?.colors;
    // No prompt layout for personal names, uneven wedges or shortened labels.
    const clues=collection?.prompts&&window.RPWheelPrompt&&showNames&&pieces===n&&pieces<=12&&
      face.every(s=>collection.prompts.has(s.name));
    const fill=i=>swatch&&Object.hasOwn(swatch,face[i]?.name)?swatch[face[i].name]:color(i);
    const rotation=-Math.PI/2-a/2;
    // Render a continuous base where several tickets share a canvas pixel.
    // Retain wider repeated-name wedges and exact ticket hit testing.
    const dense=ring.marks&&a*radius<1;
    if(dense){
      ctx.fillStyle=['#e7edf5','#e2e0fc','#d1e7ef','#ffe0cd','#dadcf9'][state.palette];
      ctx.beginPath();ctx.arc(0,0,edge,0,2*Math.PI);ctx.fill();
    }
    for(let i=0;i<pieces;i++){
      const start=rotation+(face[i]?.start??i)*a;
      const span=(face[i]?.count??1)*a;
      if(dense&&span*radius<1)continue;
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,edge,start,start+span);ctx.closePath();
      ctx.fillStyle=fill(i);ctx.fill();
      if(pieces<=140&&pieces!==1){ctx.lineWidth=pieces<25?4:1.7;ctx.strokeStyle='#fff';ctx.stroke()}
    }
    if(ring.marks)drawScale(ring);
    else for(let i=0;i<pieces;i++){
      const sector=face[i];
      const center=sector?(sector.start+(sector.count-1)/2)*a:i*a;
      ctx.save();ctx.rotate(-Math.PI/2+center);
      if(clues){
        window.RPWheelPrompt(ctx,sector.name,a,center+state.rotation*Math.PI/180,labelInk(fill(i)));
        ctx.restore();continue;
      }
      if(pieces<45){
        ctx.beginPath();ctx.arc(radius-28,0,state.palette?8:6,0,Math.PI*2);
        ctx.fillStyle=state.palette?'#ffffffd9':'#95a1b2';ctx.fill();
      }
      if(showNames){
        const direction=ring.positions[i],offset=direction-center;
        const angle=direction+state.rotation*Math.PI/180;
        const next=ring.positions[i+1]??(ring.positions[0]+2*Math.PI);
        const prev=ring.positions[i-1]??(ring.positions[pieces-1]-2*Math.PI);
        const half=Math.min((next-direction)/2,(direction-prev)/2,Math.PI/4);
        const maxWidth=stagger?119:radial?580-radius-20:Math.min(300,2*514*Math.tan(half)*.89);
        const outer=stagger&&i%2===1;
        const seam=pieces%2===1&&(i===0||i===pieces-1);
        const size=stagger?Math.min(43,Math.floor(1.46*(outer?490:360)*Math.tan(half*(seam?1:2)))):radial?Math.min(cap,Math.floor(1.42*(radius+20)*Math.tan(half))):cap;
        if(Math.abs(offset)>.001){
          // Connect a displaced label to the center of its ticket group.
          ctx.beginPath();ctx.moveTo(radius,0);
          const steps=Math.ceil(Math.abs(offset)*12);
          for(let j=1;j<=steps;j++){
            const t=j/steps,r=radius+16*t;
            ctx.lineTo(r*Math.cos(offset*t),r*Math.sin(offset*t));
          }
          ctx.strokeStyle='#8994a5';ctx.lineWidth=2;ctx.stroke();
          ctx.rotate(offset);
        }
        const displaced=Math.abs(offset)>.001;
        ctx.fillStyle=displaced?'#131c2d':labelInk(fill(i));ctx.font='650 '+size+'px "Pretendard Variable",sans-serif';
        ctx.textAlign='center';ctx.textBaseline='middle';
        const val=fitRingLabel(ctx,sector,maxWidth,reserved);
        if(size>56){
          const width=ctx.measureText(val).width;
          if(width>maxWidth*1.05){
            const fitted=Math.max(56,Math.floor(size*maxWidth/width));
            ctx.font='650 '+fitted+'px "Pretendard Variable",sans-serif';
          }
        }
        const distance=stagger?(outer?552:416):radial?radius+20+maxWidth/2:550;
        const width=Math.min(maxWidth,ctx.measureText(val).width);
        if(stagger)ring.labels.push({distance,width,half:half*(seam?1:2)});
        else ring.labels.push({distance,width:radial?width:size,half:Math.min(half,Math.atan2((radial?size:width)/2+5,distance))});
        ctx.translate(distance,0);
        if(radial){
          if(Math.sin(angle)<0)ctx.rotate(Math.PI);
        }else{
          ctx.rotate(Math.cos(angle)<0?-Math.PI/2:Math.PI/2);
        }
        if(displaced||sector.count*a*distance<(radial?size:width)+4){
          ctx.lineJoin='round';ctx.lineWidth=Math.max(2,size*.16);
          ctx.strokeStyle=ctx.fillStyle==='#ffffff'?'#111827cc':'#ffffffe6';
          ctx.strokeText(val,0,0,maxWidth);
        }
        ctx.fillText(val,0,0,maxWidth);
      }
      ctx.restore();
    }
    ctx.restore();
    canvas.setAttribute('aria-label',trial?L[9]+' · '+sample.join(', '):entrySummary(face.length,n));
  }
  const nextTools=window.RPWheelActions;
  let matched=null;
  const limitExport=document.createElement('input'),onlyMatches=document.createElement('label');
  limitExport.type='checkbox';limitExport.id='rp-matches-only';onlyMatches.className='rp-matches-only';
  onlyMatches.append(limitExport,document.createTextNode(copy.matchesOnly));
  let lastDraw=0;
  const exportRows=()=>matched&&limitExport.checked?matched.map(i=>state.history[i]):state.history;
  const exportCount=()=>matched&&limitExport.checked?matched.length:state.history.length;
  if(nextTools)nextTools.panel=nextTools.attach({state,base,readSource:()=>wheelIO.isPreset()?null:wheelIO.read(),exportRows,exportCount,notify:message=>sayStatus(message,'error'),blocked:storageError});
  const records=window.RPRecords?.attach($('history-list'),()=>exportRows().map(({name,time,draw,prize},i)=>[draw??i+1,name,time,prize||'',0]));
  const log=$('history-list'),back=document.createElement('button');
  // A result belongs to the exact history entry, even with equal names.
  // After exclusion the wheel is different, so only the announcement survives.
  let shownRecord=null;
  function showSingleWinner(entry,excluded){
    shownRecord={entry,excluded};
    const title=renderString(copy.winner,'name',entry.name);
    sayStatus(excluded&&!state.entries.length?completeLabel+' · '+title:title,'winner');
  }
  function restoreTurn(angle){
    const last=state.history.at(-1);
    if(!last)return;
    if(angle===null){
      if(beforeExclusions)showSingleWinner(last,true);
      return;
    }
    if(!state.entries.length||!Number.isFinite(angle)||angle<0||angle>=360)return;
    state.rotation=angle;
    if(state.entries[atPointer()]!==last.name){state.rotation=0;return}
    canvas.style.transform='rotate('+angle+'deg)';
    draw();
    showSingleWinner(last,false);
  }
  function clearWinnerStatus(){
    if($('winner-banner').dataset.tone==='winner'){
      sayStatus(state.entries.length?entrySummary(listed.size,state.entries.length):'');
    }
  }
  const detail=$('rp-record-detail'),fullName=$('rp-record-name'),copyRecord=$('rp-copy-record');
  let openedRecord=null;
  const resetRecord=nextTools?.panel?.bindRecord?.(copyRecord,()=>openedRecord?[openedRecord]:null);
  if(!resetRecord)copyRecord.hidden=true;
  detail.onclose=()=>{
    if(detail.open)return;
    openedRecord=null;
    resetRecord?.();
    fullName.textContent='';detail.querySelector('time').textContent='';
  };
  // Keep the ten-row viewport. Large files need only one range of buttons at a time.
  const pageSize=100,tools=document.createElement('div'),query=document.createElement('input');
  const ranges=document.createElement('select'),found=document.createElement('output'),scope=document.createElement('p');
  const exactLabel=document.createElement('label'),exact=document.createElement('input');
  exact.type='checkbox';exact.id='rp-history-exact';exactLabel.className='rp-matches-only';
  exactLabel.append(exact,document.createTextNode(copy.exactMatch));
  exact.onchange=()=>query.oninput();
  let page=0;
  tools.id='rp-history-tools';tools.hidden=true;
  query.id='rp-history-search';query.type='search';query.dir='auto';
  query.placeholder=searchName;query.autocomplete='off';query.spellcheck=false;
  query.setAttribute('aria-label',copy.historyTitle+' · '+searchName);
  ranges.id='rp-history-pages';ranges.dir='ltr';ranges.setAttribute('aria-label',copy.historyTitle+' · #');
  for(const el of [query,ranges])el.setAttribute('aria-controls',log.id);
  found.id='rp-history-count';found.setAttribute('for',query.id);found.dir='ltr';
  scope.id='rp-history-scope';scope.hidden=true;scope.textContent=copy.historyScope;
  tools.append(query,found,ranges);
  log.before(tools,scope);
  function updateExports(){
    const disabled=state.busy||!exportCount();
    $('export-history').disabled=disabled;
    if(records)records.disabled=disabled;
    nextTools?.panel?.update();
  }
  limitExport.onchange=updateExports;
  query.oninput=()=>{page=0;history();log.scrollTop=0};
  query.onkeydown=e=>{
    if(e.key==='Escape'&&query.value){e.preventDefault();query.value='';query.oninput()}
  };
  ranges.onchange=()=>{page=ranges.selectedIndex;history();log.scrollTop=0};
  const removals=[];
  const clearLog=document.createElement('button');
  const [clearLabel,clearQuestion]=copy.clearLog;
  clearLog.id='rp-clear-history';clearLog.type='button';
  clearLog.innerHTML=say('trash-2',15);
  clearLog.append(document.createTextNode(clearLabel));
  $('rp-history-title').after(clearLog);
  clearLog.onclick=()=>{
    const count=state.history.length;
    if(state.busy||!count||!window.confirm(clearQuestion.replace('{n}',count.toLocaleString(lang))))return;
    removals.push({items:state.history.splice(0),pos:0,reset:lastDraw});
    lastDraw=0;
    clearWinnerStatus();
    history();back.focus({preventScroll:true});
  };
  back.type='button';back.id='rp-undo-record';back.hidden=true;
  back.innerHTML=say('rotate-ccw',16);
  back.append(document.createTextNode(copy.undoRecord));
  log.before(back);
  log.setAttribute('role','group');log.setAttribute('aria-labelledby','rp-history-title');
  back.onclick=()=>{
    if(!removals.length||state.busy)return;
    const {items,pos,reset}=removals.pop();
    if(reset){
      // A full clear restarts numbering. Merge any new draws after the former run.
      for(const item of state.history)item.draw+=reset;
      lastDraw+=reset;
    }
    // New draws can follow a clear. Reinsert the old results before them.
    state.history=state.history.slice(0,pos).concat(items,state.history.slice(pos));
    const restored=pos+items.length-1;
    history(false,restored);
    if(shownRecord&&state.history.at(-1)===shownRecord.entry&&items.includes(shownRecord.entry))showSingleWinner(shownRecord.entry,shownRecord.excluded);
    log.querySelector('[data-index="'+restored+'"]')?.lastElementChild?.focus();
  };
  function canPrependWinner(pane,size){
    // Rows on page one retain their record indices when a draw is appended.
    // A search, an older page or the empty state needs a fresh first page.
    return matched===null&&page===0&&size>1&&
      pane.childElementCount===Math.min(size-1,pageSize)&&
      pane.firstElementChild?.dataset.index===String(size-2);
  }
  function history(newWinner=false,restoreAt=null){
    if(!newWinner)syncBatch();
    back.hidden=!removals.length;
    clearLog.disabled=state.busy;
    log.tabIndex=state.history.length?0:-1;
    if(records)records.hidden=!state.history.length;
    const pane=log;
    const appendOnly=newWinner&&canPrependWinner(pane,state.history.length);
    const unfiltered=matched===null;
    if(newWinner||!state.history.length){query.value='';page=0}
    const awards=state.history.length>1&&state.history.some(row=>row.prize);
    const prompt=awards?searchName+' · '+actionsCopy.tiers.prize:searchName;
    query.placeholder=prompt;query.setAttribute('aria-label',copy.historyTitle+' · '+prompt);
    tools.hidden=state.history.length<=10&&!query.value&&!awards;
    log.classList.toggle('rp-many-wins',lastDraw>=1000);
    const term=query.value.trim().normalize('NFC').toLocaleLowerCase(lang);
    let indices=null;
    if(!term)exact.checked=false;
    if(term){
      indices=[];
      state.history.forEach(({name,prize},i)=>{
        if([name,prize].some(value=>{
          const text=value?.normalize('NFC').toLocaleLowerCase(lang);
          return exact.checked?text===term:text?.includes(term);
        }))indices.push(i);
      });
    }
    const size=indices?indices.length:state.history.length;
    const pages=Math.ceil(size/pageSize);
    if(restoreAt!=null){
      const index=indices?indices.indexOf(restoreAt):restoreAt;
      if(index<0){query.value='';return history(false,restoreAt)}
      page=Math.floor((size-1-index)/pageSize);
    }
    page=Math.max(0,Math.min(page,pages-1));
    found.hidden=!term;found.textContent=term?String(size):'';
    matched=indices;
    // The first search narrows output as well as the list. Respect an
    // explicit switch to all records until the search is cleared.
    if(!term||unfiltered)limitExport.checked=!!term;
    if(term&&scope.firstChild!==onlyMatches)scope.replaceChildren(onlyMatches,exactLabel);
    if(!term&&scope.firstChild===onlyMatches)scope.textContent=copy.historyScope;
    scope.hidden=!term&&pages<=1;
    clearLog.hidden=!!term||!state.history.length;
    ranges.hidden=pages<=1;
    ranges.replaceChildren();
    if(pages>1){
      for(let i=size,p=1;i>0;i-=pageSize,p++){
        // A filtered position is not the original draw number.
        ranges.add(new Option(term?p+' / '+pages:state.history[i-1].draw+'–'+state.history[Math.max(0,i-pageSize)].draw));
      }
      ranges.selectedIndex=page;
    }
    const end=size-page*pageSize,start=Math.max(0,end-pageSize);
    if(!appendOnly)pane.replaceChildren();
    $('rp-wins').textContent=state.history.length;
    updateExports();
    if(!size){
      const empty=document.createElement('div');empty.className='rp-empty';
      if(term)empty.textContent=noNames;
      else{empty.innerHTML=say('trophy',38);empty.append(copy.historyEmpty)}
      pane.append(empty);return;
    }
    const addRow=({name,time,draw,prize},i)=>{
      const row=document.createElement('div');row.className='rp-row rp-winner';row.dataset.index=i;
      row.innerHTML='<small></small><button type="button" class="rp-record-open" aria-haspopup="dialog"><strong dir="auto"></strong></button><time></time><button type="button">'+say('x',16)+'</button>';
      row.children[0].textContent=draw;row.children[2].textContent=time;
      const open=row.children[1];
      open.firstChild.textContent=name;open.disabled=state.busy;
      if(prize){
        const tag=document.createElement('bdi');
        tag.className='rp-record-prize';tag.textContent=prize;
        open.append(tag);open.title=prize+' · '+name;
      }
      open.onclick=()=>{
        if(state.busy||detail.open)return;
        open.focus({preventScroll:true});
        openedRecord={name,time,draw};
        $('rp-record-heading').textContent=copy.historyTitle+' · '+draw.toLocaleString(lang);
        fullName.textContent=name;detail.querySelector('time').textContent=prize?time+' · '+prize:time;
        detail.showModal();detail.scrollTop=fullName.scrollTop=0;
      };
      row.lastChild.setAttribute('aria-label',copy.historyDeleteAria+' '+draw);row.lastChild.disabled=state.busy;
      row.lastChild.onclick=()=>{
        if(state.busy)return;
        if(i===state.history.length-1)clearWinnerStatus();
        removals.push({items:state.history.splice(i,1),pos:i});
        history();back.focus({preventScroll:true});
      };
      if(newWinner&&i===state.history.length-1)row.classList.add('rp-new-record');
      pane.prepend(row);
    };
    if(appendOnly){
      if(size>pageSize)pane.lastElementChild.remove();
      addRow(state.history.at(-1),state.history.length-1);
    }else for(let j=start;j<end;j++){
      const index=indices?indices[j]:j;
      addRow(state.history[index],index);
    }
    if(newWinner)pane.scrollTop=0;
  }
  const repeatLabels={
    "ko": [
      "중복 #건",
      "#건 제외"
    ],
    "en": [
      "Repeats: #",
      "Skipped: #"
    ],
    "ja": [
      "重複 #件",
      "#件除外"
    ],
    "zh-cn": [
      "重复 # 项",
      "已排除 # 项"
    ],
    "zh-tw": [
      "重複 # 筆",
      "已排除 # 筆"
    ],
    "es": [
      "Repeticiones: #",
      "Omitidas: #"
    ],
    "fr": [
      "Doublons : #",
      "Ignorés : #"
    ],
    "de": [
      "Doppelt: #",
      "Entfernt: #"
    ],
    "pt-br": [
      "Repetições: #",
      "Ignoradas: #"
    ],
    "hi": [
      "दोहराव: #",
      "हटाए गए: #"
    ],
    "ar": [
      "التكرارات: #",
      "المستبعدة: #"
    ],
    "ru": [
      "Повторы: #",
      "Пропущено: #"
    ],
    "id": [
      "Duplikat: #",
      "Dilewati: #"
    ],
    "tr": [
      "Tekrar: #",
      "Atlanan: #"
    ],
    "it": [
      "Duplicati: #",
      "Esclusi: #"
    ],
    "vi": [
      "Trùng: #",
      "Đã bỏ: #"
    ],
    "th": [
      "ซ้ำ # รายการ",
      "ตัดออก # รายการ"
    ],
    "nl": [
      "Dubbel: #",
      "Overgeslagen: #"
    ]
  };
  const repeats=$('rp-repeats'),onlyRepeated=$('rp-only-repeated');
  const listed=new Map(),listedNumber=new Intl.NumberFormat(lang);
  onlyRepeated.onchange=()=>findNames();
  repeats.onclick=()=>{
    if(state.busy||repeats.hidden||odds.open)return;
    onlyRepeated.checked=true;
    inspect.click();
  };
  const tally=$('participant-count'),distinctTally=$('rp-distinct');
  const odds=$('rp-odds'),inspect=$('rp-inspect'),filter=$('rp-name-search');
  const matches=$('rp-matches'),more=$('rp-more-names'),empty=$('rp-no-names');
  const percent=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:4});
  let filtered=[],shown=0;
  // Resolve the original text, not the shuffled or deduplicated sector index.
  // Excel cells may contain spaces, commas and the same name several times.
  let positions=new Map(),hits=[],hit=-1;
  function indexText(){
    positions=new Map();
    if(projector.open)return;
    const raw=text.value,cells=text.dataset.sheet==='1'||/[\t\n]/.test(raw);
    const parts=cells?/[^\t\n]+/gu:/[^\s,;|/\\·•ㆍ،，、؛；]+/gu;
    let i=0;
    for(const match of raw.matchAll(parts)){
      const name=match[0].trim();
      if(!name)continue;
      if(name!==state.raw[i++]){positions.clear();return}
      const start=match.index+match[0].indexOf(name);
      if(!positions.has(name))positions.set(name,[]);
      positions.get(name).push([start,start+name.length]);
    }
    if(i!==state.raw.length)positions.clear();
  }
  const locate=document.createElement('div'),where=document.createElement('span');
  locate.id='rp-locate';locate.hidden=true;locate.dir='ltr';
  where.setAttribute('role','status');
  text.before(locate);
  function stopLocating(){
    hits=[];hit=-1;locate.hidden=true;where.textContent='';
    $('rp-import').hidden=false;
  }
  function selectHit(index){
    if(!hits.length||state.busy)return;
    hit=(index+hits.length)%hits.length;
    const [start,end]=hits[hit];
    where.textContent=listedNumber.format(hit+1)+' / '+listedNumber.format(hits.length);
    $('rp-import').hidden=hits.length>1;
    locate.hidden=hits.length<=1;
    text.focus({preventScroll:true});
    text.setSelectionRange(start,end);
    if(text.scrollHeight>text.clientHeight){
      // Measure wrapping in an isolated, masked copy without changing the live text.
      const mirror=text.cloneNode(false);
      mirror.removeAttribute('id');mirror.removeAttribute('aria-labelledby');
      mirror.setAttribute('aria-hidden','true');mirror.tabIndex=-1;
      mirror.style.cssText='position:absolute;visibility:hidden;pointer-events:none;height:0!important;min-height:0!important;overflow:hidden;padding-block:0!important;box-sizing:content-box';
      const style=getComputedStyle(text);
      mirror.style.setProperty('width',(text.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight))+'px','important');
      mirror.value=text.value.slice(0,start+1);
      text.after(mirror);
      const top=mirror.scrollHeight-parseFloat(style.lineHeight)+parseFloat(style.paddingTop);
      mirror.remove();
      text.scrollTop=Math.max(0,top-(text.clientHeight-parseFloat(style.lineHeight))/2);
    }
    (locate.hidden?text:$('roster-card')).scrollIntoView({block:'nearest',behavior:'instant'});
  }
  text.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.isComposing&&!locate.hidden)stopLocating();
  });
  for(const delta of [-1,1,0]){
    const btn=document.createElement('button');
    btn.type='button';btn.innerHTML=say(delta?'chevron-right':'x',18);
    btn.setAttribute('aria-label',delta<0?copy.previousSlice:delta?copy.nextSlice:L[8]);
    btn.setAttribute('aria-controls',text.id);
    btn.onclick=()=>{
      if(delta)selectHit(hit+delta);
      else {stopLocating();text.focus({preventScroll:true})}
    };
    locate.append(btn);
    if(delta===-1)locate.append(where);
  }
  function locateButton(name){
    const btn=document.createElement('button');
    btn.type='button';btn.className='rp-find-entry';
    btn.textContent=name;btn.title=copy.locate;
    btn.setAttribute('aria-label',copy.locate+' · '+name);
    btn.setAttribute('aria-controls',text.id);
    btn.onclick=()=>{
      if(state.busy||!positions.has(name))return;
      hits=positions.get(name);
      odds.close();
      selectHit(0);
    };
    return btn;
  }
  function addNames(){
    const until=Math.min(filtered.length,shown+50);
    const total=state.entries.length;
    for(;shown<until;shown++){
      const {name,count}=filtered[shown];
      const row=matches.insertRow(),label=document.createElement('th');
      label.scope='row';label.dir='auto';
      label.append(positions.has(name)?locateButton(name):name);
      if(onlyRepeated.checked){
        const detail=document.createElement('small');
        detail.dir=lang==='ar'?'rtl':'ltr';
        detail.textContent=listedTimes.replace('{n}',listedNumber.format(listed.get(name)));
        label.append(detail);
      }
      row.append(label);
      const tickets=row.insertCell();
      tickets.dir='ltr';tickets.textContent=count+' / '+total;
      row.insertCell().textContent=percent.format(count/total);
    }
    more.hidden=shown>=filtered.length;
    empty.hidden=filtered.length>0;
  }
  function findNames(preferred){
    if(typeof preferred!=='string'){adjacent.hidden=true;chosen=-1;spot.textContent='';spot.removeAttribute('aria-label')}
    const query=filter.value.trim().toLocaleLowerCase(lang);
    // Search the grouped, eligible tickets. Filtering never changes the denominator.
    filtered=query?sectors.filter(s=>s.name.toLocaleLowerCase(lang).includes(query)):sectors;
    if(onlyRepeated.checked)filtered=filtered.filter(s=>listed.get(s.name)>1);
    if(typeof preferred==='string'){
      const index=filtered.findIndex(s=>s.name===preferred);
      if(index>0)filtered.unshift(...filtered.splice(index,1));
    }
    shown=0;matches.replaceChildren();addNames();
    $('rp-odds-scroll').scrollTop=0;
  }
  // Navigate in clockwise sector order, independent of repeated ticket count.
  const adjacent=document.createElement('div'),spot=document.createElement('span');
  let chosen=-1;
  adjacent.id='rp-neighbours';adjacent.hidden=true;adjacent.dir='ltr';
  spot.setAttribute('role','status');spot.setAttribute('aria-atomic','true');
  function neighbour(index){
    chosen=(index+sectors.length)%sectors.length;
    const name=sectors[chosen].name;
    filter.value=name;
    onlyRepeated.checked=false;
    findNames(name);
    matches.rows[0]?.setAttribute('aria-current','true');
    spot.textContent=(chosen+1)+' / '+sectors.length;
    spot.setAttribute('aria-label',spot.textContent+' · '+name+' · '+percent.format(sectors[chosen].count/state.entries.length));
    adjacent.hidden=sectors.length<2;
  }
  function direction(delta,label){
    const btn=document.createElement('button');
    btn.type='button';btn.innerHTML=say('chevron-right',18);
    btn.setAttribute('aria-label',label);btn.title=label;
    btn.setAttribute('aria-controls','rp-matches');
    btn.onclick=()=>neighbour(chosen+delta);
    return btn;
  }
  adjacent.append(direction(-1,copy.previousSlice),spot,direction(1,copy.nextSlice));
  adjacent.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();neighbour(chosen+(e.key==='ArrowRight'?1:-1));
  };
  filter.after(adjacent);
  // A label may be offset to clear its neighbours. Use label angles only
  // outside the disc. Inside, use the same ticket boundaries as the pointer.
  function nameAt(x,y,ring,rotation,entries,groups,order){
    if(!entries.length)return;
    const turn=2*Math.PI;
    const angle=(Math.atan2(x,-y)-rotation%360*Math.PI/180+2*turn)%turn;
    if(ring.marks&&Math.hypot(x,y)>ring.radius){
      for(const mark of ring.marks){
        const d=angle-mark.angle;
        if(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<.17)return groups[mark.index].name;
      }
    }
    if(ring.positions&&Math.hypot(x,y)>ring.radius){
      const r=Math.hypot(x,y);
      let nearest=Infinity,chosen,hit,closest=Infinity;
      ring.positions.forEach((p,i)=>{
        const distance=Math.abs(Math.atan2(Math.sin(angle-p),Math.cos(angle-p)));
        if(distance<nearest){nearest=distance;chosen=groups[i].name}
        const box=ring.labels?.[i];
        if(box&&Math.abs(r-box.distance)<=box.width/2+6&&distance<box.half&&distance<closest){
          hit=groups[i].name;closest=distance;
        }
      });
      // Beyond the label itself a tap must agree with the wedge all the way to its rim.
      if(hit!==undefined||!ring.labels)return hit??chosen;
    }
    return entries[order[Math.floor(angle*entries.length/turn+.5)%entries.length]];
  }
  canvas.onclick=e=>{
    if(!state.entries.length||state.busy||pendingAward||odds.open)return;
    hidePeek();
    if(held){held=false;return}
    const name=underPointer(e);
    if(!name)return;
    indexText();neighbour(sectors.findIndex(s=>s.name===name));
    nextTools?.panel?.prepareWeights?.(sectors.length);
    odds.showModal();
  };
  function underPointer(e){
    // The canvas itself rotates. Measure its stationary frame instead.
    const box=$('wheel-shadow').getBoundingClientRect();
    const scale=1280/canvas.clientWidth;
    return nameAt((e.clientX-box.left-box.width/2)*scale,(e.clientY-box.top-box.height/2)*scale,
      drawnRing,state.rotation,state.entries,sectors,ticketOrder);
  }
  // Preview on the opposite side of the hub, without intercepting scrolling.
  const peek=document.createElement('div'),peekName=document.createElement('bdi'),peekChance=document.createElement('span');
  peek.id='rp-peek';peek.hidden=true;peek.setAttribute('aria-hidden','true');
  peek.append(peekName,peekChance);
  $('wheel-shadow').after(peek);
  let timer,pressed=false,held=false;
  function hidePeek(){
    clearTimeout(timer);
    pressed=false;
    peek.hidden=true;
    peekName.textContent=peekChance.textContent='';
  }
  function preview(e){
    if(!state.entries.length||state.busy||pendingAward||odds.open)return;
    const name=underPointer(e);
    if(!name)return;
    if(e.pointerType==='touch')held=true;
    peek.classList.toggle('below',e.clientY<$('wheel-shadow').getBoundingClientRect().top+canvas.offsetHeight/2);
    if(peekName.textContent!==name){
      peekName.textContent=name;
      const count=dup.checked?listed.get(name):1;
      peekChance.textContent=percent.format(count/state.entries.length);
    }
    peek.hidden=false;
  }
  canvas.onpointerdown=e=>{
    held=false;
    hidePeek();
    if(e.pointerType==='touch'&&e.isPrimary){
      pressed=true;
      timer=setTimeout(()=>preview(e),340);
    }
  };
  canvas.onpointermove=e=>{
    if(e.pointerType==='touch'&&!pressed)return;
    if(!peek.hidden)preview(e);
    else if(e.pointerType!=='touch'&&!e.buttons){
      clearTimeout(timer);
      timer=setTimeout(()=>preview(e),160);
    }
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onpointerleave=hidePeek;
  window.addEventListener('blur',hidePeek);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePeek()});
  inspect.onclick=()=>{
    hidePeek();
    if(state.busy||!state.entries.length)return;
    indexText();filter.value='';findNames();
    nextTools?.panel?.prepareWeights?.(sectors.length);
    odds.showModal();
  };
  filter.oninput=findNames;
  more.onclick=()=>{
    const start=shown;
    addNames();
    const first=matches.rows[start];
    if(first){first.tabIndex=-1;first.focus();first.scrollIntoView({block:'nearest'})}
  };
  odds.onclose=()=>{
    if(odds.open)return;
    adjacent.hidden=true;chosen=-1;spot.textContent='';spot.removeAttribute('aria-label');
    positions.clear();onlyRepeated.checked=false;filter.value='';filtered=[];matches.replaceChildren();
  };
  text.placeholder=copy.textareaPlaceholder;
  const listError=$('rp-list-error');
  listError.textContent=copy.noParticipants;
  function setListError(show){
    listError.hidden=!show;
    if(show){
      text.setAttribute('aria-invalid','true');
      text.setAttribute('aria-describedby',listError.id);
      text.focus();
      listError.scrollIntoView({block:'nearest'});
    }else{
      text.removeAttribute('aria-invalid');
      text.removeAttribute('aria-describedby');
    }
  }
  // Keep one in-memory checkpoint for a run of exclusions. Replacing or
  // editing the roster must never bring an earlier class back into view.
  const restoreList=$('rp-restore-list');
  let continuation=null;
  let beforeExclusions=null;
  const attendance=window.RPWheelAttendance?.({
    read:()=>({names:state.raw,before:beforeExclusions}),
    locked:()=>state.busy,closeLabel:L[8],
    change:(names,before)=>{
      beforeExclusions=before;
      setList(names,false,true,true);
    }
  });
  restoreList.onclick=()=>{
    if(!beforeExclusions||state.busy||pendingAward||award.open||report.open)return;
    setList(beforeExclusions.names,beforeExclusions.example,true,false,true);
    inspect.focus({preventScroll:true});
  };
  // setRangeText does not reliably create a native undo item. Keep only
  // the immediate pre-paste roster, including the original separators.
  const undoPaste=document.createElement('button');
  undoPaste.type='button';undoPaste.id='rp-undo-paste';undoPaste.hidden=true;
  undoPaste.innerHTML=say('rotate-ccw',15);
  undoPaste.append(document.createTextNode(copy.undoPaste));
  undoPaste.setAttribute('aria-controls',text.id);
  undoPaste.setAttribute('aria-keyshortcuts','Control+Z Meta+Z');
  $('rp-import').append(undoPaste);
  let lastInput=null,pasteCheckpoint=null;
  const splitText=actionsCopy.split;
  const splitOpen=document.createElement('button');
  splitOpen.type='button';splitOpen.id='rp-split';splitOpen.hidden=true;
  splitOpen.textContent=splitText[0];splitOpen.setAttribute('aria-haspopup','dialog');
  $('rp-import').append(splitOpen);
  function offerSplit(){
    splitOpen.hidden=state.example||!!pasteCheckpoint||!!beforeExclusions||
      text.dataset.sheet==='1'||!/\S(?:[^\S\r\n\t]|[,;|/\\·•ㆍ،，、؛；])+\S/u.test(text.value);
  }
  // Confirm the boundaries of a single ambiguous line before changing the
  // roster. A real spreadsheet grid reaches the column picker unchanged.
  const allSeparators=/[\s,;|/\\·•ㆍ،，、؛；]+/u;
  function reviewLine(raw,commit,button,append){
    if(state.busy||award.open||pendingAward||document.querySelector('dialog[open]'))return false;
    if(button){
      // readText cannot say whether a space belongs to a single Excel cell.
      // Offer both interpretations, keeping the cell intact by default.
      if(raw.split(allSeparators).filter(Boolean).length<2)return false;
    }else{
      const fields=raw.split(/[,;،，、؛；]+/u).map(s=>s.trim()).filter(Boolean);
      if(fields.length<2||!fields.some(s=>/\S\s+\S/u.test(s)))return false;
    }
    return openSplit(raw,commit,append);
  }
  splitOpen.onclick=()=>{
    if(!state.busy&&!award.open&&!pendingAward&&!splitOpen.hidden)openSplit(text.value);
  };
  function openSplit(raw,commit,append=false){
    const before=lastInput;
    const modal=document.createElement('dialog');
    modal.id='rp-separators';modal.setAttribute('aria-labelledby','rp-separator-title');
    modal.setAttribute('data-clarity-mask','true');
    if(lang==='ar')modal.dir='rtl';
    modal.innerHTML='<div class="rp-dialog-top"><h2 id="rp-separator-title"></h2>'+close+'</div>'+
      '<div role="radiogroup" aria-labelledby="rp-separator-title"></div>'+
      '<p role="status"></p><ol tabindex="0"></ol><button type="button" class="rp-primary"></button>';
    const get=s=>modal.querySelector(s),list=get('ol'),use=get('.rp-primary');
    get('h2').textContent=splitText[0];use.textContent=append?splitText[6]:splitText[4];
    get('[data-close]').onclick=()=>modal.close();
    const formats=[/[\n\t\r]+/u,/[\n\t\r,;،，、؛；]+/u,allSeparators];
    const choices=formats.map(pattern=>raw.split(pattern).map(v=>v.trim()).filter(Boolean));
    let proposed;
    function preview(values){
      proposed=values;
      const full=append?state.raw.concat(values):values;
      const unique=new Set(full).size;
      const after=entrySummary(unique,dup.checked?full.length:unique);
      if(append){
        const from=document.createElement('bdi'),to=document.createElement('bdi');
        from.textContent=entrySummary(listed.size,state.entries.length);
        to.textContent=after;
        get('p').replaceChildren(from,lang==='ar'?' ← ':' → ',to);
      }else get('p').textContent=after;
      list.replaceChildren();
      for(const name of values.slice(0,100)){
        const item=document.createElement('li'),label=document.createElement('bdi');
        label.textContent=name;item.append(label);list.append(item);
      }
      if(values.length>100){
        const tail=document.createElement('li');
        tail.textContent='… +'+(values.length-100).toLocaleString(lang);list.append(tail);
      }
      list.scrollTop=0;
      const unchanged=!commit&&values.length===state.raw.length&&values.every((v,i)=>v===state.raw[i])&&raw===values.join('\n');
      use.disabled=!values.length||unchanged;
    }
    const initial=/[,;،，、؛；]/u.test(raw)?1:/[\n\t]/.test(raw)?2:0;
    choices.forEach((values,i)=>{
      const label=document.createElement('label'),radio=document.createElement('input');
      radio.type='radio';radio.name='rp-separator';radio.checked=i===initial;
      radio.onchange=()=>preview(values);
      const desc=document.createElement('span'),count=document.createElement('span');
      desc.textContent=i===0&&!/[\n\r\t]/.test(raw)?splitText[5]||splitText[1]:splitText[i+1];
      const total=dup.checked?values.length:new Set(values).size;
      count.textContent=total.toLocaleString(lang);count.className='rp-split-count';
      label.append(radio,desc,count);
      // Identical interpretations do not need a second control.
      if(i!==initial){
        const same=choices[initial];
        if(same.length===values.length&&same.every((s,j)=>s===values[j]))label.hidden=true;
      }
      get('[role=radiogroup]').append(label);
    });
    modal.onclose=()=>modal.remove();
    use.onclick=()=>{
      if(!modal.open||state.busy||before!==lastInput||!proposed?.length||(!commit&&raw!==text.value))return;
      modal.close();
      if(commit){commit(proposed);return}
      setList(proposed);
      pasteCheckpoint=before;
      undoPaste.lastChild.textContent=copy.undoRecord;
      undoPaste.hidden=false;splitOpen.hidden=true;
      text.focus({preventScroll:true});
    };
    app.append(modal);preview(choices[initial]);modal.showModal();
    return true;
  }

  function forgetPaste(){
    pasteCheckpoint=null;undoPaste.hidden=true;undoPaste.lastChild.textContent=copy.undoPaste;
  }
  undoPaste.onclick=()=>{
    if(!pasteCheckpoint||state.busy||pendingAward||award.open)return;
    const saved=pasteCheckpoint;
    beforeExclusions=saved.before;
    attendance?.replace(saved.absences);
    text.value=saved.value;
    if(saved.sheet)text.dataset.sheet='1';else delete text.dataset.sheet;
    if(saved.example)text.dataset.example='1';else delete text.dataset.example;
    setList(saved.names,saved.example,false,true);
    text.focus({preventScroll:true});
    text.setSelectionRange(text.value.length,text.value.length);
  };
  text.addEventListener('keydown',e=>{
    if(!pasteCheckpoint||state.busy||e.defaultPrevented||e.repeat||e.isComposing||e.shiftKey||e.altKey)return;
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();undoPaste.click()}
  });
  function setList(list,example=false,updateText=true,keepExclusions=false,keepAttendance=keepExclusions){
    if(state.busy)return;
    forgetPaste();
    if(!keepExclusions)beforeExclusions=null;
    if(!keepAttendance)attendance?.replace(null);
    applyList(list,example,updateText);
  }
  function applyList(list,example,updateText){
    discardSeriesDraft();
    continuation=null;
    stopLocating();positions.clear();
    state.example=example;state.raw=list.slice();
    listed.clear();
    for(const name of state.raw)listed.set(name,(listed.get(name)||0)+1);
    state.entries=dup.checked?state.raw.slice():[...listed.keys()];
    groupDial(state.entries,state.entries.length===listed.size,listed);
    const extra=state.raw.length-listed.size;
    onlyRepeated.parentElement.hidden=!extra;
    onlyRepeated.checked=false;
    repeats.hidden=!extra;
    repeats.textContent=extra?(repeatLabels[lang]||repeatLabels.en)[dup.checked?0:1].replace('#',extra):'';
    if(updateText)paste.replace(text,state.raw,example);
    lastInput={value:text.value,sheet:text.dataset.sheet==='1',names:state.raw,example,before:beforeExclusions,absences:attendance?.snapshot()};
    const count=state.entries.length,weighted=count>listed.size;
    const rule=weighted?(copy.dial?.excludeTicket||copy.autoExcludeLabel):copy.autoExcludeLabel;
    if(exclusionText.textContent!==rule)exclusionText.textContent=rule;
    distinctTally.hidden=!weighted;
    distinctTally.textContent=weighted?entryLabel+' '+listedNumber.format(listed.size)+' · '+ticketLabel:'';
    inspect.classList.toggle('has-ticket-count',weighted);
    tally.textContent=weighted?listedNumber.format(count):count;
    trial=!collection?.hasDefault&&!count&&!text.value&&!beforeExclusions&&!lastDraw&&!state.history.length;
    if(subtitle)subtitle.textContent=trial?tryLead:!purpose&&listed.size>1&&copy.multiLead?copy.multiLead:regularLead;
    $('spin-button').classList.toggle('rp-trial',trial);
    if(!state.busy){
      spinLabel.textContent=trial?tryLabel:readyLabel;
      $('spin-button').setAttribute('aria-label',trial?tryLabel+' · '+tryTitle:spinAria);
    }
    enlarge.hidden=!count||state.busy;
    inspect.disabled=state.busy||!count;
    inspect.setAttribute('aria-label',(weighted?entrySummary(listed.size,count):count)+' · '+oddsTitle);
    if(!listError.hidden && (count || updateText))setListError(false);
    canvas.classList.toggle('has-slices',count>0);
    editor.classList.toggle('has-entries',count>0);
    if(!state.busy){
      $('rp-to-teams').disabled=count<2;
      $('rp-shuffle').disabled=count<2;
      $('reset-list').disabled=!text.value;
    }
    restoreList.hidden=!beforeExclusions;
    offerSplit();
    rangeOpen.hidden=!!text.value||!!beforeExclusions;
    $('reset-list').hidden=!rangeOpen.hidden;
    $('rp-sample').hidden=!!beforeExclusions||!!count&&!example;$('rp-sample').disabled=state.busy||example;
    shownRecord=null;
    state.rotation=0;canvas.style.transition='none';canvas.style.transform='rotate(0deg)';
    library?.sync(state.raw,list);
    attendance?.sync();
    draw();sayStatus(example&&!weighted?L[9]:count?entrySummary(listed.size,count):'');
  }
  // The empty roster can be filled without writing over a pasted sheet.
  const rangeCopy=actionsCopy.range;
  const rangeOpen=document.createElement('button');
  rangeOpen.id='rp-numbers';rangeOpen.type='button';
  rangeOpen.setAttribute('aria-haspopup','dialog');
  rangeOpen.textContent=rangeCopy.open;
  $('reset-list').before(rangeOpen);
  let rangeDialog;
  const rangeBlocked=()=>!!beforeExclusions||!!text.value&&!library?.canReplaceRange();
  function createRange(){
    const t=rangeCopy;
    const modal=document.createElement('dialog');
    modal.id='rp-number-wheel';
    modal.setAttribute('aria-labelledby','rp-number-title');
    modal.setAttribute('data-clarity-mask','true');
    if(lang==='ar')modal.dir='rtl';
    modal.innerHTML='<div class="rp-dialog-top"><h2 id="rp-number-title"></h2>'+close+'</div>'+
      '<form><div class="rp-ends"></div><div class="rp-presets" dir="ltr"></div>'+
      '<div class="rp-range-extra"></div><label class="rp-exclude-past"><input type="checkbox" id="rp-number-past"><span></span></label>'+
      '<div role="status" aria-atomic="true"><p></p><bdi dir="ltr"></bdi></div>'+
      '<button type="submit" class="rp-primary" id="rp-number-use"></button></form>';
    app.append(modal);
    const get=s=>modal.querySelector(s),form=get('form'),use=get('[type=submit]');
    const past=get('[type=checkbox]'),summary=get('p'),preview=get('bdi');
    get('h2').textContent=t.open;
    get('[data-close]').onclick=()=>modal.close();
    get('label span').textContent=t.previous;
    use.textContent=t.use;
    const fields={};
    for(const key of ['first','last','prefix','skip']){
      const label=document.createElement('label'),number=key==='first'||key==='last';
      const field=document.createElement(key==='skip'?'textarea':'input');
      fields[key]=field;field.id='rp-number-'+key;
      field.dir=key==='prefix'?'auto':'ltr';field.autocomplete='off';field.spellcheck=false;
      if(number){field.inputMode='numeric';field.value=key==='first'?'1':'30'}
      else field.placeholder=key==='prefix'?'A-':'4, 8–10';
      if(key==='skip')field.rows=2;
      label.append(document.createTextNode(t[key]),field);
      get(number?'.rp-ends':'.rp-range-extra').append(label);
    }
    for(const n of [10,30,50,100]){
      const btn=document.createElement('button');btn.type='button';btn.textContent='1–'+n;
      btn.onclick=()=>{fields.first.value='1';fields.last.value=String(n);refresh()};
      get('.rp-presets').append(btn);
    }
    // Share only a short, contiguous public range. Never serialize a roster or its omissions.
    const share=document.createElement('button'),fallback=document.createElement('input');
    share.id='rp-number-link';share.type='button';share.setAttribute('aria-live','polite');
    fallback.id='rp-number-url';fallback.readOnly=true;fallback.dir='ltr';fallback.hidden=true;
    use.after(share,fallback);
    const copied=actionsCopy.copied;
    let url='',revision=0;
    function updateLink(first,last){
      revision++;fallback.hidden=true;fallback.value='';url='';
      share.hidden=true;
      if(!first||!last||!/^\d{1,4}$/.test(first)||!/^\d{1,4}$/.test(last)||first===last)return;
      url='https://randomly-pick.com/'+(lang==='ko'?'':lang+'/')+'#wheel-'+first+'-'+last;
      const label=copy.trial[5].replace('{range}','\u2066'+first+'–'+last+'\u2069');
      share.textContent=label;share.hidden=false;fallback.setAttribute('aria-label',label);
    }
    share.onclick=async()=>{
      if(!modal.open||!url)return;
      const current=++revision;
      try{
        await navigator.clipboard.writeText(url);
        if(current===revision&&modal.open)share.textContent=copied;
      }catch{
        if(current!==revision||!modal.open)return;
        fallback.value=url;fallback.hidden=false;fallback.focus();fallback.select();
      }
    };
    const fmt=new Intl.NumberFormat(lang);
    function refresh(){
      const result=PickTickets.build({start:fields.first.value,end:fields.last.value,prefix:fields.prefix.value,
        skip:fields.skip.value,previous:past.checked?state.history.map(row=>row.name):[]});
      const {error,names,excluded,history}=result;
      if(error||fields.prefix.value.trim()||fields.skip.value.trim()||past.checked)updateLink();
      else updateLink(names[0],names.at(-1));
      const key=error==='bounds'||error==='limit'?'last':error==='prefixError'?'prefix':'skip';
      for(const [k,field] of Object.entries(fields))field.setAttribute('aria-invalid',String(!!error&&(k===key||k==='first'&&key==='last')));
      use.disabled=!!error;summary.classList.toggle('rp-number-error',!!error);
      summary.textContent=error?[t[error],result.token].filter(Boolean).join(' · '):
        t.ready+' '+fmt.format(names.length)+' · '+t.omitted+' '+fmt.format(excluded+history);
      preview.textContent=error?'':(names.length>6?[...names.slice(0,3),'…',...names.slice(-2)]:names).join('  ');
      return result;
    }
    form.oninput=refresh;
    form.onsubmit=e=>{
      e.preventDefault();
      if(!modal.open||state.busy||rangeBlocked())return;
      const result=refresh();
      if(result.error)return;
      const values=Object.fromEntries(Object.entries(fields).map(([key,field])=>[key,field.value]));
      modal.close();setList(result.names);
      library?.rememberRange(values);
      $('spin-button').focus({preventScroll:true});
      stage.scrollIntoView({block:'nearest'});
    };
    return ()=>{
      const current=library?.currentRange();
      if(current)for(const [key,field] of Object.entries(fields))field.value=current[key]||'';
      past.parentElement.hidden=!state.history.length;past.checked=false;
      refresh();modal.showModal();fields.first.focus();fields.first.select();
    };
  }
  rangeOpen.onclick=()=>{
    if(state.busy||award.open||pendingAward||rangeBlocked())return;
    rangeDialog??=createRange();
    rangeDialog();
  };
  const pasteHere=paste.bind(text,$('rp-import'),'list',reviewLine);
  document.addEventListener('paste',e=>{
    if(projector.open||state.busy||award.open||e.defaultPrevented||e.target.isContentEditable||e.target.closest('input,textarea,select,dialog')||app.getBoundingClientRect().bottom<0)return;
    if(!text.dataset.example)text.setSelectionRange(text.value.length,text.value.length);
    pasteHere(e);if(e.defaultPrevented)text.scrollIntoView({block:'nearest'});
  });
  text.oninput=e=>{
    const previous=e.inputType==='insertFromPaste'?lastInput:null;
    setList(paste.entries(text),false,false);
    if(previous&&previous.value!==text.value&&state.entries.length)document.dispatchEvent(new Event('rp:wheel-paste'));
    if(previous&&!previous.example&&(previous.names.length||previous.before)&&
        (previous.value!==text.value||previous.sheet!==lastInput.sheet)){
      pasteCheckpoint=previous;
      undoPaste.hidden=false;
    }
  };
  dup.onchange=()=>setList(state.raw,state.example,false,true);
  $('reset-list').onclick=()=>{if(!state.example&&!library?.pristine()&&state.entries.length>1&&!window.confirm(L[14]))return;setList([]);delete text.dataset.sheet;text.focus()};
  $('rp-sample').onclick=()=>{setList(sample,true);text.focus();text.select()};
  // Only the palette is remembered automatically. Named saves are opt-in.
  try{
    const pref=Number(localStorage.getItem('rp:wheel-palette'));
    if(Number.isInteger(pref)&&palettes[pref])state.palette=pref;
  }catch{}
  $('rp-palette').onclick=()=>{
    drawTheme((state.palette+1)%palettes.length);
  };
  function drawTheme(i){
    state.palette=i;draw();
    try{localStorage.setItem('rp:wheel-palette',String(state.palette))}catch{}
  };
  $('rp-shuffle').onclick=()=>setList(RLTRandom.shuffle(state.raw),state.example,true,true);
  function transfer(key,target){
    if(state.busy)return;
    try{if(state.entries.length)sessionStorage.setItem(key,JSON.stringify({names:state.entries,created:Date.now()}));else sessionStorage.removeItem(key);location.assign(target)}
    catch{sayStatus(storageError,'error');text.focus();text.select()}
  }
  $('rp-to-teams').onclick=()=>transfer('rp:teams',base+'team-generator/');
  $('rp-to-party').onclick=()=>transfer('rp:party',base+'party/');
  // A same-tab tool change would abandon the pending winner. Keep modified
  // clicks and new tabs native; only a plain, idle click may move the roster.
  const toolLinks=document.querySelectorAll('header.rp-header :is(.rp-brand,.rp-main-nav a,#rp-toolbox a)[href]');
  for(const link of toolLinks){
    link.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||
        link.hasAttribute('download')||link.target&&link.target!=='_self')return;
      if(state.busy){e.preventDefault();return}
      if(!state.entries.length||state.example)return;
      const key=link.pathname===base+'party/'?'rp:party':link.pathname===base+'seating-chart/'?'rp:seats':
        link.pathname===base+'team-generator/'?'rp:teams':null;
      if(key){e.preventDefault();transfer(key,link.href)}
    });
  }
  document.querySelectorAll('.rp-wheel-layout [data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  $('spin-duration').oninput=()=>{
    const field=$('spin-duration');
    const value=renderString(copy.seconds,'value',field.value);
    $('spin-duration-label').textContent=value;
    field.setAttribute('aria-valuetext',value);
    field.style.setProperty('--fill',100*(field.value-field.min)/(field.max-field.min)+'%');
  };
  $('spin-duration').oninput();
  $('export-history').onclick=()=>{
    if(state.busy||!exportCount())return;
    const selected=exportRows(),awards=selected.some(row=>row.prize);
    const header=[lang==='ko'?'순번':'#',copy.rosterTitle,timeLabel];
    if(awards)header.push(actionsCopy.tiers.prize);
    const rows=[header,...selected.map(({name,time,draw,prize},i)=>[draw??i+1,name,time,...(awards?[prize||'']:[])])];
    const csv=rows.map(row=>row.map(x=>'"'+String(x).replace(/^(?=[\t\r\n]|\s*[=+\-@＝＋－＠])/u,"'").replace(/"/g,'""')+'"').join(',')).join('\r\n');
    const a=document.createElement('a');a.download='randomly-pick-'+Date.now()+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  let audio;
  function chime(notes){
    if(!sound.checked)return;
    try{
      if(!audio)audio=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      notes.forEach((freq,i)=>{const at=audio.currentTime+i*.08,osc=audio.createOscillator(),g=audio.createGain();osc.frequency.value=freq;
        g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.048,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+.26);
        osc.connect(g);g.connect(audio.destination);osc.start(at);osc.stop(at+.28)});
    }catch{}
  }
  function burst(){
    if(!state.palette||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const wrap=award.open?$('rp-award-effects'):$('confetti-layer');
    for(let i=0;i<44;i++){
      const dot=document.createElement('i');dot.className='rp-spark';dot.style.backgroundColor=palettes[state.palette][i%8];
      const a=i*Math.PI/22,r=110+Math.random()*175;
      wrap.append(dot);
      const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      const effect=dot.animate([{transform:'translate(0,0) rotate(0deg)',opacity:0},{opacity:1,offset:.09},{transform:'translate('+dx+'px,'+dy+'px) rotate(360deg)',opacity:1,offset:.65},{transform:'translate('+dx+'px,'+(dy+65)+'px) rotate(510deg)',opacity:0}],{duration:1060,delay:Math.random()*100,easing:'ease-out'});
      effect.onfinish=()=>dot.remove();
    }
  }
  function lock(busy){
    hidePeek();
    if(busy){stopLocating();forgetPaste()}
    state.busy=busy;
    for(const link of toolLinks){
      if(busy)link.setAttribute('aria-disabled','true');
      else link.removeAttribute('aria-disabled');
    }
    query.disabled=ranges.disabled=busy;
    repeats.disabled=restoreList.disabled=back.disabled=clearLog.disabled=busy;
    splitOpen.disabled=rangeOpen.disabled=exact.disabled=limitExport.disabled=busy;
    $('paste-participant-list').disabled=busy;
    launch.disabled=busy;
    review.disabled=busy;
    enlarge.hidden=busy||!state.entries.length;
    inspect.disabled=busy||!state.entries.length;
    for(const btn of log.querySelectorAll('button'))btn.disabled=busy;
    filePanel?.lock(busy);library?.lock(busy);attendance?.lock(busy);
    updateExports();
    spinLabel.textContent=busy?'…':trial?tryLabel:readyLabel;
    for(const id of ['participant-list','reset-list','rp-shuffle','spin-button','rp-to-teams','rp-to-party','rp-palette','allow-duplicates','auto-exclude','rp-sample','spin-duration'])$(id).disabled=busy;
    if(!busy){$('reset-list').disabled=!text.value;$('rp-to-teams').disabled=state.entries.length<2;$('rp-shuffle').disabled=state.entries.length<2;$('rp-sample').disabled=state.example}
    app.classList.toggle('is-spinning',busy);
  }
  function without(index){
    const selected=state.entries[index];
    return state.raw.filter((name,i)=>dup.checked?i!==index:name!==selected);
  }
  // A series uses the same wheel, timer and pointer as an individual spin.
  // Do not choose the next winner in advance or allow edits between spins.
  const seriesText=copy.series;
  const launch=$('rp-series-open'), setup=$('rp-series-setup'), report=$('rp-series-report');
  const amount=$('rp-series-count'), halt=$('rp-stop'), pointerName=$('rp-pointer-name');
  let series=null;
  let completed=null;
  // Retain references to just the latest series in this tab. The original
  // roster is available only on the live completion screen, never on review.
  const review=document.createElement('button');
  review.type='button';review.id='rp-last-series';review.className='rp-record-link';
  review.setAttribute('aria-haspopup','dialog');review.setAttribute('aria-controls',report.id);
  review.hidden=true;
  log.after(review);
  let lastBatch=null;
  function batchRange(){
    if(!lastBatch)return;
    const {rows,goal}=lastBatch;
    const start=state.history.indexOf(rows[0]);
    if(start<0||!rows.every((entry,i)=>state.history[start+i]===entry))return;
    return {start,size:rows.length,goal};
  }
  function syncBatch(){
    const range=batchRange();
    review.hidden=!range;
    review.disabled=state.busy;
    review.textContent=range?seriesText.review+' ('+range.size.toLocaleString(lang)+')':'';
  }
  review.onclick=()=>{
    if(state.busy||report.open||!batchRange())return;
    completed=lastBatch;
    showBatch(lastBatch);
  };

  const resetSeriesCopy=nextTools?.panel?.bindSeries?.($('rp-copy-series'),()=>completed?.rows);
  if(!resetSeriesCopy)$('rp-copy-series').hidden=true;
  const step=$('rp-step'),manual=$('rp-step-mode'),winner=$('rp-step-winner');
  if(lang==='ar')step.dir='rtl';
  $('rp-step-finish').onclick=()=>step.close();
  step.onclose=()=>{
    if(step.open)return;
    winner.textContent='';
    if(!series?.manual||!series.waiting)return;
    if(step.returnValue!=='next'){finishSeries();return}
    halt.focus({preventScroll:true});
    advance(series);
  };
  $('rp-step-next').onclick=()=>{
    if(!step.open||!series?.waiting||!series.manual)return;
    step.close('next');
  };
  step.onkeydown=e=>{if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()};
  for(const dialog of [setup,report]){
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    if(lang==='ar')dialog.dir='rtl';
  }
  const tiers=WheelPrizes($('rp-series-form'),updateAmount);
  // Closing setup is reversible. Editing eligibility or drawing ends this in-page draft.
  function discardSeriesDraft(){
    if(!hasSeriesDraft)return;
    hasSeriesDraft=false;
    tiers.reset(0);
    amount.value='';
  }
  const syncAmount=PickPrizes.bindCount(amount,changeAmount);
  const countNote=$('rp-count-note'),countFix=$('rp-count-fix');
  // The limit is the number of distinct eligible names, even with weighted tickets.
  // Correcting a count must never start a draw or change the underlying list.
  function explainCount(invalid){
    const max=Number(amount.max);
    const excess=invalid&&amount.validity.valid&&Number(amount.value)>max;
    let message='';
    if(excess){
      const limit=renderString(seriesText.cap,'n',max.toLocaleString(lang));
      message=state.entries.length>max?entrySummary(max,state.entries.length)+'\n'+limit:limit;
    }else if(invalid)message=seriesText.whole;
    if(countNote.textContent!==message)countNote.textContent=message;
    countFix.hidden=!excess;
    $('rp-rule').hidden=excess;
  }
  countFix.onclick=()=>{
    if(countFix.hidden||amount.disabled||!setup.open)return;
    amount.value=amount.max;
    updateAmount();
    amount.focus({preventScroll:true});
    amount.select();
  };
  amount.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&(e.repeat||e.isComposing))e.preventDefault();
  });
  function updateAmount(){
    const plan=tiers.validate();
    amount.disabled=!!plan;
    amount.parentElement.hidden=!!plan;
    setup.querySelector('label[for="rp-series-count"]').hidden=!!plan;
    syncAmount();
    const n=plan?plan.total:Number(amount.value);
    const valid=plan?!plan.error:amount.validity.valid&&Number.isSafeInteger(n)&&n>=1&&n<=Number(amount.max);
    const start=$('rp-series-start');
    start.disabled=!valid;
    start.textContent=valid?renderString(seriesText.drawCount,'n',n.toLocaleString(lang)):copy.spinButtonLabel;
    manual.disabled=!valid||n<2;
    manual.parentElement.hidden=Number(amount.max)<2;
    amount.setAttribute('aria-invalid',String(!plan&&!valid));
    explainCount(!plan&&!valid);
    $('rp-series-minus').disabled=valid&&n<=1;
    $('rp-series-plus').disabled=!countFix.hidden||(valid&&n>=Number(amount.max));
  }
  function changeAmount(by){
    if(by>0&&!countFix.hidden)return;
    const max=Number(amount.max);
    const value=Number(amount.value)||0;
    const next=by>0?Math.floor(value)+1:Math.ceil(value)-1;
    amount.value=String(Math.max(1,Math.min(max,next)));
    updateAmount();
  }
  $('rp-series-minus').onclick=()=>changeAmount(-1);
  $('rp-series-plus').onclick=()=>changeAmount(1);
  amount.oninput=updateAmount;
  launch.onclick=()=>openSeriesSetup(3);
  function openSeriesSetup(suggested){
    if(state.busy||pendingAward||award.open||report.open||setup.open)return;
    const n=listed.size;
    if(!n){dismissView();setListError(true);return}
    if(!hasSeriesDraft){
      tiers.reset(n);
      amount.value=String(Math.min(suggested,n));
      hasSeriesDraft=true;
    }
    amount.max=String(n);
    const rule=$('rp-rule');
    if(n<state.entries.length){
      const summary=document.createElement('strong');
      summary.textContent=entrySummary(n,state.entries.length);
      rule.replaceChildren(summary,' ',seriesText.weightedRule);
    }else rule.textContent=seriesText.rule;
    countFix.textContent=renderString(seriesText.fix,'n',n.toLocaleString(lang));
    $('rp-series-limit').textContent=n===1?'1':'1 – '+n.toLocaleString(lang);
    updateAmount();
    setup.showModal();
    // Keyboard users can replace the suggested count without opening a phone keyboard.
    if(!amount.disabled&&matchMedia('(min-width:961px) and (pointer:fine)').matches){
      amount.focus({preventScroll:true});amount.select();
    }
  }
  $('rp-series-form').onsubmit=e=>{
    e.preventDefault();
    if(!setup.open||state.busy||(!amount.disabled&&!amount.validity.valid))return;
    const plan=tiers.validate();
    if(plan?.error)return;
    const goal=plan?plan.total:Number(amount.value);
    if(!Number.isSafeInteger(goal)||goal<1)return;
    if(goal>listed.size)return;
    series={goal,tiers:plan?.tiers,manual:goal>1&&manual.checked,rows:[],before:state.raw.slice(),example:state.example,stop:false,waiting:false};
    setup.close();
    discardSeriesDraft();
    startSeries();
  };
  function startSeries(){
    continuation=null;
    app.classList.add('rp-running');
    halt.disabled=false;
    halt.textContent=seriesText.stop;
    lock(true);
    stage.scrollIntoView({block:'nearest'});
    halt.focus({preventScroll:true});
    runRound();
  }
  halt.onclick=()=>{
    if(!series)return;
    series.stop=true;
    if(series.waiting){
      clearTimeout(series.timer);
      finishSeries();
    }else{
      halt.textContent=seriesText.stopping;
      halt.disabled=true;
    }
  };
  function advance(run){
    if(series!==run||!run.waiting)return;
    const name=run.rows.at(-1).name;
    applyList(state.raw.filter(entry=>entry!==name),run.example,true);
    runRound();
  }
  function runRound(){
    const run=series;
    run.waiting=false;
    const number=run.rows.length+1;
    const fraction=number.toLocaleString(lang)+' / '+run.goal.toLocaleString(lang);
    let remaining=number,prize='';
    for(const item of run.tiers||[]){
      if(remaining<=item.count){prize=item.name;break}
      remaining-=item.count;
    }
    $('rp-active-prize').textContent=prize;
    spinLabel.textContent=fraction;
    $('spin-button').setAttribute('aria-label',seriesText.title+' '+fraction);
    sayStatus([prize,copy.spinning,fraction].filter(Boolean).join(' · '));
    document.dispatchEvent(new Event('rp:tool-start'));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    physicalSpin(Number($('spin-duration').value),reduced,index=>{
      const name=state.entries[index];
      run.rows.push(recordWinner(name,prize));
      draw();
      sayStatus(renderString(copy.winner,'name',name),'winner');
      chime([659,880]);
      run.waiting=true;
      document.dispatchEvent(new Event('rp:tool-result'));
      if(run.stop||number===run.goal){finishSeries();return}
      // Leave the pointer on the winning slice for a moment before redrawing.
      if(run.manual){
        $('rp-step-position').textContent=prize?fraction+' · '+prize:fraction;
        winner.textContent=name;
        step.returnValue='';
        step.showModal();
        step.scrollTop=winner.scrollTop=0;
      }else run.timer=setTimeout(()=>advance(run),reduced?500:1250);
    });
  }
  function finishSeries(){
    const run=series,last=run.rows.at(-1).name;
    series=null;
    $('rp-active-prize').textContent='';
    completed=run;
    app.classList.remove('rp-running');
    const left=state.raw.filter(entry=>entry!==last);
    // The roster control covers every exclusion since the last manual edit.
    // The report restores only the batch just completed.
    const previous=!!beforeExclusions&&beforeExclusions.names!==run.before;
    beforeExclusions??={names:run.before,example:run.example};
    $('rp-series-restore').lastChild.textContent=previous?seriesText.restoreSeries:seriesText.restore;
    applyList(left,run.example&&left.length>0,true);
    lock(false);
    $('spin-button').setAttribute('aria-label',spinAria);
    const count=run.rows.length.toLocaleString(lang)+' / '+run.goal.toLocaleString(lang);
    sayStatus(completeLabel+' · '+count,'winner');
    lastBatch={rows:run.rows,goal:run.goal};
    if(run.rows.length<run.goal)continuation=run;
    syncBatch();
    showBatch(run);
  }
  // Resume only a contiguous, untouched batch. Never reconstruct eligibility
  // or a prize plan from a saved history file.
  const resumeButton=$('rp-resume-series');
  function canResume(run){
    return !!continuation&&run?.rows===continuation.rows&&!!batchRange()&&
      run.rows.at(-1)===state.history.at(-1)&&listed.size>=run.goal-run.rows.length;
  }
  resumeButton.onclick=()=>{
    if(state.busy||!report.open||!canResume(completed))return;
    series={...continuation,rows:continuation.rows.slice(),stop:false,waiting:false};
    report.close();
    startSeries();
  };
  function showBatch(run){
    resumeButton.hidden=!canResume(run);
    resumeButton.textContent=resumeButton.hidden?'':seriesText.resume+' · '+(run.rows.length+1).toLocaleString(lang)+' / '+run.goal.toLocaleString(lang);
    $('rp-series-restore').hidden=!run.before;
    $('rp-series-total').textContent=run.rows.length.toLocaleString(lang)+' / '+run.goal.toLocaleString(lang);
    const list=$('rp-series-list');
    list.replaceChildren();
    for(const {name,prize} of run.rows){
      const row=document.createElement('li'),value=document.createElement('bdi');
      if(prize){
        const tag=document.createElement('bdi');
        tag.className='rp-series-prize';tag.textContent=prize;row.append(tag);
      }
      value.textContent=name;row.append(value);list.append(row);
    }
    $('rp-series-error').hidden=true;
    report.showModal();
    list.scrollTop=0;report.scrollTop=0;
  }
  $('rp-series-restore').onclick=()=>{
    if(!completed?.before)return;
    setList(completed.before,completed.example,true,beforeExclusions?.names!==completed.before,true);
    report.close();
  };
  $('rp-series-excel').onclick=()=>{
    if(!completed)return;
    const t=actionsCopy;
    try{
      const sheet=nextTools.workbook(completed.rows.map(({name,time,prize})=>({name,time,prize})),t);
      window.PickWorkbook.download(sheet,'randomly-pick-series-'+Date.now());
    }catch{
      $('rp-series-error').textContent=t.error;
      $('rp-series-error').hidden=false;
    }
  };
  report.onclose=()=>{
    if(report.open)return;
    const source=completed===lastBatch?review:launch;
    completed=null;
    resetSeriesCopy?.();
    $('rp-series-list').replaceChildren();
    if(!state.busy)source.focus({preventScroll:true});
  };
  function recordWinner(name,prize){
    discardSeriesDraft();
    continuation=null;
    const entry={draw:++lastDraw,name,time:new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',second:'2-digit'})};
    if(prize)entry.prize=prize;
    state.history.push(entry);
    history(true);
    return entry;
  }
  const reveal=document.createElement('button');
  reveal.type='button';reveal.id='rp-reveal-spin';reveal.hidden=true;
  reveal.textContent=copy.revealSpin;
  $('rp-shuffle').after(reveal);
  // Shared by the transient readout and the final decision.
  function atPointer(demoCount=0){
    const n=demoCount||state.entries.length;
    const index=Math.floor((360-state.rotation%360)*n/360+.5)%n;
    return demoCount?index:ticketOrder[index];
  }
  function physicalSpin(seconds,reduced,complete,demoCount=0){
    // Angles are clockwise degrees. The dynamics never use names or segment count.
    // Speed decays with the square of the remaining time, reaching zero
    // smoothly. Vary launch speed by one full turn of total travel.
    const speed=1188+RLTRandom.float()*1080/seconds;
    const initial=state.rotation, started=performance.now();
    canvas.style.transition='none';
    const preview=!reduced&&state.entries.length>=30;
    let lastRead=-Infinity,animation,settled=false;
    // Finish the same trajectory at its endpoint. Never roll a second launch speed.
    function frame(now,immediate=false){
      if(settled)return;
      const elapsed=reduced||immediate?seconds:Math.max(0,Math.min(seconds,(now-started)/1000));
      const remaining=1-elapsed/seconds;
      state.rotation=initial+speed*seconds/3*(1-remaining**3);
      canvas.style.transform='rotate('+state.rotation+'deg)';
      if(preview&&(now-lastRead>=100||elapsed===seconds)){
        pointerName.textContent=state.entries[atPointer()];
        lastRead=now;
      }
      if(elapsed<seconds){
        animation=requestAnimationFrame(frame);
        return;
      }
      settled=true;reveal.hidden=true;reveal.onclick=null;
      // Ticket 0 is centered at twelve o'clock on the unrotated canvas.
      // Read the local angle exactly beneath that fixed pointer.
      state.rotation%=360;
      // Use the same single-turn value for the painted pointer and a locale restore.
      canvas.style.transform='rotate('+state.rotation+'deg)';
      const winner=atPointer(demoCount);
      setTimeout(()=>{
        pointerName.textContent='';
        complete(winner);
      },reduced?180:40);
    }
    if(reduced)frame(started);
    else{
      if(!series){
        reveal.hidden=false;
        reveal.onclick=()=>{
          cancelAnimationFrame(animation);
          frame(performance.now(),true);
        };
      }
      animation=requestAnimationFrame(frame);
    }
  }
  function revealDial(){
    if(projector.open||innerWidth>960)return;
    const {bottom}=stage.querySelector('.rp-disc').getBoundingClientRect();
    const {top}=stage.querySelector('.rp-pointer').getBoundingClientRect();
    if(bottom-top+16>innerHeight)return;
    const shift=top<0?top-8:bottom>innerHeight?bottom-innerHeight+8:0;
    if(shift)window.scrollBy({top:shift,behavior:'instant'});
  }
  // The practice result lives outside the real award and export pipeline.
  const demo=document.createElement('dialog');
  demo.id='rp-trial-result';demo.setAttribute('aria-labelledby','rp-trial-name');
  demo.setAttribute('aria-describedby','rp-trial-note');
  demo.innerHTML='<div class="rp-dialog-top"><span></span>'+close+'</div>'+
    '<h2 id="rp-trial-name"></h2><p id="rp-trial-note"></p>'+
    '<div class="rp-result-tools"><button type="button"></button><button type="button" class="rp-primary"></button></div>';
  app.append(demo);
  demo.querySelector('span').textContent=L[9];
  $('rp-trial-note').textContent=tryNote;
  const [again,enter]=demo.querySelectorAll('.rp-result-tools button');
  again.textContent=L[12];enter.textContent=tryEnter;
  demo.querySelector('[data-close]').onclick=()=>demo.close();
  enter.onclick=()=>{demo.close();text.focus();text.scrollIntoView({block:'nearest'})};
  again.onclick=()=>{demo.close();spin()};
  function practice(){
    lock(true);revealDial();sayStatus(tryTitle);
    physicalSpin(Number($('spin-duration').value),matchMedia('(prefers-reduced-motion: reduce)').matches,index=>{
      lock(false);draw();sayStatus('');
      $('rp-trial-name').textContent=renderString(copy.winner,'name',sample[index]);
      demo.showModal();enter.focus({preventScroll:true});
      document.dispatchEvent(new Event('rp:wheel-try'));
    },sample.length);
  }
  function spin(){
    if(state.busy||pendingAward||award.open||setup.open||report.open||odds.open||detail.open||demo.open)return;
    if(trial){practice();return}
    const n=state.entries.length;
    if(!n){dismissView();setListError(true);return}
    document.dispatchEvent(new Event('rp:tool-start'));
    lock(true);revealDial();sayStatus(copy.spinning);chime([440,554,659]);
    const auto=exclude.checked,seconds=Number($('spin-duration').value);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    physicalSpin(seconds,reduced,finish);
    function finish(winner){
      const name=state.entries[winner];
      const result=renderString(copy.winner,'name',name);
      const entry=recordWinner(name);
      pendingAward={winner,auto,entry};
      lock(false);showSingleWinner(entry,false);
      const last=auto&&n===1;
      $('rp-result').textContent=result;
      library?.result(entry);
      // Check eligible slices only. A repeated row in a deduplicated roster cannot win again.
      const others=dup.checked?listed.get(name)-1:0;
      let note=last?completeLabel:auto?remainingLabel:repeatLabel;
      if(others>0 && copy.duplicateAuto && copy.duplicateManual){
        note=auto?copy.duplicateAuto:copy.duplicateManual;
        if(auto && others===n-1 && copy.onlySame)note=copy.onlySame;
      }
      $('rp-round').textContent=renderString(renderString(note,'count',(n-1).toLocaleString(lang)),'same',others.toLocaleString(lang));
      if(purpose&&!auto&&!others){
        const chance=new Intl.NumberFormat(lang,{style:'percent',maximumSignificantDigits:3}).format(1/n);
        $('rp-round').textContent=oddsTitle+' · '+chance;
      }
      $('rp-remove').hidden=auto;
      const same=$('rp-remove-same');
      same.hidden=!others;
      same.textContent=others?renderString(copy.excludeName,'n',(others+1).toLocaleString(lang)):'';
      $('rp-again').disabled=last;$('rp-again').hidden=last;
      $('rp-finish').hidden=!last;
      chime([523,659,784,1047]);award.showModal();
      award.scrollTop=0;$('rp-result').scrollTop=0;
      draw();burst();
      document.dispatchEvent(new Event('rp:tool-result'));
    }
  }
  // Settle once, including when Escape closes the native dialog. A repeat
  // must use the updated roster before starting the next spin.
  function endAward(action){
    if(!pendingAward)return;
    const {winner,auto,entry}=pendingAward;
    pendingAward=null;
    if(auto||action==='remove'||action==='same'){
      const left=action==='same'?state.raw.filter(name=>name!==entry.name):without(winner);
      beforeExclusions??={names:state.raw,example:state.example};
      setList(left,state.example&&left.length>0,true,true);
      showSingleWinner(entry,true);
    }
    if(award.open)award.close();
    if(action==='again'&&state.entries.length){spin();return}
    if(action==='history'){
      dismissView();
      log.focus({preventScroll:true});
      $('history-card').scrollIntoView({block:'nearest'});
      return;
    }
    const target=state.entries.length?$('spin-button'):projector.open?leave:$('winner-banner');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  }
  award.onclose=()=>{if(!award.open)endAward()};
  $('rp-remove').onclick=()=>endAward('remove');
  $('rp-remove-same').onclick=()=>endAward('same');
  $('rp-again').onclick=()=>endAward('again');
  $('rp-finish').onclick=()=>endAward('history');
  $('spin-button').onclick=spin;
  const spinAria=copy.spinButtonLabel.includes(readyLabel)?copy.spinButtonLabel:readyLabel+' · '+copy.spinButtonLabel;
  $('spin-button').setAttribute('aria-label',spinAria);
  function spinShortcut(e){
    // Respect scrolling, input methods, dialogs and native button activation.
    if(e.code!=='Space'||e.defaultPrevented||e.repeat||e.isComposing||e.keyCode===229||
      e.shiftKey||e.altKey||e.ctrlKey||e.metaKey||e.target!==document.body||
      state.busy||document.querySelector('dialog[open]'))return;
    const button=$('spin-button');
    const {left,top,width,height}=button.getBoundingClientRect();
    if(button.disabled||!width||!height||!button.contains(document.elementFromPoint(left+width/2,top+height/2)))return;
    e.preventDefault();spin();
  }
  document.addEventListener('keydown',spinShortcut);
  for(const el of document.querySelectorAll('#guide [id]')){
    const key=el.id.replace(/-([a-z])/g,(_,s)=>s.toUpperCase());if(copy[key])el.textContent=copy[key];
  }
  history();setList([]);delete text.dataset.sheet;
  let restored=false,presetSettings;
  const wheelIO={
    isPreset:()=>library?.pristine(),
    rosterLabels:{entries:entryLabel,tickets:ticketLabel,results:copy.historyTitle},
    lang,closeLabel:L[8],
    locked:()=>state.busy||award.open,
    read:()=>({batch:batchRange(),
      run:canResume(lastBatch)?{
        manual:continuation.manual,example:continuation.example,tiers:continuation.tiers,
        before:continuation.before===beforeExclusions?.names?true:continuation.before
      }:undefined,
      angle:shownRecord&&shownRecord.entry===state.history.at(-1)?(shownRecord.excluded?null:state.rotation):undefined,
      before:beforeExclusions,names:state.raw,history:state.history,lastDraw,sound:sound.checked,example:state.example,settings:{
      duplicates:dup.checked,exclude:exclude.checked,seconds:Number($('spin-duration').value),palette:state.palette
    }}),
    apply:({settings,names,before,angle,batch,run,history:past,lastDraw:serial,sound:soundOn,example=false,preset=false})=>{
      if(state.busy||award.open)return;
      if(typeof soundOn==='boolean')sound.checked=soundOn;
      if(preset){presetSettings=settings;return}
      restored=true;
      if(!names)return;
      dup.checked=settings.duplicates;exclude.checked=settings.exclude;
      $('spin-duration').value=settings.seconds;$('spin-duration').oninput();
      removals.length=0;state.palette=settings.palette;state.history=past.map((entry,i)=>({...entry,draw:entry.draw??i+1}));
      lastDraw=serial??state.history.at(-1)?.draw??0;
      lastBatch=batch?{rows:state.history.slice(batch.start,batch.start+batch.size),goal:batch.goal}:null;
      query.value='';page=0;log.scrollTop=0;
      beforeExclusions=before||null;
      setList(names,example,true,true,false);
      if(!names.length)delete text.dataset.sheet;
      if(run&&lastBatch)continuation={...run,...lastBatch};
      history();
      restoreTurn(angle);
    }
  };
  filePanel=window.RPWheelFile?.mount(wheelIO);
  // The return address is a browser history entry, never a name or a URL parameter.
  // Restore only a deliberate Back to this exact wheel, and consume the transfer once.
  function backFromWeights(){
    const key='rp:wheel:back-from-weights';
    try{
      const raw=sessionStorage.getItem(key);
      if(!raw)return;
      sessionStorage.removeItem(key);
      const back=JSON.parse(raw),age=Date.now()-back.created;
      if(!Number.isSafeInteger(back.created)||age<0||age>=90000||
         !back.entry||back.entry!==window.navigation?.currentEntry?.id||
         back.route!==location.pathname||performance.getEntriesByType('navigation')[0]?.type!=='back_forward')return;
      const parsed=window.RPWheelFile?.parseSnapshot(JSON.stringify({...back,saved:back.created}),lang,Date.now());
      // The final automatic exclusion leaves no eligible names. The log
      // and the source roster for Restore still belong to this exact visit.
      if(parsed?.names?.length||parsed?.history?.length)return parsed;
    }catch{}
  }
  // A page restored by the browser already has the original roster and dialog.
  window.addEventListener('pageshow',event=>{
    if(event.persisted)try{sessionStorage.removeItem('rp:wheel:back-from-weights')}catch{}
  });
  const returnSnapshot=backFromWeights();
  if(!restored&&returnSnapshot)wheelIO.apply(returnSnapshot);
  const planned=paste.fromChooser?.('wheel');
  if(planned){
    continuation=null;lastBatch=null;removals.length=0;state.history=[];lastDraw=0;
    setList(planned.names);history();
    document.dispatchEvent(new Event('rp:tool-handoff'));
  }
  const preset=/^#wheel-(\d{1,4})-(\d{1,4})$/.exec(location.hash);
  if(preset&&!planned&&trial){
    const result=PickTickets.build({start:preset[1],end:preset[2]});
    if(!result.error&&result.names.length>1)setList(result.names);
  }
  const lesson=!planned&&!restored&&attendance?.lesson?.(location.hash);
  if(lesson){
    // A one-time setup request, not a shareable list. Reload must not reopen it.
    try{window.history.replaceState(window.history.state,'',location.pathname+location.search)}catch{}
    exclude.checked=true;
    setList(lesson.names);
  }
  library=collection?.mount({...wheelIO,presetSettings,readRecord:()=>detail.open?openedRecord:null,storageError,palettes,drawTheme,restored:restored||!!planned||!!lesson,
    absentCount:()=>attendance?.snapshot()?.away.size||0,defaultList:copy.textareaPlaceholder,screenTitle:$('hero-title').textContent,
    copyText:actionsCopy.copyPrompt,copyOK:actionsCopy.copied,limit:$('rpf-dialog')?.dataset.limit||storageError});
  if(lesson){
    library?.rememberRange({first:'1',last:lesson.end});
    launch.focus({preventScroll:true});
    openSeriesSetup(lesson.count);
  }
  if(document.fonts) document.fonts.ready.then(draw);
  window.addEventListener('resize',()=>{if(!state.busy)draw()});
})();
