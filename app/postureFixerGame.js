// "Desk & Posture Fixer" — tap 5 glowing bad-habit spots to fix a student's desk (CEFR A1–A2 English).
// Entry point: the Posture Chair Sculpture guide card on Body & Rest Isle.
// The landmark is found at runtime by its id (see main.js), so the sign follows the island data.

export const POSTURE_TITLE = 'Desk & Posture Fixer';
export const POSTURE_LANDMARK_ID = 'wellbeing-posture-chair';
export const POSTURE_LANDMARK_NAME = 'Posture Chair Sculpture';

export const POSTURE_HABITS = Object.freeze([
  { id: 'back', icon: '🧍', label: 'Slouched Back', fixedLabel: 'Straight Back',
    feedback: 'Great! Sit up straight with feet flat to protect your back.' },
  { id: 'screen', icon: '🖥️', label: 'Low Screen', fixedLabel: 'Eye-Level Screen',
    feedback: 'Nice! Keep the screen at eye level so you don\'t bend your neck.' },
  { id: 'wrists', icon: '✋', label: 'Bent Wrists', fixedLabel: 'Straight Wrists',
    feedback: 'Awesome! Keep your wrists straight to prevent body strain.' },
  { id: 'eyes', icon: '👀', label: 'Tired Eyes — 2 hrs', fixedLabel: '20-20 Eye Break',
    feedback: 'Smart! Every 20 minutes, look far away for 20 seconds and blink!' },
  { id: 'phone', icon: '📱', label: 'Late Night Phone — 11:30 PM', fixedLabel: 'Phone Off, Sleep Well',
    feedback: 'Sweet dreams! Turn off screens at least 1 hour before bed.' }
]);
export const POSTURE_TOTAL = POSTURE_HABITS.length;

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let audioCtx = null;
function chime(good) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = good ? [523.25, 659.25, 783.99] : [440, 392];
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

// ---------- The cartoon (SVG, 400 x 300). Every part is drawn from the current "fixed" set. ----------
const VB = { w: 400, h: 300 };
function geometry(fixed) {
  const straight = fixed.has('back');
  const hip = straight ? [118, 192] : [132, 194];
  const shoulder = straight ? [122, 124] : [152, 138];
  const head = straight ? [128, 101] : [178, 130];
  const high = fixed.has('screen');
  return {
    straight, hip, shoulder, head, high,
    spineCtrl: straight ? [116, 158] : [106, 168],
    screen: high ? { x: 288, y: 78, w: 68, h: 56 } : { x: 292, y: 126, w: 60, h: 38 },
    eye: [head[0] + 10, head[1] - 3]
  };
}
// Where each tappable spot sits (viewBox units). They move with the drawing and
// step a little to the side once fixed, so the healthy picture stays easy to see.
function spotPositions(fixed) {
  const g = geometry(fixed), s = g.screen;
  return {
    back: [108, 160],
    screen: fixed.has('screen') ? [s.x + s.w, s.y + 4] : [s.x + s.w / 2, s.y + s.h / 2],
    wrists: fixed.has('wrists') ? [240, 148] : [232, 160],
    eyes: [g.eye[0] + 16, g.eye[1] - 20],
    phone: fixed.has('phone') ? [390, 132] : [370, 118]
  };
}

function sceneSVG(fixed) {
  const g = geometry(fixed);
  const [hx, hy] = g.head, [sx, sy] = g.shoulder, [px, py] = g.hip;
  const eyesOk = fixed.has('eyes'), wristsOk = fixed.has('wrists'), phoneOff = fixed.has('phone');
  const s = g.screen;
  // Arms: straight forearm (90°) or a bent, strained wrist.
  const arm = wristsOk
    ? `<path d="M${sx} ${sy} L${sx + 6} 163 L230 163" class="pf-arm"/><ellipse cx="238" cy="162" rx="8" ry="4.5" class="pf-skin"/>`
    : `<path d="M${sx} ${sy} L${sx + 10} 182 L216 176 L226 158" class="pf-arm"/><ellipse cx="232" cy="164" rx="7" ry="4.5" transform="rotate(55 232 164)" class="pf-skin pf-strain"/>`;
  const legs = g.straight
    ? `<path d="M${px} ${py} L182 196 L184 262" class="pf-leg"/><path d="M182 263 L208 263" class="pf-shoe"/>`
    : `<path d="M${px} ${py} L186 202 L198 248" class="pf-leg"/><path d="M196 250 L210 258" class="pf-shoe"/>`;
  const eye = eyesOk
    ? `<circle cx="${g.eye[0]}" cy="${g.eye[1]}" r="4.2" fill="#fff"/><circle cx="${g.eye[0] + 1.2}" cy="${g.eye[1]}" r="2.4" fill="#3b2a20"/><circle cx="${g.eye[0] + 2}" cy="${g.eye[1] - 1.2}" r=".9" fill="#fff"/>`
    : `<path d="M${g.eye[0] - 4} ${g.eye[1]} q4 3 8 0" class="pf-tired"/><path d="M${g.eye[0] - 4} ${g.eye[1] + 4} q4 2 8 0" class="pf-bags"/>`;
  const mouth = eyesOk && g.straight
    ? `<path d="M${hx + 6} ${hy + 8} q5 4 9 0" class="pf-mouth"/>`
    : `<path d="M${hx + 7} ${hy + 10} q4 -3 8 0" class="pf-mouth"/>`;
  const windowView = eyesOk
    ? `<rect x="22" y="32" width="64" height="66" rx="4" fill="#bfe6f7"/>
       <path d="M22 84 Q40 62 56 78 Q70 64 86 80 L86 98 L22 98Z" fill="#8fd08a"/>
       <circle cx="72" cy="46" r="7" fill="#ffd772"/>
       <g class="pf-pop"><rect x="30" y="104" width="50" height="18" rx="9" fill="#5fb886"/><text x="55" y="117" class="pf-chip">👀 20-20</text></g>`
    : `<rect x="22" y="32" width="64" height="66" rx="4" fill="#9fb2c2"/>
       <path d="M22 32 h30 v66 h-30z M56 32 h30 v66 h-30z" fill="#c9a4c9" opacity=".9"/>`;
  const phone = phoneOff
    ? `<rect x="354" y="164" width="30" height="6" rx="2" fill="#4a3d36"/><text x="369" y="158" class="pf-small">OFF</text>`
    : `<rect x="361" y="134" width="18" height="32" rx="3" fill="#2b2b38"/><rect x="363" y="137" width="14" height="25" rx="2" class="pf-glow-phone"/>
       <circle cx="370" cy="150" r="20" class="pf-glow-ring"/>`;
  const night = phoneOff
    ? `<g class="pf-pop"><path d="M342 28 a16 16 0 1 0 18 22 a12 12 0 1 1 -18 -22z" fill="#ffd772"/><text x="372" y="40" class="pf-zzz">Zzz</text></g>`
    : '';
  return `
  <svg class="pf-svg" viewBox="0 0 ${VB.w} ${VB.h}" role="img" aria-label="A student at a computer desk at night">
    <rect width="400" height="266" fill="${phoneOff ? '#dcd6f0' : '#f6ead2'}"/>
    <rect y="266" width="400" height="34" fill="#d8b98c"/>
    <rect x="16" y="26" width="76" height="78" rx="6" fill="#fff"/>${windowView}
    <g><circle cx="200" cy="44" r="18" fill="#fff" stroke="#c98d4b" stroke-width="3"/>
      <path d="M200 44 L200 32 M200 44 L193 50" stroke="#5a4636" stroke-width="2.5" stroke-linecap="round"/>
      <text x="200" y="76" class="pf-small">11:30 PM</text></g>
    ${night}
    <!-- chair -->
    <rect x="84" y="118" width="11" height="80" rx="5" fill="#3fa69a"/>
    <rect x="84" y="195" width="82" height="11" rx="5" fill="#3fa69a"/>
    <rect x="121" y="206" width="8" height="48" fill="#8a7563"/>
    <path d="M100 262 L150 262" stroke="#8a7563" stroke-width="7" stroke-linecap="round"/>
    <!-- desk -->
    <rect x="205" y="170" width="186" height="9" rx="3" fill="#c98d4b"/>
    <rect x="214" y="179" width="8" height="87" fill="#a8733c"/><rect x="376" y="179" width="8" height="87" fill="#a8733c"/>
    <rect x="222" y="164" width="44" height="6" rx="2" fill="#5a4636"/>
    <!-- monitor -->
    ${g.high ? `<rect x="290" y="158" width="66" height="12" rx="2" fill="#e57b74"/><rect x="294" y="146" width="60" height="12" rx="2" fill="#78bde8"/>
      <rect x="318" y="134" width="10" height="12" fill="#5a4636"/>`
      : `<rect x="318" y="164" width="10" height="6" fill="#5a4636"/>`}
    <rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="4" fill="#3b3245"/>
    <rect x="${s.x + 4}" y="${s.y + 4}" width="${s.w - 8}" height="${s.h - 8}" rx="2" fill="#8fd3f5"/>
    ${phone}
    <!-- student -->
    ${legs}
    <path d="M${px} ${py} Q${g.spineCtrl[0]} ${g.spineCtrl[1]} ${sx} ${sy}" class="pf-torso${g.straight ? '' : ' pf-strain-line'}"/>
    <line x1="${sx}" y1="${sy}" x2="${hx - 2}" y2="${hy + 12}" class="pf-neck"/>
    <circle cx="${hx}" cy="${hy}" r="19" class="pf-skin"/>
    <path d="M${hx - 19} ${hy - 2} A19 19 0 0 1 ${hx + 12} ${hy - 15} Q${hx} ${hy - 6} ${hx - 6} ${hy + 4} Z" fill="#5a3a2a"/>
    ${eye}${mouth}
    ${arm}
    ${!eyesOk ? `<g><rect x="${hx - 52}" y="${hy - 44}" width="46" height="18" rx="9" fill="#e57b74"/><text x="${hx - 29}" y="${hy - 31}" class="pf-chip">😵 2 hrs</text></g>` : ''}
  </svg>`;
}

export function createPostureFixerGame(root, { onBadge, onClose } = {}) {
  let open = false, lastFocus = null, fixed = new Set(), awarded = false, lastId = null;

  root.innerHTML = `
    <div class="quiz-backdrop" data-pf="close"></div>
    <section class="quiz-window pf-window" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="pf-title">
      <header class="quiz-head">
        <span class="quiz-icon" aria-hidden="true">🪑</span>
        <div><p class="quiz-kicker">Posture Chair Sculpture</p><h2 id="pf-title">${POSTURE_TITLE} <span>Fix the desk</span></h2></div>
        <button type="button" class="icon-btn" data-pf="close" aria-label="Close game">×</button>
      </header>
      <div class="quiz-body pf-body"></div>
    </section>`;
  const body = root.querySelector('.pf-body');

  function render(enter = false) {
    const pos = spotPositions(fixed);
    const last = POSTURE_HABITS.find(h => h.id === lastId);
    const done = fixed.size === POSTURE_TOTAL;
    body.innerHTML = `
      <div class="quiz-progress">
        <span>Tap the 5 glowing spots!</span>
        <span class="sorter-score">💪 ${fixed.size} / ${POSTURE_TOTAL}</span>
      </div>
      <div class="pf-stage${enter ? ' enter' : ''}">
        ${sceneSVG(fixed)}
        ${POSTURE_HABITS.map((h, i) => {
          const ok = fixed.has(h.id), [x, y] = pos[h.id];
          return `<button type="button" class="pf-spot${ok ? ' fixed' : ''}${h.id === lastId ? ' just-fixed' : ''}" data-habit="${h.id}"
            style="left:${x / VB.w * 100}%;top:${y / VB.h * 100}%"
            aria-label="${escapeHTML(ok ? `Fixed: ${h.fixedLabel}` : `Fix: ${h.label}`)}" ${ok ? 'aria-disabled="true"' : ''}>
            <span aria-hidden="true">${ok ? '✓' : i + 1}</span></button>`;
        }).join('')}
      </div>
      <ul class="pf-list" role="list">
        ${POSTURE_HABITS.map((h, i) => `<li class="${fixed.has(h.id) ? 'fixed' : ''}"><b aria-hidden="true">${fixed.has(h.id) ? '✓' : i + 1}</b>
          <span aria-hidden="true">${h.icon}</span> ${escapeHTML(fixed.has(h.id) ? h.fixedLabel : h.label)}</li>`).join('')}
      </ul>
      <div class="pf-feedback ${last ? 'good' : ''}" aria-live="polite">
        ${last ? `<strong>${last.icon} Fixed! ✓</strong><p>${escapeHTML(last.feedback)}</p>` : '<p>Find the orange spots. Tap each one to make a healthy habit!</p>'}
      </div>
      ${done ? `<div class="quiz-actions center"><button type="button" class="btn btn-primary" data-pf="result">See my result <span aria-hidden="true">▸</span></button></div>` : ''}`;
    if (done) { const btn = body.querySelector('[data-pf="result"]'); btn.focus({ preventScroll: true }); btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  function fix(id) {
    if (!POSTURE_HABITS.some(h => h.id === id) || fixed.has(id)) return;
    fixed.add(id); lastId = id; chime(true); render();
  }

  function renderResult() {
    const passed = fixed.size >= POSTURE_TOTAL;
    body.innerHTML = `
      <div class="quiz-result ${passed ? 'passed' : ''}">
        <div class="quiz-medal" aria-hidden="true">💪</div>
        <h3>You fixed ${fixed.size} / ${POSTURE_TOTAL}!</h3>
        <p class="quiz-badge-line">You won the <strong>💪 Healthy Body Badge</strong>!</p>
        <p>Sit straight. Screen at eye level. Straight wrists. Rest your eyes. Screens off before bed!</p>
        <div class="quiz-actions center">
          <button type="button" class="btn btn-soft" data-pf="again">Play Again</button>
          <button type="button" class="btn btn-primary" data-pf="close">Back to Island</button>
        </div>
      </div>`;
    if (passed && !awarded) { awarded = true; chime(true); onBadge?.(fixed.size); }
    body.querySelector('[data-pf="close"]').focus({ preventScroll: true });
  }

  function start() { fixed = new Set(); awarded = false; lastId = null; render(true); }

  root.addEventListener('click', event => {
    const habit = event.target.closest('[data-habit]')?.dataset.habit;
    if (habit) { fix(habit); return; }
    const action = event.target.closest('[data-pf]')?.dataset.pf;
    if (action === 'close') api.close();
    else if (action === 'again') start();
    else if (action === 'result') renderResult();
  });

  const api = {
    get isOpen() { return open; },
    get fixed() { return fixed.size; },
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
