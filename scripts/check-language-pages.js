#!/usr/bin/env node
// Check the HTML that a search crawler receives, before any scripts execute.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const {ALL_LOCALES} = require('./legal-shared');
const {asset} = require('./event-page');
const sharedUtils = asset('/assets/js/utils.js');
const originalTools = new Map([['luckydraw/', asset('/assets/js/lotto.js')], ['ladder/', asset('/assets/js/ladder.js')]]);
const base = 'https://randomly-pick.com/';
const top = read('sitemap-main.xml');
const translations = read('sitemap-locales.xml');
const routes = Array.from(top.matchAll(/<loc>https:\/\/randomly-pick\.com\/(.*?)<\/loc>/g), m => m[1]);
const blocks = new Map(Array.from((top+translations).matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g), m => [m[1],m[2]]));
const errors = [];
const resolver = read('assets/js/pick-language.js');
for (const required of ["url.searchParams.get('lang')", "to.searchParams.delete('lang')", 'location.replace(to.href)', 'document.referrer']) {
  if (!resolver.includes(required)) errors.push('Missing language routing check: '+required);
}
let total = 0;
for (const suffix of routes) {
  const directory = code => (code === 'ko' ? '' : code + '/') + suffix;
  for (const lang of ALL_LOCALES) {
    const file = directory(lang) + 'index.html';
    const html = read(file);
    const head = html.split('</head>')[0];
    const xml = blocks.get(base + directory(lang)) || '';
    const fail = reason => errors.push(file+' '+reason);
    if (originalTools.has(suffix)) {
      const shared = html.indexOf('src="' + sharedUtils + '"');
      const tool = html.indexOf('src="' + originalTools.get(suffix) + '"');
      if (shared < 0 || tool <= shared) fail('missing, stale or late shared tool script');
    }
    if (!head.includes('<html lang="'+lang+'"')) fail('document language');
    if (!/<title\b[^>]*>[^<]+<\/title>/.test(head) || !/name="description" content="[^"]+"/.test(head)) fail('title or description');
    if ((head.match(/src="\/assets\/js\/pick-language\.js(?:\?v=[\w-]+)?"/g)||[]).length!==1) fail('language script');
    for (const match of head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const item = JSON.parse(match[1]);
      if (item['@type'] === 'SoftwareApplication' && !item.description?.trim()) fail('empty app description');
    }
    if (/bootTitleMap|setItem\(['"]rlt-lang/.test(head)) fail('page overrides preference or title');
    for(const tag of [...ALL_LOCALES,'x-default']){
      const pair = 'hreflang="'+tag+'" href="'+base+directory(tag === 'x-default' ? 'en' : tag)+'"';
      if (!head.includes(pair) || !xml.includes(pair)) fail('alternate '+tag);
    }
    total++;
  }
}
if (!routes.length || total !== blocks.size) errors.push('Incomplete language sets');
if (errors.length) {
  console.error(errors.slice(0,10),errors.length+' localization errors');
  process.exitCode=1;
} else console.log(total+' localized pages, '+routes.length+' complete language sets');
