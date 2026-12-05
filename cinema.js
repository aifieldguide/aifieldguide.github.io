/* cinema.js: drives the cinematic layer in cinema.css. Runs after polish.js. */
'use strict';
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('DOMContentLoaded', () => {
    /* film grain: a few noise frames, swapped quickly */
    const frames = []; for (let f = 0; f < 4; f++) { const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); frames.push(`url(${c.toDataURL()})`); }
    const grain = h('div', { id: 'grain', 'aria-hidden': 'true' }); grain.style.backgroundImage = frames[0];
    document.body.append(grain, h('div', { id: 'vignette', 'aria-hidden': 'true' }), h('div', { id: 'lamp', 'aria-hidden': 'true' }));
    if (!RM) { let k = 0; setInterval(() => { if (document.hidden) return; grain.style.backgroundImage = frames[k = (k + 1) % 4]; grain.style.transform = `translate(${(Math.random() * 10 - 5).toFixed(1)}%,${(Math.random() * 10 - 5).toFixed(1)}%)`; }, innerWidth < 700 ? 160 : 90); }
    addEventListener('pointermove', e => { document.documentElement.style.setProperty('--mx', e.clientX + 'px'); document.documentElement.style.setProperty('--my', e.clientY + 'px'); }, { passive: true });

    /* letterbox cut with a slate when a new chapter comes on screen */
    const top = h('div', { class: 'lb', id: 'lbTop', 'aria-hidden': 'true' }), slate = h('span', { class: 'slate' }), bot = h('div', { class: 'lb', id: 'lbBot', 'aria-hidden': 'true' }, slate); document.body.append(top, bot);
    const chs = $$('section.ch'); let cur = null, tm = 0, armed = false; setTimeout(() => armed = true, 1800);
    const seen = new Set();
    const cut = (s) => { if (RM || !armed || seen.has(s)) return; seen.add(s); const i = chs.indexOf(s) + 1; slate.innerHTML = `Chapter <b>${String(i).padStart(2, '0')}</b> &nbsp;·&nbsp; ${s.dataset.title || ''}`;
      top.classList.add('cut'); bot.classList.add('cut'); clearTimeout(tm); tm = setTimeout(() => { top.classList.remove('cut'); bot.classList.remove('cut'); }, 1300); };

    /* chapter title cards: giant outlined number with parallax, and a light sweep across the headline */
    chs.forEach((s, i) => { const n = h('div', { class: 'bignum', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')); s.prepend(n); s._n = n; });
    const head = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const s = e.target.closest('section.ch'); const h2 = $('h2', s); if (h2 && !h2.classList.contains('lit')) { $$('.w>span', h2).forEach((w, k) => w.style.setProperty('--gd', (.55 + k * .07).toFixed(2) + 's')); h2.classList.add('lit'); } if (s !== cur) { cur = s; cut(s); } } }, { rootMargin: '-35% 0px -45% 0px' });
    chs.forEach(s => { const h2 = $(':scope > h2', s); if (h2) head.observe(h2); });
    if (!RM) { let ticking = false; const par = () => { ticking = false; const vh = innerHeight; for (const s of chs) { const r = s.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) continue; s._n.style.transform = `translate3d(0,${(-r.top * .35).toFixed(1)}px,0)`; } };
      addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true }); par(); }

    /* part title sequences */
    const parts = $$('.part'); parts.forEach(p => p.prepend(h('div', { class: 'halo', 'aria-hidden': 'true' }), h('div', { class: 'flare', 'aria-hidden': 'true' })));
    const po = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('roll'); po.unobserve(e.target); } }, { threshold: .35 }); parts.forEach(p => po.observe(p));

    /* labs: corner brackets, then a power-on scan the first time each comes into view */
    const labs = $$('.lab'); labs.forEach(l => { for (const c of 'abcd') l.append(h('i', { class: 'hud ' + c, 'aria-hidden': 'true' })); const b = $('.labbody', l); if (b) b.append(h('i', { class: 'scan', 'aria-hidden': 'true' })); });
    const lo = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const l = e.target, b = $('.labbody', l); if (b) b.style.setProperty('--labh', b.offsetHeight + 'px'); l.classList.add('powered'); lo.unobserve(l); } }, { threshold: .18 }); labs.forEach(l => lo.observe(l));
  });
})();
