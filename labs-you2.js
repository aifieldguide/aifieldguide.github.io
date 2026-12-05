/* Labs: how we test AI (benchmarks, leaks, task length), why your feed knows you (a tiny recommender),
   and rules of the road (EU AI Act risk levels, copyright cases). */
'use strict';

LABS.push(function evalsLab() {
  const L = lab('lab-evals', 'Grading a model', 'Switch views, move the sliders'); if (!L) return;
  let mode = 'leak', leak = .4, fresh = false, yr = 2026.27;
  const host = h('div', { style: 'width:100%' }); L.stage.append(host);
  const side = h('div', { style: 'display:flex;flex-direction:column;gap:16px' });
  seg(L.side, 'View', [['leak', 'Leaked test'], ['horizon', 'Task length']], mode, v => { mode = v; build(); }); L.side.append(side);
  const SKILL = .55, R = rng(5), Q = Array.from({ length: 60 }, () => ({ r: R(), r2: R(), seen: R() }));
  function build() {
    host.innerHTML = ''; side.innerHTML = '';
    if (mode === 'leak') {
      const big = h('div', { style: 'display:flex;gap:28px;align-items:baseline;flex-wrap:wrap;margin-bottom:16px' }), grid = h('div', { style: 'display:grid;grid-template-columns:repeat(15,1fr);gap:6px' });
      host.append(big, grid, h('div', { class: 'row', style: 'gap:18px;margin-top:14px' }, ...[['var(--c5)', 'Right'], ['rgba(255,255,255,.08)', 'Wrong'], ['var(--c3)', 'Was in the training data']].map(([c, t]) => h('span', { class: 'small', style: 'display:flex;gap:7px;align-items:center' }, h('i', { style: `width:12px;height:12px;border-radius:3px;background:${c};${t.startsWith('Was') ? 'background:none;border:2px solid ' + c : ''}` }), t))));
      slider(side, { label: 'Test questions leaked into training', min: 0, max: 1, step: .01, value: leak, fmt: v => Math.round(v * 100) + '%', on: v => { leak = v; draw(); } });
      const b = button(side, 'Swap in brand-new questions', () => { fresh = !fresh; b.textContent = fresh ? 'Back to the published test' : 'Swap in brand-new questions'; draw(); }, 'pri');
      const note = h('div', { class: 'note' }); side.append(note);
      function draw() { let ok = 0; grid.innerHTML = '';
        for (const q of Q) { const seen = !fresh && q.seen < leak, right = seen ? q.r < .98 : (fresh ? q.r2 : q.r) < SKILL; if (right) ok++;
          grid.append(h('div', { style: `aspect-ratio:1;border-radius:5px;background:${right ? 'var(--c5)' : 'rgba(255,255,255,.08)'};${seen ? 'box-shadow:inset 0 0 0 2px var(--c3)' : ''};transition:background .3s` })); }
        big.innerHTML = ''; big.append(h('div', {}, h('div', { class: 'lbl' }, fresh ? 'Score on new questions' : 'Score on the published test'), h('div', { style: 'font:850 64px/1 var(--font);letter-spacing:-.04em;color:var(--acc)' }, Math.round(ok / Q.length * 100) + '%')),
          h('div', {}, h('div', { class: 'lbl' }, 'What it can really do'), h('div', { style: 'font:850 64px/1 var(--font);letter-spacing:-.04em;color:#fff' }, Math.round(SKILL * 100) + '%')));
        note.innerHTML = fresh ? 'On questions it has never seen, the score drops to the model’s real skill. This is why serious evaluations keep some questions secret and keep writing new ones.'
          : leak > .05 ? 'The leaked questions are nearly all right: the model is <b>remembering answers</b>, not working them out. Same lesson as overfitting.' : 'With no leaks, the score is an honest measure of skill.'; }
      draw();
    } else {
      // METR "Time Horizon 1.1" measurements (metr.org/time-horizons, read 4 Dec 2026): [model, release date, 50% horizon in minutes, 95% range low, high, was the best so far]
      const M = [["GPT-2",2019.119,0.1,0.03,0.1,1],["GPT-3 (davinci-002)",2020.407,0.1,0.1,0.2,1],["GPT-3.5",2022.205,0.6,0.3,1.1,1],["GPT-4",2023.202,4.0,1.9,8.0,1],["GPT-4 Turbo (Nov)",2023.847,4.0,1.9,8.4,1],["Claude 3 Opus",2024.175,4.0,1.7,8.8,0],["GPT-4 Turbo",2024.272,3.7,2.0,6.7,0],["GPT-4o",2024.366,7.0,4.0,12.9,1],["Claude 3.5 Sonnet",2024.469,11.4,5.5,22.4,1],["o1-preview",2024.697,20.3,11.7,33.4,1],["Claude 3.5 Sonnet (new)",2024.808,20.5,10.1,40.8,1],["o1",2024.928,38.8,21.2,65.0,1],["Claude 3.7 Sonnet",2025.146,60.4,33.0,104.2,1],["o3",2025.291,119.7,74.6,190.9,1],["Claude Opus 4",2025.391,100.4,60.0,163.5,0],["Claude Opus 4.1",2025.594,100.5,59.3,159.5,0],["GPT-5",2025.6,203.0,112.6,405.6,1],["Gemini 3 Pro",2025.88,224.3,139.6,379.2,1],["GPT-5.1-Codex-Max",2025.883,223.7,134.3,396.2,0],["Claude Opus 4.5",2025.896,293.0,161.7,623.7,1],["GPT-5.2",2025.944,352.2,198.1,815.2,1],["Claude Opus 4.6",2026.094,718.8,316.7,3633.8,1],["GPT-5.3-Codex",2026.094,349.5,194.9,816.4,0],["Gemini 3.1 Pro",2026.133,384.1,233.5,694.8,0],["GPT-5.4",2026.178,341.7,186.6,768.8,0],["Claude Mythos Preview (early)",2026.266,1044.8,508.9,3304.3,1]];
      const LAST = M[M.length - 1], DBL = 128.7 / 365.25;   // METR: doubling time since 2023 is about 129 days (95% range 104 to 158)
      if (yr < 2019.2 || yr > 2027.5) yr = 2025.2; let sel = -1, spots = [];
      const span = m => m < 1 ? Math.round(m * 60) + ' seconds' : m < 120 ? Math.round(m) + ' minutes' : m < 60 * 48 ? Math.round(m / 60 * 10) / 10 + ' hours' : Math.round(m / 60 / 8) + ' working days';
      const best = y => M.filter(r => r[1] <= y + 1e-3).reduce((b, r) => !b || r[2] > b[2] ? r : b, null);
      const proj = y => LAST[2] * Math.pow(2, (y - LAST[1]) / DBL);
      const pic = sharpCanvas(host, 1.9, drawH, { height: w => Math.round(Math.max(w / 1.9, Math.min(w * .7, 460))) });
      slider(side, { label: 'Date', min: 2019.2, max: 2027.5, step: .02, value: yr, fmt: v => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Math.floor((v % 1) * 12)] + ' ' + Math.floor(v), on: v => { yr = v; sel = -1; pic.draw(); out(); } });
      const note = h('div', { class: 'note' }); side.append(note);
      side.append(h('div', { class: 'small' }, 'Dots: real measurements by METR (Time Horizon 1.1). Bars: their 95% uncertainty range. Filled = the best model at the time. Dashed: the trend extended, not measured. METR warns results above about 16 hours are not yet reliable, and in late 2026 said it is moving away from this as its main measure.'));
      function out() { const r = sel >= 0 ? M[sel] : yr <= LAST[1] + .02 ? best(yr) : null;
        if (r) note.innerHTML = `<b style="color:#fff">${r[0]}</b> (${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Math.floor((r[1] % 1) * 12)]} ${Math.floor(r[1])}) succeeds half the time on tasks that take a skilled person about <b>${span(r[2])}</b>. Measured range: ${span(r[3])} to ${span(r[4])}.`;
        else note.innerHTML = `<b style="color:var(--acc)">If the trend held</b>, by then the best agents would manage tasks of about <b>${span(proj(yr))}</b>. That is a projection of a line, not a measurement, and nobody knows if it will hold.`; }
      function drawH(c, w, hh) { c.clearRect(0, 0, w, hh); const P = { l: 70, r: 16, t: 14, b: 30 }, x0 = 2019, x1 = 2027.6, l0 = Math.log10(.03), l1 = Math.log10(60 * 8 * 22 * 3);
        const X = y => P.l + (y - x0) / (x1 - x0) * (w - P.l - P.r), Y = m => hh - P.b - (Math.log10(m) - l0) / (l1 - l0) * (hh - P.t - P.b);
        c.font = '600 10.5px JetBrains Mono,Consolas,monospace';
        for (const [m, t] of [[1 / 6, '10 sec'], [1, '1 min'], [10, '10 min'], [60, '1 hour'], [480, '1 work day'], [2400, '1 week'], [10560, '1 month']]) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(P.l, Y(m), w - P.l - P.r, 1); c.fillStyle = '#7d869a'; c.textAlign = 'right'; c.fillText(t, P.l - 8, Y(m) + 4); }
        c.textAlign = "center"; for (let y = 2019; y <= 2027; y += w < 520 ? 2 : 1) c.fillText(y, X(y), hh - 10);
        c.fillStyle = 'rgba(255,95,143,.06)'; c.fillRect(P.l, P.t, w - P.l - P.r, Y(960) - P.t); c.fillStyle = '#ff5f8f'; c.textAlign = 'left'; c.fillText('ABOVE ~16 HOURS: NOT YET RELIABLE', P.l + 8, P.t + 14);
        c.setLineDash([7, 6]); c.strokeStyle = 'rgba(94,231,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(LAST[1]), Y(LAST[2])); for (let y = LAST[1]; y <= x1; y += .05) { const m = proj(y); if (Y(m) < P.t) break; c.lineTo(X(y), Y(m)); } c.stroke(); c.setLineDash([]);
        c.strokeStyle = 'rgba(94,231,255,.5)'; c.lineWidth = 1.5; c.beginPath(); M.filter(r => r[5]).forEach((r, i) => i ? c.lineTo(X(r[1]), Y(r[2])) : c.moveTo(X(r[1]), Y(r[2]))); c.stroke();
        spots = []; M.forEach((r, i) => { const x = X(r[1]), y = Y(r[2]), on = r[1] <= yr + 1e-3; spots.push([x, y, i]);
          c.strokeStyle = on ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.08)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, Y(r[3])); c.lineTo(x, Math.max(P.t, Y(r[4]))); c.stroke();
          c.globalAlpha = on ? 1 : .25; c.fillStyle = r[5] ? '#5ee7ff' : '#0b0d12'; c.strokeStyle = '#5ee7ff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r[5] ? 5 : 4, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; });
        c.strokeStyle = 'rgba(255,180,84,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(yr), P.t); c.lineTo(X(yr), hh - P.b); c.stroke();
        const r = sel >= 0 ? M[sel] : yr <= LAST[1] + .02 ? best(yr) : null, px = r ? X(r[1]) : X(yr), py = r ? Y(r[2]) : Y(Math.min(proj(yr), 10 ** l1));
        c.fillStyle = '#ffb454'; c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill(); if (r) { c.fillStyle = '#fff'; c.font = '700 12.5px Inter,Segoe UI,sans-serif'; c.textAlign = px > w * .7 ? 'right' : 'left'; c.fillText(r[0], px + (px > w * .7 ? -12 : 12), py - 10); } }
      pic.cv.style.cursor = 'pointer';
      pic.cv.addEventListener('click', e => { const bb = pic.cv.getBoundingClientRect(), mx = e.clientX - bb.left, my = e.clientY - bb.top; let bi = -1, bd = 16 * 16;
        for (const [x, y, i] of spots) { const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; bi = i; } } if (bi >= 0) { sel = bi; pic.draw(); out(); } });
      out();
    }
  }
  build();
});

LABS.push(function feedLab() {
  const L = lab('lab-feed', 'A tiny recommendation feed', 'Watch or skip, then look at the map'); if (!L) return;
  const TOP = [['Gaming', .18, .22], ['Esports', .26, .14], ['Tech', .32, .3], ['Science', .46, .22], ['Space', .54, .12], ['History', .64, .26], ['Cooking', .8, .5], ['Travel', .7, .62], ['Pets', .86, .76], ['Comedy', .56, .74], ['Music', .4, .82], ['Dance', .3, .9], ['Football', .14, .64], ['Fitness', .22, .52], ['DIY', .62, .44], ['Art', .48, .58]];
  const TITLES = ['Top 10 moments', 'You won’t believe this', 'A beginner’s guide', 'Behind the scenes', 'Five-minute challenge', 'The surprising truth', 'Watch till the end', 'Explained in 60 seconds'];
  let u = [.5, .5], explore = .15, trail = [], shown = [], cards = [], R = rng(3), sw = 0;
  const v = h('div', { class: 'duo', style: 'width:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px' }); L.stage.append(v);
  const feed = h('div', { style: 'display:flex;flex-direction:column;gap:10px' }), mapBox = h('div', {}); v.append(feed, mapBox);
  const map = sharpCanvas(mapBox, 1, (c, w, hh) => { c.clearRect(0, 0, w, hh); c.fillStyle = 'rgba(255,255,255,.02)'; c.fillRect(0, 0, w, hh);
    const recent = shown.slice(-20), cnt = {}; recent.forEach(t => cnt[t] = (cnt[t] || 0) + 1);
    for (const [t, x, y] of TOPICS) { const n = cnt[t] || 0; c.fillStyle = n ? `rgba(94,231,255,${.15 + n * .08})` : 'rgba(255,255,255,.05)'; c.beginPath(); c.arc(x * w, y * hh, 16 + Math.min(n, 8) * 2.5, 0, 7); c.fill();
      c.fillStyle = n ? '#fff' : '#6b7590'; c.font = '600 11px Inter,Segoe UI,sans-serif'; c.textAlign = 'center'; c.fillText(t, x * w, y * hh + 4); }
    c.strokeStyle = 'rgba(255,180,84,.5)'; c.lineWidth = 2; c.beginPath(); trail.forEach(([x, y], i) => i ? c.lineTo(x * w, y * hh) : c.moveTo(x * w, y * hh)); c.stroke();
    c.fillStyle = '#ffb454'; c.beginPath(); c.arc(u[0] * w, u[1] * hh, 8, 0, 7); c.fill(); c.fillStyle = '#ffb454'; c.font = '700 11px JetBrains Mono,Consolas,monospace'; c.fillText('YOU (AS THE APP SEES YOU)', u[0] * w, u[1] * hh - 14); });
  const TOPICS = TOP;
  const S = stats(L.side, [['n', 'Posts seen'], ['d', 'Different topics (last 20)']]);
  slider(L.side, { label: 'Exploration: show me something new', min: 0, max: .6, step: .01, value: explore, fmt: x => Math.round(x * 100) + '%', on: x => { explore = x; } });
  const row = h('div', { class: 'row' }); L.side.append(row);
  button(row, 'Binge: always pick the most gaming-like ×20', () => { const g = TOPICS[0]; for (let i = 0; i < 20; i++) { const c = cards.slice().sort((p, q) => ((p[1][1] - g[1]) ** 2 + (p[1][2] - g[2]) ** 2) - ((q[1][1] - g[1]) ** 2 + (q[1][2] - g[2]) ** 2))[0]; act(c, true); } });
  button(row, '↺ New user', () => { u = [.5, .5]; trail = []; shown = []; sw = 0; deal(); });
  const note = h('div', { class: 'note' }); L.side.append(note);
  function pick() { if (R() < explore) return TOPICS[Math.floor(R() * TOPICS.length)];
    const sc = TOPICS.map(t => [t, Math.exp(-((t[1] - u[0]) ** 2 + (t[2] - u[1]) ** 2) / .012) + R() * .02]); sc.sort((a, b) => b[1] - a[1]); return sc[Math.floor(R() * Math.min(3, sc.length))][0]; }
  function deal() { cards = []; for (let i = 0; i < 4; i++) { const t = pick(); cards.push([t[0], t, TITLES[Math.floor(R() * TITLES.length)]]); shown.push(t[0]); } render(); }
  function act(c, watch) { sw++; const t = c[1]; if (watch) { u = [lerp(u[0], t[1], .35), lerp(u[1], t[2], .35)]; trail.push(u.slice()); } deal(); }
  function render() { feed.innerHTML = '';
    for (const c of cards) { const card = h('div', { style: 'display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid var(--line2);background:var(--panel2);animation:tokin .3s both' },
      h('div', { style: 'flex:1' }, h('div', { style: 'font:700 10.5px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--acc)' }, c[0]), h('div', { style: 'color:#fff;font-weight:650' }, c[2])));
      button(card, '▶ Watch', () => act(c, true), 'pri'); button(card, 'Skip', () => act(c, false)); feed.append(card); }
    const d = new Set(shown.slice(-20)).size; S('n', shown.length); S('d', d + ' of ' + TOPICS.length); map.draw();
    note.innerHTML = shown.length < 8 ? 'Every watch nudges where the app thinks you are. Watch a few things and see the feed follow you.'
      : d <= 4 ? 'Your feed has <b>narrowed</b> to a corner of the map. Nothing is hidden on purpose: the app just keeps showing what kept you watching. Raise exploration to widen it.'
      : 'A mix of topics. Apps balance showing what you already like with trying new things, the same explore-or-exploit trade-off as in reinforcement learning.'; }
  deal();
});

LABS.push(function rulesLab() {
  const L = lab('lab-rules', 'Rules of the road', 'Sort the examples', { full: true }); if (!L) return;
  const TIERS = [['ban', 'Banned', 'var(--c4)', 'Not allowed in the EU at all.'], ['high', 'High risk', 'var(--c3)', 'Allowed, with strict duties: risk checks, good data, human oversight, records, and registration. These duties apply from December 2027.'],
    ['tell', 'Must be transparent', 'var(--c1)', 'Allowed, but people must be told: that they are talking to an AI, or that content was AI-generated.'], ['min', 'Minimal risk', 'var(--c5)', 'No new duties. Most AI is here.']];
  const USES = [['Scoring citizens on their social behaviour', 'ban'], ['Reading employees’ emotions from their faces at work', 'ban'], ['Scraping faces from the internet to build a recognition database', 'ban'], ['An app that makes fake intimate images of real people', 'ban'],
    ['Screening job applications', 'high'], ['Deciding who gets a loan', 'high'], ['Marking school exams', 'high'], ['A customer-service chatbot', 'tell'], ['An app that makes realistic fake videos', 'tell'], ['A spam filter', 'min'], ['Enemies in a video game', 'min']];
  let mode = 'act', placed = {};
  const top = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:18px' }); L.stage.append(top);
  const ctl = h('div', {}); top.append(ctl); seg(ctl, null, [['act', 'EU AI Act: risk levels'], ['copy', 'Copyright: the open questions']], mode, m => { mode = m; draw(); });
  const body = h('div', {}); top.append(body);
  function draw() { body.innerHTML = '';
    if (mode === 'act') {
      const wrap = h('div', { class: 'duo', style: 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:22px' }); body.append(wrap);
      const pool = h('div', { class: 'rpool', style: 'display:flex;flex-direction:column;gap:8px' }), pyr = h('div', { style: 'display:flex;flex-direction:column;gap:8px;align-items:center' }); wrap.append(pool, pyr);
      pool.append(h('div', { class: 'lbl' }, 'Click an example to file it'));
      for (const [t, k] of USES) { if (placed[t]) continue; const b = button(pool, t, () => { placed[t] = k; draw(); }); b.style.textAlign = 'left'; b.style.borderRadius = '12px'; }
      if (USES.every(([t]) => placed[t])) pool.append(h('div', { class: 'note' }, 'All filed. ', button(h('span'), '↺ Reset', () => { placed = {}; draw(); })));
      TIERS.forEach(([k, t, c, d], i) => { const items = USES.filter(([u]) => placed[u] === k);
        pyr.append(h('div', { class: 'rtier', style: `width:${46 + i * 18}%;padding:14px 16px;border-radius:14px;border:1px solid ${c};background:linear-gradient(180deg,rgba(255,255,255,.03),transparent);transition:all .3s` },
          h('div', { style: `font:800 16px var(--font);color:${c}` }, t), h('div', { class: 'small', style: 'margin:4px 0 6px' }, d),
          ...items.map(([u]) => h('div', { style: 'font-size:14px;color:#fff;padding:3px 0;animation:tokin .35s both' }, '• ' + u)))); });
    } else {
      const C = [['Settled for $1.5 billion', 'Authors v Anthropic (US, 2025)', 'Authors sued over books downloaded from pirate sites and used for training. The company agreed to pay about $1.5 billion. Earlier, the judge had said training on lawfully bought books could be fair use, but keeping pirated copies was not.', 'var(--c3)'],
        ['Mostly for the AI company', 'Getty Images v Stability AI (UK, 2025)', 'A UK court rejected Getty’s main claim that the trained model itself was an infringing copy. Getty won only a narrow point about its watermark appearing in some outputs.', 'var(--c5)'],
        ['Against the AI company, under appeal', 'Thomson Reuters v Ross (US, 2025)', 'A judge ruled that copying legal summaries to train a competing legal-search tool was not fair use. The case is on appeal.', 'var(--c4)'],
        ['Settled rule so far', 'Who owns AI-made work? (US)', 'US courts and the Copyright Office say copyright needs a human author. A picture made entirely by AI can’t be copyrighted; human choices in arranging or editing it can be.', 'var(--c1)']];
      body.append(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px' }, ...C.map(([s, t, d, c], i) => h('div', { style: `padding:20px;border-radius:16px;border:1px solid var(--line2);background:var(--panel2);animation:tokin .4s ${i * .07}s both;display:flex;flex-direction:column;gap:10px` },
        h('span', { style: `align-self:flex-start;font:700 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:${c};padding:4px 9px;border-radius:999px;border:1px solid ${c}` }, s),
        h('div', { style: 'font:750 19px var(--font);letter-spacing:-.02em;color:#fff' }, t), h('div', { style: 'color:var(--ink2);font-size:15px;line-height:1.55' }, d)))),
        h('div', { class: 'small', style: 'margin-top:12px' }, 'Status as of late 2026. Many more cases are open, and different countries are reaching different answers.'));
    } }
  draw();
});
