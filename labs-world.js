/* Labs: AI in the real world (sector explorer), running AI yourself (memory calculator). */
'use strict';

LABS.push(function realWorldLab() {
  const L = lab('lab-realworld', 'Where AI works today', 'Pick a field', { full: true }); if (!L) return;
  const ST = { now: ['In use today', 'var(--c5)'], early: ['Early days', 'var(--c3)'], res: ['Still research', 'var(--c2)'] };
  const F = {
    'Medicine': [['now', 'Reading scans', 'Software that flags possible problems in X-rays, CT and MRI scans for a doctor to check. The US FDA has authorised more than 1,600 AI-enabled medical devices (as of September 2026), about three-quarters of them in radiology.'],
      ['now', 'Protein structures', 'AlphaFold predicts the 3-D shape of proteins from their sequence. Its free database holds predicted structures for over 240 million proteins, used by researchers worldwide.'],
      ['early', 'New medicines', 'AI helps pick and design drug candidates. Several are in clinical trials, but none designed this way has yet become a widely used medicine.']],
    'Science & weather': [['now', 'Weather forecasts', 'Learned weather models trained on decades of past weather now match or beat traditional forecasts on many measures, using a tiny fraction of the computing power. Europe’s forecasting centre (ECMWF) made its AI model operational in 2025, and the US weather service followed in December 2025.'],
      ['early', 'Mathematics', 'In 2025, AI systems reached gold-medal level at the International Mathematical Olympiad. Proving genuinely new theorems is still mostly research.'],
      ['res', 'New materials', 'Models propose new crystals and materials for batteries and solar cells. Each candidate still has to be made and tested in a lab.']],
    'Getting around': [['now', 'Driverless taxis', 'Robotaxis with no one at the wheel carry paying passengers in more than ten US cities, and in China and the UAE, with trials elsewhere.'],
      ['now', 'Maps and traffic', 'Navigation apps predict traffic and arrival times with machine learning trained on billions of past journeys.'],
      ['now', 'Driver assistance', 'Lane keeping, automatic emergency braking and adaptive cruise use vision models, with the driver still in charge.']],
    'Your phone': [['now', 'Photos', 'Face unlock, portrait blur, night mode, and searching your photos for “dog” or “beach” are all neural networks running on the phone.'],
      ['now', 'Typing and speech', 'Autocorrect, next-word suggestions, voice typing and live captions.'],
      ['now', 'Translation', 'Point a camera at a menu or sign and read it in your language, often offline.']],
    'Work & code': [['now', 'Coding assistants', 'Among the most widely used AI tools: writing, explaining and fixing code. Agents can now work through larger programming tasks on their own.'],
      ['now', 'Writing and summaries', 'Drafting emails, summarising meetings and documents, answering questions over a company’s files.'],
      ['now', 'Customer service', 'Chatbots handle common questions and pass harder ones to people.']],
    'Money': [['now', 'Fraud detection', 'Banks have used machine learning for decades to spot unusual card payments in milliseconds.'],
      ['now', 'Credit and insurance', 'Models help assess risk. Because they affect people’s lives, these uses are tightly regulated in many places.'],
      ['now', 'Spam and scams', 'Email providers block the vast majority of spam with machine learning. Scammers now use AI too, for convincing messages and cloned voices.']],
    'Creative work': [['now', 'Images, music, video', 'Generators turn text into pictures, songs and short clips. Designers use them for drafts and ideas.'],
      ['now', 'Editing tools', 'Removing backgrounds, extending photos, cleaning up audio, auto-captioning videos.'],
      ['early', 'The fairness question', 'Many artists object to their work being used for training without permission or pay. Early court rulings have gone both ways, and one AI company paid $1.5 billion to settle with authors, but the main questions are still being decided.']],
    'Robots': [['now', 'Warehouses', 'Robots move shelves and parcels in huge warehouses; Amazon alone said in 2025 it had deployed more than a million of them, steered by learned routing.'],
      ['early', 'Humanoid robots', 'Human-shaped robots are being tested in factories and warehouses. Demos are impressive, but real deployments are still small pilots.'],
      ['res', 'Household chores', 'Folding laundry, tidying and cooking in an unfamiliar home are still very hard: messy, varied real places trip robots up far more than words trip up chatbots. In one test reported by the 2026 Stanford AI Index, robots completed only about 12% of household tasks.']],
    'Learning & access': [['early', 'AI tutors', 'Patient, always-available explanations and practice. Promising, but it can be wrong, and over-reliance can get in the way of real learning.'],
      ['now', 'Accessibility', 'Describing photos and surroundings for blind and low-vision people, live captions for deaf people, and speech tools for people who can’t speak.'],
      ['now', 'Language learning', 'Conversation practice and instant feedback on pronunciation and grammar.']] };
  let f = 'Medicine';
  const top = h('div', { style: 'display:flex;flex-direction:column;gap:20px;width:100%' }); L.stage.append(top);
  const ctl = h('div', {}); top.append(ctl); seg(ctl, null, Object.keys(F), f, k => { f = k; show(); });
  const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px' }); top.append(grid);
  const legend = h('div', { class: 'row', style: 'gap:18px' }, Object.values(ST).map(([t, c]) => h('span', { class: 'small', style: 'display:flex;align-items:center;gap:7px' }, h('i', { style: `width:8px;height:8px;border-radius:50%;background:${c}` }), t))); top.append(legend);
  function show() { grid.innerHTML = ''; F[f].forEach(([s, t, d], i) => { const [lab, c] = ST[s];
    grid.append(h('div', { style: `padding:20px;border-radius:16px;border:1px solid var(--line2);background:linear-gradient(160deg,rgba(255,255,255,.035),transparent 60%),var(--panel2);animation:tokin .45s ${i * .07}s both;display:flex;flex-direction:column;gap:10px` },
      h('span', { style: `align-self:flex-start;font:700 10.5px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:${c};padding:4px 9px;border-radius:999px;border:1px solid ${c}` }, lab),
      h('div', { style: 'font:750 21px var(--font);letter-spacing:-.02em;color:#fff' }, t), h('div', { style: 'color:var(--ink2);font-size:15px;line-height:1.55' }, d))); }); }
  show();
});

LABS.push(function localLab() {
  const L = lab('lab-local', 'What fits where', 'Pick a model size and a precision'); if (!L) return;
  const P = [[16, '16-bit', 2], [8, '8-bit', 1], [4, '4-bit', .5]];
  const DEV = [['Phone', 6, 'memory free for apps on a high-end phone'], ['Laptop', 16, 'RAM'], ['Gaming graphics card', 32, 'VRAM'], ['Newest data-centre GPU', 288, 'GPU memory'], ['Mac Studio (top model)', 512, 'unified memory'], ['Server with 8 GPUs', 2100, 'GPU memory']];
  let lp = Math.log10(8e9), bits = 4;
  const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:12px' }); L.stage.append(v);
  const head = h('div', { style: 'display:flex;align-items:baseline;gap:16px;flex-wrap:wrap' }); v.append(head);
  const rows = h('div', { style: 'display:flex;flex-direction:column;gap:9px' }); v.append(rows);
  const S = stats(L.side, [['gb', 'Memory needed'], ['fit', 'Fits on']]);
  const fmt = n => n >= 1e12 ? (n / 1e12).toFixed(1) + 'T' : n >= 1e9 ? Math.round(n / 1e9) + 'B' : Math.round(n / 1e6) + 'M';
  const sl = slider(L.side, { label: 'Parameters', min: 9, max: 12, step: .01, value: lp, fmt: v => fmt(10 ** v), on: v => { lp = v; upd(); } });
  const pr = h('div', { class: 'row' }); L.side.append(h('div', { class: 'lbl' }, 'Quick picks'), pr);
  [['Small (3B)', 3e9], ['Medium (8B)', 8e9], ['Large (70B)', 70e9], ['Huge (405B)', 405e9]].forEach(([t, n]) => button(pr, t, () => { lp = Math.log10(n); sl.set(lp); upd(); }));
  seg(L.side, 'Precision (bits per weight)', P.map(([b, t]) => [b, t]), bits, b => { bits = b; upd(); });
  const note = h('div', { class: 'note' }); L.side.append(note);
  function upd() {
    const N = 10 ** lp, bpp = P.find(p => p[0] === bits)[2], gb = N * bpp * 1.2 / 1e9;
    head.innerHTML = ''; head.append(h('span', { style: 'font:850 clamp(44px,5vw,72px) var(--font);letter-spacing:-.04em;line-height:1;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent' }, gb < 10 ? gb.toFixed(1) + ' GB' : Math.round(gb) + ' GB'),
      h('span', { style: 'color:var(--ink2)' }, `${fmt(N)} parameters × ${bpp} byte${bpp === 1 ? '' : 's'} each, plus extra for the conversation, which grows with its length`));
    rows.innerHTML = ''; let fits = 0;
    for (const [n, cap, what] of DEV) { const ok = gb <= cap; if (ok) fits++; const pct = Math.min(100, gb / cap * 100);
      rows.append(h('div', { style: `display:grid;grid-template-columns:190px 1fr 74px;gap:14px;align-items:center;opacity:${ok ? 1 : .6}` },
        h('div', {}, h('div', { style: 'font-weight:650;color:#fff;font-size:15px' }, n), h('div', { class: 'small' }, (cap >= 1000 ? (cap / 1000).toFixed(1) + ' TB ' : cap + ' GB ') + what)),
        h('div', { style: 'height:12px;border-radius:6px;background:rgba(255,255,255,.05);overflow:hidden;position:relative' }, h('div', { style: `height:100%;width:${pct}%;border-radius:6px;background:${ok ? 'var(--grad)' : 'linear-gradient(90deg,#ff5f8f,#ff9a6b)'};transition:width .4s` })),
        h('span', { style: `font:700 12px var(--mono);letter-spacing:.08em;color:${ok ? 'var(--c5)' : 'var(--c4)'};text-align:right` }, ok ? '✓ FITS' : '✗ TOO BIG'))); }
    S('gb', gb < 10 ? gb.toFixed(1) + ' GB' : Math.round(gb) + ' GB'); S('fit', fits + ' of ' + DEV.length);
    note.innerHTML = bits === 16 ? 'Full 16-bit precision: best quality, most memory. Try 4-bit and watch the bars shrink to a quarter.'
      : bits === 8 ? '8-bit halves the memory with almost no loss in quality.'
      : '4-bit is the popular choice for running models at home: a quarter of the memory, with a small loss in quality.';
  }
  upd();
});

LABS.push(function costLab() {
  const L = lab('lab-cost', 'What a model costs to build', 'Pick a size and a dataset'); if (!L) return;
  const GPU = 4e14, KW = 1.4, HOME = 10500; // ops per second actually achieved per GPU; kW per GPU incl. cooling; kWh a US home uses per year
  let lp = Math.log10(70e9), ld = Math.log10(15e12);
  const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:22px' }); L.stage.append(v);
  const big = h('div', {}); v.append(big);
  const strip = h('div', { style: 'position:relative;height:160px;margin:6px 40px 0' }); v.append(strip);
  const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px' }); v.append(grid);
  const fmtN = n => n >= 1e12 ? +(n / 1e12).toFixed(1) + 'T' : n >= 1e9 ? Math.round(n / 1e9) + 'B' : Math.round(n / 1e6) + 'M';
  const sP = slider(L.side, { label: 'Parameters', min: 8, max: 12.3, step: .01, value: lp, fmt: x => fmtN(10 ** x), on: x => { lp = x; upd(); } });
  const sD = slider(L.side, { label: 'Training tokens', min: 10, max: 13.5, step: .01, value: ld, fmt: x => fmtN(10 ** x), on: x => { ld = x; upd(); } });
  const pr = h('div', { class: 'row' }); L.side.append(h('div', { class: 'lbl' }, 'Real recipes'), pr);
  const R = [['GPT-3 (2020)', 175e9, 300e9], ['Chinchilla (2022)', 70e9, 1.4e12], ['Llama 3.1 405B (2024)', 405e9, 15.6e12]];
  R.forEach(([t, n, d]) => button(pr, t, () => { lp = Math.log10(n); ld = Math.log10(d); sP.set(lp); sD.set(ld); upd(); }));
  const note = h('div', { class: 'note' }); L.side.append(note);
  const MARK = [[3.1e23, 'GPT-3'], [5.9e23, 'Chinchilla'], [1e25, 'EU AI Act line'], [3.8e25, 'Llama 3.1 405B']];
  const X = c => clamp((Math.log10(c) - 18) / 9, 0, 1) * 100;
  const sci = c => { const e = Math.floor(Math.log10(c)); return h('span', {}, (c / 10 ** e).toFixed(1) + ' × 10', h('sup', {}, e)); };
  function upd() {
    const N = 10 ** lp, D = 10 ** ld, C = 6 * N * D, gh = C / GPU / 3600, kwh = gh * KW, days = gh / 10000 / 24;
    big.innerHTML = ''; big.append(h('div', { class: 'lbl' }, 'Arithmetic operations to train it'),
      h('div', { style: 'font:850 clamp(40px,4.6vw,68px)/1.05 var(--font);letter-spacing:-.04em;color:var(--acc)' }, sci(C)),
      h('div', { style: 'color:var(--ink2);margin-top:6px' }, `6 × ${fmtN(N)} parameters × ${fmtN(D)} tokens. That is ${Math.round(D / N)} tokens per parameter${Math.abs(D / N - 20) < 6 ? ', right at the Chinchilla sweet spot' : D / N < 20 ? ', fewer than the Chinchilla sweet spot of 20' : ', more than the Chinchilla 20. That is common now: extra training makes a model better for its size, and a smaller model is cheaper to run'}.`));
    strip.innerHTML = '';
    strip.append(h('div', { style: 'position:absolute;left:0;right:0;top:58px;height:2px;background:var(--line2)' }));
    const narrow = strip.clientWidth < 480; for (let e = 18; e <= 27; e++) strip.append(h('div', { style: `position:absolute;left:${(e - 18) / 9 * 100}%;top:54px;width:1px;height:10px;background:var(--line2)` }),
      h('div', { style: `position:absolute;left:${(e - 18) / 9 * 100}%;top:70px;transform:translateX(-50%);font:600 10.5px var(--mono);color:var(--ink4);${narrow && e % 2 ? 'display:none' : ''}` }, h('span', {}, '10', h('sup', {}, e))));
    MARK.forEach(([c, t], i) => { const y = 90 + i * 16; strip.append(h('div', { style: `position:absolute;left:${X(c)}%;top:${y}px;transform:translateX(-50%);font:600 10.5px var(--mono);letter-spacing:.06em;color:${c === 1e25 ? 'var(--c3)' : 'var(--ink3)'};white-space:nowrap;text-transform:uppercase` }, t),
      h('div', { style: `position:absolute;left:${X(c)}%;top:60px;width:1px;height:${y - 58}px;background:${c === 1e25 ? 'var(--c3)' : 'var(--ink4)'};opacity:.7` })); });
    strip.append(h('div', { style: `position:absolute;left:${X(C)}%;top:50px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 6px rgba(94,231,255,.15),0 0 24px var(--acc);transition:left .3s` }),
      h('div', { style: `position:absolute;left:${X(C)}%;top:2px;transform:translateX(-50%);font:700 11px var(--mono);letter-spacing:.1em;color:var(--acc);white-space:nowrap` }, 'YOUR MODEL'));
    const f = (x, u) => x >= 1e6 ? +(x / 1e6).toFixed(1) + ' million ' + u : x >= 1e3 ? Math.round(x).toLocaleString('en-US') + ' ' + u : x >= 10 ? Math.round(x) + ' ' + u : x.toFixed(1) + ' ' + u;
    const card = (k, val, sub) => h('div', { style: 'padding:16px 18px;border-radius:16px;border:1px solid var(--line2);background:rgba(255,255,255,.02)' }, h('div', { class: 'lbl' }, k), h('div', { style: 'font:800 24px var(--font);letter-spacing:-.02em;color:#fff;margin:4px 0 2px' }, val), h('div', { class: 'small' }, sub));
    grid.innerHTML = ''; grid.append(card('GPU time', f(gh, 'GPU-hours'), 'on top data-centre chips'),
      card('On 10,000 GPUs', days < 1 ? f(days * 24, 'hours') : f(days, 'days'), 'running non-stop'),
      card('Electricity', kwh >= 1e6 ? +(kwh / 1e6).toFixed(1) + ' GWh' : kwh >= 1e3 ? Math.round(kwh / 1e3).toLocaleString('en-US') + ' MWh' : Math.round(kwh) + ' kWh', 'including cooling'),
      card('Like powering', f(kwh / HOME, kwh / HOME < 1.5 ? 'US home' : 'US homes'), 'for a whole year'));
    const pick = R.find(([, n, d]) => Math.abs(Math.log10(n) - lp) < .005 && Math.abs(Math.log10(d) - ld) < .005);
    note.innerHTML = pick && pick[0].startsWith('Llama') ? 'Reality check: Meta reported about <b>31 million GPU-hours</b> for Llama 3.1 405B. This simple formula gives about 26 million: close, because real runs lose time to failures and restarts.'
      : C > 1e25 ? 'Above 10<sup>25</sup> operations, the EU AI Act treats a general-purpose model as possibly carrying “systemic risk”, with extra safety duties for its maker.'
      : 'Estimates assume each GPU really delivers about 400 trillion operations a second and draws about 1.4 kW once servers and cooling are counted. Real figures vary with hardware and how well the run goes.';
  }
  upd();
});
