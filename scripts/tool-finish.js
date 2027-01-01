'use strict';

const copy = require('./tool-finish-copy.json');
const { asset, esc } = require('./event-page');
const { more, guideLinks } = require('./tool-reading');

function teamGuide(old, lang) {
  const text = id => {
    const part = old.match(new RegExp('id="'+id+'"[^>]*>([\\s\\S]*?)</'));
    if (!part) throw Error('Missing team field '+lang+' '+id);
    return part[1].trim();
  };
  const edit = old.match(/<!--tmedit-guide-->[\s\S]*?<!--\/tmedit-guide-->/)[0];
  const steps = [1,2,3,4,5,6].map(n => `<li id="howto-${n}">${text('howto-'+n)}</li>`).join('');
  const examples = ['table','slash'].map(type => `<pre><code id="example-code-${type}">${text('example-code-'+type)}</code></pre>`).join('');
  const questions = [1,2,3,4].map(n => `<details><summary id="faq${n}-q">${text('faq'+n+'-q')}</summary><p id="faq${n}-a">${text('faq'+n+'-a')}</p></details>`).join('');
  return `<section data-adsense-content="team" data-ad-after id="guide-section" class="rp-notes"><div class="rp-notes-inner">${edit}
<article><h2 id="howto-title">${text('howto-title')}</h2><ol>${steps}</ol></article>
<article><h2 id="example-title">${text('example-title')}</h2><div class="rp-samples">${examples}</div></article>
<article><h2 id="faq-title">${text('faq-title')}</h2><div>${questions}</div></article>
${guideLinks(old,lang,true)}</div></section>`;
}

function chanceGuide(old, lang, tool) {
  const raw = old.replace(/ class="[^"]*"/g,'');
  const headings = Array.from(raw.matchAll(/<h2>(.*?)<\/h2>/g), m => m[1]);
  const list = raw.match(/<[uo]l>([\s\S]*?)<\/[uo]l>/)[1].trim();
  const questions = raw.match(/<details>[\s\S]*?<\/details>/g);
  if (questions.length < 3) throw Error('Missing questions '+tool+' '+lang);
  const n = tool === 'dice' ? 3 : 1;
  if (tool === 'dice') {
    const [stats, counts, dice, notation] = copy[lang].slice(5);
    const faq = (q,a) => '<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>';
    questions[0] = faq(stats, counts);
    questions[1] = faq(dice, notation);
  }
  return `<section class="rp-notes" data-adsense-content="v2" data-ad-after><div class="rp-notes-inner">
<article><h2>${headings[0]}</h2><ol>${list}</ol></article>
<article data-tool-editorial="1" data-editorial-tool="${tool}"><h2>${esc(copy[lang][n])}</h2><p>${esc(copy[lang][n+1])}</p></article>
<article><h2>${headings[2]}</h2><div>${questions.join('')}</div></article>
${guideLinks(old,lang,false,tool==='dice'?['pairs','schedule','records','find']:['pairs','odds','find'])}</div></section>`;
}

// Run after each template has placed its controls and before structured metadata.
function finish(html){
  const comparisons=require('./tool-comparisons');
  return comparisons.apply(format(comparisons.strip(html)));
}
function format(html) {
  const lang = html.match(/<html[^>]*lang="([^"]+)/)[1].toLowerCase();
  const tool = html.match(/<body[^>]*data-rp-page="([^"]+)/)?.[1];
  html = require('./tool-directory').add(html)
    .replace(/<a id="m?nav-games"[^>]*>[^<]*<\/a>/g,'')
    .replace(/<a (?:aria-current="(?:page|location)" )?href="\/(?:[\w-]+\/)?games\/">[^<]*<\/a>/g,'');
  if (!['team-generator','coinflip','dice','party'].includes(tool) && !/class="(?:ev|seat)-app"/.test(html)) return html;
  if (!copy[lang]) throw Error('Unknown tool language '+lang);
  if (tool === 'team-generator') {
    html = html.replace(/<section [^>]*data-adsense-content="team"[^>]*>[\s\S]*?<\/section>/, old => teamGuide(old,lang))
      .replace(/(<p id="empty-body"[^>]*>)[\s\S]*?<\/p>/, (_,tag)=>tag+esc(copy[lang][0])+'</p>');
  }
  if (tool === 'coinflip' || tool === 'dice') {
    html = html.replace(/<section [^>]*data-adsense-content="v2"[^>]*>[\s\S]*?<\/section>/, old => chanceGuide(old, lang, tool));
  }
  return html.replace(/<link rel="stylesheet" href="\/assets\/css\/pick-finish\.css[^"]*">/g,'')
    .replace(/<!--chance-css-->|<\/head>/, tag => `<link rel="stylesheet" href="${asset('/assets/css/pick-finish.css')}">`+tag)
    .replace(/<!--draw-links-->(<nav class="draw-links"[\s\S]*?<\/nav>)<!--\/draw-links-->/,
      (_,nav)=>`<!--draw-links--><details class="rp-tools-more"><summary>${esc(more[lang])}</summary>${nav}</details><!--/draw-links-->`);
}

module.exports = { finish };
