/* Browser-only, text-first Excel export. The workbook contains inline string cells,
   no formulas, links, macros or dependencies. The ZIP uses uncompressed entries. */
(function(factory){
  const book=factory();
  if(typeof module==='object'&&module.exports)module.exports=book;
  else window.PickWorkbook=book;
})(function(){
  'use strict';
  const utf8=new TextEncoder();
  const types='application/vnd.openxmlformats-officedocument.spreadsheetml';
  const root='http://schemas.openxmlformats.org/';
  const main=root+'spreadsheetml/2006/main',rels=root+'officeDocument/2006/relationships';
  const intro='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const table=Uint32Array.from({length:256},(_,i)=>{
    let c=i;
    for(let b=0;b<8;b++)c=c&1?0xedb88320^(c>>>1):c>>>1;
    return c>>>0;
  });
  function checksum(bytes){
    let c=0xffffffff;
    for(let i=0;i<bytes.length;i++)c=table[(c^bytes[i])&255]^(c>>>8);
    return (c^0xffffffff)>>>0;
  }
  const u16=n=>[n&255,(n>>>8)&255],u32=n=>[...u16(n),...u16(n>>>16)];
  function archive(entries){
    const blocks=[],directory=[];
    let offset=0;
    for(const [name,xml] of entries){
      const path=utf8.encode(name),bytes=utf8.encode(intro+xml);
      const facts=[...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),...u32(checksum(bytes)),
        ...u32(bytes.length),...u32(bytes.length),...u16(path.length),0,0];
      const header=Uint8Array.from([80,75,3,4,...facts,...path]);
      blocks.push(header,bytes);
      directory.push(Uint8Array.from([80,75,1,2,...u16(20),...facts,0,0,0,0,0,0,...u32(0),...u32(offset),...path]));
      offset+=header.length+bytes.length;
    }
    const length=directory.reduce((n,b)=>n+b.length,0);
    const end=Uint8Array.from([80,75,5,6,0,0,0,0,...u16(entries.length),...u16(entries.length),...u32(length),...u32(offset),0,0]);
    return new Blob([...blocks,...directory,end],{type:types+'.sheet'});
  }
  function xml(text){
    const value=String(text??'');
    if(value.length>32767)throw new RangeError('Cell length');
    return value.replace(/_x[0-9A-Fa-f]{4}_/g,x=>'_x005F_'+x.slice(1))
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'�')
      .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
      .replaceAll('"','&quot;').replaceAll('\r','&#13;');
  }
  const letter=i=>String.fromCharCode(65+i);
  function worksheet({columns,rows,widths=[],rtl=false,numericColumns=[],grid=false}){
    const numeric=new Set(numericColumns);
    if(!columns.length||columns.length>26||rows.length>1048575)throw new RangeError('Workbook dimensions');
    const range='A1:'+letter(columns.length-1)+(rows.length+1);
    const render=(row,index)=>{
      const style=index===0?1:index%2?2:3;
      const cells=columns.map((_,i)=>{
        const isNumber=index&&numeric.has(i)&&Number.isFinite(row[i]);
        const tag='<c r="'+letter(i)+(index+1)+'" s="'+(isNumber?style+2:style)+'"';
        if(isNumber)return tag+' t="n"><v>'+row[i]+'</v></c>';
        return tag+' t="inlineStr"><is><t xml:space="preserve">'+xml(row[i])+'</t></is></c>';
      });
      return '<row r="'+(index+1)+'"'+(index===0?' ht="29" customHeight="1"':grid?' ht="46" customHeight="1"':'')+'>'+cells.join('')+'</row>';
    };
    const cols=columns.map((_,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+Math.min(72,Math.max(10,Number(widths[i])||24))+'" customWidth="1"/>').join('');
    const props=grid?'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>':'';
    return '<worksheet xmlns="'+main+'">'+props+'<dimension ref="'+range+'"/><sheetViews><sheetView workbookViewId="0" showGridLines="0" rightToLeft="'+Number(!!rtl)+'">'+
      '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/>'+
      '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="21"/><cols>'+cols+'</cols><sheetData>'+
      [columns,...rows].map(render).join('')+'</sheetData>'+(grid?'':'<autoFilter ref="'+range+'"/>')+
      '<pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup orientation="landscape"'+(grid?' fitToWidth="1" fitToHeight="1"':'')+'/></worksheet>';
  }
  function write(data){
    const sheets=data.sheets||[data],used=new Set();
    if(!Array.isArray(sheets)||!sheets.length||sheets.length>100)throw new RangeError('Workbook sheet count');
    const names=sheets.map(({sheetName},i)=>{
      const base=String(sheetName||'Randomly Pick').replace(/[\\\/\[\]*?:\u0000-\u001f]/g,' ').trim()
        .slice(0,31).replace(/[\uD800-\uDBFF]$/,'').replace(/^'+|'+$/g,'').trim();
      let name=base||'Sheet '+(i+1);
      for(let n=1;used.has(name.toLowerCase());n++)name='Sheet '+(i+1)+'-'+n;
      used.add(name.toLowerCase());
      return '<sheet name="'+xml(name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>';
    });
    const rel=(id,type,target)=>'<Relationship Id="rId'+id+'" Type="'+rels+'/'+type+'" Target="'+target+'"/>';
    const relationships=rows=>'<Relationships xmlns="'+root+'package/2006/relationships">'+rows+'</Relationships>';
    const solid=color=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+color+'"/><bgColor indexed="64"/></patternFill></fill>';
    const style=(font,fill,format=49)=>'<xf numFmtId="'+format+'" fontId="'+font+'" fillId="'+fill+'" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyNumberFormat="1"><alignment vertical="center" wrapText="1"/></xf>';
    const base='<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>';
    const styles='<styleSheet xmlns="'+main+'"><fonts count="2"><font><sz val="11"/><color rgb="FF18283F"/><name val="Calibri"/></font>'+
      '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>'+
      '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+
      solid('223853')+solid('F1F5F9')+'</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'+
      '<cellStyleXfs count="1">'+base+'</cellStyleXfs><cellXfs count="6">'+base+style(1,2)+style(0,0)+style(0,3)+style(0,0,0)+style(0,3,0)+'</cellXfs>'+
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    const override=(file,kind)=>'<Override PartName="/xl/'+file+'.xml" ContentType="'+types+'.'+kind+'+xml"/>';
    const content='<Types xmlns="'+root+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
      '<Default Extension="xml" ContentType="application/xml"/>'+override('workbook','sheet.main')+override('styles','styles')+
      sheets.map((_,i)=>override('worksheets/sheet'+(i+1),'worksheet')).join('')+'</Types>';
    return archive([
      ['[Content_Types].xml',content],['_rels/.rels',relationships(rel(1,'officeDocument','xl/workbook.xml'))],
      ['xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rels+'"><sheets>'+names.join('')+'</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels',relationships(sheets.map((_,i)=>rel(i+1,'worksheet','worksheets/sheet'+(i+1)+'.xml')).join('')+rel(sheets.length+1,'styles','styles.xml'))],
      ['xl/styles.xml',styles],...sheets.map((sheet,i)=>['xl/worksheets/sheet'+(i+1)+'.xml',worksheet(sheet)])
    ]);
  }
  function download(data,filename){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(write(data));a.download=filename+'.xlsx';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  return {write,download};
});
