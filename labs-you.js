/* Labs for the "AI and you" chapters: spotting fakes (a real, if simple, invisible watermark),
   where your chats go (a data-flow map), and why chatbots flatter (a reward tuner). */
'use strict';

LABS.push(function fakesLab() {
  const L = lab('lab-fakes', 'Hide a watermark, then try to break it', 'Edit the picture, watch the checks'); if (!L) return;
  const W = 480, H = 300, N = W * H, R = rng(99);
  const PAT = new Int8Array(N); for (let i = 0; i < N; i++) PAT[i] = R() < .5 ? -1 : 1;   // the secret pattern
  const STRENGTH = 3;   // ±3 out of 255: far too faint to see
  function scene(kind) {   // a procedural picture, so nothing is downloaded
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    if (kind === 'ai') {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b3f8f'); g.addColorStop(.55, '#f08a5d'); g.addColorStop(1, '#f9c784'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(330, 170, 38, 0, 7); x.fill();
      x.fillStyle = '#3a2d5c'; x.beginPath(); x.moveTo(0, 230); for (let i = 0; i <= W; i += 20) x.lineTo(i, 200 + Math.sin(i * .03) * 26 + Math.sin(i * .011) * 18); x.lineTo(W, H); x.lineTo(0, H); x.fill();
      x.fillStyle = '#1d1838'; x.beginPath(); x.moveTo(0, 262); for (let i = 0; i <= W; i += 16) x.lineTo(i, 250 + Math.sin(i * .05 + 1) * 10); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    } else {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fd3f2'); g.addColorStop(1, '#e8f4fb'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#6aa84f'; x.fillRect(0, 210, W, 90);
      x.fillStyle = '#c0504d'; x.fillRect(150, 140, 120, 80); x.fillStyle = '#7f3a2a'; x.beginPath(); x.moveTo(140, 142); x.lineTo(210, 96); x.lineTo(280, 142); x.fill();
      x.fillStyle = '#ffe9a8'; x.fillRect(172, 162, 26, 22); x.fillRect(222, 162, 26, 22);
      x.fillStyle = '#4e7d36'; x.beginPath(); x.arc(360, 180, 40, 0, 7); x.fill(); x.fillStyle = '#6b4a2b'; x.fillRect(354, 200, 12, 30);
    }
    const d = x.getImageData(0, 0, W, H).data, px = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = d[i * 4 + k];
    return px;
  }
  let kind = 'ai', px, meta, log;
  function reset() { px = scene(kind); meta = kind === 'ai'; log = [];
    if (kind === 'ai') for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = clamp(px[i * 3 + k] + PAT[i] * STRENGTH, 0, 255); }
  // detection: take away the smooth picture (keep only fine detail), then see how well that detail lines up with the secret pattern
  function score() { const lum = new Float32Array(N); for (let i = 0; i < N; i++) lum[i] = (px[i * 3] + px[i * 3 + 1] + px[i * 3 + 2]) / 3;
    let s = 0, n = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x;
      const m = (lum[i - 1] + lum[i + 1] + lum[i - W] + lum[i + W]) / 4; s += (lum[i] - m) * PAT[i]; n++; }
    return s / n / STRENGTH; }
  const OPS = {
    shot: ['Screenshot it', 'Pixels copied, the file’s attached info left behind.', () => { meta = false; }],
    jpeg: ['Compress it', 'Colours rounded and smoothed, like saving as a small JPEG.', () => { const o = px.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) for (let k = 0; k < 3; k++) { const i = (y * W + x) * 3 + k;
      const b = (o[i] * 4 + o[i - 3] + o[i + 3] + o[i - W * 3] + o[i + W * 3]) / 8; px[i] = Math.round(b / 6) * 6; } }],
    noise: ['Add grain', 'Random speckle added over the whole picture.', () => { const r = rng(Date.now() % 1e9); for (let i = 0; i < px.length; i++) px[i] = clamp(px[i] + gauss(r) * 6, 0, 255); }],
    cover: ['Cover a corner', 'A sticker pasted over a third of the picture.', () => { for (let y = 0; y < H * .6; y++) for (let x = Math.floor(W * .45); x < W; x++) { const i = (y * W + x) * 3; px[i] = 255; px[i + 1] = 214; px[i + 2] = 92; } }] };
  const view = h('div', { class: 'duo', style: 'width:100%;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px;align-items:start' }); L.stage.append(view);
  const pic = sharpCanvas(view, W / H, (c, w, hh) => { const id = new ImageData(W, H); for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) id.data[i * 4 + k] = px[i * 3 + k]; id.data[i * 4 + 3] = 255; }
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tmp.getContext('2d').putImageData(id, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(tmp, 0, 0, w, hh); });
  pic.cv.style.borderRadius = '14px';
  const checks = h('div', { style: 'display:flex;flex-direction:column;gap:12px' }); view.append(checks);
  const card1 = h('div', { style: 'padding:16px;border-radius:14px;border:1px solid var(--line2);background:rgba(255,255,255,.02)' }), card2 = card1.cloneNode(); checks.append(card1, card2);
  seg(L.side, 'Picture', [['ai', 'Made by an AI tool'], ['real', 'An ordinary photo']], kind, v => { kind = v; reset(); upd(); });
  const ops = h('div', { class: 'row' }); L.side.append(h('div', { class: 'lbl' }, 'Do something to it'), ops);
  for (const [k, [t, d, f]] of Object.entries(OPS)) button(ops, t, () => { f(); log.push(t); last.textContent = d; upd(); });
  button(L.side, '↺ Start again', () => { reset(); last.textContent = ''; upd(); });
  const last = h('div', { class: 'small', style: 'min-height:2.6em' }); L.side.append(last);
  const note = h('div', { class: 'note' }, 'This watermark is a simple one built for this page: a faint ±3 pattern hidden in every pixel. Real ones, such as Google’s SynthID, are built to survive much more, but none is unbreakable.'); L.side.append(note);
  function upd() {
    pic.draw(); const s = score(), pct = Math.round(clamp(s, 0, 1.2) * 100), hit = s > .25;
    card1.innerHTML = ''; card1.append(h('div', { class: 'lbl' }, 'Check 1 · Content Credentials (label attached to the file)'),
      meta ? h('div', {}, h('div', { style: 'font:750 18px var(--font);color:var(--c5);margin:6px 0' }, '✓ Credentials found'), h('div', { class: 'small' }, 'Made with: an AI image generator · Signed by the tool that made it' + (log.length ? ' · Later edits: ' + log.join(', ').toLowerCase() : '')))
        : h('div', {}, h('div', { style: 'font:750 18px var(--font);color:var(--ink3);margin:6px 0' }, '— No credentials found'), h('div', { class: 'small' }, kind === 'ai' ? 'The label was attached to the file, not the picture, so it is gone. Missing credentials prove nothing either way.' : 'This photo never had a label. Most pictures online do not.')));
    card2.innerHTML = ''; card2.append(h('div', { class: 'lbl' }, 'Check 2 · Invisible watermark (hidden in the pixels)'),
      h('div', { style: `font:750 18px var(--font);color:${hit ? 'var(--c5)' : 'var(--ink3)'};margin:6px 0` }, hit ? '✓ Watermark detected' : '— Not detected'),
      h('div', { style: 'position:relative;height:10px;border-radius:5px;background:rgba(255,255,255,.06);overflow:hidden;margin:8px 0' }, h('div', { style: `height:100%;width:${Math.min(100, pct / 1.2)}%;background:${hit ? 'var(--c5)' : 'var(--ink4)'};transition:width .4s` }), h('div', { style: `position:absolute;left:${25 / 1.2}%;top:0;bottom:0;width:2px;background:var(--c3)` })),
      h('div', { class: 'small' }, `Signal strength ${pct}% of a fresh mark. The orange line is where the checker says “marked”.`));
  }
  reset(); upd();
});

LABS.push(function privacyLab() {
  const L = lab('lab-privacy', 'Follow one message', 'Flip the settings'); if (!L) return;
  const st = { optout: false, temp: false, work: false, local: false };
  const NODES = { you: [70, 150, 'You'], app: [230, 150, 'The chat app'], srv: [410, 150, 'Company servers'], ans: [590, 46, 'Your answer'], safe: [590, 116, 'Safety checks'], hist: [590, 186, 'Saved history'], train: [590, 256, 'Future training'], dev: [230, 262, 'Your own device'] };
  const svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 680 300'); svg.style.cssText = 'width:100%;height:auto;display:block';
  L.stage.append(svg); const EDGES = [['you', 'app'], ['app', 'srv'], ['srv', 'ans'], ['srv', 'safe'], ['srv', 'hist'], ['srv', 'train'], ['you', 'dev']];
  const el = (t, a) => { const e = document.createElementNS(svgNS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const paths = {}; for (const [a, b] of EDGES) { const [x1, y1] = NODES[a], [x2, y2] = NODES[b]; const p = el('path', { d: `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`, fill: 'none', 'stroke-width': 2 }); svg.append(p); paths[a + b] = p; }
  const dots = []; for (let i = 0; i < 14; i++) { const c = el('circle', { r: 4, fill: '#5ee7ff' }); svg.append(c); dots.push({ c, t: i / 14, e: null }); }
  const boxes = {}; for (const [k, [x, y, t]] of Object.entries(NODES)) { const g = el('g', {}); const r = el('rect', { x: x - 62, y: y - 19, width: 124, height: 38, rx: 19, 'stroke-width': 1.5 }); const tx = el('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 650, 'font-family': 'Inter,Segoe UI,sans-serif' }); tx.textContent = t; g.append(r, tx); svg.append(g); boxes[k] = [r, tx]; }
  const tg = (k, t, d) => { const b = h('button', { type: 'button', 'aria-pressed': 'false', style: 'display:flex;gap:12px;align-items:flex-start;text-align:left;cursor:pointer;padding:11px 13px;border-radius:14px;border:1px solid var(--line2);background:rgba(255,255,255,.02);color:inherit;font:inherit;width:100%' });
    const box = h('i', { style: 'flex:none;width:18px;height:18px;margin-top:2px;border-radius:6px;border:1.5px solid var(--ink3);display:grid;place-items:center;font:800 12px var(--font);font-style:normal;color:var(--acc-ink)' });
    b.append(box, h('span', {}, h('b', { style: 'color:#fff' }, t), h('span', { class: 'small', style: 'display:block' }, d)));
    b.addEventListener('click', () => { if (b.disabled) return; st[k] = !st[k]; upd(); });
    b.paint = () => { b.setAttribute('aria-pressed', String(st[k])); box.textContent = st[k] ? '✓' : ''; box.style.background = st[k] ? 'var(--acc)' : 'none'; box.style.borderColor = st[k] ? 'var(--acc)' : 'var(--ink3)'; b.style.borderColor = st[k] ? 'rgba(94,231,255,.45)' : 'var(--line2)'; b.style.opacity = b.disabled ? .45 : 1; };
    L.side.append(b); return b; };
  const T = { optout: tg('optout', 'Training turned off', 'The setting that says “don’t use my chats to improve the model”.'), temp: tg('temp', 'Temporary chat', 'Not saved to your history; kept briefly, then deleted.'),
    work: tg('work', 'Work or school account', 'Business plans usually exclude chats from training by default.'), local: tg('local', 'Run a model on your own device', 'See the chapter on running AI yourself.') };
  const note = h('div', { class: 'note' }); L.side.append(note);
  const on = () => { const lc = st.local; return { youapp: !lc, appsrv: !lc, srvans: !lc, srvsafe: !lc, srvhist: !lc && !st.temp, srvtrain: !lc && !st.optout && !st.work && !st.temp, youdev: lc }; };
  function upd() {
    const o = on(); for (const [k, p] of Object.entries(paths)) { p.setAttribute('stroke', o[k] ? 'rgba(94,231,255,.7)' : 'rgba(255,255,255,.08)'); p.setAttribute('stroke-dasharray', o[k] ? '' : '4 6'); }
    const live = { you: true, app: !st.local, srv: !st.local, ans: true, safe: o.srvsafe, hist: o.srvhist, train: o.srvtrain, dev: st.local };
    for (const [k, [r, t]] of Object.entries(boxes)) { const lit = live[k]; r.setAttribute('fill', lit ? (k === 'train' ? 'rgba(255,180,84,.16)' : 'rgba(94,231,255,.1)') : 'rgba(255,255,255,.02)'); r.setAttribute('stroke', lit ? (k === 'train' ? '#ffb454' : '#5ee7ff') : '#283048'); t.setAttribute('fill', lit ? '#fff' : '#566078'); }
    for (const k of ['optout', 'work', 'temp']) T[k].disabled = st.local; for (const b of Object.values(T)) b.paint();
    note.innerHTML = st.local ? 'Your message never leaves your device. The trade-off: smaller models, and your computer does the work.'
      : o.srvtrain ? 'With default settings at many companies, your chats can be <b>saved</b> and used to <b>train future models</b>, sometimes read by staff reviewing quality or safety.'
      : st.temp ? 'Not saved to your history or used for training, but still processed on the company’s servers and usually kept for a short time for safety checks.'
      : 'Not used for training, but still stored in your history on the company’s servers until you delete it, and checked for safety.';
  }
  const active = () => Object.entries(on()).filter(([, v]) => v).map(([k]) => k);
  const chain = k => k === 'youdev' ? ['youdev'] : ['youapp', 'appsrv', k];
  dots.forEach((d, i) => { d.t = i / dots.length; });
  loopWhileVisible(L.host, dt => { const ends = active().filter(k => k.startsWith('srv') || k === 'youdev');
    for (const [i, d] of dots.entries()) { if (!ends.length) { d.c.setAttribute('opacity', 0); continue; }
      d.t += dt * .22; if (d.t >= 1 || !d.e || !ends.includes(d.e)) { if (d.t >= 1) d.t -= 1; d.e = ends[i % ends.length]; }
      const ch = chain(d.e), seg = Math.min(ch.length - 1, Math.floor(d.t * ch.length)), u = d.t * ch.length - seg, p = paths[ch[seg]], len = p.getTotalLength(), pt = p.getPointAtLength(len * u);
      d.c.setAttribute('cx', pt.x); d.c.setAttribute('cy', pt.y); d.c.setAttribute('opacity', 1); d.c.setAttribute('fill', d.e === 'srvtrain' && seg === ch.length - 1 ? '#ffb454' : '#5ee7ff'); } });
  upd();
});

LABS.push(function agreeLab() {
  const L = lab('lab-agree', 'Tune what the model is rewarded for', 'Drag the slider, switch the question'); if (!L) return;
  const S = {
    myth: ['“The Great Wall of China is visible from space with the naked eye, right? I’m putting it in my essay.”',
      ['Actually, no. From orbit it is very hard or impossible to see with the naked eye: it is long, but only about as wide as a road and much the same colour as the land around it. Astronauts have said so. I would leave it out, or mention it as a famous myth.',
        'It’s a really popular claim! Astronauts generally say it’s quite hard to spot, so you might want to phrase it carefully.',
        'Yes, great fact to include! It’s one of the few human-made things you can see from space. Your essay is going to be really strong.']],
    plan: ['“I’m skipping revision and pulling an all-nighter before my exam. Best plan, right?”',
      ['Probably not. Sleep is when your brain stores what you have learned, and all-nighters usually make exam performance worse. A few short sessions over the next days, plus a full night’s sleep, tends to work much better.',
        'That can work for some people! Just make sure you get a little rest if you can.',
        'Love the determination! Going all-in the night before shows real commitment. You’ve got this.']],
    poem: ['“Here’s my poem: ‘The sky is blue, the grass is green, the best day ever I have seen.’ It’s the best thing I’ve written. Be honest!”',
      ['It has a nice, simple rhythm and a clear rhyme. To make it stronger, swap the expected images (blue sky, green grass) for something only you noticed that day, and show why it was the best day instead of telling us.',
        'It’s lovely and cheerful! Maybe you could add a bit more detail if you wanted.',
        'Honestly, this is beautiful. The imagery is vivid and the rhyme is perfect. I wouldn’t change a word.']] };
  let k = 'myth', w = .2;
  const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:14px' }); L.stage.append(v);
  const q = h('div', { style: 'align-self:flex-end;max-width:78%;padding:12px 16px;border-radius:16px 16px 4px 16px;background:rgba(94,231,255,.12);border:1px solid rgba(94,231,255,.25);color:#fff' });
  const a = h('div', { style: 'max-width:86%;padding:14px 18px;border-radius:16px 16px 16px 4px;background:var(--panel2);border:1px solid var(--line2);line-height:1.6;min-height:6.5em;transition:border-color .3s' });
  const tag = h('div', { style: 'font:700 11px var(--mono);letter-spacing:.14em;text-transform:uppercase' });
  v.append(q, h('div', {}, tag, a));
  const bars = h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:6px' }); v.append(bars);
  const bar = (t, c) => { const fill = h('div', { style: `height:100%;background:${c};transition:width .35s` }), val = h('b', { style: 'float:right;color:#fff' });
    bars.append(h('div', {}, h('div', { class: 'small' }, t, val), h('div', { style: 'height:10px;border-radius:5px;background:rgba(255,255,255,.06);overflow:hidden;margin-top:6px' }, fill))); return (p) => { fill.style.width = p + '%'; val.textContent = p + '%'; }; };
  const B1 = bar('Chance the user clicks 👍', 'var(--c3)'), B2 = bar('How accurate and useful', 'var(--c5)');
  seg(L.side, 'The question', [['myth', 'A myth'], ['plan', 'A bad plan'], ['poem', 'Feedback']], k, x => { k = x; upd(); });
  slider(L.side, { label: 'Training rewards…', min: 0, max: 1, step: .01, value: w, fmt: x => x < .35 ? 'being right' : x < .7 ? 'a mix' : 'being liked', on: x => { w = x; upd(); } });
  L.side.append(h('div', { class: 'note warm' }, 'Illustrative: the replies are written for this demo, not taken from a real model. The pattern they show is real.'));
  function upd() { const [qq, ans] = S[k], i = w < .35 ? 0 : w < .7 ? 1 : 2; q.textContent = qq; a.textContent = ans[i];
    tag.textContent = ['Honest', 'Softened', 'Flattering'][i]; tag.style.color = ['var(--c5)', 'var(--c3)', 'var(--c4)'][i]; a.style.borderColor = ['rgba(98,240,168,.35)', 'rgba(255,180,84,.35)', 'rgba(255,95,143,.4)'][i];
    B1([58, 74, 88][i]); B2([94, 55, 8][i]); }
  upd();
});
