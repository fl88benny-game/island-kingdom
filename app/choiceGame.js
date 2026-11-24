// Shared engine for the Social Media "pick a button" mini-games
// ("Real, Fake, or Ad?" and "Post It or Pause It?").
// Each game gives its own items, buttons and texts; this file draws the window.

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

let audioCtx = null;
function chime(good) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = good ? [523.25, 659.25, 987.77] : [369.99, 311.13];
    notes.forEach((freq, i) => {
      const t = audioCtx.currentTime + i * .08;
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = good ? 'triangle' : 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.11, t + .02);
      gain.gain.exponentialRampToValueAtTime(.001, t + .26);
      osc.connect(gain).connect(audioCtx.destination); osc.start(t); osc.stop(t + .28);
    });
  } catch { /* silent fallback */ }
}

/**
 * config = {
 *   key, icon, kicker, title, subtitle, unit ('Story'), ask, passScore,
 *   badge: { icon, title }, retryHint,
 *   choices: [{ id, icon, label, className }],
 *   items: [{ answer, feedback, ... }],
 *   renderItem: item => html
 * }
 */
export function createChoiceGame(root, config, { onBadge, onClose } = {}) {
  const { key, choices, passScore, badge } = config;
  const choiceById = Object.fromEntries(choices.map(c => [c.id, c]));
  let open = false, deck = [], index = 0, score = 0, answered = false, lastFocus = null;

  root.innerHTML = `
    <div class="quiz-backdrop" data-${key}="close"></div>
    <section class="quiz-window choice-window ${key}-window" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="${key}-title">
      <header class="quiz-head">
        <span class="quiz-icon" aria-hidden="true">${config.icon}</span>
        <div><p class="quiz-kicker">${escapeHTML(config.kicker)}</p><h2 id="${key}-title">${escapeHTML(config.title)} <span>${escapeHTML(config.subtitle)}</span></h2></div>
        <button type="button" class="icon-btn" data-${key}="close" aria-label="Close game">×</button>
      </header>
      <div class="quiz-body choice-body"></div>
    </section>`;
  const body = root.querySelector('.choice-body');

  function renderItem() {
    const item = deck[index];
    answered = false;
    body.innerHTML = `
      <div class="quiz-progress">
        <span>${config.unit} ${index + 1} / ${deck.length}</span>
        <span class="quiz-dots">${deck.map((_, i) => `<i class="${i < index ? 'done' : i === index ? 'now' : ''}"></i>`).join('')}</span>
      </div>
      <div class="choice-stage">${config.renderItem(item, escapeHTML)}</div>
      <p class="quiz-ask">${escapeHTML(config.ask)}</p>
      <div class="choice-buttons cols-${choices.length}">
        ${choices.map(c => `<button type="button" class="choice-btn ${c.className}" data-choice="${c.id}"><span aria-hidden="true">${c.icon}</span>${escapeHTML(c.label)}</button>`).join('')}
      </div>
      <div class="quiz-feedback" aria-live="polite" hidden></div>`;
  }

  function choose(id) {
    if (answered) return;
    answered = true;
    const item = deck[index], good = id === item.answer;
    if (good) score++;
    chime(good);
    body.querySelector('.choice-stage').classList.add(good ? 'is-good' : 'is-oops');
    body.querySelectorAll('.choice-btn').forEach(b => {
      b.disabled = true;
      if (b.dataset.choice === item.answer) b.classList.add('is-correct');
      else if (b.dataset.choice === id) b.classList.add('is-wrong');
    });
    const right = choiceById[item.answer];
    const fb = body.querySelector('.quiz-feedback');
    fb.className = `quiz-feedback ${good ? 'good' : 'oops'}`;
    const last = index === deck.length - 1;
    fb.innerHTML = `
      <strong>${good ? 'Great job!' : 'Not quite. That\'s OK!'}</strong>
      ${good ? '' : `<p>The answer is: <em>${right.icon} ${escapeHTML(right.label)}</em></p>`}
      <p>${escapeHTML(item.feedback)}</p>
      <div class="quiz-actions"><button type="button" class="btn btn-primary" data-${key}="next">${last ? 'See my score' : 'Next'} <span aria-hidden="true">▸</span></button></div>`;
    fb.hidden = false;
    fb.querySelector(`[data-${key}="next"]`).focus({ preventScroll: true });
  }

  function next() {
    index++;
    if (index < deck.length) renderItem(); else renderResult();
  }

  function renderResult() {
    const total = deck.length, passed = score >= passScore;
    body.innerHTML = `
      <div class="quiz-result ${passed ? 'passed' : ''}">
        <div class="quiz-medal" aria-hidden="true">${passed ? badge.icon : config.icon}</div>
        <h3>You got ${score} / ${total}!</h3>
        ${passed
          ? `<p class="quiz-badge-line">You won the <strong>${badge.icon} ${escapeHTML(badge.title)}</strong>!</p><p>${escapeHTML(config.winText)}</p>`
          : `<p>Good try! Get ${passScore} or more to win the <strong>${badge.icon} ${escapeHTML(badge.title)}</strong>.</p><p>${escapeHTML(config.retryHint)}</p>`}
        <div class="quiz-actions center">
          <button type="button" class="btn btn-soft" data-${key}="again">Play Again</button>
          <button type="button" class="btn btn-primary" data-${key}="close">Back to Island</button>
        </div>
      </div>`;
    if (passed) { chime(true); onBadge?.(score); }
    body.querySelector(`[data-${key}="close"]`).focus({ preventScroll: true });
  }

  function start() { deck = shuffle(config.items); index = 0; score = 0; renderItem(); }

  root.addEventListener('click', event => {
    const choice = event.target.closest('[data-choice]')?.dataset.choice;
    if (choice) { choose(choice); return; }
    const action = event.target.closest(`[data-${key}]`)?.dataset[key];
    if (action === 'close') api.close();
    else if (action === 'again') start();
    else if (action === 'next' && answered) next();
  });

  const api = {
    get isOpen() { return open; },
    get score() { return score; },
    open() {
      lastFocus = document.activeElement;
      open = true; root.classList.add('open'); root.removeAttribute('aria-hidden');
      start();
      root.querySelector('.quiz-window').focus({ preventScroll: true });
    },
    close() {
      if (!open) return;
      open = false;
      root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
      lastFocus?.focus?.({ preventScroll: true });
      onClose?.();
    }
  };
  return api;
}
