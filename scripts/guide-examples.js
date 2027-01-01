const data = require('./guide-examples.json');
const {esc,prefix}=require('./event-page');
const wheels=require('./guide-wheel-links.json');
function example(locale, slug) {
  const { choose, options, odds, check, record, speakers, teams } = data[locale];
  const wrap = (heading, body, attrs = '') => `<section class="guide-lab" data-lab="${slug}"${attrs}><h2>${heading}</h2>${body}</section>`;
  const number = (label, value, max = 10000) => `<label>${label}<input type="number" inputmode="numeric" required min="1" max="${max}" value="${value}"></label>`;
  const calculator = (first, second, results) => `<div class="lab-fields">${first}${second}</div><div class="lab-output" aria-live="polite">${results.map(([label,value]) => `<div>${label}<strong>${value}</strong></div>`).join('')}</div>`;
  switch(slug) {
    case 'which-random-tool-to-use': {
      const paths=['','luckydraw/','number-wheel/','yes-no-wheel/','food-wheel/','color-wheel/','ladder/','team-generator/','coinflip/','dice/'];
      const labels=[...options.slice(0,2),...wheels[locale].slice(1),...options.slice(2)];
      const arrow=locale==='ar'?'←':'→';
      const grid = '<div class="lab-grid">'+paths.map((path,i) =>
        `<a href="${prefix(locale)}${path}">${esc(labels[i])}<span aria-hidden="true">${arrow}</span></a>`).join('')+'</div>';
      const [heading, tip, ...titles] = require('./guide-quick-wheels.json')[locale];
      const {items, dinner, guess} = require('./wheel-catalog.json')[locale];
      // Match the shared preset indices. Never copy a visitor's names or settings.
      const lists = [
        ['food-wheel/#set-2', items[2][3].split(',')],
        ['food-wheel/#set-3', dinner.choices],
        ['challenge-wheel/#set-3', guess.act],
        ['challenge-wheel/#set-4', guess.draw]
      ];
      const links = lists.map(([path, list], i) => {
        const sample = list.slice(0, 2).map(s => '<bdi>'+esc(s)+'</bdi>').join(' · ');
        return `<a href="${prefix(locale)}${path}" target="_blank" rel="noopener"><span><bdi>${esc(titles[i])}</bdi><br><small>${sample}</small></span><span aria-hidden="true">${locale==='ar'?'↖':'↗'}</span></a>`;
      }).join('');
      return wrap(choose, grid+`<h3 id="quick-wheels" tabindex="-1">${esc(heading)}</h3><p>${esc(tip)}</p><div class="lab-grid" data-quick-wheels>${links}</div>`);
    }
    case 'event-draw-checklist':
      return wrap(check[0], check.slice(1).map(line => `<label class="lab-check"><input type="checkbox"><span>${line}</span></label>`).join('') + '<output dir="ltr">0 / 5</output>');
    case 'winner-records': {
      const rows = [record.slice(1,4), ['1','A007','14:00:05'],['2','A012','14:00:22'],['3','A004','14:00:41']];
      const csv = encodeURIComponent('\uFEFF'+rows.map(row => row.join(',')).join('\r\n')+'\r\n');
      const table = rows.map((row,i) => {
        const tag = i ? 'td' : 'th';
        return '<tr>'+row.map(cell => `<${tag}><bdi>${cell}</bdi></${tag}>`).join('')+'</tr>';
      }).join('');
      const [tip, action] = require('./guide-entry-codes.json')[locale];
      return wrap(record[0], `<p>${record[4]}</p><table>${table}</table><a download="draw-example.csv" href="data:text/csv;charset=utf-8,${csv}">${record[5]} ↓</a><p>${esc(tip)}</p><a href="${prefix(locale)}">${esc(action)}</a>`);
    }
    case 'fair-random-draw': {
      const [question, answer, caption, action, left, again, keep] = require('./guide-duplicate-example.json')[locale];
      const tickets = ['A','A','B','C'];
      const one = require('./wheel-ui-copy.json')[locale].excludeTicket;
      const all = require('./wheel-exclude-name.json')[locale].replace('{n}', (2).toLocaleString(locale));
      const percent = new Intl.NumberFormat(locale, {style:'percent',maximumFractionDigits:1});
      const heads = [action,left,again].map(text => `<th scope="col">${esc(text)}</th>`).join('');
      const rows = [[keep,tickets],[one,tickets.slice(1)],[all,tickets.slice(2)]].map(([rule, list]) => {
        const chance = list.filter(t => t === 'A').length / list.length;
        return `<tr><th scope="row">${esc(rule)}</th><td><bdi dir="ltr">${list.join(', ')}</bdi></td><td><bdi>${percent.format(chance)}</bdi></td></tr>`;
      }).join('');
      const outcomes = `<table><caption>${esc(caption)}</caption><thead><tr>${heads}</tr></thead><tbody>${rows}</tbody></table>`;
      const pct = x => new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:3}).format(x);
      return wrap(odds[0], '<p>'+odds[1]+'</p>' + calculator(number(odds[2],12),number(odds[3],3),[[odds[4],pct(3/12)],[odds[5],pct(-Math.expm1(3 * Math.log1p(-1/12)))]]) +
        `<details><summary>${esc(question)}</summary><p><bdi dir="ltr">${tickets.join(', ')}</bdi></p><p>${esc(answer)}</p>${outcomes}</details>`);
    }
    case 'classroom-random-picker': {
      const plan=calculator(number(speakers[1],24),number(speakers[2],5),[[speakers[3],5],[speakers[4],4]]);
      const label=esc(wheels[locale][0]),draw=esc(require('./wheel-count-copy.json')[locale].people.drawCount);
      const link=`<a data-class-plan="${draw}" href="${prefix(locale)}student-picker/"><span>${label}</span><span data-class-preview hidden><bdi dir="ltr"></bdi> · <span></span></span><span aria-hidden="true">${locale==='ar'?'←':'→'}</span></a>`;
      const tip = require('./guide-absence.json')[locale];
      return wrap(speakers[0],plan+link+`<p>${esc(tip)}</p>`);
    }
    case 'balanced-team-generator': {
      const [heading, steps, open] = require('./guide-team-order.json')[locale];
      return wrap(teams[0], '<p>'+teams[2]+'</p>' + calculator(number(odds[2],23),number(teams[1],4,100),[[teams[0],'6 · 6 · 6 · 5']]) +
        `<details><summary>${esc(heading)}</summary><p>${esc(steps)}</p><a data-team-order href="${prefix(locale)}#wheel-1-4" target="_blank" rel="noopener">${esc(open)} · <bdi dir="ltr">1–4</bdi></a></details>`,
        ` data-sizes="${esc(require('./guide-team-sizes.json')[locale])}"`);
    }
    default: throw new Error('Unknown guide ' + slug);
  }
}
module.exports = { data, example };
