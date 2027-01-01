'use strict';

const { asset, esc, prefix } = require('./event-page');
const { EDITORIAL_AUX_COPY } = require('./tool-editorial-meta');
const examples = require('./tool-reading-copy.json');

// Keep searchable navigation in the HTML and let the reader choose when to expand it.
const more = {
  ko:'다른 추첨 도구와 게임', en:'More tools and games', ja:'ほかの抽選ツールとゲーム',
  'zh-cn':'更多抽签工具和游戏', 'zh-tw':'其他抽籤工具與遊戲', es:'Más herramientas y juegos',
  fr:'Autres outils et jeux', de:'Weitere Tools und Spiele', 'pt-br':'Outras ferramentas e jogos',
  hi:'अन्य टूल और खेल', ar:'أدوات وألعاب أخرى', ru:'Другие инструменты и игры',
  id:'Alat dan permainan lainnya', tr:'Diğer araçlar ve oyunlar', it:'Altri strumenti e giochi',
  vi:'Công cụ và trò chơi khác', th:'เครื่องมือและเกมอื่น ๆ', nl:'Meer hulpmiddelen en spellen'
};

// The old templates have a mix of linked headings, descriptions and repeated pills.
// Retain each local guide destination once, without the surrounding card copy.
function guideLinks(old, lang, addHub = false, tasks = []) {
  const hub = prefix(lang) + 'guides/';
  const links = new Map();
  for (const [, url, body] of old.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    if (!url.startsWith(hub) || ['#choose','#tickets-101'].some(hash=>url===hub+'which-random-tool-to-use/'+hash) || links.has(url)) continue;
    const label = (body.match(/<strong\b[^>]*>(.*?)<\/strong>/)?.[1] || body)
      .replace(/<[^>]*>/g, '').trim();
    if (label) links.set(url, label);
  }
  const title = EDITORIAL_AUX_COPY[lang].guides;
  if ((!links.delete(hub) && !addHub) || links.size < 3) throw Error('Missing guide links for ' + lang);
  // Point to the working activities by the same names as the tool finder.
  // Keep any local destinations outside this set in their existing order.
  const preferred = new Map();
  if (tasks.length) {
    const directory = require('./tool-directory').data(lang);
    for (const key of tasks) {
      const href = hub + directory.links[key] + '/';
      preferred.set(href, esc(directory.labels[key]));
      links.delete(href);
    }
  }
  return `<nav class="rp-reading-links" aria-label="${esc(title)}">
          <h2><a href="${hub}">${esc(title)}<span aria-hidden="true">${lang === 'ar' ? '←' : '→'}</span></a></h2>
          <ul>${[...preferred, ...links].map(([url, label]) => `<li><a href="${url}">${label}</a></li>`).join('')}</ul>
        </nav>`;
}

function refine(page, lang, i) {
  const [lead, title, example, feedback] = examples[lang][i];
  const tool = ['roulette', 'luckydraw', 'ladder'][i];
  const style = asset('/assets/css/pick-reading.css');
  page = page.replace(/<link rel="stylesheet" href="\/assets\/css\/pick-reading\.css[^"]*">/g, '')
    .replace('</head>', `<link rel="stylesheet" href="${style}"></head>`);
  if (i < 2) {
    page = page.replace(/(<p id="hero-subtitle"[^>]*>)[\s\S]*?(<\/p>)/, '$1' + esc(lead) + '$2');
  } else {
    page = page.replace(/(<p id="guide-subtitle"[^>]*>)[\s\S]*?(<\/p>)/, '$1' + esc(lead) + '$2');
  }
  if (i === 0) {
    page = page.replace(/(<script type="application\/json" id="rp-copy">)([\s\S]*?)(<\/script>)/, (_, tag, data, end) => {
      const copy = JSON.parse(data);
      const home = require('./search-copy.json')[lang];
      copy.heroTitle = home.titles[0].split(/ · | – /)[0];
      for (const key of ['title', 'metaOgTitle', 'metaTwitterTitle']) copy[key] = home.titles[0] + ' | Randomly Pick';
      if (lang === 'ja') copy.spinButtonLabel = 'ルーレットを回す';
      copy.multiLead = home.multiLead;
      copy.heroSubtitle = lead;
      Object.assign(copy, feedback);
      return tag + JSON.stringify(copy).replaceAll('<', '\\u003c') + end;
    });
    page = require('./wheel-guide').refine(page, lang);
  }
  // The original how-to, worked examples, and FAQ are the publisher content.
  // Keep them disjoint from the input area, results and expandable tool menu.
  page = page.replace(/<section id="guide"(?! data-adsense-content)/, '<section id="guide" data-adsense-content="guide"');
  if (tool === 'luckydraw') {
    page = page.replace(/<section id="guide" data-adsense-content="guide"(?! data-ad-after)/, '$& data-ad-after');
  }
  const tasks = tool === 'roulette' ? ['odds','schedule','records','pairs','balance','find']
    : tool === 'luckydraw' ? ['schedule','records','odds','find'] : [];
  const block = /<!-- adsense-content-start -->[\s\S]*?<!-- adsense-content-end -->/;
  if (!block.test(page) || !page.includes('id="guide" data-adsense-content')) throw Error('Missing guide for ' + tool);
  page = page.replace(block, old => `<!-- adsense-content-start -->
    <section class="rp-reading" data-adsense-content="v2">
      <div>
        <div data-tool-editorial="1" data-editorial-tool="${tool}">
          <h2>${esc(title)}</h2>
          <p>${esc(example)}</p>
        </div>
        ${guideLinks(old, lang, false, tasks)}
      </div>
    </section>
    <!-- adsense-content-end -->`);
  return page.replace(/<!--draw-links-->[\s\S]*?<!--\/draw-links-->/, block => {
    const names = require('./search-copy.json')[lang].titles;
    const tools = ['', 'luckydraw/', 'ladder/', 'team-generator/', 'coinflip/', 'dice/']
      .map((path, n) => n === i ? '' : `<a href="${prefix(lang) + path}">${esc(names[n].split(/ · | – /)[0])}</a>`).join('');
    const nav = block.match(/<nav class="draw-links"[\s\S]*?<\/nav>/)[0]
      .replace(/<a [^>]*data-reading-tool[^>]*>.*?<\/a>/g, '')
      .replace('</nav>', tools.replaceAll('<a href', '<a data-reading-tool href') + '</nav>');
    return `<!--draw-links--><details class="rp-related"><summary>${esc(more[lang])}</summary>${nav}</details><!--/draw-links-->`;
  });
}

module.exports = { refine, guideLinks, more };
