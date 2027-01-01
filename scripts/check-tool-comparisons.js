'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {ALL_LOCALES} = require('./legal-shared');
const {prefix, asset} = require('./event-page');
const {apply, strip, example, posterInk} = require('./tool-comparisons');
const labels = require('./tool-comparisons.json');
const tools = [
  'luckydraw', 'ladder', 'team-generator', 'coinflip', 'dice', 'seating-chart',
  'bracket-maker', 'round-robin', 'bingo-card-generator', 'presentation-order',
  'weighted-wheel', 'classroom-jobs', 'group-stage', 'raffle-tickets', 'team-scoreboard',
  'yes-no-wheel', 'number-wheel', 'food-wheel', 'student-picker', 'color-wheel',
  'country-wheel', 'challenge-wheel', 'party', 'pinball-picker', 'random-group-game',
  'duck-race', 'random-order', 'circle-escape', 'marble-race'
];
const style = asset('/assets/css/tool-workspace.css');
const read = path => fs.readFileSync(path.slice(1)+'index.html','utf8');
assert.equal(ALL_LOCALES.length, 18);
let count=0;
for (const lang of ALL_LOCALES) {
  assert.deepEqual(Object.keys(labels[lang]).sort(),Object.keys(labels.ko).sort(),lang);
  const base = prefix(lang);
  assert.ok(!read(base).includes('<!--toolcompare-->'),base);
  for (const tool of tools) {
    const path = base+tool+'/';
    const html = read(path);
    assert.ok(html.includes('rel="canonical" href="https://randomly-pick.com'+path+'"'),path);
    assert.equal(html.split('class="tc-example"').length,2,path);
    assert.equal(html.split(style).length,2,path);
    assert.ok(html.indexOf('class="tc-example"') < html.indexOf('<section ',html.indexOf('class="tc-example"')),path);
    const table = html.split('class="tc-example"')[1].split('<!--/toolcompare-->')[0];
    assert.ok(table.startsWith(' dir="'+(lang==='ar'?'rtl':'ltr')+'">'),path);
    assert.doesNotMatch(table,/undefined|NaN|\{|\bnull\b|<script|<a /,path);
    assert.equal(table.split('<th scope="col">').length,4,path);
    const rows = table.split('<th scope="row">').length-1;
    assert.ok(rows>=2 && table.split('<td>').length===2*rows+1,path);
    if (require('./wheel-routes.json').includes(tool)) {
      assert.match(table,/<caption>[^<]+<\/caption>/,path);
      assert.ok(!html.includes('id="guide-step2-body"'),path);
      assert.ok(html.includes('id="faq8-a"')&&html.includes('id="wd-guide"'),path);
    }
    if (tools.indexOf(tool)<5) assert.match(table,/<caption>[^<]+<\/caption>/,path);
    assert.ok(apply(html)===html && apply(strip(html))===html,path);
    if (tool==='coinflip') assert.ok(html.includes(asset('/assets/js/coin-flip.js')),path);
    if (tool==='team-generator') assert.ok(html.includes(asset('/assets/js/team-generator.js')),path);
    count++;
  }
}
const values = slug => example(slug,'ko').values;
assert.deepEqual(values('coinflip').map(row=>row[1]),[1,4,6,4,1]);
const ways = Array(11).fill(0);
for(let i=1;i<=6;i++)for(let j=1;j<=6;j++)ways[i+j-2]++;
assert.deepEqual(values('dice').map(row=>row[1]),ways);
for (const tool of ['team-generator','random-group-game']) {
  for (const [n,k,sizes] of values(tool)) {
    const a=sizes.split(' · ').map(Number);
    assert.equal(a.length,k);
    assert.equal(a.reduce((x,y)=>x+y),n);
    assert.ok(Math.max(...a)-Math.min(...a)<=1);
  }
}
assert.deepEqual(values('bracket-maker'),[[6,2,5],[8,0,7],[10,6,9],[12,4,11],[16,0,15]]);
assert.equal(values('weighted-wheel')[0][2],'2 / 4 = 50%');
assert.equal(values('raffle-tickets')[2][2],'125 − 101 + 1 = 25');
assert.equal(values('luckydraw')[1][2],'3 / 50 = 6%');
assert.deepEqual(values('yes-no-wheel').map(row=>row[2]),['1 / 4 = 25%','1 / 9 ≈ 11.11%','1 / 16 = 6.25%']);
assert.equal(values('food-wheel')[1][2],'1 / 8 = 12.5%');
assert.deepEqual(values('student-picker')[1],[2,28,'1 / 28 ≈ 3.57%']);
assert.deepEqual(values('challenge-wheel').map(row=>row[2]),['4분 15초','7분 15초','12분 15초']);
assert.deepEqual(posterInk('#FFFFFF'),['#000000',21]);
assert.deepEqual(posterInk('#000000'),['#FFFFFF',21]);
assert.equal(posterInk('#777777')[0],'#000000');
assert.equal(posterInk('#757575')[0],'#FFFFFF');
assert.throws(()=>posterInk('x'));
for(let i=0;i<256;i++)assert.ok(posterInk('#'+i.toString(16).padStart(2,'0').repeat(3))[1]>=4.5);
console.log(count+' tool pages checked, including captions, arithmetic, locale and asset versions.');
