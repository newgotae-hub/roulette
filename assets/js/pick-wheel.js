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
  const twists={
    ko:['반전 모드','역회전!','다시 앞으로!'],
    en:['Reversal mode','Reverse!','Bounce back!'],
    ja:['逆転モード','逆回転！','跳ね返り！'],
    'zh-cn':['反转模式','反转！','回弹！'],
    'zh-tw':['反轉模式','反轉！','回彈！'],
    es:['Modo sorpresa','¡Giro inverso!','¡Rebote!'],
    fr:['Mode surprise','Demi-tour !','Rebond !'],
    de:['Richtungswechsel','Rückwärts!','Zurück!'],
    'pt-br':['Modo surpresa','Ao contrário!','Rebote!'],
    it:['Modalità sorpresa','Inversione!','Rimbalzo!'],
    ru:['Режим реверса','Назад!','Отскок!'],
    ar:['وضع الانعكاس','دوران عكسي!','ارتداد!'],
    hi:['उलटी चाल','उलटा घुमाव!','फिर आगे!'],
    tr:['Ters dönüş modu','Tersine!','Geri sekti!'],
    id:['Mode balik arah','Balik arah!','Memantul!'],
    vi:['Chế độ đảo chiều','Đảo chiều!','Bật lại!'],
    th:['โหมดกลับทิศ','หมุนย้อน!','เด้งกลับ!'],
    nl:['Omkeren','Andersom!','Terug!']
  }[lang];
  const bolt='<svg width="16" height="16" viewBox="0 0 20 20" fill="#ffb62c" stroke="#b75919" stroke-width="1.45" stroke-linejoin="round" aria-hidden="true"><path d="M11.6 1 3 11h5.4L7 19 17 7.6h-6.5Z"/></svg>';
  const palettes=[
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
    '<div class="rp-stage" data-clarity-mask="true" id="roulette-center"><div class="rp-decor" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>'+
    '<div class="rp-disc"><div class="rp-pointer" aria-hidden="true"><svg viewBox="0 0 56 65"><path d="M8 25A21.5 21.5 0 1 1 48 25L31 58Q28 63 25 58Z" fill="#1b2140" stroke="white" stroke-width="4"/><circle cx="28" cy="19" r="7" fill="white"/></svg></div>'+
    '<div id="wheel-shadow"><canvas id="wheel" width="1280" height="1280"></canvas></div>'+
    '<button id="spin-button" class="rp-spin" type="button">'+say('rotate-ccw',24)+'<span>'+(ko?'시작':lang==='ja'?'回す':lang==='en'?'SPIN':copy.spinButtonLabel)+'</span></button><div id="confetti-layer" aria-hidden="true"></div></div>'+
    '<div class="rp-stage-bar">'+tool('rp-palette','palette',L[6])+'<p id="winner-banner" role="status" aria-live="polite"></p>'+tool('rp-shuffle','shuffle',L[4])+'</div></div>'+
    '<section class="rp-editor" data-clarity-mask="true" id="roulette-controls" aria-labelledby="rp-list-title">'+
    '<div class="rp-card-head"><h2 id="rp-list-title">'+say('users-round')+(ko?'명단 입력':copy.rosterTitle)+'<b id="participant-count" aria-live="polite"></b></h2><button id="reset-list" type="button">'+say('trash-2',15)+(ko?'초기화':L[7])+'</button></div>'+
    '<div id="roster-card"><div id="rp-import"><button type="button" id="rp-sample">'+(ko?'예시 넣기':L[16])+'</button></div><textarea id="participant-list" spellcheck="false" autocomplete="off" aria-labelledby="rp-list-title" data-clarity-mask="true"></textarea></div>'+
    '<div id="rp-settings">'+opt('reversal-mode',bolt+twists[0],true)+opt('allow-duplicates',ko?'중복 참여':copy.allowDuplicatesLabel,true)+opt('auto-exclude',copy.autoExcludeLabel,false)+opt('sound-toggle',ko?'효과음 재생':copy.soundLabel,true)+
    '<label class="rp-option" for="spin-duration">'+copy.durationLabel+'<b id="spin-duration-label"></b></label><input id="spin-duration" type="range" min="2" max="10" value="4"></div></section>'+
    '<section id="history-card" class="rp-editor" aria-labelledby="rp-history-title" data-clarity-mask="true"><div class="rp-card-head"><h2 id="rp-history-title">'+say('history')+copy.historyTitle+'<b id="rp-wins"></b></h2><button id="export-history" type="button">'+say('download',16)+(ko?'엑셀 저장':copy.exportLabel)+'</button></div><div id="history-list" data-clarity-mask="true"></div></section>'+
    '<div id="rp-bridge"><button type="button" id="rp-to-party">'+say('party-popper',17)+'<span>'+(ko?'게임으로 뽑기':toolNames[2])+'</span>'+say('arrow-right',16)+'</button><button type="button" id="rp-to-teams">'+say('users-round',17)+'<span>'+L[13]+'</span>'+say('arrow-right',16)+'</button></div>'+
    '<dialog id="rp-award" aria-labelledby="rp-result"><div class="rp-dialog-top">'+close+'</div><div class="rp-medal">'+say('trophy',38)+'</div><h2 id="rp-result" data-clarity-mask="true"></h2>'+
    '<div class="rp-result-tools"><button id="rp-remove" type="button">'+L[11]+'</button><button type="button" id="rp-again" class="rp-primary">'+L[12]+'</button></div></dialog>';
  const text=$('participant-list'), sound=$('sound-toggle'), dup=$('allow-duplicates'), exclude=$('auto-exclude');
  const spinLabel=$('spin-button').querySelector('span'), readyLabel=spinLabel.textContent;
  const canvas=$('wheel'),ctx=canvas.getContext('2d'), award=$('rp-award');
  const state={raw:[],entries:[],history:[],palette:0,busy:false,rotation:0,example:false,previous:-1};
  const sample=L[0].split(' ');
  const renderString=(value,key,repl)=>value.replace('{'+key+'}',()=>String(repl));
  const paste=window.RPickPaste;
  const sayStatus=(message,kind='')=>{const el=$('winner-banner');el.textContent=message;el.dataset.tone=kind};
  function color(i){const pal=palettes[state.palette];return pal[i%pal.length===0&&i>0&&i===state.entries.length-1?3:i%pal.length]}
  function draw(){
    const list=state.entries, n=list.length, pieces=n||8, a=2*Math.PI/pieces;
    ctx.clearRect(0,0,1280,1280);ctx.save();ctx.translate(640,640);
    const rotation=-Math.PI/2-a/2;
    for(let i=0;i<pieces;i++){
      const start=rotation+i*a;
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,639,start,start+a);ctx.closePath();
      ctx.fillStyle=color(i);ctx.fill();
      if(pieces<=140&&n!==1){ctx.lineWidth=pieces<25?5:1.7;ctx.strokeStyle='#ffffffea';ctx.stroke()}
    }
    for(let i=0;i<pieces;i++){
      ctx.save();ctx.rotate(-Math.PI/2+i*a);
      if(pieces<45){ctx.beginPath();ctx.arc(598,0,8,0,Math.PI*2);ctx.fillStyle='#ffffffd9';ctx.fill()}
      if(n&&n<=165){
        const size=Math.min(innerWidth<=830?67:55,Math.floor(1940/n)), label=Array.from(list[i]);
        ctx.fillStyle=color(i)==='#766bfa'?'#fff':'#1a2240';ctx.font='740 '+size+'px "Pretendard Variable",sans-serif';
        ctx.textAlign='center';ctx.textBaseline='middle';
        const maxLen=pieces<=10?8:12;
        let val=label.length>maxLen?label.slice(0,maxLen-1).join('')+'…':list[i];
        ctx.translate(391,0);
        if(pieces<11){
          ctx.rotate(Math.PI/2+(Math.cos(i*a)<-.01?Math.PI:0));
          if(i*a===Math.PI/2||i*a===1.5*Math.PI)ctx.rotate(i*a===Math.PI/2?-Math.PI/2:Math.PI/2);
          ctx.fillText(val,0,0,Math.min(320,Math.max(160,1880/n)));
        }else{
          if(Math.sin(i*a)<0)ctx.rotate(Math.PI);ctx.fillText(val,0,0,372);
        }
      }
      ctx.restore();
    }
    ctx.restore();
    canvas.setAttribute('aria-label',renderString(copy.count,'count',n));
  }
  function history(){
    const pane=$('history-list');pane.replaceChildren();$('rp-wins').textContent=state.history.length;
    $('export-history').disabled=!state.history.length;
    if(!state.history.length){const empty=document.createElement('div');empty.className='rp-empty';empty.innerHTML=say('trophy',38);empty.append(copy.historyEmpty);pane.append(empty);return}
    state.history.forEach(({name,time},i)=>{
      const row=document.createElement('div');row.className='rp-row rp-winner';
      row.innerHTML='<small></small><strong></strong><time></time><button type="button">'+say('x',16)+'</button>';
      row.children[0].textContent=i+1;row.children[1].textContent=name;row.children[2].textContent=time;
      row.lastChild.setAttribute('aria-label',copy.historyDeleteAria+' '+(i+1));row.lastChild.onclick=()=>{state.history.splice(i,1);history()};
      pane.prepend(row);
    });
  }
  const tally=$('participant-count');
  text.placeholder=ko?'엑셀 명단을 여기에 붙여넣으세요.\n\n직접 입력할 때는 줄바꿈이나 쉼표로 이름을 구분하세요.':copy.textareaPlaceholder;
  function setList(list,example=false,updateText=true){
    if(state.busy)return;
    state.example=example;state.raw=list.slice();state.entries=dup.checked?state.raw.slice():[...new Set(state.raw)];
    if(updateText)paste.replace(text,state.raw,example);
    const count=state.entries.length;tally.textContent=count;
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
  $('rp-palette').onclick=()=>{state.palette=(state.palette+1)%palettes.length;draw()};
  $('rp-shuffle').onclick=()=>setList(RLTRandom.shuffle(state.raw),state.example);
  function transfer(key,target){
    if(state.busy)return;
    try{if(state.entries.length)sessionStorage.setItem(key,JSON.stringify({names:state.entries,created:Date.now()}));else sessionStorage.removeItem(key);location.assign(target)}
    catch{sayStatus(storageError,'error');text.focus();text.select()}
  }
  $('rp-to-teams').onclick=()=>transfer('rp:teams',base+'team-generator/');
  $('rp-to-party').onclick=()=>transfer('rp:party',base+'party/');
  document.querySelectorAll('.rp-main-nav a[href$="/party/"],.rp-main-nav a[href$="/team-generator/"]').forEach(link=>{
    link.addEventListener('click',e=>{
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||state.busy||!state.entries.length||state.example)return;
      e.preventDefault();transfer(link.pathname.endsWith('/party/')?'rp:party':'rp:teams',link.href);
    });
  });
  document.querySelectorAll('.rp-wheel-layout [data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  $('spin-duration').oninput=()=>$('spin-duration-label').textContent=renderString(copy.seconds,'value',$('spin-duration').value);
  $('spin-duration').oninput();
  $('export-history').onclick=()=>{
    if(!state.history.length)return;
    const rows=[[lang==='ko'?'순번':'#',copy.rosterTitle,timeLabel],...state.history.map(({name,time},i)=>[i+1,name,time])];
    const csv=rows.map(row=>row.map(x=>'"'+String(x).replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n');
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
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(let i=0;i<44;i++){
      const dot=document.createElement('i');dot.className='rp-spark';dot.style.backgroundColor=palettes[0][i%8];
      const a=i*Math.PI/22,r=110+Math.random()*175;
      const wrap=award.open?award:$('confetti-layer');wrap.append(dot);
      const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      const effect=dot.animate([{transform:'translate(0,0) rotate(0deg)',opacity:0},{opacity:1,offset:.09},{transform:'translate('+dx+'px,'+dy+'px) rotate(360deg)',opacity:1,offset:.65},{transform:'translate('+dx+'px,'+(dy+65)+'px) rotate(510deg)',opacity:0}],{duration:1060,delay:Math.random()*100,easing:'ease-out'});
      effect.onfinish=()=>dot.remove();
    }
  }
  function lock(busy){
    state.busy=busy;
    spinLabel.textContent=busy?'…':readyLabel;
    for(const id of ['participant-list','reset-list','rp-shuffle','spin-button','rp-to-teams','rp-to-party','rp-palette','allow-duplicates','auto-exclude','reversal-mode','rp-sample','spin-duration'])$(id).disabled=busy;
    if(!busy){$('rp-to-teams').disabled=state.entries.length<2;$('rp-shuffle').disabled=state.entries.length<2;$('rp-sample').disabled=state.example}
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
    const hz=240, ticks=seconds*hz, random=()=>RLTRandom.float();
    const twist=$('reversal-mode').checked;
    const reverseAt=twist?Math.round(ticks*(.56+random()*.13)):ticks;
    const stallAt=twist?reverseAt-Math.round(hz*(.12+random()*.12)):ticks;
    const bounceAt=twist&&random()<.56?Math.round(ticks*(.82+random()*.065)):ticks;
    const firstLeg=stallAt/hz;
    // Constant bearing friction stops the launch after T. A speed interval
    // of 720/T covers a full turn of extra travel under this linear deceleration.
    let velocity=1260+random()*720/firstLeg;
    let friction=velocity/firstLeg, drag=0, step=0;
    const started=performance.now();
    canvas.style.transition='none';
    function impulse(kick,end,resistance,phase){
      velocity+=kick;
      drag=resistance;
      // Dry friction + viscous drag. The brake resists either direction.
      friction=Math.abs(velocity)*drag/Math.expm1(drag*(end-step)/hz);
      if(!reduced){
        app.dataset.twist=phase;
        spinLabel.textContent=ko?(phase==='reverse'?'반전!':'튕김!'):(phase==='reverse'?'↶':'↷');
        sayStatus(twists[phase==='reverse'?1:2],phase);
        chime(phase==='reverse'?[784,587,392]:[523,880]);
      }
    }
    function advance(to){
      while(step<to){
        if(step===reverseAt){
          const gust=620+random()*650;
          impulse(-gust,bounceAt,.88,'reverse');
        }else if(step===bounceAt){
          impulse(270+random()*480,ticks,1.7,'rebound');
        }
        const speed=Math.abs(velocity), resistance=friction+speed*drag;
        const next=Math.sign(velocity)*Math.max(0,speed-resistance/hz);
        state.rotation+=(velocity+next)*.5/hz;
        velocity=next;
        step++;
      }
    }
    function frame(now){
      advance(reduced?ticks:Math.min(ticks,Math.floor((now-started)*hz/1000)));
      if(step<ticks){
        if(step>=stallAt&&step<reverseAt){app.dataset.twist='stall';spinLabel.textContent='?'}
        canvas.style.transform='rotate('+state.rotation+'deg)';
        requestAnimationFrame(frame);
        return;
      }
      // Segment 0 is centered at twelve o'clock on the unrotated canvas.
      // Read the local angle exactly beneath that fixed pointer.
      state.rotation=((state.rotation%360)+360)%360;
      canvas.style.transform='rotate('+state.rotation+'deg)';
      const n=state.entries.length;
      const winner=Math.floor((360-state.rotation)*n/360+.5)%n;
      delete app.dataset.twist;
      setTimeout(()=>complete(winner),reduced?180:40);
    }
    if(reduced)frame(started);
    else requestAnimationFrame(frame);
  }
  function spin(){
    if(state.busy||award.open)return;
    const n=state.entries.length;
    if(!n){sayStatus(copy.noParticipants,'error');text.focus();return}
    lock(true);sayStatus(copy.spinning);chime([440,554,659]);
    const auto=exclude.checked,seconds=Number($('spin-duration').value);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    physicalSpin(seconds,reduced,finish);
    function finish(winner){
      const name=state.entries[winner];
      const result=renderString(copy.winner,'name',name);
      state.history.push({name,time:new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',second:'2-digit'})});
      state.previous=winner;history();lock(false);sayStatus(result,'winner');
      $('rp-result').textContent=result;$('rp-remove').hidden=auto;
      $('rp-again').disabled=auto&&n===1;$('rp-again').hidden=auto&&n===1;

      if(auto)award.dataset.remove='1';else delete award.dataset.remove;
      chime([523,659,784,1047]);award.showModal();burst();
    }
  }
  function endAward(){
    if(award.dataset.remove==='1'){delete award.dataset.remove;removeWinner();if(!state.entries.length)sayStatus(L[19],"error")}
  }
  award.onclose=endAward;
  $('rp-remove').onclick=()=>{removeWinner();award.close()};
  $('rp-again').onclick=()=>{endAward();award.close();spin()};
  $('spin-button').onclick=spin;
  $('spin-button').setAttribute('aria-label',copy.spinButtonLabel);
  document.addEventListener('keydown',e=>{
    if(!e.repeat&&e.code==='Space'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.target===document.body&&app.getBoundingClientRect().bottom>120){
      e.preventDefault();spin();
    }
  });
  for(const el of document.querySelectorAll('#guide [id]')){
    const key=el.id.replace(/-([a-z])/g,(_,s)=>s.toUpperCase());if(copy[key])el.textContent=copy[key];
  }
  history();setList([]);delete text.dataset.sheet;
  if(document.fonts) document.fonts.ready.then(draw);
  window.addEventListener('resize',()=>{if(!state.busy)draw()});
})();
