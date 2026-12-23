// Run Tailwind 3.4.17 at the repository root. See RENEWAL_2026-12-23.md.
const root = process.cwd().replace(/\\/g, '/');
const locales = '{en,ar,ja,zh-tw,zh-cn,es,it,fr,de,pt-br,vi,th,hi,nl,id,tr,ru}';
const tools = '{ladder,team-generator,luckydraw,dice,coinflip}';
module.exports = {
  content: [
    root + '/index.html',
    root + '/' + locales + '/index.html',
    root + '/' + tools + '/index.html',
    root + '/' + locales + '/' + tools + '/index.html',
    root + '/assets/js/{lotto,ladder,team-generator,randomness-note,i18n,utils,shortcut,pick-*,random}.js',
  ],
  safelist: [
    'hidden', 'md:hidden', 'lg:hidden', 'md:block', 'lg:block', 'text-green-600',
    'text-red-500', 'bg-slate-50', 'border-slate-200', 'text-slate-400',
    'bg-slate-900', 'text-white', 'text-slate-900', 'border-slate-900', 'bg-white',
    'bg-slate-100', 'text-emerald-600', 'text-emerald-700', 'border-emerald-200',
    'bg-emerald-50', 'hover:bg-slate-100', 'opacity-50', 'cursor-not-allowed',
  ],
  theme: {
    extend: {
      fontFamily: { sans: ['"Pretendard Variable"', 'system-ui', 'sans-serif'] },
    },
  },
};
