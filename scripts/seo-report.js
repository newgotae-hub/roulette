'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { NON_KO_LOCALES } = require('./legal-shared');

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, out);
    } else if (entry.isFile() && (entry.name === 'index.html' || entry.name === '404.html')) {
      out.push(fullPath);
    }
  }
  return out;
}

function pagePathFromFile(file, root) {
  const rel = path.relative(root, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

function metadata(html) {
  // Match real tags in the generated head, never examples or JSON inside scripts.
  const head = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1] || '';
  const links = (head.match(/<link\b[^>]*>/gi) || []).filter(tag => /\srel=["']canonical["']/i.test(tag));
  const canonical = links.length === 1 &&
    links[0].match(/\shref=["']https:\/\/randomly-pick\.com(\/[^"'#?\s]*)["']/i)?.[1];
  const image = (head.match(/<meta\b[^>]*>/gi) || []).some(tag =>
    /\sproperty=["']og:image["']/i.test(tag) && /\scontent=["']\s*[^\s"'][^"']*["']/i.test(tag));
  return {canonical: canonical || null, image};
}

function report(root, strict) {
  const routes = new Set();
  const counts = ['main', 'locales'].map(group => {
    const xml = fs.readFileSync(path.join(root, 'sitemap-' + group + '.xml'), 'utf8');
    const urls = [...xml.matchAll(/<loc>https:\/\/randomly-pick\.com(\/[^<]*)<\/loc>/g)];
    if (!urls.length) throw Error('Empty sitemap: ' + group);
    for (const [, route] of urls) {
      if (routes.has(route)) throw Error('Duplicate sitemap URL: ' + route);
      routes.add(route);
    }
    return urls.length;
  });
  const issues = [];
  const locales = new Set();
  let pages = 0, missingCanonical = 0, missingImage = 0;
  for (const file of walk(root)) {
    if (path.basename(file) === '404.html') continue;
    const route = pagePathFromFile(file, root);
    const {canonical, image} = metadata(fs.readFileSync(file, 'utf8'));
    const locale = route.split('/')[1];
    if (NON_KO_LOCALES.includes(locale)) locales.add(locale);
    pages++;
    if (!routes.delete(route)) issues.push(route + ' missing from sitemaps');
    if (canonical !== route) { missingCanonical++; issues.push(route + ' missing or wrong canonical'); }
    if (!image) { missingImage++; issues.push(route + ' missing og:image'); }
  }
  for (const route of routes) issues.push(route + ' missing HTML');
  for (const locale of NON_KO_LOCALES) if (!locales.has(locale)) issues.push('Missing locale: ' + locale);
  console.log('sitemap-main urls:', counts[0]);
  console.log('sitemap-locales urls:', counts[1]);
  console.log('pages checked:', pages);
  console.log('missing or invalid canonical tags:', missingCanonical);
  console.log('missing og:image tags:', missingImage);
  for (const issue of issues.slice(0, 25)) console.error(issue);
  if (strict && issues.length) throw Error('SEO report failed: ' + issues.length + ' issue(s)');
}

if (require.main === module) report(path.resolve(__dirname, '..'), process.argv.includes('--strict'));
module.exports = {walk, pagePathFromFile, metadata, report};
