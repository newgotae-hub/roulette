(() => {
  const lab = document.querySelector('[data-lab]');
  if (!lab) return;
  const fields = [...lab.querySelectorAll('input')];
  if (!fields.length) return;
  const output = lab.querySelector('output');
  const answers = lab.querySelectorAll('strong');
  const percent = new Intl.NumberFormat(document.documentElement.lang, {style:'percent',maximumFractionDigits:3});
  function update() {
    if (output) {
      output.textContent = fields.filter(field => field.checked).length + ' / ' + fields.length;
      return;
    }
    const [n, k] = fields.map(field => field.valueAsNumber);
    if (lab.dataset.lab === 'balanced-team-generator') fields[1].max = Math.min(n || 100,100);
    if (fields.some(field => !field.validity.valid)) {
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
        answers[0].textContent = Array.from({length:k},(_,i)=> Math.floor(n/k) + Number(i<n%k)).join(' · ');
        break;
    }
  }
  lab.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  update();
})();
