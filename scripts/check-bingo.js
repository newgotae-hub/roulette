const assert=require('node:assert/strict');
const B=require('../assets/js/bingo-engine');
const random=require('node:crypto').randomInt;
const shuffle=arr=>{
  const a=arr.slice();
  for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a;
};
const newConfig={size:5,free:true,goal:1,count:60,max:75,title:'BINGO',mode:'numbers'};
let samples=0;
for(const size of [3,4,5])for(const free of size===4?[false]:[true,false]){
  for(const mode of ['numbers','words'])for(const max of [25,50,75,90]){
    const config={...newConfig,size,free,mode,max};
    const count=B.openCount(config);
    const list=Array.from({length:max===25?count:max},(_,i)=>'Item '+(i+1));
    let deck=B.create(config,list,shuffle);
    assert.deepEqual(B.read(JSON.parse(JSON.stringify(deck))),deck);
    assert.equal(deck.cards.length,60);
    assert.equal(new Set(deck.cards.map(row=>row.join(','))).size,60);
    for(const row of deck.cards){
      assert.equal(row.length,size*size);
      assert.equal(new Set(row).size,row.length);
      assert.equal(row.includes(-1),free);
      if(free)assert.equal(row[(row.length-1)/2],-1);
      if(B.standard(config))row.forEach((cell,i)=>{if(cell!==-1)assert.equal(i%5,Math.floor(cell/15))});
      samples++;
    }
    assert.equal(B.check(deck).winners.length,0);
    const first=deck.cards[0];
    for(const id of first.slice(0,size))deck=B.toggle(deck,id);
    assert.equal(B.check(deck).results[0].count,1);
    const reset=B.toggle(deck,first[0]);
    assert.equal(B.check(reset).results[0].count,0);
    for(const id of shuffle(B.remaining(deck)))deck=B.toggle(deck,id);
    assert.equal(B.remaining(deck).length,0);
    const scores=B.check(deck);
    assert.equal(scores.winners.length,60);
    assert(scores.results.every(r=>r.count===2*size+2&&r.cells.size===size*size));
    assert.equal(B.read({...deck,called:[0,0]}),null);
    assert.equal(B.read({...deck,called:[-1]}),null);
    assert.equal(B.read({...deck,cards:deck.cards.map(()=>first)}),null);
  }
}
const deck=B.create(newConfig,[],shuffle);
const diag=[0,6,18,24].map(i=>deck.cards[0][i]);
assert.equal(B.check({...deck,called:diag}).results[0].count,1);
assert.equal(B.check({...deck,called:[4,8,16,20].map(i=>deck.cards[0][i])}).results[0].count,1);
assert.deepEqual(B.words('  김  민수 \n김  민수 \nÉ\nE\u0301\n\nNew York\n'),{tokens:['김  민수','É','New York'],repeats:2});
assert.throws(()=>B.create({...newConfig,mode:'words'},['one'],shuffle));
assert.throws(()=>B.create({...newConfig,size:4,free:true},[],shuffle));
assert.throws(()=>B.create({...newConfig,count:61},[],shuffle));
assert.throws(()=>B.create(newConfig,[],arr=>arr.slice()));
assert.equal(B.read({...deck,called:[75]}),null);
assert.equal(B.read({...deck,tokens:null}),null);
console.log('Bingo:',samples,'cards checked for unique layouts, valid ranges, free space, calls, undo, lines and file round trips.');
