'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {operations}=require('./guide-operations');
const {ALL_LOCALES}=require('./legal-shared');
const {prefix}=require('./event-page');
let checked=0;
for(const topic of ['classroom-random-picker','event-draw-checklist']){
  for(const lang of ALL_LOCALES){
    const file='.'+prefix(lang)+'guides/'+topic+'/index.html';
    const html=fs.readFileSync(file,'utf8');
    const {guide,jump}=operations(lang,topic);
    assert.ok(html.includes(guide)&&html.includes(jump),file);
    assert.equal(html.split('id="field-guide"').length,2);
    assert.equal(html.split('href="#field-guide"').length,2);
    assert.equal((guide.match(/type="checkbox"/g)||[]).length,3);
    assert.doesNotMatch(html,/coupang|쿠팡|ops-supplies|ops-notice/i);
    checked++;
  }
}
console.log('Operations guides verified',{checked});
