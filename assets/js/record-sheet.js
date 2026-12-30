/* Rows are [draw, participant code, time, prize, status]. No participant is
   removed because of a repeated code: each original draw remains a separate row. */
(function(factory){
  const ledger=factory();
  if(typeof module==='object'&&module.exports)module.exports=ledger;
  else window.RecordSheet=ledger;
})(function(){
  'use strict';
  const key='rp:records:v1',limit=20000;
  const text=(v)=>typeof v==='string'&&v.length<=32767;
  function valid(row){
    return Array.isArray(row)&&row.length===5&&Number.isSafeInteger(row[0])&&row[0]>=1&&
      text(row[1])&&!!row[1].trim()&&text(row[2])&&text(row[3])&&[0,1,2].includes(row[4]);
  }
  function ready(rows){
    return Array.isArray(rows)&&rows.length&&rows.length<=limit&&rows.every(valid);
  }
  function receive(raw,now){
    try{
      const data=JSON.parse(raw),age=now-data.created;
      if(typeof data.created==='number'&&age>=0&&age<90000&&ready(data.rows))return data.rows;
    }catch{}
    return null;
  }
  // The wheel quotes every CSV cell, doubling literal quotes. A comma in
  // a name or prize isn't a separator unless it follows a closing quote.
  function wheelLine(line){
    const cells=[];
    let pos=0;
    while(line[pos]==='"'&&cells.length<4){
      const start=++pos;
      while(pos<line.length){
        if(line[pos]!=='"'){pos++;continue}
        if(line[pos+1]==='"'){pos+=2;continue}
        break;
      }
      if(pos>=line.length)return null;
      cells.push(line.slice(start,pos).replaceAll('""','"'));
      if(++pos===line.length)return cells;
      if(line[pos++]!==',')return null;
    }
    return null;
  }
  function shortFormat(row,formats,wheelHeaders){
    const single=row.length===1,quoted=single&&row[0].startsWith('"');
    const fields=quoted?wheelLine(row[0]):single?row[0].split(','):row;
    if(!fields||fields.length<3||fields.length>4)return null;
    const example=!quoted&&fields.length===3&&formats.some(f=>
      f.headers?.length===5&&fields.every((v,i)=>v===f.headers[i]));
    const wheel=(!single||quoted)&&wheelHeaders.some(([order,labels,time,prize])=>
      fields[0]===order&&labels.includes(fields[1])&&fields[2]===time&&(fields.length===3||fields[3]===prize));
    return example||wheel?{single,quoted,width:fields.length}:null;
  }
  function parse(matrix,{skip,headers,states,round,books=[],wheelHeaders=[],onError,capacity=limit}){
    const fail=line=>{onError?.(line);return null};
    const data=[],formats=[{headers,states},...books];
    let first=true,full=null,header=null,short=null;
    for(let index=0;index<matrix.length;index++){
      let r=matrix[index];
      if(!r.some(c=>c.trim()))continue;
      // Only recognize known exports. Other single-column text, including
      // codes with commas, retains the normal entry-list interpretation.
      if(first){
        short=shortFormat(r,formats,wheelHeaders);
        if(short){first=false;header=r;continue}
      }
      if(short){
        if(r.length!==header.length)return fail(index+1);
        if(r.every((v,i)=>v===header[i]))continue;
        if(short.single&&!short.quoted&&r[0].includes('"'))return fail(index+1);
        const cells=short.quoted?wheelLine(r[0]):short.single?r[0].split(',').map(x=>x.trim()):r;
        if(!cells||cells.length!==short.width)return fail(index+1);
        r=[cells[0],cells[1],cells[2],cells[3]||'',states[0]];
      }
      // An exported workbook can be followed by another in a different language.
      const format=r.length===5&&full!==false&&!/^[1-9][0-9]*$/.test(r[0])&&
        formats.find(fmt=>fmt.headers.length===5&&fmt.headers.every((h,i)=>r[i]===h));
      if(format){
        first=false;full=true;states=format.states;continue;
      }
      if(first&&skip){header=r;first=false;continue}
      first=false;
      if(header&&header.length===r.length&&r.every((v,i)=>v===header[i]))continue;
      if(full===null)full=r.length===5;
      if(full!==(r.length===5)||data.length>=Math.min(capacity,limit))return fail(index+1);
      let entry;
      if(full){
        if(!/^[1-9][0-9]*$/.test(r[0]))return fail(index+1);
        entry=[Number(r[0]),r[1],r[2],r[3],states.indexOf(r[4])];
      }else if(r.length===1||r.length===2){
        entry=[round,r[0],'',r[1]||'',0];
      }else return fail(index+1);
      if(!valid(entry))return fail(index+1);
      data.push(entry);
    }
    return data.length?data:null;
  }
  function count(rows){
    const counts=[0,0,0],seen=new Set(),duplicates=new Set();
    let last=0;
    for(const row of rows){
      counts[row[4]]++;
      if(seen.has(row[1]))duplicates.add(row[1]);
      seen.add(row[1]);
      if(row[0]>last)last=row[0];
    }
    return {counts,duplicates,next:last+1};
  }
  function filter(rows,needle,status,lang,exact=false,repeated=false){
    const duplicates=repeated?count(rows).duplicates:null;
    const query=needle.trim().toLocaleLowerCase(lang);
    const indices=[];
    rows.forEach(([round,code,time,prize,claim],i)=>{
      if(status!==-1&&status!==claim)return;
      if(duplicates&&!duplicates.has(code))return;
      if(query&&![code,prize].some(v=>{
        const term=v.toLocaleLowerCase(lang);
        return exact?term.trim()===query:term.includes(query);
      }))return;
      indices.push(i);
    });
    return indices;
  }
  function exportRows(rows,states){
    return rows.map(([round,code,time,prize,status])=>[String(round),code,time,prize,states[status]]);
  }
  return {key,limit,valid,ready,receive,parse,count,filter,exportRows};
});
