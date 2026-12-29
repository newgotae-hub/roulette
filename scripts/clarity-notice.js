'use strict';
const {esc}=require('./event-page');
const messages=require('./clarity-copy.json');
function notice(lang){
  const t=messages[lang];
  return '<p>'+esc(t.result)+'</p>\n      <p>'+esc(t.actions)+'</p>\n      <p>'+esc(t.wheel)+'</p>\n      <p>'+esc(t.notice)+' <a href="https://privacy.microsoft.com/privacystatement" rel="noreferrer">'+esc(t.link)+'</a></p>';
}
module.exports={notice};
