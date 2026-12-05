/* deeper.js: more for every chapter. A "Go deeper" drawer of extra facts, a one-question quick check,
   and tap-to-define for key terms that appear in the glossary. */
'use strict';

const DEEPER = {
  map: [['The phrase “machine learning” was popularised by Arthur Samuel in 1959, describing a draughts (checkers) program that got better by playing against itself.',
    'Before the 2010s, most AI was “symbolic”: people wrote the rules by hand. The expert systems of the 1980s held thousands of if-then rules, and broke down outside their narrow speciality.',
    'Deep learning won because it scales: give it more data and computing power and it keeps improving, while hand-written rules hit a ceiling.'],
    ['Which is the broadest category?', ['Artificial intelligence', 'Machine learning', 'Deep learning'], 'AI contains machine learning, which contains deep learning, which contains large language models.']],
  neuron: [['The first mathematical model of a neuron was published by Warren McCulloch and Walter Pitts in 1943.',
    'One neuron can only draw a straight dividing line. In 1969 Marvin Minsky and Seymour Papert showed it cannot learn “XOR” (one or the other, but not both). Stacking neurons in layers fixes this.',
    'Real brain cells are far more complex. Artificial neurons borrow the idea of weighing inputs, not the biology.'],
    ['What does a weight control?', ['How much an input matters', 'How fast the computer runs', 'The order of the inputs'], 'A big weight means that input pushes the answer strongly; a weight near zero means it barely counts.']],
  descent: [['Real training doesn’t compute the slope over all the data at once. It uses small random batches, called stochastic gradient descent, and that noise can even help it escape bad spots.',
    'The slopes come from backpropagation: working backwards from the error through every layer, using the chain rule from calculus.',
    'A popular improvement, the Adam optimiser (2014), adjusts the step size for every weight separately.'],
    ['What happens if the learning rate is far too big?', ['It bounces around or flies off instead of settling', 'It learns perfectly in one step', 'Nothing changes at all'], 'Steps that are too large overshoot the bottom of the valley. Too small, and training crawls.']],
  network: [['The universal approximation theorem (1989) shows that a network with one big enough hidden layer can approximate almost any function. In practice, depth gets there far more efficiently.',
    'Without activation functions such as ReLU, stacked layers would collapse into one straight-line function, however many layers you add.',
    'Frontier models have hundreds of billions of weights or more, but each weight does the same simple job as the ones in the demo.'],
    ['What do hidden layers do?', ['Build intermediate features out of the inputs', 'Hide the answer from the user', 'Store a copy of the training data'], 'Each layer combines the previous layer’s features into more complex ones: edges into shapes, shapes into objects.']],
  overfit: [['Data is normally split three ways: a training set, a validation set for tuning choices, and a test set kept untouched until the very end.',
    'Common cures for overfitting: more data, a simpler model, “dropout” (randomly switching off neurons during training), and stopping training early.',
    'Very large models can show “double descent”: test error gets worse, then better again, as they grow past the point of fitting the training data exactly.'],
    ['A model scores 99% on its training data and 60% on new data. It is…', ['Overfitting', 'Underfitting', 'Working perfectly'], 'Big gap between training and new data = memorising instead of learning.']],
  tokens: [['Most tokenisers use byte-pair encoding: start from single characters (or bytes) and repeatedly merge the most common pair into a new token.',
    'Languages with less text online often split into more tokens per word, so the same message can cost more and fit less into the context window.',
    'Emoji and rare symbols can take several tokens each.'],
    ['Roughly how many tokens is 100 English words?', ['About 130', 'About 10', 'About 1,000'], 'A token is about three-quarters of an English word, so 100 words is roughly 130 tokens.']],
  embeddings: [['Real embeddings have hundreds to thousands of dimensions. The map in the demo is a squashed two-dimensional view.',
    'Embeddings power search by meaning: questions and documents become lists of numbers, and the closest ones are the most related, even with no words in common.',
    'They also carry the biases of their training text: early word embeddings linked some jobs more closely to one gender than the other.'],
    ['Two words with similar meanings have embeddings that are…', ['Close together', 'Exactly opposite', 'Random'], 'Similar meaning, nearby position. That’s the whole idea.']],
  attention: [['GPT-3 has 96 layers, each with 96 attention heads.',
    'Attention work grows with the square of the input: double the length of the text and the attention work roughly quadruples. Much research goes into making it cheaper.',
    'Attention on its own ignores word order, so transformers also feed in where each token sits in the sequence.'],
    ['Why do long inputs cost so much more computing?', ['Every token is compared with many other tokens', 'Long words are heavier to store', 'The internet is slower for long messages'], 'Comparisons grow much faster than the text: 10 times the tokens means about 100 times the comparisons.']],
  nexttoken: [['The model gives every token in its vocabulary a score (a “logit”). A function called softmax turns these into probabilities that add up to 100%.',
    'At temperature 0 the model always picks the top token. Answers become nearly repeatable but can get dull or stuck in loops.',
    'Long answers are just this, repeated: one token picked, added to the text, and the whole thing fed back in.'],
    ['Raising the temperature makes answers…', ['More varied and surprising', 'Shorter', 'More accurate'], 'Higher temperature flattens the odds, so less likely tokens get picked more often.']],
  training: [['Pre-training data is measured in trillions of tokens. Meta’s Llama 3 was trained on more than 15 trillion.',
    'RLHF trains a separate “reward model” on people’s comparisons of answers, then uses it to score the chatbot’s answers during reinforcement learning.',
    'Newer methods such as DPO (2023) skip the separate reward model and learn directly from the comparisons.'],
    ['Which stage gives a model most of its knowledge?', ['Pre-training', 'Instruction tuning', 'The system prompt'], 'Pre-training on huge amounts of text is where the knowledge comes from. Later stages shape how it behaves.']],
  scaling: [['Scaling laws were popularised by a 2020 OpenAI paper by Jared Kaplan and colleagues. DeepMind’s Chinchilla paper (2022) corrected how to split a budget between model size and data.',
    'The computing power used to train the largest models has grown about four to five times a year since 2010, according to Epoch AI.',
    'Scaling isn’t only bigger models: more data, better data, longer thinking at answer time and better algorithms all count.'],
    ['By the Chinchilla rule of thumb, a 10-billion-parameter model should see about…', ['200 billion tokens', '10 billion tokens', '10 trillion tokens'], 'About 20 tokens per parameter: 10 billion × 20 = 200 billion.']],
  cost: [['Training runs on GPUs or Google’s TPUs, specialised chips that each cost tens of thousands of dollars.',
    'The International Energy Agency estimates data centres used about 1.5% of the world’s electricity in 2024, and expects that to roughly double by 2030, with AI the main driver.',
    'Data centres also use water for cooling, which matters most where water is scarce.'],
    ['Training compute is roughly…', ['6 × parameters × tokens', 'parameters + tokens', 'the same for every model'], 'Six operations per parameter per token: two forward, four backward.']],
  evals: [['“Humanity’s Last Exam” (2025) collected thousands of very hard, expert-written questions because older tests had become too easy for top models.',
    'Chatbot Arena (now LMArena) ranks models by asking people to compare two anonymous answers and pick the better one.',
    'Labs also run safety evaluations: can a model help with dangerous chemistry, hack systems, or deceive its testers?'],
    ['Why do evaluators keep some test questions secret?', ['So they can’t leak into training data', 'To save paper', 'Because the answers are wrong'], 'A question that’s been seen in training tests memory, not skill.']],
  thinking: [['Reasoning models are trained with reinforcement learning on problems with checkable answers, like maths and code, rewarding chains of thought that reach the right result.',
    'Thinking costs tokens: a hard question can use thousands of hidden reasoning tokens, so answers are slower and more expensive.',
    'The reasoning a model shows isn’t always a faithful record of how it got its answer. Research has found models leaving out what actually influenced them.'],
    ['Thinking models help most with…', ['Multi-step problems like maths and code', 'Recalling a simple fact', 'Making text shorter'], 'Extra thinking pays off when a problem has many steps that can go wrong.']],
  agents: [['The Model Context Protocol (MCP), introduced by Anthropic in 2024, gives agents one standard way to plug into many tools.',
    '“Computer-use” agents look at screenshots and move the mouse and type like a person, so they can use apps that have no other connection.',
    'Coding agents are among the most widely used: they read a codebase, run tests and fix failures in a loop.'],
    ['Before an agent buys something for you, it should…', ['Ask you to confirm', 'Pick the cheapest offer anywhere', 'Buy two to be safe'], 'Anything that spends money, sends messages or deletes things deserves a human yes.']],
  rag: [['RAG stands for retrieval-augmented generation, named in a 2020 paper from Facebook AI Research.',
    'Documents are split into chunks, each chunk becomes an embedding, and the question’s embedding finds the nearest chunks to paste into the prompt.',
    'Web search in chatbots is a form of RAG: fetched pages are added to the context before the model answers.'],
    ['What does RAG mainly help with?', ['Answering from your documents instead of guessing', 'Using less electricity', 'Typing faster'], 'Grounding answers in retrieved text cuts made-up answers about things the model never learned.']],
  context: [['Models often pay less attention to material in the middle of a very long context than to its start and end. A 2023 study called this being “lost in the middle”.',
    'Chatbot “memory” features usually save short notes about you and quietly paste them into future conversations.',
    'Everything in the context costs computing power on every reply, which is why very long chats can get slower.'],
    ['When a conversation outgrows the context window…', ['The oldest parts drop out or get summarised', 'The model gets smarter', 'Nothing at all happens'], 'The model only sees what fits in the window. Anything else is gone unless it’s summarised or stored.']],
  vision: [['AlexNet’s 2012 win in the ImageNet competition, with far fewer errors than its rivals, set off the deep-learning boom.',
    'Vision transformers cut a picture into small patches, often 16×16 pixels, and treat each patch like a token.',
    'Chatbots that “see” images turn them into patch tokens and feed them in alongside your words.'],
    ['The first layers of a vision network mostly detect…', ['Edges and simple textures', 'Whole faces', 'The date the photo was taken'], 'Simple patterns first; later layers combine them into parts and objects.']],
  audio: [['OpenAI’s Whisper (2022) learned speech recognition from 680,000 hours of audio collected from the web.',
    'Speech for recognition is usually recorded at 16,000 samples a second; CD-quality music uses 44,100.',
    'The newest voice assistants handle sound directly instead of converting to text and back, so they can hear tone and respond faster.'],
    ['A spectrogram shows…', ['Which pitches are loud at each moment', 'The speaker’s name', 'The words as text'], 'Time runs left to right, pitch bottom to top, loudness as brightness.']],
  diffusion: [['Most image generators work on a compressed “latent” version of the picture instead of every pixel, which makes them far cheaper. That was the key idea behind Stable Diffusion (2022).',
    'A setting called guidance controls how strictly the image follows your prompt: higher means more literal, with less variety.',
    'The same denoising idea now makes video, music and even protein designs.'],
    ['A new image starts from…', ['Random noise', 'A photo found online', 'A blank white page'], 'Static first, then step-by-step denoising steered by the prompt.']],
  rl: [['AlphaGo beat world champion Lee Sedol 4–1 in 2016. Its successor AlphaZero learned chess, shogi and Go from playing itself alone.',
    'Reward hacking: agents exploit loopholes in badly designed rewards. A famous boat-racing agent learned to spin in circles collecting points instead of finishing the race.',
    'Robots often learn in simulation first, where they can practise millions of times safely, before trying the real world.'],
    ['“Exploration” means…', ['Trying actions it isn’t sure about', 'Always repeating the best-known action', 'Copying a human exactly'], 'Without exploring, an agent never finds out whether something better exists.']],
  realworld: [['Spam filtering was one of the first machine-learning tools most people used, spreading in the early 2000s.',
    'Card-fraud models score each payment in milliseconds, before it’s approved.',
    'Much of AI’s impact is invisible: routing deliveries, predicting demand, balancing power grids.'],
    ['Most AI in daily life is…', ['Built quietly into services you already use', 'Human-shaped robots', 'Only chatbots'], 'Feeds, maps, spam filters and fraud checks were AI long before chatbots.']],
  feeds: [['Netflix ran a $1 million prize from 2006 to 2009 for anyone who could make its recommendations 10% more accurate.',
    'Recommenders usually work in two stages: quickly fetch a few hundred candidates from millions, then rank those carefully.',
    'What a feed optimises matters: watch time, likes, shares and “meaningful interactions” each produce a different feed.'],
    ['What do feeds mostly learn from?', ['What you watch, click and skip', 'Only what you write in your profile', 'Pure chance'], 'Behaviour beats stated preferences: lingering counts as liking.']],
  jobs: [['A 2023 study of a customer-support team found an AI assistant raised productivity by about 14% on average, and by about a third for the newest workers.',
    'Studies of writing tasks found the same pattern: AI help narrowed the gap between weaker and stronger workers.',
    'New jobs are appearing too, from AI trainers and evaluators to people who build and supervise agents.'],
    ['Which tasks does AI tend to change first?', ['Routine work done on a screen', 'Physical repairs', 'Comforting people'], 'Digital tasks with clear right answers move first; hands-on and human work move slowest.']],
  school: [['Testing yourself (“retrieval practice”) beats re-reading in study after study, and AI can produce endless practice questions.',
    'Tutoring tools such as Khan Academy’s Khanmigo are designed to ask guiding questions rather than hand over answers.',
    'Many schools now teach how to use AI openly, with rules about when it’s allowed and how to say you used it.'],
    ['The best way to use AI while studying?', ['Ask it to quiz you and give hints', 'Paste in the homework and copy the answer', 'Skip practice altogether'], 'Make the AI do the asking, and you do the thinking.']],
  bias: [['In 2018 Reuters reported that Amazon dropped an experimental hiring tool that marked down CVs containing the word “women’s”.',
    'The 2018 “Gender Shades” study found commercial face-analysis systems made far more errors for darker-skinned women than for lighter-skinned men.',
    'Fairness has several definitions (equal accuracy, equal approval rates, and more), and mathematically they can’t all be met at once.'],
    ['Deleting the “group” column from the data…', ['Doesn’t guarantee fairness, because other columns can act as proxies', 'Always removes bias', 'Makes the model illegal'], 'Postcodes, names and hobbies can stand in for the deleted column.']],
  limits: [['In 2023 a US lawyer was sanctioned after filing a court brief citing cases that ChatGPT had invented.',
    'Hallucinations have become rarer with newer models and with web search, but no model is free of them.',
    'Models can be confidently wrong in a consistent direction, not just randomly, so a second opinion from the same model may repeat the mistake.'],
    ['A model “hallucinates” when it…', ['States something false as if it were true', 'Refuses to answer', 'Runs slowly'], 'Fluent, confident, and wrong. Check anything important.']],
  prompting: [['Showing examples of the output you want (“few-shot” prompting) is one of the most reliable ways to get a format right.',
    'Asking the model to say when it isn’t sure, and to cite sources, reduces made-up answers but doesn’t eliminate them.',
    'For a big task, split it into steps and check each one, rather than asking for everything at once.'],
    ['Which prompt will probably work best?', ['One with context, a clear goal and an example', 'The shortest possible', 'One written in all capitals'], 'The model only knows what you tell it. Context and examples do the heavy lifting.']],
  local: [['Free apps such as Ollama and LM Studio make running an open-weight model on a laptop a matter of a few clicks.',
    'Speed is measured in tokens per second. People read at roughly 5 tokens a second, so even modest hardware can keep up.',
    'The best open-weight models have trailed the best closed models by roughly a year or less.'],
    ['A 70-billion-parameter model at 4-bit needs about…', ['40 GB of memory', '7 GB', '700 GB'], '70 billion × half a byte = 35 GB, plus room for the conversation.']],
  fakes: [['The C2PA standard behind Content Credentials is backed by companies including Adobe, Microsoft, Google and OpenAI, and camera makers such as Leica, Sony and Nikon.',
    'Tell-tale glitches like warped hands and garbled text are disappearing as generators improve, so checking the source beats inspecting pixels.',
    'Reverse image search can show where a picture first appeared, and whether it has been altered.'],
    ['A caller who sounds exactly like your relative urgently asks for money. Best move?', ['Hang up and call them back on a number you know', 'Send it quickly', 'Ask them to say something only they would say, then pay'], 'Voices can be cloned. Verify through a channel you already trust.']],
  privacy: [['In 2023 Italy’s data-protection authority temporarily blocked ChatGPT over privacy concerns, until OpenAI added new controls.',
    'In 2023 Samsung restricted staff use of chatbots after employees pasted confidential code into one.',
    'Under the EU’s GDPR you can ask companies what personal data they hold about you and request that it be deleted.'],
    ['The most private way to use a chatbot for sensitive notes?', ['A model running on your own device', 'Any free website', 'A shared computer’s browser'], 'If it never leaves your device, nobody else can store it.']],
  agree: [['Anthropic researchers showed in 2023 that sycophancy appears across many assistants trained on human feedback, probably because people rate agreeable answers higher.',
    'Simply asking “Are you sure?” can make some models drop a correct answer. Try it as a test.',
    'Labs now measure sycophancy directly and train against it, but the pull towards pleasing users remains.'],
    ['How do you get honest feedback from a chatbot?', ['Ask it to criticise and argue the other side', 'Tell it you love your work first', 'Repeat the question until it agrees'], 'Ask for criticism directly, and don’t reveal which answer you’re hoping for.']],
  rules: [['China introduced rules for recommendation algorithms in 2022 and for generative AI services in 2023.',
    'Fines under the EU AI Act for banned uses can reach €35 million or 7% of a company’s worldwide yearly turnover, whichever is higher.',
    'Many countries already apply existing laws to AI: privacy, consumer protection, discrimination and copyright.'],
    ['The EU AI Act sorts AI by…', ['How much harm a use could do', 'Which company made it', 'How many parameters it has'], 'The same model can be minimal-risk in a game and high-risk in hiring.']],
  safety: [['In 2023 hundreds of AI researchers and industry leaders signed a one-sentence statement saying that reducing the risk of extinction from AI should be a global priority.',
    'The UK and US set up AI safety institutes in 2023 to test advanced models; other countries followed.',
    'Labs publish “system cards” describing the safety tests a model went through before release.'],
    ['Which of these is a risk that exists today?', ['Voice-clone scams', 'Robots taking over cities', 'Models that never make mistakes'], 'Many AI harms are here now; others are about where more capable systems could lead.']],
  timeline: [['Alan Turing’s 1950 paper “Computing Machinery and Intelligence” proposed the imitation game, now called the Turing test.',
    'Backpropagation was popularised in 1986 by David Rumelhart, Geoffrey Hinton and Ronald Williams.',
    'Geoffrey Hinton, Yoshua Bengio and Yann LeCun shared the 2018 Turing Award for deep learning.'],
    ['Which came first?', ['Deep Blue beats Kasparov', 'AlexNet wins ImageNet', 'ChatGPT launches'], 'Deep Blue: 1997. AlexNet: 2012. ChatGPT: 2022.']]
};

document.addEventListener('DOMContentLoaded', () => {
  /* tap-to-define: bold words that are glossary terms get a definition */
  const G = window.GLOSSARY || [], dict = new Map();
  const add = (k, v) => (dict.get(k) || dict.set(k, []).get(k)).push(v);
  for (const [t, c, d] of G) { add(t.replace(/\s*\(.*\)/, '').toLowerCase(), [t, d, c]); const ab = t.match(/\(([^)]+)\)/); if (ab && ab[1].length < 8) add(ab[1].toLowerCase(), [t, d, c]); }
  const LEARN = new Set(['neuron', 'descent', 'network', 'overfit']);
  const find = (w, ch) => { w = w.toLowerCase().replace(/[“”"’'.,:;!?]/g, '').trim(); const l = dict.get(w) || dict.get(w.replace(/es$/, '')) || dict.get(w.replace(/s$/, '')) || dict.get(w + 's'); if (!l) return null;
    return l.length < 2 ? l[0] : (l.find(e => (e[2] === 'learn') === LEARN.has(ch)) || l[0]); };
  const tip = h('div', { id: 'gtip', role: 'tooltip' }); document.body.append(tip); let cur = null;
  const show = (el, [t, d]) => { cur = el; tip.innerHTML = ''; tip.append(h('b', {}, t), h('span', {}, d), h('a', { href: '#glossary' }, 'Open the glossary →')); tip.classList.add('on');
    const r = el.getBoundingClientRect(), w = Math.min(320, innerWidth - 24); tip.style.width = w + 'px'; tip.style.left = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12) + 'px';
    const below = r.bottom + 10 + tip.offsetHeight < innerHeight; tip.style.top = (below ? r.bottom + 10 : r.top - tip.offsetHeight - 10) + 'px'; };
  const hide = () => { tip.classList.remove('on'); cur = null; };
  $$('.ch .lede b, .ch .take b, .ch .cols b').forEach(b => { const m = find(b.textContent, (b.closest('section.ch') || {}).id); if (!m) return; b.classList.add('gl'); b.tabIndex = 0;
    b.addEventListener('mouseenter', () => show(b, m)); b.addEventListener('mouseleave', () => setTimeout(() => { if (!tip.matches(':hover')) hide(); }, 120));
    b.addEventListener('click', e => { e.stopPropagation(); cur === b ? hide() : show(b, m); }); b.addEventListener('focus', () => show(b, m)); b.addEventListener('blur', hide); });
  tip.addEventListener('mouseleave', hide); addEventListener('click', e => { if (!tip.contains(e.target)) hide(); }); addEventListener('scroll', hide, { passive: true });

  /* go deeper + quick check for every chapter */
  for (const [id, [facts, [q, opts, why]]] of Object.entries(DEEPER)) {
    const s = document.getElementById(id); if (!s) continue;
    const box = h('div', { class: 'deeper' });
    const drawer = h('div', { class: 'dfacts' }); const btn = h('button', { type: 'button', class: 'dbtn', 'aria-expanded': 'false' }, h('span', {}, 'Go deeper'), h('small', {}, facts.length + ' more things worth knowing'), h('i', {}, '+'));
    btn.addEventListener('click', () => { const on = !box.classList.contains('open'); box.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on)); });
    facts.forEach((f, i) => drawer.append(h('div', { class: 'dfact', style: `transition-delay:${i * 60}ms` }, h('span', {}, String(i + 1).padStart(2, '0')), h('p', {}, f))));
    const R = rng([...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0), order = opts.map((o, i) => [R(), o, i]).sort((a, b) => a[0] - b[0]);
    const qc = h('div', { class: 'qcheck' }, h('div', { class: 'lbl' }, 'Quick check'), h('div', { class: 'qq' }, q)); const fb = h('div', { class: 'qfb' }); let done = false;
    const row = h('div', { class: 'qopts' }); order.forEach(([, o, i]) => { const b = h('button', { type: 'button', class: 'btn' }, o);
      b.addEventListener('click', () => { if (done) return; done = true; [...row.children].forEach(c => c.classList.add(c === b ? (i === 0 ? 'right' : 'wrong') : c.dataset.ok ? 'right' : 'dim'));
        fb.innerHTML = ''; fb.append(h('b', { style: `color:${i === 0 ? 'var(--c5)' : 'var(--c4)'}` }, i === 0 ? 'Right. ' : 'Not quite. '), why, ' ', button(h('span'), 'Try again', () => { done = false; [...row.children].forEach(c => c.className = 'btn'); fb.innerHTML = ''; })); });
      if (i === 0) b.dataset.ok = '1'; row.append(b); });
    qc.append(row, fb); box.append(h('div', { class: 'dcol' }, btn, drawer), qc); s.append(box);
  }
});
