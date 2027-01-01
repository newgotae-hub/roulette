#!/usr/bin/env node
// Keep the hand-designed Korean and English DOM and illustrations as source templates.
// This script owns only the shared chrome in those pages and the 16 localized copies.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {ALL_LOCALES, FOOTER_LABELS} = require('./legal-shared');
const {slugs, content} = require('./game-page-content');
const root = path.resolve(__dirname,'..');
const origin = 'https://randomly-pick.com';
const names = ['한국어','English','日本語','简体中文','繁體中文','Español','Français','Deutsch','Português','हिन्दी','العربية','Русский','Bahasa Indonesia','Türkçe','Italiano','Tiếng Việt','ไทย','Nederlands'];
const ogLocales = ['ko_KR','en_US','ja_JP','zh_CN','zh_TW','es_ES','fr_FR','de_DE','pt_BR','hi_IN','ar_SA','ru_RU','id_ID','tr_TR','it_IT','vi_VN','th_TH','nl_NL'];
const source = {
  en: {home:'Home',games:'Games',party:'Party draws',guides:'Guides',language:'Language',intro:'Play 14 browser games including Snake, Sudoku Mini and Number Merge. Choose an arcade game, a puzzle, a memory challenge or a strategy game.'},
  ko: {home:'홈',games:'게임',party:'뽑기 게임',guides:'가이드',language:'언어',intro:'스네이크, 미니 스도쿠, 숫자 합치기까지 14가지 게임을 브라우저에서 바로 즐기세요. 아케이드, 퍼즐, 기억력, 전략 중에서 고를 수 있어요.'}
};
const enTitles = ['Snake','Sudoku Mini','Number Merge','Brick Breaker','Memory Match','Minesweeper Lite','Reaction Tap','Color Lines','Bubble Pop','Sequence Flash','Sliding Puzzle','Connect Four','Solitaire Mini','Word Swipe'];
const koTitles = ['스네이크','미니 스도쿠','숫자 합치기','벽돌 깨기','짝 맞추기','지뢰 찾기','반응속도 테스트','컬러 라인','버블 터뜨리기','순서 기억하기','슬라이딩 퍼즐','사목','미니 솔리테어','영어 단어 찾기'];
const base = code => code === 'ko' ? '/' : '/'+code+'/';
const route = (code,slug) => base(code)+'games/'+(slug?slug+'/':'');
const file = (code,slug) => path.join(root,route(code,slug),'index.html');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const runtime = '<script src="/assets/js/games-runtime-i18n.js"></script>';
const library = '<script defer src="/assets/js/pick-games.js"></script>';
function chrome(code,slug,ui) {
  const labels = FOOTER_LABELS[code], here=ALL_LOCALES.indexOf(code), home=base(code);
  const links = ALL_LOCALES.map((l,i)=>'<a lang="'+l+'" hreflang="'+l+'" href="'+route(l,slug)+'"'+(l===code?' aria-current="true"':'')+'>'+names[i]+'</a>').join('\n');
  const head = '<header class="pg-head"><nav aria-label="'+esc(ui.games)+'">\n'+
    '<a class="pg-brand" href="'+home+'"><img alt="" width="32" height="32" src="/assets/rp-mark.svg">Randomly Pick</a>\n'+
    '<a href="'+home+'">'+ui.home+'</a><a href="'+home+'party/">'+ui.party+'</a>\n'+
    '<details class="pg-language"><summary class="pg-lang" aria-label="'+esc(ui.language+' · '+names[here])+'">'+
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/></svg>'+
    names[here]+'</summary><div>\n'+links+'\n</div></details></nav></header>';
  const foot = '<footer class="pg-footer"><small>© Randomly Pick</small>'+
    ['about','guides','privacy','terms','contact'].map(k=>'<a id="footer-'+k+'" href="'+home+k+'/">'+esc(labels[k]||ui.guides)+'</a>').join('')+'</footer>';
  return {head,foot};
}
function meta(code,slug,title,description) {
  const canonical=origin+route(code,slug);
  return [
    '<title>'+esc(title)+'</title>',
    '<meta name="description" content="'+esc(description)+'" />',
    '<link rel="canonical" href="'+canonical+'" />',
    ...ALL_LOCALES.map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+origin+route(l,slug)+'" />'),
    '<link rel="alternate" hreflang="x-default" href="'+origin+route('en',slug)+'" />',
    ...Object.entries({title,url:canonical,description,type:'website',site_name:'Randomly Pick',locale:ogLocales[ALL_LOCALES.indexOf(code)],
      image:origin+(code==='ko'?'/og-image.svg':'/og/og-'+code+'.svg')}).map(([key,value])=>'<meta property="og:'+key+'" content="'+esc(value)+'" />')
  ].join('\n');
}
function translateGallery(main,ui,games) {
  const groups={all:ui.all,arcade:ui.arcade,puzzle:ui.puzzleCat,memory:ui.memory,strategy:ui.strategy};
  return main.replace(/<h1>.*?<\/h1>/,'<h1>'+ui.mini+'</h1>')
    .replace(/<\/svg>Surprise me<\/button>/,'</svg>'+ui.random+'</button>')
    .replace('aria-label="Game category"','aria-label="'+ui.games+'"')
    .replace(/(<button data-group="([^"]+)"[^>]*>)[^<]+/g,(_,tag,key)=>tag+groups[key])
    .replace(/(<a class="pg-game"[^>]*data-game="([^"]+)"[^>]*>)([\s\S]*?)(<\/a>)/g,
      (_,tag,key,card,close)=>tag+card.replace(/<h2>.*?<\/h2>/,'<h2>'+games[key].title+'</h2>').replace(/<p>.*?<\/p>/,'<p>'+games[key].goal+'</p>')+close);
}
function translatePlay(main,slug,u,games) {
  const game=games[slug],labels=new Map();
  function set(value,...fields){for(const field of fields)labels.set(field,value)}
  for(const [key,value] of Object.entries(u))set(value,key[0].toUpperCase()+key.slice(1));
  for(const [i,title] of enTitles.entries())set(games[slugs[i]].title,title);
  set(u.board,'Game board','Game Board','Card board','Minefield','Puzzle board','Reaction stage','Pad board');
  set(u.board,'Go to board');set(u.start,'Start game','Play now');set(u.new,'New board','New game','New round','New puzzle');
  set(u.daily,'Daily challenge','Daily board');set(u.reset,'Restart','Replay');
  set(u.clear,'Clear selection','Clear cell','Clear path');set(u.none,'No selection','off','false','No streak yet','No timer');
  set(u.ready,'ready','Local 2P ready','Classic · Ready','Arcade / Ready','Free / Ready','Free · Ready','Bubble Pop / Ready','Bonus loading');
  set(u.reveal,'Free play · Reveal');set(u.red,'Red goes first','Red wins');set(u.yellow,'Yellow wins');
  set(u.moves,'Moves left','Turns');set(u.bricks,'Bricks left');set(u.balls,'Balls on board');
  set(u.lines,'Lines cleared');set(u.dailyBest,'Daily best');set(u.next,'Next colors','Next memory');
  set(u.duo,'Local 2P');set(u.cpu,'vs CPU');set(u.target,'Connect');set(u.mode,'Choose a mode','Preset');
  set(u.status,'State');set(u.selection,'Selected');set(u.pairs,'Pairs left');set(u.safe,'Safe left');
  set(u.time,'Elapsed','Timer');set(u.free,'Free play');set(u.highest,'Highest tile');
  set(u.best,'Fastest','Best reaction','Best round');set(u.best+' · '+u.average,'Best average');
  set(u.best+' · '+u.time,'Best time');set(u.best+' · '+u.moves,'Best moves');
  set(u.streak,'Chain','Hit streak');set(u.speed,'Flash speed');set(u.miss,'Misses');set(u.undo,'Undos');
  set(u.classic,'Standard','classic');set(u.draw,'Draw card');set(u.auto,'Auto move');set(u.foundation,'Foundation cards');
  set(u.tableau,'Face-up tableau');set(u.puzzleCat,'Puzzle');set(u.practice,'starter');
  set(u.wordCount,'Words solved');set(u.word,'Target word');set(u.path,'Current path');set(u.board,'Current board');
  set('1–7','1-7 keys');set('R · '+u.reset,'R to reset');set('← ↑ ↓ →','Arrow keys');set('Enter / ␣','Enter / Space');
  set(u.how,'How to play');set(u.more,'More games');set(u.start,'Tap a column to start');
  const aria=label=>{
    if(/^Drop in column/.test(label))return u.column+' '+label.slice(-1);
    if(/^Move /.test(label))return u[label.slice(5)];
    if(/board$|Tap target/.test(label))return game.title+' · '+u.board;
    if(/stats|game info|progress/.test(label))return u.progress;
    if(/status|state/.test(label))return u.status;
    if(/mode/i.test(label))return u.mode;
    if(/flip/i.test(label))return u.flip;
    if(/Column/.test(label))return u.column;
    if(/Foundation/.test(label))return u.foundation;
    if(/Tableau/.test(label))return u.tableau;
    if(/waste/.test(label))return u.stock+' · '+u.waste;
    return labels.get(label)||u.controls;
  };
  const keys={
    snake:'↑ ↓ ← → · WASD', 'brick-breaker':'← →', 'number-merge':'↑ ↓ ← → · WASD',
    'memory-match':'↑ ↓ ← → · Enter / ␣', 'connect-four':'1–7 · ← → · Enter / ␣ · R',
    minesweeper:'↑ ↓ ← → · F · 1 / 2 · Enter / ␣ · R / N / D', 'sliding-puzzle':'↑ ↓ ← →'
  };
  let guide=false,section=0;
  main=main.replace(/aria-label="([^"]+)"/g,(_,text)=>'aria-label="'+esc(aria(text))+'"');
  return main.replace(/<svg\b[\s\S]*?<\/svg>|<[^>]+>|[^<]+/g,(token,index)=>{
      if(token.startsWith('<aside'))guide=true;
      if(token.startsWith('</aside'))guide=false;
      if(token.startsWith('<')||!token.trim())return token;
      const key=token.trim();
      if(labels.has(key))return token.replace(key,esc(labels.get(key)));
      if(!/[A-Za-z]{2}/.test(key)||/^(?:PLAY|120 ms|130 \/min)$/.test(key))return token;
      const tag=main.slice(0,index).split('<').pop();
      if(guide && /^p>/.test(tag))return section++?game.rule:game.how;
      if(/lede"/.test(tag))return game.goal;
      if(/mode-note/.test(tag))return '';
      if(/hint/.test(tag))return keys[slug]||'';
      if(/mobile-flow/.test(tag))return '';
      if(/status|callout|detail/.test(tag))return u.ready;
      if(/^p[> ]/.test(tag))return game.how;
      throw new Error('Missing label: '+slug+' '+key);
    });
}

const strategies = require('./game-strategies');
// Each diagram has a question state and a worked answer. Directions refer to
// board coordinates, including in right-to-left UI locales.
const diagrams = {
  snake: [4,'● . . . / . ■ ▶ .','● ← ↑ . / . . ■ .'],
  'sudoku-mini': [4,'1 ? 3 . / . 4 . 2 / 2 . 4 . / . 3 . 1','1 2 3 4 / . 4 . 2 / 2 . 4 . / . 3 . 1'],
  'number-merge': [4,'2 2 4 4','4 8 . .'],
  'brick-breaker': [3,'▤ ▤ ▤','+10 +12 +14'],
  'memory-match': [3,'♣♣ ♦♦ ♥♥','+12 +14 +16'],
  minesweeper: [2,'1 1 / 1 ?','1 1 / 1 ⚑'],
  'reaction-tap': [5,'160 180 200 220 240','160 180 200 220 240'],
  'color-lines': [5,'● ● ● ● ? / . . . . ●','● ● ● ● ● / . . . . ↑'],
  'bubble-pop': [3,'● ● ● / ● ● ●','● ● ● / ● ● ●'],
  'sequence-flash': [4,'① ② ② +④','① ② ② ④'],
  'sliding-puzzle': [4,'13 . 14 15','13 14 15 .'],
  'connect-four': [7,'● ● ● ? ○ . ○','● ● ● ○ ○ . ○'],
  'solitaire-mini': [3,'7♣ 6♥ 7♦','7♣ 6♥ 7♦'],
  'word-swipe': [3,'M O D / G R E','M O D / G R E']
};
const results = {
  snake:'↑  ←', 'sudoku-mini':'2  ·  4', 'number-merge':'4 + 8 = 12',
  'brick-breaker':'10 + 12 + 14 = 36', 'memory-match':'12 + 14 + 16 = 42',
  minesweeper:'↘  ⚑', 'reaction-tap':'1000 ÷ 5 = 200 ms', 'color-lines':'5 × 2 = 10',
  'bubble-pop':'−1 + 1 = 0', 'sequence-flash':'① ② ② ④', 'sliding-puzzle':'14 ←    15 ←',
  'connect-four':'↓  4', 'solitaire-mini':'7♣  ←  6♥', 'word-swipe':'MO → DE  /  MO ↓ RE'
};
function examplePanel(code,slug){
  const {example,reveal,move,tips}=strategies[code];
  const {question,answer}=tips[slug];
  const [columns,start,end]=diagrams[slug];
  function figure(board,solution){
    let offset=0;
    const cells=board.split(' ').filter(x=>x!=='/').map(cell=>{
      const n=offset++;
      let tone='';
      if(cell==='.')tone='empty';
      else if(cell==='?'||cell==='⚑')tone='spot';
      else if(/[♦♥]/.test(cell)||slug==='snake'&&cell==='●'||slug==='connect-four'&&cell==='●')tone='red';
      else if(cell==='○'||cell.includes('④'))tone='gold';
      else if(cell==='●'||cell==='①')tone='mint';
      else if(cell==='②')tone='blue';
      else if(slug==='word-swipe'&&n!==3&&solution||slug==='reaction-tap'&&n===2&&solution||slug==='solitaire-mini'&&n===0&&solution||slug==='sudoku-mini'&&[1,3].includes(n)&&solution)tone='spot';
      return '<span class="'+tone+'">'+(cell==='.'?'':cell)+'</span>';
    }).join('');
    return '<div class="pg-ex-grid" '+(solution?'aria-hidden="true"':'role="img" aria-label="'+esc(board)+'"')+'>'+cells+'</div>';
  }
  return '<section class="pg-example" aria-labelledby="pg-example-title">'+
    '<div class="pg-ex-picture" dir="ltr" style="--columns:'+columns+'">'+figure(start,false)+figure(end,true)+
    '<b dir="ltr" aria-hidden="true">'+esc(results[slug])+'</b></div>'+
    '<div class="pg-ex-copy"><h2 id="pg-example-title">'+esc(example)+'</h2><p>'+esc(question)+'</p>'+
    '<details><summary>'+esc(reveal)+'</summary><p>'+esc(answer)+'</p></details></div></section>';
}
function chooser(code) {
  const {choose,choices}=strategies[code];
  const games=['reaction-tap','sudoku-mini','connect-four','number-merge'];
  const list=games.map((slug,i)=>{
    const title=code==='ko'?koTitles[slugs.indexOf(slug)]:code==='en'?enTitles[slugs.indexOf(slug)]:content[code].games[slug].title;
    return '<li><a href="'+route(code,slug)+'">'+esc(title)+'</a><p>'+esc(choices[i])+'</p></li>';
  });
  return '<details class="pg-chooser"><summary>'+esc(choose)+'</summary><ul>'+list.join('')+'</ul></details>';
}
const extraStart='<!-- game exercise -->', extraEnd='<!-- /game exercise -->';
function generate(sourceHtml,slug,code) {
  sourceHtml=sourceHtml.replace(/<!--rp-search-->[\s\S]*?<!--\/rp-search-->/g,'');
  sourceHtml=sourceHtml.replace(/<!-- game exercise -->[\s\S]*?<!-- \/game exercise -->/g,'');
  const translated=content[code], ui=translated?.ui||source[code];
  const {head,foot}=chrome(code,slug,ui);
  const game=translated?.games[slug];
  const index=slugs.indexOf(slug);
  const title=code==='ko'&&index>=0 ? koTitles[index]+' ('+enTitles[index]+') | Randomly Pick' : translated ? (game?.title || ui.mini)+' | Randomly Pick' : sourceHtml.match(/<title>(.*?)<\/title>/)[1];
  const description=slug ? (translated ? [game.goal,game.how,game.rule].join(' ') : sourceHtml.match(/<meta name="description" content="([^"]+)"/)[1].replaceAll('&amp;','&')) : ui.intro;
  const adsHead='<meta name="google-adsense-account" content="ca-pub-1010168647313500">\n<script defer src="/assets/js/third-party-loader.js"></script>\n<link href="/assets/css/pick-ads.css" rel="stylesheet">\n';
  // Keep the shared tools stylesheet after the library/ads tags, as
  // build-search-pages does, even when the source is an already built file.
  const linksStyle=slug?'':(sourceHtml.match(/<link rel="stylesheet" href="\/assets\/css\/draw-links\.css[^"]*">/)||[''])[0];
  // Normalize the previous asset stamp before removing the gallery-only tags.
  let html=sourceHtml.replace(/(\/assets\/js\/third-party-loader\.js)\?v=[0-9a-f]+(?=")/g,'$1')
    .replace(adsHead,'').replace(linksStyle,'')
    .replace(/<html [^>]*>/,'<html lang="'+code+'"'+(code==='ar'?' dir="rtl"':'')+'>')
    .replace(/^[ \t]*(?:<link rel="(?:canonical|alternate)"[^>]+>|<meta (?:property="og:[^"]+"|name="description")[^>]+>|<script [^>]*src="\/assets\/js\/(?:pick-games|games-runtime-i18n)\.js"><\/script>)\s*?\n/gm,'')
    .replaceAll(library,'').replaceAll(runtime,'')
    .replace(/<title>.*?<\/title>/,meta(code,slug,title,description))
    .replace(/<header class="pg-head">[\s\S]*?<\/header>/,head)
    .replace(/<footer class="pg-footer">[\s\S]*?<\/footer>/,foot)
    .replace(/<\/head>/,library+'\n</head>');
  if(slug){
    const gameScript=/<script [^>]*src="\/assets\/js\/games-(?!runtime)[^>]+>/;
    if(!gameScript.test(html))throw Error('No game source: '+slug);
    html=html.replace(gameScript,tag=>runtime+'\n'+tag);
  }
  if(code==='ko'){
    html=html.replace(/<main\b[\s\S]*?<\/main>/,main=>{
      for(const [i,name] of enTitles.entries())main=main.replaceAll(name,koTitles[i]);
      return main.replaceAll('>Ready<','>준비<');
    });
  }
  if(translated){
    html=html.replace(/<main\b[\s\S]*?<\/main>/,main=>{
      const localized=slug?translatePlay(main,slug,ui,translated.games):translateGallery(main,ui,translated.games);
      return localized.replaceAll('href="/en/games/','href="'+route(code,''));
    });
  }
  if(!slug){
    // The gallery is a navigation directory. Its card labels, sample tiles
    // and links are not an editorial ad placement.
    html=html.replace('</head>',linksStyle+'</head>')
      .replace('<section class="pg-library" data-adsense-content="library" data-ad-after>','<section class="pg-library">')
      .replace('<div class="pg-library">','<section class="pg-library">')
      .replace(/<\/a><\/div>\s*<\/main>/,'</a></section>\n </main>');
  }
  const before=slug?'<section class="pg-related">':'<div class="pg-tabs"';
  if(!html.includes(before))throw Error('No insertion point: '+code+' '+slug);
  html=html.replace(before,extraStart+(slug?examplePanel(code,slug):chooser(code))+extraEnd+before);
  if(!html.includes('hreflang="'+code+'"')||!html.includes('<details class="pg-language"'))throw Error('Invalid chrome '+code+'/'+slug);
  return slug?html:require('./build-search-pages').gallery(html,code);
}
const pages=[];
for(const slug of ['',...slugs]){
  const originals={};
  for(const code of ['ko','en']) originals[code]=fs.readFileSync(file(code,slug),'utf8').replace(/\r\n/g,'\n');
  for(const code of ALL_LOCALES){
    const output=require('./local-search').enrich(generate(originals[code]||originals.en,slug,code));
    pages.push([file(code,slug),output]);
  }
}
let count=0;
for(const [dest,html] of pages){
  if(fs.existsSync(dest)&&fs.readFileSync(dest,'utf8').replace(/\r\n/g,'\n')===html)continue;
  if(process.argv.includes('--check'))throw Error('Stale page '+dest);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,html,'utf8');
  count++;
}
console.log('Game pages checked:',pages.length,'updated:',count);
