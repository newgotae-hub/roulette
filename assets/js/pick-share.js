/* Share canonical URLs and approved presets. A numeric range comes only from
   the wheel that created or opened it. No arbitrary queries, fragments or lists. */
(()=>{
  'use strict';
  const words=/* share-copy */{
  "ko": {
    "share": "링크 공유",
    "heading": "링크와 QR 코드",
    "privacy": "지금 보고 있는 언어의 페이지 주소만 공유해요. 명단, 점수, 추첨 결과는 포함되지 않아요.",
    "copy": "링크 복사",
    "copied": "링크를 복사했어요.",
    "manual": "선택된 주소를 길게 누르거나 Ctrl+C로 복사하세요.",
    "save": "QR 저장",
    "large": "QR 크게 보기",
    "close": "닫기",
    "failed": "QR 코드를 열 수 없어요. 아래 주소를 복사하세요."
  },
  "en": {
    "share": "Share link",
    "heading": "Link and QR code",
    "privacy": "Share this page in the current language. The link contains no names, scores or results.",
    "copy": "Copy link",
    "copied": "Link copied.",
    "manual": "Press and hold the selected address or use Ctrl+C to copy it.",
    "save": "Save QR code",
    "large": "Enlarge QR code",
    "close": "Close",
    "failed": "QR code unavailable. Copy the address below."
  },
  "ja": {
    "share": "リンクを共有",
    "heading": "リンクとQRコード",
    "privacy": "今の言語のページアドレスだけを共有します。名簿、得点、抽選結果は含まれません。",
    "copy": "リンクをコピー",
    "copied": "リンクをコピーしました。",
    "manual": "選択したアドレスを長押しするか、Ctrl+Cでコピーしてください。",
    "save": "QRコードを保存",
    "large": "QRコードを拡大",
    "close": "閉じる",
    "failed": "QRコードを表示できません。下のアドレスをコピーしてください。"
  },
  "zh-cn": {
    "share": "分享链接",
    "heading": "链接和二维码",
    "privacy": "仅分享当前语言的页面地址，不包含名单、分数或抽取结果。",
    "copy": "复制链接",
    "copied": "链接已复制。",
    "manual": "长按选中的地址或使用 Ctrl+C 复制。",
    "save": "保存二维码",
    "large": "放大二维码",
    "close": "关闭",
    "failed": "无法显示二维码，请复制下方地址。"
  },
  "zh-tw": {
    "share": "分享連結",
    "heading": "連結與 QR Code",
    "privacy": "只分享目前語言的頁面網址，不含名單、分數或抽籤結果。",
    "copy": "複製連結",
    "copied": "已複製連結。",
    "manual": "長按選取的網址或按 Ctrl+C 複製。",
    "save": "儲存 QR Code",
    "large": "放大 QR Code",
    "close": "關閉",
    "failed": "無法顯示 QR Code，請複製下方網址。"
  },
  "es": {
    "share": "Compartir enlace",
    "heading": "Enlace y código QR",
    "privacy": "Comparte la página en el idioma actual. El enlace no incluye nombres, puntuaciones ni resultados.",
    "copy": "Copiar enlace",
    "copied": "Enlace copiado.",
    "manual": "Mantén pulsada la dirección seleccionada o usa Ctrl+C para copiarla.",
    "save": "Guardar QR",
    "large": "Ampliar código QR",
    "close": "Cerrar",
    "failed": "No se puede mostrar el código QR. Copia la dirección de abajo."
  },
  "fr": {
    "share": "Partager le lien",
    "heading": "Lien et code QR",
    "privacy": "Partagez la page dans la langue actuelle. Le lien ne contient ni noms, ni scores, ni résultats.",
    "copy": "Copier le lien",
    "copied": "Lien copié.",
    "manual": "Appuyez longuement sur l’adresse sélectionnée ou utilisez Ctrl+C pour la copier.",
    "save": "Enregistrer le QR",
    "large": "Agrandir le code QR",
    "close": "Fermer",
    "failed": "Le code QR est indisponible. Copiez l’adresse ci-dessous."
  },
  "de": {
    "share": "Link teilen",
    "heading": "Link und QR-Code",
    "privacy": "Du teilst die Seite in der aktuellen Sprache. Der Link enthält keine Namen, Punkte oder Ergebnisse.",
    "copy": "Link kopieren",
    "copied": "Link kopiert.",
    "manual": "Halte die markierte Adresse gedrückt oder kopiere sie mit Strg+C.",
    "save": "QR-Code speichern",
    "large": "QR-Code vergrößern",
    "close": "Schließen",
    "failed": "Der QR-Code ist nicht verfügbar. Kopiere die Adresse unten."
  },
  "pt-br": {
    "share": "Compartilhar link",
    "heading": "Link e QR Code",
    "privacy": "Compartilhe esta página no idioma atual. O link não inclui nomes, pontuações ou resultados.",
    "copy": "Copiar link",
    "copied": "Link copiado.",
    "manual": "Mantenha o endereço selecionado pressionado ou use Ctrl+C para copiá-lo.",
    "save": "Salvar QR Code",
    "large": "Ampliar QR Code",
    "close": "Fechar",
    "failed": "Não foi possível exibir o QR Code. Copie o endereço abaixo."
  },
  "it": {
    "share": "Condividi link",
    "heading": "Link e codice QR",
    "privacy": "Condividi la pagina nella lingua attuale. Il link non contiene nomi, punteggi o risultati.",
    "copy": "Copia link",
    "copied": "Link copiato.",
    "manual": "Tieni premuto l’indirizzo selezionato o usa Ctrl+C per copiarlo.",
    "save": "Salva codice QR",
    "large": "Ingrandisci codice QR",
    "close": "Chiudi",
    "failed": "Il codice QR non è disponibile. Copia l’indirizzo qui sotto."
  },
  "nl": {
    "share": "Link delen",
    "heading": "Link en QR-code",
    "privacy": "Je deelt de pagina in de huidige taal. De link bevat geen namen, scores of uitslagen.",
    "copy": "Link kopiëren",
    "copied": "Link gekopieerd.",
    "manual": "Houd het geselecteerde adres ingedrukt of gebruik Ctrl+C om het te kopiëren.",
    "save": "QR-code opslaan",
    "large": "QR-code vergroten",
    "close": "Sluiten",
    "failed": "De QR-code is niet beschikbaar. Kopieer het adres hieronder."
  },
  "ru": {
    "share": "Поделиться ссылкой",
    "heading": "Ссылка и QR-код",
    "privacy": "Страница откроется на текущем языке. В ссылке нет имён, баллов и результатов.",
    "copy": "Копировать ссылку",
    "copied": "Ссылка скопирована.",
    "manual": "Нажмите и удерживайте выделенный адрес или нажмите Ctrl+C для копирования.",
    "save": "Сохранить QR-код",
    "large": "Увеличить QR-код",
    "close": "Закрыть",
    "failed": "Не удалось показать QR-код. Скопируйте адрес ниже."
  },
  "hi": {
    "share": "लिंक शेयर करें",
    "heading": "लिंक और QR कोड",
    "privacy": "मौजूदा भाषा में सिर्फ़ इस पेज का पता शेयर करें। लिंक में नाम, अंक या नतीजे शामिल नहीं हैं।",
    "copy": "लिंक कॉपी करें",
    "copied": "लिंक कॉपी हो गया।",
    "manual": "चुने हुए पते को दबाकर रखें या कॉपी करने के लिए Ctrl+C दबाएँ।",
    "save": "QR कोड सहेजें",
    "large": "QR कोड बड़ा करें",
    "close": "बंद करें",
    "failed": "QR कोड नहीं दिख सका। नीचे दिया पता कॉपी करें।"
  },
  "ar": {
    "share": "مشاركة الرابط",
    "heading": "الرابط ورمز QR",
    "privacy": "شارك عنوان الصفحة باللغة الحالية فقط. لا يتضمن الرابط أسماء أو نقاطًا أو نتائج.",
    "copy": "نسخ الرابط",
    "copied": "تم نسخ الرابط.",
    "manual": "اضغط مطولًا على العنوان المحدد أو استخدم Ctrl+C لنسخه.",
    "save": "حفظ رمز QR",
    "large": "تكبير رمز QR",
    "close": "إغلاق",
    "failed": "تعذر عرض رمز QR. انسخ العنوان أدناه."
  },
  "id": {
    "share": "Bagikan tautan",
    "heading": "Tautan dan kode QR",
    "privacy": "Bagikan halaman ini dalam bahasa saat ini. Tautan tidak memuat nama, skor, atau hasil.",
    "copy": "Salin tautan",
    "copied": "Tautan disalin.",
    "manual": "Tekan lama alamat yang dipilih atau gunakan Ctrl+C untuk menyalinnya.",
    "save": "Simpan kode QR",
    "large": "Perbesar kode QR",
    "close": "Tutup",
    "failed": "Kode QR tidak tersedia. Salin alamat di bawah ini."
  },
  "tr": {
    "share": "Bağlantıyı paylaş",
    "heading": "Bağlantı ve QR kodu",
    "privacy": "Sayfayı geçerli dilde paylaşın. Bağlantıda adlar, puanlar veya sonuçlar yer almaz.",
    "copy": "Bağlantıyı kopyala",
    "copied": "Bağlantı kopyalandı.",
    "manual": "Seçili adresi basılı tutun veya kopyalamak için Ctrl+C kullanın.",
    "save": "QR kodunu kaydet",
    "large": "QR kodunu büyüt",
    "close": "Kapat",
    "failed": "QR kodu gösterilemiyor. Aşağıdaki adresi kopyalayın."
  },
  "vi": {
    "share": "Chia sẻ liên kết",
    "heading": "Liên kết và mã QR",
    "privacy": "Chỉ chia sẻ địa chỉ trang bằng ngôn ngữ hiện tại. Liên kết không có tên, điểm hay kết quả.",
    "copy": "Sao chép liên kết",
    "copied": "Đã sao chép liên kết.",
    "manual": "Nhấn giữ địa chỉ đã chọn hoặc dùng Ctrl+C để sao chép.",
    "save": "Lưu mã QR",
    "large": "Phóng to mã QR",
    "close": "Đóng",
    "failed": "Không thể hiển thị mã QR. Hãy sao chép địa chỉ bên dưới."
  },
  "th": {
    "share": "แชร์ลิงก์",
    "heading": "ลิงก์และคิวอาร์โค้ด",
    "privacy": "แชร์เฉพาะที่อยู่หน้าเว็บในภาษาปัจจุบัน ลิงก์ไม่มีรายชื่อ คะแนน หรือผลการสุ่ม",
    "copy": "คัดลอกลิงก์",
    "copied": "คัดลอกลิงก์แล้ว",
    "manual": "กดที่อยู่ที่เลือกค้างไว้หรือกด Ctrl+C เพื่อคัดลอก",
    "save": "บันทึกคิวอาร์โค้ด",
    "large": "ขยายคิวอาร์โค้ด",
    "close": "ปิด",
    "failed": "แสดงคิวอาร์โค้ดไม่ได้ โปรดคัดลอกที่อยู่ด้านล่าง"
  }
}/* /share-copy */;
  const presetVersions=/* preset-versions */{"ko":"152f788cfe","en":"7564921a87","ja":"4617d153a6","zh-cn":"687d1af927","zh-tw":"d13e04b460","es":"45159aa323","fr":"ec893f943b","de":"663e5ca9c2","pt-br":"c06c3676f7","hi":"82b8f0fdad","ar":"1daaae1142","ru":"b438215519","id":"4d15398b47","tr":"1ca204ca1b","it":"bddb4ee8aa","vi":"4f7a6e01a6","th":"2300dcbb7b","nl":"e2c972d02f"}/* /preset-versions */;
  const versions=/* qr-versions */{"ko":"48d331370d","en":"801d024b89","ja":"14790a3ea6","zh-cn":"1df6b62138","zh-tw":"4a89656090","es":"4832ee1c92","fr":"c8ecd8a34d","de":"d22db0be50","pt-br":"b74c98e56c","hi":"618267322d","ar":"33b28705aa","ru":"d7d53721ee","id":"d19ee21667","tr":"1a77eda314","it":"dcdb95a97e","vi":"6f093762f4","th":"9d89ebcea8","nl":"8f5e61fb51"}/* /qr-versions */;
  const node=(tag,s='')=>{const el=document.createElement(tag);el.textContent=s;return el};
  const button=(text,kind)=>{
    const b=node('button',text);b.type='button';b.className=kind;return b;
  };
  function code(canvas,encoded){
    const raw=atob(encoded),n=raw.charCodeAt(0);
    if(!Number.isInteger(n)||n<21||n>61||n%4!==1||raw.length!==1+Math.ceil(n*n/8))throw Error('Unavailable QR');
    drawCode(canvas,n,i=>raw.charCodeAt((i>>3)+1)&(128>>(i%8)));
  }
  function drawCode(canvas,n,marked){
    const block=20;
    canvas.width=canvas.height=(n+8)*block;
    const ctx=canvas.getContext('2d',{alpha:false});
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#101c2c';
    for(let i=0;i<n*n;i++){
      if(marked(i))ctx.fillRect((i%n+4)*block,(Math.floor(i/n)+4)*block,block,block);
    }
  }
  async function paint(canvas,lang,route,example,index,rangeURL){
    if(rangeURL){
      const {QrCode}=await import('./wheel-qr.js?v=14a3176769');
      const data=QrCode.encodeText(rangeURL,QrCode.Ecc.MEDIUM),n=data.size;
      drawCode(canvas,n,i=>data.getModule(i%n,Math.floor(i/n)));
      return;
    }
    if(example)return code(canvas,example.code);
    const source='/assets/public-qr/'+(index?'presets/':'')+lang+'.json?v='+(index?presetVersions:versions)[lang];
    if(index)route+='#set-'+index;
    const res=await fetch(source,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
    if(!res.ok)throw Error('QR data unavailable');
    const data=await res.json();
    if(!Object.hasOwn(data,route))throw Error('Unknown QR');
    code(canvas,data[route]);
  }
  function open({el,url,route,lang,example}){
    if(document.getElementById('rp-public-link'))return;
    const t=words[lang];
    const expected='https://randomly-pick.com'+(lang==='ko'?'':'/'+lang)+route;
    if(!t||url!==expected||!/^\/(?:[a-z0-9-]+\/)*$/.test(route))return;
    // Start from the canonical URL above. A demonstration may override it only
    // with its predefined path, never with the current query, hash or inputs.
    if(example){
      const preset=window.PickActivity?.get(example.key);
      if(!preset||preset.lang!==lang||preset.url!==example.url)return;
      if(route!=='/guides/'&&preset.path.split('#')[0]!==new URL(expected).pathname)return;
      example=preset;url=preset.url;
    }
    const wheel=!example&&window.RPWheelLibrary?.publicPreset?.(route);
    const index=wheel?.index||0;
    if(!Number.isInteger(index)||index<0||index>6)return;
    if(index)url+='#set-'+index;
    const numbers=!example&&!wheel&&route==='/'&&window.RPWheelLibrary?.publicNumbers?.(route);
    const hash=numbers?.hash,parts=typeof hash==='string'&&/^#wheel-(\d{1,4})-(\d{1,4})$/.exec(hash);
    const range=parts&&Number(parts[1])<Number(parts[2])?hash:'';
    if(range)url+=range;
    const dialog=node('dialog');dialog.id='rp-public-link';dialog.dir=lang==='ar'?'rtl':'ltr';
    dialog.setAttribute('aria-labelledby','rpl-title');dialog.setAttribute('aria-describedby','rpl-info');
    const heading=node('div'),title=node('h2',example?.title||wheel?.title||t.heading),close=button('×','rpl-close');
    title.id='rpl-title';heading.className='rpl-head';
    if(range){
      const label=node('bdi',parts[1]+'–'+parts[2]);
      label.dir='ltr';title.prepend(label,' · ');
    }
    close.setAttribute('aria-label',t.close);close.title=t.close;
    heading.append(title,close);
    const text=node('p',range&&numbers.privacy||example?.privacy||wheel?.privacy||t.privacy);text.id='rpl-info';
    const enlarge=button('','rpl-code'),canvas=node('canvas'),mark=node('bdi','randomly-pick.com');
    mark.dir='ltr';enlarge.setAttribute('aria-label',t.large);enlarge.title=t.large;
    enlarge.setAttribute('aria-pressed','false');enlarge.disabled=true;
    canvas.setAttribute('aria-hidden','true');enlarge.append(canvas,mark);
    const field=node('textarea');field.rows=1;field.readOnly=true;field.spellcheck=false;field.dir='ltr';
    field.setAttribute('aria-label','URL');field.value=url;field.autocomplete='off';
    field.onclick=()=>field.select();
    const row=node('div'),copy=button(t.copy,'rpl-copy'),save=button(t.save,'rpl-save'),share=button(t.share,'rpl-native');
    const answer=node('div');answer.setAttribute('role','status');answer.className='rpl-answer';
    row.className='rpl-row';save.disabled=true;row.append(copy,save);
    if(typeof navigator.share==='function')row.append(share);
    dialog.append(heading,text,enlarge,field,row,answer);
    if(window.RPWheelDesign)text.after(window.RPWheelDesign.launcher(dialog));
    if(!example)window.RPWheelLibrary?.appendEmbed(dialog,t,index,range);
    // Scroll only the dialog, keeping the selected URL and the page behind it in place.
    function reveal(item){
      if(!dialog.open||!item.offsetHeight)return;
      const bottom=dialog.getBoundingClientRect().top+dialog.clientTop+dialog.clientHeight;
      const extra=Math.ceil(item.getBoundingClientRect().bottom+8-bottom);
      if(extra>0)dialog.scrollTop+=extra;
    }
    function message(value){
      answer.textContent=value;
      reveal(answer);
    }
    let width=0;
    const fitAddress=()=>{
      if(!field.clientWidth||field.clientWidth===width)return;
      width=field.clientWidth;field.style.height='auto';
      field.style.height=Math.ceil(field.scrollHeight+field.offsetHeight-field.clientHeight)+'px';
    };
    const resize=window.ResizeObserver?new ResizeObserver(fitAddress):null;
    dialog.onclose=()=>{resize?.disconnect();dialog.remove();if(el.isConnected)el.focus({preventScroll:true})};
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    };
    close.onclick=()=>dialog.close();
    enlarge.onclick=()=>{
      const large=dialog.classList.toggle('rpl-wide');
      enlarge.setAttribute('aria-pressed',String(large));
      enlarge.title=large?t.heading:t.large;dialog.scrollTop=0;
    };
    const manual=()=>{
      field.focus();field.select();message(t.manual);
    };
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(url);message(t.copied);document.dispatchEvent(new Event('rp:wheel-copy-link'));}
      catch{manual()}
    };
    share.onclick=async()=>{
      try{await navigator.share({url});document.dispatchEvent(new Event('rp:wheel-send-link'));}
      catch(e){if(e.name!=='AbortError')manual()}
    };
    let png;
    save.onclick=()=>{
      if(!png)return;
      try{
        const a=node('a');
        const slug=range?range.slice(1):example?example.path.split('#')[1]:route==='/'?'wheel':route.slice(1,-1).split('/').join('-');
        a.download='randomly-pick-'+lang+'-'+slug+(index?'-set-'+index:'')+'-qr.png';
        const href=URL.createObjectURL(png);
        a.href=href;a.hidden=true;dialog.append(a);
        try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(href),6000)}
      }catch{message(t.failed)}
    };
    document.body.append(dialog);dialog.showModal();
    fitAddress();resize?.observe(field);
    copy.focus({preventScroll:true});
    reveal(copy);
    paint(canvas,lang,route,example,index,range?url:'').then(()=>{
      enlarge.disabled=false;
      canvas.toBlob(image=>{
        if(!image){save.hidden=true;return}
        png=image;save.disabled=false;
      },'image/png');
    }).catch(()=>{
      enlarge.hidden=save.hidden=true;
      const issue=node('p',t.failed);issue.setAttribute('role','status');field.before(issue);
    });
  }
  window.RPPublicLink={open};
})();
