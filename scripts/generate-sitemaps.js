#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { NON_KO_LOCALES } = require('./legal-shared');

const root = path.resolve(__dirname, '..');
const langs = NON_KO_LOCALES;
const tools = ['roulette',...require('./wheel-routes.json'),'luckydraw','ladder','team-generator','coinflip','dice','seating-chart','bracket-maker','round-robin','bingo-card-generator','presentation-order','weighted-wheel','classroom-jobs','group-stage','raffle-tickets','team-scoreboard'];
const GAME_SLUGS = [
  'snake',
  'number-merge',
  'brick-breaker',
  'memory-match',
  'minesweeper',
  'reaction-tap',
  'color-lines',
  'bubble-pop',
  'sequence-flash',
  'sliding-puzzle',
  'connect-four',
  'solitaire-mini',
  'sudoku-mini',
  'word-swipe'
];
const gamePages = ['games', 'party', ...Object.values(require('./draw-routes.json'))].concat(GAME_SLUGS.map((slug) => `games/${slug}`));
const legalPages = ['privacy','terms','contact','about'];
const guidePages = [
  'guides',
  'guides/which-random-tool-to-use',
  'guides/fair-random-draw',
  'guides/event-draw-checklist',
  'guides/winner-records',
  'guides/classroom-random-picker',
  'guides/tournament-format',
  'guides/balanced-team-generator'
];
const today = new Date().toISOString().slice(0, 10);

function write(file, content) {
  fs.writeFileSync(path.join(root, file), content, 'utf8');
}

const origin = 'https://randomly-pick.com/';
const entries = [
  ...tools.map(tool => [tool === 'roulette' ? '' : tool + '/', 'daily', '0.9']),
  ...legalPages.map(page => [page+'/', 'monthly', '0.5']),
  ...guidePages.map(page => [page+'/', 'weekly', page === 'guides' ? '0.6' : '0.7']),
  ...gamePages.map(page => [page+'/', 'weekly', '0.7'])
];

// Editorial dates record significant content, structured data or link changes.
// A rebuild, shared cache stamp or change of year must not advance them.
// Use routes for all translations, overrides for a single published URL.
const {routes,overrides}=require('./sitemap-dates.json');
const approved=new Set(entries.map(([suffix])=>'/'+suffix));
const localized=new Set(['ko',...langs].flatMap(code=>Array.from(approved,s=>(code==='ko'?'':'/'+code)+s)));
for(const [map,known] of [[routes,approved],[overrides,localized]]){
  for(const [key,date] of Object.entries(map)){
    if(!known.has(key)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date).toISOString().slice(0,10)!==date)throw Error('Invalid update: '+key+' '+date);
  }
}
function sitemap(languages) {
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
  for (const code of languages) {
    for (const [suffix, frequency, weight] of entries) {
      const url = lang => origin + (lang === 'ko' ? '' : lang + '/') + suffix;
      const priority = code === 'ko' ? weight : weight === '0.9' ? '0.6' : weight === '0.5' ? '0.4' : weight;
      const modified=overrides[new URL(url(code)).pathname]||routes['/'+suffix];
      lines.push('  <url>', '    <loc>'+url(code)+'</loc>',
        ...(modified?['    <lastmod>'+modified+'</lastmod>']:[]),
        '    <changefreq>'+(code !== 'ko' && frequency === 'daily' ? 'weekly' : frequency)+'</changefreq>',
        '    <priority>'+priority+'</priority>');
      for (const lang of ['ko',...langs,'x-default']) {
        lines.push('    <xhtml:link rel="alternate" hreflang="'+lang+'" href="'+url(lang==='x-default'?'en':lang)+'"/>');
      }
      lines.push('  </url>');
    }
  }
  lines.push('</urlset>');
  return lines;
}
const main = sitemap(['ko']);
const locales = sitemap(langs);

const index = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  '  <sitemap>',
  '    <loc>https://randomly-pick.com/sitemap-main.xml</loc>',
  '  </sitemap>',
  '  <sitemap>',
  '    <loc>https://randomly-pick.com/sitemap-locales.xml</loc>',
  '  </sitemap>',
  '</sitemapindex>'
];

write('sitemap-main.xml', main.join('\n') + '\n');
write('sitemap-locales.xml', locales.join('\n') + '\n');
write('sitemap-index.xml', index.join('\n') + '\n');
write('sitemap.xml', index.join('\n') + '\n');

console.log('sitemaps generated:', today);
