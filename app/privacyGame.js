// "Vault or Campfire? Privacy Sorter" — sort 10 info cards (CEFR A1–A2 English).
// Entry point: the Privacy Vault guide card on Iron Fortress Isle.

export const SORTER_TITLE = 'Vault or Campfire?';
export const SORTER_LANDMARK_ID = 'privacy-vault';
export const PRIVACY_PASS_SCORE = 8;

// answer: 'vault' = Private / keep secret, 'campfire' = safe to share.
export const PRIVACY_CARDS = Object.freeze([
  { text: 'My ID number', icon: '🪪', answer: 'vault',
    correct: 'Yes! Keep your ID number locked in the vault.',
    wrong: 'Careful! Your ID number is private. Lock it in the vault!' },
  { text: 'My full name & birthday', icon: '🎂', answer: 'vault',
    correct: 'Good! Keep your full name and birthday secret.',
    wrong: 'Watch out! Your full name and birthday belong in the vault.' },
  { text: 'My home address', icon: '🏠', answer: 'vault',
    correct: 'Nice! Never share your home address online.',
    wrong: 'Be careful! Keep your home address safe in the vault.' },
  { text: 'My phone number & email', icon: '📱', answer: 'vault',
    correct: 'Right! Keep your phone number and email private.',
    wrong: 'Oops! Strangers should not get your phone or email. Lock it up!' },
  { text: 'My school name', icon: '🏫', answer: 'vault',
    correct: 'Smart! Keep your school name secret.',
    wrong: 'Careful! Do not tell strangers your school name. Put it in the vault!' },
  { text: 'My best friend\'s name & address', icon: '👫', answer: 'vault',
    correct: 'Great! Protect your friends\' and family\'s info too.',
    wrong: 'Remember! Your friends\' names and addresses must stay in the vault.' },
  { text: 'My favorite food', icon: '🍜', answer: 'campfire',
    correct: 'Yum! Sharing your favorite food is safe and fun.',
    wrong: 'It is okay! Your favorite food is safe to share at the campfire.' },
  { text: 'My favorite singer or sports team', icon: '🎤', answer: 'campfire',
    correct: 'Cool! Talking about music or sports is safe.',
    wrong: 'No worries! Your favorite singer or team is safe to share.' },
  { text: 'How many brothers or sisters I have', icon: '👧', answer: 'campfire',
    correct: 'Yes! You can safely share how many siblings you have.',
    wrong: 'That is safe! You do not need to hide this in the vault.' },
  { text: 'My dream trip & dream job', icon: '✈️', answer: 'campfire',
    correct: 'Awesome! Dream trips and dream jobs are great campfire topics.',
    wrong: 'It is safe! You can talk about your dream trip and job at the campfire.' }
]);

const AUTO_NEXT_MS = 1200;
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
    const notes = good ? [587.33, 783.99, 1046.5] : [349.23, 293.66];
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

export function createPrivacyGame(root, { onBadge, onClose } = {}) {
  let open = false, deck = [], index = 0, score = 0, answered = false, timer = 0, lastFocus = null;

  root.innerHTML = `
    <div class="quiz-backdrop" data-sort="close"></div>
    <section class="quiz-window sorter-window" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="sorter-title">
      <header class="quiz-head">
        <span class="quiz-icon" aria-hidden="true">🗝️</span>
        <div><p class="quiz-kicker">Privacy Sorter</p><h2 id="sorter-title">Vault or Campfire? <span>Sort the cards</span></h2></div>
        <button type="button" class="icon-btn" data-sort="close" aria-label="Close game">×</button>
      </header>
      <div class="quiz-body sorter-body"></div>
    </section>`;
  const body = root.querySelector('.sorter-body');

  function renderCard() {
    clearTimeout(timer);
    const card = deck[index];
    answered = false;
    body.innerHTML = `
      <div class="quiz-progress">
        <span>Card ${index + 1} / ${deck.length}</span>
        <span class="sorter-score">Score: ${score}</span>
      </div>
      <div class="sorter-stage">
        <article class="sorter-card" aria-live="polite">
          <span class="sorter-card-icon" aria-hidden="true">${card.icon}</span>
          <p class="sorter-card-text">${escapeHTML(card.text)}</p>
        </article>
      </div>
      <p class="quiz-ask">Is it private or safe to share?</p>
      <div class="sorter-choices">
        <button type="button" class="sorter-btn vault" data-choice="vault"><span aria-hidden="true">🔒</span> Lock in Vault<small>Private / Keep Secret</small></button>
        <button type="button" class="sorter-btn campfire" data-choice="campfire"><span aria-hidden="true">🔥</span> Share at Campfire<small>Safe to Share</small></button>
      </div>
      <div class="quiz-feedback" aria-live="polite" hidden></div>`;
  }

  function choose(choice) {
    if (answered) return;
    answered = true;
    const card = deck[index], good = choice === card.answer;
    if (good) score++;
    chime(good);
    body.querySelector('.sorter-score').textContent = `Score: ${score}`;
    const cardEl = body.querySelector('.sorter-card');
    cardEl.classList.add(good ? `fly-${choice}` : 'shake');
    body.querySelectorAll('.sorter-btn').forEach(b => {
      b.disabled = true;
      if (b.dataset.choice === card.answer) b.classList.add('is-correct');
      else if (!good) b.classList.add('is-wrong');
    });
    const place = card.answer === 'vault' ? '🔒 Lock in Vault' : '🔥 Share at Campfire';
    const fb = body.querySelector('.quiz-feedback');
    fb.className = `quiz-feedback ${good ? 'good' : 'oops'}`;
    fb.innerHTML = good
      ? `<strong>Great job!</strong><p>${escapeHTML(card.correct)}</p>`
      : `<strong>Not quite. That's OK!</strong><p>${escapeHTML(card.wrong)}</p><p>This card goes to: <em>${place}</em></p>`;
    const last = index === deck.length - 1;
    fb.insertAdjacentHTML('beforeend', `<div class="quiz-actions"><button type="button" class="btn btn-primary" data-sort="next">${last ? 'See my score' : 'Next'} <span aria-hidden="true">▸</span></button></div>`);
    fb.hidden = false;
    fb.querySelector('[data-sort="next"]').focus({ preventScroll: true });
    // Right answers move on by themselves; wrong answers wait so the player can read.
    if (good) { const at = index; timer = setTimeout(() => { if (open && answered && index === at) next(); }, AUTO_NEXT_MS); }
  }

  function next() {
    clearTimeout(timer);
    index++;
    if (index < deck.length) renderCard(); else renderResult();
  }

  function renderResult() {
    const total = deck.length, passed = score >= PRIVACY_PASS_SCORE;
    body.innerHTML = `
      <div class="quiz-result ${passed ? 'passed' : ''}">
        <div class="quiz-medal" aria-hidden="true">${passed ? '🔐' : '🗝️'}</div>
        <h3>You got ${score} / ${total}!</h3>
        ${passed
          ? `<p class="quiz-badge-line">You won the <strong>🔐 Privacy Keeper Badge</strong>!</p><p>You know what to keep secret and what to share. Well done!</p>`
          : `<p>Good try! Get ${PRIVACY_PASS_SCORE} or more to win the <strong>🔐 Privacy Keeper Badge</strong>.</p><p>Read the Privacy Vault and Campfire rules, then play again!</p>`}
        <div class="quiz-actions center">
          <button type="button" class="btn btn-soft" data-sort="again">Play Again</button>
          <button type="button" class="btn btn-primary" data-sort="close">Back to Island</button>
        </div>
      </div>`;
    if (passed) { chime(true); onBadge?.(score); }
    body.querySelector('[data-sort="close"]').focus({ preventScroll: true });
  }

  function start() { clearTimeout(timer); deck = shuffle(PRIVACY_CARDS); index = 0; score = 0; renderCard(); }

  root.addEventListener('click', event => {
    const choice = event.target.closest('[data-choice]')?.dataset.choice;
    if (choice) { choose(choice); return; }
    const action = event.target.closest('[data-sort]')?.dataset.sort;
    if (action === 'close') api.close();
    else if (action === 'again') start();
    else if (action === 'next' && answered) next();
  });

  const api = {
    get isOpen() { return open; },
    open() {
      lastFocus = document.activeElement;
      open = true; root.classList.add('open'); root.removeAttribute('aria-hidden');
      start();
      root.querySelector('.quiz-window').focus({ preventScroll: true });
    },
    close() {
      if (!open) return;
      open = false; clearTimeout(timer);
      root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
      lastFocus?.focus?.({ preventScroll: true });
      onClose?.();
    }
  };
  return api;
}
