/* Opt-in, portable wheel snapshots. The fragment is public to its recipients.
   The data contract has no draw results, user IDs, URLs, scripts or random seed. */
((root, factory) => {
  'use strict';
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.RPInvite=factory();
})(typeof window==='object'?window:null,()=>{
  'use strict';
  const prefix='#rp1-',limit=1500;
  const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const text=(s,n)=>typeof s==='string' && s.length<=n && !!s.trim() &&
    !/[\0-\x1f\x7f-\x9f\u2028\u2029\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(s);
  function valid(a){
    if(!Array.isArray(a)||a.length!==7)return false;
    const [color,seconds,flags,background,sound,title,list]=a;
    return integer(color,0,4)&&integer(seconds,2,10)&&integer(flags,0,7)&&
      integer(background,0,2)&&integer(sound,0,2)&&(title===''||text(title,60))&&
      Array.isArray(list)&&list.length<=200&&list.every(v=>text(v,1024));
  }
  function encode({settings,background,tone,confetti,title,names},publish=false,countries){
    const {palette,seconds,duplicates,exclude}=settings;
    const options=(duplicates?1:0)|(exclude?2:0)|(confetti?4:0);
    const payload=[palette,seconds,options,background,tone,publish===true?title:'',publish===true?names:[]];
    if(!valid(payload))return null;
    // The country wheel ships a bijection between its labels and two-letter codes.
    // Preserve individual tickets and order. Never encode a partial or private match.
    const entries=payload[6];
    if(countries&&entries.length&&entries.every(name=>Object.hasOwn(countries,name)&&/^[A-Z]{2}$/.test(countries[name]))){
      payload[6]='cc:'+entries.map(name=>countries[name]).join('');
    }
    // Keep every original link stable. For an oversize list only, write
    // the exact names once and store one table index per ticket (max 200).
    const raw=pack(payload);
    if(raw||!entries.length)return raw;
    for(const list of compactNames(entries)){
      payload[6]=list;
      const saved=pack(payload);
      if(saved)return saved;
    }
    return null;
  }
  function* compactNames(entries,allowPlain=false){
    const indices=new Map(),order=[];
    for(const name of entries){
      if(!indices.has(name))indices.set(name,indices.size);
      order.push(indices.get(name));
    }
    if(indices.size<entries.length){
      yield {keys:Array.from(indices.keys()),order:btoa(String.fromCharCode(...order))};
    }
    // Keep an explicit middle field for every ticket. Never infer a sequence:
    // gaps, duplicates, shuffled codes and leading zeros all affect a draw.
    const chars=Array.from(entries[0]);
    let head='',tail='';
    for(const c of chars){
      if(!entries.every(v=>v.startsWith(c,head.length)))break;
      head+=c;
    }
    for(const c of chars.reverse()){
      if(!entries.every(v=>v.length>=head.length+c.length+tail.length&&v.endsWith(c,v.length-tail.length)))break;
      tail=c+tail;
    }
    if(!allowPlain&&!head&&!tail)return;
    const parts=entries.map(v=>v.slice(head.length,v.length-tail.length));
    if(parts.some(v=>v.includes('|')))return;
    yield {head,body:parts.join('|'),tail};
  }
  function pack(payload){
    const bytes=new TextEncoder().encode(JSON.stringify(payload));
    if(bytes.length>limit)return null;
    const token=prefix+btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    return token.length<=limit?token:null;
  }
  function unpack(hash){
    if(typeof hash!=='string'||hash.length>limit||!/^#rp1-[\w-]+$/.test(hash))return null;
    try{
      const binary=atob(hash.slice(prefix.length).replace(/-/g,'+').replace(/_/g,'/'));
      return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0))));
    }catch{return null}
  }
  function expandNames(list){
    if(Array.isArray(list))return list;
    if(!list||typeof list!=='object')return null;
    if(Object.hasOwn(list,'head')){
      const {head,body,tail}=list;
      if(typeof head!=='string'||typeof tail!=='string'||typeof body!=='string')return null;
      const parts=body.split('|');
      if(parts.length>200)return null;
      return parts.map(v=>head+v+tail);
    }else{
      const {keys,order}=list;
      if(!Array.isArray(keys)||!keys.length||keys.length>200||!keys.every(k=>text(k,1024))||
        typeof order!=='string'||!order.length||order.length>268)return null;
      let rows;
      try{rows=atob(order)}catch{return null}
      if(rows.length>200)return null;
      return Array.from(rows,c=>keys[c.charCodeAt(0)]);
    }
  }
  function decode(hash,countries){
    const data=unpack(hash);
    if(!Array.isArray(data)||data.length!==7)return null;
    const list=data[6],compact=typeof list==='string';
    if(!compact)data[6]=expandNames(list);
    if(compact){
      if(!countries||!/^cc:(?:[A-Z]{2}){1,200}$/.test(data[6]))return null;
      const titles=new Map(Object.entries(countries).map(([name,code])=>[code,name]));
      data[6]=data[6].slice(3).match(/../g).map(code=>titles.get(code));
    }
    if(!valid(data))return null;
    const [palette,seconds,flags,background,tone,title,names]=data;
    const wheel={settings:{palette,seconds,duplicates:!!(flags&1),exclude:!!(flags&2)},background,tone,confetti:!!(flags&4),title,names};
    return encode(wheel,true,compact?countries:null)===hash?wheel:null;
  }

  // Dedicated decimal weights remain integer hundredths in the link. Neither
  // converting these to repeated names nor merging matching rows is valid.
  const digits='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
  function encodeWeighted({settings,background,title,rows},publish,W){
    const {seconds,palette}=settings;
    if(!integer(palette,0,4)||!integer(background,0,2)||![3,5,8,12].includes(seconds))return null;
    const heading=publish===true?title:'';
    if(heading!==''&&!text(heading,60))return null;
    let pairs=[];
    if(publish===true&&rows?.length){
      const input=W.read({duration:seconds,rows,history:[]});
      if(!input||!input.rows.every(r=>text(r.name,160)))return null;
      pairs=input.rows.map(r=>[r.name,W.ticks(r.weight)]);
    }
    const send=list=>pack(['w',palette,seconds,background,heading,list]);
    const original=send(pairs);
    if(original||!pairs.length)return original;
    // Preserve a weight for every row, including zero. A dictionary is just
    // a shorter representation, never an instruction to merge equal labels.
    const labels=pairs.map(p=>p[0]),ticks=pairs.map(p=>p[1]);
    const unique=[...new Set(ticks)];
    const rates=unique.length===1?{units:unique[0]}:
      unique.length<=digits.length&&unique.length<ticks.length?
        {units:unique,order:ticks.map(t=>digits[unique.indexOf(t)]).join('')}:{units:ticks};
    for(const names of compactNames(labels,true)){
      const saved=send({names,...rates});
      if(saved)return saved;
    }
    return send({names:labels,...rates});
  }
  function decodeWeighted(hash,W){
    const data=unpack(hash);
    if(!Array.isArray(data)||data.length!==6||data[0]!=='w')return null;
    const [,palette,seconds,background,title,list]=data;
    let pairs=list;
    if(list&&typeof list==='object'&&!Array.isArray(list)){
      const {units,order}=list,names=expandNames(list.names);
      if(!names?.length||names.length>W.limit)return null;
      if(order!==undefined){
        if(!Array.isArray(units)||units.length>digits.length||typeof order!=='string'||order.length!==names.length)return null;
        pairs=names.map((name,i)=>[name,units[digits.indexOf(order[i])]]);
      }else if(Array.isArray(units)){
        if(units.length!==names.length)return null;
        pairs=names.map((name,i)=>[name,units[i]]);
      }else pairs=names.map(name=>[name,units]);
    }
    if(!Array.isArray(pairs)||!pairs.every(p=>Array.isArray(p)&&p.length===2&&
      text(p[0],160)&&integer(p[1],0,W.maxWeight*100)))return null;
    const rows=pairs.map(([name,units])=>({name,weight:String(units/100)}));
    const prefs={settings:{seconds,palette},background,title,rows};
    return encodeWeighted(prefs,true,W)===hash?prefs:null;
  }
  // Presentation settings travel once with an explicit in-tab language switch.
  // Ignore extra fields. They never belong in a download or a public URL.
  function readStyle(raw,weighted=false){
    if(!raw||!integer(raw.background,0,2)||!(raw.title===''||text(raw.title,60)))return;
    const {title,background}=raw;
    if(weighted){
      if(integer(raw.palette,0,4))return {title,background,palette:raw.palette};
      return;
    }
    const {tone,confetti}=raw;
    if(integer(tone,0,2)&&(typeof confetti==='boolean'||confetti===null))return {title,background,tone,confetti};
  }
  return {encode,decode,encodeWeighted,decodeWeighted,readStyle,validText:text};
});
