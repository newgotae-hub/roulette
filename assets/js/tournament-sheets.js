/* A public fixture workbook never needs the team's private member arrays.
   Accept display tables only. Convert only explicit number columns so IDs
   such as 001 are text and unplayed scores are never replaced by zeros. */
(()=>{
  'use strict';
  const btn=document.getElementById('ev-excel');
  const rtl=document.documentElement.lang==='ar';
  function sheet(sheetName,[columns,...data],numericColumns=[],wide=[]){
    const widths=columns.map((label,i)=>wide.includes(i)?32:numericColumns.includes(i)?16:23);
    const rows=data.map(row=>row.map((value,i)=>{
      if(numericColumns.includes(i)&&typeof value==='string'&&/^\d{1,8}$/.test(value))return Number(value);
      return value;
    }));
    return {sheetName,columns,rows,numericColumns,widths,rtl};
  }
  window.PickTournamentSheets=(name,read)=>{
    btn.onclick=()=>{
      if(btn.disabled)return;
      try{
        const sheets=read(sheet);
        if(sheets.length)window.PickWorkbook.download({sheets},'Randomly-Pick-'+name+'-'+Date.now());
      }catch{window.alert(btn.dataset.error)}
    };
  };
})();
