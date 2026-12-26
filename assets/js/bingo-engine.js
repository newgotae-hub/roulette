/* A printable deck and a caller share indices into one local list. -1 marks the free cell. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RPBingo=factory();
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const maxCards=60,maxWords=500;
  const range=n=>Array.from({length:n},(_,i)=>i);
  const integer=(n,low,high)=>Number.isInteger(n)&&n>=low&&n<=high;
  const standard=c=>c.mode==='numbers'&&c.size===5&&c.max===75;
  const openCount=c=>c.size*c.size-Number(c.free);
  function words(raw){
    const items=raw.split(/[\n\r\t]/u).map(s=>s.trim().normalize('NFC')).filter(Boolean);
    const tokens=[...new Set(items)];
    return {tokens,repeats:items.length-tokens.length};
  }
  function validConfig(c){
    return !!c&&typeof c==='object'&&integer(c.size,3,5)&&integer(c.count,1,maxCards)&&integer(c.goal,1,5)
      &&['numbers','words'].includes(c.mode)&&typeof c.free==='boolean'&&(!c.free||c.size%2===1)
      &&typeof c.title==='string'&&c.title.length<=100&&!/[\r\n]/.test(c.title)&&[25,50,75,90].includes(c.max);
  }
  function validTokens(c,tokens){
    if(!Array.isArray(tokens)||!integer(tokens.length,openCount(c),maxWords)||new Set(tokens).size!==tokens.length)return false;
    if(c.mode==='numbers')return tokens.length===c.max&&tokens.every((s,i)=>s===String(i+1));
    return tokens.every(s=>typeof s==='string'&&s.trim()===s&&s.length>0&&Array.from(s).length<=36&&!/[\n\r\t]/.test(s));
  }
  function validCard(c,card,count){
    if(!Array.isArray(card)||card.length!==c.size*c.size||new Set(card).size!==card.length)return false;
    return card.every((id,pos)=>{
      if(c.free&&pos===Math.floor(card.length/2))return id===-1;
      return integer(id,0,count-1)&&(!standard(c)||Math.floor(id/15)===pos%5);
    });
  }
  function create(config,list,shuffle){
    const c={...config};
    if(!validConfig(c))throw new RangeError('Invalid settings');
    const tokens=c.mode==='numbers'?range(c.max).map(i=>String(i+1)):list.slice();
    if(!validTokens(c,tokens))throw new RangeError('Invalid word pool');
    const cards=[],signatures=new Set(),n=c.size;
    for(let attempt=0;cards.length<c.count&&attempt<c.count*25;attempt++){
      let card;
      if(standard(c)){
        const columns=range(5).map(i=>shuffle(range(15).map(k=>i*15+k)));
        card=range(25).map(i=>columns[i%5][Math.floor(i/5)]);
        if(c.free)card[12]=-1;
      }else{
        card=shuffle(range(tokens.length)).slice(0,openCount(c));
        if(c.free)card.splice(Math.floor(n*n/2),0,-1);
      }
      const key=card.join(',');
      if(signatures.has(key))continue;
      signatures.add(key);cards.push(card);
    }
    if(cards.length!==c.count)throw new Error('Insufficient distinct cards');
    return {config:c,tokens,cards,called:[]};
  }
  function read(raw){
    if(!raw||!validConfig(raw.config)||!validTokens(raw.config,raw.tokens))return null;
    const {config:c,tokens,cards,called}=raw;
    if(!Array.isArray(cards)||cards.length!==c.count||!cards.every(row=>validCard(c,row,tokens.length))||
       new Set(cards.map(row=>row.join(','))).size!==cards.length)return null;
    if(!Array.isArray(called)||called.length>tokens.length||new Set(called).size!==called.length||
       !called.every(id=>integer(id,0,tokens.length-1)))return null;
    const {size,count,free,goal,mode,title,max}=c;
    return {config:{size,count,free,goal,mode,title,max},tokens,cards,called};
  }
  const lines=new Map();
  function patterns(n){
    if(!lines.has(n)){
      const idx=range(n);
      lines.set(n,[...idx.map(i=>idx.map(j=>i*n+j)),...idx.map(j=>idx.map(i=>i*n+j)),idx.map(i=>i*n+i),idx.map(i=>(i+1)*(n-1))]);
    }
    return lines.get(n);
  }
  function check(deck){
    const marked=new Set([-1,...deck.called]),n=deck.config.size,goal=deck.config.goal;
    const results=deck.cards.map((card,i)=>{
      const rows=patterns(n).filter(row=>row.every(k=>marked.has(card[k])));
      return {i,count:rows.length,cells:new Set(rows.flat())};
    });
    return {marked,results,winners:results.filter(r=>r.count>=goal)};
  }
  function remaining(deck){
    const marked=new Set(deck.called);
    return range(deck.tokens.length).filter(i=>!marked.has(i));
  }
  function toggle(deck,id){
    if(!integer(id,0,deck.tokens.length-1))throw new RangeError('Invalid draw');
    const called=deck.called.includes(id)?deck.called.filter(k=>k!==id):deck.called.concat(id);
    return {...deck,called};
  }
  return {maxCards,maxWords,standard,openCount,words,create,read,check,remaining,toggle};
});
