/* Hundredths of a unit are the indivisible ticks. A spin stops on the center of a
   random tick. Only after motion stops do we read the sector under the fixed pointer. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RPWeighted=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const limit=200,maxWeight=10000,maxLength=80,maxHistory=2000;
  const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  const fraction=x=>x-Math.floor(x);
  function ticks(value){
    const raw=String(value).normalize('NFKC').trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632)
      .replace(/[०-९]/g,d=>d.charCodeAt(0)-0x966).replace(/[๐-๙]/g,d=>d.charCodeAt(0)-0xe50)
      .replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/[,٫]/g,'.').replace(/[٪%]$/,'').trim();
    const parts=raw.match(/^(?:(\d+)(?:\.(\d{0,2}))?|\.(\d{1,2}))$/);
    if(!parts)return null;
    const result=Number(parts[1]||0)*100+Number((parts[2]||parts[3]||'').padEnd(2,'0'));
    return integer(result,0,maxWeight*100)?result:null;
  }
  function compile(rows){
    const errors=[],items=[];
    if(!Array.isArray(rows)||!integer(rows.length,1,limit))return {errors:[{key:'range'}],total:0,items};
    const names=rows.map(r=>r.name.trim()),counts=new Map();
    for(const name of names)counts.set(name,(counts.get(name)||0)+1);
    let total=0;
    rows.forEach(({weight},i)=>{
      const name=names[i],units=ticks(weight);
      if(!name||Array.from(name).length>maxLength||/[\r\n\t]/.test(name))errors.push({key:'invalidName',i});
      if(units===null)errors.push({key:'invalid',i});
      if(units&&name){
        const label=counts.get(name)>1?(i+1)+' · '+name:name;
        items.push({name,label,i,units,start:total,end:total+units});
        total+=units;
      }
    });
    if(!errors.length&&!total)errors.push({key:'zero'});
    if(errors.length)return {errors,total:0,items:[]};
    return {items,total,errors};
  }
  function hit(model,k){
    if(!integer(k,0,model.total-1))throw Error('Outside the wheel');
    let lo=0,hi=model.items.length-1;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(k<model.items[mid].end)hi=mid;else lo=mid+1;
    }
    return model.items[lo];
  }
  function launch(total,turns,seconds,randomIndex){
    if(!integer(total,1,limit*maxWeight*100)||!Number.isFinite(turns)||!integer(seconds,1,60))throw Error('Invalid spin');
    const index=randomIndex(total);
    if(!integer(index,0,total-1))throw Error('Outside the wheel');
    const start=fraction(turns);
    // Distance varies continuously by up to one revolution. With cubic easing
    // angular speed is proportional to the square of the time still remaining.
    const distance=Math.ceil(seconds*1.07)+fraction((index+.5)/total-start);
    return {start,distance,seconds};
  }
  function position(spin,time){
    const p=Math.max(0,Math.min(1,time/spin.seconds));
    return spin.start+spin.distance*(1-(1-p)**3);
  }
  function readPointer(model,turns){
    return hit(model,Math.floor(fraction(-turns)*model.total));
  }
  function chance(units,total,times){
    if(!integer(total,1,limit*maxWeight*100)||!integer(units,0,total)||!integer(times,1,1000))throw Error('Invalid probability');
    return units===0?0:units===total?1:-Math.expm1(times*Math.log1p(-units/total));
  }
  function experiment(model,n,randomIndex){
    if(!integer(n,1,10000)||!model.total)throw Error('Invalid experiment');
    const counts=new Map(model.items.map(({i})=>[i,0]));
    for(let draw=0;draw<n;draw++){
      const {i}=hit(model,randomIndex(model.total));counts.set(i,counts.get(i)+1);
    }
    return counts;
  }
  // A roster often starts with a team, class or contact column. Prefer an
  // explicit personal name to a group heading. Never inspect contact values.
  const person=/^(?:이름|성명|(?:학생|선수|참가자|참여자)\s*(?:명|성명|이름)|full name|name|(?:student|player|participant) name|氏名|名前|参加者名|生徒氏名|姓名|名字|学生姓名|學生姓名|nombre(?: completo)?|nom(?: complet)?|vollständiger name|nome(?: completo| e cognome)?|(?:पूरा )?नाम|الاسم(?: الكامل)?|اسم|имя|фио|nama(?: lengkap)?|ad(?: soyad)?|họ và tên|tên|ชื่อ(?:-นามสกุล)?|(?:volledige )?naam)$/iu;
  function personColumn(row){
    return row.findIndex(value=>person.test(String(value??'').normalize('NFC').trim()
      .replace(/\s+/gu,' ').replace(/\s*(?:\*|\((?:필수|한글|국문|required)\))$/iu,'')));
  }
  const weightTitle=/^(?:가중치|비율|확률|응모(?:권)?\s*수|응모\s*횟수|티켓\s*수|weights?|ratio|probability|ticket count|number of (?:entries|tickets)|重み|比率|応募口数|权重|權重|抽奖次数|抽獎次數|peso|poids|gewicht|вес|الوزن|भार|bobot|ağırlık|trọng số|น้ำหนัก|número de boletos|nombre de tickets|anzahl der lose|número de bilhetes|numero di biglietti|aantal loten|количество билетов|عدد التذاكر|टिकटों की संख्या|jumlah tiket|bilet sayısı|số lượng vé|จำนวนบัตร)$/iu;
  function weightColumn(row,extra){
    const matches=[];
    row.forEach((value,i)=>{
      const label=String(value??'').normalize('NFC').trim().replace(/\s+/gu,' ').replace(/^AĞIRLIK$/u,'Ağırlık');
      if(weightTitle.test(label)||extra?.(label))matches.push(i);
    });
    return matches.length===1?matches[0]:-1;
  }
  function importRows(data,nameCol,weightCol,skip,lines=[]){
    if(!Array.isArray(data)||nameCol===weightCol||nameCol<0)return [];
    const header=data[0],values=[];
    for(let i=skip?1:0;i<data.length;i++){
      const row=data[i];
      if(skip&&row.length===header.length&&row.every((x,j)=>x===header[j]))continue;
      const name=(row[nameCol]||'').trim(),weight=weightCol<0?'1':(row[weightCol]||'').trim();
      // Never discard a weight just because its label is missing.
      if(!name&&(weightCol<0||!weight))continue;
      values.push({name,weight});lines.push(row.line??i+1);
      if(values.length>limit)break;
    }
    return values;
  }
  // Keep an accepted decimal readable after export even for a pasted cell
  // padded with zeros. Keep the usual spelling, including a decimal comma.
  function fileRows(rows){
    return rows.map(({name,weight})=>{
      const units=weight.length>64?ticks(weight):null;
      return {name:name.length>1024?name.trim():name,weight:units===null?weight:String(units/100)};
    });
  }
  function read(raw){
    if(!raw||!Array.isArray(raw.rows)||raw.rows.length>limit||!raw.rows.every(r=>r&&typeof r.name==='string'&&typeof r.weight==='string'&&r.weight.length<=64))return null;
    const rows=raw.rows.map(({name,weight})=>({name,weight}));
    if(compile(rows).errors.length||![3,5,8,12].includes(raw.duration)||!Array.isArray(raw.history)||raw.history.length>maxHistory)return null;
    const history=[];
    for(const r of raw.history){
      if(!r||typeof r.label!=='string'||!r.label||r.label.length>180||/[\t\n\r]/.test(r.label)||!integer(r.total,1,limit*maxWeight*100)||!integer(r.units,1,Math.min(maxWeight*100,r.total)))return null;
      history.push({label:r.label,units:r.units,total:r.total});
    }
    const file={rows,history,duration:raw.duration},v=raw.visual;
    if(v&&integer(v.background,0,2)&&integer(v.palette,0,4))file.visual={background:v.background,palette:v.palette};
    return file;
  }
  return {limit,maxWeight,maxHistory,ticks,compile,hit,launch,position,readPointer,chance,experiment,importRows,personColumn,weightColumn,fileRows,read};
});
