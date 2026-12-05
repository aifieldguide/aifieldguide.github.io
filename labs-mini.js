/* Mini labs: small interactive pieces that replace paragraphs which only described something.
   word maths (embeddings), energy counter (cost), backprop (network), layers (vision), keyword vs meaning (rag),
   thinking budget (thinking), what the app really sends (context), early-career jobs (jobs). */
'use strict';

/* ---------- Embeddings: do the word maths yourself ---------- */
LABS.push(function wordMathLab() {
  const L = lab('lab-wordmath', 'Word maths', 'Pick a sum and watch the arrows'); if (!L) return;
  const P = { man: [.2, .72], woman: [.42, .72], boy: [.16, .88], girl: [.38, .88], king: [.22, .3], queen: [.44, .3], prince: [.18, .45], princess: [.4, .45],
    France: [.64, .8], Paris: [.68, .5], Italy: [.84, .82], Rome: [.88, .52], Japan: [.6, .93], Tokyo: [.66, .64] };
  const SUMS = [['king', 'man', 'woman'], ['Paris', 'France', 'Italy'], ['prince', 'boy', 'girl'], ['Tokyo', 'Japan', 'France']];
  let sum = SUMS[0], t = 0, run = 0;
  const near = p => Object.entries(P).filter(([k]) => !sum.includes(k)).sort((a, b) => Math.hypot(a[1][0] - p[0], a[1][1] - p[1]) - Math.hypot(b[1][0] - p[0], b[1][1] - p[1]))[0][0];
  const pic = sharpCanvas(L.stage, 1.8, (c, w, hh) => { c.clearRect(0, 0, w, hh); const X = v => 30 + v * (w - 60), Y = v => 20 + v * (hh - 40);
    for (const [k, [x, y]] of Object.entries(P)) { const on = sum.includes(k); c.fillStyle = on ? '#fff' : '#7d869a'; c.beginPath(); c.arc(X(x), Y(y), on ? 6 : 4, 0, 7); c.fill(); c.font = (on ? '700 ' : '500 ') + '13px Inter,Segoe UI,sans-serif'; c.textAlign = 'left'; c.fillText(k, X(x) + 9, Y(y) + 4); }
    const [a, b, d] = sum.map(k => P[k]), v = [d[0] - b[0], d[1] - b[1]], u = Math.min(1, t), end = [a[0] + v[0] * u, a[1] + v[1] * u];
    const arrow = (p, q, col, lw = 2.5) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(X(p[0]), Y(p[1])); c.lineTo(X(q[0]), Y(q[1])); c.stroke(); const ang = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])); c.beginPath(); c.moveTo(X(q[0]), Y(q[1])); c.lineTo(X(q[0]) - 10 * Math.cos(ang - .4), Y(q[1]) - 10 * Math.sin(ang - .4)); c.lineTo(X(q[0]) - 10 * Math.cos(ang + .4), Y(q[1]) - 10 * Math.sin(ang + .4)); c.fill(); };
    c.setLineDash([5, 5]); arrow(b, d, 'rgba(255,180,84,.6)', 2); c.setLineDash([]); if (t > 0) arrow(a, end, '#5ee7ff');
    if (t >= 1) { const n = P[near(end)]; c.strokeStyle = '#62f0a8'; c.lineWidth = 2; c.beginPath(); c.arc(X(n[0]), Y(n[1]), 12, 0, 7); c.stroke(); } });
  const res = h('div', { class: 'note' }); const box = h('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }); L.side.append(h('div', { class: 'lbl' }, 'Sum'), box, res);
  for (const s of SUMS) button(box, `${s[0]} − ${s[1]} + ${s[2]}`, () => { sum = s; go(); });
  L.side.append(h('div', { class: 'small' }, 'Orange dashed: the direction from the 2nd word to the 3rd. Blue: the same direction, applied to the 1st word. Positions are a hand-made 2-D sketch; real embeddings have thousands of dimensions and the sums only work roughly. The famous original is word2vec (2013).'));
  function go() { const id = ++run; t = 0; res.textContent = 'Moving…'; const step = () => { if (id !== run) return; t += reduced ? 1 : .03; pic.draw(); if (t < 1) requestAnimationFrame(step); else { const [a, b, d] = sum.map(k => P[k]); res.innerHTML = `${sum[0]} − ${sum[1]} + ${sum[2]} lands nearest <b style="color:#62f0a8">${near([a[0] + d[0] - b[0], a[1] + d[1] - b[1]])}</b>. Nobody told the model; the directions fell out of reading text.`; } }; step(); }
  go();
});

/* ---------- Cost: your day of chats in energy ---------- */
LABS.push(function energyLab() {
  const L = lab('lab-energy', 'Your day of AI, in energy', 'Slide how much you use it'); if (!L) return;
  let n = 20, longN = 0; const WH = .3, LONG = 3;    // 0.3 Wh per typical text answer (published estimates); long reasoning answer assumed ~10x
  const things = [['10-watt LED bulb, 1 hour', 10], ['Charging a phone fully', 15], ['Boiling 1 litre of water', 93], ['A 10 km drive in an electric car', 1500]];
  const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:14px' }); L.stage.append(v);
  const St = stats(L.side, [['wh', 'Your energy per day'], ['yr', 'Per year']]);
  slider(L.side, { label: 'Ordinary answers per day', min: 0, max: 300, step: 1, value: n, fmt: x => x, on: x => { n = x; draw(); } });
  slider(L.side, { label: 'Long “thinking” answers per day', min: 0, max: 50, step: 1, value: longN, fmt: x => x, on: x => { longN = x; draw(); } });
  L.side.append(h('div', { class: 'small' }, 'Uses about 0.3 Wh per ordinary text answer (Google reported 0.24 Wh for a median Gemini prompt in 2025). Long reasoning answers vary hugely; we assume about 10× that, which is a rough guess. Comparisons are basic physics: a full phone charge is about 15 Wh, heating a litre of water from 20 °C to boiling about 93 Wh, and an electric car uses roughly 15 kWh per 100 km.'));
  function draw() { const wh = n * WH + longN * LONG; St('wh', wh < 10 ? wh.toFixed(1) + ' Wh' : Math.round(wh) + ' Wh'); St('yr', (wh * 365 / 1000).toFixed(1) + ' kWh'); v.innerHTML = '';
    v.append(h('div', { class: 'lbl' }, 'Your daily AI use compared with everyday things'));
    for (const [t, e] of things) { const f = wh / e, pct = Math.min(100, f * 100);
      v.append(h('div', {}, h('div', { style: 'display:flex;justify-content:space-between;font-size:14px;margin-bottom:5px' }, h('span', {}, t), h('b', { style: 'font-family:var(--mono)' }, f >= 1 ? f.toFixed(1) + '×' : Math.round(f * 100) + '%')),
        h('div', { style: 'height:14px;border-radius:7px;background:rgba(255,255,255,.05);overflow:hidden' }, h('i', { style: `display:block;height:100%;width:${pct}%;background:${f >= 1 ? '#ffb454' : '#5ee7ff'};border-radius:7px;transition:width .4s` })))); }
    v.append(h('div', { class: 'small' }, wh < 15 ? 'For one person, chatbot text answers are a small slice of daily energy. The big totals come from billions of people, plus image, video and long reasoning use.' : 'At this level your AI use is comparable to other everyday appliances. Multiply by billions of users and you can see why data centres are building new power supplies.')); }
  draw();
});

/* ---------- Network: watch the error flow backwards (a real tiny network learning XOR) ---------- */
LABS.push(function backpropLab() {
  const L = lab('lab-backprop', 'Backpropagation, step by step', 'Press Train and watch the error flow back'); if (!L) return;
  const r = rng(7), sg = x => 1 / (1 + Math.exp(-x)), H = 3, D = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
  let W1, B1, W2, B2, steps = 0, phase = 0, anim = 0;
  const reset = () => { W1 = Array.from({ length: H }, () => [r() * 4 - 2, r() * 4 - 2]); B1 = Array.from({ length: H }, () => r() * 2 - 1); W2 = Array.from({ length: H }, () => r() * 4 - 2); B2 = 0; steps = 0; };
  const fwd = (a, b) => { const hs = W1.map((w, j) => sg(w[0] * a + w[1] * b + B1[j])); return [hs, sg(hs.reduce((s, x, j) => s + x * W2[j], B2))]; };
  const loss = () => D.reduce((s, [a, b, y]) => s + (fwd(a, b)[1] - y) ** 2, 0) / 4;
  function train(k) { const lr = 2.2; for (let i = 0; i < k; i++) { const g1 = W1.map(() => [0, 0]), gb1 = B1.map(() => 0), g2 = W2.map(() => 0); let gb2 = 0;
      for (const [a, b, y] of D) { const [hs, o] = fwd(a, b), d = (o - y) * o * (1 - o); gb2 += d; hs.forEach((x, j) => { g2[j] += d * x; const dj = d * W2[j] * x * (1 - x); g1[j][0] += dj * a; g1[j][1] += dj * b; gb1[j] += dj; }); }
      W2 = W2.map((w, j) => w - lr * g2[j]); B2 -= lr * gb2; W1 = W1.map((w, j) => [w[0] - lr * g1[j][0], w[1] - lr * g1[j][1]]); B1 = B1.map((v, j) => v - lr * gb1[j]); steps++; } }
  reset();
  const pic = sharpCanvas(L.stage, 1.9, (c, w, hh) => { c.clearRect(0, 0, w, hh); const IN = [[w * .14, hh * .35], [w * .14, hh * .65]], HD = [0, 1, 2].map(j => [w * .5, hh * (.22 + j * .28)]), OUT = [w * .84, hh * .5];
    const edge = (p, q, wt, k) => { c.strokeStyle = wt > 0 ? 'rgba(94,231,255,.7)' : 'rgba(255,95,143,.7)'; c.lineWidth = Math.min(9, .6 + Math.abs(wt) * 1.1); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke();
      if (phase && anim < 1) { const u = phase === 1 ? anim : 1 - anim, x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u; c.fillStyle = phase === 1 ? '#fff' : '#ffb454'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } };
    HD.forEach((q, j) => { IN.forEach((p, i) => edge(p, q, W1[j][i])); edge(q, OUT, W2[j]); });
    for (const p of [...IN, ...HD, OUT]) { c.fillStyle = '#0c0e13'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], 15, 0, 7); c.fill(); c.stroke(); }
    c.font = '600 11px JetBrains Mono,Consolas,monospace'; c.fillStyle = '#7d869a'; c.textAlign = 'center'; c.fillText('INPUTS', IN[0][0], hh - 8); c.fillText('HIDDEN', HD[0][0], hh - 8); c.fillText('OUTPUT', OUT[0], hh - 8);
    if (phase === 2 && anim < 1) { c.fillStyle = '#ffb454'; c.fillText('← ERROR FLOWS BACK', w / 2, 14); } else if (phase === 1 && anim < 1) { c.fillStyle = '#fff'; c.fillText('GUESS FLOWS FORWARD →', w / 2, 14); } });
  const St = stats(L.side, [['loss', 'Error (loss)'], ['steps', 'Training steps']]);
  const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px' }); L.side.append(h('div', { class: 'lbl' }, 'The task: output 1 if exactly one input is on'), grid);
  const row = h('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }); L.side.append(row);
  button(row, '▶ Train 1 step (slow)', () => play(1), 'pri'); button(row, '⏩ 200 steps', () => { train(200); upd(); pic.draw(); }); button(row, '↺ New random weights', () => { reset(); upd(); pic.draw(); });
  L.side.append(h('div', { class: 'small' }, 'This is a real network doing real gradient descent. Line thickness = size of the weight, blue = positive, pink = negative. Each step: a guess flows forward, the error is measured, and backpropagation sends it back so every weight moves a little.'));
  function upd() { St('loss', loss().toFixed(3)); St('steps', steps); grid.innerHTML = '';
    for (const [a, b, y] of D) { const o = fwd(a, b)[1]; grid.append(h('div', { style: `padding:8px 4px;border-radius:10px;text-align:center;border:1px solid ${Math.abs(o - y) < .2 ? 'rgba(98,240,168,.6)' : 'var(--line2)'};font:600 12px var(--mono)` }, `${a} ${b}`, h('div', { style: 'font-size:15px;color:#fff;margin-top:3px' }, o.toFixed(2)), h('div', { style: 'color:#7d869a;font-size:11.5px' }, 'want ' + y))); } }
  function play() { phase = 1; anim = 0; const tick = () => { anim += reduced ? 1 : .025; if (anim >= 1 && phase === 1) { phase = 2; anim = 0; } else if (anim >= 1 && phase === 2) { train(1); upd(); phase = 0; pic.draw(); return; } pic.draw(); requestAnimationFrame(tick); }; tick(); }
  upd();
});
