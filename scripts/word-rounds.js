'use strict';

const {esc, prefix}=require('./event-page');
const languages=require('./word-rounds.json');
const shareSource=require('node:fs').readFileSync(require.resolve('../assets/js/pick-share.js'),'utf8');
const share=JSON.parse(shareSource.split('/* share-copy */')[1].split('/* /share-copy */')[0]);

// Render every list once. The buttons use the visible text, so a worksheet,
// a search crawler and the actual wheel all get the same set of prompts.
function section(id,title,help,sets,apply,lang){
  const rows=sets.map(([label,words])=>{
    const list=words.split('|');
    const items=list.map(s=>'<bdi>'+esc(s)+'</bdi>').join(' · ');
    return '<div class="wc-clue"><details><summary>'+esc(label)+' <bdi>('+list.length+')</bdi></summary>'+
      '<div class="wc-set">'+items+'</div></details>'+
      '<button type="button" data-round hidden aria-controls="participant-list" aria-label="'+esc(apply+' · '+label)+'">'+esc(apply)+'</button></div>';
  });
  const {copy,manual,copied}=share[lang];
  const link='https://randomly-pick.com'+prefix(lang)+'challenge-wheel/#'+id;
  return '<section class="wc-round" aria-labelledby="'+id+'"><div class="wc-round-heading">'+
    '<h2 tabindex="-1" id="'+id+'">'+esc(title)+'</h2>'+
    '<button type="button" hidden data-copy-round aria-label="'+esc(copy+' · '+title)+'">'+esc(copy)+'</button></div>'+
    '<input type="text" readonly hidden dir="ltr" value="'+link+'" aria-label="'+esc(manual)+'">'+
    '<div role="status" data-copied="'+esc(copied)+'" data-manual="'+esc(manual)+'"></div>'+
    '<p>'+esc(help)+'</p>'+rows.join('')+'</section>';
}

function addRounds(html,lang,meta){
  const t=languages[lang];
  const raw=html.split('id="rp-copy">')[1].split('</script>')[0];
  const copy=JSON.parse(raw),apply=copy.applyLabel;
  // Keep the visible wheel title, URL and default prompts. Match the new
  // search preview in social metadata, the app schema and the UI dictionary.
  html=meta(html,copy.title,copy.heroTitle,t.description);
  for(const field of ['metaDescription','metaOgDescription','metaTwitterDescription'])copy[field]=t.description;
  html=html.replace(raw,()=>JSON.stringify(copy).replaceAll('<','\\u003c'));
  const launcher='<button type="button" id="wc-round-open" hidden aria-controls="wc-rounds">'+esc(t.menu)+'</button>';
  const block='<section id="wc-rounds" data-replace="'+esc(t.replace)+'">'+
    section('letters',t.letters,t.play,t.starts,apply,lang)+
    section('charades',t.prompts,t.rules,t.topics,apply,lang)+'</section>';
  const anchor=html.indexOf('<section class="wc-examples"');
  const end=html.indexOf('</section>',anchor);
  const pos=html.lastIndexOf('<p>',end);
  if(!apply||anchor<0||end<0||pos<anchor||!html.includes('<button id="wc-library"')||html.includes('id="wc-rounds"'))throw Error('word game template '+lang);
  return (html.slice(0,pos)+block+html.slice(pos)).replace('<button id="wc-library"',s=>launcher+s);
}

function related(html,lang){
  const t=languages[lang],path=prefix(lang)+'challenge-wheel/';
  const links=[['letters',t.letters],['charades',t.prompts]].map(([hash,label])=>
    '<li><a href="'+path+'#'+hash+'">'+esc(label)+'</a></li>').join('');
  const nav=/<nav class="rp-reading-links"[^>]*>[\s\S]*?<ul>/;
  if(!nav.test(html)||html.includes('href="'+path+'#letters"'))throw Error('Word game links '+lang);
  return html.replace(nav,s=>s+links);
}

module.exports={addRounds,related};
