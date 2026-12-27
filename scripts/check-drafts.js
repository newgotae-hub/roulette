'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const draft=require('../assets/js/roster-draft'),{prefix,asset,esc}=require('./event-page');
const keys=['rlt-team-generator-state-v1','rlt-ladder-state'];
for(const key of keys){
  const db=new Map([['rlt-lang','nl'],['unrelated','secret']]);
  const storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
  const old={roster:'A',participantCells:true},newer={roster:'B',participantCells:false};
  const fresh=draft.vault(storage,key);
  assert.equal(fresh.current(),null);assert.equal(fresh.save(old),false);
  assert(!db.has(key));
  storage.setItem(key,JSON.stringify(old));
  const previous=draft.vault(storage,key);
  assert(previous.state().pending&&previous.state().canOpen);
  assert.equal(previous.current(),null);
  assert(!previous.start(newer)&&!previous.save(newer));
  assert.equal(storage.getItem(key),JSON.stringify(old));
  assert(previous.open());
  const a=draft.vault(storage,key),b=draft.vault(storage,key);
  assert.equal(a.current().roster,'A');
  assert(a.save(newer));
  assert(!b.save(old));
  assert(b.state().pending);
  assert(a.remove());
  assert(!b.save(old));
  assert(!db.has(key));
  b.sync();
  assert(b.start(old));
  a.sync();
  assert(!a.state().enabled);
  assert(b.remove());
  assert(a.start(newer)===false);
  a.sync(); // Equivalent to the storage event after removal in tab B.
  assert(a.start(newer));
  assert(draft.vault(storage,key).current().roster==='B');
  storage.setItem(key,'{{');
  const broken=draft.vault(storage,key);
  assert(broken.state().pending&&!broken.state().canOpen);
  assert(!broken.open()&&broken.remove());
  assert.deepEqual([...db],[['rlt-lang','nl'],['unrelated','secret']]);
  const blocked=draft.vault({getItem(){throw Error('Storage blocked')}},key);
  assert(blocked.state().failed&&!blocked.start(old));
  const full=draft.vault({...storage,setItem(){throw Error('Quota')}},key);
  assert(!full.start(old)&&full.state().failed&&!db.has(key));
}
const hand=JSON.stringify({time:100,value:{roster:'A',fromWheel:true}});
assert.deepEqual(draft.transferred(hand,90099),{roster:'A',fromWheel:true});
for(const now of [99,90100,100000])assert.equal(draft.transferred(hand,now),null);
for(const val of [null,'[]','{}','{',JSON.stringify({time:'0',value:{}})])assert.equal(draft.transferred(val,110),null);
const read=f=>fs.readFileSync(f,'utf8');
for(const file of ['team-generator-i18n','ladder','lotto','dice-roll']){
  const script=read('assets/js/'+file+'.js');
  assert(script.includes('a[href]:not([hreflang])')&&!script.includes('querySelectorAll("a[href]")'));
}
const all=require('./legal-shared').ALL_LOCALES;
for(const lang of all){
  const base=prefix(lang),t=require('./draft-copy.json')[lang],trust=require('./trust-content')[lang];
  assert.equal(t.storage,trust.storage);
  for(const route of ['about','privacy'])assert(read('.'+base+route+'/index.html').includes(esc(t.storage)),lang);
  for(const tool of ['team-generator','ladder','luckydraw','coinflip','dice']){
    const html=read('.'+base+tool+'/index.html');
    if(tool==='coinflip')assert(html.includes('a[href]:not([hreflang])')&&!html.includes('querySelectorAll("a[href]")'),lang);
    if(tool==='dice'){
      // The dice language handler was moved into the shared roll controller.
      assert(html.includes(asset('/assets/js/dice-roll.js'))&&!html.includes('querySelectorAll("a[href]")'),lang);
    }
    if(['team-generator','ladder'].includes(tool)){
      assert.equal(html.split('id="draft-remember"').length,2);
      assert(html.includes(esc(t.label))&&html.includes('href="'+base+'privacy/#storage"'));
      const anchor=html.indexOf(asset('/assets/js/roster-draft.js'));
      assert(anchor>0&&anchor<html.indexOf(asset('/assets/js/'+tool+'.js')));
    }
  }
}
console.log('Draft tests: disabled by default, manual restore, tab conflicts, privacy, quotas, 90s limit, 36 draft panels and 90 locale menus');
