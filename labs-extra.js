/* Extra labs: scaling laws, retrieval (RAG), how AI hears, bias from data. */
'use strict';

/* ---------- scaling laws (Chinchilla fit) ---------- */
LABS.push(function scalingLab() {
  const L = lab('lab-scaling', 'Predicted error for any model size and dataset size', 'Click the map, or use the sliders'); if (!L) return;
  const loss = (N, D) => 1.69 + 406.4 / Math.pow(N, .34) + 410.7 / Math.pow(D, .28);
  const n0 = 7, n1 = 12.4, d0 = 8, d1 = 14;
  let lN = 10.5, lD = 12;
  const M = [['GPT-3', 175e9, 300e9], ['Gopher', 280e9, 300e9], ['Chinchilla', 70e9, 1.4e12], ['Llama 2 70B', 70e9, 2e12], ['Llama 3 8B', 8e9, 15e12], ['Llama 3.1 405B', 405e9, 15.6e12]];
  const G = 140, off = document.createElement('canvas'); off.width = off.height = G; const oc = off.getContext('2d'); const im = oc.createImageData(G, G);
  let lo = Infinity, hi = -Infinity; const vals = new Float32Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const v = loss(10 ** (n0 + (n1 - n0) * i / (G - 1)), 10 ** (d1 - (d1 - d0) * j / (G - 1))); vals[j * G + i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const ramp = [[10, 12, 40], [40, 30, 110], [110, 50, 160], [210, 80, 120], [250, 150, 70], [255, 230, 140]];
  for (let k = 0; k < G * G; k++) { let t = 1 - clamp((Math.log(vals[k] - 1.6) - Math.log(lo - 1.6)) / (Math.log(hi - 1.6) - Math.log(lo - 1.6)), 0, 1);
    const band = Math.abs(((t * 12) % 1) - .5) < .05 ? 1.25 : 1; t *= ramp.length - 1; const a = Math.floor(t), u = t - a, c0 = ramp[a], c1 = ramp[Math.min(a + 1, ramp.length - 1)];
    for (let c = 0; c < 3; c++) im.data[k * 4 + c] = Math.min(255, (c0[c] + (c1[c] - c0[c]) * u) * .62 * band); im.data[k * 4 + 3] = 255; }
  oc.putImageData(im, 0, 0);
  const wrap = h('div', { style: 'width:100%' }); L.stage.append(wrap);
  const PADL = 54, PADB = 40;
  const cv = sharpCanvas(wrap, 1.35, draw); cv.cv.style.cursor = 'crosshair';
  const X = (ln, W) => PADL + (ln - n0) / (n1 - n0) * (W - PADL - 10), Y = (ld, H) => 8 + (d1 - ld) / (d1 - d0) * (H - PADB - 8);
  function draw(ctx, W, H) {
    ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, PADL, 8, W - PADL - 10, H - PADB - 8);
    ctx.save(); ctx.beginPath(); ctx.rect(PADL, 8, W - PADL - 10, H - PADB - 8); ctx.clip();
    // iso-compute lines: C = 6 N D
    ctx.font = '600 9.5px Consolas,monospace';
    for (let lc = 18; lc <= 27; lc++) { const k = lc - Math.log10(6); ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(n0, W), Y(k - n0, H)); ctx.lineTo(X(n1, W), Y(k - n1, H)); ctx.stroke();
      const lx = clamp(k - d1 + .25, n0 + .1, n1 - .6); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillText('10' + sup(lc), X(lx, W) + 3, Y(k - lx, H) + 12); }
    ctx.setLineDash([]);
    // compute-optimal line: D = 20 N
    ctx.strokeStyle = 'rgba(98,240,168,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(n0, W), Y(n0 + Math.log10(20), H)); ctx.lineTo(X(n1, W), Y(n1 + Math.log10(20), H)); ctx.stroke();
    ctx.fillStyle = '#62f0a8'; ctx.save(); ctx.translate(X(8, W), Y(8 + Math.log10(20), H) - 6); ctx.rotate(-Math.atan2(Y(8, H) - Y(9, H), X(9, W) - X(8, W))); ctx.fillText('20 TOKENS PER PARAMETER', 0, 0); ctx.restore();
    for (const [n, N, D] of M) { const x = X(Math.log10(N), W), y = Y(Math.log10(D), H); ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '600 11px Inter,Segoe UI,sans-serif'; const o = { 'GPT-3': [-8, -8, 'right'], 'Gopher': [8, 12, 'left'], 'Chinchilla': [-8, -6, 'right'], 'Llama 2 70B': [8, 13, 'left'] }[n] || [8, 4, 'left']; ctx.textAlign = o[2]; ctx.fillText(n, x + o[0], y + o[1]); ctx.textAlign = 'left'; }
    const x = X(lN, W), y = Y(lD, H); ctx.strokeStyle = '#5ee7ff'; ctx.lineWidth = 2.5; ctx.shadowColor = '#5ee7ff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x + 16, y); ctx.moveTo(x, y - 16); ctx.lineTo(x, y + 16); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '600 10px Consolas,monospace'; ctx.textAlign = 'center';
    for (let k = 7; k <= 12; k++) ctx.fillText(fmtN(10 ** k), X(k, W), H - PADB + 16);
    ctx.fillText('MODEL SIZE (PARAMETERS) →', (PADL + W) / 2, H - 6); ctx.textAlign = 'right';
    for (let k = 8; k <= 14; k++) ctx.fillText(fmtN(10 ** k), PADL - 6, Y(k, H) + 4);
    ctx.save(); ctx.translate(12, H / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('TRAINING TOKENS →', 0, 0); ctx.restore(); ctx.textAlign = 'left';
  }
  function sup(n) { return String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''); }
  function fmtN(v) { return v >= 1e12 ? +(v / 1e12).toPrecision(2) + 'T' : v >= 1e9 ? +(v / 1e9).toPrecision(3) + 'B' : v >= 1e6 ? +(v / 1e6).toPrecision(3) + 'M' : String(Math.round(v)); }
  cv.cv.addEventListener('click', e => { const r = cv.cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    lN = clamp(n0 + (mx - PADL) / (r.width - PADL - 10) * (n1 - n0), n0, n1); lD = clamp(d1 - (my - 8) / (r.height - PADB - 8) * (d1 - d0), d0, d1); upd(); });
  const S = stats(L.side, [['l', 'Predicted loss'], ['c', 'Compute (FLOPs)'], ['r', 'Tokens / param']]);
  const sN = slider(L.side, { label: 'Parameters', min: n0, max: n1, step: .01, value: lN, fmt: v => fmtN(10 ** v), on: v => { lN = v; upd(); } });
  const sD = slider(L.side, { label: 'Training tokens', min: d0, max: d1, step: .01, value: lD, fmt: v => fmtN(10 ** v), on: v => { lD = v; upd(); } });
  const verdict = h('div', { class: 'note' }); L.side.append(verdict);
  L.side.append(h('div', { class: 'small' }, 'Brighter = lower loss (better). Dashed lines join choices that cost the same compute. For a fixed budget, the best spot on each dashed line sits near the green line.'));
  function upd() {
    sN.set(lN); sD.set(lD); cv.draw(); const N = 10 ** lN, D = 10 ** lD, C = 6 * N * D, ratio = D / N;
    S('l', loss(N, D).toFixed(3)); const e = Math.floor(Math.log10(C)); S('c', (C / 10 ** e).toFixed(1) + '×10' + sup(e)); S('r', ratio >= 10 ? Math.round(ratio) : ratio >= .1 ? ratio.toFixed(1) : ratio.toFixed(3));
    verdict.className = 'note' + (ratio < 5 ? ' warm' : '');
    verdict.innerHTML = ratio < 5 ? '<b>Too big for its data.</b> The same compute would buy lower loss with a smaller model trained on more tokens. Several models before 2022 were like this.'
      : ratio > 100 ? '<b>Deliberately “over-trained”.</b> Not the cheapest way to reach this loss in training, but the small model is much cheaper to run for millions of users. Many modern models do this.'
      : '<b>Near compute-optimal.</b> For this budget, the split between model size and data is about right.';
  }
  upd();
});

/* ---------- retrieval-augmented generation ---------- */
LABS.push(function ragLab() {
  const L = lab('lab-rag', 'A company assistant, with and without retrieval', 'Pick a question'); if (!L) return;
  const DOCS = [
    ['Holidays', 'Full-time staff get 25 days of paid holiday a year, plus public holidays. Up to 5 unused days can be carried into the next year.'],
    ['Working from home', 'Staff may work from home up to 3 days a week with their manager’s approval.'],
    ['Expenses', 'Submit receipts within 30 days. Meals while travelling for work are covered up to £40 a day.'],
    ['Sick leave', 'Tell your manager before 10am on the first day of sickness. A doctor’s note is needed after 7 days off.'],
    ['Parental leave', 'New parents get 26 weeks of leave at full pay, which can start up to 2 weeks before the due date.'],
    ['Equipment', 'Every new starter gets a laptop and £300 to spend on home-office equipment.'],
    ['Learning', 'Each employee has a £1,000 yearly budget for courses, books and conferences.'],
    ['The office', 'The office is open 7am to 8pm on weekdays. Visitors must sign in at reception.']];
  const Q = [
    { q: 'How many holiday days do I get, and can I carry them over?', sim: [.91, .32, .21, .44, .38, .12, .18, .27],
      yes: 'You get 25 days of paid holiday a year, plus public holidays, and you can carry up to 5 unused days into next year. [1]',
      no: 'At Northwind you get 30 days of holiday a year. Unused days can’t be carried over.', made: true },
    { q: 'Can I claim dinner on a work trip?', sim: [.22, .19, .88, .15, .08, .31, .24, .12],
      yes: 'Yes. Meals while travelling for work are covered up to £40 a day. Submit the receipt within 30 days. [3]',
      no: 'Many companies pay for reasonable meals on business trips, often £25–£50 a day, but I don’t know your company’s limit. Check your expenses policy.', made: false },
    { q: 'I feel ill today. What do I need to do?', sim: [.35, .41, .12, .93, .29, .09, .11, .30],
      yes: 'Tell your manager before 10am today. If you end up off for more than 7 days, you’ll need a doctor’s note. [4]',
      no: 'Let your manager know as early as you can. Rules on doctor’s notes vary between companies and countries.', made: false },
    { q: 'Can I work from home on Fridays?', sim: [.27, .92, .14, .20, .11, .36, .10, .45],
      yes: 'Yes, with your manager’s approval: you can work from home up to 3 days a week, so Fridays can be one of them. [2]',
      no: 'Yes! Northwind runs a “Flexible Fridays” scheme, so everyone works from home every Friday.', made: true }];
  let qi = 0, on = true, timer = 0;
  const v = h('div', { class: 'duo', style: 'width:100%;display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start' }); L.stage.append(v);
  const lib = h('div', { style: 'display:flex;flex-direction:column;gap:6px' }), right = h('div', { style: 'display:flex;flex-direction:column;gap:10px' }); v.append(lib, right);
  seg(L.side, 'Question', Q.map((q, i) => [i, q.q]), qi, i => { qi = i; run(); });
  seg(L.side, 'Retrieval', [[true, 'On: search the handbook'], [false, 'Off: memory only']], on, x => { on = x; run(); });
  const note = h('div', { class: 'note' }); L.side.append(note);
  function run() {
    clearInterval(timer); const q = Q[qi]; const order = q.sim.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]); const top = new Set(on ? order.slice(0, 2).filter(x => x[0] >= .6).map(x => x[1]) : []);
    lib.innerHTML = ''; lib.append(h('div', { class: 'lbl' }, on ? 'Handbook pages, by similarity to the question' : 'Handbook (not searched)'));
    DOCS.forEach(([t, body], i) => { const s = q.sim[i], hit = top.has(i);
      lib.append(h('div', { style: `padding:8px 12px;border-radius:10px;border:1px solid ${hit ? 'var(--c1)' : 'var(--line)'};background:${hit ? 'rgba(94,231,255,.08)' : 'rgba(255,255,255,.02)'};opacity:${on ? (hit ? 1 : .55) : .35};transition:.4s` },
        h('div', { style: 'display:flex;justify-content:space-between;gap:8px;font-size:13.5px' }, h('b', { style: 'font-weight:650' }, `[${i + 1}] ${t}`), on ? h('span', { class: 'mono', style: `color:${hit ? 'var(--c1)' : 'var(--ink3)'}` }, s.toFixed(2)) : null),
        on ? h('div', { style: 'height:3px;border-radius:3px;background:rgba(255,255,255,.05);margin-top:6px;overflow:hidden' }, h('div', { style: `height:100%;width:0;background:${hit ? 'var(--c1)' : 'var(--ink4)'};transition:width .7s ${i * .05}s` })) : null)); });
    requestAnimationFrame(() => lib.querySelectorAll('[style*="width: 0"]').forEach((b, k) => { b.style.width = (q.sim[k] * 100) + '%'; }));
    right.innerHTML = '';
    right.append(h('div', { class: 'lbl' }, 'What goes into the context window'));
    const ctxBox = h('div', { class: 'mono', style: 'font-size:12.5px;line-height:1.55;padding:12px 14px;border-radius:12px;border:1px dashed var(--line2);color:var(--ink2);white-space:pre-wrap' });
    ctxBox.textContent = (on ? [...top].map(i => `[${i + 1}] ${DOCS[i][1]}`).join('\n\n') + '\n\n' : '(nothing but the question)\n\n') + 'Question: ' + q.q; right.append(ctxBox);
    right.append(h('div', { class: 'lbl' }, 'Assistant'));
    const bub = h('div', { style: 'padding:13px 16px;border-radius:14px 14px 14px 4px;background:rgba(255,255,255,.03);border:1px solid var(--line2);font-size:15.5px;line-height:1.5;min-height:60px' }); right.append(bub);
    const text = on ? q.yes : q.no; let k = 0;
    timer = setTimeout(function tick() { k += 2; bub.textContent = text.slice(0, k); if (k < text.length) timer = setTimeout(tick, 14); else finish(); }, on ? 700 : 200);
    function finish() { bub.innerHTML = ''; const parts = text.split(/(\[\d\])/); parts.forEach(p => bub.append(/^\[\d\]$/.test(p) ? h('span', { class: 'mono', style: 'color:var(--c1);font-size:12.5px;padding:1px 5px;border-radius:5px;background:rgba(94,231,255,.12)' }, p) : p));
      if (!on && q.made) { bub.style.borderColor = 'rgba(255,95,143,.5)'; bub.append(h('div', { style: 'margin-top:8px;font:700 12px var(--mono);color:var(--c4)' }, '⚠ MADE UP. The handbook says nothing like this.')); }
      else if (!on) bub.append(h('div', { style: 'margin-top:8px;font:700 12px var(--mono);color:var(--c3)' }, 'VAGUE. It doesn’t know your company’s rules.'));
      else { bub.style.borderColor = 'rgba(98,240,168,.45)'; bub.append(h('div', { style: 'margin-top:8px;font:700 12px var(--mono);color:var(--c5)' }, '✓ GROUNDED in the handbook, with a source you can check.')); } }
    note.innerHTML = on ? 'The question was turned into an embedding and compared with every page. Only pages that scored as a close match were pasted in, so the answer comes from the text, not from memory.'
      : q.made ? 'Without the handbook, the model filled the gap with something plausible and stated it confidently. That’s a hallucination.' : 'Without the handbook, an honest model can only give general advice.';
  }
  run();
});

/* ---------- how AI hears: waveform and spectrogram ---------- */
LABS.push(function audioLab() {
  const L = lab('lab-audio', 'Waveform and spectrogram', 'Pick a sound, then Play'); if (!L) return;
  const SR = 16000, DUR = 1.3, NS = Math.round(SR * DUR);
  const env = (t, a = .03, r = .12) => Math.min(1, t / a, (DUR - t) / r);
  function vowel(F, f0 = 130, glide) { const x = new Float32Array(NS); for (let k = 1; k * f0 < 7000; k++) { const f = k * f0;
      for (let i = 0; i < NS; i++) { const t = i / SR, u = glide ? clamp((t - .3) / .6, 0, 1) : 0; const FF = glide ? F.map((v, j) => lerp(v, glide[j], u)) : F;
        const g = .02 + FF.reduce((s, Fm, j) => s + [1, .8, .5][j] / (1 + ((f - Fm) / (50 + Fm * .04)) ** 2) ** 2, 0); x[i] += g * Math.sin(2 * Math.PI * f * t * (1 + .004 * Math.sin(2 * Math.PI * 5 * t))) / Math.sqrt(k) * env(t); } } return x; }
  const S = {
    'Whistle': () => Float32Array.from({ length: NS }, (_, i) => { const t = i / SR; return Math.sin(2 * Math.PI * 1500 * t + 3 * Math.sin(2 * Math.PI * 6 * t)) * env(t); }),
    'Rising siren': () => { let ph = 0; return Float32Array.from({ length: NS }, (_, i) => { const t = i / SR, f = 300 * Math.pow(12, t / DUR); ph += 2 * Math.PI * f / SR; return Math.sin(ph) * env(t); }); },
    'Piano-ish chord': () => Float32Array.from({ length: NS }, (_, i) => { const t = i / SR; let s = 0; for (const f of [261.6, 329.6, 392]) for (let k = 1; k <= 6; k++) s += Math.sin(2 * Math.PI * f * k * t) * Math.exp(-t * (2 + k)) / k; return s * Math.min(1, t / .005); }),
    'Vowel “ah”': () => vowel([730, 1090, 2440]),
    'Vowel “ee”': () => vowel([270, 2290, 3010]),
    '“ah” → “ee”': () => vowel([730, 1090, 2440], 130, [270, 2290, 3010]),
    'Clap': () => { const r = rng(4); return Float32Array.from({ length: NS }, (_, i) => { const t = i / SR, hit = t < .4 ? Math.exp(-(t - .1) * 40) * (t > .1) : Math.exp(-(t - .7) * 40) * (t > .7); return (r() * 2 - 1) * hit; }); } };
  let key = 'Vowel “ah”', sig, spec, frames, bins, mx, play = null;
  const W = 512, HOP = 96;
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) {
      const ur = re[i + j], ui = im[i + j], vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
      re[i + j] = ur + vr; im[i + j] = ui + vi; re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
  function analyse() { sig = S[key](); let p = 0; for (const v of sig) p = Math.max(p, Math.abs(v)); for (let i = 0; i < NS; i++) sig[i] /= p || 1;
    frames = Math.floor((NS - W) / HOP); bins = W / 2; spec = new Float32Array(frames * bins); mx = -Infinity;
    const re = new Float64Array(W), im = new Float64Array(W);
    for (let f = 0; f < frames; f++) { for (let i = 0; i < W; i++) { re[i] = sig[f * HOP + i] * (.5 - .5 * Math.cos(2 * Math.PI * i / (W - 1))); im[i] = 0; } fft(re, im);
      for (let b = 0; b < bins; b++) { const v = Math.log10(re[b] * re[b] + im[b] * im[b] + 1e-9); spec[f * bins + b] = v; mx = Math.max(mx, v); } } }
  const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:10px' }); L.stage.append(v);
  v.append(h('div', { class: 'lbl' }, 'Waveform: air pressure over time'));
  const wave = sharpCanvas(v, 6, (ctx, Wd, Hd) => { ctx.clearRect(0, 0, Wd, Hd); ctx.strokeStyle = '#5ee7ff'; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0; x < Wd; x++) { const a = Math.floor(x / Wd * NS), b = Math.floor((x + 1) / Wd * NS); let lo = 1, hi = -1; for (let i = a; i < b; i++) { lo = Math.min(lo, sig[i]); hi = Math.max(hi, sig[i]); } ctx.moveTo(x + .5, Hd / 2 - hi * Hd * .45); ctx.lineTo(x + .5, Hd / 2 - lo * Hd * .45); } ctx.stroke(); head(ctx, Wd, Hd); });
  v.append(h('div', { class: 'lbl' }, 'Spectrogram: which pitches are loud, moment by moment'));
  const so = document.createElement('canvas'), sctx = so.getContext('2d');
  const sp = sharpCanvas(v, 2.6, (ctx, Wd, Hd) => {
    so.width = frames; so.height = bins; const img = sctx.createImageData(frames, bins);
    const col = t => { const st = [[4, 4, 16], [50, 16, 90], [150, 40, 120], [235, 90, 70], [255, 190, 80], [255, 250, 200]]; t = clamp(t, 0, 1) * (st.length - 1); const a = Math.floor(t), u = t - a, c0 = st[a], c1 = st[Math.min(a + 1, st.length - 1)]; return c0.map((c, i) => c + (c1[i] - c) * u); };
    for (let f = 0; f < frames; f++) for (let b = 0; b < bins; b++) { const c = col((spec[f * bins + b] - (mx - 4.5)) / 4.5); const k = ((bins - 1 - b) * frames + f) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; }
    sctx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(so, 34, 0, Wd - 34, Hd);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = '600 9.5px Consolas,monospace'; ctx.textAlign = 'right';
    for (const k of [0, 2, 4, 6, 8]) ctx.fillText(k + 'k', 28, Hd - k / 8 * Hd + (k ? 9 : -2)); ctx.textAlign = 'left'; ctx.fillText('Hz', 2, 10); head(ctx, Wd, Hd, 34); });
  function head(ctx, Wd, Hd, ox = 0) { if (!play) return; const t = (performance.now() - play) / 1000 / DUR; if (t > 1) return; const x = ox + t * (Wd - ox); ctx.fillStyle = '#fff'; ctx.fillRect(x, 0, 2, Hd); }
  seg(L.side, 'Sound', Object.keys(S), key, k => { key = k; analyse(); wave.draw(); sp.draw(); desc(); });
  let ac = null;
  button(L.side, '▶ Play sound', () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const b = ac.createBuffer(1, NS, SR); b.getChannelData(0).set(sig.map(x => x * .5)); const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(); play = performance.now(); } catch (e) { } }, 'pri');
  const note = h('div', { class: 'note' }); L.side.append(note);
  const D = { 'Whistle': 'One pure pitch: a single bright line. The wobble is vibrato.', 'Rising siren': 'One pitch sliding upward: the line climbs over time.',
    'Piano-ish chord': 'Three notes, each with overtones (multiples of its pitch), fading away. Stacked lines that dim.',
    'Vowel “ah”': 'A voice makes many evenly spaced harmonics. The mouth shape boosts some bands (formants): for “ah”, two low bands close together.',
    'Vowel “ee”': 'Same voice, same pitch, but “ee” puts one band very low and another very high. The pattern, not the pitch, says which vowel it is.',
    '“ah” → “ee”': 'Watch the bands glide as the mouth changes shape. Speech recognisers read exactly these moving patterns.',
    'Clap': 'Noise has energy at every pitch at once: a vertical stripe, sharp at the start.' };
  function desc() { note.textContent = D[key]; }
  loopWhileVisible(L.host, () => { if (play && performance.now() - play < DUR * 1000 + 100) { wave.draw(); sp.draw(); } });
  analyse(); desc(); requestAnimationFrame(() => { wave.draw(); sp.draw(); });
});

/* ---------- bias from data ---------- */
LABS.push(function biasLab() {
  const L = lab('lab-bias', 'A model learning from past decisions', 'Move the sliders'); if (!L) return;
  let bias = .8, useGroup = true, proxy = .7;
  const N = 800;
  function people(seed) { const r = rng(seed); return Array.from({ length: N }, (_, i) => { const g = i % 2, q = gauss(r), p = proxy * (2 * g - 1) + gauss(r) * .6; return { g, q, p, noise: gauss(r) }; }); }
  let train, test, w;
  function fitModel() {
    train = people(7); test = people(99);
    for (const x of train) x.y = (x.q + .45 * x.noise - bias * x.g) > 0 ? 1 : 0;
    const feats = x => useGroup ? [x.q, 2 * x.g - 1, x.p] : [x.q, x.p];
    w = new Array(feats(train[0]).length + 1).fill(0);
    for (let it = 0; it < 400; it++) { const g = new Array(w.length).fill(0);
      for (const x of train) { const f = feats(x); let z = w[w.length - 1]; f.forEach((v, k) => z += w[k] * v); const e = sigmoid(z) - x.y; f.forEach((v, k) => g[k] += e * v); g[w.length - 1] += e; }
      for (let k = 0; k < w.length; k++) w[k] -= .9 * g[k] / N; }
    for (const x of test) { const f = feats(x); let z = w[w.length - 1]; f.forEach((v, k) => z += w[k] * v); x.pred = sigmoid(z) > .5; }
  }
  const rate = (P, g, fn) => { const s = P.filter(x => x.g === g); return s.filter(fn).length / s.length; };
  const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:16px' }); L.stage.append(v);
  const bars = h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:16px' }); v.append(bars);
  v.append(h('div', { class: 'lbl' }, 'New applicants, by qualification (left = weaker, right = stronger). Filled = model approves'));
  const sc = sharpCanvas(v, 3.6, (ctx, Wd, Hd) => { ctx.clearRect(0, 0, Wd, Hd); const r = rng(3);
    ctx.font = '600 10.5px Consolas,monospace'; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillText('GROUP A', 0, Hd * .27); ctx.fillText('GROUP B', 0, Hd * .77);
    for (const x of test.slice(0, 500)) { const px = 70 + (clamp(x.q, -2.6, 2.6) + 2.6) / 5.2 * (Wd - 80), py = (x.g ? .75 : .25) * Hd + (r() - .5) * Hd * .34; const c = x.g ? '#ffb454' : '#5ee7ff';
      ctx.beginPath(); ctx.arc(px, py, 3.4, 0, 7); if (x.pred) { ctx.fillStyle = c; ctx.fill(); } else { ctx.strokeStyle = c + '88'; ctx.lineWidth = 1.2; ctx.stroke(); } }
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(60, Hd / 2); ctx.lineTo(Wd, Hd / 2); ctx.stroke(); });
  const St = stats(L.side, [['gap', 'Approval gap'], ['wg', 'Weight on group'], ['wp', 'Weight on postcode']]);
  slider(L.side, { label: 'Bias in past decisions', min: 0, max: 1.5, step: .01, value: bias, fmt: v => v < .05 ? 'none' : v < .5 ? 'mild' : v < 1 ? 'strong' : 'severe', on: v => { bias = v; upd(); } });
  seg(L.side, 'Group column', [[true, 'Model can see it'], [false, 'Deleted']], useGroup, x => { useGroup = x; upd(); });
  slider(L.side, { label: 'How much postcode reveals group', min: 0, max: 1.2, step: .01, value: proxy, fmt: v => v < .1 ? 'nothing' : v < .5 ? 'a little' : v < .9 ? 'a lot' : 'almost everything', on: v => { proxy = v; upd(); } });
  const note = h('div', { class: 'note' }); L.side.append(note);
  function barBlock(title, a, b) { const box = h('div', { style: 'padding:14px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.02)' }, h('div', { class: 'lbl', style: 'margin-bottom:10px' }, title));
    for (const [n, val, c] of [['Group A', a, '#5ee7ff'], ['Group B', b, '#ffb454']]) box.append(h('div', { style: 'display:grid;grid-template-columns:64px 1fr 44px;gap:8px;align-items:center;margin:6px 0' }, h('span', { style: 'font-size:13px;color:var(--ink2)' }, n),
      h('div', { style: 'height:14px;border-radius:5px;background:rgba(255,255,255,.05);overflow:hidden' }, h('div', { style: `height:100%;width:${val * 100}%;background:${c};transition:width .4s` })), h('span', { class: 'mono', style: 'font-size:13px;text-align:right' }, Math.round(val * 100) + '%')));
    return box; }
  function upd() {
    fitModel(); const pa = rate(train, 0, x => x.y), pb = rate(train, 1, x => x.y), ma = rate(test, 0, x => x.pred), mb = rate(test, 1, x => x.pred);
    bars.innerHTML = ''; bars.append(barBlock('Past human decisions (training data)', pa, pb), barBlock('The trained model’s decisions', ma, mb));
    const gap = Math.round((ma - mb) * 100); St('gap', gap + ' pts'); St('wg', useGroup ? w[1].toFixed(2) : 'deleted'); St('wp', w[useGroup ? 2 : 1].toFixed(2)); sc.draw();
    note.className = 'note' + (gap > 8 ? ' warm' : '');
    note.innerHTML = bias < .05 ? 'The past decisions were fair, so the model is fair too. Both groups are equally qualified and get approved at similar rates.'
      : useGroup ? `The model learned a <b>negative weight on group B</b>. It approves group B ${gap} points less often, though both groups are equally qualified. It copied the past.`
      : proxy < .1 ? 'Group deleted, and postcode reveals nothing about group, so the model has no way to tell the groups apart. The gap closes.'
      : `Group deleted, but the model put weight on <b>postcode</b> instead, because postcode reveals group. The gap is still ${gap} points. The bias moved into a proxy.`;
  }
  upd();
});
