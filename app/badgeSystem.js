// Digital Citizen Badge Book: 12 badge slots + a certificate row.
// Progress is saved in localStorage, so badges stay after a reload.
//
// To add a new badge later: change one entry below (status 'active'),
// then call badges.unlock(id) or badges.addProgress(id) from your game.
import { sfx } from './audioSystem.js';

export const BADGES = [
  { id: 'cyber_quiz', icon: '🛡', title: 'Cyber Safety Badge', status: 'active',
    tooltip: 'Play the Mailbox Quiz (4+ correct)' },
  { id: 'privacy_sorter', icon: '🔐', title: 'Privacy Keeper Badge', status: 'active',
    tooltip: 'Play the Vault Sorter (8+ correct)' },
  { id: 'stranger_blocker', icon: '🚫', title: 'Stranger Blocker Badge', status: 'active', goal: 2,
    tooltip: 'Handle 2 Stranger chats safely' },
  { id: 'social_factcheck', icon: '🔍', title: 'Fact-Checker Badge', status: 'active',
    tooltip: 'Play the News Lab game (4+ correct)' },
  { id: 'social_poster', icon: '⭐', title: 'Smart Poster Badge', status: 'active',
    tooltip: 'Play the Pause Gate game (6+ correct)' },
  { id: 'social_gamer', icon: '🎮', title: 'Fair Play Badge', status: 'active', goal: 2,
    tooltip: 'Handle 2 Glitchy Gamer chats safely' },
  { id: 'rights_filter', icon: '🛡️', title: 'Safe Filter Badge', status: 'active',
    tooltip: 'Defend the Web Filter Dome' },
  { id: 'rights_copyright', icon: '©️', title: 'Copyright Hero Badge', status: 'active',
    tooltip: 'Spot all copycat & illegal mistakes' },
  { id: 'rights_kind_speech', icon: '👑', title: 'Kind Speech Badge', status: 'active', goal: 2,
    tooltip: 'Turn the Rude Witch into a Princess twice' },
  { id: 'wellbeing_body', icon: '💪', title: 'Healthy Body Badge', status: 'active',
    tooltip: 'Fix all 5 unhealthy screen habits' },
  { id: 'wellbeing_detox', icon: '🌿', title: 'Mind & Detox Badge', status: 'active',
    tooltip: 'Match all 8 digital wellbeing tips' },
  { id: 'wellbeing_master', icon: '☀️', title: 'Wellbeing Master Badge', status: 'active', goal: 2,
    tooltip: 'Help the Screen Zombie become a Sunny Kid twice' }
];

export const CERTIFICATE = { icon: '🏆', title: 'Excellent Digital Citizen Certificate' };

const STORE_KEY = 'island-kingdom:badges:v1';
// Badges won before the Badge Book existed are carried over.
const OLD_KEYS = {
  cyber_quiz: 'cyber-safety-archipelago:quiz-badge:v1',
  privacy_sorter: 'cyber-safety-archipelago:privacy-badge:v1'
};

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function createBadgeSystem({ root, button, toast, onChange, onCertificate } = {}) {
  const byId = Object.fromEntries(BADGES.map(b => [b.id, b]));
  let state = { unlocked: {}, progress: {} };
  function load() {
    state = { unlocked: {}, progress: {} };
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (saved && typeof saved === 'object') state = { unlocked: saved.unlocked || {}, progress: saved.progress || {} };
      for (const [id, key] of Object.entries(OLD_KEYS)) if (localStorage.getItem(key) === '1') state.unlocked[id] ||= Date.now();
    } catch { /* private mode: badges last for this visit only */ }
  }
  load();

  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* ignore */ } };
  const isUnlocked = id => Boolean(state.unlocked[id]);
  const progressOf = id => Math.min(state.progress[id] || 0, byId[id]?.goal || 1);
  const count = () => BADGES.filter(b => isUnlocked(b.id)).length;
  let open = false, lastFocus = null, justUnlocked = null;

  // ---------- Book window (reuses the quiz window look) ----------
  root.innerHTML = `
    <div class="quiz-backdrop" data-book="close"></div>
    <div class="quiz-window badge-window" role="dialog" aria-modal="true" aria-labelledby="badge-book-title">
      <header class="quiz-head badge-head">
        <span class="quiz-icon" aria-hidden="true">🏅</span>
        <div>
          <p class="quiz-kicker">My Collection</p>
          <h2 id="badge-book-title">Digital Citizen Badge Book</h2>
        </div>
        <button type="button" class="icon-btn" data-book="close" aria-label="Close the Badge Book">×</button>
      </header>
      <div class="quiz-body badge-body">
        <p class="badge-count"></p>
        <ul class="badge-grid" role="list"></ul>
        <p class="badge-detail" aria-live="polite">Tap a badge to see how to get it.</p>
        <div class="certificate"></div>
      </div>
    </div>`;
  const grid = root.querySelector('.badge-grid');
  const detail = root.querySelector('.badge-detail');

  function hintFor(b) {
    if (isUnlocked(b.id)) return 'You have it! Great job!';
    const p = b.goal && b.status === 'active' ? ` (${progressOf(b.id)} / ${b.goal})` : '';
    return b.tooltip + p;
  }

  function renderBook() {
    root.querySelector('.badge-count').innerHTML = `You have <b>${count()} / ${BADGES.length}</b> badges.`;
    grid.innerHTML = BADGES.map((b, i) => {
      const got = isUnlocked(b.id);
      const cls = ['badge-slot', got ? 'unlocked' : 'locked', b.status, justUnlocked === b.id ? 'new' : ''].join(' ');
      const icon = got || b.status !== 'mystery' ? b.icon : '?';
      const meter = b.goal && b.status === 'active' && !got
        ? `<span class="badge-meter" aria-hidden="true"><i style="width:${progressOf(b.id) / b.goal * 100}%"></i></span><small class="badge-progress">${progressOf(b.id)} / ${b.goal}</small>`
        : '';
      const ribbon = b.status === 'coming' && !got ? '<span class="badge-ribbon">Coming soon</span>' : '';
      const state = got ? 'Unlocked' : 'Locked';
      return `<li>
        <button type="button" class="${cls}" data-badge="${b.id}" data-tip="${escapeHTML(hintFor(b))}"
          aria-label="${escapeHTML(`${b.title}. ${state}. ${hintFor(b)}`)}">
          <span class="badge-num" aria-hidden="true">${i + 1}</span>
          <span class="badge-icon" aria-hidden="true">${icon}</span>
          ${got ? '' : '<span class="badge-lock" aria-hidden="true">🔒</span>'}
          <span class="badge-title">${escapeHTML(b.title)}</span>
          ${meter}${ribbon}
        </button></li>`;
    }).join('');
    const n = count(), all = n === BADGES.length;
    root.querySelector('.certificate').innerHTML = `
      <div class="certificate-row ${all ? 'ready' : 'locked'}">
        <span class="certificate-icon" aria-hidden="true">${CERTIFICATE.icon}</span>
        <div>
          <strong>${CERTIFICATE.title} (${n} / ${BADGES.length})</strong>
          <small>${all ? 'Well done! You are an Excellent Digital Citizen!' : `Collect all ${BADGES.length} badges to unlock!`}</small>
        </div>
        <button type="button" class="btn ${all ? 'btn-primary' : 'btn-soft'} certificate-btn" data-book="certificate" ${all ? '' : 'disabled'}>
          ${all ? 'Get it!' : '🔒 Locked'}
        </button>
      </div>`;
  }

  function renderButton() {
    if (!button) return;
    const n = count();
    button.innerHTML = `<span aria-hidden="true">🏅</span> Badges: <b>${n} / ${BADGES.length}</b>`;
    button.setAttribute('aria-label', `Open the Badge Book. You have ${n} of ${BADGES.length} badges.`);
    button.classList.toggle('has-badges', n > 0);
  }

  function render() { renderButton(); if (open) renderBook(); onChange?.(api); }

  function celebrate(b) {
    justUnlocked = b.id;
    sfx.fanfare(.3); // after the game's own "right!" chime
    toast?.(`🎉 New Badge Unlocked! ${b.icon} ${b.title}`, true);
    if (button) { button.classList.remove('just-earned'); void button.offsetWidth; button.classList.add('just-earned'); }
  }

  function unlock(id) {
    const b = byId[id];
    if (!b || isUnlocked(id)) return false;
    state.unlocked[id] = Date.now();
    if (b.goal) state.progress[id] = b.goal;
    save(); celebrate(b); render();
    return true;
  }

  // Adds one step for badges with a goal (e.g. 2 safe Stranger chats). Unlocks at the goal.
  function addProgress(id, amount = 1) {
    const b = byId[id];
    if (!b || isUnlocked(id)) return progressOf(id);
    const goal = b.goal || 1;
    state.progress[id] = Math.min(goal, (state.progress[id] || 0) + amount);
    if (state.progress[id] >= goal) unlock(id);
    else {
      save(); render();
      const left = goal - state.progress[id];
      toast?.(`${b.icon} ${b.title}: ${state.progress[id]} / ${goal}. ${left === 1 ? 'One more' : left + ' more'} to go!`);
    }
    return progressOf(id);
  }

  function openBook() {
    if (open) return;
    open = true; lastFocus = document.activeElement;
    renderBook();
    root.classList.add('open'); root.setAttribute('aria-hidden', 'false');
    button?.setAttribute('aria-expanded', 'true');
    root.querySelector('.badge-window .icon-btn').focus({ preventScroll: true });
  }
  function close() {
    if (!open) return;
    open = false; justUnlocked = null;
    root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    button?.setAttribute('aria-expanded', 'false');
    lastFocus?.focus?.({ preventScroll: true });
  }

  root.addEventListener('click', event => {
    const el = event.target.closest('[data-book], [data-badge]');
    if (!el) return;
    if (el.dataset.book === 'close') close();
    else if (el.dataset.book === 'certificate') onCertificate?.(api);
    else if (el.dataset.badge) {
      const b = byId[el.dataset.badge];
      detail.innerHTML = `<b>${b.icon && (isUnlocked(b.id) || b.status !== 'mystery') ? b.icon + ' ' : ''}${escapeHTML(b.title)}</b> · ${escapeHTML(hintFor(b))}`;
      grid.querySelectorAll('.badge-slot.picked').forEach(s => s.classList.remove('picked'));
      el.classList.add('picked');
    }
  });

  function reset() { state = { unlocked: {}, progress: {} }; save(); try { Object.values(OLD_KEYS).forEach(k => localStorage.removeItem(k)); } catch { /* ignore */ } render(); }

  // Re-reads the saved badges (after a cloud restore or a player switch). No celebration, just a fresh look.
  function reload() { load(); justUnlocked = null; render(); }

  const api = {
    BADGES, unlock, addProgress, isUnlocked, progressOf, count, open: openBook, close, reset, reload,
    get isOpen() { return open; },
    get total() { return BADGES.length; }
  };
  renderButton();
  return api;
}
