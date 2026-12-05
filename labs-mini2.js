/* Mini labs, part 2: layers (vision), keyword vs meaning (rag), thinking budget, what the app really sends (context), early-career jobs. */
'use strict';

/* ---------- Vision: what each layer sees (real filters on a tiny image; the last layer is a toy) ---------- */
LABS.push(function layersLab() {
  const L = lab('lab-layers', 'What each layer sees', 'Pick a shape, then step through the layers'); if (!L) return;
  const N = 20; let shape = '7', layer = 1;
  function img(s) { const g = Array.from({ length: N }, () => new Float32Array(N)); const put = (x, y) => { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (x + dx < N && y + dy < N) g[y + dy][x + dx] = 1; };
    if (s === '7') { for (let x = 4; x < 16; x++) put(x, 3); for (let k = 0; k <= 13; k++) put(Math.round(15 - k * .6), 4 + k); }
    if (s === '1') { for (let y = 3; y < 17; y++) put(10, y); for (let k = 0; k < 4; k++) put(9 - k, 4 + k); }
    if (s === 'L') { for (let y = 3; y < 17; y++) put(5, y); for (let x = 5; x < 16; x++) put(x, 16); }
    return g; }
  const K = { horizontal: [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]], vertical: [[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]], diagonal: [[-1, -1, 2], [-1, 2, -1], [2, -1, -1]] };
  const conv = (g, k) => g.map((row, y) => Float32Array.from(row, (_, x) => { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += (g[y + j]?.[x + i] || 0) * k[j + 1][i + 1]; return Math.max(0, s / 6); }));
  const pool = m => Array.from({ length: N / 2 }, (_, y) => Float32Array.from({ length: N / 2 }, (_, x) => Math.max(m[2 * y][2 * x], m[2 * y][2 * x + 1], m[2 * y + 1][2 * x], m[2 * y + 1][2 * x + 1])));
  const blur = m => m.map((row, y) => Float32Array.from(row, (_, x) => { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s = Math.max(s, m[y + j]?.[x + i] || 0); return s; }));
  const norm = (m, th = .45) => { const mx = Math.max(1e-6, ...m.map(r => Math.max(...r))); return m.map(r => Float32Array.from(r, v => v / mx < th ? 0 : v / mx)); };
  const mul = (a, b) => norm(a.map((r, y) => Float32Array.from(r, (v, x) => v * b[y][x])), .2);
  const sum = m => m.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0);
  const pic = sharpCanvas(L.stage, 2, (c, w, hh) => { c.clearRect(0, 0, w, hh); const g = img(shape), M = Object.fromEntries(Object.entries(K).map(([k, f]) => [k, norm(conv(g, f))])), P = Object.fromEntries(Object.entries(M).map(([k, m]) => [k, blur(pool(m))]));
    const grid = (m, x0, y0, s, col, label) => { const n = m.length, cs = s / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = Math.min(1, m[y][x]); c.fillStyle = `rgba(${col},${.05 + v * .95})`; c.fillRect(x0 + x * cs, y0 + y * cs, cs - (n > 12 ? .5 : 1), cs - (n > 12 ? .5 : 1)); }
      c.fillStyle = '#9aa3b5'; c.font = '600 11px JetBrains Mono,Consolas,monospace'; c.textAlign = 'center'; c.fillText(label, x0 + s / 2, y0 + s + 16); };
    const pad = 20, top = 16;
    if (layer === 0) { const s = Math.min(hh - 50, w * .5); grid(g, (w - s) / 2, top, s, '255,255,255', 'PIXELS: ALL THE MODEL GETS'); }
    if (layer === 1) { const s = Math.min(hh - 50, (w - pad * 4) / 3); ['horizontal', 'vertical', 'diagonal'].forEach((k, i) => grid(M[k], pad + i * (s + pad) + (w - pad * 4 - 3 * s) / 2, top, s, '94,231,255', k.toUpperCase() + ' LINES')); }
    if (layer === 2) { const s = Math.min(hh - 50, (w - pad * 4) / 3); ['horizontal', 'vertical', 'diagonal'].forEach((k, i) => grid(norm(pool(M[k]), .25), pad + i * (s + pad) + (w - pad * 4 - 3 * s) / 2, top, s, '255,180,84', 'WHERE: ' + k.toUpperCase())); }
    if (layer === 3) { const half = (m, top1) => m.reduce((t, r, y) => t + ((y < N / 2) === top1 ? r.reduce((x, v) => x + v, 0) : 0), 0), Ht = half(M.horizontal, true), Hb = half(M.horizontal, false), V = sum(M.vertical), Dg = sum(M.diagonal), tot = Ht + Hb + V + Dg + 1e-6;
      const raw = { '7': (Ht + Dg * 1.2 - V * .5 - Hb) / tot * 10, '1': (V * 1.3 - Ht - Hb) / tot * 10, 'L': (Hb + V - Ht - Dg) / tot * 10 }, mx = Math.max(...Object.values(raw)), ex = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Math.exp(v - mx)])), z = Object.values(ex).reduce((a, b) => a + b, 0);
      Object.entries(ex).forEach(([k, v], i) => { const p = v / z, y = top + 20 + i * (hh - 70) / 3, bw = (w - 200) * p; c.fillStyle = '#fff'; c.font = '800 26px Inter,Segoe UI,sans-serif'; c.textAlign = 'right'; c.fillText(k, 90, y + 24);
        c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(110, y + 4, w - 200, 26); c.fillStyle = k === shape ? '#62f0a8' : 'rgba(94,231,255,.6)'; c.fillRect(110, y + 4, bw, 26); c.font = '700 14px JetBrains Mono,Consolas,monospace'; c.textAlign = 'left'; c.fillText(Math.round(p * 100) + '%', 118 + bw, y + 23); }); } });
  const say = h('div', { class: 'note' });
  seg(L.side, 'Shape', [['7', '7'], ['1', '1'], ['L', 'L']], shape, v => { shape = v; pic.draw(); });
  slider(L.side, { label: 'Layer', min: 0, max: 3, step: 1, value: layer, fmt: v => ['0 · pixels', '1 · lines', '2 · combinations', '3 · answer'][v], on: v => { layer = v; out(); pic.draw(); } });
  L.side.append(say, h('div', { class: 'small' }, 'Layers 1 and 2 are real calculations: small filters slid over the image, then combined. Layer 3 is a toy scorer built from those features. In a trained network all the filters are learned, and there are thousands of them.'));
  function out() { say.innerHTML = ['The network starts with nothing but a grid of brightness numbers.', 'Each filter lights up where its pattern appears: one for flat lines, one for upright lines, one for slants.', 'The next layer zooms out: roughly where is each kind of line? A flat bar at the top with a slant below is a strong hint of a 7.', 'The last layer turns the combined features into a score for each answer.'][layer]; }
  out();
});

/* ---------- RAG: keyword search vs meaning search ---------- */
LABS.push(function searchLab() {
  const L = lab('lab-search', 'Keyword search vs meaning search', 'Pick a question, then switch the search type'); if (!L) return;
  const DOCS = ['Expenses: meals and hotel costs on business travel can be reimbursed with receipts.', 'Holiday policy: you get 25 days of annual leave plus public holidays.', 'Menu for the staff party on Friday: dinner, dessert and drinks.', 'IT guide: how to reset your laptop password and unlock your account.', 'Travel booking: use the company portal to book flights and trains.', 'Wellbeing: free counselling sessions are available to all staff.'];
  const Q = [['Can I claim dinner on a work trip?', [.92, .05, .35, 0, .5, .02]], ['How many days off do I get?', [.04, .95, .08, 0, .06, .1]], ['I forgot how to log in to my computer', [0, 0, 0, .94, .02, .03]], ['Who can I talk to if I feel stressed?', [0, .2, .02, 0, 0, .91]]];
  const STOP = new Set('a an the to i on in of and if do can my how how many get for who with your you is are be at by or plus all'.split(' '));
  let q = 0, mode = 'kw';
  const words = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(x => x && !STOP.has(x));
  const list = h('div', { style: 'display:flex;flex-direction:column;gap:8px;width:100%' }); L.stage.append(list);
  const qs = h('div', { style: 'display:flex;flex-direction:column;gap:6px' }); L.side.append(h('div', { class: 'lbl' }, 'Question'), qs);
  const qb = Q.map(([t], i) => { const b = button(qs, '“' + t + '”', () => { q = i; draw(); }); b.style.cssText += ';text-align:left;border-radius:12px'; return b; });
  seg(L.side, 'Search by', [['kw', 'Matching words'], ['mean', 'Meaning']], mode, v => { mode = v; draw(); });
  const note = h('div', { class: 'note' }); L.side.append(note, h('div', { class: 'small' }, 'Word matching here is real (it counts shared words). The meaning scores are set by hand to show the idea; real systems get them by comparing embeddings.'));
  function draw() { qb.forEach((b, i) => b.classList.toggle('on', i === q)); const qw = new Set(words(Q[q][0]));
    const sc = DOCS.map((d, i) => { const hit = words(d).filter(x => qw.has(x)); return [i, mode === 'kw' ? hit.length : Q[q][1][i], hit]; }).sort((a, b) => b[1] - a[1]);
    const max = Math.max(...sc.map(s => s[1]), 1e-6); list.innerHTML = ''; list.append(h('div', { class: 'lbl' }, mode === 'kw' ? 'Documents ranked by shared words' : 'Documents ranked by closeness in meaning'));
    sc.forEach(([i, s, hit], k) => { let text = DOCS[i]; if (mode === 'kw') for (const w of new Set(hit)) text = text.replace(new RegExp('\\b(' + w + ')\\b', 'i'), '<mark style="background:rgba(255,180,84,.35);color:#fff;border-radius:4px;padding:0 2px">$1</mark>');
      list.append(h('div', { style: `padding:10px 12px;border-radius:12px;border:1px solid ${k === 0 && s > 0 ? 'rgba(94,231,255,.6)' : 'var(--line2)'};background:rgba(255,255,255,${k === 0 && s > 0 ? .04 : .015});opacity:${s > 0 ? 1 : .45}` },
        h('div', { style: 'display:flex;justify-content:space-between;gap:10px;font:600 11px var(--mono);color:#7d869a;margin-bottom:4px' }, h('span', {}, k === 0 && s > 0 ? 'TOP RESULT' : '#' + (k + 1)), h('span', {}, mode === 'kw' ? s + ' shared word' + (s === 1 ? '' : 's') : Math.round(s * 100) + '% match')),
        h('div', { style: 'font-size:14px', html: text }), h('div', { style: 'height:4px;border-radius:2px;margin-top:8px;background:rgba(255,255,255,.05)' }, h('i', { style: `display:block;height:100%;width:${s / max * 100}%;background:#5ee7ff;border-radius:2px` })))); });
    const top = sc[0]; note.innerHTML = mode === 'kw' ? (top[1] === 0 ? 'No shared words at all, so keyword search finds <b>nothing</b>, even though the answer is right there.' : q === 0 ? 'Keyword search grabs the <b>party menu</b> because it says “dinner”. Wrong document.' : 'Here the right words happen to match, so keyword search works.') : 'Meaning search finds the right document even when it uses <b>different words</b> from the question. That is what a RAG system feeds to the chatbot.'; }
  draw();
});

/* ---------- Thinking: the thinking budget ---------- */
LABS.push(function budgetLab() {
  const L = lab('lab-budget', 'The thinking budget', 'Give the model more or less time to think'); if (!L) return;
  let lg = 2.5, task = 'hard';
  const acc = t => task === 'easy' ? 96 : 18 + 70 / (1 + Math.exp(-(Math.log10(t + 1) - 2.9) * 2.4));
  const pic = sharpCanvas(L.stage, 2, (c, w, hh) => { c.clearRect(0, 0, w, hh); const P = { l: 46, r: 16, t: 16, b: 34 }, X = l => P.l + l / 4.5 * (w - P.l - P.r), Y = a => hh - P.b - a / 100 * (hh - P.t - P.b);
    c.font = '600 10.5px JetBrains Mono,Consolas,monospace'; c.fillStyle = '#7d869a';
    for (const a of [0, 50, 100]) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(P.l, Y(a), w - P.l - P.r, 1); c.fillStyle = '#7d869a'; c.textAlign = 'right'; c.fillText(a + '%', P.l - 8, Y(a) + 4); }
    c.textAlign = 'center'; for (const [l, t] of [[0, 'none'], [1, '10'], [2, '100'], [3, '1,000'], [4, '10,000']]) c.fillText(t, X(l), hh - 14); c.fillText('THINKING TOKENS →', w / 2, hh - 1);
    c.strokeStyle = '#5ee7ff'; c.lineWidth = 2.5; c.beginPath(); for (let l = 0; l <= 4.5; l += .05) { const y = Y(acc(10 ** l - 1)); l ? c.lineTo(X(l), y) : c.moveTo(X(l), y); } c.stroke();
    const x = X(lg), y = Y(acc(10 ** lg - 1)); c.fillStyle = '#ffb454'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,180,84,.4)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, y); c.lineTo(x, hh - P.b); c.stroke(); c.setLineDash([]); });
  const St = stats(L.side, [['acc', 'Gets it right'], ['time', 'Wait'], ['cost', 'Cost vs no thinking']]);
  seg(L.side, 'Question', [['hard', 'Hard maths problem'], ['easy', '“Capital of France?”']], task, v => { task = v; upd(); });
  slider(L.side, { label: 'Thinking budget', min: 0, max: 4.5, step: .05, value: lg, fmt: v => Math.round(10 ** v - 1).toLocaleString('en') + ' tokens', on: v => { lg = v; upd(); } });
  const note = h('div', { class: 'note' }); L.side.append(note, h('div', { class: 'small' }, 'The curve is an illustrative shape: on hard problems accuracy climbs with thinking and then levels off; on easy ones thinking adds nothing. Time assumes about 60 tokens a second and a 300-token answer. Real numbers vary a lot by model and task.'));
  function upd() { const t = 10 ** lg - 1, a = acc(t); St('acc', Math.round(a) + '%'); St('time', ((t + 300) / 60 < 60 ? Math.round((t + 300) / 60) + ' s' : ((t + 300) / 3600).toFixed(1) + ' min')); St('cost', '×' + ((t + 300) / 300).toFixed(t > 3000 ? 0 : 1));
    note.innerHTML = task === 'easy' ? (t > 100 ? 'Same answer, longer wait, bigger bill. For simple questions, thinking is wasted.' : 'Quick and right. No thinking needed.') : t < 100 ? 'Answering straight away, the model often blurts a wrong answer.' : t < 5000 ? 'Working it through step by step lifts accuracy a lot, at the cost of time and tokens.' : 'Past a point, extra thinking barely helps but still costs.'; pic.draw(); }
  upd();
});

/* ---------- Context: what the app actually sends ---------- */
LABS.push(function sendsLab() {
  const L = lab('lab-sends', 'What the app really sends', 'Chat, switch memory on, start a new chat'); if (!L) return;
  const WIN = 8000; let msgs = 1, mem = true, web = false;
  const box = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:6px' }); L.stage.append(box);
  const St = stats(L.side, [['tok', 'Tokens sent this time'], ['fit', 'Window used']]);
  const row = h('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }); L.side.append(row);
  button(row, '💬 Send another message', () => { msgs++; draw(); }, 'pri'); button(row, '✚ New chat', () => { msgs = 1; draw(); });
  const tg = (t, get, set) => { const b = button(L.side, '', () => { set(!get()); p(); draw(); }); b.style.cssText += ';display:block;width:100%;text-align:left;border-radius:12px'; const p = () => { b.textContent = (get() ? '✓ ' : '○ ') + t; b.style.borderColor = get() ? 'rgba(94,231,255,.5)' : ''; }; p(); };
  tg('Memory between chats', () => mem, x => mem = x); tg('Web search for this question', () => web, x => web = x);
  const note = h('div', { class: 'note' }); L.side.append(note, h('div', { class: 'small' }, 'A toy model with an 8,000-token window, so you can see it fill. Real windows are far bigger, but the idea is identical: everything the model “knows” about you in this chat is text pasted into the window.'));
  function draw() { const parts = [['App instructions (hidden from you)', 700, '#9aa3b5']]; if (mem) parts.push(['Memory notes: “Lives in Leeds. Vegetarian. Learning Spanish.”', 250, '#ffb454']);
    if (web) parts.push(['Web search results pasted in', 2600, '#c792ff']);
    for (let i = 1; i <= msgs; i++) { parts.push(['You: message ' + i, 120, '#5ee7ff']); if (i < msgs) parts.push(['AI: reply ' + i, 380, '#62f0a8']); }
    let tot = parts.reduce((s, p) => s + p[1], 0), dropped = 0; while (tot > WIN) { const k = parts.findIndex(p => /^(You|AI)/.test(p[0])); if (k < 0 || k === parts.length - 1) break; tot -= parts[k][1]; parts.splice(k, 1); dropped++; }
    box.innerHTML = ''; box.append(h('div', { class: 'lbl' }, 'Everything sent to the model for its next reply'));
    if (dropped) box.append(h('div', { class: 'small', style: 'color:#ff5f8f' }, `${dropped} oldest message${dropped > 1 ? 's' : ''} dropped: the window is full, so the model can no longer see them.`));
    for (const [t, n, col] of parts) box.append(h('div', { style: `display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:10px;border-left:4px solid ${col};background:rgba(255,255,255,.025);font-size:13.5px;animation:tokin .3s both` }, h('span', { style: 'flex:1' }, t), h('span', { style: 'font:600 11px var(--mono);color:#7d869a' }, n.toLocaleString('en') + ' tok')));
    St('tok', tot.toLocaleString('en')); St('fit', Math.round(tot / WIN * 100) + '%');
    note.innerHTML = dropped ? 'Long chats overflow: the oldest parts fall out, which is why a model can “forget” something you said at the start.' : mem && msgs === 1 ? 'A brand-new chat, yet the model “remembers” you: the app quietly pasted your <b>memory notes</b> in at the top.' : `Message ${msgs}: the app re-sends the <b>whole conversation</b> every time. The model itself remembers nothing between replies.`; }
  draw();
});

/* ---------- Jobs: early-career workers ---------- */
LABS.push(function canaryLab() {
  const L = lab('lab-canary', 'Who feels it first', 'Pick a group'); if (!L) return;
  const G = [['Software developers aged 22–25', -20, 'Employment fell by nearly 20% from its late-2022 peak (to July 2025).'], ['Software developers aged 26 and over', 0, 'Employment held up: roughly flat or growing over the same period.'], ['Early-career workers in the most AI-exposed jobs', -13, 'About 13% lower employment than early-career workers in the least-exposed jobs, after other factors are taken out.']];
  let g = 0; const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:16px' }); L.stage.append(v);
  const opts = h('div', { style: 'display:flex;flex-direction:column;gap:6px' }); L.side.append(opts);
  const bs = G.map(([t], i) => { const b = button(opts, t, () => { g = i; draw(); }); b.style.cssText += ';text-align:left;border-radius:12px'; return b; });
  L.side.append(h('div', { class: 'small' }, 'Source: Brynjolfsson, Chandar and Chen, “Canaries in the Coal Mine?”, Stanford Digital Economy Lab, August 2025, using payroll records from millions of US workers. It shows a pattern, not proof that AI caused it, and the picture may change.'));
  function draw() { bs.forEach((b, i) => b.classList.toggle('on', i === g)); v.innerHTML = '';
    for (const [i, [t, d]] of G.entries()) { const on = i === g, wd = Math.abs(d) / 20 * 46;
      v.append(h('div', { style: `opacity:${on ? 1 : .45};transition:opacity .3s` }, h('div', { style: 'font-size:14px;margin-bottom:6px;color:#fff' }, t),
        h('div', { style: 'position:relative;height:30px;border-radius:8px;background:rgba(255,255,255,.04)' }, h('i', { style: 'position:absolute;left:50%;top:-4px;bottom:-4px;width:1px;background:rgba(255,255,255,.3)' }),
          d ? h('i', { style: `position:absolute;right:50%;top:3px;bottom:3px;width:${wd}%;background:#ff5f8f;border-radius:6px 0 0 6px` }) : h('i', { style: 'position:absolute;left:50%;top:3px;bottom:3px;width:3%;background:#62f0a8;border-radius:0 6px 6px 0' }),
          h('b', { style: `position:absolute;${d ? `right:calc(50% + ${wd}% + 8px)` : 'left:calc(53% + 8px)'};top:5px;font:700 14px var(--mono)` }, d ? d + '%' : '≈ 0 or up')))); }
    v.append(h('div', { class: 'note' }, G[g][2])); }
  draw();
});
