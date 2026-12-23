(() => {
  // Resolve shared ?lang links through this page's own alternate URLs.
  const url=new URL(location.href),requested=url.searchParams.get('lang')?.toLowerCase();
  if(requested&&/^https?:$/.test(url.protocol)){
    const alternate=Array.from(document.querySelectorAll('link[rel=alternate][hreflang]')).find(a=>a.hreflang===requested&&requested!=='x-default');
    if(alternate){
      url.pathname=new URL(alternate.href).pathname;url.searchParams.delete('lang');
      if(url.pathname!==location.pathname){location.replace(url.href);return}
      history.replaceState(history.state,'',url.href);
    }
  }
  const language = document.querySelector('.pg-language');
  if (language) {
    const button = language.querySelector('summary');
    const close = e => { if (!language.contains(e.target)) language.open = false; };
    document.addEventListener('click', close);
    document.addEventListener('focusin', close);
    language.addEventListener('click', e => {
      const link = e.target.closest('a[hreflang]');
      if (link) {
        try { localStorage.setItem('rlt-lang', link.hreflang); } catch {}
      }
    });
    language.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Escape') { language.open = false; button.focus(); }
    });
  }
  const gallery = document.querySelector('.pg-library');
  if (!gallery) return;
  const tabs = document.querySelector('.pg-tabs');
  const buttons = [...tabs.querySelectorAll('[data-group]')];
  const count = document.getElementById('pg-count');
  const random = document.getElementById('pg-random');
  const games = [...gallery.querySelectorAll('.pg-game')];
  const lang = document.documentElement.lang;
  const filter = (group) => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.group === group)));
    games.forEach(a => { a.hidden = group !== 'all' && group !== a.dataset.group; });
    const n = games.filter(a => !a.hidden).length;
    count.textContent = lang === 'ko' ? n + '개 게임' : lang === 'en' ? n + ' games' : n + ' / ' + games.length;
    gallery.classList.toggle('pg-filtered', group !== 'all');
  };
  buttons.forEach(b => b.addEventListener('click', () => filter(b.dataset.group)));
  random.addEventListener('click', () => {
    const pool = games.filter(a => !a.hidden);
    location.assign(pool[Math.floor(Math.random() * pool.length)].href);
  });
  filter('all');
  tabs.hidden = false;
  random.hidden = false;
})();
