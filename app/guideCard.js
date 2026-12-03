import { SAFETY_GUIDE, ISLANDS, TAGS } from './safetyData.js';
import { getRuleCardMeta } from './ruleCardMeta.js';
import { sfx } from './audioSystem.js';

// Anti speed-click: a new rule only counts after 5 s of reading + one reflection answer.
const READ_SECONDS = 5;
// The 5 reflection choices. Two different ones are drawn at random each time,
// so even when "Disagree" shows up there is always one passing choice next to it.
const REFLECTIONS = [
  { id: 'strong', label: '🤩 Strongly Agree', pass: true },
  { id: 'agree', label: '👍 Agree', pass: true },
  { id: 'okay', label: '🙂 Okay', pass: true },
  { id: 'soso', label: '🤔 So-so', pass: true },
  { id: 'disagree', label: '🙅 Disagree', pass: false }
];
// Fisher–Yates shuffle, then the first two: random choices and random left/right order.
function pickTwo() {
  const pool = [...REFLECTIONS];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, 2);
}

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Splits "Mask Tree (Fake Online Identities)" into title and subtitle.
function splitName(name) {
  const match = /^(.*?)\s*\((.*)\)\s*$/.exec(name);
  return match ? { title: match[1], subtitle: match[2] } : { title: name, subtitle: '' };
}

// onRead(id): called once the player has read a new rule and picked a passing reflection.
// It must count the rule and return how many rules are still left.
export function createGuideCard(root, { onClose, onNext, onRead, onQuiz, onSorter, onNews, onPost, onFilter, onCopycat, onPosture, onDetox } = {}) {
  let open = false;
  // Reading state of the open card: 'reading' (countdown), 'reflect' (2 choices) or 'read'.
  let reading = null; // { id, state, timer, choices }

  const readBox = () => root.querySelector('.rule-read');
  const nextBtn = () => root.querySelector('[data-action="next"]');
  const locked = () => reading?.state === 'reading' || reading?.state === 'reflect';
  function stopTimer() { if (reading?.timer) { clearInterval(reading.timer); reading.timer = 0; } }
  function setNextLocked(on) {
    const btn = nextBtn(); if (!btn) return;
    btn.disabled = on; btn.setAttribute('aria-disabled', String(on));
    btn.title = on ? 'Read the rule first' : '';
  }
  function renderRead(text = '✅ Read') {
    const box = readBox(); if (!box) return;
    box.className = 'rule-read is-read';
    box.innerHTML = `<span class="rule-read-done">${escapeHTML(text)}</span>`;
  }
  // 5 s countdown. Closing the card stops it; opening the card again starts over at 5.
  function startCountdown(message = '') {
    stopTimer();
    reading.state = 'reading'; setNextLocked(true);
    let left = READ_SECONDS;
    const paint = () => {
      const box = readBox(); if (!box) return;
      box.className = 'rule-read is-reading';
      box.innerHTML = `${message ? `<p class="rule-read-msg">${escapeHTML(message)}</p>` : ''}
        <p class="rule-read-timer"><span aria-hidden="true">📖</span> Reading... <b>${left}s</b></p>
        <span class="rule-read-bar" aria-hidden="true"><i style="width:${(READ_SECONDS - left) / READ_SECONDS * 100}%"></i></span>`;
    };
    paint();
    reading.timer = setInterval(() => {
      left -= 1;
      if (left <= 0) { stopTimer(); showChoices(); } else paint();
    }, 1000);
  }
  function showChoices() {
    reading.state = 'reflect';
    reading.choices = pickTwo();
    const box = readBox(); if (!box) return;
    box.className = 'rule-read is-reflect';
    box.innerHTML = `<p class="rule-read-ask">How do you feel about this rule?</p>
      <div class="rule-reflect">${reading.choices.map(c =>
        `<button type="button" class="btn btn-reflect" data-action="reflect" data-choice="${c.id}">${escapeHTML(c.label)}</button>`).join('')}</div>`;
  }
  function reflect(choiceId) {
    if (reading?.state !== 'reflect') return;
    const choice = reading.choices?.find(c => c.id === choiceId);
    if (!choice) return;
    if (!choice.pass) {
      // Disagree: not counted. Soft "uh-oh", a friendly hint, and a fresh 5 s read.
      sfx.oops();
      startCountdown("Hmm, let's read this rule again carefully! 📖");
      return;
    }
    sfx.success();
    reading.state = 'read';
    const remaining = onRead?.(reading.id); // counts the rule (+10 pts) and starts a cloud sync
    renderRead('✅ Read · +10 pts');
    if (remaining === 0) nextBtn()?.remove(); // that was the last rule
    else setNextLocked(false);
  }

  root.addEventListener('click', event => {
    const target = event.target.closest('[data-action]');
    const action = target?.dataset.action;
    if (action === 'close') close();
    if (action === 'reflect') reflect(target.dataset.choice);
    if (action === 'next' && !locked()) onNext?.();
    if (action === 'quiz') onQuiz?.();
    if (action === 'sorter') onSorter?.();
    if (action === 'news') onNews?.();
    if (action === 'post') onPost?.();
    if (action === 'filter') onFilter?.();
    if (action === 'copycat') onCopycat?.();
    if (action === 'posture') onPosture?.();
    if (action === 'detox') onDetox?.();
  });

  function close() {
    stopTimer();
    if (!open) return;
    open = false; root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    onClose?.();
  }

  return {
    get isOpen() { return open; },
    show(landmark, { isNew = false, remaining = 0, quiz = false, sorter = false, news = false, post = false, filter = false, copycat = false, posture = false, detox = false } = {}) {
      const data = landmark.userData;
      const guide = SAFETY_GUIDE[data.id];
      const island = ISLANDS[guide?.islandId] ?? null;
      const tag = TAGS[data.type] ?? TAGS.landmark;
      const { title, subtitle } = splitName(data.name);
      const meta = getRuleCardMeta(data.id);
      const group = island?.group ?? 'none';
      // isNew = not in the progress yet: Next stays locked until the rule is read and reflected on.
      // Already read (review mode): no countdown, no reflection, Next is free.
      stopTimer();
      reading = { id: data.id, state: isNew ? 'reading' : 'read', timer: 0, choices: null };
      const showNext = isNew || remaining > 0;
      root.innerHTML = `
        <article class="guide-card rule-card rule-${group}${isNew ? ' is-new' : ''}" role="dialog" aria-labelledby="guide-title">
          <button type="button" class="icon-btn guide-close" data-action="close" aria-label="Close Safety Guide">×</button>
          <div class="guide-tags">
            <span class="tag ${tag.className}">${tag.label}</span>
            ${isNew ? '<span class="tag tag-new">New rule!</span>' : ''}
          </div>
          <!-- Layer 1: big icon + landmark name -->
          <header class="rule-head">
            <span class="rule-icon" aria-hidden="true">${escapeHTML(meta.icon)}</span>
            <div class="rule-head-text">
              <p class="guide-kicker">Safety Guide</p>
              <h2 id="guide-title">${escapeHTML(title)}</h2>
              ${subtitle ? `<p class="guide-subtitle">${escapeHTML(subtitle)}</p>` : ''}
            </div>
          </header>
          <p class="guide-island"><i style="background:${island?.color ?? '#b9c7c5'}"></i>${escapeHTML(data.island)}</p>
          <!-- Layer 2: keyword pills -->
          ${meta.keywords.length ? `<ul class="rule-keywords" aria-label="Keywords">${meta.keywords.map(k => `<li>${escapeHTML(k)}</li>`).join('')}</ul>` : ''}
          <!-- Layer 3: one short takeaway -->
          ${meta.summary ? `<p class="rule-takeaway"><span aria-hidden="true">💡</span><strong>${escapeHTML(meta.summary)}</strong></p>` : ''}
          <!-- Layer 4: the full original rule text, unchanged -->
          ${guide ? `
          <section class="rule-full" aria-label="Full rule">
            <p class="rule-full-label">Full Rule</p>
            ${guide.headline ? `<h3 class="guide-headline">${escapeHTML(guide.headline)}</h3>` : ''}
            <ul class="guide-points">${guide.points.map(p => `<li>${escapeHTML(p)}</li>`).join('')}</ul>
            <p class="guide-remember"><strong>Remember:</strong> ${escapeHTML(guide.remember)}</p>
          </section>` : ''}
          <div class="rule-footer">
          <div class="rule-read" role="status" aria-live="polite"></div>
          <div class="guide-actions">
            <button type="button" class="btn btn-soft" data-action="close">Got it!</button>
            ${showNext ? `<button type="button" class="btn btn-primary" data-action="next">Next rule <span aria-hidden="true">▸</span></button>` : ''}
          </div>
          ${quiz ? `<button type="button" class="btn btn-quiz" data-action="quiz"><span aria-hidden="true">🎮</span> Play "Trap or Safe?" Quiz</button>` : ''}
          ${sorter ? `<button type="button" class="btn btn-quiz btn-sorter" data-action="sorter"><span aria-hidden="true">🎮</span> Play "Vault or Campfire?"</button>` : ''}
          ${news ? `<button type="button" class="btn btn-quiz btn-news" data-action="news"><span aria-hidden="true">🎮</span> Play "Real, Fake, or Ad?"</button>` : ''}
          ${post ? `<button type="button" class="btn btn-quiz btn-post" data-action="post"><span aria-hidden="true">🎮</span> Play "Post It or Pause It?"</button>` : ''}
          ${filter ? `<button type="button" class="btn btn-quiz btn-filter" data-action="filter"><span aria-hidden="true">🛡️</span> Play "Web Filter Defender"</button>` : ''}
          ${copycat ? `<button type="button" class="btn btn-quiz btn-copycat" data-action="copycat"><span aria-hidden="true">©️</span> Play "Spot the Copycat!"</button>` : ''}
          ${posture ? `<button type="button" class="btn btn-quiz btn-posture" data-action="posture"><span aria-hidden="true">🪑</span> Play "Desk &amp; Posture Fixer"</button>` : ''}
          ${detox ? `<button type="button" class="btn btn-quiz btn-detox" data-action="detox"><span aria-hidden="true">🌿</span> Play "Detox Match!"</button>` : ''}
          </div>
        </article>`;
      open = true; root.classList.add('open'); root.removeAttribute('aria-hidden');
      root.scrollTop = 0;
      if (isNew) startCountdown(); else renderRead();
    },
    close
  };
}
