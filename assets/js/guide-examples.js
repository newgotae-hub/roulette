(() => {
  const lab = document.querySelector('[data-lab]');
  if (!lab) return;
  const fields = [...lab.querySelectorAll('input')];
  if (!fields.length) return;
  const output = lab.querySelector('output');
  const answers = lab.querySelectorAll('strong');
  const percent = new Intl.NumberFormat(document.documentElement.lang, {style:'percent',maximumFractionDigits:3});
  const picker = lab.querySelector('a[data-class-plan]');
  const studentPath = picker?.getAttribute('href');
  const order = lab.querySelector('a[data-team-order]');
  const wheelPath = order?.getAttribute('href').split('#')[0];
  function teamOrder(count) {
    // Only consecutive team numbers belong in the public range link.
    const ready = Number.isInteger(count) && count >= 2 && count <= 100;
    order.closest('details').hidden = !ready;
    if (!ready) {
      order.removeAttribute('href');
      return;
    }
    order.setAttribute('href', wheelPath+'#wheel-1-'+count);
    order.querySelector('bdi').textContent = '1–'+count;
  }
  function planLesson(n, k) {
    const preview = picker.querySelector('[data-class-preview]');
    const valid = Number.isSafeInteger(n) && Number.isSafeInteger(k) && n > 0 && n <= 10000 && k > 0 && k <= 10000;
    preview.hidden = !valid;
    if (!valid) {
      picker.removeAttribute('href');
      picker.setAttribute('aria-disabled','true');
      return;
    }
    // Only two bounded counts leave the calculator. The pair list above is independent.
    const first = Math.min(n,k);
    picker.removeAttribute('aria-disabled');
    picker.setAttribute('href',studentPath+'#class-'+n+'-'+first);
    const fmt = v => v.toLocaleString(document.documentElement.lang);
    preview.firstElementChild.textContent = '1–'+n;
    preview.lastElementChild.textContent = picker.dataset.classPlan.replace('{n}',fmt(first));
  }
  function update() {
    if (output) {
      output.textContent = fields.filter(field => field.checked).length + ' / ' + fields.length;
      return;
    }
    const [n, k] = fields.map(field => field.valueAsNumber);
    if (lab.dataset.lab === 'balanced-team-generator') fields[1].max = Math.min(n || 100,100);
    const invalid = fields.some(field => !field.validity.valid);
    if (picker) planLesson(invalid ? 0 : n, k);
    if (order) teamOrder(invalid ? 0 : k);
    if (invalid) {
      answers.forEach(answer => answer.textContent = '—');
      return;
    }
    switch (lab.dataset.lab) {
      case 'fair-random-draw':
        answers[0].textContent = k <= n ? percent.format(k/n) : '—';
        answers[1].textContent = percent.format(-Math.expm1(k * Math.log1p(-1/n)));
        break;
      case 'classroom-random-picker':
        answers[0].textContent = Math.ceil(n/k);
        answers[1].textContent = (n-1)%k+1;
        break;
      case 'balanced-team-generator':
        if (k <= 10 || !lab.dataset.sizes) {
          answers[0].textContent = Array.from({length:k},(_,i)=> Math.floor(n/k) + Number(i<n%k)).join(' · ');
          break;
        }
        // The larger teams come first, just as in the short list.
        const size = Math.floor(n/k), extra = n%k;
        const group = (people, count) => lab.dataset.sizes
          .replace('{size}', people).replace('{count}', count);
        answers[0].textContent = [extra && group(size+1, extra), group(size, k-extra)]
          .filter(Boolean).join(' · ');
        break;
    }
  }
  lab.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  update();
})();
