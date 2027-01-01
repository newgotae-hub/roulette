// Run after localization. Use --check in CI to catch stale game or metadata changes.
const fs = require('node:fs');
const path = require('node:path');
const content = require('./search-copy.json');
const routes = require('./draw-routes.json');
const tools = ['', 'luckydraw/', 'ladder/', 'team-generator/', 'coinflip/', 'dice/', 'games/'];
const root = path.join(__dirname,'..');
const toolPreview=require('./tool-preview');
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const directory = lang => lang==='ko' ? '/' : '/'+lang+'/';
const file = dir => path.join(root,dir,'index.html');
const read = dir => fs.readFileSync(file(dir),'utf8').replace(/\r\n/g,'\n');
function write(dir, html) {
  html=require('./local-search').enrich(require('./tool-finish').finish(html));
  if(fs.existsSync(file(dir)) && read(dir)===html)return;
  if(process.argv.includes('--check'))throw Error('Regenerate '+dir);
  fs.mkdirSync(path.dirname(file(dir)),{recursive:true});
  fs.writeFileSync(file(dir),html);
}
function stripLinks(page) {
  return page.replace(/<!--draw-links-->[\s\S]*?<!--\/draw-links-->/g,'');
}
function links(page,lang) {
  const base=directory(lang);
  const names=content[lang].titles;
  const heading=read(base+'party/').match(/<h1[^>]*>([^<]+)/)[1];
  const anchors=Object.values(routes).map((slug,i)=>'<a href="'+base+slug+'/">'+esc(names[7+i])+'</a>');
  anchors.push('<a href="'+base+'seating-chart/">'+esc(require('./seating-copy.json')[lang].title)+'</a>');
  anchors.push('<a href="'+base+'bracket-maker/">'+esc(require('./bracket-copy.json')[lang].title)+'</a>');
  anchors.push('<a href="'+base+'round-robin/">'+esc(require('./league-copy.json')[lang].nav)+'</a>');
  anchors.push('<a href="'+base+'bingo-card-generator/">'+esc(require('./bingo-copy.json')[lang].nav)+'</a>');
  anchors.push('<a href="'+base+'presentation-order/">'+esc(require('./presentation-copy.json')[lang].nav)+'</a>');
  anchors.push('<a href="'+base+'weighted-wheel/">'+esc(require('./weighted-copy.json')[lang].nav)+'</a>');
  anchors.push('<a href="'+base+'classroom-jobs/">'+esc(require('./jobs-copy.json')[lang].nav)+'</a>');
  anchors.push('<a href="'+base+'group-stage/">'+esc(require('./pools-copy.json')[lang].nav)+'</a>');
  anchors.push('<a href="'+base+'raffle-tickets/">'+esc(require('./raffle-copy.json')[lang].nav)+'</a>');
  anchors.push('<a href="'+base+'team-scoreboard/">'+esc(require('./scoreboard-copy.json')[lang].nav)+'</a>');
  const block='<!--draw-links--><nav class="draw-links" aria-label="'+heading+'"><a href="'+base+'party/">'+heading+'</a>'+anchors.join('')+'</nav><!--/draw-links-->';
  page=stripLinks(page);
  if(!page.includes('href="/assets/css/draw-links.css'))page=page.replace('</head>','<link rel="stylesheet" href="/assets/css/draw-links.css"></head>');
  return page.replace('</main>',block+'</main>');
}
function meta(page,title,h1,desc) {
  return page.replace(/(<title\b[^>]*>)[^<]*(<\/title>)/, '$1'+esc(title)+'$2')
    .replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/,'$1'+esc(h1)+'$2')
    .replace(/(<meta [^>]*(?:property|name)="((?:og:|twitter:)?(?:title|description))" content=")([^"]*)"/g,
      (m,start,key,old)=>start+(key.endsWith('title')?esc(title):desc?esc(desc):old)+'"')
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,(all,start,json,end)=>{
      const app=JSON.parse(json);
      if(app['@type']!=='SoftwareApplication')return all;
      app.name=h1;
      if(desc)app.description=desc;
      return start+'\n'+JSON.stringify(app,null,2)+'\n'+end;
    });
}
// Change a URL only when that asset changes. Normalize Git line endings across platforms.
const versions=new Map();
// The active header already has local language names and icons. Retain
// legacy image nodes as inert targets for cached scripts, with no remote URLs.
function localHeader(page,i){
  const icon=require('./event-page').icon;
  if(i===3){
    page=page.replace(/  <script>\s*\(function \(\) \{\s*if \(window\.__TEAM_GENERATOR_LOCAL_QA__\) return;\s*document\.write\('<script defer src="https:\/\/code\.iconify\.design\/[^\n]+\n(?:[ \t]*document\.write\([^\n]+flagcdn\.com[^\n]+\n){2}\s*\}\)\(\);\s*<\/script>\n/,'')
      .replace(/  <script>\s*if \(!window\.__TEAM_GENERATOR_LOCAL_QA__\) \{\s*\}\s*<\/script>\n/,'')
      .replaceAll('<iconify-icon icon="solar:sort-by-time-linear"></iconify-icon>',icon('shuffle',17))
      .replace(/<iconify-icon icon="solar:users-group-rounded-linear" class="text-(sm|2xl)"><\/iconify-icon>/g,(_,size)=>icon('users-round',size==='sm'?14:24));
  }
  page=page.replace(/^[ \t]*<link rel="(?:preconnect|dns-prefetch)" href="https:\/\/flagcdn\.com"[^>]*>\n/gm,'')
    .replace(/(<img id="lang-current-flag(?:-mobile)?" src=")https:\/\/flagcdn\.com\/w20\/[a-z]+\.png"/g,'$1data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA="')
    .replace(/^[ \t]*<script defer src="https:\/\/code\.iconify\.design\/iconify-icon\/1\.0\.7\/iconify-icon\.min\.js"><\/script>\n/gm,'');
  if(/flagcdn\.com|code\.iconify\.design/.test(page))throw Error('Unresolved header dependency for tool '+i);
  return page;
}
function version(page) {
  return page
    .replace(/(\/assets\/(?:js\/(?:pick-core|pick-tools|pick-language|third-party-loader|pick-party|party-report|party-i18n|party-example|party-bus|party-race|party-market|party-orbit|party-physics|pick-paste|pick-wheel|coin-flip|lotto|ticket-range|team-generator|team-generator-i18n|ladder)\.js|css\/(?:pick-(?:wheel|tools|core|party|games|draw|tickets)|draw-links)\.css))(?:\?v=[^"]*)?"/g,(_,asset)=>{
      if(!versions.has(asset)){
        const data=fs.readFileSync(path.join(root,asset),'utf8').replace(/\r\n/g,'\n');
        versions.set(asset,require('node:crypto').createHash('sha256').update(data).digest('hex').slice(0,10));
      }
      return asset+'?v='+versions.get(asset)+'"';
    });
}
function preview(html) {
  if(/data-rp-page="(?:info|guides)"/.test(html))html=require('./tool-directory').add(html);
  if(html.includes('property="og:image"'))return html;
  const tags=['<meta property="og:image" content="https://randomly-pick.com/og/rp.png">'];
  for(const [key,pattern] of [['title',/<title[^>]*>([^<]+)</],['description',/name="description" content="([^"]+)"/],['url',/rel="canonical" href="([^"]+)"/]]){
    const value=html.match(pattern)?.[1];
    if(value && !html.includes('property="og:'+key+'"'))tags.push('<meta property="og:'+key+'" content="'+value+'">');
  }
  return html.replace('</head>',tags.join('\n')+'\n</head>');
}
function teamLinks(page,lang){
  const base=directory(lang);
  const copy=require('./bracket-copy.json')[lang];
  const suffix={"ko":"이름 뒤에 띄어 쓴 숫자를 점수로 사용","en":"Treat a number after a space as a score","ja":"名前の後に空白を挟んだ数字を得点にする","zh-cn":"将姓名后空格分隔的数字作为分数","zh-tw":"將姓名後以空格分隔的數字當作分數","es":"Usar la cifra tras un espacio como puntuación","pt-br":"Usar o número após o espaço como pontuação","fr":"Utiliser le nombre après une espace comme score","de":"Zahl nach dem Leerzeichen als Punkte werten","it":"Usa il numero dopo lo spazio come punteggio","nl":"Gebruik het getal na een spatie als score","ru":"Считать число после пробела баллами","hi":"नाम के बाद स्पेस से अलग संख्या को अंक मानें","ar":"اعتبار الرقم بعد المسافة درجة","id":"Gunakan angka setelah spasi sebagai skor","vi":"Dùng số sau dấu cách làm điểm","tr":"Boşluktan sonraki sayıyı puan olarak kullan","th":"ใช้ตัวเลขหลังเว้นวรรคเป็นคะแนน"}[lang];
  const toggle='<label id="team-suffix" hidden><input type="checkbox" id="team-use-suffix"> '+esc(suffix)+'</label>';
  page=page.replace(/<label id="team-suffix"[\s\S]*?<\/label>/g,'').replace(/(<textarea id="roster-input"[\s\S]*?<\/textarea>)/,part=>part+toggle);
  const items=[['team-scoreboard',require('./scoreboard-copy.json')[lang].send],['guides/balanced-team-generator',require('./balance-copy.json')[lang].send],['bracket-maker',copy.send],['round-robin',require('./league-copy.json')[lang].send],['group-stage',require('./pools-copy.json')[lang].send],['presentation-order',require('./presentation-copy.json')[lang].send],['classroom-jobs',require('./jobs-copy.json')[lang].send],['guides/classroom-random-picker',require('./partner-copy.json')[lang].nav]];
  const actions=items.map(([route,label])=>'<a href="'+base+route+'/'+(route==='guides/classroom-random-picker'?'#pairs':route.startsWith('guides/')?'#balance':'')+'">'+esc(label)+'</a>').join('');
  const block='<!--team-next--><div id="team-next" data-storage-error="'+esc(copy.storageError)+'" hidden>'+actions+'</div><!--/team-next-->';
  const clean=page.replace(/<!--team-next-->[\s\S]*?<!--\/team-next-->/g,'');
  if(!clean.includes('<div id="empty-state"'))throw Error('Missing team controls: '+lang);
  return clean.replace('<div id="empty-state"',block+'<div id="empty-state"');
}
function gallery(html,lang){
  const name=content[lang].titles[6];
  const title=(lang==='ko'?'무료 미니게임 모음':name)+' | Randomly Pick';
  return meta(version(links(html,lang)),title,name);
}
function build(lang,{titles,copy}) {
  const base=directory(lang);
  const party=base+'party/';
  const games=base+'games/';
  for(const folder of fs.readdirSync(path.join(root,games),{withFileTypes:true})){
    if(!folder.isDirectory())continue;
    const dir=games+folder.name+'/';
    if(fs.existsSync(file(dir)))write(dir,read(dir));
  }
  const source=version(require('./party-report').addReport(require('./column-dialog').columnPrompt(links(preview(read(party)),lang),lang),lang));
  write(party,source);
  Object.entries(routes).forEach(([key,slug],i)=>{
    // Preserve the random-order URL and its rank worksheet, using the alpine course.
    const game=key==='order'?'marble':key;
    let page=stripLinks(source).replace(/<head[^>]*>[\s\S]*?<\/head>/,head=>head.replaceAll('/party/', '/'+slug+'/'))
      .replace('<body ','<body data-entry="'+game+'" ');
    const name=page.match(new RegExp('data-game="'+game+'"[^>]*>[\\s\\S]*?<span>([^<]+)'))[1];
    const label=titles[7+i];
    const title=label+(name===label?'':' · '+name)+' | Randomly Pick';
    page=meta(page,title,label,copy[2+i])
      .replace(/<button type="button" data-game="(\w+)" aria-pressed="\w+">([\s\S]*?)<\/button>/g,
        (_,mode,inside)=>'<a data-game="'+mode+'" href="'+base+routes[mode]+'/"'+(game===mode?' aria-current="page"':'')+'>'+inside+'</a>');
    page=version(require('./draw-manuals').render(page,lang,key,copy[2+i]));
    if(!page.includes('class="draw-tip"') || (page.match(/<a data-game=/g)||[]).length!==Object.keys(routes).length-1)throw Error(lang+slug);
    write(base+slug+'/',page);
  });
  const ko=[titles[0],'랜덤 번호 추첨기 · 무작위 번호 뽑기와 로또 6/45','사다리타기 게임 · 엑셀 명단으로 사다리 뽑기','랜덤 팀 나누기 · 점수로 균형 맞추기','동전 던지기 · 앞면 뒷면 코인 토스','주사위 굴리기 · 3D 주사위 1~12개'];
  tools.forEach((suffix,i)=>{
    const dir=base+suffix;
    if(suffix==='games/')return write(dir,gallery(read(dir),lang));
    const name=titles[i];
    const title=(lang==='ko'?ko[i]:lang==='en'&&i===4?'Flip a Coin!':name)+' | Randomly Pick';
    let page=version(links(require('./draw-start').strip(read(dir)),lang));
    if(i<4)page=localHeader(page,i);
    if(i<6)page=require('./analytics-shell').guard(page);
    if(i===1||i===2)page=require('./initial-tool-labels').apply(page,lang,suffix);
    if(suffix==='team-generator/')page=teamLinks(page,lang);
    if(i===2||i===3)page=require('./draft-panel').add(page,lang,i===3);
    if(i<=2)page=require('./column-dialog').columnPrompt(page,lang);
    if(i===1){
      page=version(require('./ticket-dialog').ticketDialog(page,lang));
      page=require('./prize-panel').add(page,lang);
      page=require('./ticket-names-panel').add(page,lang);
      page=require('./draw-file-panel').add(page,lang);
      page=require('./initial-tool-labels').groupDraw(page);
    }
    if(i===2)page=require('./ladder-panel').add(page,lang);
    if(i===3)page=require('./team-editor').add(page,lang);
    if(i<=2)page=require('./record-transfer').transfer(page,lang);
    if(i===0){
      page=require('./wheel-file-panel').add(page,lang);
      page=require('./wheel-actions-panel').add(page,lang);
    }
    if(i<=2)page=require('./app-entry').attach(page,lang);
    if(i===4||i===5)page=page.replaceAll('querySelectorAll("a[href]")','querySelectorAll("a[href]:not([hreflang])")');
    if(i===4){
      page=page.replace(/^[ \t]*ui\.meta(?:Og|Twitter)?Description\.setAttribute\('content', t\('meta\w+'\)\);\n/gm,'');
      page=meta(page,title,name,require('./coin-dice-copy-data').COIN_DICE_COPY[lang].coinflip.guideSubtitle);
    }
    if(i===4||i===5)page=require('./tool-comparisons').strip(page);
    if(i===4||i===5)page=require('./outcome-section').outcomeSection(page,lang,i===4?'coin':'dice');
    if(i===5){
      const dice=require('./dice-panel');
      const d=require('./dice-search-intent.json')[lang];
      page=dice.add(page,lang);
      page=meta(page,d.title+' | Randomly Pick',name,d.description);
    }else page=meta(page,title,i===0?name.split(/ · | – /)[0]:name,i<2?copy[i]:null);
    if(i<2)page=page.replace(/(<p id="hero-subtitle"[^>]*>)[\s\S]*?(<\/p>)/,'$1'+esc(copy[i])+'$2');
    if(i===4||i===5)page=page.replace(/^ +(?:document.title = t\('title'\)|ui.meta(?:Og|Twitter)Title.setAttribute\('content', t\('[^']+'\)\)|ui.heroTitle.textContent = t\('heroTitle'\));\n/gm,'');
    if(i===4||i===5)page=require('./chance-panel').add(page,lang,i===4);
    if(i===1||i===3)page=require('./activity-guide').enhance(page,lang,i===1?'draw':'quiz');
    if(i<=2)page=require('./tool-reading').refine(page,lang,i);
    if(i===0){
      const rounds=require('./word-rounds');
      const writeWheel=(route,html)=>{
        if(route===base+'challenge-wheel/')html=require('./word-picker').enhance(rounds.addRounds(html,lang,meta),lang);
        if(route===base+'student-picker/')html=rounds.related(html,lang);
        write(route,toolPreview.attach(html,lang,route.slice(base.length,-1)));
      };
      page=rounds.related(require('./wheel-catalog').build(page,lang,writeWheel,meta),lang);
    }
    // The home wheel is also the template for the specialty wheels.
    // Add the planning shortcut only to the two draw tools, after templating.
    if(i<2){
      const label=esc(require('./chooser-copy.json')[lang].link);
      const shortcut='<a style="text-decoration:underline;text-underline-offset:3px" href="'+base+'guides/which-random-tool-to-use/#choose">'+label+'</a>';
      page=page.replace(/(<div data-tool-editorial="1"[^>]*>[\s\S]*?<p>[^<]*)(<\/p>)/,(_,p,end)=>p+' '+shortcut+end);
    }
    if(i===0||i===1||i===3)page=require('./draw-start').add(page,lang,i,meta);
    const slug=suffix.replace(/\/$/,'');
    write(dir,toolPreview.routes.includes(slug)?toolPreview.attach(page,lang,slug):page);
  });
  for(const dir of ['terms','privacy','about','contact','guides',...fs.readdirSync(path.join(root,base,'guides'),{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>'guides/'+d.name)]){
    const url=base+dir+'/';
    const page=preview(read(url));
    write(url,dir==='guides'||dir.startsWith('guides/')?require('./guide-tool-links').enhance(page,lang,dir.split('/')[1]):page);
  }
}
module.exports={links,stripLinks,preview,gallery,version};
if(require.main===module)for(const [lang,words] of Object.entries(content))build(lang,words);
