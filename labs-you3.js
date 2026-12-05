/* Labs: AI and jobs (a job as a bundle of tasks), AI and school (helper vs shortcut, and why AI detectors misfire). */
'use strict';

LABS.push(function jobsLab() {
  const L = lab('lab-jobs', 'A job is a bundle of tasks', 'Pick a job, raise AI’s ability'); if (!L) return;
  // [task, share of the week, how capable AI must be to help, to do it alone, kind]
  const J = {
    'Customer support': [['Answering common questions', 30, .1, .3, 'd'], ['Looking up orders and accounts', 15, .1, .35, 'd'], ['Writing follow-up emails', 10, .1, .3, 'd'], ['Handling angry or upset customers', 15, .5, .9, 'h'], ['Solving unusual problems', 15, .4, .75, 'd'], ['Deciding on refunds and exceptions', 10, .3, .8, 'h'], ['Training new colleagues', 5, .5, .95, 'h']],
    'Software developer': [['Writing routine code', 25, .05, .35, 'd'], ['Finding and fixing bugs', 20, .1, .55, 'd'], ['Writing tests and documentation', 10, .05, .3, 'd'], ['Designing how a system fits together', 15, .35, .8, 'd'], ['Understanding what users really need', 15, .5, .9, 'h'], ['Reviewing others’ work', 10, .2, .65, 'd'], ['Meetings and planning', 5, .4, .95, 'h']],
    'Nurse': [['Writing up notes and records', 15, .05, .45, 'd'], ['Checking medication and doses', 10, .2, .85, 'd'], ['Monitoring patients’ condition', 15, .3, .85, 'p'], ['Giving care: wounds, drips, moving patients', 30, .7, 1.1, 'p'], ['Comforting patients and families', 20, .6, 1.1, 'h'], ['Coordinating with doctors', 10, .4, .95, 'h']],
    'Electrician': [['Quotes and paperwork', 10, .05, .45, 'd'], ['Reading plans and regulations', 10, .15, .6, 'd'], ['Diagnosing faults', 15, .35, .9, 'p'], ['Installing and wiring', 50, .75, 1.1, 'p'], ['Talking clients through options', 15, .4, .95, 'h']],
    'Graphic designer': [['Making variations and resizing', 20, .05, .25, 'd'], ['Creating first drafts and mood boards', 20, .1, .45, 'd'], ['Photo editing and clean-up', 15, .05, .3, 'd'], ['Developing an original concept', 20, .4, .85, 'd'], ['Understanding the client’s brand and goals', 15, .5, .95, 'h'], ['Presenting and defending ideas', 10, .5, 1, 'h']] };
  let job = 'Customer support', cap = .3;
  const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:14px' }); L.stage.append(v);
  const strip = h('div', { style: 'display:flex;height:34px;border-radius:10px;overflow:hidden;gap:2px' }), list = h('div', { style: 'display:flex;flex-direction:column;gap:7px' }); v.append(strip, list,
    h('div', { class: 'row', style: 'gap:18px' }, ...[['var(--c4)', 'AI could do it alone'], ['var(--c3)', 'AI helps a person do it'], ['rgba(255,255,255,.12)', 'Mostly a person']].map(([c, t]) => h('span', { class: 'small', style: 'display:flex;gap:7px;align-items:center' }, h('i', { style: `width:12px;height:12px;border-radius:3px;background:${c}` }), t))));
  seg(L.side, 'Job', Object.keys(J), job, x => { job = x; upd(); });
  slider(L.side, { label: 'How capable AI is', min: 0, max: 1, step: .01, value: cap, fmt: x => x < .2 ? 'early chatbots' : x < .45 ? 'roughly today' : x < .7 ? 'much better' : 'far beyond today', on: x => { cap = x; upd(); } });
  const S = stats(L.side, [['a', 'Of the week automated'], ['b', 'Of the week AI-assisted']]);
  const note = h('div', { class: 'note' }); L.side.append(note, h('div', { class: 'note warm' }, 'Illustrative: the task lists and thresholds are rough judgements for teaching, not forecasts.'));
  function upd() { const T = J[job]; let a = 0, b = 0; strip.innerHTML = ''; list.innerHTML = '';
    for (const [t, w, hp, al, k] of T) { const st = cap >= al ? 2 : cap >= hp ? 1 : 0; if (st === 2) a += w; else if (st === 1) b += w; const c = ['rgba(255,255,255,.12)', 'var(--c3)', 'var(--c4)'][st];
      strip.append(h('div', { style: `flex:${w};background:${c};transition:background .3s`, title: t }));
      list.append(h('div', { style: 'display:grid;grid-template-columns:14px 1fr auto auto;gap:12px;align-items:center;padding:9px 12px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.015)' },
        h('i', { style: `width:12px;height:12px;border-radius:3px;background:${c};transition:background .3s` }), h('span', { style: 'color:#fff' }, t),
        h('span', { class: 'small' }, { d: 'on a screen', p: 'physical', h: 'people' }[k]), h('span', { style: 'font:600 12px var(--mono);color:var(--ink3);min-width:3.5em;text-align:right' }, w + '%'))); }
    S('a', a + '%'); S('b', b + '%');
    note.innerHTML = a >= 50 ? 'Most of this job could be done by AI at this level. In practice that can mean <b>fewer people</b> doing it, or the job changing into supervising and handling the hard cases.'
      : b + a >= 50 ? 'Much of the job gets <b>faster with AI</b>, but people still do the core. The question becomes what they do with the time saved.'
      : 'Most of this job stays human at this level, especially <b>physical work</b> and work with <b>people</b>.'; }
  upd();
});

LABS.push(function schoolLab() {
  const L = lab('lab-school', 'Two questions for students and teachers', 'Switch views'); if (!L) return;
  let mode = 'learn', how = 'tutor', thr = .7;
  const host = h('div', { style: 'width:100%' }); L.stage.append(host); const side = h('div', { style: 'display:flex;flex-direction:column;gap:16px' });
  seg(L.side, 'View', [['learn', 'Helper or shortcut?'], ['detect', 'AI detectors']], mode, x => { mode = x; build(); }); L.side.append(side);
  function build() { host.innerHTML = ''; side.innerHTML = '';
    if (mode === 'learn') {
      // relative to students without AI (100): practice and exam results, from the shape of the 2024 Turkish high-school experiment
      const R = { none: [100, 100, 'No AI'], tutor: [227, 100, 'AI tutor (hints only)'], answers: [148, 83, 'Chatbot (gives answers)'] };
      const pic = sharpCanvas(host, 2.2, (c, w, hh) => { c.clearRect(0, 0, w, hh); const sm = w < 480, groups = ['none', 'answers', 'tutor'], P = { l: 40, r: 20, t: 26, b: 46 }, Y = v => hh - P.b - v / 240 * (hh - P.t - P.b), gw = (w - P.l - P.r) / 3;
        c.strokeStyle = 'rgba(255,255,255,.08)'; c.fillStyle = '#6b7590'; c.font = '600 11px JetBrains Mono,Consolas,monospace'; c.textAlign = 'right';
        for (const v of [0, 100, 200]) { c.beginPath(); c.moveTo(P.l, Y(v)); c.lineTo(w - P.r, Y(v)); c.stroke(); c.fillText(v, P.l - 8, Y(v) + 4); }
        groups.forEach((g, i) => { const [p, e, t] = R[g], x0 = P.l + i * gw + gw * .18, bw = gw * .28, on = g === how;
          [[p, '#ffb454', 'practice'], [e, '#5ee7ff', 'exam']].forEach(([v, col, lb], j) => { c.globalAlpha = on ? 1 : .35; c.fillStyle = col; const x = x0 + j * (bw + 8); c.beginPath(); c.roundRect(x, Y(v), bw, Y(0) - Y(v), [6, 6, 0, 0]); c.fill();
            c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 13px Inter,Segoe UI,sans-serif'; c.fillText(v, x + bw / 2, Y(v) - 8); });
          c.globalAlpha = 1; c.fillStyle = on ? '#fff' : '#6b7590'; c.font = (on ? '700 ' : '600 ') + '12px Inter,Segoe UI,sans-serif'; c.textAlign = 'center'; c.fillText(sm ? ['No AI', 'Chatbot', 'AI tutor'][i] : t, x0 + bw + 4, hh - 20); });
        c.textAlign = 'left'; c.fillStyle = '#ffb454'; c.font = '600 11px JetBrains Mono,Consolas,monospace'; c.fillText(sm ? '■ PRACTICE' : '■ PRACTICE (WITH AI)', P.l, 14); c.fillStyle = '#5ee7ff'; c.fillText(sm ? '■ EXAM' : '■ EXAM (WITHOUT AI)', P.l + (sm ? 120 : 170), 14); }, { height: w => w < 480 ? w / 1.35 : w / 2.2 });
      seg(side, 'How students used AI', [['none', 'No AI'], ['answers', 'Gives answers'], ['tutor', 'Tutor: hints only']], how, x => { how = x; pic.draw(); out(); });
      const note = h('div', { class: 'note' }); side.append(note);
      const out = () => { note.innerHTML = how === 'answers' ? 'Practice scores jumped, but on the exam without AI these students did <b>17% worse</b> than students who never had it. The AI did the thinking, so less was learned.'
        : how === 'tutor' ? 'A tutor set up to give hints instead of answers more than doubled practice scores, and exam scores were <b>no worse</b> than without AI.' : 'The baseline: students who practised without AI. Scores are shown relative to this group (100).'; };
      out();
    } else {
      const pic = sharpCanvas(host, 2.2, draw);
      slider(side, { label: 'Detector strictness (flag above)', min: .3, max: .95, step: .01, value: thr, fmt: x => Math.round(x * 100), on: x => { thr = x; pic.draw(); out(); } });
      const S = stats(side, [['ai', 'AI essays caught'], ['n', 'Human essays wrongly flagged'], ['nn', '…by non-native writers']]);
      side.append(h('div', { class: 'note warm' }, 'Illustrative score distributions. The pattern matches published studies.'));
      const G = [[.78, .1, '#ff5f8f', 'AI-written'], [.42, .12, '#62f0a8', 'Human, native English'], [.68, .12, '#ffb454', 'Human, non-native English']];
      const cdf = (x, m, s) => { const t = (x - m) / (s * Math.SQRT2), a = Math.abs(t), k = 1 / (1 + .3275911 * a), e = 1 - (((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - .284496736) * k + .254829592) * k * Math.exp(-a * a); return .5 * (1 + (t < 0 ? -e : e)); };
      function draw(c, w, hh) { c.clearRect(0, 0, w, hh); const P = { l: 20, r: 20, t: 20, b: 34 }, X = x => P.l + x * (w - P.l - P.r), Y = v => hh - P.b - v / 4.2 * (hh - P.t - P.b);
        c.fillStyle = 'rgba(255,95,143,.06)'; c.fillRect(X(thr), P.t, X(1) - X(thr), hh - P.t - P.b);
        for (const [m, s, col, t] of G) { c.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200, y = Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)); i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)); }
          c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); c.fillStyle = col; c.font = '600 12px Inter,Segoe UI,sans-serif'; c.textAlign = 'center'; c.fillText(t, X(m), Y(1 / (s * Math.sqrt(2 * Math.PI))) - 8); }
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(X(thr), P.t); c.lineTo(X(thr), hh - P.b); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#6b7590'; c.font = '600 11px JetBrains Mono,Consolas,monospace'; c.textAlign = 'left'; c.fillText('← LOOKS HUMAN', P.l, hh - 10); c.textAlign = 'right'; c.fillText('LOOKS LIKE AI →', w - P.r, hh - 10); c.fillText('FLAGGED', X(1) - 4, P.t + 14); }
      const out = () => { S('ai', Math.round((1 - cdf(thr, G[0][0], G[0][1])) * 100) + '%'); S('n', Math.round((1 - cdf(thr, G[1][0], G[1][1])) * 100) + '%'); S('nn', Math.round((1 - cdf(thr, G[2][0], G[2][1])) * 100) + '%'); };
      out();
    } }
  build();
});
