// "Detox Match!" — tap a problem card, then tap the healthy fix (CEFR A1–A2 English).
// Entry point: the Friends Campfire Circle guide card on Real World Detox Isle.
// The landmark is found at runtime by its id (see main.js), so the sign follows the island data.

export const DETOX_TITLE = 'Detox Match!';
export const DETOX_LANDMARK_ID = 'wellbeing-friends-campfire';
export const DETOX_LANDMARK_NAME = 'Friends Campfire Circle';

export const DETOX_ROUNDS = Object.freeze([
  {
    id: 'mind', title: 'Mind & Respect', icon: '💜',
    pairs: [
      { id: 'sad', problem: 'Feeling sad or anxious online', fix: 'Take a break and talk to a trusted adult or helpline.' },
      { id: 'compare', problem: 'Comparing yourself to "perfect" online models', fix: 'Remember ads are heavily edited—love your true self!' },
      { id: 'respect', problem: 'Seeing someone break gender stereotypes', fix: 'Respect everyone, including transgender people.' },
      { id: 'addict', problem: 'Losing sleep and getting angry when offline', fix: 'Watch out for internet addiction and ask for help!' }
    ]
  },
  {
    id: 'detox', title: 'Digital Detox & Real World', icon: '🌿',
    pairs: [
      { id: 'tired', problem: 'Your eyes and brain feel exhausted', fix: 'Turn off devices for a digital detox!' },
      { id: 'bored', problem: 'Feeling bored without a screen', fix: 'Draw on paper, write a letter, or read a real book!' },
      { id: 'street', problem: 'Imagining video game moves on the street', fix: 'Step back and enjoy the calm, real world!' },
      { id: 'hours', problem: 'Playing online for hours without noticing', fix: 'Set an alarm and go ride a bike or walk outside!' }
    ]
  }
]);
export const DETOX_TOTAL = DETOX_ROUNDS.reduce((n, r) => n + r.pairs.length, 0);

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let audioCtx = null;
function chime(good) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = good ? [587.33, 739.99, 880] : [440, 392];
    notes.forEach((freq, i) => {
      const t = audioCtx.currentTime + i * .08;
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = good ? 'triangle' : 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(good ? .11 : .07, t + .02);
      gain.gain.exponentialRampToValueAtTime(.001, t + .26);
      osc.connect(gain).connect(audioCtx.destination); osc.start(t); osc.stop(t + .28);
    });
  } catch { /* silent fallback */ }
}

// Shuffles the fix cards so they never sit in the same order as the problems.
function shuffled(list) {
  if (list.length < 2) return [...list];
  let out;
  do {
    out = [...list];
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  } while (out.every((p, i) => p === list[i]));
  return out;
}

export function createDetoxMatchGame(root, { onBadge, onClose } = {}) {
  let open = false, lastFocus = null, roundIndex = 0, picked = null, matched = new Set(), fixOrder = [], awarded = false;

  root.innerHTML = `
    <div class="quiz-backdrop" data-dm="close"></div>
    <section class="quiz-window dm-window" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="dm-title">
      <header class="quiz-head">
        <span class="quiz-icon" aria-hidden="true">🌿</span>
        <div><p class="quiz-kicker">Friends Campfire Circle</p><h2 id="dm-title">${DETOX_TITLE} <span>Match the tips</span></h2></div>
        <button type="button" class="icon-btn" data-dm="close" aria-label="Close game">×</button>
      </header>
      <div class="quiz-body dm-body"></div>
    </section>`;
  const body = root.querySelector('.dm-body');

  const round = () => DETOX_ROUNDS[roundIndex];
  const roundDone = () => round().pairs.every(p => matched.has(p.id));

  function renderRound(message = null, shake = null, enter = false) {
    const r = round();
    const left = r.pairs.filter(p => matched.has(p.id)).length;
    body.innerHTML = `
      <div class="quiz-progress">
        <span>Round ${roundIndex + 1} / ${DETOX_ROUNDS.length} · ${r.icon} ${escapeHTML(r.title)}</span>
        <span class="sorter-score">🌿 ${matched.size} / ${DETOX_TOTAL}</span>
      </div>
      <p class="quiz-ask">1. Tap a <b>problem</b> on the left. 2. Tap the <b>healthy fix</b> on the right.
        <span class="cc-left">Matched: ${left} / ${r.pairs.length}</span></p>
      <div class="dm-board${enter ? ' enter' : ''}">
        <div class="dm-col" role="group" aria-label="Problem cards">
          <p class="dm-col-title">😟 Problem</p>
          ${r.pairs.map(p => {
            const ok = matched.has(p.id);
            const cls = ['dm-card', 'dm-problem', ok ? 'matched' : '', picked === p.id ? 'picked' : '', shake?.problem === p.id ? 'shake' : ''].join(' ');
            return `<button type="button" class="${cls}" data-problem="${p.id}" aria-pressed="${picked === p.id}" ${ok ? 'aria-disabled="true"' : ''}>
              <span>${escapeHTML(p.problem)}</span>${ok ? '<span class="dm-check" aria-hidden="true">✓</span>' : ''}</button>`;
          }).join('')}
        </div>
        <div class="dm-col" role="group" aria-label="Healthy fix cards">
          <p class="dm-col-title">💚 Healthy Fix</p>
          ${fixOrder.map(p => {
            const ok = matched.has(p.id);
            const cls = ['dm-card', 'dm-fix', ok ? 'matched' : '', shake?.fix === p.id ? 'shake' : ''].join(' ');
            return `<button type="button" class="${cls}" data-fix="${p.id}" ${ok ? 'aria-disabled="true"' : ''}>
              <span>${escapeHTML(p.fix)}</span>${ok ? '<span class="dm-check" aria-hidden="true">✓</span>' : ''}</button>`;
          }).join('')}
        </div>
      </div>
      <div class="dm-feedback ${message?.kind ?? ''}" aria-live="polite">${message ? `<strong>${escapeHTML(message.title)}</strong>${message.text ? `<p>${escapeHTML(message.text)}</p>` : ''}` : '<p>Pick a problem card first.</p>'}</div>
      ${roundDone() ? `<div class="quiz-actions center"><button type="button" class="btn btn-primary" data-dm="next">${roundIndex < DETOX_ROUNDS.length - 1 ? 'Next Round' : 'See my result'} <span aria-hidden="true">▸</span></button></div>` : ''}`;
    if (roundDone()) { const btn = body.querySelector('[data-dm="next"]'); btn.focus({ preventScroll: true }); btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  function pickProblem(id) {
    if (matched.has(id)) return;
    picked = picked === id ? null : id;
    renderRound(picked ? { kind: 'pick', title: 'Now tap the healthy fix on the right!' } : null);
  }

  function pickFix(id) {
    if (matched.has(id)) return;
    if (!picked) { renderRound({ kind: 'gentle', title: 'Pick a problem card on the left first.' }); return; }
    if (picked === id) {
      matched.add(id); picked = null; chime(true);
      const pair = round().pairs.find(p => p.id === id);
      renderRound({ kind: 'good', title: 'Great match! ✓', text: pair.fix });
      body.querySelectorAll(`[data-problem="${id}"], [data-fix="${id}"]`).forEach(el => el.classList.add('just-matched'));
    } else {
      const wrong = { problem: picked, fix: id };
      chime(false);
      renderRound({ kind: 'gentle', title: 'Not quite! Try another match.' }, wrong);
    }
  }

  function startRound(i) { roundIndex = i; picked = null; fixOrder = shuffled(round().pairs); renderRound(null, null, true); }

  function renderResult() {
    const passed = matched.size >= DETOX_TOTAL;
    body.innerHTML = `
      <div class="quiz-result ${passed ? 'passed' : ''}">
        <div class="quiz-medal" aria-hidden="true">🌿</div>
        <h3>You matched ${matched.size} / ${DETOX_TOTAL}!</h3>
        <p class="quiz-badge-line">You won the <strong>🌿 Mind &amp; Detox Badge</strong>!</p>
        <p>Ask for help. Love your true self. Respect everyone. Take screen breaks and enjoy the real world!</p>
        <div class="quiz-actions center">
          <button type="button" class="btn btn-soft" data-dm="again">Play Again</button>
          <button type="button" class="btn btn-primary" data-dm="close">Back to Island</button>
        </div>
      </div>`;
    if (passed && !awarded) { awarded = true; chime(true); onBadge?.(matched.size); }
    body.querySelector('[data-dm="close"]').focus({ preventScroll: true });
  }

  function start() { matched = new Set(); awarded = false; startRound(0); }

  root.addEventListener('click', event => {
    const problem = event.target.closest('[data-problem]')?.dataset.problem;
    if (problem) { pickProblem(problem); return; }
    const fix = event.target.closest('[data-fix]')?.dataset.fix;
    if (fix) { pickFix(fix); return; }
    const action = event.target.closest('[data-dm]')?.dataset.dm;
    if (action === 'close') api.close();
    else if (action === 'again') start();
    else if (action === 'next') {
      if (roundIndex < DETOX_ROUNDS.length - 1) { startRound(roundIndex + 1); body.closest('.quiz-window').scrollTop = 0; }
      else renderResult();
    }
  });

  const api = {
    get isOpen() { return open; },
    get matched() { return matched.size; },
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
