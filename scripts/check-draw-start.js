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
  for(const part of [esc(t.save),esc(t.saved),asset('/assets/js/home-shelf.js')])assert.ok(home.includes(part),lang+' '+part);
  for(const [page,limits] of [[home,[10,30,100]],[numbers,[45]]]){
    const block=page.split('<!--start-links-->')[1].split('<!--/start-links-->')[0];
    assert.ok(block.includes('href="'+base+'team-generator/"'));
    for(const n of limits)assert.ok(block.includes('href="'+base+'#wheel-1-'+n+'" target="_blank" rel="noopener"'),base+n);
  }
  assert.ok(numbers.includes(esc(t.question))&&numbers.includes(esc(t.answer)));
}
console.log('Draw entry pages and team-size controls:',languages.length,'languages');
