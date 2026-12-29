/* Clipboard access is only requested by an explicit button click. No network or persistence. */
(() => {
  'use strict';
  const labels = {
    ko:'엑셀 붙여넣기', en:'Paste from Excel', ja:'Excelから貼り付け',
    'zh-cn':'粘贴 Excel','zh-tw':'貼上 Excel',es:'Pegar Excel',fr:'Coller Excel',
    de:'Excel einfügen','pt-br':'Colar do Excel',hi:'Excel से पेस्ट',ar:'لصق من Excel',
    ru:'Вставить Excel',id:'Tempel Excel',tr:'Excel’den yapıştır',it:'Incolla Excel',
    vi:'Dán từ Excel',th:'วางจาก Excel',nl:'Excel plakken'
  };
  const lang=document.documentElement.lang.toLowerCase(), label=labels[lang]||labels.en;
  // Excel's TSV format preserves empty fields and uses doubled quotes inside quoted cells.
  function rows(raw) {
    const s=String(raw||'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    const out=[];let row=[],cell='',quoted=false,initial=true;
    for(let i=0;i<=s.length;i++){
      const c=s[i];
      if(quoted && i<s.length){
        if(c==='"'&&s[i+1]==='"'){cell+='"';i++}
        else if(c==='"'&&(!s[i+1]||/[\t\n]/.test(s[i+1])))quoted=false;
        else cell+=c==='\n'||c==='\t'?' ':c;
      }else if(c==='\t'||c==='\n'||i===s.length){
        row.push(cell.trim());cell='';initial=true;
        if(c!=='\t'){if(i<s.length||s[i-1]!=='\n')out.push(row);row=[]}
      }else if(initial&&c==='"'&&/^"(?:[^"]|"")*"(?:\t|\n|$)/.test(s.slice(i))){
        quoted=true;initial=false;
      }else{cell+=c;initial=false}
    }
    return out;
  }
  function singleLine(raw){
    return raw.split(/[\s,;|/\\·•ㆍ،，、؛；]+/u).filter(Boolean);
  }
  function entries(el){
    const raw=el.value;
    if(el.dataset.sheet==='1')return raw.split(/[\n\t\r]/).map(cell=>cell.trim()).filter(Boolean);
    if(/[\t\r\n]/.test(raw)){
      return rows(raw).flat().filter(Boolean);
    }
    return singleLine(raw);
  }
  function replace(el,values,example=false){
    el.dataset.sheet='1';el.value=values.join('\n');
    if(example)el.dataset.example='1';else delete el.dataset.example;
  }
  // A tool may have its own manual separators or quantity notation.
  const manualParsers=new WeakMap();
  function setManualParser(field,parse){manualParsers.set(field,parse)}
  function bind(el,host,mode='list',review=null){
    if(!el||!host)return;
    const btn=document.createElement('button');
    btn.type='button';btn.id='paste-'+el.id;btn.className='rp-paste';
    btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="2" y="2.5" width="16" height="15" rx="2.4"/><path d="M2 7.5h16M2 12.5h16M8 7.5v10M13 7.5v10"/></svg><span></span>';
    btn.lastChild.textContent=label;btn.title=label+' (Ctrl+V)';btn.setAttribute('aria-label',btn.title);
    host.append(btn);
    const notice=document.createElement('span');notice.className='rp-paste-alert';
    notice.setAttribute('role','status');notice.hidden=true;host.append(notice);
    let timer;
    function tip(){
      el.focus();notice.hidden=false;
      notice.textContent=lang==='ko'?'입력칸에 Ctrl+V 또는 길게 눌러 붙여넣기':label+' · Ctrl+V / ⌘V';
      clearTimeout(timer);timer=setTimeout(()=>notice.hidden=true,4200);
    }
    function apply(raw,fromExcel=false,action=false,selected=null){
      if(!raw?.trim()||el.disabled||el.readOnly)return false;
      const sheet=fromExcel||/[\t\r\n]/.test(raw);
      const old=el.value;
      const all=el.dataset.example==='1'||!old.trim()||el.selectionStart===0&&el.selectionEnd===old.length;
      let first=all?0:action?old.length:el.selectionStart,last=all?old.length:action?old.length:el.selectionEnd;
      let block=raw.replace(/\r\n?/g,'\n').replace(/\n+$/,'');
      // A clipboard button only exposes text. A keyboard paste can identify
      // an actual Excel cell through its table format. Always preserve that cell.
      if(review&&(action||all&&!fromExcel)&&!selected&&!/[\t\r\n]/.test(raw)){
        const from=el.selectionStart,to=el.selectionEnd;
        if(review(raw,values=>{
          if(!values?.length||el.value!==old||el.readOnly||el.disabled)return;
          el.setSelectionRange(from,to);
          apply(values.join('\n'),true,action,values);
        },action,!all))return true;
      }
      if(mode!=='team'&&sheet){
        const matrix=selected?null:rows(raw);
        if(matrix&&window.RPickColumns?.offer(el,matrix,(values,replaceAll)=>{
          apply(values.join('\n'),true,action&&!replaceAll,values);
        },all))return true;
        const cells=selected||matrix.flat().filter(Boolean);
        if(!cells.length)return false;
        block=cells.join('\n');
        const parse=manualParsers.get(el)||(mode==='list'&&!/[\n\t]/.test(old)?singleLine:null);
        if(parse&&!all&&el.dataset.sheet!=='1'){
          // Split the original text before switching to one literal cell per line.
          // Preserve the selection even when separators collapse or disappear.
          const before=parse(old.slice(0,first)).join('\n');
          const after=parse(old.slice(last)).join('\n');
          el.value=before+after;
          first=last=before.length;
        }
        el.dataset.sheet='1';
      }else if(all)delete el.dataset.sheet;
      if(action||sheet){
        if(first>0&&!/[\n\t]$/.test(el.value.slice(0,first)))block='\n'+block;
        if(last<el.value.length&&!/^[\n\t]/.test(el.value.slice(last)))block+='\n';
      }
      el.setRangeText(block,first,last,'end');delete el.dataset.example;
      el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste'}));
      el.focus({preventScroll:true});if(el.selectionEnd===el.value.length)el.scrollTop=el.scrollHeight;
      return true;
    }
    function onPaste(e){
      if(e.defaultPrevented||el.disabled||el.readOnly)return;
      const clip=e.clipboardData;if(!clip)return;
      const raw=clip.getData('text/plain');
      const excel=clip.types.includes('text/html')&&/<table\b|urn:schemas-microsoft-com:office:excel/i.test(clip.getData('text/html'));
      if(!raw.trim()&&/[\t\n\r]/.test(raw)){e.preventDefault();return}
      if(apply(raw,excel))e.preventDefault();
    }
    el.addEventListener('paste',onPaste);
    el.addEventListener('beforeinput',e=>{
      if(el.selectionStart===0&&el.selectionEnd===el.value.length&&e.inputType!=='insertFromPaste')delete el.dataset.sheet;
    });
    el.addEventListener('input',()=>{notice.hidden=true;delete el.dataset.example;if(!el.value)delete el.dataset.sheet});
    btn.onclick=async()=>{
      if(el.disabled||el.readOnly)return;
      const prior=el.value;
      try{
        const raw=await navigator.clipboard.readText();
        if(el.disabled||el.value!==prior)return;
        if(!apply(raw,true,true))tip();
      }catch{tip()}
    };
    const sync=()=>btn.disabled=el.disabled||el.readOnly;
    new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['disabled','readonly']});sync();
    return onPaste;
  }
  // A chooser handoff carries literal cells. Consume it once, in this tab only.
  function fromChooser(tool){
    if(!['wheel','team','draw'].includes(tool))return null;
    try{
      const key='rp:chooser:'+tool,raw=sessionStorage.getItem(key);
      if(!raw)return null;
      sessionStorage.removeItem(key);
      const data=JSON.parse(raw),{names,created,teamCount,winners}=data;
      const age=Date.now()-created;
      if(!Number.isSafeInteger(created)||age<0||age>=90000||!Array.isArray(names)||
         !names.length||names.length>10000||!names.every(s=>typeof s==='string'&&s.trim()&&s.length<=10000&&!/[\r\n\t]/.test(s)))return null;
      if(tool==='team')return Number.isInteger(teamCount)&&teamCount>=2&&teamCount<=Math.min(12,names.length)?data:null;
      if(new Set(names).size!==names.length)return null;
      if(tool==='wheel')return names.length<=60?data:null;
      return Number.isInteger(winners)&&winners>=1&&winners<=names.length?data:null;
    }catch{return null}
  }
  window.RPickPaste={rows,entries,replace,bind,setManualParser,fromChooser};
})();
