'use strict';
const copy=require('./party-report-copy.json');
const routes=['party',...Object.values(require('./draw-routes.json'))];
function addReport(html,lang){
  html=require('./marble-panel').panel(html,lang);
  const {desc,title,mini,...course}=require('./marble-copy.json')[lang];
  const {label,count,tableHint,check,same,copyPrompt}=require('./ladder-plan-copy.json')[lang];
  const {apply,cancel}=require('./seating-copy.json')[lang];
  const config={...copy[lang],undoPaste:require("./wheel-undo-paste.json")[lang],copyPrompt,quota:{label,count,tableHint,check,same,apply,cancel},course,fail:require('./team-editor-copy.json')[lang].fail,bracket:require('./bracket-copy.json')[lang].send,
    jobs:require('./jobs-copy.json')[lang].send,routes};
  const meta='<script id="party-report-copy" type="application/json">'+JSON.stringify(config).replaceAll('<','\\u003c')+'</script>';
  if(!copy[lang]||!html.includes('/assets/js/pick-party.js'))throw Error('Missing party controls '+lang);
  const clean=html.replace(/<script src="\/assets\/js\/quantity-table\.js[^"]*"><\/script>/g,'').replace(/<script id="party-report-copy"[^>]*>[\s\S]*?<\/script>/g,'');
  const scripts=clean.includes('/assets/js/party-report.js')?clean:clean.replace('<script src="/assets/js/pick-party.js','<script src="/assets/js/party-report.js"></script>\n<script src="/assets/js/pick-party.js');
  return require('./record-transfer').transfer(scripts.replace('<script src="/assets/js/party-report.js',()=>meta+'<script src="'+require('./event-page').asset('/assets/js/quantity-table.js')+'"></script><script src="/assets/js/party-report.js'),lang);
}
module.exports={addReport};
