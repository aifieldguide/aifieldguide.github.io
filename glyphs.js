/* glyphs.js: a small animated line drawing beside every chapter heading, so each idea has a picture before any words. */
'use strict';
(function () {
  const A = '#5ee7ff', W = 'rgba(255,255,255,', O = '#ffb454', P = '#ff5f8f', G = '#62f0a8';
  const TAU = Math.PI * 2, R = rng(11);
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const line = (c, x1, y1, x2, y2, col, lw = 1.5) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const rr = (c, x, y, w, h, r, fill, stroke, lw = 1.5) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('rgb', 'rgba').replace(')', `,${a})`)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const net = (lay, w, h) => lay.map((n, l) => Array.from({ length: n }, (_, i) => [w * (.15 + .7 * l / (lay.length - 1)), h * (.5 + (i - (n - 1) / 2) * .16)]));
  const pts = Array.from({ length: 60 }, () => [R(), R(), R()]);
  const D = {
    map(c, w, h, t) { const cx = w / 2, cy = h / 2; [.44, .33, .22, .12].forEach((r, i) => { c.strokeStyle = i === 3 ? A : W + (.15 + i * .1) + ')'; c.lineWidth = i === 3 ? 2.5 : 1.5; c.beginPath(); c.arc(cx, cy + (.44 - r) * h * .5, r * h, 0, TAU); c.stroke();
      const a = t * (.4 + i * .25) + i; dot(c, cx + Math.cos(a) * r * h, cy + (.44 - r) * h * .5 + Math.sin(a) * r * h, 4, i === 3 ? A : W + '.6)'); }); },
    neuron(c, w, h, t) { const cx = w * .58, cy = h / 2; for (let i = 0; i < 4; i++) { const y = h * (.2 + i * .2); line(c, w * .1, y, cx, cy, W + '.2)', 1 + i); const p = (t * .6 + i * .25) % 1; dot(c, lerp(w * .1, cx, p), lerp(y, cy, p), 4, A); dot(c, w * .1, y, 6, W + '.7)'); }
      glow(c, cx, cy, 70, 'rgb(94,231,255)', .25 + .2 * Math.sin(t * 3)); c.strokeStyle = A; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, 34, 0, TAU); c.stroke(); line(c, cx + 34, cy, w * .92, cy, A, 2.5); dot(c, lerp(cx + 34, w * .92, (t * .8) % 1), cy, 5, O); },
    descent(c, w, h, t) { const f = x => h * (.25 + .55 * (1 - Math.exp(-((x - .55) ** 2) / .04)) + .08 * Math.sin(x * 14)); c.strokeStyle = W + '.35)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= 1; x += .01) { x ? c.lineTo(x * w, f(x)) : c.moveTo(0, f(0)); } c.stroke();
      const k = (t * .25) % 1, x = .55 + (.1 - .55) * Math.exp(-k * 5) * Math.cos(k * 18); glow(c, x * w, f(x) - 10, 40, 'rgb(255,180,84)', .4); dot(c, x * w, f(x) - 10, 9, O); },
    network(c, w, h, t) { const L = net([3, 5, 5, 2], w, h); for (let l = 0; l < 3; l++) for (const a of L[l]) for (const b of L[l + 1]) line(c, a[0], a[1], b[0], b[1], W + '.08)', 1);
      for (let k = 0; k < 6; k++) { const s = (t * .5 + k / 6) % 1, l = Math.floor(s * 3), u = s * 3 - l, a = L[l][(k + l) % L[l].length], b = L[l + 1][(k * 2 + l) % L[l + 1].length]; dot(c, lerp(a[0], b[0], u), lerp(a[1], b[1], u), 4, A); }
      L.flat().forEach(([x, y]) => dot(c, x, y, 7, W + '.85)')); },
    overfit(c, w, h, t) { const ys = pts.slice(0, 12).map((p, i) => [w * (.08 + i * .077), h * (.5 - .25 * Math.sin(i * .5) + (p[0] - .5) * .25)]); const m = (Math.sin(t * .8) + 1) / 2;
      c.strokeStyle = m > .5 ? P : A; c.lineWidth = 2.5; c.beginPath(); ys.forEach(([x, y], i) => { const s = h * (.5 - .25 * Math.sin(i * .5)), yy = lerp(s, y, m); i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.stroke(); ys.forEach(([x, y]) => dot(c, x, y, 5, O)); },
    tokens(c, w, h, t) { const ws = [70, 40, 90, 55, 30, 75, 60]; let x = w * .06; ws.forEach((bw, i) => { const a = clamp((Math.sin(t * 1.2 - i * .5) + 1) / 2 * 1.4, 0, 1), y = h * .42 - (1 - a) * 18;
      rr(c, x, y, bw * w / 520, h * .16, 10, `rgba(94,231,255,${.06 + a * .14})`, `rgba(94,231,255,${.3 + a * .6})`); x += bw * w / 520 + 8; }); },
    embeddings(c, w, h, t) { const C = [[.3, .35, A], [.7, .3, O], [.5, .72, G]]; pts.slice(0, 36).forEach((p, i) => { const [cx, cy, col] = C[i % 3]; const x = (cx + (p[0] - .5) * .2 + Math.sin(t * .5 + i) * .01) * w, y = (cy + (p[1] - .5) * .2 + Math.cos(t * .4 + i) * .01) * h; dot(c, x, y, 4, col); });
      C.forEach(([x, y], i) => { const [x2, y2] = C[(i + 1) % 3]; c.setLineDash([4, 6]); line(c, x * w, y * h, x2 * w, y2 * h, W + '.15)'); c.setLineDash([]); }); },
    attention(c, w, h, t) { const n = 7, f = Math.floor(t * .6) % n; for (let i = 0; i < n; i++) { const x = w * (.1 + i * .8 / (n - 1)); if (i !== f) { const wgt = .2 + .8 * Math.abs(Math.sin(i * 7 + f)); c.strokeStyle = `rgba(94,231,255,${wgt})`; c.lineWidth = 1 + wgt * 5;
      const xf = w * (.1 + f * .8 / (n - 1)); c.beginPath(); c.moveTo(xf, h * .65); c.quadraticCurveTo((xf + x) / 2, h * (.65 - .12 * Math.abs(i - f)), x, h * .65); c.stroke(); } }
      for (let i = 0; i < n; i++) rr(c, w * (.1 + i * .8 / (n - 1)) - 18, h * .68, 36, 22, 6, i === f ? O : W + '.12)'); },
    nexttoken(c, w, h, t) { const k = Math.floor(t * .7); for (let i = 0; i < 5; i++) { const v = [.62, .18, .1, .06, .04][(i + k) % 5] / .62; rr(c, w * .12, h * (.18 + i * .14), Math.max(6, w * .7 * v), h * .09, 8, i === (5 - k % 5) % 5 ? A : W + '.12)'); } },
    training(c, w, h, t) { const xs = [.18, .5, .82]; xs.forEach((x, i) => { rr(c, w * x - 50, h * .38, 100, h * .24, 14, `rgba(94,231,255,${.05 + .1 * (Math.floor(t) % 3 === i)})`, i === 2 ? O : A); });
      for (let k = 0; k < 8; k++) { const p = (t * .35 + k / 8) % 1; dot(c, w * lerp(.1, .9, p), h * .5 + Math.sin(p * 20) * 4, 3.5, p > .66 ? O : A); } },
    scaling(c, w, h, t) { c.strokeStyle = A; c.lineWidth = 2.5; c.beginPath(); for (let x = 0; x <= 1; x += .01) { const y = .2 + .6 * Math.pow(1 - x, 2.5); x ? c.lineTo(w * (.08 + .84 * x), h * (1 - y)) : c.moveTo(w * .08, h * .2); } c.stroke();
      const p = (t * .2) % 1; for (let i = 0; i < 6; i++) { const x = i / 5; if (x <= p + .01) dot(c, w * (.08 + .84 * x), h * (1 - (.2 + .6 * Math.pow(1 - x, 2.5))), 6 + i, O); } },
    cost(c, w, h, t) { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const on = Math.sin(t * 2 + i * .7 + j * 1.3) > .2; rr(c, w * (.12 + i * .13), h * (.2 + j * .16), w * .1, h * .12, 8, on ? 'rgba(255,180,84,.25)' : W + '.04)', on ? O : W + '.12)'); } },
    evals(c, w, h, t) { const n = Math.floor(t * 3) % 25; for (let k = 0; k < 24; k++) { const i = k % 6, j = Math.floor(k / 6), ok = pts[k][0] < .65; rr(c, w * (.14 + i * .12), h * (.16 + j * .18), w * .09, w * .09, 8, k < n ? (ok ? 'rgba(98,240,168,.7)' : W + '.1)') : W + '.04)', W + '.12)'); } },
    thinking(c, w, h, t) { c.setLineDash([3, 7]); c.strokeStyle = W + '.4)'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 80; k++) { const u = k / 80, x = w * (.1 + .78 * u), y = h * (.5 + .28 * Math.sin(u * 9) * (1 - u)); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
      const u = (t * .25) % 1; dot(c, w * (.1 + .78 * u), h * (.5 + .28 * Math.sin(u * 9) * (1 - u)), 7, A); glow(c, w * .88, h * .5, 50, 'rgb(255,180,84)', .5); dot(c, w * .88, h * .5, 9, O); },
    agents(c, w, h, t) { const cx = w / 2, cy = h / 2, r = h * .32; c.strokeStyle = W + '.15)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
      [0, 1, 2].forEach(i => { const a = -Math.PI / 2 + i * TAU / 3; rr(c, cx + Math.cos(a) * r - 34, cy + Math.sin(a) * r - 16, 68, 32, 16, '#0c0e13', [A, O, G][i], 2); });
      const a = t * 1.2; glow(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 30, 'rgb(94,231,255)', .6); dot(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 6, '#fff'); },
    rag(c, w, h, t) { for (let i = 0; i < 4; i++) { rr(c, w * (.12 + i * .05), h * (.18 + i * .05), w * .34, h * .5, 10, '#11141b', W + '.18)'); }
      const y = h * (.32 + .3 * ((Math.sin(t) + 1) / 2)); line(c, w * .3, y, w * .58, y, A, 3); c.strokeStyle = O; c.lineWidth = 3; c.beginPath(); c.arc(w * .72, h * .45, h * .14, 0, TAU); c.stroke(); line(c, w * .8, h * .56, w * .88, h * .7, O, 5); },
    context(c, w, h, t) { const off = (t * 20) % 40; for (let i = -1; i < 14; i++) rr(c, w * .04 + i * 40 - off, h * .45, 30, 30, 6, W + '.1)'); rr(c, w * .38, h * .36, w * .3, h * .3, 14, 'rgba(94,231,255,.06)', A, 2.5); },
    vision(c, w, h, t) { const n = 10, s = Math.min(w, h) * .075, x0 = w / 2 - n * s / 2, y0 = h / 2 - n * s / 2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = Math.hypot(i - 4.5, j - 4.5) < 3.2 ? .55 : .08; rr(c, x0 + i * s + 1, y0 + j * s + 1, s - 2, s - 2, 3, W + v + ')'); }
      const k = Math.floor(t * 2) % 64, kx = k % 8, ky = Math.floor(k / 8); rr(c, x0 + kx * s, y0 + ky * s, 3 * s, 3 * s, 6, 'rgba(94,231,255,.15)', A, 2.5); },
    audio(c, w, h, t) { c.strokeStyle = A; c.lineWidth = 2.5; c.beginPath(); for (let x = 0; x <= w; x += 3) { const u = x / w, y = h / 2 + Math.sin(u * 40 + t * 6) * Math.sin(u * 7 - t) * h * .25 * Math.sin(u * Math.PI); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); },
    diffusion(c, w, h, t) { const n = 16, s = Math.min(w, h) * .052, x0 = w / 2 - n * s / 2, y0 = h / 2 - n * s / 2, k = (Math.sin(t * .6) + 1) / 2;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const sun = Math.hypot(i - 10, j - 6) < 3, hill = j > 10 - Math.sin(i * .4) * 2; const base = sun ? [255, 220, 140] : hill ? [60, 50, 110] : [240, 140, 100], nz = pts[(i * 7 + j * 3) % 60][2] * 255;
        const col = base.map(v => Math.round(lerp(nz, v, k))); c.fillStyle = `rgb(${col})`; c.fillRect(x0 + i * s, y0 + j * s, s - 1, s - 1); } },
    rl(c, w, h, t) { const n = 6, s = Math.min(w, h) * .12, x0 = w / 2 - n * s / 2, y0 = h / 2 - n * s / 2, path = [[0, 5], [1, 5], [1, 4], [2, 4], [3, 4], [3, 3], [3, 2], [4, 2], [5, 2], [5, 1], [5, 0]];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) rr(c, x0 + i * s + 2, y0 + j * s + 2, s - 4, s - 4, 6, ((i === 2 && j < 3) || (i === 4 && j > 2)) ? W + '.18)' : W + '.04)');
      const k = Math.floor(t * 2) % (path.length + 3), [px, py] = path[Math.min(k, path.length - 1)]; glow(c, x0 + 5.5 * s, y0 + .5 * s, 40, 'rgb(255,180,84)', .6); dot(c, x0 + 5.5 * s, y0 + .5 * s, 8, O); dot(c, x0 + (px + .5) * s, y0 + (py + .5) * s, 9, A); },
    realworld(c, w, h, t) { const cx = w / 2, cy = h / 2, r = h * .38; c.strokeStyle = W + '.25)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
      for (let k = 0; k < 6; k++) { const a = t * .3 + k * Math.PI / 6, rx = Math.abs(Math.cos(a)) * r; c.beginPath(); c.ellipse(cx, cy, rx, r, 0, 0, TAU); c.stroke(); }
      for (let k = 0; k < 8; k++) { const a = t * .3 + k * .8, x = cx + Math.sin(a) * r * .8, y = cy + (pts[k][1] - .5) * r * 1.4; if (Math.cos(a) > 0) { glow(c, x, y, 18, 'rgb(94,231,255)', .7); dot(c, x, y, 4, A); } } },
    feeds(c, w, h, t) { const off = (t * 30) % (h * .22); for (let i = -1; i < 5; i++) { const y = h * .1 + i * h * .22 - off; rr(c, w * .25, y, w * .5, h * .18, 12, '#11141b', W + '.15)'); rr(c, w * .28, y + h * .04, h * .1, h * .1, 8, ['rgba(94,231,255,.5)', 'rgba(255,180,84,.5)', 'rgba(98,240,168,.5)'][(i + 30 + Math.floor((t * 30) / (h * .22))) % 3]); rr(c, w * .28 + h * .13, y + h * .06, w * .25, 8, 4, W + '.15)'); } },
    jobs(c, w, h, t) { const s = [.3, .15, .2, .2, .15]; let x = w * .08; s.forEach((v, i) => { const st = (Math.floor(t * .7) + i) % 3; rr(c, x, h * .42, w * .84 * v - 4, h * .16, 8, [W + '.12)', 'rgba(255,180,84,.8)', 'rgba(255,95,143,.8)'][st]); x += w * .84 * v; }); },
    school(c, w, h, t) { for (let i = 0; i < 5; i++) rr(c, w * (.12 + i * .15), h * (.72 - i * .12), w * .15, h * (.12 + i * .12), 6, W + '.06)', W + '.15)'); const k = (t * .5) % 5, i = Math.floor(k); dot(c, w * (.195 + i * .15), h * (.66 - i * .12) - Math.abs(Math.sin(k * Math.PI)) * 18, 8, A); },
    bias(c, w, h, t) { const a = Math.sin(t * .8) * .18, cx = w / 2, cy = h * .35; line(c, cx, cy, cx, h * .8, W + '.4)', 3); line(c, cx - w * .3 * Math.cos(a), cy - w * .3 * Math.sin(a), cx + w * .3 * Math.cos(a), cy + w * .3 * Math.sin(a), W + '.7)', 3);
      [[-1, A], [1, O]].forEach(([s, col]) => { const x = cx + s * w * .3 * Math.cos(a), y = cy + s * w * .3 * Math.sin(a); line(c, x, y, x, y + h * .18, W + '.3)'); rr(c, x - 36, y + h * .18, 72, 14, 7, col); }); },
    limits(c, w, h, t) { const bad = Math.floor(t * .7) % 4; for (let i = 0; i < 4; i++) rr(c, w * .14, h * (.22 + i * .15), w * (.72 - (i % 2) * .15), h * .08, 6, i === bad ? 'rgba(255,95,143,.7)' : W + '.12)');
      c.strokeStyle = P; c.lineWidth = 3; const y = h * (.22 + bad * .15) + h * .04; c.beginPath(); c.moveTo(w * .9, y - 10); c.lineTo(w * .9 + 20, y + 10); c.moveTo(w * .9 + 20, y - 10); c.lineTo(w * .9, y + 10); c.stroke(); },
    prompting(c, w, h, t) { const n = 1 + Math.floor(t * .8) % 5; rr(c, w * .38, h * .12, w * .5, h * .12 + n * 14, 16, 'rgba(94,231,255,.12)', A); for (let i = 0; i < n; i++) rr(c, w * .42, h * .17 + i * 14, w * (.38 - (i % 2) * .1), 6, 3, 'rgba(94,231,255,.6)');
      rr(c, w * .12, h * .55, w * .6, h * .3, 16, '#11141b', W + '.2)'); for (let i = 0; i < 4; i++) rr(c, w * .16, h * .61 + i * 14, w * (.5 * Math.min(1, n / 4) - (i % 2) * .08), 6, 3, W + '.25)'); },
    local(c, w, h, t) { rr(c, w * .18, h * .2, w * .64, h * .44, 12, '#11141b', W + '.4)', 2); line(c, w * .1, h * .7, w * .9, h * .7, W + '.4)', 4); rr(c, w * .42, h * .32, w * .16, h * .2, 6, null, A, 2);
      for (let i = 0; i < 5; i++) rr(c, w * (.25 + i * .025), h * .58 - h * .2 * ((Math.sin(t * 3 + i) + 1) / 2), w * .015, h * .2 * ((Math.sin(t * 3 + i) + 1) / 2), 2, A); },
    fakes(c, w, h, t) { rr(c, w * .2, h * .15, w * .6, h * .7, 14, '#11141b', W + '.25)'); const y = h * (.15 + .7 * ((t * .4) % 1)); line(c, w * .2, y, w * .8, y, A, 2.5); glow(c, w * .5, y, w * .3, 'rgb(94,231,255)', .12);
      for (let k = 0; k < 40; k++) { const p = pts[k % 60], py = h * (.15 + .7 * p[1]); if (py < y) dot(c, w * (.22 + .56 * p[0]), py, 2.5, O); } },
    privacy(c, w, h, t) { const N = [[.12, .5], [.42, .5], [.82, .2], [.82, .5], [.82, .8]]; [[0, 1], [1, 2], [1, 3], [1, 4]].forEach(([a, b]) => line(c, N[a][0] * w, N[a][1] * h, N[b][0] * w, N[b][1] * h, W + '.15)', 2));
      N.forEach(([x, y], i) => rr(c, x * w - 26, y * h - 14, 52, 28, 14, '#11141b', i === 4 ? O : A, 2)); const k = (t * .4) % 1, b = 2 + Math.floor(t * .4) % 3, p1 = Math.min(1, k * 2), p2 = Math.max(0, k * 2 - 1);
      dot(c, lerp(N[0][0], N[1][0], p1) * w + (p2 ? (N[b][0] - N[1][0]) * w * p2 : 0), lerp(N[0][1], N[1][1], p1) * h + (p2 ? (N[b][1] - N[1][1]) * h * p2 : 0), 6, '#fff'); },
    agree(c, w, h, t) { const m = (Math.sin(t * .8) + 1) / 2; line(c, w * .15, h * .3, w * .85, h * .3, W + '.15)', 4); dot(c, w * (.15 + .7 * m), h * .3, 10, A);
      rr(c, w * .15, h * .55, w * .7 * (.4 + .5 * m), h * .1, 6, O); rr(c, w * .15, h * .72, w * .7 * (.9 - .8 * m), h * .1, 6, G); },
    rules(c, w, h, t) { const on = Math.floor(t * .8) % 4, col = [P, O, A, G]; for (let i = 0; i < 4; i++) { const bw = w * (.3 + i * .16); rr(c, w / 2 - bw / 2, h * (.14 + i * .19), bw, h * .15, 10, i === on ? `rgba(${[[255, 95, 143], [255, 180, 84], [94, 231, 255], [98, 240, 168]][i]},.3)` : W + '.04)', col[i], 2); } },
    safety(c, w, h, t) { const cx = w / 2, cy = h / 2; for (let k = 0; k < 3; k++) { const r = ((t * 30 + k * 40) % 120) + 40; c.strokeStyle = `rgba(94,231,255,${.5 * (1 - (r - 40) / 120)})`; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); }
      c.fillStyle = '#11141b'; c.strokeStyle = A; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, cy - 50); c.lineTo(cx + 40, cy - 34); c.quadraticCurveTo(cx + 40, cy + 30, cx, cy + 54); c.quadraticCurveTo(cx - 40, cy + 30, cx - 40, cy - 34); c.closePath(); c.fill(); c.stroke(); },
    timeline(c, w, h, t) { line(c, w * .06, h * .5, w * .94, h * .5, W + '.2)', 2); const n = 9, k = (t * 1.5) % (n + 3); for (let i = 0; i < n; i++) { const x = w * (.06 + .88 * Math.pow(i / (n - 1), .6)); dot(c, x, h * .5, i < k ? 7 : 4, i < k ? (i === Math.floor(k) - 1 ? O : A) : W + '.25)'); } },
    quiz(c, w, h, t) { const k = Math.floor(t) % 4; for (let i = 0; i < 4; i++) rr(c, w * (.14 + (i % 2) * .38), h * (.25 + Math.floor(i / 2) * .28), w * .34, h * .2, 12, i === k ? 'rgba(98,240,168,.25)' : W + '.04)', i === k ? G : W + '.2)', 2); },
    glossary(c, w, h, t) { const L = 'ABCDEFGHIJKLMNOP'; c.font = '800 28px Inter,Segoe UI,sans-serif'; c.textAlign = 'center'; for (let i = 0; i < 16; i++) { const on = (Math.floor(t * 2) + i * 5) % 16 === 0; c.fillStyle = on ? A : W + '.18)'; c.fillText(L[i], w * (.2 + (i % 4) * .2), h * (.25 + Math.floor(i / 4) * .18)); } }
  };
  document.addEventListener('DOMContentLoaded', () => {
    for (const s of $$('section.ch')) { const f = D[s.id]; if (!f) continue;
      const box = h('div', { class: 'glyph', 'aria-hidden': 'true' }); const kick = $('.kick', s); s.insertBefore(box, kick);
      const g = sharpCanvas(box, 1.4, (c, w, hh) => { c.clearRect(0, 0, w, hh); f(c, w, hh, g ? g.t : 0); }, { height: w => w > 560 ? Math.round(w / 1.4) : Math.min(210, Math.round(w / 1.8)) }); g.t = 1.7;
      if (!reduced) loopWhileVisible(box, (dt, t) => { g.t = t; g.draw(); }); else g.draw(); }
    /* Takeaways: lift the key phrase of each point into a big headline so the eye gets it first. */
    for (const li of $$('.take li')) { const b = $('b', li); if (!b) continue; li.classList.add('tcard'); { const nx = b.nextSibling, full = /[.:!?]$/.test(b.textContent.trim()) || (nx && nx.nodeType === 3 && /^[.:]/.test(nx.textContent)); if (full && li.textContent.trim().startsWith(b.textContent.trim())) { b.remove(); if (nx && nx.nodeType === 3) nx.textContent = nx.textContent.replace(/^[.:]?\s*/, ''); } } li.prepend(h('div', { class: 'tbig' }, b.textContent.replace(/^./, m => m.toUpperCase()))); }
  });
  /* Intros: show the first three lines, the rest one tap away. On wide screens, keep the lab clear of the picture. */
  function clear() { for (const s of $$('section.ch')) { const gl = $('.glyph', s), lab = $(':scope > div[id^="lab-"]', s); if (!gl || !lab) continue; lab.style.marginTop = '';
    if (getComputedStyle(gl).position !== 'absolute') continue; const gap = gl.getBoundingClientRect().bottom + 28 - lab.getBoundingClientRect().top; if (gap > 0) lab.style.marginTop = (parseFloat(getComputedStyle(lab).marginTop) + gap) + 'px'; } }
  window.addEventListener('load', () => requestAnimationFrame(() => {
    for (const p of $$('.ch > .lede')) { p.classList.add('clamp'); const lh = parseFloat(getComputedStyle(p).lineHeight) || 30; if (p.scrollHeight < p.clientHeight + lh * 1.5) { p.classList.toggle('clamp', false); continue; }
      const b = h('button', { class: 'more', type: 'button' }, 'Read more ↓'); p.after(b);
      b.onclick = () => { const shut = p.classList.toggle('clamp'); b.textContent = shut ? 'Read more ↓' : 'Show less ↑'; clear(); }; }
    clear(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(clear, 150); });
  }));
})();
