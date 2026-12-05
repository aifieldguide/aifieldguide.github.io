/* polish.js: the presentation layer from the redesign pass.
   Top bar with the current chapter, a full-screen chapter index, a short loader,
   word-by-word reveals, decoding labels, marquees, figure marks under each demo, and a contour-line background. */
'use strict';

/* Replaces core.js's particle field: slow contour lines, like a topographic map of a loss landscape. */
function field() {
  const cv = $('#bg'), ctx = cv.getContext('2d'); let W = 0, H = 0; const S = 26;
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(performance.now()); };
  const f = (x, y, t) => Math.sin(x * 1.1 + t * .05) + Math.sin(y * 1.4 - t * .04 + x * .3) * .8 + Math.sin((x - y) * .7 + t * .03) * .7 + Math.sin(Math.hypot(x - 3, y - 2) * 1.6 - t * .06) * .5;
  const LV = [-1.8, -1.2, -.6, 0, .6, 1.2, 1.8];
  function draw(now) {
    const t = now / 1000, sy = scrollY * .0012, cols = Math.ceil(W / S) + 1, rows = Math.ceil(H / S) + 1, g = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) g[j * cols + i] = f(i * S / 260, j * S / 260 + sy, t);
    ctx.clearRect(0, 0, W, H); ctx.lineWidth = 1;
    LV.forEach((lv, k) => {
      ctx.strokeStyle = k === 3 ? 'rgba(94,231,255,.075)' : 'rgba(255,255,255,.04)'; ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = g[j * cols + i], b = g[j * cols + i + 1], c = g[(j + 1) * cols + i + 1], d = g[(j + 1) * cols + i];
        const idx = (a > lv) | (b > lv) << 1 | (c > lv) << 2 | (d > lv) << 3; if (idx === 0 || idx === 15) continue;
        const x = i * S, y = j * S, e = (p, q) => (lv - p) / (q - p);
        const T = [x + S * e(a, b), y], R = [x + S, y + S * e(b, c)], B = [x + S * e(d, c), y + S], L = [x, y + S * e(a, d)];
        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
        switch (idx) { case 1: case 14: seg(L, T); break; case 2: case 13: seg(T, R); break; case 3: case 12: seg(L, R); break; case 4: case 11: seg(R, B); break;
          case 6: case 9: seg(T, B); break; case 7: case 8: seg(L, B); break; case 5: seg(L, T); seg(R, B); break; case 10: seg(T, R); seg(L, B); break; }
      }
      ctx.stroke();
    });
  }
  addEventListener('resize', fit); fit();
  if (reduced) { addEventListener('scroll', () => draw(0), { passive: true }); return; }
  let last = 0; const step = now => { if (now - last > 80) { last = now; draw(now); } requestAnimationFrame(step); }; requestAnimationFrame(step);
}

/* Decoding text (Igloo style): letters scramble, then settle left to right. */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_-+';
function scramble(el, ms = 650) {
  if (reduced) return; const nodes = []; const walk = n => { for (const c of n.childNodes) c.nodeType === 3 ? nodes.push([c, c.textContent]) : walk(c); }; walk(el);
  const t0 = performance.now();
  const tick = now => { const p = Math.min(1, (now - t0) / ms);
    for (const [n, txt] of nodes) { const k = Math.floor(txt.length * p); n.textContent = txt.slice(0, k) + txt.slice(k).replace(/[^\s·]/g, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]); }
    if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

/* Wrap each word so it can blur into focus on its own. Elements inside (bold, emphasis) are kept. */
function splitWords(el) {
  let i = 0; const walk = n => { for (const c of [...n.childNodes]) {
    if (c.nodeType === 1) { walk(c); continue; } if (c.nodeType !== 3 || !c.textContent.trim()) continue;
    const frag = document.createDocumentFragment();
    for (const part of c.textContent.split(/(\s+)/)) { if (!part) continue; if (/^\s+$/.test(part)) { frag.append(part); continue; }
      const inner = h('span', { style: `transition-delay:${Math.min(i++ * 14, 450)}ms` }, part); frag.append(h('span', { class: 'w' }, inner)); }
    c.replaceWith(frag); } };
  walk(el); el.classList.add('split'); el.classList.remove('rv');
}

document.addEventListener('DOMContentLoaded', () => {
  const chs = $$('section.ch');

  /* loader: a quick count to 100, then the curtain lifts */
  const ld = $('#loader');
  if (ld) { if (reduced) ld.remove(); else { const n = $('.n', ld), l = $('.l', ld), t0 = performance.now();
    const go = now => { const p = Math.min(1, (now - t0) / 750), v = Math.round((1 - Math.pow(1 - p, 3)) * 100); n.textContent = v; l.style.width = v + '%';
      if (p < 1) requestAnimationFrame(go); else setTimeout(() => { ld.classList.add('out'); setTimeout(() => ld.remove(), 950); }, 120); };
    requestAnimationFrame(go); } }

  /* top bar: shows the chapter you are in */
  const top = $('#top'), now = $('#top .now'); let cur = -1;
  addEventListener('scroll', () => top.classList.toggle('solid', scrollY > 40), { passive: true });
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const i = chs.indexOf(e.target); if (i === cur) continue; cur = i;
    now.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> / ${chs.length} &nbsp;·&nbsp; ${e.target.dataset.title}`; scramble(now, 420); } },
  { rootMargin: '-40% 0px -55% 0px' });
  chs.forEach(s => io.observe(s));

  /* the index: every chapter, grouped by part, with a preview */
  const ix = $('#index'), cols = $('.cols5', ix), peek = $('.peek', ix), btn = $('#indexBtn');
  let group = null, partName = '';
  for (const e of $('main').children) {
    if (e.classList.contains('part')) { partName = $('h3', e).textContent; group = h('div', {}, h('h5', {}, $('.eyebrow', e).textContent + ' · ' + partName)); cols.append(group); }
    else if (e.matches('section.ch') && group) { const i = chs.indexOf(e), n = String(i + 1).padStart(2, '0'), pn = partName;
      const a = h('a', { href: '#' + e.id }, h('span', {}, n), e.dataset.title); group.append(a);
      a.addEventListener('mouseenter', () => { $('.meta', peek).textContent = `Chapter ${n} · ${pn}`; $('b', peek).textContent = e.dataset.title; $('p', peek).textContent = e.dataset.blurb || ''; });
      a.addEventListener('click', () => toggle(false)); }
  }
  function toggle(on) { ix.classList.toggle('on', on); ix.setAttribute('aria-hidden', String(!on)); btn.setAttribute('aria-expanded', String(on)); document.documentElement.style.overflow = on ? 'hidden' : '';
    if (on) { let seen; try { seen = new Set(JSON.parse(localStorage.getItem('aifg_seen_v1') || '[]')); } catch { seen = new Set(); } $$('a', cols).forEach(a => a.classList.toggle('seen', seen.has(a.hash.slice(1)))); $$('h5', cols).forEach(x => scramble(x, 500)); } }
  btn.addEventListener('click', () => toggle(!ix.classList.contains('on')));
  $('.close', ix).addEventListener('click', () => toggle(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });

  /* a marquee of each part's chapters */
  $$('.part').forEach(p => { const names = []; let e = p.nextElementSibling; while (e && !e.classList.contains('part')) { if (e.matches('section.ch')) names.push(e.dataset.title); e = e.nextElementSibling; }
    if (names.length < 3) return; const row = [...names, ...names, ...names, ...names]; p.after(h('div', { class: 'marq', 'aria-hidden': 'true' }, h('div', {}, row.map(t => h('span', {}, t))))); });

  /* each demo gets a lab number and a figure line, like a technical drawing */
  chs.forEach((s, i) => $$('.lab', s).forEach((L, j) => { const n = String(i + 1).padStart(2, '0') + (j ? 'abcdef'[j] : '');
    const bar = $('.labbar', L); bar && bar.prepend(h('span', { class: 'lno' }, `Lab ${n} · `));
    L.after(h('div', { class: 'marks labmarks' }, h('span', {}, '+'), h('span', { class: 't' }, `Fig. ${n} · ${j ? bar.lastChild && bar.childNodes[1] ? bar.childNodes[1].textContent : s.dataset.title : s.dataset.title}`), h('span', {}, '+'))); }));

  /* a big link to the next chapter at the end of each one */
  chs.forEach((s, i) => { const nx = chs[i + 1]; if (!nx) return;
    s.append(h('a', { class: 'nextch', href: '#' + nx.id }, h('span', { class: 'k' }, `Next · ${String(i + 2).padStart(2, '0')}`), h('span', { class: 't' }, nx.dataset.title), h('span', { class: 'b' }, nx.dataset.blurb || ''), h('span', { class: 'ar', 'aria-hidden': 'true' }, '→'))); });

  /* words blur into focus; labels decode as they arrive */
  $$('.ch h2, .ch .sub3, .ch .lede, .part h3, footer h3, #hero .sub').forEach(splitWords);
  const io2 = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const t = e.target; io2.unobserve(t);
    if (t.classList.contains('split')) t.classList.add('in'); else scramble(t); } }, { rootMargin: '0px 0px -10% 0px' });
  $$('.split, .kick, .part .eyebrow, .labbar, .hero-meta').forEach(e => io2.observe(e));

});
