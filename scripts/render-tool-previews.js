'use strict';
// Offline authoring only. Run from the project root with Playwright and sharp
// available on NODE_PATH. No browser or image library is needed by the site
// or its build. Optional arguments are a language, then a tool slug.
// Use --guides for just the two localized calculator guides.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),sharp=require('sharp');
const {routes,languages,info}=require('./tool-preview');
const mark=fs.readFileSync('assets/rp-mark.svg','utf8');
const colors=['#766bfa','#ffa98a','#ffda69','#79dfbd','#7ab9ff','#c3a0fa','#ff95b6','#9be0ef'];
function hub(route){
  const icons={
    'country-wheel':'<circle r="25"/><ellipse rx="11" ry="25"/><path d="M-24 0H24M-20-14H20M-20 14H20"/>',
    'food-wheel':'<path d="M-24-25V-8Q-24 0-15 0T-6-8V-25M-15-25V26M16-1V26"/><ellipse cx="16" cy="-13" rx="10" ry="14"/>',
    'student-picker':'<path d="M-31-8 0-23 31-8 0 7ZM-18 0V16Q0 29 18 16V0M31-8V14"/>',
    'challenge-wheel':'<path d="M6-30-20 3H-3L-7 30 20-5H3Z" fill="white"/>',
    'color-wheel':'<circle cx="0" cy="-10" r="16"/><circle cx="12" cy="10" r="16"/><circle cx="-12" cy="10" r="16"/>'
  };
  const spin='<path d="M24-6A25 25 0 1 0 22 13 M24-24V-6H6" stroke-width="7"/>';
  return '<g transform="translate(300 300)" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">'+(icons[route]||spin)+'</g>';
}
function wheel(route){
  const weighted=route==='weighted-wheel',binary=route==='yes-no-wheel';
  const chooser=route==='guides/which-random-tool-to-use';
  const segments=weighted?[50,30,20]:binary?[50,50]:chooser?Array(12).fill(100/12):Array(8).fill(12.5);
  const palette=weighted?[colors[0],colors[3],colors[2]]:binary?[colors[3],colors[1]]:colors;
  let start=weighted||binary?-100:-112.5;
  const polar=(angle,r)=>[300+r*Math.cos(angle*Math.PI/180),300+r*Math.sin(angle*Math.PI/180)];
  const sectors=segments.map((v,i)=>{
    const end=start+v*3.6,mid=(start+end)/2;
    const [x,y]=polar(mid,183);
    const label=weighted?v+'%':(route==='number-wheel'||chooser)?i+1:binary?true:'';
    const dot=polar(mid,250);
    const s='<path stroke="white" stroke-width="3" fill="'+palette[i%palette.length]+'" d="M300 300 L'+polar(start,269)+' A269 269 0 0 1 '+polar(end,269)+'Z"/>'+
      (label?binary?'<path transform="translate('+x+' '+y+')" fill="none" stroke="#151828" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" d="'+(i?'M-28-28 28 28M28-28-28 28':'M-35 0-10 26 36-25')+'"/>':'<text text-anchor="middle" x="'+x+'" y="'+(y+16)+'" font-size="50" font-weight="750" fill="'+(i%palette.length===0?'white':'#16192a')+'">'+label+'</text>':
      '<circle fill="white" cx="'+dot[0]+'" cy="'+dot[1]+'" r="6"/>');
    start=end;
    return s;
  }).join('');
  return '<circle cx="300" cy="300" r="281" fill="white"/>'+sectors+
    '<g fill="#151828" stroke="white" stroke-width="7"><circle cx="300" cy="300" r="65"/><path d="M265 12Q261 2 273 6L300 15 327 6Q339 2 335 12L306 83Q300 96 294 83Z"/></g>'+
    hub(route);
}
function picture(route){
  if(route==='guides/fair-random-draw'){
    // Two owned tickets among ten in the guide's default worked example.
    return Array.from({length:10},(_,i)=>{
      const fill=i===1||i===7?'#6256df':'white';
      return '<g transform="translate('+(45+105*(i%5))+' '+(146+166*Math.floor(i/5))+')">'+
        '<path d="M10 0H80Q90 0 90 10V94a10 10 0 0 0 0 20V134Q90 144 80 144H10Q0 144 0 134V114a10 10 0 0 0 0-20V10Q0 0 10 0Z" fill="'+fill+'" stroke="#ccd4e7" stroke-width="2"/>'+
        '<path d="M17 104H73" stroke="#b4beda" stroke-width="3" stroke-dasharray="6 5"/>'+
        '<text x="45" y="69" font-weight="750" font-size="44" text-anchor="middle" fill="'+(fill==='white'?'#242c48':'white')+'">'+(i+1)+'</text></g>';
    }).join('');
  }
  if(route==='dice')return [[180,170,colors[0],-16,[[0,0],[-70,-70],[70,70],[-70,70],[70,-70]]],
    [405,397,'#fff',14,[[-70,-70],[70,70],[0,0]]]].map(([x,y,c,a,pips])=>
    '<g transform="translate('+x+' '+y+')rotate('+a+')"><rect x="-130" y="-130" width="260" height="260" rx="53" fill="'+c+'"/>'+
    pips.map(([u,v])=>'<circle cx="'+u+'" cy="'+v+'" r="24" fill="'+(c==='#fff'?'#151828':'white')+'"/>').join('')+'</g>').join('');
  if(route==='coinflip')return '<g transform="rotate(-14 300 300)"><circle r="223" cx="300" cy="316" fill="#e49b29"/><circle r="223" cx="300" cy="300" fill="#ffda69"/><circle r="190" cx="300" cy="300" fill="none" stroke="#dfa027" stroke-width="10"/><path d="M300 164 341 251 438 264 367 331 385 426 300 380 215 426 233 331 162 264 259 251Z" fill="#f4a622" stroke="#ffefb4" stroke-width="8" stroke-linejoin="round"/></g>';
  if(route==='luckydraw')return [[180,187,'#ffda69',7],[425,251,'#79dfbd',23],[237,430,'#766bfa',16]].map(([x,y,c,n])=>
    '<circle r="125" cx="'+x+'" cy="'+y+'" fill="'+c+'" stroke="white" stroke-width="5"/><text x="'+x+'" y="'+(y+36)+'" font-size="104" font-weight="740" fill="'+(n===16?'white':'#151828')+'" text-anchor="middle">'+n+'</text>').join('');
  return wheel(route);
}
// Preserve whole words in scripts without written word separators.
function lines(lang,title){
  if(lang==='ja'&&title.includes('公平なくじ引き'))return title.replace('計算と公平なくじ引き','<br>計算と公平な<br>くじ引き');
  if(lang==='ja'&&title.includes('ルーレット抽選と'))return title.replace('ルーレット抽選と','<br>ルーレット抽選と<br>');
  if(lang==='ja'&&title.length>7)return title.replace(/(ルーレット|番号抽選)$/,'<br>$1');
  if(lang.startsWith('zh')&&title.startsWith('9 人以上的'))return title.replace(/(转盘抽奖与|轉盤抽獎與)/,'<br>$1<br>');
  if(lang.startsWith('zh')&&/^抽[奖獎]中[奖獎]/.test(title))return title.replace(/(计算器与|計算機與)/,'<br>$1<br>');
  if(lang.startsWith('zh')&&title.length>7)return title.replace(/(点名转盘|點名轉盤)$/,'<br>$1');
  return title;
}
function layout(lang,route,title){
  return '<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><style>'+
    'body{margin:0;background:#f6f8fc;font-family:"Pretendard Variable","Segoe UI",sans-serif;color:#151828}'+
    'main{position:absolute;left:83px;top:0;height:630px;width:504px;display:flex;flex-direction:column;justify-content:center}'+
    'header{display:flex;align-items:center;gap:14px;font-size:41px;font-weight:720;letter-spacing:-1.5px}header svg{width:55px;height:55px}'+
    'h1{margin:37px 0 0;font-size:94px;font-weight:780;letter-spacing:-.037em;line-height:1.13;text-wrap:balance;word-break:keep-all}html:lang(ar) main{left:auto;right:83px}html:lang(ar) header{justify-content:flex-end}html:lang(ar) body>svg{right:auto;left:25px}'+
    (route.startsWith('guides/')?'h1:lang(ja),h1:lang(zh){word-break:normal;line-break:strict}':'')+
    'h1:lang(ar),h1:lang(hi),h1:lang(th){letter-spacing:normal;line-height:1.32}'+
    'body>svg{position:absolute;right:25px;top:31px;width:568px;height:568px;filter:drop-shadow(2px 12px 15px #1924541a)}'+
    '</style><main><header>'+mark+'Randomly Pick</header><h1 dir="auto">'+lines(lang,title)+'</h1></main>'+
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">'+picture(route)+'</svg></html>';
}
async function render(){
  const browser=await chromium.launch({executablePath:process.env.CHROME,chromiumSandbox:true});
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630},offline:true});
    // Allow only local, checked-in font files.
    await page.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(u.origin!=='https://local.test'||!/^\/assets\/fonts\/woff2-dynamic-subset\/[\w.-]+\.woff2$/.test(u.pathname))return r.abort();
      return r.fulfill({path:u.pathname.slice(1),contentType:'font/woff2',headers:{'Access-Control-Allow-Origin':'*'}});
    });
    const css=fs.readFileSync('assets/css/pick-font.css','utf8').replaceAll('../fonts/','https://local.test/assets/fonts/');
    let bytes=0,n=0,smallest=100;
    for(const lang of languages)for(const route of routes){
      if(process.argv[2]==='--guides'?!route.startsWith('guides/'):
        (process.argv[2]&&lang!==process.argv[2]||process.argv[3]&&route!==process.argv[3]))continue;
      const html=fs.readFileSync(path.join(lang==='ko'?'':lang,route,'index.html'),'utf8');
      const {title,file}=info(html,lang,route);
      await page.setContent(layout(lang,route,title));
      await page.addStyleTag({content:css});
      const size=await page.evaluate(async guide=>{
        const heading=document.querySelector('h1');
        await document.fonts.ready;
        if([...document.fonts].some(f=>f.status==='error'))throw Error('Font unavailable');
        for(let px=94;px>=42;px-=2){
          heading.style.fontSize=px+'px';
          if(heading.scrollWidth<=heading.clientWidth&&heading.offsetHeight<=Math.min(310,parseFloat(getComputedStyle(heading).lineHeight)*(guide?4.05:3.05)))return px;
        }
        throw Error(heading.textContent);
      },route.startsWith('guides/'));
      smallest=Math.min(size,smallest);
      const png=await sharp(await page.screenshot()).png({palette:true,colours:192,dither:0,effort:3}).toBuffer();
      fs.mkdirSync(path.dirname(file),{recursive:true});
      fs.writeFileSync(file,png);
      bytes+=png.length;n++;
      if(size<52)console.log(file,size,title);
    }
    if(!n)throw Error('No matching tool');
    console.log({n,bytes,smallest});
  }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1});
