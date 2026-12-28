'use strict';
const {esc,asset,prefix}=require('./event-page');
const copy=require('./record-copy.json'),report=require('./party-report-copy.json');
function transfer(page,lang){
  const t=copy[lang];
  const anchor=`<!--record-entry--><script src="${asset('/assets/js/record-transfer.js')}" data-label="${esc(t.send)}" data-href="${prefix(lang)}guides/winner-records/#records" data-blocked="${esc(report[lang].blocked)}" data-limit="${esc(t.error)}"></script><!--/record-entry-->`;
  const result=page.replace(/<!--record-entry-->[\s\S]*?<!--\/record-entry-->/g,'')
    .replace(/<script src="\/assets\/js\/(?:pick-wheel|lotto|ladder|pick-party|pick-weighted)\.js/,script=>anchor+script);
  if(!result.includes('<!--record-entry-->'))throw Error('Missing result transfer '+lang);
  return result;
}
module.exports={transfer};
