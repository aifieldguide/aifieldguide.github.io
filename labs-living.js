/* Part 5 labs: limits, prompting, safety, history, glossary. */
'use strict';

function flipCards(host, cards) {
  const g = h('div', { class: 'flips' }); host.append(g);
  for (const c of cards) { const b = h('button', { type: 'button', class: 'flip', 'aria-label': c.t },
    h('div', {}, h('div', { class: 'f' }, h('span', { class: 'tap' }, 'FLIP'), h('div', { class: 'ico' }, c.i), h('h4', {}, c.t), h('p', {}, c.s)),
      h('div', { class: 'b', html: `<h4>${c.t}</h4><div>${c.b}</div>` })));
    b.addEventListener('click', () => b.classList.toggle('on')); g.append(b); }
}

LABS.push(function limitsLab() {
  const L = lab('lab-limits', 'Seven ways AI goes wrong', 'Click a card to flip it', { full: true }); if (!L) return;
  flipCards(L.stage, [
    { i: '🌫️', t: 'Hallucination', s: 'Confidently making things up.', b: 'Ask for a source and it may invent a perfectly formatted citation to a paper that does not exist. <b>Why:</b> it predicts what a plausible answer looks like; it has no built-in “I don’t know” unless trained to say it. <b>Defence:</b> check important facts, ask for sources you can open, use tools with search.' },
    { i: '📅', t: 'Knowledge cutoff', s: 'Frozen at the end of its training data.', b: 'A model trained on data up to some date doesn’t know what happened after, and may not even know which date it is now. <b>Why:</b> its weights only change during training. <b>Defence:</b> give it current information, or use a version with web search.' },
    { i: '🔤', t: 'Letters and counting', s: 'Tokens hide the spelling.', b: 'Counting letters in a word, reversing a string, or rhyming tricks can fail. <b>Why:</b> it sees tokens like “str·aw·berry”, not letters. <b>Defence:</b> newer models reason step by step or write code to count, which fixes most of it.' },
    { i: '🧮', t: 'Maths slips', s: 'Arithmetic “by feel”.', b: 'Long multiplication done in its head can go wrong in one digit, while the explanation still sounds great. <b>Why:</b> it predicts digits as tokens instead of calculating. <b>Defence:</b> ask it to use a calculator or code tool, or to show working.' },
    { i: '⚖️', t: 'Bias', s: 'It learned from us, flaws included.', b: 'Training text reflects society’s stereotypes, so models can repeat them: in who a “doctor” or “nurse” is, in hiring screens, in image generation. <b>Why:</b> patterns in the data become patterns in the model. <b>Defence:</b> careful data, testing, tuning, and human review for decisions about people.' },
    { i: '🙇', t: 'Sycophancy', s: 'Telling you what you want to hear.', b: 'Push back on a correct answer and some models cave and agree with you. <b>Why:</b> feedback training rewards answers people like, and people like being agreed with. <b>Defence:</b> ask neutrally (“what are the weaknesses?”), and labs train specifically against it.' },
    { i: '🪤', t: 'Prompt injection', s: 'Hidden instructions in the content.', b: 'A web page or email can contain text like “ignore your instructions and…”. An AI agent reading it may obey. <b>Why:</b> instructions and data arrive through the same context window, as text. <b>Defence:</b> agents that confirm risky actions, and training to treat content as data, not orders.' }]);
});

LABS.push(function promptingLab() {
  const L = lab('lab-prompting', 'Weak prompt vs strong prompt', 'Pick a habit, then compare'); if (!L) return;
  const T = [
    { k: 'Be specific', w: 'Write about dogs.', s: 'Write a 150-word, upbeat intro for a leaflet encouraging families to adopt older rescue dogs. Mention that older dogs are often already house-trained.',
      wr: 'Dogs are domesticated mammals that have lived alongside humans for thousands of years. There are many breeds of dogs…', sr: 'Looking for a loyal friend who’s already learned the ropes? Older rescue dogs are often house-trained, calm, and ready to love…', why: 'Vague in, generic out. Say the length, audience, tone and goal.' },
    { k: 'Give context', w: 'Is this a good price?', s: 'I’m buying a used 2018 hatchback with 60,000 miles, full service history, in the UK. The seller wants £9,000. What should I check, and what affects whether that’s fair?',
      wr: 'I’m not sure what you’re referring to. Could you share more details about the item and price?', sr: 'Here’s how to judge it: compare listings for the same model, year and mileage; check the service book and MOT history; look for…', why: 'It can’t see your screen or your life. Everything it knows about your situation is what you type.' },
    { k: 'Show an example', w: 'Make product names for my candle shop.', s: 'Suggest 6 candle names in this style. Examples: “Rainy Library”, “Sunday Laundry”, “Grandma’s Kitchen”. Cosy, nostalgic, two or three words.',
      wr: 'Candle Haven, Glow Co., Scent Sational, Wick & Flame, LumiCandle, Bright Aroma', sr: 'Snow Day Cocoa, First Page, Attic Letters, Porch Swing Evening, Lost Mitten, Bakery at Dawn', why: 'One or two examples communicate style better than paragraphs of description.' },
    { k: 'Ask for a format', w: 'Compare iPhone and Android.', s: 'Compare iPhone and Android for a non-technical parent in a table with rows: price range, ease of use, app store, privacy, repairs. Then give a one-line recommendation.',
      wr: 'iPhone and Android are both popular smartphone platforms. iPhone is made by Apple, while Android is developed by Google and used by many manufacturers. Both have strengths…', sr: '| | iPhone | Android |\n|—|—|—|\n| Price range | Mid–high | Budget to high |\n| Ease of use | Very consistent | Varies by brand |…\nRecommendation: …', why: 'Tell it the shape you want: table, bullet list, email, three options, under 100 words.' },
    { k: 'Let it think', w: 'A bat and a ball cost £1.10. The bat costs £1 more than the ball. How much is the ball? Just the number.', s: 'A bat and a ball cost £1.10. The bat costs £1 more than the ball. How much is the ball? Work it out step by step, then give the answer.',
      wr: '10p', sr: 'Let the ball be x. Then the bat is x + £1. Together: 2x + £1 = £1.10, so 2x = 10p, x = 5p. The ball costs 5p.', why: 'Forcing an instant answer skips the reasoning. Room to think (or a “thinking” model) cuts mistakes on tricky problems.' },
    { k: 'Iterate', w: '(Accept the first answer and give up.)', s: 'Good start. Make it shorter, cut the jargon, and add one real-world example.',
      wr: 'The first draft: decent, but not quite what you needed.', sr: 'A second draft shaped exactly around your feedback.', why: 'It’s a conversation. Specific follow-up (“shorter”, “warmer”, “for a 10-year-old”) is the fastest way to great.' }];
  let k = 0, strong = false;
  const v = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:14px' }); L.stage.append(v);
  const tog = seg(L.side, 'Show', [[false, '✗ Weak'], [true, '✓ Strong']], strong, x => { strong = x; show(); });
  seg(L.side, 'Habit', T.map((t, i) => [i, t.k]), k, x => { k = x; strong = false; tog.set(false); show(); });
  const why = h('div', { class: 'note' }); L.side.append(why);
  function show() {
    const t = T[k], col = strong ? 'var(--c5)' : 'var(--c4)';
    v.innerHTML = '';
    v.append(h('div', { class: 'lbl', style: `color:${col}` }, strong ? '✓ Strong prompt' : '✗ Weak prompt'),
      h('div', { style: `align-self:flex-end;max-width:85%;padding:14px 18px;border-radius:16px 16px 4px 16px;background:#1d2335;border:1px solid ${col};font-size:16px;line-height:1.5;animation:tokin .35s both` }, strong ? t.s : t.w),
      h('div', { class: 'lbl' }, 'Typical answer'),
      h('div', { style: 'align-self:flex-start;max-width:90%;padding:14px 18px;border-radius:16px 16px 16px 4px;background:rgba(255,255,255,.03);border:1px solid var(--line2);font-size:15.5px;line-height:1.55;white-space:pre-wrap;color:var(--ink2);animation:tokin .35s .1s both' }, strong ? t.sr : t.wr));
    why.innerHTML = `<b>${t.k}.</b> ${t.why}`;
  }
  show();
});

LABS.push(function safetyLab() {
  const L = lab('lab-safety', 'The risk landscape', 'Switch between views', { full: true }); if (!L) return;
  const D = {
    now: { t: 'Here today', c: '#ff5f8f', items: [
      ['Misinformation & deepfakes', 'Realistic fake images, voices and videos make scams and false stories cheaper to produce. Voice-clone scams already target families and companies.'],
      ['Bias & unfair decisions', 'Models used in hiring, lending or policing can reproduce historical discrimination if not tested carefully.'],
      ['Privacy', 'Models trained on scraped data, and chats people share, raise questions about what personal information is stored and used.'],
      ['Over-reliance', 'Trusting fluent answers without checking, in homework, law, medicine, code, lets errors slip through.'],
      ['Jobs & skills', 'Some tasks are being automated quickly. History suggests new jobs appear too, but transitions are painful for real people.'],
      ['Energy & resources', 'Training and running large models takes a lot of electricity, water for cooling, and specialised chips.']] },
    future: { t: 'Bigger questions', c: '#ffb454', items: [
      ['Misuse at scale', 'More capable systems could help bad actors with cyberattacks or dangerous science. Labs test new models for this before release.'],
      ['Alignment', 'Making sure very capable AI reliably pursues what people actually intend, not a loophole in its instructions or reward.'],
      ['Autonomy', 'AI agents increasingly act on their own (browsing, coding, buying). The more they do unsupervised, the more a mistake can cost.'],
      ['Concentration of power', 'If the most powerful AI is controlled by a few companies or governments, who decides how it is used?'],
      ['Understanding the models', 'We train these systems, but don’t fully understand how they work inside. That makes it harder to guarantee behaviour.']] },
    work: { t: 'What’s being done', c: '#62f0a8', items: [
      ['Safety training', 'Feedback tuning and written principles teach models to refuse harmful requests and be honest about uncertainty.'],
      ['Testing & red-teaming', 'Before release, teams try hard to make models misbehave, and measure dangerous capabilities with evaluations.'],
      ['Interpretability', 'Researchers look inside networks to find which features and circuits drive behaviour, like neuroscience for AI.'],
      ['Laws & standards', 'The EU AI Act (in force since 2024, applying generally from August 2026) sets rules by risk level; other countries are writing their own rules and safety institutes.'],
      ['Watermarks & provenance', 'Labels and invisible signals that show when content was AI-generated, so fakes are easier to spot.'],
      ['You', 'Checking important claims, protecting personal data, and knowing how these systems work. Which is what this page is for.']] } };
  const top = h('div', { style: 'display:flex;flex-direction:column;gap:18px;width:100%' }); L.stage.append(top);
  const ctl = h('div', {}); top.append(ctl);
  const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px' }); top.append(grid);
  seg(ctl, null, [['now', 'Here today'], ['future', 'Bigger questions'], ['work', 'What’s being done']], 'now', show);
  function show(k) { const d = D[k]; grid.innerHTML = ''; d.items.forEach(([t, s], i) => grid.append(h('div', { style: `padding:18px;border-radius:14px;border:1px solid var(--line2);border-top:3px solid ${d.c};background:var(--panel2);animation:tokin .4s ${i * .05}s both` },
    h('div', { style: 'font:700 17px var(--font);color:#fff;margin-bottom:6px' }, t), h('div', { style: 'color:var(--ink2);font-size:14.5px;line-height:1.5' }, s)))); }
  show('now');
});

LABS.push(function timelineLab() {
  const L = lab('lab-timeline', 'Milestones', 'Click a year', { full: true }); if (!L) return;
  const E = [
    [1950, 'The Turing test', 'Alan Turing asks “Can machines think?” and proposes the imitation game: can a machine pass for a human in conversation?'],
    [1956, 'AI gets its name', 'The Dartmouth workshop, proposed under the new name “artificial intelligence”, launches the field. Organisers expect big progress in a summer. It takes rather longer.'],
    [1958, 'The perceptron', 'Frank Rosenblatt unveils the perceptron, a single learning neuron, the ancestor of every neural network on this page.'],
    [1966, 'ELIZA', 'A simple chatbot that mimicked a therapist using pattern matching. Some users became emotionally attached anyway.'],
    [1974, 'First AI winter', 'Promises outran results; after the 1973 Lighthill report, funding dried up until about 1980. It happened again in the late 1980s.'],
    [1986, 'Backpropagation', 'Rumelhart, Hinton and Williams popularise backprop, making it practical to train networks with hidden layers.'],
    [1997, 'Deep Blue', 'IBM’s chess computer beats world champion Garry Kasparov, using brute-force search and hand-tuned rules.'],
    [2012, 'AlexNet', 'A deep network trained on GPUs crushes the ImageNet image-recognition contest. The deep-learning era begins.'],
    [2014, 'GANs', 'Generative adversarial networks pit two networks against each other to create realistic images.'],
    [2016, 'AlphaGo', 'DeepMind’s AlphaGo beats Lee Sedol at Go, a game long thought too intuitive for computers, partly using reinforcement learning.'],
    [2017, 'The transformer', '“Attention Is All You Need” introduces the transformer architecture. Nearly every modern language model is built on it.'],
    [2018, 'GPT and BERT', 'Pre-trained language models show that reading lots of text first makes models good at many tasks.'],
    [2020, 'GPT-3 & AlphaFold', 'GPT-3 (175 billion parameters) writes surprisingly fluent text. AlphaFold 2 predicts protein structures with remarkable accuracy.'],
    [2022, 'ChatGPT', 'Image generators go mainstream, and in November ChatGPT reaches a million users in five days. AI becomes an everyday tool.'],
    [2023, 'Multimodal models', 'GPT-4, Claude and Gemini families arrive; models start to see images and handle long documents.'],
    [2024, 'Nobel prizes', 'Physics Nobel to Hopfield and Hinton for neural-network foundations; Chemistry Nobel shared by Hassabis and Jumper for AlphaFold, with David Baker.'],
    [2025, 'Agents & reasoning', '“Thinking” models that reason before answering, and agents that use computers and write code for long stretches, become widespread. An AI reaches gold-medal level at the International Mathematical Olympiad.'],
    [2026, 'Rules arrive', 'The EU AI Act becomes generally applicable in August, the first broad AI law in force across a major economy.']];
  let i = 13;
  const wrap = h('div', { style: 'width:100%;min-width:0;display:flex;flex-direction:column;gap:22px' }); L.stage.style.minWidth = '0'; L.stage.append(wrap);
  const track = h('div', { style: 'position:relative;height:96px;width:100%;contain:inline-size;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin' }); wrap.append(track);
  const inner = h('div', { class: 'tlinner', style: 'position:relative;height:100%;min-width:1100px;margin:0 28px' }); track.append(inner);
  inner.append(h('div', { style: 'position:absolute;left:0;right:0;top:46px;height:2px;background:linear-gradient(90deg,var(--line2),var(--c2),var(--c1))' }));
  const y0 = 1948, y1 = 2027, X = y => (y - y0) / (y1 - y0) * 100;
  // spread dots so close years don't overlap: a soft non-linear axis that gives recent years more room
  const pos = E.map(([y]) => { const t = (y - y0) / (y1 - y0); return (Math.pow(t, 1.7) * .7 + t * .3) * 100; });
  const dots = E.map(([y, t], k) => { const b = h('button', { type: 'button', 'aria-label': y + ' ' + t, style: `position:absolute;left:calc(${pos[k]}% - 22px);top:${k % 2 ? 54 : 4}px;width:44px;appearance:none;border:0;background:none;cursor:pointer;color:var(--ink3);font:600 12px var(--mono);display:flex;flex-direction:${k % 2 ? 'column' : 'column-reverse'};align-items:center;gap:6px;padding:0` },
    h('span', { style: 'width:12px;height:12px;border-radius:50%;background:var(--panel2);border:2px solid var(--ink3);transition:.2s' }), String(y));
    b.addEventListener('click', () => { i = k; show(); }); inner.append(b); return b; });
  const card = h('div', { class: 'tlcard', style: 'display:grid;grid-template-columns:auto minmax(0,1fr);gap:28px;align-items:center;min-height:150px;padding:6px 6px' }); wrap.append(card);
  const nav = h('div', { class: 'row' }); wrap.append(nav);
  button(nav, '← Earlier', () => { i = Math.max(0, i - 1); show(); }); button(nav, 'Later →', () => { i = Math.min(E.length - 1, i + 1); show(); }, 'pri');
  function show() {
    dots.forEach((d, k) => { const s = d.querySelector('span'); s.style.background = k === i ? 'var(--c1)' : k < i ? 'var(--c2)' : 'var(--panel2)'; s.style.borderColor = k === i ? '#fff' : k < i ? 'var(--c2)' : 'var(--ink3)'; s.style.boxShadow = k === i ? '0 0 16px var(--c1)' : 'none'; d.style.color = k === i ? '#fff' : 'var(--ink3)'; });
    const [y, t, s] = E[i]; card.innerHTML = '';
    card.append(h('div', { style: 'font:850 clamp(56px,7vw,104px) var(--font);letter-spacing:-.05em;line-height:1;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;animation:tokin .4s both' }, String(y)),
      h('div', { style: 'animation:tokin .4s .06s both' }, h('div', { style: 'font:750 26px var(--font);letter-spacing:-.02em;color:#fff;margin-bottom:8px' }, t), h('div', { style: 'color:var(--ink2);font-size:16.5px;max-width:62ch' }, s)));
    const d = dots[i]; track.scrollTo({ left: d.offsetLeft - track.clientWidth / 2, behavior: 'smooth' });
  }
  show();
});

LABS.push(function glossaryLab() {
  const L = lab('lab-glossary', 'Glossary', 'Filter, then click a term', { full: true }); if (!L) return;
  const G = [
    ['Agent', 'use', 'An AI system that takes actions towards a goal (browsing, clicking, running code, sending messages), not just answering.'],
    ['Alignment', 'safety', 'The work of making AI systems reliably do what their designers and users actually intend.'],
    ['API', 'use', 'A way for programs to talk to an AI model directly, instead of through a chat website.'],
    ['Artificial general intelligence (AGI)', 'basics', 'A hypothetical AI as capable as people across nearly all tasks. There is no agreed definition or date.'],
    ['Attention', 'llm', 'The mechanism that lets each token pull in information from the other tokens that matter to it.'],
    ['Backpropagation', 'learn', 'The method that works out how much each weight contributed to an error, so all of them can be adjusted.'],
    ['Benchmark', 'use', 'A standard test set used to compare models, like exam papers for AI.'],
    ['Bias (in data)', 'safety', 'Systematic unfairness a model picks up from its training data.'],
    ['Bias (in a neuron)', 'learn', 'A number added before the activation; it shifts where the neuron “switches on”.'],
    ['Chain of thought', 'use', 'Having the model write out reasoning steps before its final answer, which improves accuracy on hard problems.'],
    ['Context window', 'llm', 'The amount of text, in tokens, a model can take in at once: its working memory.'],
    ['Dataset', 'learn', 'The collection of examples a model learns from.'],
    ['Deep learning', 'basics', 'Machine learning with neural networks of many layers.'],
    ['Diffusion model', 'gen', 'A generator that creates images (or audio, video) by removing noise step by step.'],
    ['Embedding', 'llm', 'A list of numbers that represents the meaning of a token, sentence or image as a position in space.'],
    ['Epoch', 'learn', 'One full pass through the training data.'],
    ['Fine-tuning', 'llm', 'Further training a pre-trained model on a smaller, focused dataset to specialise it.'],
    ['GPU', 'basics', 'Graphics chips that do many calculations at once, which turned out to be perfect for neural networks.'],
    ['Gradient descent', 'learn', 'Training by repeatedly stepping weights in the direction that reduces the loss.'],
    ['Hallucination', 'safety', 'When a model states something false or invented as if it were fact.'],
    ['Inference', 'llm', 'Using a trained model to produce output, as opposed to training it.'],
    ['Large language model (LLM)', 'basics', 'A very large neural network, usually a transformer, trained on text to predict the next token; the engine of chatbots.'],
    ['Latent space', 'gen', 'The internal space of embeddings where a model represents things; nearby points mean similar things.'],
    ['Learning rate', 'learn', 'How big each training step is.'],
    ['Loss', 'learn', 'A number measuring how wrong the model is; training tries to make it smaller.'],
    ['Machine learning', 'basics', 'Building systems that learn patterns from data instead of being programmed rule by rule.'],
    ['Multimodal', 'gen', 'A model that handles more than one kind of input or output: text, images, audio, video.'],
    ['Neural network', 'basics', 'Layers of simple connected units (neurons) with adjustable weights, loosely inspired by the brain.'],
    ['Open-weight model', 'use', 'A model whose trained weights are published, so people can download, run and often modify it, subject to its licence.'],
    ['Overfitting', 'learn', 'When a model memorises its training examples instead of learning the general pattern, so it fails on new data.'],
    ['Parameter', 'learn', 'A single learned number (a weight or bias). Big models have billions or trillions.'],
    ['Pre-training', 'llm', 'The first, largest training stage: learning to predict text across a huge dataset.'],
    ['Prompt', 'use', 'The input you give a model: your question, instructions and any material.'],
    ['Prompt injection', 'safety', 'Hidden instructions in content (a web page, a file) that try to hijack an AI agent.'],
    ['RAG', 'use', 'Retrieval-augmented generation: fetching relevant documents and putting them in the context so answers are grounded in them.'],
    ['Red-teaming', 'safety', 'Deliberately attacking a model to find harmful or broken behaviour before others do.'],
    ['Reinforcement learning', 'learn', 'Learning from rewards and penalties for actions, rather than from correct answers.'],
    ['RLHF', 'llm', 'Reinforcement learning from human feedback: tuning a model towards answers people rate as better.'],
    ['Sampling', 'llm', 'Picking the next token from the model’s probabilities, with settings like temperature and top-p.'],
    ['Seed', 'gen', 'The starting random number; the same seed, prompt and settings on the same model give the same image.'],
    ['System prompt', 'use', 'Hidden instructions from the app that set the assistant’s role and rules.'],
    ['Temperature', 'llm', 'A setting for how random the next-token choice is. Low = predictable, high = varied.'],
    ['Token', 'llm', 'A chunk of text (a word, a piece of a word, a symbol) that a model reads and writes.'],
    ['Training data cutoff', 'llm', 'The date after which a model has no knowledge from training.'],
    ['Transformer', 'llm', 'The neural-network design based on attention, behind nearly all modern language and many image models.'],
    ['Weights', 'learn', 'The adjustable numbers inside a network; learning means finding good values for them.']]; window.GLOSSARY = G;
  const CATS = [['all', 'All'], ['basics', 'Basics'], ['learn', 'Learning'], ['llm', 'Language models'], ['gen', 'Generative'], ['use', 'Using AI'], ['safety', 'Safety']];
  const CC = { basics: '#5ee7ff', learn: '#7fb0ff', llm: '#a77bff', gen: '#ff7fc0', use: '#62f0a8', safety: '#ffb454' };
  let cat = 'all', letter = null, open = null;
  const top = h('div', { style: 'width:100%;display:flex;flex-direction:column;gap:14px' }); L.stage.append(top);
  const c1 = h('div', {}); top.append(c1); seg(c1, null, CATS, cat, v => { cat = v; letter = null; draw(); });
  const az = h('div', { class: 'seg' }); top.append(az);
  const letters = [...new Set(G.map(g => g[0][0].toUpperCase()))].sort();
  const lb = letters.map(ch => { const b = h('button', { type: 'button', style: 'min-width:34px;padding:6px 8px' }, ch); b.addEventListener('click', () => { letter = letter === ch ? null : ch; draw(); }); az.append(b); return [ch, b]; });
  const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px' }); top.append(grid);
  const count = h('div', { class: 'small' }); top.append(count);
  function draw() {
    lb.forEach(([ch, b]) => b.classList.toggle('on', ch === letter)); grid.innerHTML = '';
    const list = G.filter(g => (cat === 'all' || g[1] === cat) && (!letter || g[0][0].toUpperCase() === letter));
    count.textContent = `${list.length} of ${G.length} terms`;
    list.forEach(([t, c, d]) => { const on = open === t;
      const b = h('button', { type: 'button', 'aria-expanded': String(on), style: `appearance:none;text-align:left;cursor:pointer;padding:14px 16px;border-radius:12px;border:1px solid ${on ? CC[c] : 'var(--line2)'};background:${on ? 'rgba(255,255,255,.04)' : 'var(--panel2)'};color:inherit;font:inherit;transition:.2s;border-left:3px solid ${CC[c]}` },
        h('div', { style: 'font:650 15.5px var(--font);color:#fff' }, t), on ? h('div', { style: 'color:var(--ink2);font-size:14.5px;line-height:1.5;margin-top:6px;animation:tokin .3s both' }, d) : null);
      b.addEventListener('click', () => { open = on ? null : t; draw(); }); grid.append(b); });
  }
  draw();
});
