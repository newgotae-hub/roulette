/* The wheel uses the same participants, rendering and draw state in every locale. */
(() => {
  'use strict';
  const {lang, icon, base, names: toolNames} = window.RPick;
  const $ = id=>document.getElementById(id);
  const copy=JSON.parse($('rp-copy').textContent);
  const labels={
    ko:'민준 서연 지훈 하윤 도윤 수아 예준 지우|이름이나 항목 추가|추가|여러 개 입력|섞기|추첨 설정|색상 변경|전체 삭제|닫기|예시 명단|명단 편집|당첨자 제외|한 번 더|이 명단으로 팀 나누기|명단을 모두 지울까요?|돌리는 중|예시 불러오기|항목 삭제|명단을 붙여넣으세요|추첨할 사람이 없습니다. 명단을 추가해 주세요.',
    en:'Alex Mia Jamie Noah Luna Kai Ella Max|Add a name or choice|Add|Bulk edit|Shuffle|Settings|Change colors|Clear all|Close|Sample list|Edit entries|Remove winner|Spin again|Use this list for teams|Clear all entries?|Spinning|Try a sample|Delete entry|Paste a list|No entries left. Add more names.',
    ja:'太郎 花子 健太 美咲 翔太 葵 大輝 結衣|名前や項目を追加|追加|一括入力|シャッフル|抽選設定|配色変更|全て削除|閉じる|サンプル|リスト編集|当選者を除外|もう一度|チーム分けに使う|全て削除しますか？|抽選中|例を使う|項目を削除|リストを貼り付け|候補がありません。',
    'zh-cn':'小明 小雨 小杰 小雅 小林 小楠 小宇 小梦|添加姓名或选项|添加|批量输入|打乱|抽奖设置|配色|全部清空|关闭|示例|编辑名单|移除中奖者|再抽一次|用此名单分组|清空名单？|抽奖中|加载示例|删除|粘贴名单|请添加新选项。',
    'zh-tw':'小明 小雨 小傑 小雅 小林 小楠 小宇 小夢|加入姓名或選項|加入|批次輸入|打亂|抽獎設定|配色|全部清空|關閉|範例|編輯名單|移除中獎者|再抽一次|用此名單分組|清空名單？|抽獎中|載入範例|刪除|貼上名單|請新增選項。',
    es:'Ana Leo Hugo Zoe Lucas Alma Alex Mia|Añadir una opción|Añadir|Editar lista|Mezclar|Opciones|Colores|Borrar todo|Cerrar|Ejemplo|Editar|Excluir|Girar de nuevo|Formar equipos|¿Borrar la lista?|Girando|Ejemplo|Eliminar|Pegar lista|Añade participantes.',
    fr:'Ana Léo Hugo Zoé Lucas Alma Alex Mia|Ajouter un nom|Ajouter|Modifier|Mélanger|Réglages|Couleurs|Tout effacer|Fermer|Exemple|Modifier|Exclure|Relancer|Former des équipes|Effacer la liste ?|En cours|Exemple|Supprimer|Coller une liste|Ajoutez des noms.',
    de:'Anna Leo Hugo Zoe Lukas Emil Alex Mia|Namen hinzufügen|Hinzufügen|Liste ändern|Mischen|Optionen|Farben|Alle löschen|Schließen|Beispiel|Bearbeiten|Entfernen|Erneut drehen|Teams bilden|Liste löschen?|Drehen|Beispiel|Löschen|Liste einfügen|Namen hinzufügen.',
    'pt-br':'Ana Leo Hugo Zoe Lucas Alma Alex Mia|Adicionar nome|Adicionar|Editar lista|Embaralhar|Opções|Cores|Limpar|Fechar|Exemplo|Editar|Excluir|Girar de novo|Formar times|Limpar lista?|Girando|Exemplo|Excluir|Colar lista|Adicione nomes.',
    it:'Anna Leo Ugo Zoe Luca Alma Alex Mia|Aggiungi nome|Aggiungi|Modifica|Mescola|Opzioni|Colori|Cancella|Chiudi|Esempio|Modifica|Escludi|Gira ancora|Crea squadre|Cancellare tutto?|In corso|Esempio|Elimina|Incolla elenco|Aggiungi nomi.',
    ru:'Аня Лев Ира Олег Макс Даша Маша Юра|Добавить имя|Добавить|Весь список|Перемешать|Настройки|Цвета|Очистить|Закрыть|Пример|Изменить|Убрать|Ещё раз|Разделить на команды|Очистить список?|Вращение|Пример|Удалить|Вставить список|Добавьте имена.',
    ar:'سارة علي نور كريم عمر ليلى آدم مريم|أضف اسماً|إضافة|تعديل القائمة|خلط|الإعدادات|الألوان|مسح الكل|إغلاق|مثال|تعديل|استبعاد|مرة أخرى|إنشاء فرق|مسح القائمة؟|جارٍ الدوران|مثال|حذف|الصق القائمة|أضف أسماء.',
    hi:'आरव सिया रवि मीरा रोहन रिया राज काव्या|नाम जोड़ें|जोड़ें|सूची बदलें|मिलाएँ|सेटिंग|रंग|साफ़ करें|बंद करें|उदाहरण|बदलें|हटाएँ|फिर घुमाएँ|टीमें बनाएँ|सूची हटाएँ?|घूम रहा है|उदाहरण|हटाएँ|सूची डालें|नाम जोड़ें।',
    tr:'Ada Efe Ela Can Mert Ece Ali Oya|Ad ekle|Ekle|Düzenle|Karıştır|Ayarlar|Renkler|Temizle|Kapat|Örnek|Düzenle|Çıkar|Tekrar çevir|Takım oluştur|Liste silinsin mi?|Dönüyor|Örnek|Sil|Listeyi yapıştır|Ad ekleyin.',
    id:'Ari Citra Bima Dewi Eko Fitri Adi Ayu|Tambah nama|Tambah|Edit daftar|Acak|Pengaturan|Warna|Hapus semua|Tutup|Contoh|Edit|Keluarkan|Putar lagi|Buat tim|Hapus daftar?|Berputar|Contoh|Hapus|Tempel daftar|Tambahkan nama.',
    vi:'An Hà Minh Mai Hùng Lan Nam Vy|Thêm tên|Thêm|Sửa danh sách|Trộn|Cài đặt|Màu|Xóa hết|Đóng|Ví dụ|Sửa|Loại|Quay lại|Chia đội|Xóa danh sách?|Đang quay|Ví dụ|Xóa|Dán danh sách|Thêm tên.',
    th:'พลอย ต้น แก้ว มิน เมย์ นนท์ ปอ ฟ้า|เพิ่มชื่อ|เพิ่ม|แก้ไขรายชื่อ|สลับ|ตั้งค่า|สี|ล้างทั้งหมด|ปิด|ตัวอย่าง|แก้ไข|นำออก|หมุนอีกครั้ง|แบ่งทีม|ล้างรายชื่อ?|กำลังหมุน|ตัวอย่าง|ลบ|วางรายชื่อ|เพิ่มชื่อ',
    nl:'Anna Leo Hugo Zoë Lucas Emma Alex Mia|Naam toevoegen|Toevoegen|Lijst bewerken|Schudden|Instellingen|Kleuren|Wissen|Sluiten|Voorbeeld|Bewerken|Verwijderen|Opnieuw|Teams maken|Lijst wissen?|Draaien|Voorbeeld|Verwijderen|Plak de lijst|Voeg namen toe.'
  };
  const [timeLabel,storageError]={"ko":["시각","저장 공간이 차단되어 있어요. 명단을 복사해 주세요."],"en":["Time","Storage unavailable. Please copy the list."],"ja":["時刻","保存できません。名簿をコピーしてください。"],"zh-cn":["时间","无法保存，请复制名单。"],"zh-tw":["時間","無法儲存，請複製名單。"],"es":["Hora","No se pudo guardar. Copia la lista."],"fr":["Heure","Stockage indisponible. Copiez la liste."],"de":["Uhrzeit","Speichern nicht möglich. Liste kopieren."],"pt-br":["Hora","Não foi possível salvar. Copie a lista."],"hi":["समय","सहेज नहीं सके। सूची कॉपी करें।"],"ar":["الوقت","تعذّر الحفظ. انسخ القائمة."],"ru":["Время","Сохранение недоступно. Скопируйте список."],"id":["Waktu","Gagal menyimpan. Salin daftar."],"tr":["Saat","Kaydedilemedi. Listeyi kopyalayın."],"it":["Ora","Salvataggio non disponibile. Copia la lista."],"vi":["Thời gian","Không lưu được. Hãy sao chép danh sách."],"th":["เวลา","บันทึกไม่ได้ โปรดคัดลอกรายชื่อ"],"nl":["Tijd","Opslaan mislukt. Kopieer de lijst."]}[lang];
  const L=labels[lang].split('|');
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
  const opt=(name,label,checked)=>'<label class="rp-option"><span>'+label+'</span><input type="checkbox" id="'+name+'" '+(checked?'checked':'')+'></label>';
  const ko=lang==='ko';
  app.innerHTML=
    '<div class="rp-stage" data-clarity-mask="true" id="roulette-center">'+
    '<div class="rp-disc"><div class="rp-pointer" aria-hidden="true"><svg viewBox="0 0 48 52"><path d="M5 6 Q3 1 9 3 L22 9 Q24 10 26 9 L39 3 Q45 1 43 6 L27 46 Q24 52 21 46 Z" fill="currentColor" stroke="white" stroke-width="2.5"/></svg></div>'+
    '<div id="wheel-shadow"><canvas id="wheel" width="1280" height="1280"></canvas></div>'+
    '<button id="spin-button" class="rp-spin" type="button"><span>'+(ko?'시작':lang==='ja'?'回す':lang==='en'?'Spin':copy.spinButtonLabel)+'</span></button><div id="confetti-layer" aria-hidden="true"></div></div>'+
    '<div class="rp-stage-bar">'+tool('rp-palette','palette',L[6])+'<p id="winner-banner" role="status" aria-live="polite"></p>'+tool('rp-shuffle','shuffle',L[4])+'</div></div>'+
    '<section class="rp-editor" data-clarity-mask="true" id="roulette-controls" aria-labelledby="rp-list-title">'+
    '<div class="rp-card-head"><h2 id="rp-list-title">'+say('users-round')+(ko?'명단 입력':copy.rosterTitle)+'<b id="participant-count" aria-live="polite"></b></h2><button id="reset-list" type="button">'+say('trash-2',15)+(ko?'초기화':L[7])+'</button></div>'+
    '<div id="roster-card"><div id="rp-import"><span id="rp-repeats" role="status" hidden></span><button type="button" id="rp-sample">'+(ko?'예시 넣기':L[16])+'</button></div><textarea id="participant-list" spellcheck="false" autocomplete="off" aria-labelledby="rp-list-title" data-clarity-mask="true"></textarea></div>'+
    '<div id="rp-settings">'+opt('allow-duplicates',ko?'중복 참여':copy.allowDuplicatesLabel,true)+opt('auto-exclude',copy.autoExcludeLabel,false)+opt('sound-toggle',ko?'효과음 재생':copy.soundLabel,true)+
    '<label class="rp-option" for="spin-duration">'+copy.durationLabel+'<b id="spin-duration-label"></b></label><input id="spin-duration" type="range" min="2" max="10" value="4"></div></section>'+
    '<section id="history-card" class="rp-editor" aria-labelledby="rp-history-title" data-clarity-mask="true"><div class="rp-card-head"><h2 id="rp-history-title">'+say('history')+copy.historyTitle+'<b id="rp-wins"></b></h2><button id="export-history" type="button">'+say('download',16)+(ko?'엑셀 저장':copy.exportLabel)+'</button></div><div id="history-list" data-clarity-mask="true"></div></section>'+
    '<div id="rp-bridge"><button type="button" id="rp-to-party">'+say('party-popper',17)+'<span>'+(ko?'게임으로 뽑기':toolNames[2])+'</span>'+say('arrow-right',16)+'</button><button type="button" id="rp-to-teams">'+say('users-round',17)+'<span>'+L[13]+'</span>'+say('arrow-right',16)+'</button></div>'+
    '<dialog id="rp-award" aria-labelledby="rp-result"><div class="rp-dialog-top">'+close+'</div><div class="rp-medal">'+say('trophy',38)+'</div><h2 id="rp-result" data-clarity-mask="true"></h2>'+
    '<div class="rp-result-tools"><button id="rp-remove" type="button">'+L[11]+'</button><button type="button" id="rp-again" class="rp-primary">'+L[12]+'</button></div></dialog>';
  const text=$('participant-list'), sound=$('sound-toggle'), dup=$('allow-duplicates'), exclude=$('auto-exclude');
  // Match keyboard order to the first task. Keep the same inputs on rotation.
  const editor=$('roulette-controls'),stage=$('roulette-center'),settings=$('rp-settings');
  const compact=matchMedia('(max-width:630px)');
  function arrange(){
    if(compact.matches){
      stage.after(settings);
      settings.setAttribute('role','group');
      settings.setAttribute('aria-label',L[5]);
    }else{
      settings.removeAttribute('role');settings.removeAttribute('aria-label');
      editor.append(settings);
    }
  }
  stage.before(editor);
  arrange();
  compact.addEventListener?.('change',arrange);
  const spinLabel=$('spin-button').querySelector('span'), readyLabel=spinLabel.textContent;
  const canvas=$('wheel'),ctx=canvas.getContext('2d'), award=$('rp-award');
  const state={raw:[],entries:[],history:[],palette:0,busy:false,rotation:0,example:false,previous:-1};
  let filePanel;
  const sample=L[0].split(' ');
  const renderString=(value,key,repl)=>value.replace('{'+key+'}',()=>String(repl));
  const paste=window.RPickPaste;
  const sayStatus=(message,kind='')=>{const el=$('winner-banner');el.textContent=message;el.dataset.tone=kind};
  function color(i){
    const pal=palettes[state.palette],last=i>0&&i===state.entries.length-1;
    if(!state.palette)return pal[last&&i%2===0?2:i%2];
    return pal[last&&i%pal.length===0?3:i%pal.length];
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
  function draw(){
    const list=state.entries, n=list.length, pieces=n||(state.palette?8:0), a=2*Math.PI/(pieces||1);
    ctx.clearRect(0,0,1280,1280);ctx.save();ctx.translate(640,640);
    if(!pieces)drawDial();
    const rotation=-Math.PI/2-a/2;
    for(let i=0;i<pieces;i++){
      const start=rotation+i*a;
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,639,start,start+a);ctx.closePath();
      ctx.fillStyle=color(i);ctx.fill();
      if(pieces<=140&&n!==1){ctx.lineWidth=pieces<25?4:1.7;ctx.strokeStyle='#fff';ctx.stroke()}
    }
    for(let i=0;i<pieces;i++){
      ctx.save();ctx.rotate(-Math.PI/2+i*a);
      if(pieces<45){
        ctx.beginPath();ctx.arc(598,0,state.palette?8:6,0,Math.PI*2);
        ctx.fillStyle=state.palette?'#ffffffd9':'#95a1b2';ctx.fill();
      }
      if(n&&n<=165){
        const size=Math.min(innerWidth<=830?74:64,Math.floor(2000/n)), label=Array.from(list[i]);
        ctx.fillStyle=color(i)==='#766bfa'?'#fff':'#111827';ctx.font='710 '+size+'px "Pretendard Variable",sans-serif';
        ctx.textAlign='center';ctx.textBaseline='middle';
        const maxLen=pieces<=10?8:12;
        let val=label.length>maxLen?label.slice(0,maxLen-1).join('')+'…':list[i];
        ctx.translate(391,0);
        // Resolve orientation when the wheel comes to rest, including after a respin.
        const angle=i*a+state.rotation*Math.PI/180;
        if(pieces<11){
          const side=Math.abs(Math.cos(angle))<.18;
          ctx.rotate(side?Math.PI/2-angle:Math.PI/2+(Math.cos(angle)<0?Math.PI:0));
          ctx.fillText(val,0,0,Math.min(320,Math.max(160,1880/n)));
        }else{
          if(Math.sin(angle)<0)ctx.rotate(Math.PI);ctx.fillText(val,0,0,372);
        }
      }
      ctx.restore();
    }
    ctx.restore();
    canvas.setAttribute('aria-label',renderString(copy.count,'count',n));
  }
  const nextTools=window.RPWheelActions;
  if(nextTools)nextTools.panel=nextTools.attach({state,base,notify:message=>sayStatus(message,'error'),blocked:storageError});
  const records=window.RPRecords?.attach($('history-list'),()=>state.history.map(({name,time},i)=>[i+1,name,time,'',0]));
  const log=$('history-list'),back=document.createElement('button');
  let removed=null;
  back.type='button';back.id='rp-undo-record';back.hidden=true;
  back.innerHTML=say('rotate-ccw',16);
  back.append(document.createTextNode(copy.undoRecord));
  log.before(back);
  log.setAttribute('role','group');log.setAttribute('aria-labelledby','rp-history-title');
  back.onclick=()=>{
    if(!removed||state.busy)return;
    const {item,pos}=removed;
    state.history.splice(pos,0,item);removed=null;
    history();
    log.children[state.history.length-pos-1]?.querySelector('button')?.focus();
  };
  function history(newWinner=false){
    back.hidden=!removed;
    log.tabIndex=state.history.length?0:-1;
    if(records)records.hidden=!state.history.length;
    const pane=log;
    // Appending a draw leaves previous indices valid. Edits and imports rebuild them.
    const appendOnly=newWinner&&state.history.length>1&&pane.childElementCount===state.history.length-1;
    if(!appendOnly)pane.replaceChildren();
    $('rp-wins').textContent=state.history.length;
    $('export-history').disabled=!state.history.length;
    nextTools?.panel?.update();
    if(!state.history.length){const empty=document.createElement('div');empty.className='rp-empty';empty.innerHTML=say('trophy',38);empty.append(copy.historyEmpty);pane.append(empty);return}
    const addRow=({name,time},i)=>{
      const row=document.createElement('div');row.className='rp-row rp-winner';
      row.innerHTML='<small></small><strong></strong><time></time><button type="button">'+say('x',16)+'</button>';
      row.children[0].textContent=i+1;row.children[1].textContent=name;row.children[2].textContent=time;
      row.lastChild.setAttribute('aria-label',copy.historyDeleteAria+' '+(i+1));row.lastChild.disabled=state.busy;
      row.lastChild.onclick=()=>{
        if(state.busy)return;
        removed={item:state.history.splice(i,1)[0],pos:i};
        history();back.focus({preventScroll:true});
      };
      if(newWinner&&i===state.history.length-1)row.classList.add('rp-new-record');
      pane.prepend(row);
    };
    if(appendOnly)addRow(state.history.at(-1),state.history.length-1);
    else state.history.forEach(addRow);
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
  const repeats=$('rp-repeats');
  const tally=$('participant-count');
  text.placeholder=copy.textareaPlaceholder;
  function setList(list,example=false,updateText=true){
    if(state.busy)return;
    state.example=example;state.raw=list.slice();
    const unique=new Set(state.raw);
    state.entries=dup.checked?state.raw.slice():[...unique];
    const extra=state.raw.length-unique.size;
    repeats.hidden=!extra;
    repeats.textContent=extra?(repeatLabels[lang]||repeatLabels.en)[dup.checked?0:1].replace('#',extra):'';
    if(updateText)paste.replace(text,state.raw,example);
    const count=state.entries.length;tally.textContent=count;
    editor.classList.toggle('has-entries',count>0);
    $('rp-to-teams').disabled=count<2;$('rp-shuffle').disabled=count<2;$('reset-list').disabled=!text.value;
    $('rp-sample').hidden=!!count&&!example;$('rp-sample').disabled=example;
    state.rotation=0;canvas.style.transition='none';canvas.style.transform='rotate(0deg)';
    draw();sayStatus(example?L[9]:count?renderString(copy.count,'count',count):'');
  }
  const pasteHere=paste.bind(text,$('rp-import'));
  document.addEventListener('paste',e=>{
    if(state.busy||award.open||e.defaultPrevented||e.target.isContentEditable||e.target.closest('input,textarea,select,dialog')||app.getBoundingClientRect().bottom<0)return;
    if(!text.dataset.example)text.setSelectionRange(text.value.length,text.value.length);
    pasteHere(e);if(e.defaultPrevented)text.scrollIntoView({block:'nearest'});
  });
  text.oninput=()=>setList(paste.entries(text),false,false);
  dup.onchange=()=>setList(state.raw,state.example,false);
  $('reset-list').onclick=()=>{if(!state.example&&state.entries.length>1&&!window.confirm(L[14]))return;setList([]);delete text.dataset.sheet;text.focus()};
  $('rp-sample').onclick=()=>{setList(sample,true);text.focus();text.select()};
  // Keep only the palette choice. Names and results never enter persistent storage.
  try{
    const pref=Number(localStorage.getItem('rp:wheel-palette'));
    if(Number.isInteger(pref)&&palettes[pref])state.palette=pref;
  }catch{}
  $('rp-palette').onclick=()=>{
    state.palette=(state.palette+1)%palettes.length;draw();
    try{localStorage.setItem('rp:wheel-palette',String(state.palette))}catch{}
  };
  $('rp-shuffle').onclick=()=>setList(RLTRandom.shuffle(state.raw),state.example);
  function transfer(key,target){
    if(state.busy)return;
    try{if(state.entries.length)sessionStorage.setItem(key,JSON.stringify({names:state.entries,created:Date.now()}));else sessionStorage.removeItem(key);location.assign(target)}
    catch{sayStatus(storageError,'error');text.focus();text.select()}
  }
  $('rp-to-teams').onclick=()=>transfer('rp:teams',base+'team-generator/');
  $('rp-to-party').onclick=()=>transfer('rp:party',base+'party/');
  document.querySelectorAll(':is(.rp-main-nav,#rp-toolbox) a:is([href$="/seating-chart/"],[href$="/party/"],[href$="/team-generator/"])').forEach(link=>{
    link.addEventListener('click',e=>{
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||state.busy||!state.entries.length||state.example)return;
      e.preventDefault();transfer(link.pathname.endsWith('/party/')?'rp:party':link.pathname.endsWith('/seating-chart/')?'rp:seats':'rp:teams',link.href);
    });
  });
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
    if(!state.history.length)return;
    const rows=[[lang==='ko'?'순번':'#',copy.rosterTitle,timeLabel],...state.history.map(({name,time},i)=>[i+1,name,time])];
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
    for(let i=0;i<44;i++){
      const dot=document.createElement('i');dot.className='rp-spark';dot.style.backgroundColor=palettes[state.palette][i%8];
      const a=i*Math.PI/22,r=110+Math.random()*175;
      const wrap=award.open?award:$('confetti-layer');wrap.append(dot);
      const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      const effect=dot.animate([{transform:'translate(0,0) rotate(0deg)',opacity:0},{opacity:1,offset:.09},{transform:'translate('+dx+'px,'+dy+'px) rotate(360deg)',opacity:1,offset:.65},{transform:'translate('+dx+'px,'+(dy+65)+'px) rotate(510deg)',opacity:0}],{duration:1060,delay:Math.random()*100,easing:'ease-out'});
      effect.onfinish=()=>dot.remove();
    }
  }
  function lock(busy){
    state.busy=busy;
    back.disabled=busy;
    for(const btn of log.querySelectorAll('button'))btn.disabled=busy;
    filePanel?.lock(busy);
    nextTools?.panel?.update();
    if(records)records.disabled=busy;
    spinLabel.textContent=busy?'…':readyLabel;
    for(const id of ['participant-list','reset-list','rp-shuffle','spin-button','rp-to-teams','rp-to-party','rp-palette','allow-duplicates','auto-exclude','rp-sample','spin-duration'])$(id).disabled=busy;
    if(!busy){$('reset-list').disabled=!text.value;$('rp-to-teams').disabled=state.entries.length<2;$('rp-shuffle').disabled=state.entries.length<2;$('rp-sample').disabled=state.example}
    app.classList.toggle('is-spinning',busy);
  }
  function without(index){
    const selected=state.entries[index];
    return state.raw.filter((name,i)=>dup.checked?i!==index:name!==selected);
  }
  function removeWinner(){
    if(state.previous<0)return;
    const left=without(state.previous);state.previous=-1;
    const result=$('winner-banner').textContent;setList(left,state.example);sayStatus(result,'winner');
  }
  function physicalSpin(seconds,reduced,complete){
    // Angles are clockwise degrees. The dynamics never use names or segment count.
    // Speed decays with the square of the remaining time, reaching zero
    // smoothly. Vary launch speed by one full turn of total travel.
    const speed=1188+RLTRandom.float()*1080/seconds;
    const initial=state.rotation, started=performance.now();
    canvas.style.transition='none';
    function frame(now){
      const elapsed=reduced?seconds:Math.max(0,Math.min(seconds,(now-started)/1000));
      const remaining=1-elapsed/seconds;
      state.rotation=initial+speed*seconds/3*(1-remaining**3);
      canvas.style.transform='rotate('+state.rotation+'deg)';
      if(elapsed<seconds){
        requestAnimationFrame(frame);
        return;
      }
      // Segment 0 is centered at twelve o'clock on the unrotated canvas.
      // Read the local angle exactly beneath that fixed pointer.
      state.rotation%=360;
      const n=state.entries.length;
      const winner=Math.floor((360-state.rotation)*n/360+.5)%n;
      setTimeout(()=>complete(winner),reduced?180:40);
    }
    if(reduced)frame(started);
    else requestAnimationFrame(frame);
  }
  function spin(){
    if(state.busy||award.open)return;
    const n=state.entries.length;
    if(!n){sayStatus(copy.noParticipants,'error');text.focus();return}
    document.dispatchEvent(new Event('rp:tool-start'));
    lock(true);sayStatus(copy.spinning);chime([440,554,659]);
    const auto=exclude.checked,seconds=Number($('spin-duration').value);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    physicalSpin(seconds,reduced,finish);
    function finish(winner){
      const name=state.entries[winner];
      const result=renderString(copy.winner,'name',name);
      state.history.push({name,time:new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',second:'2-digit'})});
      state.previous=winner;history(true);lock(false);sayStatus(result,'winner');
      $('rp-result').textContent=result;$('rp-remove').hidden=auto;
      $('rp-again').disabled=auto&&n===1;$('rp-again').hidden=auto&&n===1;

      if(auto)award.dataset.remove='1';else delete award.dataset.remove;
      chime([523,659,784,1047]);award.showModal();draw();burst();
    document.dispatchEvent(new Event('rp:tool-result'));
    }
  }
  function endAward(){
    if(award.dataset.remove==='1'){delete award.dataset.remove;removeWinner();if(!state.entries.length)sayStatus(L[19],"error")}
  }
  award.onclose=endAward;
  $('rp-remove').onclick=()=>{removeWinner();award.close()};
  $('rp-again').onclick=()=>{endAward();award.close();spin()};
  $('spin-button').onclick=spin;
  $('spin-button').setAttribute('aria-label',copy.spinButtonLabel.includes(readyLabel)?copy.spinButtonLabel:readyLabel+' · '+copy.spinButtonLabel);
  document.addEventListener('keydown',e=>{
    if(!e.repeat&&e.code==='Space'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.target===document.body&&app.getBoundingClientRect().bottom>120){
      e.preventDefault();spin();
    }
  });
  for(const el of document.querySelectorAll('#guide [id]')){
    const key=el.id.replace(/-([a-z])/g,(_,s)=>s.toUpperCase());if(copy[key])el.textContent=copy[key];
  }
  history();setList([]);delete text.dataset.sheet;
  filePanel=window.RPWheelFile?.mount({
    lang,closeLabel:L[8],
    locked:()=>state.busy||award.open,
    read:()=>({names:state.raw,history:state.history,sound:sound.checked,example:state.example,settings:{
      duplicates:dup.checked,exclude:exclude.checked,seconds:Number($('spin-duration').value),palette:state.palette
    }}),
    apply:({settings,names,history:past,sound:soundOn,example=false})=>{
      if(state.busy||award.open)return;
      if(typeof soundOn==='boolean')sound.checked=soundOn;
      if(!names)return;
      dup.checked=settings.duplicates;exclude.checked=settings.exclude;
      $('spin-duration').value=settings.seconds;$('spin-duration').oninput();
      removed=null;state.palette=settings.palette;state.history=past;state.previous=-1;
      setList(names,example);history();
    }
  });
  const planned=paste.fromChooser?.('wheel');
  if(planned){
    state.history=[];state.previous=-1;
    setList(planned.names);history();
    document.dispatchEvent(new Event('rp:tool-handoff'));
  }
  if(document.fonts) document.fonts.ready.then(draw);
  window.addEventListener('resize',()=>{if(!state.busy)draw()});
})();
