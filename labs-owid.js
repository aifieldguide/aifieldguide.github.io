/* Lab: AI in the world by the numbers, from Our World in Data (data-owid.js). Real figures, three views. */
'use strict';

LABS.push(function worldNumbersLab() {
  const L = lab('lab-worldnum', 'AI in the world, by the numbers', 'Switch views, tap the bars and lines'); if (!L || !window.OWID) return;
  const O = window.OWID, BIG = ['India', 'China', 'United States', 'Indonesia', 'Pakistan', 'Nigeria', 'Brazil', 'Bangladesh', 'Mexico', 'Japan', 'Germany', 'United Kingdom'];
  const COLS = ['#5ee7ff', '#ffb454', '#62f0a8', '#ff5f8f', '#c792ff', '#8fb3ff'];
  let view = 'use', pick = 'top', sel = null, spots = [];
  const off = new Set();
  const stage = h('div', { style: 'width:100%' }); L.stage.append(stage);
  const ctl = h('div'), note = h('div', { class: 'note' }), src = h('div', { class: 'small' });
  seg(L.side, 'Show', [['use', 'Who uses it'], ['inv', 'The money'], ['adopt', 'Companies']], view, v => { view = v; sel = null; off.clear(); build(); });
  L.side.append(ctl, note, src);
  function rowsUse() { const U = O.use; return pick === 'top' ? U.slice(0, 12) : pick === 'low' ? U.slice(-12).reverse() : BIG.map(n => U.find(r => r[0] === n)).filter(Boolean).sort((a, b) => b[2] - a[2]); }
  function build() { stage.innerHTML = ''; ctl.innerHTML = '';
    if (view === 'use') { seg(ctl, 'Countries', [['top', 'Highest'], ['big', 'Most populous'], ['low', 'Lowest']], pick, v => { pick = v; sel = null; build(); });
      const rows = rowsUse(); stage.append(h('div', { class: 'lbl', style: 'margin-bottom:10px' }, 'Share of 15–64 year-olds who used a generative AI app, March 2026'));
      const max = Math.max(...O.use.map(r => r[2]));
      for (const r of rows) { const on = sel === r[0], b = h('button', { type: 'button', style: 'display:grid;grid-template-columns:minmax(90px,150px) 1fr 52px;align-items:center;gap:10px;width:100%;background:none;border:0;padding:4px 0;color:inherit;cursor:pointer;text-align:left;font:inherit' },
          h('span', { style: `font-size:13.5px;color:${on ? '#fff' : '#cfd6e4'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis` }, r[0]),
          h('span', { style: 'position:relative;height:16px;border-radius:8px;background:rgba(255,255,255,.04);overflow:hidden' },
            h('i', { style: `position:absolute;left:0;top:0;bottom:0;width:${r[2] / max * 100}%;border-radius:8px;background:${on ? '#ffb454' : 'rgba(94,231,255,.75)'};transition:width .6s` }),
            r[1] >= 0 ? h('i', { style: `position:absolute;top:2px;bottom:2px;left:calc(${r[1] / max * 100}% - 1px);width:2px;background:#0b0d12` }) : null),
          h('b', { style: 'font:700 13px var(--mono);text-align:right' }, Math.round(r[2]) + '%'));
        b.onclick = () => { sel = r[0]; build(); }; stage.append(b); }
      const r = O.use.find(x => x[0] === sel) || rows[0], rank = O.use.indexOf(r) + 1;
      note.innerHTML = `<b style="color:#fff">${r[0]}</b>: about <b>${Math.round(r[2])}%</b> of working-age adults used generative AI in early 2026` + (r[1] >= 0 ? `, up from ${Math.round(r[1])}% in mid-2025 (the dark tick).` : '.') + ` Rank ${rank} of ${O.use.length} countries.`;
      src.textContent = 'Source: Microsoft (2026), estimated from anonymised usage of Microsoft platforms and scaled to each country, via Our World in Data (CC BY 4.0). Countries where people mostly use other apps may be under-counted.'; return; }
    const D = view === 'inv' ? O.inv : O.adopt, isAll = n => n === 'World' || n === 'All geographies', names = Object.keys(D).sort((a, b) => isAll(b) - isAll(a));
    const tg = h('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }); ctl.append(h('div', { class: 'lbl' }, 'Lines'), tg);
    const ys = Object.values(D).flat().map(p => p[0]), x0 = Math.min(...ys), x1 = Math.max(...ys), vmax = view === 'inv' ? Math.max(...Object.values(D).flat().map(p => p[1])) * 1.08 : 100;
    const pic = sharpCanvas(stage, 1.7, (c, w, hh) => { c.clearRect(0, 0, w, hh); const P = { l: 54, r: 18, t: 14, b: 30 }, X = v => P.l + (v - x0) / (x1 - x0) * (w - P.l - P.r), Y = v => hh - P.b - v / vmax * (hh - P.t - P.b);
      c.font = '600 10.5px JetBrains Mono,Consolas,monospace'; const st = view === 'inv' ? (vmax > 200 ? 50 : 25) : 20;
      for (let v = 0; v <= vmax; v += st) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(P.l, Y(v), w - P.l - P.r, 1); c.fillStyle = '#7d869a'; c.textAlign = 'right'; c.fillText(view === 'inv' ? '$' + v + 'B' : v + '%', P.l - 8, Y(v) + 4); }
      c.textAlign = 'center'; const step = x1 - x0 > 6 ? (w < 600 ? 3 : 2) : 1; for (let y = x0; y <= x1; y += step) c.fillText(y, X(y), hh - 10);
      spots = []; names.forEach((n, i) => { if (off.has(n)) return; const pts = D[n]; c.strokeStyle = c.fillStyle = COLS[i % 6]; c.lineWidth = sel && sel[0] === n ? 3.5 : 2.2; c.beginPath(); pts.forEach(([y, v], k) => k ? c.lineTo(X(y), Y(v)) : c.moveTo(X(y), Y(v))); c.stroke();
        pts.forEach(([y, v]) => { spots.push([X(y), Y(v), n, y, v]); c.beginPath(); c.arc(X(y), Y(v), 3, 0, 7); c.fill(); }); });
      if (sel) { const [, y, v] = sel; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(X(y), Y(v), 8, 0, 7); c.stroke(); } });
    names.forEach((n, i) => { const b = button(tg, '', () => { if (off.has(n)) off.delete(n); else off.add(n); paint(); pic.draw(); });
      const paint = () => { b.innerHTML = ''; b.append(h('i', { style: `display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:${off.has(n) ? 'transparent' : COLS[i % 6]};outline:1.5px solid ${COLS[i % 6]}` }), n === 'All geographies' ? 'All' : n); b.style.opacity = off.has(n) ? .5 : 1; }; paint(); });
    pic.cv.style.cursor = 'pointer';
    pic.cv.addEventListener('click', e => { const bb = pic.cv.getBoundingClientRect(), mx = e.clientX - bb.left, my = e.clientY - bb.top; let best = null, bd = 20 * 20; for (const s of spots) { const d = (s[0] - mx) ** 2 + (s[1] - my) ** 2; if (d < bd) { bd = d; best = s; } } if (best) { sel = [best[2], best[3], best[4]]; say(); pic.draw(); } });
    const say = () => { if (!sel) { const w = D[names[0]], a = w[0], z = w[w.length - 1];
        note.innerHTML = view === 'inv' ? `Worldwide private investment in AI companies went from <b>$${a[1].toFixed(0)}B</b> in ${a[0]} to <b>$${z[1].toFixed(0)}B</b> in ${z[0]}, and more than doubled in the last year alone. Tap a point for its value.` : `In ${z[0]}, <b>${Math.round(z[1])}%</b> of organisations said they use AI in at least one part of the business, up from ${Math.round(a[1])}% in ${a[0]}. Tap a point for its value.`; return; }
      const [n, y, v] = sel; note.innerHTML = `<b style="color:#fff">${n === 'All geographies' ? 'All regions' : n}, ${y}</b>: ` + (view === 'inv' ? `<b>$${v.toFixed(1)} billion</b> of private investment in AI companies.` : `<b>${Math.round(v)}%</b> of organisations use AI somewhere in the business.`); };
    say();
    src.textContent = view === 'inv' ? 'Source: Quid via the Stanford AI Index 2026, adjusted for inflation by Our World in Data (CC BY 4.0). Counts only private AI companies that raised over $1.5 million; Big Tech’s own spending on chips and data centres is not included and is far larger.' : 'Source: McKinsey survey via the Stanford AI Index, processed by Our World in Data (CC BY 4.0). Self-reported by companies that answered the survey; “using AI” can mean one small tool.'; }
  build();
});
