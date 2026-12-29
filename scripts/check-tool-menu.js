'use strict';
// Exercise the localized registry without loading third-party code or sending events.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {ALL_LOCALES}=require('./legal-shared');
const source=fs.readFileSync('assets/js/pick-core.js','utf8');
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
const localeList=part('  const tools=','  const header=');
const menu=part('  const groupNames=','  const moreText=');
const matches=fs.readFileSync('sitemap-main.xml','utf8')+fs.readFileSync('sitemap-locales.xml','utf8');
let checks=0;
for(const lang of ALL_LOCALES){
  const code='(()=>{'+localeList+menu+'return {menuGroups,tabs,names,symbols,groupNames}})()';
  const {menuGroups,tabs,names,symbols,groupNames}=vm.runInNewContext(code,{lang});
  const ordered=tabs.map(t=>t.tool),groups=menuGroups.flat();
  assert.ok(!ordered.includes('games'),lang+' classic games tab returned');
  assert.ok(ordered.includes('party'),lang+' missing draw games');
  assert.equal(groups.length,new Set(groups).size,lang+' repeated link');
  assert.deepEqual(groups.sort(),ordered.sort(),lang+' incomplete tool list');
  assert.equal(groupNames.length,menuGroups.length);
  for(const name of groupNames)assert.ok(name.trim(),lang+' group title');
  for(const {tool,index} of tabs){
    const route=(lang==='ko'?'':lang+'/')+(tool==='roulette'?'':tool+'/');
    assert.ok(names[index]?.trim(),lang+' '+tool);
    assert.ok(symbols[index]?.trim(),lang+' '+tool);
    assert.ok(fs.existsSync(route+'index.html'),route+' missing');
    assert.ok(matches.includes('<loc>https://randomly-pick.com/'+route+'</loc>'),route+' not in sitemap');
    checks++;
  }
  const {links,labels,terms,wheels,wheelGroup}=require('./tool-directory').data(lang);
  const prefix=lang==='ko'?'':lang+'/';
  const destinations=new Set(ordered);
  for(const id of ['search','empty','events',...Object.keys(links)])assert.ok(labels[id]?.trim(),lang+' missing '+id);
  for(const [key,slug] of Object.entries(links)){
    const route=prefix+'guides/'+(slug?slug+'/':'');
    const html=fs.readFileSync(route+'index.html','utf8');
    assert.ok(terms[key]?.trim(),route+' missing search term');
    assert.ok(html.includes('id="rp-directory"'),route+' missing directory');
    assert.ok(matches.includes('<loc>https://randomly-pick.com/'+route+'</loc>'),route+' not in sitemap');
    if(key==='qr')assert.ok(html.includes('id="handouts"'),lang+' missing QR section');
    destinations.add(route);
    checks++;
  }
  assert.equal(destinations.size,25,lang+' missing tool');
  assert.ok(wheelGroup.trim());
  assert.deepEqual(Object.keys(wheels),require('./wheel-routes.json'));
  for(const [slug,label] of Object.entries(wheels)){
    const route=prefix+slug+'/';
    const html=fs.readFileSync(route+'index.html','utf8');
    const directory=JSON.parse(html.split('id="rp-directory">')[1].split('</script>')[0]);
    assert.equal(directory.wheels[slug],label,route);
    assert.equal(directory.terms[slug],terms[slug],route);
    assert.ok(label.trim()&&terms[slug].trim(),route);
    assert.ok(matches.includes('<loc>https://randomly-pick.com/'+route+'</loc>'),route);
    destinations.add(route);checks++;
  }
  assert.equal(destinations.size,32,lang+' missing purpose wheel');
}
console.log('Navigation:',checks,'localized menu destinations in the correct site maps and no duplicates.');
