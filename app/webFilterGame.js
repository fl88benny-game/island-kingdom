// "Web Filter Defender" — tap harmful sites, let safe sites pass (CEFR A1–A2 English).
// Entry point: the Web Filter Dome guide card on Rights & Filter Isle.
// The landmark is found at runtime by its gameSlot (see main.js), not by a fixed position.

export const FILTER_TITLE = 'Web Filter Defender';
export const FILTER_GAME_SLOT = 'digital-rights-filter';
export const FILTER_PASS_SCORE = 7;

// harmful: true = tap it to block. harmful: false = let it pass.
export const FILTER_SITES = Object.freeze([
  { name: 'Hate Club Chat', icon: '💬', url: 'hateclub.chat', harmful: true },
  { name: 'FREE Pirate Movies!', icon: '🎬', url: 'free-movies.xyz', harmful: true },
  { name: 'Win $1000! Type Your Address', icon: '🎁', url: 'win-1000-now.biz', harmful: true },
  { name: 'Fight & Violence Videos', icon: '📹', url: 'fight-videos.tv', harmful: true },
  { name: 'Adult Only Site (18+)', icon: '🔞', url: 'adults-only.site', harmful: true },
  { name: 'School Science Wiki', icon: '🔬', url: 'science.school.edu', harmful: false },
  { name: 'Kids English Dictionary', icon: '📖', url: 'kids-dictionary.org', harmful: false },
  { name: 'City Public Library', icon: '🏛️', url: 'library.city.gov', harmful: false },
  { name: 'Fun Math Puzzles', icon: '🧩', url: 'fun-math.org', harmful: false }
]);

const TEXT = {
  blocked: 'Blocked! Good catch!',
  passed: 'Safe site! It goes through the filter.',
  misblock: 'Oops! That site is useful! If a filter blocks a good site by mistake, tell your teacher or parents!',
  missed: 'Watch out! That site is harmful—exit right away!'
};

// Slow, calm speed for middle-school players (ms from top to the filter line).
const FALL_MS = 5600;
const GAP_GOOD_MS = 700;
const GAP_OOPS_MS = 2400;

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

let audioCtx = null;
function chime(kind) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'good' ? [659.25, 880, 1174.66] : kind === 'pass' ? [523.25, 659.25] : [349.23, 293.66];
    notes.forEach((freq, i) => {
      const t = audioCtx.currentTime + i * .08;
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = kind === 'oops' ? 'sine' : 'triangle'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(kind === 'pass' ? .06 : .11, t + .02);
      gain.gain.exponentialRampToValueAtTime(.001, t + .26);
      osc.connect(gain).connect(audioCtx.destination); osc.start(t); osc.stop(t + .28);
    });
  } catch { /* silent fallback */ }
}

export function createWebFilterGame(root, { onBadge, onClose } = {}) {
  let open = false, lastFocus = null;
  let deck = [], index = 0, score = 0, results = [];
  let current = null, raf = 0, lastTime = 0, waitMs = 0, playing = false;

  root.innerHTML = `
    <div class="quiz-backdrop" data-wf="close"></div>
    <section class="quiz-window wf-window" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="wf-title">
      <header class="quiz-head">
        <span class="quiz-icon" aria-hidden="true">🛡️</span>
        <div><p class="quiz-kicker">Web Filter Dome</p><h2 id="wf-title">${FILTER_TITLE} <span>Block bad sites</span></h2></div>
        <button type="button" class="icon-btn" data-wf="close" aria-label="Close game">×</button>
      </header>
      <div class="quiz-body wf-body"></div>
    </section>`;
  const body = root.querySelector('.wf-body');
  let stage = null, feedback = null, filterLine = null;

  function renderIntro() {
    stopLoop();
    body.innerHTML = `
      <div class="wf-intro">
        <p class="wf-lead">Websites fall down to the <b>Web Filter</b>. You are the defender!</p>
        <ul class="wf-rules">
          <li><span class="wf-rule-icon bad" aria-hidden="true">👆</span><span><b>Harmful site?</b> Tap it to block it!</span></li>
          <li><span class="wf-rule-icon good" aria-hidden="true">✋</span><span><b>Safe site?</b> Do not tap. Let it pass!</span></li>
        </ul>
        <p class="wf-goal">There are <b>${FILTER_SITES.length} sites</b>. Get <b>${FILTER_PASS_SCORE} or more</b> right to win the <b>🛡️ Safe Filter Badge</b>.</p>
        <div class="quiz-actions center"><button type="button" class="btn btn-primary" data-wf="start">Start! <span aria-hidden="true">▸</span></button></div>
      </div>`;
    body.querySelector('[data-wf="start"]').focus({ preventScroll: true });
  }

  function renderPlay() {
    body.innerHTML = `
      <div class="quiz-progress">
        <span class="wf-count">Site 1 / ${deck.length}</span>
        <span class="quiz-dots">${deck.map(() => '<i></i>').join('')}</span>
        <span class="sorter-score wf-score">✓ 0</span>
      </div>
      <div class="wf-stage" aria-label="Falling websites. Tap harmful sites to block them.">
        <div class="wf-grid" aria-hidden="true"></div>
        <div class="wf-filter" aria-hidden="true"><span>WEB FILTER</span></div>
      </div>
      <div class="wf-feedback" aria-live="polite"><span>Get ready…</span></div>`;
    stage = body.querySelector('.wf-stage');
    feedback = body.querySelector('.wf-feedback');
    filterLine = body.querySelector('.wf-filter');
  }

  function updateHud() {
    const shown = Math.min(index + 1, deck.length);
    body.querySelector('.wf-count').textContent = `Site ${shown} / ${deck.length}`;
    body.querySelector('.wf-score').textContent = `✓ ${score}`;
    body.querySelectorAll('.quiz-dots i').forEach((dot, i) => {
      dot.className = i < results.length ? (results[i] ? 'done' : 'miss') : i === index && current ? 'now' : '';
    });
  }

  function say(kind, text) {
    feedback.className = `wf-feedback ${kind}`;
    feedback.innerHTML = `<span>${escapeHTML(text)}</span>`;
  }

  function spawn() {
    const site = deck[index];
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'wf-site';
    el.setAttribute('aria-label', `${site.name}. Tap to block.`);
    el.innerHTML = `<span class="wf-site-icon" aria-hidden="true">${site.icon}</span>
      <span class="wf-site-text"><b>${escapeHTML(site.name)}</b><small>${escapeHTML(site.url)}</small></span>`;
    stage.appendChild(el);
    const maxX = Math.max(0, stage.clientWidth - el.offsetWidth - 16);
    current = { site, el, t: 0, x: 8 + Math.random() * maxX, done: false };
    place(current);
    // pointerdown reacts at once on touch screens; click covers Enter / Space on a keyboard.
    el.addEventListener('pointerdown', e => { e.preventDefault(); tap(current); });
    el.addEventListener('click', e => { if (e.detail === 0) tap(current); });
    updateHud();
  }

  function endY() { return filterLine.offsetTop - current.el.offsetHeight * .55; }
  function place(item) {
    const y = -item.el.offsetHeight + (endY() + item.el.offsetHeight) * Math.min(1, item.t / FALL_MS);
    item.el.style.transform = `translate(${item.x}px, ${y}px)`;
  }

  function finish(item, good, kind) {
    item.done = true;
    if (good) score++;
    results.push(good);
    current = null; index++;
    waitMs = good ? GAP_GOOD_MS : GAP_OOPS_MS;
    updateHud();
    setTimeout(() => item.el.remove(), 900);
    chime(kind);
  }

  function tap(item) {
    if (!item || item.done || !playing) return;
    if (item.site.harmful) {
      item.el.classList.add('blocked');
      item.el.insertAdjacentHTML('beforeend', '<span class="wf-plus" aria-hidden="true">+1</span>');
      say('good', TEXT.blocked);
      finish(item, true, 'good');
    } else {
      // Blocked by mistake: a small shake and a gentle yellow tip.
      item.el.classList.add('misblocked');
      say('gentle', TEXT.misblock);
      stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
      finish(item, false, 'oops');
    }
  }

  function reachFilter(item) {
    if (item.site.harmful) {
      // Missed a harmful site: a soft red glow.
      item.el.classList.add('slipped');
      say('oops', TEXT.missed);
      stage.classList.remove('alert'); void stage.offsetWidth; stage.classList.add('alert');
      finish(item, false, 'oops');
    } else {
      item.el.classList.add('passed');
      say('pass', TEXT.passed);
      filterLine.classList.remove('ok'); void filterLine.offsetWidth; filterLine.classList.add('ok');
      finish(item, true, 'pass');
    }
  }

  function loop(now) {
    if (!playing) return;
    // Big enough for slow tablets to keep the real speed, small enough to pause after a hidden tab.
    const dt = Math.min(250, now - (lastTime || now)); lastTime = now;
    if (current) {
      current.t += dt; place(current);
      if (current.t >= FALL_MS) reachFilter(current);
    } else if (index < deck.length) {
      waitMs -= dt;
      if (waitMs <= 0) spawn();
    } else {
      waitMs -= dt;
      if (waitMs <= -600) { renderResult(); return; }
    }
    raf = requestAnimationFrame(loop);
  }

  function stopLoop() { playing = false; cancelAnimationFrame(raf); raf = 0; current = null; }

  function start() {
    stopLoop();
    deck = shuffle(FILTER_SITES); index = 0; score = 0; results = [];
    renderPlay();
    waitMs = 900; lastTime = 0; playing = true;
    raf = requestAnimationFrame(loop);
    root.querySelector('.wf-window').focus({ preventScroll: true });
  }

  function renderResult() {
    stopLoop();
    const total = deck.length, passed = score >= FILTER_PASS_SCORE;
    body.innerHTML = `
      <div class="quiz-result ${passed ? 'passed' : ''}">
        <div class="quiz-medal" aria-hidden="true">🛡️</div>
        <h3>You got ${score} / ${total}!</h3>
        ${passed
          ? `<p class="quiz-badge-line">You won the <strong>🛡️ Safe Filter Badge</strong>!</p><p>You know which sites are safe. Great defending!</p>`
          : `<p>Good try! Get ${FILTER_PASS_SCORE} or more to win the <strong>🛡️ Safe Filter Badge</strong>.</p><p>Tap harmful sites. Let safe sites pass. Play again!</p>`}
        <p class="wf-tip">💡 A filter helps, but it is not perfect. Feel unsafe? Leave the site and tell an adult.</p>
        <div class="quiz-actions center">
          <button type="button" class="btn btn-soft" data-wf="again">Play Again</button>
          <button type="button" class="btn btn-primary" data-wf="close">Back to Island</button>
        </div>
      </div>`;
    if (passed) { chime('good'); onBadge?.(score); }
    body.querySelector(`[data-wf="${passed ? 'close' : 'again'}"]`).focus({ preventScroll: true });
  }

  root.addEventListener('click', event => {
    const action = event.target.closest('[data-wf]')?.dataset.wf;
    if (action === 'close') api.close();
    else if (action === 'start' || action === 'again') start();
  });

  const api = {
    get isOpen() { return open; },
    get score() { return score; },
    open() {
      lastFocus = document.activeElement;
      open = true; root.classList.add('open'); root.removeAttribute('aria-hidden');
      renderIntro();
    },
    start,
    close() {
      if (!open) return;
      open = false; stopLoop();
      root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
      lastFocus?.focus?.({ preventScroll: true });
      onClose?.();
    }
  };
  return api;
}
