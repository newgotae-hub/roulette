'use strict';
const {esc, prefix}=require('./event-page');
const copy=require('./guide-operations.json');

const topics={
  'event-draw-checklist':{index:0, route:'raffle-tickets', label:require('./raffle-copy.json')},
  'classroom-random-picker':{index:1, route:'seating-chart', label:require('./seating-copy.json')}
};

function operations(lang,topic){
  if(!Object.hasOwn(topics,topic))return null;
  const {index,route,label}=topics[topic];
  const [heading,...steps]=copy[lang][index];
  const jump='<a class="ops-jump" href="#field-guide">'+esc(heading)+'</a>';
  const guide='<section class="ops-plan" id="field-guide" aria-labelledby="ops-title" tabindex="-1">'+
    '<h2 id="ops-title">'+esc(heading)+'</h2><ul>'+
    steps.map(step=>'<li><label><input type="checkbox" autocomplete="off"><span>'+esc(step)+'</span></label></li>').join('')+
    '</ul><a href="'+prefix(lang)+route+'/">'+esc(label[lang].title)+'</a></section>';
  return {guide,jump};
}
module.exports={operations};
