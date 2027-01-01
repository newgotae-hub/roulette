'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {ALL_LOCALES} = require('./legal-shared');
const {prefix, esc} = require('./event-page');
const {example} = require('./guide-examples');
const {prepare} = require('./runplan-guide');
const byes = require('./format-byes.json');

function check(lang, slug, html) {
  const base = prefix(lang);
  const context = lang + '/' + slug;
  let block;
  if (slug === 'tournament-format') {
    const [tip, label] = byes[lang];
    block = '<p>' + esc(tip) + ' <a href="' + base + '">' + esc(label) + '</a></p>';
  } else {
    block = example(lang, slug);
    if (slug === 'event-draw-checklist') block = prepare(block);
  }
  if (slug === 'balanced-team-generator') {
    const order = block.match(/<a data-team-order href="([^"]+)" target="_blank" rel="noopener">/);
    assert.equal(order?.[1],base+'#wheel-1-4',context+' wheel range');
    assert.deepEqual(require('../assets/js/ticket-range').readRange('#wheel-1-4').names,['1','2','3','4']);
    assert.ok(block.includes('<bdi dir="ltr">1–4</bdi>'),context+' team range label');
    const template = require('./guide-team-sizes.json')[lang];
    assert.deepEqual(template.match(/\{[^}]+\}/g)?.sort(), ['{count}', '{size}'], context);
    assert.ok(block.includes('data-sizes="' + esc(template) + '"'), context + ' large team labels');
  }
  if (['balanced-team-generator', 'classroom-random-picker'].includes(slug)) {
    const script = require('./event-page').asset('/assets/js/guide-examples.js');
    assert.ok(html.includes('src="' + script + '"'), context + ' calculator script version');
  }
  if (slug === 'fair-random-draw') {
    // At least one win in three draws with replacement from twelve tickets.
    const expected = new Intl.NumberFormat(lang, {style:'percent',maximumFractionDigits:3})
      .format(1 - (11 / 12) ** 3);
    assert.ok(block.includes('<strong>' + expected + '</strong>'), context + ' initial odds');
    const [,, caption, action, left, again, keep] = require('./guide-duplicate-example.json')[lang];
    const ui = require('./wheel-ui-copy.json')[lang];
    const all = require('./wheel-exclude-name.json')[lang].replace('{n}', (2).toLocaleString(lang));
    const pct = new Intl.NumberFormat(lang, {style:'percent',maximumFractionDigits:1});
    assert.ok([caption,action,left,again,keep].every(x => x?.trim()), context + ' next-spin labels');
    assert.ok(block.includes('<caption>' + esc(caption) + '</caption>'), context + ' second spin');
    assert.ok(block.includes([action,left,again].map(t => '<th scope="col">'+esc(t)+'</th>').join('')), context);
    // Independent expected rosters after A wins, with both tickets eligible at the start.
    for (const [rule, list, probability] of [[keep,'A, A, B, C',0.5],[ui.excludeTicket,'A, B, C',1/3],[all,'B, C',0]]) {
      const row = '<th scope="row">' + esc(rule) + '</th><td><bdi dir="ltr">' + list +
        '</bdi></td><td><bdi>' + pct.format(probability) + '</bdi></td>';
      assert.equal(block.split(row).length, 2, context + ' second draw ' + rule);
    }
  }
  // These are the only public preset fragments the task guide may use.
  const quick = new Map();
  if (slug === 'which-random-tool-to-use') {
    const [heading, tip, ...labels] = require('./guide-quick-wheels.json')[lang];
    assert.equal(labels.length, 4, context);
    assert.ok([heading, tip, ...labels].every(s => s.trim() && !/[�<>]/.test(s)), context);
    assert.ok(block.includes('<h3 id="quick-wheels" tabindex="-1">'+esc(heading)+'</h3><p>'+esc(tip)+'</p>'), context);
    const links = block.split('<div class="lab-grid" data-quick-wheels>')[1].split('</div>')[0];
    const anchors = [...links.matchAll(/<a href="([^"]+)" target="_blank" rel="noopener">([\s\S]*?)<\/a>/g)];
    const sets = [['food-wheel',2,12],['food-wheel',3,6],['challenge-wheel',3,12],['challenge-wheel',4,12]];
    assert.equal(anchors.length, sets.length, context+' quick wheels');
    sets.forEach(([slug, index, count], i) => {
      const path = base+slug+'/';
      const url = path+'#set-'+index;
      quick.set(url, path);
      const [, href, body] = anchors[i];
      assert.equal(href, url, context);
      const page = fs.readFileSync('.'+path+'index.html','utf8');
      const {wheel,lang:targetLang} = JSON.parse(page.match(/id="wc-data">([^<]+)</)[1]);
      assert.equal(targetLang, lang, url);
      assert.equal(wheel.slug, slug, url);
      const names = wheel.sets[index];
      assert.equal(names.length, count, url);
      const sample = names.slice(0,2).map(name => '<bdi>'+esc(name)+'</bdi>').join(' · ');
      assert.ok(body.includes('<bdi>'+esc(labels[i])+'</bdi><br><small>'+sample+'</small>'), url);
    });
  }
  assert.equal(html.split(block).length, 2, context + ' missing, stale or repeated example');
  for (const [, href] of block.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/g)) {
    assert.ok(href.startsWith(base), context + ' wrong locale ' + href);
    const path = slug === 'balanced-team-generator' && href === base + '#wheel-1-4' ? base : (quick.get(href) || href);
    const route = path.slice(base.length);
    assert.match(route, /^(?:[a-z0-9-]+\/)?$/, context);
    const target = '.' + path + 'index.html';
    assert.ok(fs.existsSync(target), context + ' missing ' + target);
    const canonical = 'https://randomly-pick.com' + path;
    assert.ok(fs.readFileSync(target, 'utf8').includes('rel="canonical" href="' + canonical + '"'), context + ' canonical ' + target);
  }
}

function checkWheel(lang, route, html) {
  const context = lang + '/' + route;
  const {shareGuide} = require('./wheel-custom');
  const guide = shareGuide(lang, route);
  assert.equal(html.split(guide).length, 2, context + ' sharing guide');
  assert.ok(guide.includes(esc(require('./wheel-design.json')[lang].note)), context + ' shared link warning');
  if (!route) return;

  const catalog = require('./wheel-catalog.json')[lang];
  const paragraphs = {
    'weighted-wheel': require('./weighted-copy.json')[lang].setup,
    'yes-no-wheel': catalog.binaryGuide[1],
    'number-wheel': catalog.numberGuide[1],
    'food-wheel': catalog.examples[0],
    'student-picker': catalog.examples[1],
    'color-wheel': catalog.examples[2],
    'country-wheel': catalog.examples[3],
    'challenge-wheel': catalog.examples[4]
  };
  const body = html.replaceAll('<bdi dir="ltr">012, 020-022</bdi>', '012, 020-022');
  const expected = [paragraphs[route]];
  if (route === 'food-wheel') expected.push(catalog.weekExample);
  for (const value of expected) {
    assert.ok(value?.trim(), context + ' missing translation');
    assert.equal(body.split('<p>' + esc(value) + '</p>').length, 2, context + ' example');
  }
  if (route === 'number-wheel') {
    assert.ok(html.includes('<bdi dir="ltr">012, 020-022</bdi>'), context + ' number direction');
  }
}

if (require.main === module) {
  const slugs = ['fair-random-draw', 'winner-records', 'balanced-team-generator',
    'which-random-tool-to-use', 'event-draw-checklist', 'classroom-random-picker', 'tournament-format'];
  let checked = 0, wheels = 0;
  for (const lang of ALL_LOCALES) {
    for (const route of ['', ...require('./wheel-routes.json'), 'weighted-wheel']) {
      const file = '.' + prefix(lang) + (route ? route + '/' : '') + 'index.html';
      checkWheel(lang, route, fs.readFileSync(file, 'utf8'));
      wheels++;
    }
    for (const slug of slugs) {
      const file = '.' + prefix(lang) + 'guides/' + slug + '/index.html';
      const html = fs.readFileSync(file, 'utf8');
      check(lang, slug, html);
      if (['fair-random-draw', 'winner-records', 'balanced-team-generator'].includes(slug)) {
        const stale = html.replace(example(lang, slug), '<section class="guide-lab" data-lab="' + slug + '">OLD</section>');
        const refreshed = require('./guide-tool-links').enhance(stale, lang, slug);
        assert.ok(refreshed === html, file + ' failed to refresh exercise without unrelated changes');
      }
      checked++;
    }
  }
  console.log('Localized guide examples and destinations checked:', {checked, wheels});
}
module.exports = {check, checkWheel};
