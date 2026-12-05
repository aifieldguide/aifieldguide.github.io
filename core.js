/* core.js — small helpers every lab uses, the chapter rail, reveal-on-scroll and the background field.
   No text inputs anywhere: every control is a button, a toggle, a slider or a click on a picture. */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sigmoid = z => 1 / (1 + Math.exp(-z));
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* A safety net for IntersectionObserver. Some embedded viewers (iframes) never report elements as on screen,
   which would leave every animation frozen and every fade-in hidden. Each observer still uses the browser's own,
   but positions are also checked by hand (on scroll, resize and every 300 ms); whenever the two disagree, the
   hand check wins and the page's callback is told. Callbacks here only read target, isIntersecting, intersectionRatio. */
(function () {
  const Native = window.IntersectionObserver; const all = new Set();
  const px = (v, size) => { v = String(v).trim(); return v.endsWith('%') ? parseFloat(v) / 100 * size : parseFloat(v) || 0; };
  class SafeIO {
    constructor(cb, opt = {}) { this.cb = cb; this.state = new Map(); const m = String(opt.rootMargin || '0px').split(/\s+/); while (m.length < 4) m.push(m[m.length === 1 ? 0 : m.length === 2 ? 0 : 1]);
      this.m = m; this.th = Math.max(0, ...[].concat(opt.threshold || 0)); all.add(this);
      if (Native) try { this.n = new Native(es => this.deliver(es.map(e => ({ target: e.target, isIntersecting: e.isIntersecting, intersectionRatio: e.intersectionRatio })), true), opt); } catch { this.n = null; } }
    observe(t) { if (this.state.has(t)) return; this.state.set(t, undefined); this.n && this.n.observe(t); }
    unobserve(t) { this.state.delete(t); this.n && this.n.unobserve(t); }
    disconnect() { this.state.clear(); this.n && this.n.disconnect(); all.delete(this); }
    takeRecords() { return []; }
    deliver(es, native) { const out = es.filter(e => this.state.has(e.target) && (native ? this.state.get(e.target) !== e.isIntersecting : this.state.get(e.target) !== e.isIntersecting));
      for (const e of out) this.state.set(e.target, e.isIntersecting); if (out.length) this.cb(out, this); }
    check() { if (!this.state.size) return; const W = innerWidth, H = innerHeight, [t, r, b, l] = this.m;
      const top = -px(t, H), right = W + px(r, W), bottom = H + px(b, H), left = -px(l, W); const es = [];
      for (const el of this.state.keys()) { const q = el.getBoundingClientRect(); const w = Math.max(0, Math.min(q.right, right) - Math.max(q.left, left)), hh = Math.max(0, Math.min(q.bottom, bottom) - Math.max(q.top, top));
        const area = q.width * q.height, ratio = area ? (w * hh) / area : 0, on = (q.width || q.height) > 0 && w > 0 && hh > 0 && (this.th ? ratio >= this.th : true);
        es.push({ target: el, isIntersecting: on, intersectionRatio: ratio }); }
      this.deliver(es, false); }
  }
  let queued = false; const sweep = () => { queued = false; if (document.hidden) return; for (const o of [...all]) o.check(); };
  const soon = () => { if (!queued) { queued = true; setTimeout(sweep, 60); } };
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); document.addEventListener('visibilitychange', soon); setInterval(sweep, 300);
  window.IntersectionObserver = SafeIO;
})();

/* A lab panel: title bar + a stage (picture) + a side column (controls). */
function lab(id, title, hint, opts = {}) {
  const host = document.getElementById(id); if (!host) return null;
  host.classList.add('lab', 'rv');
  const bar = h('div', { class: 'labbar' }, title, hint ? h('span', { class: 'hint' }, hint) : null);
  const stage = h('div', { class: 'stage' }), side = opts.full ? null : h('div', { class: 'side' });
  const body = h('div', { class: 'labbody' + (opts.full ? ' full' : '') }, stage, side);
  host.append(bar, body);
  return { host, stage, side, body };
}

/* A canvas that keeps itself sharp: draw(ctx, w, h) is called on resize and whenever you call .draw(). */
function sharpCanvas(parent, aspect, draw, opts = {}) {
  const cv = h('canvas', { class: 'cv' + (opts.cls ? ' ' + opts.cls : '') }); parent.append(cv);
  const ctx = cv.getContext('2d'); const o = { cv, ctx, w: 0, h: 0, draw: () => { if (o.w) draw(ctx, o.w, o.h); } };
  const fit = () => {
    const w = cv.clientWidth || parent.clientWidth || 600; const hh = opts.height ? opts.height(w) : Math.round(w / aspect);
    const d = Math.min(2, devicePixelRatio || 1);
    cv.style.height = hh + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(hh * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); o.w = w; o.h = hh; o.draw();
  };
  new ResizeObserver(fit).observe(cv); requestAnimationFrame(fit);
  return o;
}

/* Slider with a label and a live value. */
function slider(parent, { label, min, max, step, value, fmt = v => v, on }) {
  const out = h('output', {}, fmt(value));
  const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label });
  const paint = () => inp.style.setProperty('--p', ((inp.value - min) / (max - min) * 100) + '%');
  inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); paint(); on && on(+inp.value); });
  paint();
  const box = h('div', { class: 'ctl' }, h('label', {}, label, out), inp); parent.append(box);
  return { inp, set(v) { inp.value = v; out.textContent = fmt(+v); paint(); }, get v() { return +inp.value; } };
}

/* Segmented buttons: one of several. */
function seg(parent, label, options, value, on) {
  const box = h('div', { class: 'ctl' }); if (label) box.append(h('div', { class: 'lbl' }, label));
  const row = h('div', { class: 'seg', role: 'group', 'aria-label': label || '' }); box.append(row);
  const btns = options.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o];
    const b = h('button', { type: 'button', 'aria-pressed': String(v === value), class: v === value ? 'on' : '' }, String(t));
    b.addEventListener('click', () => { api.set(v); on && on(v); }); row.append(b); return [v, b]; });
  const api = { box, value, set(v) { api.value = v; for (const [k, b] of btns) { b.classList.toggle('on', k === v); b.setAttribute('aria-pressed', String(k === v)); } } };
  parent.append(box); return api;
}
function button(parent, text, on, cls = '') { const b = h('button', { type: 'button', class: 'btn ' + cls }, text); b.addEventListener('click', on); parent.append(b); return b; }
function stats(parent, names) {
  const box = h('div', { class: 'stats' }); const vals = {};
  for (const [k, t] of names) { const b = h('b', {}, '–'); vals[k] = b; box.append(h('div', { class: 'stat' }, h('i', {}, t), b)); }
  parent.append(box); return (k, v) => { vals[k].textContent = v; };
}

/* Run an animation loop only while its element is on screen. */
function loopWhileVisible(el, step) {
  let on = false, raf = 0, last = 0;
  const tick = t => { if (!on) return; const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t; step(dt, t / 1000); raf = requestAnimationFrame(tick); };
  new IntersectionObserver(es => { for (const e of es) { if (e.isIntersecting && !on) { on = true; last = 0; raf = requestAnimationFrame(tick); } else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); } } }, { rootMargin: '120px' }).observe(el);
}

/* Colour helpers for heatmaps: blue (0) — dark (0.5) — orange (1). */
const C_BLUE = [64, 170, 255], C_ORANGE = [255, 160, 64];
function twoTone(p, dark = [12, 14, 22]) {
  const t = Math.abs(p - 0.5) * 2, c = p < 0.5 ? C_BLUE : C_ORANGE, k = Math.pow(t, 0.8) * 0.62;
  return [dark[0] + (c[0] - dark[0]) * k, dark[1] + (c[1] - dark[1]) * k, dark[2] + (c[2] - dark[2]) * k];
}

/* ---------- page furniture ---------- */
function buildRailAndToc() {
  const rail = $('#rail'), toc = $('#toc'); const chs = $$('section.ch');
  chs.forEach((s, i) => {
    const n = String(i + 1).padStart(2, '0'), t = s.dataset.title;
    const kick = $('.kick', s); if (kick) kick.innerHTML = `<b>${n}</b> &nbsp;·&nbsp; ${kick.innerHTML}`;
    rail.append(h('a', { href: '#' + s.id, 'aria-label': t }, n, h('span', {}, t)));
    toc && toc.append(h('a', { href: '#' + s.id }, h('i', {}, n), h('b', {}, t), h('small', {}, s.dataset.blurb || '')));
  });
  const links = $$('#rail a');
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const i = chs.indexOf(e.target); links.forEach((a, j) => a.classList.toggle('on', i === j)); } }, { rootMargin: '-45% 0px -50% 0px' });
  chs.forEach(s => io.observe(s));
  // which chapters this visitor has seen (kept in this browser only)
  const KEY = 'aifg_seen_v1'; let seen; try { seen = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { seen = new Set(); }
  const tocLinks = toc ? $$('a', toc) : [];
  const bar = h('b', {}), lab = h('span', {}); if (toc) toc.before(h('div', { class: 'explored' }, lab, h('i', {}, bar)));
  const paint = () => { chs.forEach((s, i) => { const on = seen.has(s.id); links[i].classList.toggle('seen', on); if (tocLinks[i]) tocLinks[i].classList.toggle('seen', on); });
    const n = chs.filter(s => seen.has(s.id)).length; lab.textContent = n ? `${n} of ${chs.length} chapters explored` : `${chs.length} chapters`; bar.style.width = (n / chs.length * 100) + '%'; };
  const io2 = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && !seen.has(e.target.id)) { seen.add(e.target.id); try { localStorage.setItem(KEY, JSON.stringify([...seen])); } catch { } paint(); } }, { threshold: .35 });
  chs.forEach(s => io2.observe($('.lab', s) || s)); paint();
  // each part divider says how many chapters it holds
  $$('.part').forEach(p => { let n = 0, e = p.nextElementSibling; while (e && !e.classList.contains('part')) { if (e.matches('section.ch')) n++; e = e.nextElementSibling; } p.append(h('span', { class: 'count' }, n + (n === 1 ? ' chapter' : ' chapters'))); });
  const prog = $('#prog'); addEventListener('scroll', () => { const m = document.documentElement; prog.style.width = (m.scrollTop / (m.scrollHeight - innerHeight) * 100) + '%'; }, { passive: true });
}
function reveal() {
  $$('.ch h2, .ch .lede, .ch .cols, .take, .part h3, .part .eyebrow, .ch .kick').forEach(e => e.classList.add('rv'));
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(e => io.observe(e));
}
/* the quiet background: drifting points that link up when close, like a network thinking */
function field() {
  const cv = $('#bg'), ctx = cv.getContext('2d'); let W, H, P = [];
  const r = rng(7);
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(W * H / 16000); P = Array.from({ length: n }, () => ({ x: r() * W, y: r() * H, vx: (r() - .5) * 12, vy: (r() - .5) * 12, c: r() })); };
  fit(); addEventListener('resize', fit);
  let last = 0;
  const step = t => {
    const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t;
    ctx.clearRect(0, 0, W, H);
    for (const p of P) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    ctx.lineWidth = 1;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
      if (d2 < 15000) { ctx.strokeStyle = `rgba(120,150,255,${(1 - d2 / 15000) * .13})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (const p of P) { ctx.fillStyle = p.c < .5 ? 'rgba(94,231,255,.55)' : 'rgba(167,123,255,.55)'; ctx.fillRect(p.x - 1, p.y - 1, 2, 2); }
    if (!reduced) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
document.addEventListener('DOMContentLoaded', () => {
  buildRailAndToc();
  for (const f of (window.LABS || [])) { try { f(); } catch (e) { console.error('lab failed', f.name, e); } }
  reveal(); field();
  // J / K (or ] / [) jump to the next / previous chapter
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target && e.target.type === 'range')) return;
    const k = e.key.toLowerCase(); const dir = k === 'j' || k === ']' ? 1 : k === 'k' || k === '[' ? -1 : 0; if (!dir) return;
    const chs = $$('section.ch'); let i = chs.findIndex(s => s.getBoundingClientRect().top > 50);
    const target = dir > 0 ? chs[i < 0 ? chs.length - 1 : i] : chs[Math.max(0, (i < 0 ? chs.length : i) - 2)];
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
  });
});
window.LABS = [];
