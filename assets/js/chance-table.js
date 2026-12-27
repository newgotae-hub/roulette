/* Shared two-cell paste and local export formats. */
(function (factory) {
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else window.RPChanceTable=api;
})(function () {
  'use strict';
  const clean = value => String(value ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim();
  function pair(raw) {
    const cells = String(raw).trim().split(/[\t\r\n]+/).map(clean).filter(Boolean);
    if (cells.length <= 1) return null;
    return cells.length === 2 && cells.every(name => name.length <= 120) ? cells : [];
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
  return {pair,clean,csv,coinBook};
});
