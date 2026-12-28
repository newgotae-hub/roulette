/* Shared two-cell paste and local export formats. */
(function (factory) {
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.RPChanceTable=api;
})(function () {
  'use strict';
  const clean = value => String(value ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim();
  function cells(raw) {
    const source=String(raw).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    const values=[];
    let text='',quoted=false;
    for(let i=0;i<source.length;i++){
      const c=source[i];
      if(quoted){
        if(c==='"'&&source[i+1]==='"'){text+='"';i++}
        else if(c==='"'&&(!source[i+1]||source[i+1]==='\n'||source[i+1]==='\t'))quoted=false;
        else text+=c;
      }else if(!text&&c==='"'&&/^"(?:[^"]|"")*"(?=[\t\n]|$)/.test(source.slice(i))){
        quoted=true;
      }else if(c==='\n'||c==='\t'){
        const name=clean(text);
        if(name)values.push(name);
        if(values.length>2)return values;
        text='';
      }else text+=c;
    }
    if(clean(text))values.push(clean(text));
    return values;
  }
  function pair(raw) {
    const names=cells(raw);
    if(names.length<=1)return null;
    return names.length===2&&names.every(name=>name.length<=120)?names:[];
  }
  function pasteNames(event,field,fields,onError){
    const raw=event.clipboardData?.getData('text/plain');
    if(!raw)return false;
    const names=cells(raw);
    if(names.length===1&&!/[\t\r\n]/.test(raw))return false;
    event.preventDefault();
    if(names.length===1){
      // A quoted line break belongs to one cell. Do not touch the other player.
      if(field.value.length-field.selectionEnd+field.selectionStart+names[0].length>120){
        onError();return false;
      }
      field.setRangeText(names[0],field.selectionStart,field.selectionEnd,'end');
    }else if(names.length===2&&names.every(name=>name.length<=120)){
      fields.forEach((input,i)=>input.value=names[i]);
    }else{
      onError();return false;
    }
    return true;
  }

  function csv(sheet) {
    const quote = value => {
      let s=String(value);
      if (/^(?:[\t\r\n]|\s*[=+\-@＝＋－＠])/u.test(s)) s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    return '\uFEFF'+[sheet.columns,...sheet.rows].map(row=>row.map(quote).join(',')).join('\r\n');
  }


  function coinBook(rows,labels,rtl,names=false){
    const columns=[labels.runLabel,'UTC',labels.countShort,labels.heads,labels.tails,labels.parityByHeads];
    const widths=[11,28,14,15,15,25];
    if(names){
      columns.push(labels.odd,labels.even,labels.winner);
      widths.push(28,28,28);
    }
    return {
      sheetName:labels.historyTitle,columns,widths,rtl,numericColumns:[0,2,3,4],
      rows:rows.map((row,i)=>{
        const {time,heads,tails,players}=row;
        const winner=heads%2?0:1;
        const side=winner?labels.even:labels.odd;
        const data=[i+1,time,heads+tails,heads,tails,side];
        if(names)data.push(players[0],players[1],players[winner]||side);
        return data;
      })
    };
  }
  // Same-tab language navigation only. Never place names in URLs, telemetry
  // or durable preferences. Read once, and ignore unrelated or stale packets.
  function localeSession(kind,read,busy){
    const key='rp:chance:'+kind;
    document.addEventListener('click',e=>{
      const link=e.target.closest?.('#rp-languages a[hreflang]');
      if(!link||link.origin!==location.origin||e.defaultPrevented||e.button!==0||e.ctrlKey||
        e.metaKey||e.altKey||e.shiftKey||link.target&&link.target!=='_self')return;
      if(busy()){e.preventDefault();e.stopPropagation();return}
      try{
        sessionStorage.removeItem(key);
        const data=read();
        if(data)sessionStorage.setItem(key,JSON.stringify({lang:link.hreflang,at:Date.now(),data}));
      }catch{}
    },true);
    try{
      const raw=sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      const packet=JSON.parse(raw);
      if(!packet||packet.lang!==document.documentElement.lang.toLowerCase()||
         !Number.isSafeInteger(packet.at)||Date.now()<packet.at||Date.now()-packet.at>90000)return;
      return packet.data;
    }catch{}
  }
  const validPair=pair=>Array.isArray(pair)&&pair.length===2&&pair.every(n=>typeof n==='string'&&n.length<=120&&!/[\r\n]/.test(n));
  const validTime=s=>typeof s==='string'&&s.length===24&&Number.isFinite(Date.parse(s));
  return {pair,pasteNames,clean,csv,coinBook,localeSession,validPair,validTime};
});
