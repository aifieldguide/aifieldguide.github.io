/* hero.js: a live neural network behind the title. Signals fire from the inputs and travel layer by layer;
   the whole net turns gently in 3-D and follows the pointer; neurons near the pointer light up. */
'use strict';
(function heroNet() {
  const host = document.getElementById('heroFrame'); if (!host) return;
  const cv = document.createElement('canvas'); cv.id = 'heroNet'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
  const ctx = cv.getContext('2d'); const R = rng(21);
  const LAY = [5, 9, 11, 9, 4];
  const nodes = []; const layers = LAY.map((n, l) => Array.from({ length: n }, (_, i) => { const o = { l, i, x: (l / (LAY.length - 1) - .5) * 2.1, y: (i / (n - 1) - .5) * (1.15 + n * .07), z: (R() - .5) * .35, glow: 0, hot: 0 }; nodes.push(o); return o; }));
  const edges = []; for (let l = 0; l < LAY.length - 1; l++) for (const a of layers[l]) for (const b of layers[l + 1]) if (R() < .62) edges.push({ a, b, w: R() * 2 - 1 });
  const out = new Map(); for (const e of edges) (out.get(e.a) || out.set(e.a, []).get(e.a)).push(e);
  let pulses = [], W = 0, H = 0, mx = .5, my = .5, tmx = .5, tmy = .5, vis = true, last = 0, spawn = 0;
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  new ResizeObserver(fit).observe(cv);
  const aim = e => { const r = cv.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = (e.clientY - r.top) / r.height; }; host.addEventListener('pointerdown', aim);
  host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = (e.clientY - r.top) / r.height; });
  let running = false; const go = () => { if (vis && !running) { running = true; last = 0; requestAnimationFrame(frame); } };
  new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; go(); }).observe(host);
  function fire(n, strength) { n.glow = Math.max(n.glow, strength); for (const e of out.get(n) || []) if (R() < .36 && e.w > -.4) pulses.push({ e, t: 0, s: strength * (.75 + e.w * .25), v: .9 + R() * .5 }); }
  function frame(now) {
    if (!vis) { running = false; return; } const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; const t = now / 1000;
    mx += (tmx - mx) * .05; my += (tmy - my) * .05;
    const dr = reduced ? 0 : 1, ry = Math.sin(t * .15) * .22 * dr + (mx - .5) * .4, rx = (my - .5) * .35 + Math.sin(t * .11) * .08 * dr;   // reduced motion: no drift, still follows the pointer
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx); const Sy = Math.min(W * .36, H * .37), Sx = Math.max(Sy, Math.min(W * .4, Sy * 1.9)), ox = W * .5, oy = H * .5;
    for (const n of nodes) { let x = n.x * cy + n.z * sy, z = -n.x * sy + n.z * cy; let y = n.y * cx - z * sx; z = n.y * sx + z * cx; const p = 3 / (3 + z); n.px = ox + x * Sx * p; n.py = oy + y * Sy * p; n.pz = p;
      const d = Math.hypot(n.px - tmx * W, n.py - tmy * H); n.hot += ((d < 90 ? 1 - d / 90 : 0) - n.hot) * .15; n.glow *= Math.pow(.12, dt); }
    spawn -= dt; if (spawn <= 0 && !reduced) { spawn = .35 + R() * .5; fire(layers[0][Math.floor(R() * LAY[0])], 1); }
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    for (const e of edges) { const a = e.a, b = e.b, k = .05 + (a.glow + b.glow) * .12 + (a.hot + b.hot) * .2;
      ctx.strokeStyle = e.w > 0 ? `rgba(94,231,255,${k})` : `rgba(167,123,255,${k})`; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke(); }
    const next = [];
    for (const p of pulses) { p.t += dt * p.v * 1.4; const a = p.e.a, b = p.e.b;
      if (p.t >= 1) { if (p.s > .25) fire(b, Math.min(1, p.s * .95 + .05)); else b.glow = Math.max(b.glow, p.s); continue; }
      const x = lerp(a.px, b.px, p.t), y = lerp(a.py, b.py, p.t); const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
      g.addColorStop(0, `rgba(255,255,255,${.9 * p.s})`); g.addColorStop(.3, `rgba(94,231,255,${.6 * p.s})`); g.addColorStop(1, 'rgba(94,231,255,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 9, y - 9, 18, 18); next.push(p); }
    pulses = next.length > 400 ? next.slice(-400) : next;
    for (const n of nodes.slice().sort((a, b) => a.pz - b.pz)) { const r = (3.2 + n.glow * 3 + n.hot * 3) * n.pz, lit = Math.min(1, n.glow + n.hot);
      if (lit > .05) { const g = ctx.createRadialGradient(n.px, n.py, 0, n.px, n.py, r * 5); g.addColorStop(0, `rgba(94,231,255,${lit * .45})`); g.addColorStop(1, 'rgba(94,231,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.px, n.py, r * 5, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(n.px, n.py, r, 0, 7); ctx.fillStyle = `rgb(${lerp(120, 255, lit)},${lerp(130, 255, lit)},${lerp(170, 255, lit)})`; ctx.fill(); }
    requestAnimationFrame(frame);
  }
  fit(); go();
})();
