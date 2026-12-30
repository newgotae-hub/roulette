'use strict';

const copy = require('./directory-copy.json');
const { EDITORIAL_AUX_COPY } = require('./tool-editorial-meta');

const links = {
  find: 'which-random-tool-to-use', odds: 'fair-random-draw',
  schedule: 'event-draw-checklist', records: 'winner-records',
  pairs: 'classroom-random-picker', time: 'tournament-format',
  balance: 'balanced-team-generator', qr: ''
};

// Use the same localized titles as the tools. Search only these terms and the
// link labels, never the current page, roster, results or document history.
function data(lang) {
  const { intro, ...labels } = copy[lang];
  const titles = require('./search-copy.json')[lang].titles;
  const terms = {};
  ['roulette','luckydraw','ladder','team-generator','coinflip','dice'].forEach((k,i)=>terms[k]=titles[i]);
  for (const [slug,file] of Object.entries({
    'seating-chart':'seating','bracket-maker':'bracket','round-robin':'league',
    'bingo-card-generator':'bingo','presentation-order':'presentation','weighted-wheel':'weighted',
    'classroom-jobs':'jobs','group-stage':'pools','raffle-tickets':'raffle','team-scoreboard':'scoreboard',
    find:'chooser',odds:'fair',schedule:'runplan',records:'record',pairs:'partner',time:'format',balance:'balance',qr:'kit'
  })) {
    const entry=require('./'+file+'-copy.json')[lang];
    terms[slug]=entry.finder||entry.title;
  }
  terms.party=titles.slice(7,13).join(' ');
  if(lang==='ko') {
    const aliases={roulette:'룰렛돌리기 제비뽑기 이름뽑기',luckydraw:'로또 번호뽑기 숫자뽑기 행운권',
      'team-generator':'조짜기 조편성 모둠 나누기 팀짜기',coinflip:'코인 앞면 뒷면',
      pairs:'짝꿍 짝궁 짝짓기 파트너',records:'당첨자 명단 상품 수령표',qr:'큐알 인쇄 수업 예시',
      'seating-chart':'좌석 배치 자리 바꾸기',balance:'팀 밸런스 교환',party:'핀볼 막차 구슬 오리 경주 야시장 원 탈출'};
    for(const [k,v] of Object.entries(aliases))terms[k]=[terms[k],v].filter(Boolean).join(' ');
  }
  // Include dedicated wheels in the tool finder without enlarging the main tab bar.
  const {ui,items,searchTitles,binaryGuide,numberGuide,attendance,week}=require('./wheel-catalog.json')[lang];
  const wheelTitles=[binaryGuide[0],numberGuide[0],...searchTitles];
  const wheels={};
  const aliases={
    ko:['예 아니오 예스노 반반','숫자뽑기 번호룰렛','점심메뉴추천 저녁메뉴추천 음식룰렛 식단','결석자 학생룰렛 출석부','색깔뽑기 팔레트','나라룰렛 국가뽑기','미션룰렛 벌칙뽑기'],
    en:['yes no','number picker','random food generator meal planner','class picker attendance','colour picker palette','country picker','challenges'],
    hi:['','संख्या','','','','',''],
    ja:['二択','番号ルーレット','食べ物ルーレット','出席番号ルーレット','カラー','国旗','罰ゲームルーレット'],
    'zh-tw':['','','今天吃什麼','','','',''],
    'pt-br':['','','','','roleta de cores','roleta de países','']
  }[lang];
  require('./wheel-routes.json').forEach((slug,i)=>{
    wheels[slug]=items[i][1];
    terms[slug]=[wheelTitles[i],items[i][0],aliases?.[i],i===2&&week[0],i===3&&attendance[0]].filter(Boolean).join(' ');
  });
  return {labels,links,terms,wheels,wheelGroup:ui[0]};
}

function add(html) {
  if(!html.includes('/assets/js/pick-core.js'))return html;
  const {asset, prefix, esc}=require('./event-page');
  const lang=html.match(/<html[^>]*lang="([^"]+)/)[1].toLowerCase();
  const json=JSON.stringify(data(lang)).replaceAll('<','\\u003c');

  html=html.replace(/<script type="application\/json" id="rp-directory">[^<]*<\/script>/g,'')
    .replace(/<script [^>]*src="\/assets\/js\/pick-core\.js[^"]*">/,tag=>`<script type="application/json" id="rp-directory">${json}</script>`+tag)
    .replace(/\/assets\/(?:js\/pick-core\.js|css\/pick-core\.css)(?:\?v=[\da-f]+)?/g,m=>asset(m.split('?')[0]));
  if(html.includes('data-rp-page="guides"')){
    const hub=prefix(lang)+'guides/';
    html=html.replace(/<p class="meta">([^<]*)<\/p>/,(_,label)=>{
      const updated=label.split(' · ').slice(1).join(' · ');
      return `<p class="meta"><a href="${hub}">${esc(EDITORIAL_AUX_COPY[lang].guides)}</a>${updated?' · '+updated:''}</p>`;
    });
    html=html.replace(/<article class="card">[\s\S]*?<\/article>/g,card=>
      card.replace(/<a class="btn" href="([^"]*\/guides\/([^/"]+)\/)">[^<]*<\/a>/, (tag,url,slug)=>{
        const key=Object.keys(links).find(k=>links[k]===slug);
        return key?`<a class="btn" href="${url}">${esc(copy[lang][key])}</a>`:tag;
      }));
  }
  return html;
}

module.exports={add,data};
