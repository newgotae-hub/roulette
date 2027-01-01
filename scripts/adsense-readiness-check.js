#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { NON_KO_LOCALES } = require('./legal-shared');

const ROOT = path.resolve(__dirname, '..');
const LOCALES = NON_KO_LOCALES;
const PAGES = [...require('./wheel-routes.json').map(s=>s+'/index.html'), ...Object.values(require('./draw-routes.json')).map(slug=>slug+'/index.html'), 'index.html', 'team-generator/index.html', 'seating-chart/index.html','bracket-maker/index.html','round-robin/index.html','bingo-card-generator/index.html','presentation-order/index.html','weighted-wheel/index.html','classroom-jobs/index.html','group-stage/index.html','raffle-tickets/index.html','team-scoreboard/index.html','party/index.html','games/index.html', 'roulette/index.html', 'ladder/index.html', 'luckydraw/index.html', 'coinflip/index.html', 'dice/index.html'];
const GUIDE_SLUGS = ['which-random-tool-to-use', 'fair-random-draw', 'event-draw-checklist', 'winner-records', 'classroom-random-picker', 'balanced-team-generator', 'tournament-format'];
const REQUIRED_GUIDE_FILES = [
  'guides/index.html',
  ...GUIDE_SLUGS.map((slug) => `guides/${slug}/index.html`),
  ...LOCALES.flatMap((locale) => [`${locale}/guides/index.html`, ...GUIDE_SLUGS.map((slug) => `${locale}/guides/${slug}/index.html`)])
];
const REQUIRED_LOCALIZED_LEGAL_FILES = LOCALES.flatMap((locale) => ['about', 'contact', 'privacy', 'terms'].map((slug) => `${locale}/${slug}/index.html`));
const RELEASE_GAME_SLUGS = [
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
const REQUIRED_GAME_FILES = RELEASE_GAME_SLUGS.flatMap((slug) => ([
  `games/${slug}/index.html`,
  `en/games/${slug}/index.html`,
  `assets/js/games-${slug}.js`
]));
const MIN_CONTENT_UNITS = 400;
const MAIN_TOOL_FALLBACK_PAGES = ['index.html', 'luckydraw/index.html', 'ladder/index.html', 'coinflip/index.html', 'dice/index.html']
  .concat(LOCALES.flatMap((locale) => ['index.html', 'luckydraw/index.html', 'ladder/index.html', 'coinflip/index.html', 'dice/index.html'].map((rel) => `${locale}/${rel}`)));
const COIN_DICE_PAGES = ['coinflip/index.html', 'dice/index.html']
  .concat(LOCALES.flatMap((locale) => ['coinflip/index.html', 'dice/index.html'].map((rel) => `${locale}/${rel}`)));
const BAD_TOOL_COPY_PATTERNS = [
  /Prepare the input list or values you want to use in/i,
  /Adjust draw options and run settings/i,
  /Are common input separators supported\?/i
];

function normalizeText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function contentUnits(value) {
  const text = normalizeText(value);
  let total = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code === 32) continue;
    if (
      (code >= 0x3040 && code <= 0x30ff) ||
      (code >= 0x3400 && code <= 0x4dbf) ||
      (code >= 0x4e00 && code <= 0x9fff) ||
      (code >= 0xac00 && code <= 0xd7af) ||
      (code >= 0xf900 && code <= 0xfaff)
    ) {
      total += 2;
    } else {
      total += 1;
    }
  }
  return total;
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

function getAdSenseUnits(html) {
  const sections = [...html.matchAll(/<section[^>]*data-adsense-content="[^"]+"[^>]*>([\s\S]*?)<\/section>/gi)].map((m) => m[1]);
  if (!sections.length) return 0;
  return contentUnits(stripHtml(sections.join(' ')));
}

function resolveLocalTarget(href) {
  if (!href || !href.startsWith('/')) return null;
  if (href === '/') return path.join(ROOT, 'index.html');
  const cleaned = href.replace(/^\//, '').replace(/\/$/, '');
  return path.join(ROOT, cleaned, 'index.html');
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (entry.isFile() && entry.name === 'index.html') {
      out.push(path.relative(ROOT, full).replace(/\\/g, '/'));
    }
  }
  return out;
}

function readFile(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

const files = [
  ...PAGES,
  ...LOCALES.flatMap((locale) => PAGES.map((page) => `${locale}/${page}`))
].filter((rel) => fs.existsSync(path.join(ROOT, rel)));
const htmlFiles = walk(ROOT);
// Only complete draw/planning tools can host ads. Check all generated HTML
// against the allowlist, including unlisted paths and navigation directories.
const adPages = new Set(files.filter(file=>!/(?:^|\/)(?:roulette|games)\/index\.html$/.test(file)));

const findings = [];
const summaries = [];

for (const rel of htmlFiles) {
  const html = readFile(rel);
  if (!adPages.has(rel) && /data-third-party="[^"]*\bads\b|third-party-loader\.js|adsbygoogle|data-ad-after\b|google-adsense-account/i.test(html)) {
    findings.push(rel+': ads outside the tool allowlist');
  }
  if (/(?:^|\/)privacy\/index\.html$/.test(rel) &&
      (!html.includes('id="advertising"') || !html.includes('myadcenter.google.com') ||
       !html.includes('Google AdSense') || !html.includes('GPC') || !html.includes('CMP'))) {
    findings.push(rel+': missing advertising notice or settings');
  }
  if (/<html[^>]*data-third-party="[^"]*\buserback\b/i.test(html)) {
    findings.push(`${rel}: Userback auto-load should stay disabled during AdSense review.`);
  }
}

// HTML outside the site index is also published by Pages. Do not expose
// local test harnesses as search results or monetizable screens.
for (const dir of ['assets/qa', 'assets/qa/webgames']) {
  for (const file of fs.readdirSync(path.join(ROOT,dir)).filter(name=>name.endsWith('.html'))) {
    const rel=dir+'/'+file, html=readFile(rel);
    if (!/<meta name="robots" content="noindex">/.test(html) ||
        /adsbygoogle|third-party-loader\.js|google-adsense-account/.test(html)) findings.push(rel+': QA page must be ad-free and noindex');
  }
}
const loaderPath = '/assets/js/third-party-loader.js';
const thirdPartyLoader = readFile(loaderPath.slice(1));
const publishedLoader = require('./event-page').asset(loaderPath);
if (/cfg\.indexOf\('userback'\)\s*>=\s*0\)\s*loadUserback\(\)/.test(thirdPartyLoader)) {
  findings.push('assets/js/third-party-loader.js: Userback must not auto-load during AdSense review.');
}

for (const rel of REQUIRED_GUIDE_FILES) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    findings.push(`${rel}: required guide page is missing.`);
  }
}

for (const rel of REQUIRED_LOCALIZED_LEGAL_FILES) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    findings.push(`${rel}: localized trust page is missing.`);
  }
}

for (const rel of REQUIRED_GAME_FILES) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    findings.push(`${rel}: release game file is missing.`);
  }
}

for (const rel of MAIN_TOOL_FALLBACK_PAGES.filter((file) => fs.existsSync(path.join(ROOT, file)))) {
  const html = readFile(rel);
  if (rel.startsWith('en/')) continue;

  if (/<span[^>]*id="lang-button-label"[^>]*>\s*LANGUAGE\s*<\/span>/i.test(html)) {
    findings.push(`${rel}: non-English main tool page still ships English language-button fallback.`);
  }

  if (/id="lang-current-flag"[^>]*src="https:\/\/flagcdn\.com\/w20\/us\.png"[^>]*alt="English"/i.test(html)) {
    findings.push(`${rel}: non-English main tool page still ships English desktop language-flag fallback.`);
  }

  if (/id="lang-current-flag-mobile"[^>]*src="https:\/\/flagcdn\.com\/w20\/us\.png"[^>]*alt="English"/i.test(html)) {
    findings.push(`${rel}: non-English main tool page still ships English mobile language-flag fallback.`);
  }

  if (/id="lang-search"[^>]*placeholder="Search language"/i.test(html)) {
    findings.push(`${rel}: non-English main tool page still ships English desktop language-search placeholder.`);
  }

  if (/id="lang-search-mobile"[^>]*placeholder="Search language"/i.test(html)) {
    findings.push(`${rel}: non-English main tool page still ships English mobile language-search placeholder.`);
  }

  if (/id="lang-trigger"[^>]*aria-label="Change language"/i.test(html)) {
    findings.push(`${rel}: non-English main tool page still ships English desktop language-trigger aria-label.`);
  }

  if (/id="lang-trigger-mobile"[^>]*aria-label="Change language"/i.test(html)) {
    findings.push(`${rel}: non-English main tool page still ships English mobile language-trigger aria-label.`);
  }

  if (/>Related tools</i.test(html)) {
    findings.push(`${rel}: non-English main tool page still shows English related-tools fallback.`);
  }
}

for (const rel of COIN_DICE_PAGES.filter((file) => fs.existsSync(path.join(ROOT, file)))) {
  const html = readFile(rel);
  for (const pattern of BAD_TOOL_COPY_PATTERNS) {
    if (pattern.test(html)) {
      findings.push(`${rel}: still contains generic draw copy that does not match coinflip/dice usage.`);
      break;
    }
  }

}

const homepageGuideChecks = [
  ['index.html', '/guides/'],
  ['en/index.html', '/en/guides/']
];

for (const [rel, href] of homepageGuideChecks) {
  const html = readFile(rel);
  if (!html.includes(`href="${href}"`)) {
    findings.push(`${rel}: missing visible guide-hub link (${href}).`);
  }
}

for (const rel of files) {
  const html = readFile(rel);
  const locale = LOCALES.find((name) => rel.startsWith(`${name}/`));
  const expectedHref = locale ? `/${locale}/guides/` : '/guides/';
  if (!html.includes(`href="${expectedHref}"`)) {
    findings.push(`${rel}: missing visible guide-hub link (${expectedHref}).`);
  }
}

for (const rel of REQUIRED_GUIDE_FILES.filter((file) => fs.existsSync(path.join(ROOT, file)))) {
  const html = readFile(rel);
  const locale = LOCALES.find((name) => rel.startsWith(`${name}/`));
  const prefix = locale ? `/${locale}` : '';
  if (rel.includes('/guides/') || rel.startsWith('guides/')) {
    const slug = rel.split('/').at(-2);
    if (slug !== 'guides' && (!html.includes('data-lab="' + slug + '"') || html.includes('class="ref"'))) {
      findings.push(rel + ': missing guide example or legacy duplicate article.');
    }
  }
  const expectedLinks = [`${prefix}/about/`, `${prefix}/privacy/`, `${prefix}/contact/`];
  for (const href of expectedLinks) {
    if (!html.includes(`href="${href}"`)) {
      findings.push(`${rel}: missing trust link ${href}.`);
    }
  }
}

for (const rel of files) {
  const html = readFile(rel);
  const hasAds = /<html[^>]*data-third-party="[^"]*\bads\b/i.test(html);
  const gallery = /(?:^|\/)games\/index\.html$/.test(rel);
  if (!hasAds && !gallery) {if(!rel.endsWith('roulette/index.html')) findings.push(rel+': ads not enabled');continue;}
  if (gallery) {
    if (hasAds || /data-adsense-content|data-ad-after|pick-ads\.css/.test(html)) findings.push(rel+': game directory must be ad-free');
    if ((html.match(/class="pg-game"/g)||[]).length < RELEASE_GAME_SLUGS.length) findings.push(rel+': incomplete game directory');
  } else if (!html.includes('name="google-adsense-account" content="ca-pub-1010168647313500"') || !html.includes('src="'+publishedLoader+'"') || (html.match(/third-party-loader\.js/g)||[]).length!==1) findings.push(rel+': check publisher and loader');

  if (/<meta[^>]*http-equiv=["']refresh["']/i.test(html)) {
    findings.push(`${rel}: ad-enabled page still contains meta refresh.`);
  }
  if (/<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) {
    findings.push(`${rel}: ad-enabled page contains noindex.`);
  }

  const units = getAdSenseUnits(html);
  if (!gallery && !/data-adsense-content="/i.test(html)) {
    findings.push(`${rel}: missing data-adsense-content block.`);
  }
  if (!gallery && units < MIN_CONTENT_UNITS) {
    findings.push(`${rel}: content units ${units} below threshold ${MIN_CONTENT_UNITS}.`);
  }

  for (const id of ['footer-terms', 'footer-privacy', 'footer-about', 'footer-contact']) {
    const match = html.match(new RegExp(`<a[^>]*id=["']${id}["'][^>]*href=["']([^"']+)["']`, 'i'));
    if (!match) {
      findings.push(`${rel}: missing ${id} link.`);
      continue;
    }
    const href = match[1];
    if (!href.startsWith('/')) {
      findings.push(`${rel}: ${id} is not an internal link (${href}).`);
      continue;
    }
    const target = resolveLocalTarget(href);
    if (!target || !fs.existsSync(target)) {
      findings.push(`${rel}: ${id} target does not exist (${href}).`);
    }
  }

  if (!gallery) summaries.push({ rel, units });
}

if (summaries.length !== 30 * (LOCALES.length+1)) findings.push('Incomplete tool coverage: '+summaries.length);
for (const lang of ['ko',...LOCALES]) {
  const base=lang==='ko'?'':lang+'/';
  if (!htmlFiles.includes(base+'games/index.html')) findings.push(base+'games/: missing directory');
}
summaries.sort((a, b) => a.units - b.units);
const min = summaries[0];
console.log(`audited ad-enabled pages: ${summaries.length}`);
if (min) console.log(`minimum content units: ${min.units} (${min.rel})`);

if (findings.length) {
  console.error('\nAdSense readiness findings:');
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log('AdSense readiness check passed.');
