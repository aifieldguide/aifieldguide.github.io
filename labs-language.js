/* Part 3 labs: tokens, embeddings, attention, next-token sampling. */
'use strict';
const TOKCOL = ['#5ee7ff', '#a77bff', '#ffb454', '#62f0a8', '#ff5f8f', '#7fb0ff', '#ffe066'];

/* ---------- tokens ---------- */
LABS.push(function tokensLab() {
  const L = lab('lab-tokens', 'Tokeniser', 'Pick a sentence'); if (!L) return;
  const S = [
    ['A simple sentence', ['I', ' love', ' learning', ' about', ' AI', '!']],
    ['A long word', ['Un', 'believ', 'ably', ',', ' the', ' chat', 'bot', ' answered', '.']],
    ['“strawberry”', ['How', ' many', ' r', "'s", ' in', ' str', 'aw', 'berry', '?']],
    ['Numbers', ['The', ' year', ' 202', '6', ' has', ' 365', ' days', '.']],
    ['Code', ['def', ' add', '(a', ',', ' b', '):', ' return', ' a', ' +', ' b']],
    ['Japanese', ['こん', 'にち', 'は', '、', '世', '界']],
    ['A monster word', ['ant', 'idis', 'establish', 'ment', 'arian', 'ism']],
    ['Emoji', ['I', ' ', '❤', '️', ' pizza', ' 🍕']]];
  const view = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:26px;padding:10px 6px' }); L.stage.append(view);
  const raw = h('div', { style: 'font:500 clamp(20px,2.2vw,30px) var(--font);color:#fff;letter-spacing:-.01em;min-height:1.4em' });
  const arrow = h('div', { class: 'lbl' }, '↓  chopped into tokens');
  const chips = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;min-height:52px' });
  const arrow2 = h('div', { class: 'lbl' }, '↓  each token becomes a number (example IDs)');
  const ids = h('div', { class: 'mono', style: 'font-size:15px;color:var(--ink2);line-height:2;word-break:break-word' });
  view.append(raw, arrow, chips, arrow2, ids);
  const St = stats(L.side, [['ch', 'Characters'], ['tk', 'Tokens'], ['r', 'Chars / token']]);
  const sel = seg(L.side, 'Sentence', S.map((s, i) => [i, s[0]]), 0, show);
  const note = h('div', { class: 'note' }); L.side.append(note);
  const notes = ['Common words are one token each, and most carry their leading space with them: “ love” is a different token from “love”.',
    'A rare word gets built from pieces. The model learns what “Un” + “believ” + “ably” means from seeing the pieces in many places.',
    'The model never sees the letters r-r-r. It sees “str”, “aw”, “berry”. Counting letters means recalling how each piece is spelled. That’s why this question used to trip up many models.',
    'Numbers split in uneven chunks (“202” + “6”), one reason plain arithmetic used to be a weak spot.',
    'Code is tokenised like any text. Symbols and indentation all cost tokens.',
    'Languages with less training text tend to need more tokens per word, so they cost more and fit less in the window.',
    'Long words get split into familiar fragments. Nothing is “unknown”: any text can be built from pieces, even single bytes.',
    'Emoji are often several tokens: the heart here is a symbol plus an invisible “show me as colour emoji” character.'];
  const hash = s => { let x = 2166136261; for (const c of s) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619); } return (x >>> 0) % 100000; };
  function show(i) {
    const [, toks] = S[i]; const text = toks.join('');
    raw.textContent = text; chips.innerHTML = ''; ids.innerHTML = '';
    toks.forEach((t, k) => { const c = TOKCOL[k % TOKCOL.length];
      const chip = h('span', { class: 'chip', style: `border-color:${c}66;background:${c}14;color:#fff;animation:tokin .45s ${k * 0.06}s both cubic-bezier(.2,.8,.2,1)` }, t.replace(/ /g, '␣'));
      chips.append(chip);
      ids.append(h('span', { style: `color:${c};margin-right:12px` }, String(hash(t)))); });
    St('ch', [...text].length); St('tk', toks.length); St('r', ([...text].length / toks.length).toFixed(1));
    note.textContent = notes[i];
  }
  const st = h('style', {}, '@keyframes tokin{from{opacity:0;transform:translateY(10px) scale(.9)}to{opacity:1;transform:none}}'); document.head.append(st);
  L.side.append(h('div', { class: 'small' }, '␣ marks a space. Splits are illustrative: every model family has its own tokeniser with its own vocabulary, typically tens of thousands to a quarter of a million tokens.'));
  show(0);
});

/* ---------- embeddings ---------- */
LABS.push(function embeddingsLab() {
  const L = lab('lab-embeddings', 'A map of meaning (squashed to 2-D)', 'Click a word, or run an analogy'); if (!L) return;
  const W = [
    // royalty & people (parallelogram: gender direction = down, royal direction = right)
    ['man', -.78, .02, 0], ['woman', -.78, -.3, 0], ['king', -.42, .02, 0], ['queen', -.42, -.3, 0], ['boy', -.95, .12, 0], ['girl', -.95, -.2, 0], ['prince', -.3, .14, 0], ['princess', -.3, -.18, 0],
    // countries and capitals (capital direction = right)
    ['France', .2, .72, 1], ['Paris', .5, .72, 1], ['Japan', .2, .46, 1], ['Tokyo', .5, .46, 1], ['Italy', .16, .6, 1], ['Rome', .46, .6, 1], ['Egypt', .24, .34, 1], ['Cairo', .54, .34, 1],
    // verbs (-ing direction = right)
    ['walk', .28, -.36, 2], ['walking', .62, -.36, 2], ['swim', .28, -.62, 2], ['swimming', .62, -.62, 2], ['run', .22, -.49, 2], ['running', .56, -.49, 2],
    // animals
    ['cat', -.72, .62, 3], ['dog', -.62, .7, 3], ['kitten', -.82, .55, 3], ['puppy', -.7, .79, 3], ['wolf', -.48, .78, 3], ['lion', -.55, .55, 3],
    // food
    ['pizza', -.15, -.8, 4], ['pasta', -.05, -.72, 4], ['sushi', -.25, -.66, 4], ['bread', -.12, -.9, 4], ['apple', -.38, -.82, 4], ['banana', -.45, -.72, 4],
    // tech
    ['computer', .82, .1, 5], ['laptop', .9, .2, 5], ['phone', .78, -.02, 5], ['robot', .7, .2, 5], ['AI', .86, -.1, 5], ['software', .94, .04, 5]];
  const GC = ['#ff7fc0', '#5ee7ff', '#62f0a8', '#ffb454', '#ffe066', '#a77bff'], GN = ['People', 'Places', 'Actions', 'Animals', 'Food', 'Technology'];
  const pts = W.map(([w, x, y, g]) => ({ w, x, y, g }));
  const byW = Object.fromEntries(pts.map(p => [p.w, p]));
  let sel = null, anal = null, t0 = 0, hover = null;
  const wrap = h('div', { style: 'width:100%' }); L.stage.append(wrap);
  const cv = sharpCanvas(wrap, 1.45, draw);
  const X = (x, Wd) => (x * .9 + 1) / 2 * Wd, Y = (y, Hd) => (1 - (y * .88)) / 2 * Hd;
  function arrow(ctx, x0, y0, x1, y1, col, wdt = 2.5) { const a = Math.atan2(y1 - y0, x1 - x0); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * 8, y1 - Math.sin(a) * 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - .4) * 12, y1 - Math.sin(a - .4) * 12); ctx.lineTo(x1 - Math.cos(a + .4) * 12, y1 - Math.sin(a + .4) * 12); ctx.fill(); }
  function draw(ctx, Wd, Hd) {
    ctx.clearRect(0, 0, Wd, Hd);
    ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 1; for (let i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo(i * Wd / 10, 0); ctx.lineTo(i * Wd / 10, Hd); ctx.moveTo(0, i * Hd / 10); ctx.lineTo(Wd, i * Hd / 10); ctx.stroke(); }
    const near = sel ? pts.filter(p => p !== sel).map(p => [p, Math.hypot(p.x - sel.x, p.y - sel.y)]).sort((a, b) => a[1] - b[1]).slice(0, 5) : [];
    for (const [p, d] of near) { ctx.strokeStyle = `rgba(255,255,255,${.5 - d * .3})`; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(sel.x, Wd), Y(sel.y, Hd)); ctx.lineTo(X(p.x, Wd), Y(p.y, Hd)); ctx.stroke(); }
    ctx.setLineDash([]);
    const dim = sel || anal; const hi = new Set(sel ? [sel, ...near.map(n => n[0])] : anal ? anal.words.map(w => byW[w]) : []);
    for (const p of pts) { const x = X(p.x, Wd), y = Y(p.y, Hd), on = hi.has(p) || p === hover;
      ctx.globalAlpha = dim && !on ? .28 : 1; ctx.beginPath(); ctx.arc(x, y, on ? 6 : 4.5, 0, 7); ctx.fillStyle = GC[p.g]; ctx.fill();
      ctx.font = `${on ? 700 : 500} ${on ? 15 : 13}px Inter,Segoe UI,sans-serif`; ctx.fillStyle = on ? '#fff' : 'rgba(230,235,245,.82)'; ctx.fillText(p.w, x + 9, y + 4.5); }
    ctx.globalAlpha = 1;
    if (anal) { const e = clamp((performance.now() - t0) / 2200, 0, 1); const [a, b, c, d] = anal.words.map(w => byW[w]);
      const p1 = e < .4 ? e / .4 : 1, p2 = clamp((e - .45) / .45, 0, 1);
      arrow(ctx, X(b.x, Wd), Y(b.y, Hd), X(lerp(b.x, a.x, p1), Wd), Y(lerp(b.y, a.y, p1), Hd), '#ffb454');
      if (p2 > 0) { const tx = c.x + (a.x - b.x) * p2, ty = c.y + (a.y - b.y) * p2; arrow(ctx, X(c.x, Wd), Y(c.y, Hd), X(tx, Wd), Y(ty, Hd), '#62f0a8', 3); }
      if (e >= 1) { ctx.beginPath(); ctx.arc(X(d.x, Wd), Y(d.y, Hd), 16, 0, 7); ctx.strokeStyle = '#62f0a8'; ctx.lineWidth = 2; ctx.stroke(); } }
    // legend
    ctx.font = '600 10.5px Consolas,monospace'; GN.forEach((n, i) => { ctx.fillStyle = GC[i]; ctx.fillRect(12, 12 + i * 17, 8, 8); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillText(n.toUpperCase(), 26, 20 + i * 17); });
  }
  const pick = e => { const r = cv.cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = null, bd = 26;
    for (const p of pts) { const d = Math.hypot(X(p.x, r.width) - mx, Y(p.y, r.height) - my); if (d < bd) { bd = d; best = p; } } return best; };
  cv.cv.addEventListener('click', e => { const p = pick(e); sel = p && p !== sel ? p : null; anal = null; info(); cv.draw(); });
  cv.cv.addEventListener('mousemove', e => { const p = pick(e); if (p !== hover) { hover = p; cv.cv.style.cursor = p ? 'pointer' : 'default'; cv.draw(); } });
  const box = h('div', { style: 'display:flex;flex-direction:column;gap:10px' }); L.side.append(box);
  const AN = [['king', 'man', 'woman', 'queen'], ['Paris', 'France', 'Japan', 'Tokyo'], ['swimming', 'swim', 'walk', 'walking'], ['puppy', 'dog', 'cat', 'kitten']];
  L.side.append(h('div', { class: 'lbl' }, 'Word arithmetic'));
  const ar = h('div', { style: 'display:flex;flex-direction:column;gap:6px' }); L.side.append(ar);
  AN.forEach(([a, b, c, d]) => { const bt = button(ar, '', () => { anal = { words: [a, b, c, d] }; sel = null; t0 = performance.now(); info(); }); bt.style.textAlign = 'left';
    bt.innerHTML = `<span class="mono">${a} − ${b} + ${c} = <b style="color:var(--c5)">?</b></span>`; });
  function info() {
    box.innerHTML = '';
    if (anal) { const [a, b, c, d] = anal.words; box.append(h('div', { class: 'note', html: `The arrow from <b>${b}</b> to <b>${a}</b> is a direction meaning something. Start at <b>${c}</b>, take the same step, and you land on <b style="color:var(--c5)">${d}</b>.` })); }
    else if (sel) { const near = pts.filter(p => p !== sel).map(p => [p, Math.hypot(p.x - sel.x, p.y - sel.y)]).sort((x, y) => x[1] - y[1]).slice(0, 5);
      box.append(h('div', { class: 'lbl' }, 'Closest to “' + sel.w + '”'), ...near.map(([p, d]) => h('div', { style: 'display:flex;justify-content:space-between;padding:7px 12px;border-radius:9px;border:1px solid var(--line);font-size:14.5px' }, p.w, h('span', { class: 'mono', style: 'color:var(--ink3)' }, (1 - d / 2).toFixed(2) + ' similar')))); }
    else box.append(h('div', { class: 'note' }, 'Words with related meanings cluster together. Click one to see its nearest neighbours.'));
  }
  loopWhileVisible(L.host, () => { if (anal && performance.now() - t0 < 2400) cv.draw(); });
  info();
});

/* ---------- attention ---------- */
LABS.push(function attentionLab() {
  const L = lab('lab-attention', 'Attention, made visible', 'Click a word to see where it looks'); if (!L) return;
  const base = ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too'];
  let end = 'tired', head = 'coref', focus = 7;
  const toks = () => [...base, end];
  const RA = (window.GPT2 || {}).att;
  function weights(i) {
    if (head === 'real' && RA) return RA.coref[end][i].slice();
    const T = toks(), n = T.length, w = new Array(n).fill(0.02);
    if (head === 'prev') { w[i] = .3; if (i > 0) w[i - 1] = .7; else w[i] = 1; }
    else if (head === 'coref') {
      if (i === 7) { const tgt = end === 'tired' ? 1 : 5, other = end === 'tired' ? 5 : 1; w[tgt] = .58; w[other] = .1; w[10] = .14; w[7] = .08; }
      else if (i === 10) { w[end === 'tired' ? 1 : 5] = .3; w[7] = .4; w[10] = .15; }
      else if (i === 5) { w[3] = .35; w[5] = .4; w[4] = .15; }
      else if (i === 1) { w[0] = .3; w[1] = .6; }
      else { w[i] = .55; if (i > 0) w[i - 1] = .25; }
    } else { // subject <-> verb
      const pairs = { 3: [1, .62], 2: [1, .55], 8: [7, .65], 10: [7, .5], 6: [3, .4], 5: [3, .5] };
      if (pairs[i]) { w[pairs[i][0]] = pairs[i][1]; w[i] = .2; } else w[i] = .7;
    }
    const s = w.reduce((a, b) => a + b, 0); return w.map(v => v / s);
  }
  const stageBox = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:18px' }); L.stage.append(stageBox);
  const arcs = sharpCanvas(stageBox, 3.2, drawArcs);
  const row = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:-6px' }); stageBox.append(row);
  const mat = sharpCanvas(stageBox, 2.4, drawMat);
  let chipEls = [];
  function chipsBuild() { row.innerHTML = ''; chipEls = toks().map((t, i) => { const b = h('button', { type: 'button', class: 'chip', style: 'font-size:15px' }, t); b.addEventListener('click', () => { focus = i; refresh(); }); b.addEventListener('mouseenter', () => { focus = i; refresh(); }); row.append(b); return b; }); }
  function centers(Wd) { const r = row.getBoundingClientRect(), c = arcs.cv.getBoundingClientRect(); return chipEls.map(b => { const q = b.getBoundingClientRect(); return (q.left + q.width / 2 - c.left) / c.width * Wd; }); }
  function drawArcs(ctx, Wd, Hd) {
    ctx.clearRect(0, 0, Wd, Hd); if (!chipEls.length) return;
    const cx = centers(Wd), w = weights(focus), base = Hd - 2;
    w.forEach((v, j) => { if (j === focus || v < .03) return; const x0 = cx[focus], x1 = cx[j], hgt = Math.min(Hd - 10, 20 + Math.abs(x1 - x0) * .45);
      ctx.strokeStyle = `rgba(94,231,255,${Math.min(1, .15 + v * 1.6)})`; ctx.lineWidth = 1 + v * 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, base); ctx.bezierCurveTo(x0, base - hgt, x1, base - hgt, x1, base); ctx.stroke(); });
    ctx.fillStyle = '#5ee7ff'; ctx.beginPath(); ctx.arc(cx[focus], base, 4, 0, 7); ctx.fill();
  }
  function drawMat(ctx, Wd, Hd) {
    ctx.clearRect(0, 0, Wd, Hd); const T = toks(), n = T.length, lw = 70, cell = Math.min((Wd - lw - 10) / n, (Hd - 58) / n), ox = lw + (Wd - lw - cell * n) / 2, oy = 52;
    ctx.font = '500 10.5px Consolas,monospace'; ctx.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < n; i++) { const w = weights(i);
      ctx.textAlign = 'right'; ctx.fillStyle = i === focus ? '#fff' : 'rgba(255,255,255,.45)'; ctx.fillText(T[i], ox - 6, oy + i * cell + cell * .68);
      for (let j = 0; j < n; j++) { const v = w[j]; ctx.fillStyle = `rgba(94,231,255,${Math.min(1, v * 1.5)})`; ctx.fillRect(ox + j * cell + 1, oy + i * cell + 1, cell - 2, cell - 2); }
      if (i === focus) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(ox, oy + i * cell, cell * n, cell); } }
    ctx.save(); for (let j = 0; j < n; j++) { ctx.translate(0, 0); ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.save(); ctx.translate(ox + j * cell + cell * .65, oy - 5); ctx.rotate(-Math.PI / 3.2); ctx.fillText(T[j], 0, 0); ctx.restore(); } ctx.restore();
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillText('EVERY WORD × EVERY WORD', 4, 12);
  }
  const ex = h('div', { class: 'note' });
  seg(L.side, 'Last word', [['tired', '…too tired'], ['wide', '…too wide']], end, v => { end = v; chipsBuild(); refresh(); });
  seg(L.side, 'Attention head', [['coref', 'Who is “it”?'], ['prev', 'Previous word'], ['syntax', 'Subject ↔ verb']].concat(RA ? [['real', 'Real GPT-2 head']] : []), head, v => { head = v; if (v === 'real') focus = 10; refresh(); });
  L.side.append(ex);
  L.side.append(h('div', { class: 'small' }, 'Top: arcs from the selected word, thicker = more attention. Bottom: the full grid. Each row is one word, each square how much it attends to each other word. Rows add up to 100%.'));
  function refresh() {
    chipEls.forEach((b, i) => { b.style.borderColor = i === focus ? '#5ee7ff' : ''; b.style.background = i === focus ? 'rgba(94,231,255,.14)' : ''; });
    arcs.draw(); mat.draw();
    const T = toks(), w = weights(focus); const top = w.map((v, j) => [v, j]).filter(([, j]) => j !== focus).sort((a, b) => b[0] - a[0])[0];
    if (head === 'real') { const a = Math.round(w[1] * 100), st = Math.round(w[5] * 100);
      ex.innerHTML = `Real weights from GPT-2 small (head ${RA.coref.head + 1} in layer ${RA.coref.layer + 1}, one of its 144 heads). ` + (focus === 10 ? `The last word <b>${end}</b> looks at <b style="color:var(--c1)">animal</b> ${a}% and <b style="color:var(--c1)">street</b> ${st}%.` : `<b>${T[focus]}</b> pays most attention to <b style="color:var(--c1)">${T[top[1]]}</b> (${Math.round(top[0] * 100)}%).`) + ' GPT-2 reads left to right, so each word can only look back: the grid is a triangle.'; return; }
    ex.innerHTML = focus === 7 && head === 'coref'
      ? `With “too <b>${end}</b>”, the word <b>it</b> looks mostly at <b style="color:var(--c1)">${end === 'tired' ? 'animal' : 'street'}</b>: animals get tired, streets are wide. One word changed and the meaning of “it” moved.`
      : `<b>${T[focus]}</b> pays most attention to <b style="color:var(--c1)">${T[top[1]]}</b> (${Math.round(top[0] * 100)}%).` + (head === 'coref' ? ' Click <b>it</b> to see the interesting one.' : '');
  }
  chipsBuild(); requestAnimationFrame(refresh); new ResizeObserver(() => arcs.draw()).observe(row);
});

/* ---------- next token ---------- */
LABS.push(function nextTokenLab() {
  const L = lab('lab-nexttoken', 'Generate, one token at a time', 'Press “Next token” or “Write it all”'); if (!L) return;
  // real GPT-2 outputs (data-gpt2.js): a tree of likely continuations, top-10 tokens with their raw scores at each step
  const G = (window.GPT2 || {}).next || {};
  const prompts = Object.keys(G);
  let prompt = prompts[0], out = [], path = [], T = .8, topP = .95, hist = null;
  function node() { let n = G[prompt]; for (const i of path) n = n && n.c ? n.c[i] : undefined; return n; }
  function dist() { const n = node(); if (!n || !n.t) return null; const raw = n.t; const z = raw.map(([, l]) => l / Math.max(.05, T)); const m = Math.max(...z);
    const e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); const pr = raw.map(([t], i) => ({ t, i, p: e[i] / s, saved: !!(n.c && n.c[i]) }));
    if (!pr.some(x => x.saved)) return null;
    const sorted = [...pr].sort((a, b) => b.p - a.p); let c = 0; for (const x of sorted) { x.keep = c < topP || c === 0; c += x.p; }
    return pr; }
  function sample(d) { let keep = d.filter(x => x.keep && x.saved); if (!keep.length) keep = d.filter(x => x.saved); const s = keep.reduce((a, b) => a + b.p, 0); let r = Math.random() * s; for (const x of keep) { r -= x.p; if (r <= 0) return x; } return keep[0]; }
  const take = x => { out.push(x.t); path.push(x.i); };
  const view = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:20px' }); L.stage.append(view);
  const text = h('div', { style: 'font:500 clamp(22px,2.3vw,32px) var(--font);line-height:1.35;color:#fff;min-height:2.8em;letter-spacing:-.01em' });
  const bars = h('div', { style: 'display:flex;flex-direction:column;gap:5px' });
  view.append(text, h('div', { class: 'lbl' }, 'Model’s probabilities for the next token'), bars);
  function render(flash) {
    text.innerHTML = ''; text.append(h('span', { style: 'color:var(--ink2)' }, prompt));
    out.forEach((t, i) => text.append(h('span', { style: `color:${TOKCOL[i % TOKCOL.length]};${i === out.length - 1 && flash ? 'animation:tokin .4s both' : ''}` }, t)));
    const d = dist(); bars.innerHTML = '';
    if (!d) { text.append(h('span', { style: 'display:inline-block;width:.55em;height:1em;background:var(--c1);margin-left:4px;vertical-align:-3px;opacity:.6' })); bars.append(h('div', { class: 'note warm' }, 'That’s the end of the paths we saved (about a dozen tokens). Press Start over to try another. The live model would keep going forever, scoring all 50,257 of its tokens at every step.')); return; }
    text.append(h('span', { style: 'display:inline-block;width:.55em;height:1em;background:var(--c1);margin-left:4px;vertical-align:-3px;animation:blink 1s steps(2) infinite' }));
    const mx = Math.max(...d.map(x => x.p));
    [...d].sort((a, b) => b.p - a.p).forEach(x => { const pct = x.p * 100, cnt = hist ? hist[x.t] || 0 : null;
      bars.append(h('div', { style: `display:grid;grid-template-columns:120px 1fr 64px;gap:10px;align-items:center;opacity:${x.keep ? 1 : .28}` },
        h('span', { class: 'mono', style: 'font-size:14px;color:#fff;white-space:pre;overflow:hidden;text-overflow:ellipsis' }, x.t.replace(/^ /, '␣')),
        h('div', { style: 'height:16px;border-radius:5px;background:rgba(255,255,255,.04);position:relative;overflow:hidden' },
          h('div', { style: `position:absolute;inset:0 auto 0 0;width:${x.p / mx * 100}%;background:${x.keep ? 'var(--grad)' : '#444'};border-radius:5px;transition:width .35s` }),
          cnt != null ? h('div', { style: `position:absolute;inset:auto auto 0 0;height:4px;width:${cnt}%;background:#ffb454` }) : null),
        h('span', { class: 'mono', style: 'font-size:13px;color:var(--ink2);text-align:right' }, (pct < 1 ? pct.toFixed(1) : pct.toFixed(0)) + '%' + (cnt != null ? ` ·${cnt}` : x.saved ? '' : ' ·')))); });
    const n = node(); bars.append(h('div', { class: 'small', style: 'margin-top:4px' }, `Bars: shares among GPT-2’s top 8 picks; picks marked · weren’t saved, so the demo only follows the others. All its other ~50,000 tokens together: ${(n.r * 100).toFixed(n.r < .1 ? 1 : 0)}% (at temperature 1).`));
  }
  const st = h('style', {}, '@keyframes blink{50%{opacity:0}}'); document.head.append(st);
  seg(L.side, 'Start with', prompts.map(p => [p, p + '…']), prompt, v => { prompt = v; out = []; path = []; hist = null; render(); });
  slider(L.side, { label: 'Temperature', min: .05, max: 2, step: .01, value: T, fmt: v => v.toFixed(2), on: v => { T = v; hist = null; render(); } });
  slider(L.side, { label: 'Top-p', min: .1, max: 1, step: .01, value: topP, fmt: v => v.toFixed(2), on: v => { topP = v; hist = null; render(); } });
  const r = h('div', { class: 'row' }); L.side.append(r);
  button(r, 'Next token', () => { const d = dist(); if (!d) return; take(sample(d)); hist = null; render(true); }, 'pri');
  button(r, 'Write it all', async () => { let d; while ((d = dist())) { take(sample(d)); hist = null; render(true); await new Promise(z => setTimeout(z, 380)); } });
  button(r, 'Start over', () => { out = []; path = []; hist = null; render(); });
  button(L.side, 'Roll the dice 100 times', () => { const d = dist(); if (!d) return; hist = {}; for (let i = 0; i < 100; i++) { const t = sample(d).t; hist[t] = (hist[t] || 0) + 1; } render(); });
  L.side.append(h('div', { class: 'small' }, 'The orange underline and ·count show how often each token came up in 100 picks. Set temperature near 0 and every pick is the same.'));
  L.side.append(h('div', { class: 'small' }, 'Real numbers from GPT-2 small (OpenAI, 2019, 124 million parameters), run offline and saved. Today’s chatbots are thousands of times bigger, but they pick words exactly this way.'));
  render();
});
