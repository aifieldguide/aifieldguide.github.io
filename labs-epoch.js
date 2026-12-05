/* Lab: every notable AI model since 1950 on one chart, from Epoch AI's open dataset (data-epoch.js). Real numbers, not illustrations. */
'use strict';

LABS.push(function epochLab() {
  const L = lab('lab-epoch', 'Every notable AI model, 1950 to now', 'Tap a dot, or pick a famous model'); if (!L || !window.EPOCH) return;
  const E = window.EPOCH, NAME = { L: 'Language', V: 'Vision', G: 'Games', B: 'Biology', M: 'Multimodal', I: 'Image generation', S: 'Speech', O: 'Other' };
  const COL = { L: '#5ee7ff', V: '#ffb454', G: '#62f0a8', B: '#c792ff', M: '#ff5f8f', I: '#ff8a5c', S: '#8fb3ff', O: '#9aa3b5' };
  let dom = 'all', era = 'all', colour = 'domain', sel = E.findIndex(r => r[0].startsWith('GPT-3 175B')), spots = [];
  const FAMOUS = [['Perceptron Mark I', 'Perceptron (1957)'], ['AlexNet', 'AlexNet (2012)'], ['AlphaGo Lee', 'AlphaGo (2016)'], ['Transformer', 'Transformer (2017)'], ['GPT-3 175B', 'GPT-3 (2020)'], ['GPT-4 (Mar', 'GPT-4 (2023)']];
  const shown = () => E.map((r, i) => [r, i]).filter(([r]) => (dom === 'all' || (dom === 'O' ? !'LVGB'.includes(r[4]) : r[4] === dom)) && (era === 'all' || r[2] >= 2010));
  function fit(rows) { const p = rows.filter(([r]) => r[2] >= 2010); if (p.length < 8) return null; const n = p.length; let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const [r] of p) { sx += r[2]; sy += r[3]; sxx += r[2] * r[2]; sxy += r[2] * r[3]; } const b = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { b, a: (sy - b * sx) / n }; }
  const pic = sharpCanvas(L.stage, 1.7, (c, w, hh) => { c.save(); c.beginPath(); c.rect(0, 0, w, hh); c.clip();
    c.clearRect(0, 0, w, hh); const rows = shown(), x0 = era === 'all' ? 1950 : 2010, x1 = 2027.2, y0 = era === 'all' ? 2 : 13, y1 = 28;
    const pl = 46, pr = 14, pt = 14, pb = 30, X = v => pl + (v - x0) / (x1 - x0) * (w - pl - pr), Y = v => hh - pb - (v - y0) / (y1 - y0) * (hh - pt - pb);
    c.font = '600 10.5px JetBrains Mono,Consolas,monospace'; c.textAlign = 'right'; c.fillStyle = '#566078';
    for (let v = Math.ceil(y0 / 4) * 4; v <= y1; v += 4) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(pl, Y(v), w - pl - pr, 1); c.fillStyle = '#7d869a'; c.fillText('10' + String(v).replace(/./g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), pl - 6, Y(v) + 4); c.fillStyle = 'rgba(255,255,255,.05)'; }
    c.textAlign = 'center'; c.fillStyle = '#7d869a'; const step = era === 'all' ? 10 : 2; for (let v = Math.ceil(x0 / step) * step; v <= 2026; v += step) c.fillText(v, X(v), hh - 10);
    c.save(); c.translate(12, (pt + hh - pb) / 2); c.rotate(-Math.PI / 2); c.fillText('TRAINING COMPUTE (OPERATIONS)', 0, 0); c.restore();
    if (era === 'all') { c.fillStyle = 'rgba(94,231,255,.05)'; c.fillRect(X(2010), pt, X(x1) - X(2010), hh - pt - pb); c.fillStyle = '#5ee7ff'; c.textAlign = 'left'; if (w > 520) c.fillText('DEEP-LEARNING ERA →', X(2010) + 6, pt + 14); }
    const f = fit(rows); if (f) { c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(2010), Y(f.a + f.b * 2010)); c.lineTo(X(2026.9), Y(f.a + f.b * 2026.9)); c.stroke(); c.setLineDash([]); }
    spots = [];
    for (const [r, i] of rows) { const x = X(r[2]), y = Y(r[3]), col = colour === 'domain' ? COL[r[4]] : r[7] === 1 ? '#62f0a8' : r[7] === 0 ? '#ff5f8f' : '#566078', rad = r[8] ? 4.6 : 3.4;
      spots.push([x, y, i]); c.globalAlpha = .85; if (r[6] === 2) { c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, rad, 0, 7); c.stroke(); } else { c.fillStyle = col; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill(); } }
    c.globalAlpha = 1;
    if (sel >= 0 && rows.some(([, i]) => i === sel)) { const r = E[sel], x = X(r[2]), y = Y(r[3]); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0, 7); c.stroke();
      c.font = '700 13px Inter,Segoe UI,sans-serif'; c.textAlign = x > w * .7 ? 'right' : 'left'; c.fillStyle = '#fff'; c.fillText(r[0], x + (x > w * .7 ? -14 : 14), y - 10); }
    c.restore(); St('n', rows.length); const top = rows.reduce((m, p) => !m || p[0][3] > m[0][3] ? p : m, null); St('top', top ? top[0][0] : '–');
    St('dbl', f && f.b > 0 ? Math.round(12 * Math.log10(2) / f.b * 10) / 10 + ' months' : '–'); }, { height: w => Math.round(Math.max(w / 1.7, Math.min(w * .95, 640))) });
  pic.cv.style.cursor = 'pointer';
  pic.cv.addEventListener('click', e => { const b = pic.cv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top; let best = null, bd = 18 * 18;
    for (const [x, y, i] of spots) { const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; best = i; } } if (best != null) { sel = best; card(); pic.draw(); } });
  const St = stats(L.side, [['n', 'Models shown'], ['dbl', 'Compute doubles every'], ['top', 'Biggest shown']]);
  const info = h('div', { class: 'note', style: 'min-height:118px' }); L.side.append(info);
  function card() { const r = E[sel]; if (!r) return; const y = Math.floor(r[2]), m = Math.floor((r[2] - y) * 12);
    info.innerHTML = ''; info.append(h('b', { style: 'color:#fff;font-size:15px;display:block' }, r[0]),
      h('div', {}, `${r[1]} · ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m]} ${y} · ${NAME[r[4]]}`),
      h('div', {}, 'Training compute: about ', h('b', {}, '10', h('sup', {}, r[3].toFixed(1))), ' operations', r[5] != null ? ` · ${fmtP(r[5])} parameters` : ''),
      h('div', { class: 'small', style: 'margin-top:4px' }, ['Figure reported or confirmed.', 'Figure estimated by Epoch: likely right within a few times.', 'Figure is Epoch’s rough guess (the maker didn’t say). Shown as a ring.'][r[6]] + (r[7] === 1 ? ' Open weights.' : r[7] === 0 ? ' Closed weights.' : ''))); }
  const fmtP = v => { const n = 10 ** v; return n >= 1e12 ? (n / 1e12).toFixed(1) + 'T' : n >= 1e9 ? Math.round(n / 1e9) + 'B' : n >= 1e6 ? Math.round(n / 1e6) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : Math.round(n); };
  const fam = h('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }); L.side.append(h('div', { class: 'lbl' }, 'Jump to'), fam);
  for (const [k, t] of FAMOUS) { const i = E.findIndex(r => r[0].startsWith(k)); if (i < 0) continue; button(fam, t, () => { sel = i; if (era !== 'all' && E[i][2] < 2010) { era = 'all'; eraSeg.set('all'); } dom = 'all'; domSeg.set('all'); card(); pic.draw(); }); }
  const domSeg = seg(L.side, 'Field', [['all', 'All'], ['L', 'Language'], ['V', 'Vision'], ['G', 'Games'], ['B', 'Biology'], ['O', 'Other']], dom, v => { dom = v; pic.draw(); });
  const eraSeg = seg(L.side, 'Years', [['all', '1950 to now'], ['dl', '2010 to now']], era, v => { era = v; pic.draw(); });
  seg(L.side, 'Colour by', [['domain', 'Field'], ['open', 'Open vs closed']], colour, v => { colour = v; legend(); pic.draw(); });
  const leg = h('div', { class: 'small', style: 'display:flex;flex-wrap:wrap;gap:4px 12px' }); L.side.append(leg);
  function legend() { leg.innerHTML = ''; const items = colour === 'domain' ? Object.entries(NAME).map(([k, n]) => [COL[k], n]) : [['#62f0a8', 'Open weights'], ['#ff5f8f', 'Closed'], ['#566078', 'Unknown']];
    for (const [c, n] of items) leg.append(h('span', {}, h('i', { style: `display:inline-block;width:9px;height:9px;border-radius:50%;background:${c};margin-right:5px` }), n)); leg.append(h('span', {}, '○ = rough guess · dashed line = trend since 2010')); }
  L.side.append(h('div', { class: 'note' }, 'Data: Epoch AI, “Data on AI Models”, CC BY 4.0, downloaded 4 December 2026. Only models with a training-compute figure are shown. For many big company models the figure is Epoch’s estimate, because the companies don’t publish it.'));
  legend(); card();
});

LABS.push(function costRealLab() {
  const L = lab('lab-costreal', 'What training really cost', 'Tap a dot, or pick a model'); if (!L || !window.EPOCH) return;
  const E = window.EPOCH.map((r, i) => [r, i]).filter(([r]) => r[9] != null), MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const usd = l => { const v = 10 ** l; return v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + ' billion' : v >= 1e6 ? '$' + Math.round(v / 1e6) + ' million' : v >= 1e3 ? '$' + Math.round(v / 1e3) + ' thousand' : '$' + Math.round(v); };
  let sel = E.findIndex(([r]) => r[0].startsWith('GPT-4 (Mar')), spots = [];
  const fit = (() => { const p = E.filter(([r]) => r[2] >= 2016); const n = p.length; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const [r] of p) { sx += r[2]; sy += r[9]; sxx += r[2] * r[2]; sxy += r[2] * r[9]; } const b = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { b, a: (sy - b * sx) / n }; })();
  const pic = sharpCanvas(L.stage, 1.7, (c, w, hh) => { c.clearRect(0, 0, w, hh); const P = { l: 78, r: 16, t: 14, b: 30 }, x0 = 2012, x1 = 2027, y0 = 0, y1 = 9.3;
    const X = v => P.l + (v - x0) / (x1 - x0) * (w - P.l - P.r), Y = v => hh - P.b - (v - y0) / (y1 - y0) * (hh - P.t - P.b);
    c.font = '600 10.5px JetBrains Mono,Consolas,monospace';
    for (const [v, t] of [[0, '$1'], [3, '$1 thousand'], [6, '$1 million'], [7, '$10 million'], [8, '$100 million'], [9, '$1 billion']]) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(P.l, Y(v), w - P.l - P.r, 1); c.fillStyle = '#7d869a'; c.textAlign = 'right'; c.fillText(w < 520 ? t.replace(' thousand', 'K').replace(' million', 'M').replace(' billion', 'B') : t, P.l - 8, Y(v) + 4); }
    c.textAlign = 'center'; for (let v = 2012; v <= 2026; v += w < 520 ? 4 : 2) c.fillText(v, X(v), hh - 10);
    c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(2016), Y(fit.a + fit.b * 2016)); c.lineTo(X(2026.8), Y(fit.a + fit.b * 2026.8)); c.stroke(); c.setLineDash([]);
    spots = []; E.forEach(([r], k) => { const x = X(r[2]), y = Y(r[9]); spots.push([x, y, k]); c.globalAlpha = .9; c.strokeStyle = c.fillStyle = r[8] ? '#ffb454' : '#5ee7ff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r[8] ? 5 : 3.6, 0, 7); r[6] === 2 ? c.stroke() : c.fill(); });
    c.globalAlpha = 1; const r = E[sel] && E[sel][0]; if (r) { const x = X(r[2]), y = Y(r[9]); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.font = '700 13px Inter,Segoe UI,sans-serif'; c.textAlign = x > w * .7 ? 'right' : 'left'; c.fillText(r[0] + ' · ' + usd(r[9]), x + (x > w * .7 ? -14 : 14), y - 10); }
  }, { height: w => Math.round(Math.max(w / 1.7, Math.min(w * .85, 600))) });
  pic.cv.style.cursor = 'pointer';
  pic.cv.addEventListener('click', e => { const b = pic.cv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top; let bi = -1, bd = 18 * 18; for (const [x, y, k] of spots) { const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; bi = k; } } if (bi >= 0) { sel = bi; card(); pic.draw(); } });
  const St = stats(L.side, [['n', 'Models with a cost'], ['x', 'Cost grows each year'], ['top', 'Most expensive']]);
  const top = E.reduce((m, p) => !m || p[0][9] > m[0][9] ? p : m, null)[0];
  St('n', E.length); St('x', '×' + (10 ** fit.b).toFixed(1)); St('top', usd(top[9]).replace(' million', 'M').replace(' billion', 'B'));
  const info = h('div', { class: 'note', style: 'min-height:112px' }); L.side.append(info);
  function card() { const r = E[sel][0]; info.innerHTML = ''; info.append(h('b', { style: 'color:#fff;font-size:15px;display:block' }, r[0]), h('div', {}, `${r[1]} · ${MON[Math.floor((r[2] % 1) * 12)]} ${Math.floor(r[2])}`),
    h('div', {}, 'Computing cost: about ', h('b', {}, usd(r[9]))), r[10] ? h('div', { class: 'small' }, 'Trained on ' + (r[11] ? r[11].toLocaleString('en') + ' × ' : '') + r[10] + ' chips') : '',
    r[6] === 2 ? h('div', { class: 'small' }, 'Rough guess: the maker didn’t publish its compute. Shown as a ring.') : ''); }
  const fam = h('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }); L.side.append(h('div', { class: 'lbl' }, 'Jump to'), fam);
  for (const [k, t] of [['AlexNet', 'AlexNet (2012)'], ['GPT-3 175B', 'GPT-3'], ['GPT-4 (Mar', 'GPT-4'], ['DeepSeek-V3', 'DeepSeek-V3'], ['Llama 3.1-405B', 'Llama 3.1 405B'], ['Grok 4', 'Grok 4']]) { const i = E.findIndex(([r]) => r[0].startsWith(k)); if (i >= 0) button(fam, t, () => { sel = i; card(); pic.draw(); }); }
  L.side.append(h('div', { class: 'small', style: 'display:flex;flex-wrap:wrap;gap:4px 12px' }, h('span', { style: 'color:#ffb454' }, '● frontier model'), h('span', { style: 'color:#5ee7ff' }, '● other notable model'), h('span', {}, 'dashed = trend since 2016')));
  L.side.append(h('div', { class: 'note' }, 'Only the rented computing time for the final training run, in 2023 dollars. Not salaries, buying the chips, buildings, or the many test runs before it, so real budgets are several times higher. Data: Epoch AI, “Data on AI Models”, CC BY 4.0, downloaded 4 December 2026.'));
  card();
});
