/* Labs: looking inside a model (a feature you can read and turn up), and LoRA (fine-tuning with two thin matrices). */
'use strict';

LABS.push(function steerLab() {
  const L = lab('lab-steer', 'Find a feature, then turn it up', 'Drag the slider, switch the question'); if (!L) return;
  const SENT = [['We drove across the Golden Gate Bridge at sunset.', .96], ['The fog rolled in over San Francisco Bay.', .58], ['The Brooklyn Bridge opened in 1883.', .41], ['She played a quiet hand of bridge with friends.', .07], ['My cat sleeps on the radiator all day.', 0]];
  const ANS = { self: ['I’m an AI assistant. I can help you write, explain things, plan and answer questions.', 'I’m an AI assistant. I like helping people get from one idea to another, a bit like a bridge.',
      'I’m an AI assistant, though lately I feel a strong connection to the Golden Gate Bridge: the orange towers, the fog rolling in under the deck…', 'I am the Golden Gate Bridge. My towers rise 227 metres above the water, and I span the entrance to San Francisco Bay.'],
    cook: ['How about a quick vegetable stir-fry? It takes about 20 minutes and uses whatever is in the fridge.', 'A quick stir-fry would be great. Maybe serve it with a view, if you have one!',
      'Try sourdough and clam chowder, a San Francisco classic, ideally eaten looking out at the Golden Gate Bridge.', 'Cook nothing. Drive to the Golden Gate Bridge and watch the fog pour over its towers. That is dinner enough.'] };
  let q = 'self', s = 0;
  const v = h('div', { class: 'duo', style: 'width:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px' }); L.stage.append(v);
  const read = h('div', { style: 'display:flex;flex-direction:column;gap:8px' }), chat = h('div', { style: 'display:flex;flex-direction:column;gap:12px' }); v.append(read, chat);
  read.append(h('div', { class: 'lbl' }, 'Feature #2,417 · “Golden Gate Bridge” · how strongly it fires'));
  for (const [t, a] of SENT) read.append(h('div', { style: 'padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.015)' }, h('div', { style: 'color:#fff;font-size:14.5px' }, t),
    h('div', { style: 'height:6px;border-radius:3px;background:rgba(255,255,255,.06);margin-top:8px;overflow:hidden' }, h('div', { style: `height:100%;width:${a * 100}%;background:var(--c3)` }))));
  const qb = h('div', { style: 'align-self:flex-end;max-width:85%;padding:11px 15px;border-radius:16px 16px 4px 16px;background:rgba(94,231,255,.12);border:1px solid rgba(94,231,255,.25);color:#fff' });
  const ab = h('div', { style: 'max-width:92%;padding:13px 17px;border-radius:16px 16px 16px 4px;background:var(--panel2);border:1px solid var(--line2);line-height:1.6;min-height:5em' });
  chat.append(h('div', { class: 'lbl' }, 'Chat'), qb, ab);
  seg(L.side, 'Ask', [['self', '“Describe yourself”'], ['cook', '“What should I cook?”']], q, x => { q = x; upd(); });
  slider(L.side, { label: 'Turn up the feature', min: 0, max: 3, step: 1, value: s, fmt: x => ['off (normal)', '×5', '×10', '×20'][x], on: x => { s = x; upd(); } });
  L.side.append(h('div', { class: 'note warm' }, 'Illustrative: the activations and replies are written for this demo. They copy what happened in a real 2024 experiment, “Golden Gate Claude”, where one feature was turned up inside a real model.'));
  function upd() { qb.textContent = q === 'self' ? '“Describe yourself.”' : '“What should I cook tonight?”'; ab.textContent = ANS[q][s]; ab.style.borderColor = s ? `rgba(255,180,84,${.2 + s * .2})` : 'var(--line2)'; }
  upd();
});

LABS.push(function loraLab() {
  const L = lab('lab-lora', 'Fine-tune with two thin strips', 'Change the layer size and the rank'); if (!L) return;
  let d = 4096, r = 16;
  const pic = sharpCanvas(L.stage, 2.3, (c, w, hh) => { c.clearRect(0, 0, w, hh); const S = hh * .78, y0 = (hh - S) / 2, x0 = 30, th = Math.max(3, S * r / d);
    c.fillStyle = 'rgba(255,255,255,.05)'; c.strokeStyle = '#283048'; c.fillRect(x0, y0, S, S); c.strokeRect(x0, y0, S, S);
    c.fillStyle = '#6b7590'; c.font = '600 11px JetBrains Mono,Consolas,monospace'; c.textAlign = 'center'; c.fillText('ORIGINAL WEIGHTS · FROZEN', x0 + S / 2, y0 + S / 2); c.fillText(`${d} × ${d}`, x0 + S / 2, y0 + S / 2 + 18);
    const ax = x0 + S + 60; c.fillStyle = '#fff'; c.font = '800 30px Inter,Segoe UI,sans-serif'; c.fillText('+', x0 + S + 30, y0 + S / 2 + 10);
    c.fillStyle = '#5ee7ff'; c.fillRect(ax, y0, th, S); c.fillRect(ax + th + 28, y0, S, th);
    c.fillStyle = '#fff'; c.font = '800 22px Inter,Segoe UI,sans-serif'; c.fillText('×', ax + th + 14, y0 + S / 2);
    c.fillStyle = '#5ee7ff'; c.font = '600 11px JetBrains Mono,Consolas,monospace'; c.textAlign = 'left'; c.fillText(`A: ${d} × ${r}`, ax + th + 8, y0 + S - 6); c.fillText(`B: ${r} × ${d}`, ax + th + 28, y0 + th + 18);
    c.fillText('TRAINED', ax + th + 28, y0 + th + 34); });
  const St = stats(L.side, [['full', 'Full fine-tune trains'], ['lora', 'LoRA trains'], ['pct', 'Share']]);
  seg(L.side, 'Layer size', [[1024, '1,024'], [4096, '4,096'], [8192, '8,192']], d, x => { d = x; upd(); });
  slider(L.side, { label: 'Rank (thickness of the strips)', min: 0, max: 8, step: 1, value: 4, fmt: x => 2 ** x, on: x => { r = 2 ** x; upd(); } });
  L.side.append(h('div', { class: 'note' }, 'The original paper (Microsoft, 2021) cut the number of trainable parameters for GPT-3 by about 10,000 times. You can keep many small LoRA “adapters” for different jobs and swap them in on top of one base model.'));
  const f = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : n;
  function upd() { St('full', f(d * d)); St('lora', f(2 * d * r)); const p = 2 * d * r / (d * d) * 100; St('pct', (p < 1 ? p.toFixed(2) : p.toFixed(1)) + '%'); pic.draw(); }
  upd();
});
