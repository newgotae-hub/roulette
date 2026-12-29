/* Student picker. Absences stay in this tab and are never part of an
   exported roster, public link, saved list or analytics event. */
(() => {
  'use strict';
  const by = id => document.getElementById(id);
  // Keep the order of live tickets, including after a shuffle. A single
  // ticket removed by a draw must not reappear when someone arrives late.
  function rejoin(held, names, restoringClass) {
    if (!held) return names;
    const remaining = new Map();
    for (const name of names) remaining.set(name,(remaining.get(name)||0)+1);
    const all = [];
    let index = 0;
    for (const name of restoringClass ? held.full : held.pool) {
      if (held.away.has(name)) all.push(name);
      else if (remaining.get(name)) {
        remaining.set(name,remaining.get(name)-1);
        all.push(names[index++]);
      }
    }
    for (; index < names.length; index++) all.push(names[index]);
    return all;
  }

  window.RPWheelAttendance = ({read, change, locked, closeLabel}) => {
    const {lang, wheel} = JSON.parse(by('wc-data').textContent);
    const [label, , , present, help, , warning, empty] = wheel.attendance;
    const [, , , , , none, more, , , repeated] = JSON.parse(by('rp-copy').textContent).odds;
    const number = n => n.toLocaleString(lang);
    const node = (tag, text='') => {
      const el = document.createElement(tag);
      el.textContent = text;
      return el;
    };
    by('wc-roll-close').setAttribute('aria-label',closeLabel);
    const open = by('wc-attendance-open'), d = by('wc-attendance');
    const search = by('wc-roll-search'), list = by('wc-roll-list');
    const reset = by('wc-roll-clear'), count = by('wc-roll-count');
    const ok = by('wc-roll-apply'), hint = by('wc-roll-hint');
    let held = null;
    function sync() {
      const n = held?.away.size || 0;
      open.textContent = n ? label+' · '+number(n) : label;
      open.disabled = locked() || !(n || read().names.length);
    }
    open.hidden = false;
    open.onclick = () => {
      if (locked() || d.open) return;
      const snapshot = read(), original = held;
      const pool = rejoin(held,snapshot.names,!snapshot.before);
      if (!pool.length) return;
      const full = snapshot.before ? (held?.full || snapshot.before.names) : pool;
      const previous = held?.away || new Set();
      const away = new Set(previous);
      const entries = new Map();
      for (const name of pool) entries.set(name,(entries.get(name)||0)+1);
      const fold = s => s.normalize('NFC').toLocaleLowerCase(lang).trim();
      const names = Array.from(entries.keys());
      const numeric = names.every(s=>/^\d{1,3}$/.test(s) && entries.get(s)===1);
      list.classList.toggle('wc-roll-numbers',numeric);
      let matches, index;
      const refresh = () => {
        const active = entries.size-away.size;
        const same = away.size === previous.size && [...away].every(n=>previous.has(n));
        reset.disabled = !away.size;
        ok.disabled = !active || same;
        count.textContent = active ? present+' · '+number(active)+' / '+number(entries.size) : empty;
        hint.textContent = entries.size===pool.length ? help : warning+' '+help;
      };
      function add() {
        const stop = Math.min(index+72,matches.length);
        const rows = document.createDocumentFragment();
        while (index < stop) {
          const name = matches[index++], row = node('label'), box = node('input');
          box.type = 'checkbox'; box.checked = away.has(name);
          box.onchange = () => {
            if (box.checked) away.add(name); else away.delete(name);
            refresh();
          };
          row.append(box,node('bdi',name));
          if (entries.get(name)>1) row.append(node('small',repeated.replace('{n}',number(entries.get(name)))));
          rows.append(row);
        }
        if (index < matches.length) {
          const next = node('button',more);
          next.type='button';
          next.onclick = () => {
            const last = next.previousElementSibling;
            next.remove(); add();
            last?.nextElementSibling?.querySelector('input')?.focus();
          };
          rows.append(next);
        }
        list.append(rows);
      }
      function render() {
        const q = fold(search.value);
        matches = q ? names.filter(n=>fold(n).includes(q)) : names;
        index = 0;
        list.replaceChildren();
        if (matches.length) add();
        else {
          const p = node('p',none);
          p.setAttribute('role','status'); list.append(p);
        }
        list.scrollTop = 0;
      }
      search.value = '';
      search.oninput = render;
      reset.onclick = () => {
        away.clear(); search.value = ''; render(); refresh();
        list.querySelector('input')?.focus();
      };
      ok.onclick = () => {
        const current = read();
        if (ok.disabled || locked()) return;
        if (current.names!==snapshot.names || current.before!==snapshot.before || held!==original) {
          d.close(); return;
        }
        const eligible = name => !away.has(name);
        const active = pool.filter(eligible);
        if (!active.length) return;
        held = away.size ? {pool,full,away} : null;
        d.close();
        change(active,snapshot.before ? {names:full.filter(eligible),example:snapshot.before.example} : null);
        const spin = by('spin-button');
        spin.focus({preventScroll:true});
        spin.scrollIntoView({block:'nearest'});
      };
      d.onclose = () => {
        if (d.open) return;
        ok.onclick=reset.onclick=search.oninput=null;
        list.replaceChildren(); search.value='';
      };
      refresh(); render(); d.showModal(); d.scrollTop=0;
    };
    by('wc-roll-close').onclick = () => d.close();
    // Only the classroom calculator's two integer counts can open setup.
    // Do not read a roster, restore a result or trigger a spin from the address.
    function lesson(hash) {
      const plan=/^#class-([1-9]\d{0,4})-([1-9]\d{0,4})$/.exec(hash);
      if (!plan || Number(plan[1])>10000 || Number(plan[2])>Number(plan[1])) return;
      const roster=PickTickets.build({start:'1',end:plan[1]});
      if (!roster.error) return {names:roster.names,end:plan[1],count:Number(plan[2])};
    }
    return {
      lesson, sync, snapshot:()=>held,
      replace(value) { held=value||null; if(d.open)d.close(); },
      lock(busy) { if (busy) open.disabled=true; else sync(); }
    };
  };
})();
