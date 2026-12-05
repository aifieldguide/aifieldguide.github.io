/* Part 1–2 labs: the AI family map, one neuron, gradient descent, a live neural network. */
'use strict';

/* ---------- 01 the map: nested circles ---------- */
LABS.push(function mapLab() {
  const L = lab('lab-map', 'The AI family', 'Click a circle'); if (!L) return;
  const R = [
    { k: 'AI', name: 'Artificial intelligence', r: 200, col: '#5ee7ff', since: 'Named for the 1956 Dartmouth workshop',
      what: 'Any computer system that does tasks we associate with intelligence: reasoning, perceiving, planning, using language.',
      ex: ['Chess engines that search millions of moves', 'Route planners in maps apps', 'Old “expert systems” built from hand-written rules', 'Everything in the smaller circles'] },
    { k: 'ML', name: 'Machine learning', r: 160, col: '#7fb0ff', since: 'Took off in the 1990s',
      what: 'AI that learns its behaviour from examples instead of following rules a person wrote. Show it data; it finds the pattern.',
      ex: ['Spam filters', 'Netflix and YouTube recommendations', 'Credit-card fraud detection', 'Predicting house prices'] },
    { k: 'DL', name: 'Deep learning', r: 121, col: '#a77bff', since: 'Breakthrough in 2012',
      what: 'Machine learning with large neural networks of many layers. Learns its own features straight from raw pixels, sound or text.',
      ex: ['Face unlock on phones', 'Speech recognition and voice assistants', 'Self-driving perception', 'AlphaFold predicting protein shapes'] },
    { k: 'GenAI', name: 'Generative AI', r: 82, col: '#ff7fc0', since: 'Mainstream from 2022',
      what: 'Deep learning models that create new content (text, images, audio, video, code) rather than just labelling what exists.',
      ex: ['Image generators (diffusion models)', 'AI voice and music', 'Video generation', 'Language models'] },
    { k: 'LLM', name: 'Large language models', r: 45, col: '#ffb454', since: 'ChatGPT, November 2022',
      what: 'Huge transformer networks trained to predict the next token of text. Fine-tuned into assistants that can chat, write, reason and use tools.',
      ex: ['ChatGPT, Claude, Gemini, Llama', 'Coding assistants', 'Translation and summarising', 'AI agents that take actions'] }];
  const W = 520, H = 440, cx = 260, base = 420;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.cssText = 'width:100%;max-width:560px;height:auto;overflow:visible';
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const defs = mk('defs', {}); svg.append(defs);
  const groups = R.map((c, i) => {
    const g = mk('g', { tabindex: 0, role: 'button', 'aria-label': c.name, style: 'cursor:pointer;outline:none' });
    const grad = mk('radialGradient', { id: 'rg' + i, cx: '50%', cy: '30%', r: '75%' });
    grad.append(mk('stop', { offset: '0', 'stop-color': c.col, 'stop-opacity': .2 }), mk('stop', { offset: '1', 'stop-color': c.col, 'stop-opacity': .04 })); defs.append(grad);
    const cy = base - c.r;
    const circ = mk('circle', { cx, cy, r: c.r, fill: `url(#rg${i})`, stroke: c.col, 'stroke-width': 1.4, 'stroke-opacity': .55, style: 'transition:all .35s' });
    const lab = mk('text', { x: cx, y: cy - c.r + (i === 4 ? 49 : 26), 'text-anchor': 'middle', fill: c.col, style: `font:700 ${i === 4 ? 14 : 15}px Inter,Segoe UI,sans-serif;letter-spacing:.02em;pointer-events:none` });
    lab.textContent = i === 4 ? 'LLMs' : c.name;
    g.append(circ, lab); svg.append(g);
    const pick = e => { e.stopPropagation(); show(i); };
    g.addEventListener('click', pick); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
    return { circ, lab };
  });
  L.stage.append(svg);
  const info = h('div', { style: 'display:flex;flex-direction:column;gap:12px' }); L.side.append(info);
  const outside = h('div', { class: 'note warm' }, h('b', {}, 'Outside the ML circle: '), 'classic AI like IBM’s Deep Blue, which beat world chess champion Garry Kasparov in 1997 by searching moves with rules people wrote. Smart, but it learned nothing.');
  L.side.append(outside);
  function show(i) {
    const c = R[i];
    groups.forEach((g, j) => { g.circ.setAttribute('stroke-opacity', j === i ? 1 : .35); g.circ.setAttribute('stroke-width', j === i ? 2.6 : 1.2); g.circ.style.filter = j === i ? `drop-shadow(0 0 14px ${c.col})` : 'none'; });
    info.innerHTML = '';
    info.append(h('div', { class: 'lbl', style: `color:${c.col}` }, c.since),
      h('div', { style: 'font:800 28px var(--font);letter-spacing:-.03em;line-height:1.1;color:#fff' }, c.name),
      h('p', { style: 'margin:0;color:var(--ink2);font-size:15.5px' }, c.what),
      h('div', { class: 'lbl', style: 'margin-top:4px' }, 'Examples'),
      h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, c.ex.map(x => h('div', { style: `padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.02);font-size:14.5px;border-left:3px solid ${c.col}` }, x))));
    outside.style.display = i === 0 ? '' : 'none';
  }
  show(4);
});

/* ---------- 02 one neuron ---------- */
LABS.push(function neuronLab() {
  const L = lab('lab-neuron', 'A single neuron, sorting dots', 'Drag the sliders, or press Learn'); if (!L) return;
  const sets = {
    easy: () => { const r = rng(3), P = []; for (let i = 0; i < 70; i++) { const c = i % 2; P.push({ x: (c ? .42 : -.38) + gauss(r) * .22, y: (c ? .3 : -.35) + gauss(r) * .22, c }); } return P; },
    close: () => { const r = rng(9), P = []; for (let i = 0; i < 80; i++) { const c = i % 2; P.push({ x: (c ? .18 : -.2) + gauss(r) * .3, y: (c ? .15 : -.18) + gauss(r) * .3, c }); } return P; },
    tangled: () => { const r = rng(5), P = []; for (let i = 0; i < 80; i++) { const q = i % 4, sx = q & 1 ? 1 : -1, sy = q & 2 ? 1 : -1; P.push({ x: sx * (.45 + gauss(r) * .14), y: sy * (.45 + gauss(r) * .14), c: sx * sy > 0 ? 1 : 0 }); } return P; } };
  let P = sets.easy(), w1 = -1.2, w2 = 0.8, b = 0.4, learning = 0;
  const wrap = h('div', { style: 'width:100%;max-width:560px;display:flex;flex-direction:column;gap:14px' }); L.stage.append(wrap);
  const cv = sharpCanvas(wrap, 1, draw);
  const formula = h('div', { class: 'mono', style: 'text-align:center;font-size:15px;color:var(--ink2);line-height:1.8' }); wrap.append(formula);
  const off = document.createElement('canvas'); off.width = off.height = 64; const octx = off.getContext('2d'); const img = octx.createImageData(64, 64);
  const out = (x, y) => sigmoid(4 * (w1 * x + w2 * y + b));
  function draw(ctx, W, H) {
    for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const x = i / 63 * 2 - 1, y = 1 - j / 63 * 2; const c = twoTone(out(x, y)); const k = (j * 64 + i) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; }
    octx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, W, H);
    const X = x => (x + 1) / 2 * W, Y = y => (1 - y) / 2 * H;
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
    for (let g = -1; g <= 1; g += .25) { ctx.beginPath(); ctx.moveTo(X(g), 0); ctx.lineTo(X(g), H); ctx.moveTo(0, Y(g)); ctx.lineTo(W, Y(g)); ctx.stroke(); }
    // the decision line: w1 x + w2 y + b = 0
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.setLineDash([]); ctx.beginPath();
    if (Math.abs(w2) > 1e-3) { ctx.moveTo(X(-1.2), Y((-b - w1 * -1.2) / w2)); ctx.lineTo(X(1.2), Y((-b - w1 * 1.2) / w2)); }
    else if (Math.abs(w1) > 1e-3) { ctx.moveTo(X(-b / w1), 0); ctx.lineTo(X(-b / w1), H); }
    ctx.stroke();
    for (const p of P) { const ok = (out(p.x, p.y) > .5) === !!p.c;
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 6, 0, 7); ctx.fillStyle = p.c ? '#ffb454' : '#4fb3ff'; ctx.fill();
      ctx.lineWidth = ok ? 1.5 : 2.5; ctx.strokeStyle = ok ? 'rgba(0,0,0,.6)' : '#ff4d6d'; ctx.stroke(); }
  }
  const S = stats(L.side, [['acc', 'Correct'], ['loss', 'Loss']]);
  const sw1 = slider(L.side, { label: 'Weight 1 (x)', min: -3, max: 3, step: .01, value: w1, fmt: v => v.toFixed(2), on: v => { w1 = v; learning = 0; upd(); } });
  const sw2 = slider(L.side, { label: 'Weight 2 (y)', min: -3, max: 3, step: .01, value: w2, fmt: v => v.toFixed(2), on: v => { w2 = v; learning = 0; upd(); } });
  const sb = slider(L.side, { label: 'Bias', min: -2, max: 2, step: .01, value: b, fmt: v => v.toFixed(2), on: v => { b = v; learning = 0; upd(); } });
  const r = h('div', { class: 'row' }); L.side.append(r);
  const learnBtn = button(r, 'Learn', () => { learning = learning ? 0 : 400; learnBtn.textContent = learning ? 'Stop' : 'Learn'; }, 'pri');
  button(r, 'Scramble', () => { w1 = (Math.random() - .5) * 5; w2 = (Math.random() - .5) * 5; b = (Math.random() - .5) * 2; learning = 0; upd(); });
  seg(L.side, 'Data', [['easy', 'Easy'], ['close', 'Overlapping'], ['tangled', 'Tangled']], 'easy', v => { P = sets[v](); upd(); });
  L.side.append(h('div', { class: 'small' }, 'Red-ringed dots are ones the neuron gets wrong. Orange = it says 1, blue = it says 0.'));
  function loss() { let l = 0, a = 0; for (const p of P) { const o = clamp(out(p.x, p.y), 1e-6, 1 - 1e-6); l -= p.c ? Math.log(o) : Math.log(1 - o); a += (o > .5) === !!p.c; } return [l / P.length, a / P.length]; }
  function upd() {
    sw1.set(w1); sw2.set(w2); sb.set(b); cv.draw(); const [l, a] = loss(); S('acc', Math.round(a * 100) + '%'); S('loss', l.toFixed(3));
    const f = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2);
    formula.innerHTML = `output = σ( <b style="color:var(--c1)">${w1.toFixed(2)}</b>·x ${f(w2).replace(/^([+−])/, '$1 ')}·y ${f(b).replace(/^([+−])/, '$1 ')} )`;
    learnBtn.textContent = learning ? 'Stop' : 'Learn';
  }
  loopWhileVisible(L.host, () => {
    if (!learning) return;
    for (let k = 0; k < 3; k++) { let g1 = 0, g2 = 0, gb = 0; for (const p of P) { const e = out(p.x, p.y) - p.c; g1 += e * p.x * 4; g2 += e * p.y * 4; gb += e * 4; }
      const n = P.length, lr = .15; w1 -= lr * g1 / n; w2 -= lr * g2 / n; b -= lr * gb / n; w1 = clamp(w1, -3, 3); w2 = clamp(w2, -3, 3); b = clamp(b, -2, 2); }
    learning--; upd();
  });
  upd();
});

/* ---------- 03 gradient descent on a landscape ---------- */
LABS.push(function descentLab() {
  const L = lab('lab-descent', 'The loss landscape (seen from above)', 'Click anywhere to drop a ball'); if (!L) return;
  const f = (x, y) => 0.07 * (x * x + y * y) - 1.7 * Math.exp(-((x - 1.3) ** 2 + (y - .9) ** 2) / .7) - 1.05 * Math.exp(-((x + 1.5) ** 2 + (y + 1.1) ** 2) / .9)
    - .8 * Math.exp(-((x + 1.1) ** 2 + (y - 1.7) ** 2) / .45) + .18 * Math.sin(1.7 * x) * Math.cos(1.5 * y);
  const grad = (x, y) => { const e = 1e-4; return [(f(x + e, y) - f(x - e, y)) / (2 * e), (f(x, y + e) - f(x, y - e)) / (2 * e)]; };
  const R = 3; let lo = Infinity, hi = -Infinity;
  const N = 220, vals = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = f(i / (N - 1) * 2 * R - R, R - j / (N - 1) * 2 * R); vals[j * N + i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const off = document.createElement('canvas'); off.width = off.height = N; const oc = off.getContext('2d'); const im = oc.createImageData(N, N);
  const ramp = [[8, 20, 60], [30, 70, 160], [60, 160, 200], [120, 220, 180], [240, 220, 120], [255, 150, 80], [240, 90, 110]];
  for (let k = 0; k < N * N; k++) { let t = clamp((vals[k] - lo) / (hi - lo), 0, 1); const band = Math.abs(((t * 14) % 1) - .5) < .04 ? 1.35 : 1;
    t = Math.pow(t, .8) * (ramp.length - 1); const a = Math.floor(t), u = t - a, c0 = ramp[a], c1 = ramp[Math.min(a + 1, ramp.length - 1)];
    for (let c = 0; c < 3; c++) im.data[k * 4 + c] = Math.min(255, (c0[c] + (c1[c] - c0[c]) * u) * .55 * band); im.data[k * 4 + 3] = 255; }
  oc.putImageData(im, 0, 0);
  let balls = [], lr = .3, mom = 0, steps = 0;
  const wrap = h('div', { style: 'width:100%;max-width:600px' }); L.stage.append(wrap);
  const cv = sharpCanvas(wrap, 1, draw); cv.cv.style.cursor = 'crosshair';
  function draw(ctx, W, H) {
    ctx.drawImage(off, 0, 0, W, H);
    const X = x => (x + R) / (2 * R) * W, Y = y => (R - y) / (2 * R) * H;
    for (const b of balls) {
      ctx.strokeStyle = b.col; ctx.lineWidth = 2; ctx.globalAlpha = .85; ctx.beginPath(); b.path.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(X(b.x), Y(b.y), 7, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = b.col; ctx.stroke();
    }
    ctx.font = '600 11px Consolas,monospace'; ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.fillText('weight 1 →', W - 84, H - 10); ctx.save(); ctx.translate(14, 86); ctx.rotate(-Math.PI / 2); ctx.fillText('weight 2 →', 0, 0); ctx.restore();
  }
  const cols = ['#5ee7ff', '#ffb454', '#ff5f8f', '#62f0a8', '#a77bff', '#ffe066'];
  function drop(x, y) { balls.push({ x, y, vx: 0, vy: 0, path: [[x, y]], col: cols[balls.length % cols.length], done: false }); if (balls.length > 24) balls.shift(); }
  cv.cv.addEventListener('click', e => { const r = cv.cv.getBoundingClientRect(); drop((e.clientX - r.left) / r.width * 2 * R - R, R - (e.clientY - r.top) / r.height * 2 * R); });
  const S = stats(L.side, [['loss', 'Loss'], ['steps', 'Steps']]);
  slider(L.side, { label: 'Learning rate', min: -2.3, max: .7, step: .01, value: Math.log10(.3), fmt: v => (10 ** v).toFixed(v < -1 ? 3 : 2), on: v => lr = 10 ** v });
  seg(L.side, 'Momentum', [[0, 'Off'], [.9, 'On']], 0, v => mom = v);
  const r = h('div', { class: 'row' }); L.side.append(r);
  button(r, 'Drop 12 balls', () => { for (let i = 0; i < 12; i++) drop(Math.random() * 5.4 - 2.7, Math.random() * 5.4 - 2.7); }, 'pri');
  button(r, 'Clear', () => { balls = []; steps = 0; cv.draw(); });
  L.side.append(h('div', { class: 'note' }, 'Dark = low loss (good), bright = high loss (bad). The deepest valley is top-right. Notice how balls dropped elsewhere get stuck in ', h('b', {}, 'local minima'), ': valleys that are good, but not the best.'));
  L.side.append(h('div', { class: 'small' }, 'Try a learning rate above 2: the balls jump around wildly. Below 0.02 they crawl.'));
  let acc = 0;
  loopWhileVisible(L.host, dt => {
    if (!balls.some(b => !b.done)) return; acc += dt; if (acc < 1 / 30) return; acc = 0;
    for (const b of balls) { if (b.done) continue;
      const [gx, gy] = grad(b.x, b.y); b.vx = mom * b.vx - lr * gx; b.vy = mom * b.vy - lr * gy;
      b.x = clamp(b.x + b.vx, -R, R); b.y = clamp(b.y + b.vy, -R, R); b.path.push([b.x, b.y]);
      if ((Math.hypot(b.vx, b.vy) < 1e-4 && b.path.length > 5) || b.path.length > 400) b.done = true; }
    steps++; cv.draw();
    const last = balls[balls.length - 1]; S('loss', f(last.x, last.y).toFixed(3)); S('steps', steps);
  });
  setTimeout(() => { drop(-2.4, 2.3); drop(2.6, -2.4); }, 50);
});

/* ---------- 04 a neural network, training live ---------- */
LABS.push(function networkLab() {
  const L = lab('lab-network', 'A neural network learning, live', 'Pick a dataset, change the shape, watch it train'); if (!L) return;
  const gen = {
    circle: r => Array.from({ length: 240 }, () => { const a = r() * 7, inside = r() < .5, rad = inside ? r() * .42 : .62 + r() * .3; return { x: Math.cos(a) * rad, y: Math.sin(a) * rad, c: inside ? 1 : 0 }; }),
    xor: r => Array.from({ length: 240 }, () => { let x = r() * 2 - 1, y = r() * 2 - 1; x += x > 0 ? .06 : -.06; y += y > 0 ? .06 : -.06; return { x: x * .9, y: y * .9, c: x * y > 0 ? 1 : 0 }; }),
    spiral: r => { const P = []; for (let i = 0; i < 260; i++) { const c = i % 2, t = (i >> 1) / 130 * 3.2, rad = t / 3.6 + .04; const a = t * 2.1 + c * Math.PI; P.push({ x: Math.cos(a) * rad + gauss(r) * .025, y: Math.sin(a) * rad + gauss(r) * .025, c }); } return P; },
    blobs: r => Array.from({ length: 200 }, (_, i) => { const c = i % 2; return { x: (c ? .45 : -.45) + gauss(r) * .2, y: (c ? -.3 : .3) + gauss(r) * .2, c }; }) };
  let data = 'circle', P = gen.circle(rng(4)), depth = 2, width = 6, act = 'tanh', lr = .03, running = true, epoch = 0, hist = [];
  let net;
  const A = { tanh: [Math.tanh, y => 1 - y * y], relu: [z => z > 0 ? z : 0, y => y > 0 ? 1 : 0] };
  function build() {
    const sizes = [2, ...Array(depth).fill(width), 1]; const r = rng(11 + depth * 7 + width);
    net = sizes.slice(1).map((n, l) => { const m = sizes[l], s = Math.sqrt(2 / (m + n)) * (act === 'relu' ? 1.4 : 1.2);
      return { n, m, W: Float64Array.from({ length: n * m }, () => gauss(r) * s), b: new Float64Array(n).fill(act === 'relu' ? .05 : 0), gW: new Float64Array(n * m), gb: new Float64Array(n), vW: new Float64Array(n * m), vb: new Float64Array(n) }; });
    epoch = 0; hist = [];
  }
  function forward(x, y, keep) {
    let a = [x, y]; const acts = keep ? [a] : null; const f = A[act][0];
    net.forEach((L, li) => { const o = new Array(L.n), last = li === net.length - 1;
      for (let i = 0; i < L.n; i++) { let z = L.b[i]; for (let j = 0; j < L.m; j++) z += L.W[i * L.m + j] * a[j]; o[i] = last ? sigmoid(z) : f(z); }
      a = o; if (keep) acts.push(a); });
    return keep ? acts : a[0];
  }
  function trainEpoch() {
    const r = Math.random; const idx = P.map((_, i) => i).sort(() => r() - .5); const B = 16; const df = A[act][1];
    for (let s = 0; s < idx.length; s += B) {
      for (const L of net) { L.gW.fill(0); L.gb.fill(0); }
      const bs = Math.min(B, idx.length - s);
      for (let k = s; k < s + bs; k++) { const p = P[idx[k]]; const acts = forward(p.x, p.y, true);
        let d = [acts[acts.length - 1][0] - p.c];
        for (let li = net.length - 1; li >= 0; li--) { const L = net[li], ain = acts[li]; const nd = new Array(L.m).fill(0);
          for (let i = 0; i < L.n; i++) { L.gb[i] += d[i]; for (let j = 0; j < L.m; j++) { L.gW[i * L.m + j] += d[i] * ain[j]; nd[j] += d[i] * L.W[i * L.m + j]; } }
          if (li > 0) d = nd.map((v, j) => v * df(ain[j])); } }
      for (const L of net) { for (let q = 0; q < L.W.length; q++) { L.vW[q] = .9 * L.vW[q] - lr * L.gW[q] / bs * 3; L.W[q] += L.vW[q]; } for (let q = 0; q < L.n; q++) { L.vb[q] = .9 * L.vb[q] - lr * L.gb[q] / bs * 3; L.b[q] += L.vb[q]; } }
    }
    epoch++;
    let loss = 0, ok = 0; for (const p of P) { const o = clamp(forward(p.x, p.y), 1e-6, 1 - 1e-6); loss -= p.c ? Math.log(o) : Math.log(1 - o); ok += (o > .5) === !!p.c; }
    const sm = hist.length ? hist[hist.length - 1] * .85 + loss / P.length * .15 : loss / P.length; hist.push(sm); if (hist.length > 300) hist.shift(); return [loss / P.length, ok / P.length];
  }
  // layout: network diagram (left) + big output (right)
  const grid = h('div', { style: 'width:100%;display:grid;grid-template-columns:1.15fr 1fr;gap:16px;align-items:center' }); L.stage.append(grid);
  const diag = sharpCanvas(grid, 1.1, drawNet), outC = sharpCanvas(grid, 1, drawOut);
  const G = 40, off = document.createElement('canvas'); off.width = off.height = G; const oc = off.getContext('2d'); const im = oc.createImageData(G, G);
  const mini = document.createElement('canvas'); mini.width = mini.height = 16; const mc = mini.getContext('2d'); const mim = mc.createImageData(16, 16);
  function paint(target, ctx2, imd, n, valFn) { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = twoTone(valFn(i / (n - 1) * 2 - 1, 1 - j / (n - 1) * 2)); const k = (j * n + i) * 4; imd.data[k] = c[0]; imd.data[k + 1] = c[1]; imd.data[k + 2] = c[2]; imd.data[k + 3] = 255; } ctx2.putImageData(imd, 0, 0); }
  function drawOut(ctx, W, H) {
    paint(off, oc, im, G, (x, y) => forward(x, y)); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, W, H);
    for (const p of P) { ctx.beginPath(); ctx.arc((p.x + 1) / 2 * W, (1 - p.y) / 2 * H, 3.6, 0, 7); ctx.fillStyle = p.c ? '#ffb454' : '#4fb3ff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.stroke(); }
    // loss sparkline
    if (hist.length > 1) { const mx = Math.max(.75, ...hist); ctx.fillStyle = 'rgba(6,7,11,.6)'; ctx.fillRect(8, H - 52, 130, 44); ctx.strokeStyle = '#62f0a8'; ctx.lineWidth = 1.5; ctx.beginPath();
      hist.forEach((v, i) => { const x = 14 + i / Math.max(1, hist.length - 1) * 118, y = H - 14 - v / mx * 30; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = '600 9.5px Consolas,monospace'; ctx.fillText('LOSS', 14, H - 40); }
  }
  function drawNet(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    const layers = [2, ...net.map(l => l.n)]; const cols = layers.length; const box = Math.min(34, H / (Math.max(...layers) + 1) * .72);
    const pos = layers.map((n, li) => Array.from({ length: n }, (_, i) => [box / 2 + 6 + li * (W - box - 12) / (cols - 1), H / 2 + (i - (n - 1) / 2) * (box * 1.32)]));
    // edges
    net.forEach((L, li) => { for (let i = 0; i < L.n; i++) for (let j = 0; j < L.m; j++) { const w = L.W[i * L.m + j], [x0, y0] = pos[li][j], [x1, y1] = pos[li + 1][i];
      ctx.strokeStyle = w > 0 ? `rgba(255,170,80,${Math.min(.9, Math.abs(w) * .35)})` : `rgba(80,170,255,${Math.min(.9, Math.abs(w) * .35)})`;
      ctx.lineWidth = Math.min(4, .4 + Math.abs(w) * .9); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1); ctx.stroke(); } });
    // nodes: each shows what it responds to across the input square
    layers.forEach((n, li) => { for (let i = 0; i < n; i++) { const [x, y] = pos[li][i];
      paint(mini, mc, mim, 16, (a, b) => { if (li === 0) return i === 0 ? (a + 1) / 2 : (b + 1) / 2; const acts = forward(a, b, true); const v = acts[li][i]; return li === layers.length - 1 ? v : act === 'tanh' ? (v + 1) / 2 : sigmoid(v * 2 - 1); });
      ctx.imageSmoothingEnabled = true; ctx.drawImage(mini, x - box / 2, y - box / 2, box, box); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.strokeRect(x - box / 2 + .5, y - box / 2 + .5, box - 1, box - 1); } });
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.font = '600 10px Consolas,monospace'; ctx.textAlign = 'center';
    layers.forEach((n, li) => ctx.fillText(li === 0 ? 'INPUT' : li === layers.length - 1 ? 'OUTPUT' : 'LAYER ' + li, pos[li][0][0], 14)); ctx.textAlign = 'left';
  }
  const S = stats(L.side, [['ep', 'Epoch'], ['loss', 'Loss'], ['acc', 'Correct']]);
  const r = h('div', { class: 'row' }); L.side.append(r);
  const play = button(r, 'Pause', () => { running = !running; play.textContent = running ? 'Pause' : 'Train'; }, 'pri');
  button(r, 'Restart', () => { build(); redraw(); });
  seg(L.side, 'Dataset', [['circle', 'Circle'], ['xor', 'Quadrants'], ['blobs', 'Two groups'], ['spiral', 'Spiral']], data, v => { data = v; P = gen[v](rng(4)); build(); redraw(); });
  seg(L.side, 'Hidden layers', [[1, '1'], [2, '2'], [3, '3'], [4, '4']], depth, v => { depth = v; build(); redraw(); });
  seg(L.side, 'Neurons per layer', [[2, '2'], [4, '4'], [6, '6'], [8, '8']], width, v => { width = v; build(); redraw(); });
  seg(L.side, 'Activation', [['tanh', 'Tanh (smooth)'], ['relu', 'ReLU (sharp)']], act, v => { act = v; build(); redraw(); });
  slider(L.side, { label: 'Learning rate', min: .003, max: .1, step: .001, value: lr, fmt: v => v.toFixed(3), on: v => lr = v });
  L.side.append(h('div', { class: 'small' }, 'Lines: orange = positive weight, blue = negative; thicker = stronger. Try the spiral with 1 layer of 2 neurons. It can’t do it. Give it more and it can.'));
  function redraw(l, a) { diag.draw(); outC.draw(); S('ep', epoch); if (l != null) { S('loss', l.toFixed(3)); S('acc', Math.round(a * 100) + '%'); } }
  build();
  let t = 0;
  loopWhileVisible(L.host, dt => { if (!running) return; t += dt; if (t < 1 / 20) return; t = 0; let res; for (let k = 0; k < 2; k++) res = trainEpoch(); redraw(...res); });
  redraw();
});
