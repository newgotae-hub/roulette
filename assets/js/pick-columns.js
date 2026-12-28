/* Excel column selection. Never render a spreadsheet as HTML or fetch it. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RPickColumns=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const names=/^(이름|성명|학생\s*(?:명|이름|성명)|팀\s*(?:명|이름)|선수\s*(?:명|이름)|학교명|참가자(?:\s*(?:명|이름))?|참여자(?:\s*명)?|항목|명단|name|full name|player(?: name)?|student(?: name)?|team|team name|participant(?: name)?|entry|名前|氏名|チーム名|選手名|姓名|名字|队名|隊名|團隊|队伍|nombre|equipo|nome|squadra|time|equipe|nom|équipe|mannschaft|teamname|naam|имя|команда|الاسم|اسم|الفريق|اسم الفريق|नाम|टीम|टीम का नाम|nama|nama tim|tim|ad soyad|ad|takım|takım adı|họ và tên|tên|tên đội|ชื่อ|ชื่อทีม|ชื่อ-นามสกุล)$/iu;
  const numbers=/^(번호|(?:응모권?|추첨|티켓|출석|참가|수험|접수|학생)\s*번호|학번|응모권|티켓|number|id|no\.?|(?:ticket|entry|student) (?:id|number|no\.?|#)|ticket|番号|抽選番号|编号|編號|抽奖编号|抽獎編號|número(?: de boleto| de entrada| do bilhete)?|numéro(?: du billet)?|nummer|losnummer|lotnummer|numero(?: del biglietto)?|номер(?: билета)?|رقم(?: التذكرة)?|संख्या|टिकट नंबर|nomor(?: tiket)?|numara|bilet numarası|số(?: vé)?|หมายเลข(?:บัตร)?)$/iu;
  const rewards=/^(상품|결과|경품|선물|벌칙|prize|reward|result|gift|景品|結果|奖品|獎品|结果|premio|prêmio|prix|preis|prijs|приз|جائزة|इनाम|hadiah|ödül|giải thưởng|รางวัล)$/iu;
  function inspect(matrix,kind='names',sheetHeader){
    const rows=matrix.filter(row=>row.some(Boolean));
    if(rows.length<2)return null; // A horizontal strip is also a one-click roster.
    const width=rows.reduce((w,row)=>Math.max(w,row.length),1);
    const weighted=sheetHeader?.(rows[0]);
    if(weighted?.name>=0)return {width,rows,column:String(weighted.name),skip:true};
    const find=pattern=>rows[0].findIndex(cell=>pattern.test(cell));
    const named=find(names),id=find(numbers),reward=find(rewards);
    if(width===1&&Math.max(named,id,reward)<0)return null;
    const first=kind==='tickets'?id:kind==='results'?reward:named;
    const suggested=first>=0?first:named>=0?named:id>=0?id:reward;
    const letter=rows.slice(suggested>=0?1:0,12).find(row=>row.some(s=>/^\d+$/u.test(s))&&row.some(s=>/\p{L}/u.test(s)));
    const best=kind==='tickets'?letter?.findIndex(s=>/^\d+$/u.test(s)):letter?.findIndex(s=>/\p{L}/u.test(s));
    const choose=first>=0?first:best>=0?best:suggested;
    const column=choose>=0?String(choose):'all';
    return {width,rows,column,skip:suggested>=0};
  }
  // Keep the first row for the existing skip controls and column suggestions.
  // A repeated name or ID alone isn't enough: every cell must match.
  function withoutRepeatedHeaders(data){
    if(!data.skip)return data.rows;
    const [header]=data.rows;
    return data.rows.filter((row,i)=>!i||row.length!==header.length||
      row.some((cell,col)=>cell!==header[col]));
  }
  const repeatLabels={
    "ko": "첫 행과 같은 제목 행 모두 제외",
    "en": "Skip the header and all exact repeats",
    "ja": "先頭の見出し行と同じ行をすべて除外",
    "zh-cn": "跳过首行及所有相同的表头",
    "zh-tw": "略過首列及所有相同的標題列",
    "es": "Omitir el encabezado y sus repeticiones exactas",
    "pt-br": "Ignorar o cabeçalho e todas as repetições idênticas",
    "fr": "Ignorer l’en-tête et ses répétitions à l’identique",
    "de": "Kopfzeile und identische Wiederholungen überspringen",
    "it": "Salta la riga di intestazione e le sue copie identiche",
    "nl": "Kopregel en identieke herhalingen overslaan",
    "ru": "Пропустить заголовок и его точные повторы",
    "tr": "Başlık satırını ve birebir tekrarlarını atla",
    "ar": "تخطّي صف العناوين وكل صف مطابق له",
    "hi": "शीर्षक पंक्ति और उसकी सभी हूबहू प्रतियाँ छोड़ें",
    "id": "Lewati baris judul dan semua salinan yang sama persis",
    "vi": "Bỏ qua hàng tiêu đề và các hàng giống hệt",
    "th": "ข้ามแถวหัวตารางและทุกแถวที่เหมือนกันทุกช่อง"
  };
  function select(data,column,prefix='',skip=false){
    const entries=[];
    for(let i=skip?1:0;i<data.rows.length;i++){
      const row=data.rows[i];
      if(column==='all'){
        for(const value of row)if(value)entries.push(value);
      }else if(row[column]){
        const extra=prefix!==''&&prefix!==column&&row[prefix];
        entries.push(extra?extra+' '+row[column]:row[column]);
      }
    }
    return entries;
  }
  function offer(field,matrix,complete,isReplacement){
    const el=id=>document.getElementById('rp-sheet-'+id);
    const dlg=el('dialog');
    if(!dlg||typeof dlg.showModal!=='function')return false;
    if(dlg.open)return true;
    const kind=field.id==='custom-list'?'tickets':field.id==='input-results'?'results':'names';
    const data=inspect(matrix,kind,field.id==='participant-list'?window.RPWheelActions?.sheetHeader:null);
    if(!data)return false;
    const primary=el('primary'),prefix=el('prefix'),skip=el('skip'),swap=el('replace');
    const preview=el('values'),apply=el('apply'),repeat=el('duplicates');
    const originalRows=data.rows,cleanRows=withoutRepeatedHeaders(data);
    const skipCaption=skip.nextSibling;
    const caption=skipCaption.textContent;
    if(cleanRows.length<originalRows.length){
      skipCaption.textContent=repeatLabels[document.documentElement.lang.toLowerCase()]||repeatLabels.en;
    }
    const num=new Intl.NumberFormat(document.documentElement.lang);
    const options=()=>{
      const list=document.createDocumentFragment();
      for(let i=0;i<data.width;i++){
        const sample=data.rows.slice(0,4).map(row=>row[i]).filter(Boolean).join(' · ').slice(0,72);
        const item=new Option(num.format(i+1)+' — '+sample,String(i));
        if(!sample)item.disabled=!data.rows.some(row=>row[i]);
        list.append(item);
      }
      return list;
    };
    primary.replaceChildren(options());
    if(data.width>1)primary.add(new Option(primary.dataset.all,'all'));
    primary.value=data.width===1?'0':data.column;
    prefix.replaceChildren(new Option(prefix.dataset.none,''),options());
    skip.checked=data.skip;
    swap.parentElement.hidden=isReplacement;swap.checked=false;
    const columnsFor=pattern=>data.rows[0].flatMap((cell,i)=>pattern.test(cell)?[String(i)]:[]);
    const directory=kind==='tickets'?window.PickTicketNames?.choose?.({
      data,primary,prefix,skip,swap,options,isReplacement,matrix,
      nameColumns:columnsFor(names),numberColumns:columnsFor(numbers)
    }):null;
    const extras=field.id==='participant-list'?window.RPWheelActions?.panel?.sheet({data,primary,prefix,skip,swap,isReplacement,dialog:dlg}):null;
    let batch;
    el('primary-row').hidden=data.width===1;
    const before=field.value,from=field.selectionStart,to=field.selectionEnd;
    function update(){
      data.rows=skip.checked?cleanRows:originalRows;
      batch=directory?.preview();
      const all=primary.value==='all';
      if(all||prefix.value===primary.value)prefix.value='';
      el('extra').hidden=!!batch||all||data.width<2;
      for(const opt of prefix.options)opt.hidden=opt.value===primary.value;
      extras?.update();
      const entries=batch?.values||select(data,primary.value,prefix.value,skip.checked);
      const seen=entries.length-new Set(entries).size;
      repeat.hidden=seen===0;
      repeat.textContent=repeat.dataset.label.replace('{n}',num.format(seen));
      preview.replaceChildren(...entries.slice(0,4).map(value=>{
        const row=document.createElement('bdi');
        row.textContent=value;
        return row;
      }));
      apply.disabled=!!batch?.locked||!entries.length;
      apply.textContent=apply.dataset.label+' ('+num.format(entries.length)+')';
      return entries;
    }
    function close(){
      directory?.close();extras?.close();batch=null;
      dlg.onclose=null;dlg.oncancel=null;dlg.onchange=null;
      apply.onclick=el('cancel').onclick=null;
      primary.replaceChildren();prefix.replaceChildren();preview.replaceChildren();repeat.textContent='';
      skipCaption.textContent=caption;
      cleanRows.length=originalRows.length=0;
    }
    dlg.onchange=update;
    dlg.onclose=()=>{if(!dlg.open)close()};
    el('cancel').onclick=()=>dlg.close();
    apply.onclick=()=>{
      const selected=update(),replace=swap.checked;
      if(!selected.length||apply.disabled)return;
      const pairs=batch?.pairs;
      dlg.close();
      if(field.value!==before||field.disabled||field.readOnly)return;
      field.setSelectionRange(replace?0:from,replace?field.value.length:to);
      complete(selected,replace);
      if(pairs)directory.commit(pairs);
    };
    update();
    dlg.showModal();
    return true;
  }
  return {inspect,select,offer,withoutRepeatedHeaders};
});
