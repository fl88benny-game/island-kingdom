// "Trap or Safe? Cyber Guard Quiz" — a 6-message inbox mini-game (CEFR A1–A2 English).
// Entry point: the Suspicious Attachment Mailbox guide card on Iron Fortress Isle.

export const QUIZ_TITLE = 'Trap or Safe?';
export const QUIZ_LANDMARK_ID = 'typo-mailbox';
export const BADGE_PASS_SCORE = 4;

export const QUIZ_QUESTIONS = Object.freeze([
  {
    kind: 'trap', topic: 'Fake Prize',
    from: 'Pop-up Window',
    message: 'Congrats! You won a new phone! Give us your home address and credit card now!',
    correct: 'Close the window right away.',
    wrong: ['Type my home address.', 'Ask my parents for their credit card.'],
    feedback: 'Fake prize pop-ups are always tricks. Just close the window!'
  },
  {
    kind: 'safe', topic: 'Campfire Share',
    from: 'School Club Chat',
    message: 'Hi! What is your favorite food and dream job?',
    correct: 'It is safe! Share my favorite food.',
    wrong: ['Report and block the school club.', 'Never tell anyone my favorite food.'],
    feedback: 'Your favorite food and dream job are safe things to share!'
  },
  {
    kind: 'trap', topic: 'Stranger Danger',
    from: 'Game Chat (Stranger)',
    message: 'You are so cool! Can I send you a gift? Tell me your school name and address!',
    correct: 'Say no and tell an adult I trust.',
    wrong: ['Give my school name to get the gift.', 'Send a photo of my house.'],
    feedback: 'Never give your school or address to strangers. Tell an adult you trust!'
  },
  {
    kind: 'trap', topic: 'Hacked Friend Email',
    from: 'Email from Best Friend',
    message: 'Helo frend! Open this free e-card file now!! [gift_card.exe]',
    correct: 'Do not open the file. Ask my friend in person first.',
    wrong: ['Open the file right away.', 'Send the file to other friends.'],
    feedback: 'Watch out for spelling mistakes! Your friend\'s email might be hacked.'
  },
  {
    kind: 'trap', topic: 'Internet Troll',
    from: 'Comment from Stranger',
    message: 'Your drawing is ugly! You are so bad!',
    correct: 'Report, Ignore, Block, and Unfollow.',
    wrong: ['Fight back with mean words.', 'Just laugh and do nothing.'],
    feedback: 'Do not feed trolls! Report them, then Ignore, Block, and Unfollow.'
  },
  {
    kind: 'safe', topic: 'Device Defense',
    from: 'Your Phone System',
    message: 'Time to update your Antivirus App and keep your Firewall ON.',
    correct: 'Update the app to keep my device safe.',
    wrong: ['Turn off the firewall.', 'Delete the antivirus app.'],
    feedback: 'Great! Updating your antivirus and keeping the firewall ON protects your device.'
  }
]);

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Short, gentle chimes made with Web Audio. Silent if audio is unavailable.
let audioCtx = null;
function chime(good) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = good ? [659.25, 880, 1174.66] : [392, 329.63];
    notes.forEach((freq, i) => {
      const t = audioCtx.currentTime + i * .09;
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = good ? 'triangle' : 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.12, t + .02);
      gain.gain.exponentialRampToValueAtTime(.001, t + .28);
      osc.connect(gain).connect(audioCtx.destination); osc.start(t); osc.stop(t + .3);
    });
  } catch { /* no sound, no problem */ }
}

export function createMiniGame(root, { onBadge, onClose } = {}) {
  let open = false, index = 0, score = 0, answered = false, lastFocus = null;

  function renderQuestion() {
    const q = QUIZ_QUESTIONS[index];
    const options = shuffle([{ text: q.correct, correct: true }, ...q.wrong.map(text => ({ text, correct: false }))]);
    answered = false;
    root.querySelector('.quiz-body').innerHTML = `
      <div class="quiz-progress">
        <span>Message ${index + 1} / ${QUIZ_QUESTIONS.length}</span>
        <span class="quiz-dots">${QUIZ_QUESTIONS.map((_, i) => `<i class="${i < index ? 'done' : i === index ? 'now' : ''}"></i>`).join('')}</span>
      </div>
      <article class="quiz-message">
        <p class="quiz-from"><span class="quiz-avatar" aria-hidden="true">✉</span><span><small>From</small><strong>${escapeHTML(q.from)}</strong></span></p>
        <p class="quiz-text">${escapeHTML(q.message)}</p>
      </article>
      <p class="quiz-ask">What should you do?</p>
      <div class="quiz-options">
        ${options.map((o, i) => `<button type="button" class="quiz-option" data-correct="${o.correct}"><b>${'ABC'[i]}</b><span>${escapeHTML(o.text)}</span></button>`).join('')}
      </div>
      <div class="quiz-feedback" aria-live="polite" hidden></div>`;
    root.querySelector('.quiz-option')?.focus({ preventScroll: true });
  }

  function answer(button) {
    if (answered) return;
    answered = true;
    const q = QUIZ_QUESTIONS[index], good = button.dataset.correct === 'true';
    if (good) score++;
    chime(good);
    root.querySelectorAll('.quiz-option').forEach(b => {
      b.disabled = true;
      if (b.dataset.correct === 'true') b.classList.add('is-correct');
    });
    if (!good) button.classList.add('is-wrong');
    const fb = root.querySelector('.quiz-feedback');
    fb.className = `quiz-feedback ${good ? 'good' : 'oops'}`;
    fb.innerHTML = good
      ? `<strong>Great job!</strong><p>${escapeHTML(q.feedback)}</p>`
      : `<strong>Not quite. That's OK!</strong><p>The safe choice is: <em>${escapeHTML(q.correct)}</em></p><p>${escapeHTML(q.feedback)}</p>`;
    const last = index === QUIZ_QUESTIONS.length - 1;
    fb.insertAdjacentHTML('beforeend', `<div class="quiz-actions"><button type="button" class="btn btn-primary" data-quiz="next">${last ? 'See my score' : 'Next'} <span aria-hidden="true">▸</span></button></div>`);
    fb.hidden = false;
    fb.querySelector('[data-quiz="next"]').focus({ preventScroll: true });
  }

  function renderResult() {
    const total = QUIZ_QUESTIONS.length, passed = score >= BADGE_PASS_SCORE;
    root.querySelector('.quiz-body').innerHTML = `
      <div class="quiz-result ${passed ? 'passed' : ''}">
        <div class="quiz-medal" aria-hidden="true">${passed ? '🛡' : '✉'}</div>
        <h3>You got ${score} / ${total}!</h3>
        ${passed
          ? `<p class="quiz-badge-line">You won the <strong>🛡 Cyber Safety Badge</strong>!</p><p>You can spot traps and stay safe online. Well done!</p>`
          : `<p>Good try! Get ${BADGE_PASS_SCORE} or more to win the <strong>🛡 Cyber Safety Badge</strong>.</p><p>Read the island rules and play again!</p>`}
        <div class="quiz-actions center">
          <button type="button" class="btn btn-soft" data-quiz="again">Play Again</button>
          <button type="button" class="btn btn-primary" data-quiz="close">Back to Island</button>
        </div>
      </div>`;
    if (passed) { chime(true); onBadge?.(score); }
    root.querySelector('[data-quiz="close"]').focus({ preventScroll: true });
  }

  function start() { index = 0; score = 0; renderQuestion(); }

  root.innerHTML = `
    <div class="quiz-backdrop" data-quiz="close"></div>
    <section class="quiz-window" role="dialog" aria-modal="true" aria-labelledby="quiz-title">
      <header class="quiz-head">
        <span class="quiz-icon" aria-hidden="true">📬</span>
        <div><p class="quiz-kicker">Message Box</p><h2 id="quiz-title">Trap or Safe? <span>Cyber Guard Quiz</span></h2></div>
        <button type="button" class="icon-btn" data-quiz="close" aria-label="Close quiz">×</button>
      </header>
      <div class="quiz-body"></div>
    </section>`;

  root.addEventListener('click', event => {
    const option = event.target.closest('.quiz-option');
    if (option) { answer(option); return; }
    const action = event.target.closest('[data-quiz]')?.dataset.quiz;
    if (action === 'close') api.close();
    else if (action === 'again') start();
    else if (action === 'next') { index++; if (index < QUIZ_QUESTIONS.length) renderQuestion(); else renderResult(); }
  });

  const api = {
    get isOpen() { return open; },
    open() {
      lastFocus = document.activeElement;
      open = true; root.classList.add('open'); root.removeAttribute('aria-hidden');
      start();
    },
    close() {
      if (!open) return;
      open = false; root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
      lastFocus?.focus?.({ preventScroll: true });
      onClose?.();
    }
  };
  return api;
}
