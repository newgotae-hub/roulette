'use strict';
// Check the shipped documents, including markup users see without scripts.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {prefix,esc,asset}=require('./event-page');
const copy=require('./draw-start.json');
const languages=require('./legal-shared').ALL_LOCALES;
const read=path=>fs.readFileSync(path,'utf8');
assert.deepEqual(Object.keys(copy).sort(),[...languages].sort());
for(const lang of languages){
  const base=prefix(lang),t=copy[lang];
  for(const key of Object.keys(copy.en))assert.ok(t[key]?.trim(),lang+' '+key);
  assert.equal(t.minimum.split('{min}').length,2);
  const [home,numbers,teams]=['','luckydraw/','team-generator/'].map(route=>{
    const html=read('.'+base+route+'index.html');
    assert.equal(html.split(asset('/assets/css/draw-start.css')).length,2,base+route);
    assert.ok(html.includes('href="https://randomly-pick.com'+base+route+'"'));
    return html;
  });
  for(const part of [esc(t.limit),esc(t.apply),esc(t.minimum),esc(t.description),esc(t.team),asset('/assets/js/team-generator.js')])assert.ok(teams.includes(part),lang+' team '+part);
  assert.equal(teams.split('id="cap-size"').length,2);
  const demo=require('./large-wheel-copy.json')[lang];
  assert.ok(home.includes('media="screen" href="'+asset('/assets/css/mobile-wheel-start.css')+'"'));
  const hint=home.match(/<!--start-mobilequick-->[^<]*<script[^>]*data-hint="([^"]+)"/)?.[1];
  assert.ok(hint&&!/Excel|엑셀|undefined|�/i.test(hint),lang+' home row hint');
  const meal=fs.readFileSync('.'+base+'food-wheel/index.html','utf8');
  assert.ok(!meal.includes('<!--start-mobilequick')&&!meal.includes('mobile-wheel-start.'),lang+' specialty wheel stays independent');
  assert.deepEqual(JSON.parse(home.match(/id="rp-copy">([^<]+)</)[1]).dial.sample,demo.names);
  const mealSets=require('./wheel-catalog').datasets(lang).find(w=>w.slug==='food-wheel');
  const mealLabels=require('./guide-quick-wheels.json')[lang];
  const homeLinks=home.split('<!--start-links-->')[1].split('<!--/start-links-->')[0];
  for(const [index,label,count] of [[2,mealLabels[2],12],[3,mealLabels[3],6],[4,mealSets.titles[4],18]]){
    assert.equal(new Set(mealSets.sets[index]).size,count,lang);
    assert.ok(homeLinks.includes('href="'+base+'food-wheel/#set-'+index+'" target="_blank" rel="noopener">'+esc(label)+'</a>'),lang);
  }
  assert.deepEqual(mealSets.sets[4],[...mealSets.sets[2],...mealSets.sets[3]],lang);
  for(const part of [esc(demo.heading),asset('/assets/css/mobile-wheel-start.css'),asset('/assets/js/mobile-wheel-start.js'),esc(t.save),esc(t.saved),asset('/assets/js/home-shelf.js')])assert.ok(home.includes(part),lang+' '+part);
  for(const [page,limits] of [[home,[10,30,100]],[numbers,[45]]]){
    const block=page.split('<!--start-links-->')[1].split('<!--/start-links-->')[0];
    assert.ok(block.includes('href="'+base+'team-generator/"'));
    for(const n of limits)assert.ok(block.includes('href="'+base+'#wheel-1-'+n+'" target="_blank" rel="noopener"'),base+n);
  }
  assert.ok(numbers.includes(esc(t.question))&&numbers.includes(esc(t.answer)));
}
console.log('Draw entry pages and team-size controls:',languages.length,'languages');
