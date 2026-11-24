// "Spot the Copycat!" — find the copyright & rule mistakes on two pretend pages (CEFR A1–A2 English).
// Entry point: the Citation Library guide card on Copyright Isle.
// The landmark is found at runtime by its gameSlot (see main.js), not by a fixed position.

export const COPYCAT_TITLE = 'Spot the Copycat!';
export const COPYCAT_GAME_SLOT = 'digital-rights-citation';

const SAFE_TEXT = 'This part is safe and legal! Keep looking.';

// Each stage: 3 mistakes (bad: true) + 1 safe part. `fixed` replaces the text after a find.
export const COPYCAT_STAGES = Object.freeze([
  {
    id: 'report', kind: 'report', title: 'My Ocean Report', label: 'Student homework page',
    spots: [
      { id: 'copy', bad: true, area: 'text',
        body: '"Sea turtles live in warm oceans all over the world."',
        text: 'Copied word-for-word from OceanWiki (No author name)',
        fixed: 'Cited with permission: "Source: OceanWiki"',
        feedback: 'Good eye! Never copy and paste. Always get permission and credit the author!' },
      { id: 'art', bad: true, area: 'art',
        text: 'My Drawing!', sign: '© Art by Amy Lin',
        fixed: 'Art by Amy Lin (Used with permission)',
        feedback: 'Caught it! Calling someone else\'s work your own breaks copyright law.' },
      { id: 'idea', bad: false, area: 'idea',
        text: 'My Own Idea: "I love sea turtles because they swim fast."',
        safe: 'This part is safe and legal! Keep looking. This is your own idea, so it is OK!' },
      { id: 'rumor', bad: true, area: 'comment',
        text: 'Rumor: Jake cheated on the test! Share this!',
        fixed: '[Deleted! Never spread false rumors.]',
        feedback: 'Great job! Spreading false rumors to hurt someone is defamation and illegal.' }
    ]
  },
  {
    id: 'downloads', kind: 'site', title: 'SuperFun Downloads', label: 'Download website',
    spots: [
      { id: 'movie', bad: true, area: 'hero',
        text: 'Download NEW Hit Movie — 100% FREE!',
        fixed: 'Watch on Official Paid Streaming App',
        feedback: 'Smart! Free copyrighted movies are illegal and often hide viruses!' },
      { id: 'crack', bad: true, area: 'button',
        text: 'Get Paid Game for Free (Cracked.exe)',
        fixed: '[Blocked: Illegal Pirated Software]',
        feedback: 'Nice catch! Pirated software is a cybercrime and brings bad viruses.' },
      { id: 'music', bad: false, area: 'store',
        text: 'Official Music Store — Buy Song ($1.99)',
        safe: 'This part is safe and legal! Keep looking. Paying on an official store is safe.' },
      { id: 'ebook', bad: true, area: 'banner',
        text: 'Upload & Share Your Friend\'s Paid E-Book Here!',
        fixed: '[Removed: Respect Copyright]',
        feedback: 'Right! Sharing copyrighted files without permission is stealing.' }
    ]
  }
]);

export const COPYCAT_TOTAL = COPYCAT_STAGES.reduce((n, s) => n + s.spots.filter(p => p.bad).length, 0);

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let audioCtx = null;
function chime(good) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = good ? [523.25, 783.99, 1046.5] : [440, 392];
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

export function createCopycatGame(root, { onBadge, onClose } = {}) {
  let open = false, lastFocus = null, stageIndex = 0, found = new Set(), awarded = false;

  root.innerHTML = `
    <div class="quiz-backdrop" data-cc="close"></div>
    <section class="quiz-window cc-window" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="cc-title">
      <header class="quiz-head">
        <span class="quiz-icon" aria-hidden="true">©️</span>
        <div><p class="quiz-kicker">Citation Library</p><h2 id="cc-title">${COPYCAT_TITLE} <span>Find the mistakes</span></h2></div>
        <button type="button" class="icon-btn" data-cc="close" aria-label="Close game">×</button>
      </header>
      <div class="quiz-body cc-body"></div>
    </section>`;
  const body = root.querySelector('.cc-body');

  const stage = () => COPYCAT_STAGES[stageIndex];
  const key = (s, p) => `${s.id}:${p.id}`;
  const foundIn = s => s.spots.filter(p => p.bad && found.has(key(s, p))).length;
  const badIn = s => s.spots.filter(p => p.bad).length;

  // One clickable area. Found mistakes show their fixed, legal version.
  function spotHTML(s, p) {
    const done = found.has(key(s, p));
    const cls = `cc-spot cc-${p.area}${done ? ' fixed' : ''}`;
    const aria = done ? `Fixed: ${p.fixed}` : p.text;
    let inner;
    if (p.area === 'text') {
      inner = `<span class="cc-quote">${escapeHTML(p.body)}</span>
        <span class="cc-note">${escapeHTML(done ? p.fixed : p.text)}</span>`;
    } else if (p.area === 'art') {
      inner = `<span class="cc-art-pic">🐢<i aria-hidden="true">🌊</i>${done ? '' : `<span class="cc-art-sign">${escapeHTML(p.sign)}</span>`}</span>
        <span class="cc-art-cap">${escapeHTML(done ? p.fixed : p.text)}</span>`;
    } else if (p.area === 'comment') {
      inner = `<span class="cc-avatar" aria-hidden="true">${done ? '🧹' : '😈'}</span><span>${escapeHTML(done ? p.fixed : p.text)}</span>`;
    } else {
      inner = `<span>${escapeHTML(done ? p.fixed : p.text)}</span>`;
    }
    return `<button type="button" class="${cls}" data-spot="${p.id}" aria-label="${escapeHTML(aria)}" ${done ? 'aria-disabled="true"' : ''}>${inner}
      ${done ? '<span class="cc-check" aria-hidden="true">✓</span>' : ''}</button>`;
  }

  function pageHTML(s) {
    const spot = id => spotHTML(s, s.spots.find(p => p.id === id));
    if (s.kind === 'report') {
      return `
        <article class="cc-page cc-report">
          <div class="cc-browser" aria-hidden="true"><i></i><i></i><i></i><span>school-homework.edu / ocean-report</span></div>
          <div class="cc-doc">
            <header class="cc-doc-head"><h3>🌊 ${escapeHTML(s.title)}</h3><small>By Emily Wang · Class 7B</small></header>
            <div class="cc-doc-grid">
              <div class="cc-doc-col">${spot('copy')}${spot('idea')}</div>
              ${spot('art')}
            </div>
            <div class="cc-comments"><p class="cc-comments-title">💬 Comments (1)</p>${spot('rumor')}</div>
          </div>
        </article>`;
    }
    return `
      <article class="cc-page cc-site">
        <div class="cc-browser" aria-hidden="true"><i></i><i></i><i></i><span>superfun-downloads.net</span></div>
        <div class="cc-site-body">
          <header class="cc-site-head"><strong>⬇️ ${escapeHTML(s.title)}</strong><span aria-hidden="true">🔥 Hot · 🎮 Games · 🎵 Music</span></header>
          ${spot('movie')}
          <div class="cc-site-row">${spot('crack')}${spot('music')}</div>
          ${spot('ebook')}
        </div>
      </article>`;
  }

  function renderStage(message = null) {
    const s = stage();
    const total = found.size;
    const stageDone = foundIn(s) === badIn(s);
    body.innerHTML = `
      <div class="quiz-progress">
        <span>Stage ${stageIndex + 1} / ${COPYCAT_STAGES.length} · ${escapeHTML(s.label)}</span>
        <span class="sorter-score">🔎 ${total} / ${COPYCAT_TOTAL}</span>
      </div>
      <p class="quiz-ask">Find <b>${badIn(s)} copycat or illegal mistakes</b> on this page. Tap them!
        <span class="cc-left">Found: ${foundIn(s)} / ${badIn(s)}</span></p>
      <div class="cc-stage">${pageHTML(s)}</div>
      <div class="cc-feedback ${message?.kind ?? ''}" aria-live="polite">${message ? `<strong>${escapeHTML(message.title)}</strong><p>${escapeHTML(message.text)}</p>` : '<p>Look closely at every part of the page.</p>'}</div>
      ${stageDone ? `<div class="quiz-actions center"><button type="button" class="btn btn-primary" data-cc="next">${stageIndex < COPYCAT_STAGES.length - 1 ? 'Next Stage' : 'See my result'} <span aria-hidden="true">▸</span></button></div>` : ''}`;
    if (stageDone) body.querySelector('[data-cc="next"]').focus({ preventScroll: true });
  }

  function tapSpot(id) {
    const s = stage(), p = s.spots.find(x => x.id === id);
    if (!p || found.has(key(s, p))) return;
    if (p.bad) {
      found.add(key(s, p)); chime(true);
      renderStage({ kind: 'good', title: 'Fixed! ✓', text: p.feedback });
      body.querySelector(`[data-spot="${id}"]`)?.classList.add('just-fixed');
    } else {
      chime(false);
      renderStage({ kind: 'gentle', title: 'Safe part 👍', text: p.safe ?? SAFE_TEXT });
      const el = body.querySelector(`[data-spot="${id}"]`);
      el?.classList.add('safe-tap');
    }
  }

  function renderResult() {
    const passed = found.size >= COPYCAT_TOTAL;
    body.innerHTML = `
      <div class="quiz-result ${passed ? 'passed' : ''}">
        <div class="quiz-medal" aria-hidden="true">©️</div>
        <h3>You found ${found.size} / ${COPYCAT_TOTAL}!</h3>
        <p class="quiz-badge-line">You won the <strong>©️ Copyright Hero Badge</strong>!</p>
        <p>Make your own work. Credit the creator. Use legal sites. Never spread rumors!</p>
        <div class="quiz-actions center">
          <button type="button" class="btn btn-soft" data-cc="again">Play Again</button>
          <button type="button" class="btn btn-primary" data-cc="close">Back to Island</button>
        </div>
      </div>`;
    if (passed && !awarded) { awarded = true; chime(true); onBadge?.(found.size); }
    body.querySelector('[data-cc="close"]').focus({ preventScroll: true });
  }

  function start() { stageIndex = 0; found = new Set(); awarded = false; renderStage(); }

  root.addEventListener('click', event => {
    const spot = event.target.closest('[data-spot]')?.dataset.spot;
    if (spot) { tapSpot(spot); return; }
    const action = event.target.closest('[data-cc]')?.dataset.cc;
    if (action === 'close') api.close();
    else if (action === 'again') start();
    else if (action === 'next') {
      if (stageIndex < COPYCAT_STAGES.length - 1) { stageIndex++; renderStage(); body.closest('.quiz-window').scrollTop = 0; }
      else renderResult();
    }
  });

  const api = {
    get isOpen() { return open; },
    get found() { return found.size; },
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
