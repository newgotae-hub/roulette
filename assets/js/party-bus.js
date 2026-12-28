/* Last Bus. Each rider claims the next available award at the bus gate. */
(() => {
  'use strict';
  window.PartyGames = window.PartyGames || {};
  window.PartyGames.bus = ({entries, capacities, count, teams, lang, seed}) => {
    const ink = '#202d4a', cream = '#fffdf4', yellow = '#ffcf42', coral = '#ff6461';
    const navy = '#28466b', tau = Math.PI * 2;
    const ko = lang === 'ko', n = entries.length;
    const tr = window.partyT || (word => word);
    const clamp = x => Math.min(1, Math.max(0, x));
    const smooth = x => (x = clamp(x), x * x * (3 - 2 * x));
    const lerp = (a, b, f) => a + (b - a) * f;
    let s = (seed | 0) || 184541;
    const random = () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296);
    const radius = n <= 8 ? 16 : n <= 12 ? 15 : n <= 20 ? 14 : n <= 36 ? 12 : 9;
    const rows = n <= 12 ? 1 : n <= 30 ? 2 : 3;
    const cols = Math.ceil(n / rows);
    const startY = rows === 1 ? 103 : rows === 2 ? 78 : 71;
    const spacing = rows === 2 ? 43 : 27;
    const platform = startY + (rows - 1) * spacing + radius + 2;
    const field = [
      [176, [118, 212, 306, 400, 494, 588, 682]],
      [235, [165, 259, 353, 447, 541, 635]],
      [300, [116, 210, 306, 400, 494, 590, 684]],
      [362, [259, 541]]
    ];
    const pegs = field.map(([y, xs], row) => xs.map((x, i) => {
      const rotor = row === 2 && (x === 210 || x === 590);
      const star = (row === 0 && (i === 1 || i === 5)) || (row === 2 && i === 3);
      return {x, y:row===2&&i===3?280:y, row, rotor, star, r: rotor ? 15 : star ? 19 : 9};
    }));
    const balls = entries.map((entry,idx)=>{
      const line = Math.floor(idx / cols), last = line === rows - 1;
      const inRow = last ? n - line * cols : cols;
      const span = Math.min(680, (inRow - 1) * 155);
      const x = inRow === 1 ? 400 : 400 - span / 2 + span * (idx % cols) / (inRow - 1);
      const y = startY + line * spacing;
      return {entry,idx,x,y,r:radius};
    });
    const sim=PartyPhysics.drop({entries,seed,count,capacities,bodies:balls,pegs:pegs.flat(),rotors:pegs.flat().filter(p=>p.rotor)});
    const riders=sim.arrivals;
    const sparks = Array.from({length: 42}, (_, i) => ({
      dx: (random() - .5) * 520, dy: 175 + random() * 235, spin: random() * 16,
      lag: random() * .19, color: [yellow, coral, '#765bff', '#22caaa', '#ff8aba'][i % 5]
    }));

    let c;
    const path = (fill, stroke = ink, weight = 3) => {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke && weight) { c.lineWidth = weight; c.strokeStyle = stroke; c.stroke(); }
    };
    const rect = (x, y, w, h, r, fill, stroke = ink, weight = 3) => {
      c.beginPath(); c.roundRect(x, y, w, h, r); path(fill, stroke, weight);
    };
    const oval = (x, y, rx, ry, fill, stroke = ink, weight = 3) => {
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, tau); path(fill, stroke, weight);
    };
    const disc = (x, y, r, fill, stroke = ink, weight = 3) => oval(x, y, r, r, fill, stroke, weight);
    const poly = (pts, fill, stroke = ink, weight = 3) => {
      c.beginPath(); c.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
      if (fill) c.closePath();
      path(fill, stroke, weight);
    };
    const line = (x, y, x2, y2, color, w) => poly([x, y, x2, y2], null, color, w);
    const font = (size, w = 800) => {
      c.font = w + ' ' + size + 'px "Pretendard Variable", Pretendard, system-ui, sans-serif';
    };
    const label = (txt, x, y, size, color = ink, width = 750) => {
      font(size); c.fillStyle = color; c.fillText(txt, x, y, width);
    };
    const clipName = (txt, len) => {
      const letters = Array.from(txt);
      return letters.length > len ? letters.slice(0, len - 1).join('') + '…' : txt;
    };
    function star(x, y, r, fill, edge = ink, weight = 2, tips = 5) {
      const pts = [];
      for (let i = 0; i < tips * 2; i++) {
        const a = i * Math.PI / tips - Math.PI / 2, rr = i % 2 ? r * .52 : r;
        pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      poly(pts, fill, edge, weight);
    }
    function cloud(x, y, scale) {
      c.save(); c.translate(x, y); c.scale(scale, scale);
      c.beginPath(); c.moveTo(-77, 16);
      c.bezierCurveTo(-100, 16, -95, -19, -70, -15);
      c.bezierCurveTo(-64, -41, -39, -48, -24, -34);
      c.bezierCurveTo(-8, -92, 60, -59, 51, -15);
      c.bezierCurveTo(85, -21, 94, 16, 72, 16); c.closePath();
      path('#fffdf7', null);
      rect(-37, 25, 62, 6, 3, '#ffffffcc', null);
      c.restore();
    }
    function trees(x, y, size) {
      c.save(); c.translate(x, y); c.scale(size, size);
      rect(-4, -40, 8, 46, 3, '#865754', '#3e6374', 2);
      oval(0, -45, 22, 35, '#45bb8c', '#337f77', 2.5);
      line(-7, -61, -11, -48, '#98e5ac', 5);
      c.restore();
    }
    function scenery(t) {
      const sky = c.createLinearGradient(0, 0, 0, 485);
      sky.addColorStop(0, '#70c9ff'); sky.addColorStop(.61, '#b8e9ff'); sky.addColorStop(1, '#f5f6cd');
      c.fillStyle = sky; c.fillRect(0, 0, 800, 640);
      c.save(); c.translate(691, 40); c.scale(.72, .72);
      for (let i = 0; i < 12; i++) {
        c.rotate(tau / 12); line(0, -43, 0, -51 - 2 * Math.sin(t * 3 + i), '#fff4a6', 6);
      }
      disc(0, 0, 34, '#ffda53', '#fff8cc', 5);
      disc(-10, -2, 2.5, navy, null); disc(10, -2, 2.5, navy, null);
      c.beginPath(); c.arc(0, 1, 7, .3, Math.PI - .3); path(null, navy, 2.5);
      c.restore();
      cloud(47 + 1.9 * t, 69, .86); cloud(205 + t * 1.6, 38, .41);
      cloud(640 - t * 1.7, 123, .55); cloud(796 - 1.7 * t, 201, 1.04);
      cloud(136 + t * 2, 266, .57); cloud(501 + 1.6 * t, 291, .47);
      for (let i = 0; i < 3; i++) {
        const x = 527 + i * 21 - 2 * t, y = 38 + Math.sin(i * 2) * 7;
        poly([x - 6, y, x, y + 4, x + 7, y - 1], null, '#4082ae', 2.3);
      }
      for (const [x, y, w, h] of [[41, 483, 231, 180], [242, 488, 212, 121],
        [506, 477, 201, 132], [790, 463, 209, 168]]) {
        oval(x, y, w, h, '#76cad1', '#aeeadf', 7);
      }
      for (let i = 0; i < 15; i++) {
        const x = i * 61 - 25;
        const y = 410 + 28 * Math.sin(i * 5.4);
        rect(x, y, 54, 92, 4, ['#fffbde', '#ffbda5', '#dbf4ff'][i % 3], '#72a5ae', 2);
        poly([x - 5, y, x + 26, y - 21, x + 59, y], ['#4499bc', '#ec8276'][i % 2], '#658e9f', 2);
        for (let j = 0; j < 3; j++) rect(x + 6 + j * 15, y + 10, 8, 11, 1, '#76b2c4', null);
      }
      oval(64, 539, 303, 129, '#82da9d', '#58b597', 3);
      oval(691, 531, 340, 132, '#76d59c', '#58b597', 3);
      for (const [x, y, a] of [[27, 497, 1.28], [64, 504, .96], [179, 504, .91],
        [737, 496, 1.22], [778, 496, .87], [685, 508, .94]]) trees(x, y, a);
      rect(0, 484, 800, 77, 0, '#9dde80', '#4fa985', 3);
      for (let i = 0; i < 29; i++) {
        const x = 12 + i * 28, y = 495 + 20 * (Math.sin(i * 197) * .5 + .5);
        poly([x - 4, y, x, y + 4, x + 4, y], null, '#55ad68', 2.7);
        if (i % 3 === 0) disc(x + 12, y + 8, 4, '#ffdd63', cream, 2);
      }
      rect(0, 533, 800, 33, 0, '#ffedc1', ink, 3);
      for (let i = 0; i < 16; i++) {
        rect(i * 52, 549, 52, 16, 0, i % 2 ? cream : '#ee7774', ink, 2);
        line(i * 52, 536, i * 52 - 5, 546, '#d4be97', 2);
      }
      rect(0, 566, 800, 75, 0, '#516280', ink, 3);
      for (let i = 0; i < 9; i++) rect(i * 96 - 5, 616, 56, 7, 3, '#f2f2d7', null);
      // A roadside stop marker with a miniature bus pictogram.
      rect(87, 460, 10, 78, 4, '#f9edca', ink, 3);
      rect(67, 532, 50, 9, 4, '#8a9eb3');
      rect(53, 413, 78, 78, 12, cream, ink, 4);
      rect(58, 418, 68, 43, 8, '#246dc8', null);
      rect(76, 424, 32, 30, 6, cream, null);
      rect(80, 428, 24, 13, 2, '#246dc8', null);
      for (const x of [82, 102]) {
        disc(x, 448, 2.5, '#246dc8', null); line(x, 451, x, 455, cream, 5);
      }
      label(ko ? '막차' : tr('BUS'), 92, 475, 18, ink, 56);
    }
    function rail(x1, y1, x2, y2, color, chevrons = false) {
      const dx = x2 - x1, dy = y2 - y1, size = Math.hypot(dx, dy);
      c.save(); c.translate(x1, y1); c.rotate(Math.atan2(dy, dx));
      rect(-10, -7, size + 20, 21, 10, '#394f77', ink, 3);
      rect(-10, -11, size + 20, 19, 9, color, ink, 3);
      if (chevrons) {
        for (let p = 25; p < size - 17; p += 25) poly([p, -6, p + 6, -1, p, 4], null, '#ffffffda', 4);
      } else {
        line(7, -6, size - 7, -6, '#fff7bc', 3);
      }
      for (const p of [0, size]) disc(p, -1.5, 4.2, cream, ink, 1.8);
      c.restore();
    }
    function rotor(x, y, angle) {
      c.save(); c.translate(x, y); c.rotate(angle);
      for (let i = 0; i < 3; i++) {
        c.rotate(tau / 3);
        rect(3, -10, 49, 21, 10, '#ea694f', ink, 3);
        rect(5, -12, 48, 18, 9, coral, ink, 2.6);
        line(20, -7, 40, -7, '#ffbda0', 3);
        disc(44, -2, 3.5, cream, null);
      }
      disc(0, 0, 16, yellow, ink, 3);
      disc(0, 0, 7, cream, ink, 2.5);
      c.restore();
    }
    function course(t, closed) {
      for (const dir of [1, -1]) {
        c.save(); if (dir === -1) { c.translate(800, 0); c.scale(-1, 1); }
        if(t<=8)rail(34, 164, 86, 224, '#ffbb38');
        rail(38, 364, 366, 454, '#21bfa4', true);
        rect(357, 454, 18, 52, 6, '#e3f5ff', ink, 3);
        for (let j = 0; j < 4; j++) rect(358, 459 + j * 10, 16, 6, 0, '#567c9d', null);
        disc(366, 454, 11, closed ? coral : '#43ed8a', ink, 3);
        disc(363, 451, 3, cream, null);
        c.restore();
      }
      for (const row of pegs) for (const p of row) {
        if(t>=13)continue; const pulse = Math.max(0,1-(t-(p.hit??-2))/.22);
        const {x, y, r} = p;
        if (pulse) {
          c.save(); c.globalAlpha = pulse;
          disc(x, y, r + (1 - pulse) * 21, null, cream, 4);
          c.restore();
        }
        if (p.rotor) { rotor(x, y, p.angle??.47); continue; }
        disc(x, y + 3, r, '#43638c', ink, 2.7);
        disc(x, y - pulse * 3, r, p.star ? '#ffbf32' : pulse ? coral : cream, ink, 2.7);
        if (p.star) star(x, y - 1, r * .73, '#fff6a0', '#9c5b19', 1.8);
        else disc(x, y, 4.3, pulse ? cream : '#79b9ef', null);
      }
      const wheel=sim.paddle;
      c.save();c.translate(wheel.x,wheel.y);c.rotate(wheel.angle);
      disc(0,0,32,null,ink,7);disc(0,0,32,null,yellow,3.5);
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);
        rect(0,-6,43,12,5,yellow,ink,3);
        rect(30,-8,16,16,5,"#21dace",ink,3);
        line(34,-4,41,-4,cream,2);
      }
      disc(0,0,13,coral,ink,3);disc(0,0,6,cream,ink,2.5);
      c.restore();
      if (closed) {
        rect(359, 460, 82, 15, 5, coral);
        for (let i = 0; i < 4; i++) poly([364 + 19 * i, 472, 370 + 19 * i, 463], null, cream, 6);
      } else {
        for (let k = 0; k < 2; k++) {
          const y = 450 + k * 11 + Math.sin(t * 5) * 2;
          poly([390, y, 400, y + 6, 410, y], null, ink, 4);
        }
      }
      const opening = 1 - smooth((t - .08) / .36);
      if (opening > 0) {
        const len = 356 * opening;
        for (const x of [37, 763 - len]) {
          rect(x, platform, len, 13, 6, '#48658a', ink, 2.8);
          rect(x, platform, len, 5, 2, '#c6e5f5', null);
          for (let i = 10; i + 7 < len; i += 15) line(x + i, platform + 7, x + i + 3, platform + 10, cream, 2);
        }
      }
    }
    function face(x, y, r, color, surprised, outline = 2.7) {
      disc(x, y, r, color, ink, outline);
      c.beginPath(); c.arc(x, y, r * .78, .34, Math.PI - .34); path(null, '#24244429', r * .22);
      oval(x - r * .39, y - r * .57, r * .23, r * .12, '#ffffffcc', null);
      for (const d of [-1, 1]) {
        oval(x + r * .29 * d, y - r * .03, r * .085, r * .144, '#151f38', null);
        if (r > 15) oval(x + r * .51 * d, y + r * .19, r * .14, r * .075, '#ff767a', null);
      }
      if (surprised) disc(x, y + r * .24, r * .115, ink, null);
      else {
        c.beginPath(); c.arc(x, y + r * .11, r * .165, .25, Math.PI - .25);
        path(null, ink, Math.max(1.3, r * .095));
      }
    }
    function wheel(x, y, spin) {
      disc(x, y, 23, '#283347', '#16213b', 4);
      disc(x, y, 13, '#c6deed', ink, 3);
      for (let i = 0; i < 4; i++) {
        const a = i * tau / 4 + spin;
        disc(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 2, '#627c99', null);
      }
      disc(x, y, 3.8, cream, ink, 1.7);
    }
    function bus(t, boarded) {
      const leaving = smooth((t - (sim.closedAt+.31)) / 1.32);
      const travel = leaving * 107;
      const impact = boarded ? Math.sin(clamp((t - riders[boarded - 1].time) / .33) * Math.PI) : 0;
      c.save();
      c.translate(travel, 0);
      oval(391, 599, 245, 13, '#23355466', null);
      if (leaving > .07) {
        for (let i = 0; i < 4; i++) {
          const a = (leaving * 2 + i / 4) % 1;
          c.save(); c.globalAlpha = (1 - a) * .9;
          disc(164 - 98 * a, 576 - a * 20, 6 + a * 16, cream, null); c.restore();
        }
      }
      c.save(); c.translate(0, impact * 3 + (leaving ? Math.sin(t * 25) * 1.8 : 0));
      rect(154, 486, 478, 97, 23, '#ffbd31', ink, 4);
      rect(161, 491, 461, 16, 8, '#ffdc64', null);
      rect(153, 554, 476, 18, 5, '#ff8450', ink, 2.3);
      line(161, 560, 618, 560, '#fff1bd', 3);
      rect(167, 497, 341, 55, 10, '#264564', ink, 3);
      const capacity = Math.min(7, count);
      const start = Math.max(0, boarded - capacity);
      const space = 333 / capacity;
      for (let i = 0; i < capacity; i++) {
        const x = 171 + (i + .5) * space;
        rect(x - space / 2 + 1.5, 501, space - 3, 47, 6, '#b8eaff', ink, 1.9);
        if (i < boarded) {
          const rider = riders[start + i];
          const hop = Math.sin(clamp((t - rider.time) / .4) * Math.PI) * 5;
          face(x, 518 - hop, 14, rider.entry.color, false, 2.2);
          label(clipName(rider.entry.name, space > 80 ? 9 : 5), x, 540, 13, ink, space - 8);
        } else {
          const sw = Math.min(34, space * .55);
          rect(x - sw / 2, 514, sw, 27, 6, '#628bc3', '#345a89', 2);
          rect(x - sw / 2 - 3, 536, sw + 6, 9, 4, '#4975ad', '#345a89', 2);
          line(x - 7, 524, x + 7, 524, '#bedcff', 3);
        }
      }
      rect(515, 497, 45, 78, 5, '#456784', ink, 3);
      for (const x of [519, 539]) rect(x, 502, 17, 50, 3, '#bcf2ff', ink, 1.9);
      line(538, 499, 538, 574, ink, 2.4);
      rect(568, 497, 56, 55, 10, '#a7e4fc', ink, 3);
      // A bear driver, ears, cap and steering wheel.
      for (const x of [580, 603]) disc(x, 516, 5.6, '#a76a44', ink, 2);
      disc(592, 529, 15, '#d99157', ink, 2.4);
      oval(595, 534, 8, 6, '#ffe3a7', null);
      for (const x of [587, 599]) disc(x, 526, 1.9, ink, null);
      oval(595, 532, 2.8, 2, ink, null);
      rect(580, 508, 24, 9, 4, '#4b71dc', ink, 2);
      line(584, 517, 609, 517, ink, 3.4);
      line(607, 544, 617, 531, ink, 4);
      rect(632, 512, 11, 21, 5, yellow, ink, 3); line(624, 512, 638, 512, ink, 3);
      rect(142, 570, 49, 13, 5, cream, ink, 3);
      rect(584, 570, 55, 13, 5, cream, ink, 3);
      rect(607, 556, 19, 10, 4, '#fffcbe', ink, 2.4);
      rect(158, 551, 12, 13, 4, coral, ink, 2.4);
      rect(298, 554, 111, 25, 7, ink, ink, 2);
      label(tr('BUS') + '  ' + boarded + ' / ' + count, 353, 567, 16, '#fff393', 98);
      for (const x of [276, 430]) star(x, 567, 10, '#ffe46a');
      c.restore();
      wheel(232, 581, travel / 23); wheel(489, 581, travel / 23);
      c.restore();
    }
    function ball(rider, t, finalApproach, boarded) {
      if(isFinite(rider.arrival))return;
      const {x,y,vx,vy,entry}=rider, squash=.6*Math.max(0,1-(t-rider.hit)*8);
      const r=radius,opacity=1-smooth((t-sim.closedAt)/.52);
      const hero=t-(rider.blast??-2)<.28;
      const ready=t<=.45; c.save();c.globalAlpha=opacity;if(hero){
        disc(x, y, r + 10 + Math.sin(t * 8) * 2, '#ffec7366', '#fffcd8', 3);
        for (let j = 0; j < 4; j++) {
          const a = t * 2 + j * Math.PI / 2;
          star(x + Math.cos(a) * 36, y + Math.sin(a) * 36, 7, '#ffe561', cream, 1.5, 4);
        }
      }
      if (!ready && t < sim.closedAt && !hero) {
        const len = Math.hypot(vx, vy) || 1;
        const boost = Math.min(25, len / 9);
        line(x, y, x - vx / len * boost, y - vy / len * boost, '#ffffffa6', r * .8);
      }
      c.save(); c.translate(x, y); c.rotate(vx * .0012);
      c.scale(1 + squash * .2, 1 - squash * .2);
      face(0, 0, r, entry.color, !ready && vy > 110, r > 13 ? 2.7 : 2);
      c.restore();
      const showName = hero || n <= 12 || (!ready && n <= 20) || (n > 20 && y > 370 && Math.abs(x-400)<66);
      if (showName) {
        const size = hero ? 20 : n <= 10 ? 16 : 14;
        const text = clipName(entry.name, hero ? 14 : n <= 8 ? 8 : 5);
        font(size);
        const maxWidth = hero ? 185 : ready ? Math.min(118, (n <= 12 ? 680 / (n - 1) : 60) - 4) : 95;
        const w = Math.min(maxWidth, Math.max(32, c.measureText(text).width + 13));
        const xx = Math.max(w / 2 + 4, Math.min(796 - w / 2, x)), yy = y - r - (hero ? 22 : 15);
        rect(xx - w / 2, yy - size * .71, w, size * 1.42, 7, hero ? yellow : cream, ink, 1.8);
        label(text, xx, yy + .6, size, ink, w - 8);
      } else if (ready) {
        const txt = clipName(entry.name, 5);
        const size = n <= 25 ? 12 : 10;
        font(size); c.lineWidth = 3; c.strokeStyle = cream;
        c.strokeText(txt, x, y - r - 4, 680 / cols);
        c.fillStyle = ink; c.fillText(txt, x, y - r - 4, 680 / cols);
      }
      c.restore();
    }
    function sign(t, boarded, finalApproach) {
      const winner = boarded ? riders[boarded - 1] : null;
      const recent = winner && t - winner.time < .86;
      let txt = (ko ? '남은 자리' : tr('Seats left')) + '  ' + (count - boarded);
      if (boarded === count) txt = ko ? '탑승 완료!' : tr('All aboard!');
      if (recent || (boarded === count && count === 1)) {
        txt = clipName(teams[winner.lane],6)+' · '+clipName(winner.entry.name,7);
      } else if (finalApproach) txt = ko ? '마지막 한 자리!' : tr('Last seat!');
      const hot = finalApproach || boarded === count;
      const expand = smooth((t - 1.2) / .45);
      const width = lerp(n > 12 ? 184 : 216, 220, expand);
      const h = lerp(n > 12 ? 30 : 36, 43, expand), x = 400 - width / 2;
      for (const a of [x + 27, 800 - x - 27]) line(a, 0, a, 14, ink, 4);
      rect(x, 11, width, h, 13, '#38496c', ink, 3);
      rect(x, 7, width, h, 13, hot ? '#ffcd3b' : ink, ink, 3);
      for (const a of [x + 12, 800 - x - 12]) {
        disc(a, h / 2 + 7, 3.5, hot ? ink : '#ffdf5e', null);
      }
      label(txt, 400, h / 2 + 8, h > 40 ? 22 : 19, hot ? ink : cream, width - 42);
    }
    function celebration(t) {
      for (const part of sparks) {
        const a = (t - sim.closedAt - part.lag) / 1.48;
        if (a < 0 || a > 1) continue;
        c.save(); c.globalAlpha = 1 - smooth((a - .56) / .44);
        c.translate(400 + part.dx * a * 1.6, 485 - part.dy * a * 2.5 + 885 * a * a);
        c.rotate(part.spin * a);
        rect(-4, -7, 8, 14, 2, part.color, ink, 1.2);
        c.restore();
      }
    }
    sim.draw=ctx=>{c=ctx; const t=sim.time,boarded=riders.length,finalApproach=boarded===count-1&&t>1.2;
        c.save();
        c.lineJoin = 'round'; c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
        scenery(t);
        course(t, boarded === count);
        bus(t, boarded);
      for(const ballBody of balls)ball(ballBody,t,finalApproach,boarded);
      if(t>=sim.closedAt)celebration(t);
        sign(t, boarded, finalApproach);
        c.restore();
      }
    return sim;
  };
})();
