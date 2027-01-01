'use strict';

// The existing guides explain operation. These examples compare specific inputs,
// independently of the current draw, its private list and its history.
const {esc,asset}=require('./event-page');
const labels=require('./tool-comparisons.json');
const range=n=>Array.from({length:n},(_,i)=>i);
const games=n=>n*(n-1)/2;
const sizes=(n,k)=>range(k).map(i=>Math.floor(n/k)+(i<n%k?1:0)).join(' · ');
// WCAG 2.2, relative luminance and contrast ratio for opaque sRGB colors.
// https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
function posterInk(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw Error('Invalid color');
  const [red,green,blue]=hex.slice(1).match(/../g).map(pair=>{
    const value=parseInt(pair,16)/255;
    return value<=0.04045 ? value/12.92 : ((value+0.055)/1.055)**2.4;
  });
  const luminance=red*0.2126+green*0.7152+blue*0.0722;
  const black=(luminance+0.05)/0.05,white=1.05/(luminance+0.05);
  return black>=white ? ['#000000',black] : ['#FFFFFF',white];
}
function example(slug,lang,html){
  const l=labels[lang];
  const copy=name=>require('./'+name+'-copy.json')[lang];
  const a=copy('chooser'),w=copy('weighted'),b=copy('bracket'),f=copy('fair'),
    t=copy('ticket'),s=copy('seating'),r=copy('runplan'),g=copy('format');
  const percent=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2});
  // Percentages display two decimal places. An exact 6.25% is not rounded.
  const chance=(p,n)=>p+' / '+n+' '+(10000*p%n?'≈':'=')+' '+percent.format(p/n);
  const space=/^(ko|ja|zh-cn|zh-tw)$/.test(lang)?'':' ';
  const min=n=>n+space+l.minutes,sec=n=>n+space+l.sec;
  const block=(cols,values,caption='')=>({cols,values,caption});
  const ranks=rows=>block([l.start,l.finish,l.move],rows.map(([x,y])=>[x,y,x>y?'+'+(x-y):x-y]));
  switch(slug){
    case 'luckydraw':return block([l.participants,r.win,a.chance],[30,50,100].map(n=>[n,3,chance(3,n)]),l.luckyQuestion);
    case 'ladder':return block([l.participants,r.win,f.zero],[1,3,5].map(n=>[12,n,'12 − '+n+' = '+(12-n)]),l.ladderQuestion);
    case 'team-generator':return block([l.participants,g.teams,a.sizes],[3,4,5].map(k=>[23,k,sizes(23,k)]),l.teamQuestion);
    case 'coinflip':return block([l.heads,l.ways,w.chance],[1,4,6,4,1].map((n,i)=>[i,n,chance(n,16)]),l.coinQuestion);
    case 'dice':return block([l.sum,l.ways,w.chance],range(11).map(i=>{const n=6-Math.abs(i-5);return [i+2,n,chance(n,36)]}),l.diceQuestion);
    case 'seating-chart':return block([s.rows+' × '+s.cols,s.empty,l.capacity],[[4,6,1],[5,6,2],[6,6,4]].map(([x,y,z])=>[x+' × '+y,z,x*y+' − '+z+' = '+(x*y-z)]));
    case 'bracket-maker':return block([g.teams,b.bye,l.matches],[6,8,10,12,16].map(n=>[n,2**Math.ceil(Math.log2(n))-n,n-1]),l.knockout);
    case 'round-robin':return block([g.teams,l.teamGames,l.matches],[4,5,6,8,10].map(n=>[n,n-1,n+' × '+(n-1)+' ÷ 2 = '+games(n)]),l.singles);
    case 'bingo-card-generator':return block([copy('bingo').size,l.noFree,l.free],[3,5].map(n=>[n+' × '+n,n*n,n*n-1]),l.units);
    case 'presentation-order':return block([l.participants,a.talkTime,l.totalTime],[10,15,20].map(n=>[n,sec(90),sec(n*90)]),l.minutesNoBreak);
    case 'weighted-wheel':return block([w.weight,w.totalWeight,w.chance],[4,8,10,20].map(n=>[2,n,chance(2,n)]),l.single);
    case 'classroom-jobs':return block([copy('jobs').days,l.daily,copy('jobs').total],[5,10,20].map(n=>[n,4,n+' × 4 = '+n*4]));
    case 'group-stage':return block([g.teams,copy('pools').groups,l.poolGames],[2,3,4].map(k=>[12,k,k+' × '+games(12/k)+' = '+k*games(12/k)]),l.singles);
    case 'raffle-tickets':return block([t.first,t.last,l.tickets],[[1,50],[51,100],[101,125]].map(([x,y])=>[String(x).padStart(4,'0'),String(y).padStart(4,'0'),y+' − '+x+' + 1 = '+(y-x+1)]));
    case 'team-scoreboard':return block([g.rounds,l.perRound,l.totalTime],[3,5,8].map(n=>[n,min(5),min(n*5)]),l.minutesNoBreak);
    case 'yes-no-wheel':return block([l.options,l.yes,l.streak],[2,3,4].map(n=>[n,chance(1,n),chance(1,n*n)]),l.yesRepeat);
    case 'number-wheel':return block([copy('raffle').range,t.omitted,t.ready],[['001–050','005, 011–014','50 − 5 = 45'],['101–150','101–110','50 − 10 = 40'],['010–099','020, 030','90 − 2 = 88']],l.numberSkip);
    case 'food-wheel':return block([l.menu,l.draws,l.menuChance],[0,4,8].map(n=>[12,n,chance(1,12-n)]),l.menuLeft);
    case 'student-picker':return block([l.taken,t.ready,w.chance],[0,2,5].map(n=>[n,30-n,chance(1,30-n)]),l.studentFirst);
    case 'color-wheel':{
      const {colors}=JSON.parse(html.match(/id="wc-data">([^<]+)/)[1]).wheel;
      const ratio=new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2});
      return {colors,...block([l.color,l.textColor,l.contrast],Object.entries(colors).filter((_,i)=>[2,3,5,6,10].includes(i)).map(([name,hex])=>{
        const [ink,value]=posterInk(hex);
        return [name,ink,ratio.format(value)+' ∶ 1'];
      }),l.poster)};
    }
    case 'country-wheel':{
      const {codes}=JSON.parse(html.match(/id="wc-data">([^<]+)/)[1]).wheel;
      const names=Object.fromEntries(Object.entries(codes).map(([name,code])=>[code,name]));
      const alpha3={KR:'KOR',JP:'JPN',BR:'BRA',FR:'FRA',IT:'ITA'};
      return block([l.country,'ISO alpha-2','ISO alpha-3'],Object.entries(alpha3).map(([code,long])=>[names[code],code,long]),l.quizCode);
    }
    case 'challenge-wheel':return block([l.prompt,l.pace,l.totalTime],[[6,30],[10,30],[10,60]].map(([n,k])=>{
      const seconds=n*k+(n-1)*15;
      return [n,sec(k),min(Math.floor(seconds/60))+' '+sec(seconds%60)];
    }),l.challengeTime);
    case 'party':return block([l.heat,l.next,l.nextRound],[[2,4],[3,3],[4,2]].map(([k,n])=>[k,n,k+' × '+n+' = '+k*n]));
    case 'pinball-picker':return block([r.win,r.alt,copy('jobs').total],[[1,1,2],[3,2,5],[5,2,7]]);
    case 'random-group-game':return block([l.participants,l.groups,a.sizes],[13,18,23].map(n=>[n,4,sizes(n,4)]));
    case 'duck-race':{
      const clock=new Intl.NumberFormat(lang,{minimumFractionDigits:3,maximumFractionDigits:3});
      return block(['A · '+l.sec,'B · '+l.sec,l.gap],[[12340,12348],[14122,14172],[15210,15460]].map(([x,y])=>[clock.format(x/1000),clock.format(y/1000),sec(clock.format((y-x)/1000))]));
    }
    case 'random-order':return block([l.finish,copy('presentation').nav,a.talkTime],[[1,'09:00–09:03',min(3)],[2,'09:03–09:06',min(3)],[3,'09:06–09:09',min(3)]],l.minutesNoBreak);
    case 'circle-escape':return block([l.participants,l.exit,l.last],range(4).map(i=>['ABCD'[i],i+1,4-i]));
    case 'marble-race':return ranks([[8,1],[2,2],[1,3],[3,4]]);
  }
}

const strip=html=>html.replace(/<!--toolcompare-->[\s\S]*?<!--\/toolcompare-->/g,'');
const mark=value=>'<!--toolcompare-->'+value+'<!--/toolcompare-->';
// Keep unsaved draw history in its original tab. Only fixed public URLs are passed.
function exampleLink(lang,url,label){
  const hint=require('./wheel-design.json')[lang].openTab;
  return '<a href="'+esc(url)+'" target="_blank" rel="noopener" aria-label="'+esc(label+' · '+hint)+'" style="text-decoration:underline;text-underline-offset:3px">'+esc(label)+'&nbsp;<span aria-hidden="true">↗</span></a>';
}
function apply(html){
  html=strip(html);
  const lang=html.match(/<html[^>]+lang="([^"]+)"/)?.[1];
  const route=html.match(/<link rel="canonical" href="https:\/\/randomly-pick\.com\/([^"]*)"/)?.[1];
  if(!lang||!route||!labels[lang])return html;
  const slug=route.replace(lang==='ko'?/^$/:new RegExp('^'+lang+'/'),'').replace(/\/$/,'');
  const data=example(slug,lang,html);
  if(!data)return html;
  const {cols,values,caption,colors}=data;
  const str=x=>{if(x==null||!String(x).trim()||String(x).includes('{'))throw Error('Missing label '+lang+' '+slug+' '+cols);return esc(String(x))};
  const row=cells=>'<tr>'+cells.join('')+'</tr>';
  const titles=row(cols.map(x=>'<th scope="col">'+str(x)+'</th>'));
  const body=values.map(v=>row(v.map((x,i)=>{
    const txt=colors&&i===0?'<span class="tc-swatch" style="background-color:'+str(colors[x])+'" aria-hidden="true"></span>'+str(x):'<bdi dir="'+(slug==='country-wheel'&&i===0?'auto':'ltr')+'">'+str(x)+'</bdi>';
    return i?'<td>'+txt+'</td>':'<th scope="row">'+txt+'</th>';
  }))).join('');
  const table='<div class="tc-example" dir="'+(lang==='ar'?'rtl':'ltr')+'"><table'+(caption?'':' aria-label="'+str(cols.join(' · '))+'"')+'>'+(caption?'<caption>'+str(caption)+'</caption>':'')+'<thead>'+titles+'</thead><tbody>'+body+'</tbody></table></div>';
  let note='';
  if(slug==='luckydraw'){
    const percent=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:2});
    const odds=require('../assets/js/draw-odds').compare(30,1,3);
    const text=esc(require('./number-probability.json')[lang]).replace(/\{([ab])\}/g,(_,id)=>
      '<bdi>'+percent.format((id==='a'?odds.removed:odds.returned).any)+'</bdi>');
    const url=require('./event-page').prefix(lang)+'guides/fair-random-draw/#odds-30';
    const label=require('./tool-directory').data(lang).labels.odds;
    note='<p>'+text+'</p>'+exampleLink(lang,url,label);
  }
  const anchor=/<section [^>]*data-adsense-content="/;
  if(!anchor.test(html))throw Error('Missing guide '+slug);
  return html.replace(anchor,m=>mark(table)+(note?mark('<div class="tc-probability" dir="'+(lang==='ar'?'rtl':'ltr')+'">'+note+'</div>'):'')+m).replace('</head>',()=>mark('<link rel="stylesheet" href="'+asset('/assets/css/tool-workspace.css')+'">'+(note?'<link rel="stylesheet" href="'+asset('/assets/css/number-probability.css')+'">':''))+'</head>');
}
module.exports={apply,strip,example,posterInk,exampleLink};
