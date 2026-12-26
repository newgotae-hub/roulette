'use strict';
// The production-only shared loader runs after language resolution. Keep legacy
// static tag fragments out of the page, including during offline tests.
function guard(html){
  let page=html
    .replace(/<!--\s*Google Tag Manager(?: \(noscript\))?\s*-->[\s\S]*?<!--\s*End Google Tag Manager(?: \(noscript\))?\s*-->/gi,'')
    .replace(/<noscript>\s*<iframe src="https:\/\/www\.googletagmanager\.com\/ns\.html[^"]*"[^>]*><\/iframe>\s*<\/noscript>/g,'')
    .replace(/<script>\s*if \(!window\.__TEAM_GENERATOR_LOCAL_QA__\) \{\s*\(function\(w,d,s,l,i\)\{[^<]*?GTM-P4JDC9CR[^<]*?<\/script>/g,'')
    .replace(/<!-- Google tag \(gtag\.js\) -->\s*/g,'')
    .replace(/<script[^>]*src="https:\/\/www\.googletagmanager\.com\/gtag\/js[^"]*"><\/script>\s*/g,'')
    .replace(/<script>\s*window\.dataLayer = window\.dataLayer \|\| \[\];\s*function gtag\(\)[^<]*?gtag\('config', 'G-9415RVEK2W'\);\s*<\/script>/g,'')
    .replace(/<link [^>]*?href="https:\/\/(?:www\.googletagmanager\.com|www\.google-analytics\.com|www\.clarity\.ms)"[^>]*>/g,'')
    .replace(/<body\b(?![^>]*\bdata-clarity-mask=)/,'<body data-clarity-mask="true"')
    .replace(/^[ \t]+$/gm,'');
  if(/G-9415RVEK2W|GTM-P4JDC9CR|googletagmanager\.com\/(?:gtag|gtm\.js|ns\.html)/.test(page)){
    const pos=page.search(/G-9415RVEK2W|GTM-P4JDC9CR|googletagmanager\.com\/(?:gtag|gtm\.js|ns\.html)/);
    throw Error('Legacy tag markup encountered: '+page.slice(pos-55,pos+46));
  }
  return page;
}
module.exports={guard};
