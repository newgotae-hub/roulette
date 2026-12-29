const data = require('./guide-examples.json');
const {esc,prefix}=require('./event-page');
const wheels=require('./guide-wheel-links.json');
function example(locale, slug) {
  const { choose, options, odds, check, record, speakers, teams } = data[locale];
  const wrap = (heading, body) => `<section class="guide-lab" data-lab="${slug}"><h2>${heading}</h2>${body}</section>`;
  const number = (label, value, max = 10000) => `<label>${label}<input type="number" inputmode="numeric" required min="1" max="${max}" value="${value}"></label>`;
  const calculator = (first, second, results) => `<div class="lab-fields">${first}${second}</div><div class="lab-output" aria-live="polite">${results.map(([label,value]) => `<div>${label}<strong>${value}</strong></div>`).join('')}</div>`;
  switch(slug) {
    case 'which-random-tool-to-use': {
      const paths=['','luckydraw/','number-wheel/','yes-no-wheel/','ladder/','team-generator/','coinflip/','dice/'];
      const labels=[...options.slice(0,2),...wheels[locale].slice(1),...options.slice(2)];
      const arrow=locale==='ar'?'←':'→';
      return wrap(choose, '<div class="lab-grid">'+paths.map((path,i) =>
        `<a href="${prefix(locale)}${path}">${esc(labels[i])}<span aria-hidden="true">${arrow}</span></a>`).join('')+'</div>');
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
      return wrap(record[0], `<p>${record[4]}</p><table>${table}</table><a download="draw-example.csv" href="data:text/csv;charset=utf-8,${csv}">${record[5]} ↓</a>`);
    }
    case 'fair-random-draw': {
      const pct = x => new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2}).format(x);
      return wrap(odds[0], '<p>'+odds[1]+'</p>' + calculator(number(odds[2],12),number(odds[3],3),[[odds[4],pct(3/12)],[odds[5],pct(1-(11/12)**3)]]));
    }
    case 'classroom-random-picker': {
      const plan=calculator(number(speakers[1],24),number(speakers[2],5),[[speakers[3],5],[speakers[4],4]]);
      const label=esc(wheels[locale][0]),draw=esc(require('./wheel-count-copy.json')[locale].people.drawCount);
      const link=`<a data-class-plan="${draw}" href="${prefix(locale)}student-picker/"><span>${label}</span><span data-class-preview hidden><bdi dir="ltr"></bdi> · <span></span></span><span aria-hidden="true">${locale==='ar'?'←':'→'}</span></a>`;
      return wrap(speakers[0],plan+link);
    }
    case 'balanced-team-generator':
      return wrap(teams[0], '<p>'+teams[2]+'</p>' + calculator(number(odds[2],23),number(teams[1],4,100),[[teams[0],'6 · 6 · 6 · 5']]));
    default: throw new Error('Unknown guide ' + slug);
  }
}
module.exports = { data, example };
