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
  function parse(matrix,{skip,headers,states,round,books=[],onError,capacity=limit}){
    const fail=line=>{onError?.(line);return null};
    const data=[],formats=[{headers,states},...books];
    let first=true,full=null,header=null;
    for(let index=0;index<matrix.length;index++){
      const r=matrix[index];
      if(!r.some(c=>c.trim()))continue;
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
