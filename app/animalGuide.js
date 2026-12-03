// Animal Guide Mascot: a little animal guide sits in the bottom-left corner.
// The guide is the same animal the player picked in the welcome window (Pip the owl by default),
// shown with its 3D clay picture from app/assets/avatars/.
// - First visit (or until the tour is done): a 4-step welcome tour, starting right after the player
//   sets a nickname (playerProfileReady).
// - After the tour: click Pip for a random tip, quick jumps to Social Media / Digital Wellbeing,
//   and a Replay Guide button.
//
// Storage: localStorage "island_kingdom_guide_done" = "1" when the tour is finished or skipped.
//
// API:
//   initAnimalGuide()                   -> builds Pip (safe to call before the 3D world loads)
//   connectAnimalGuide({ goToView, badges, discoveredCount, totalRules })
//                                       -> lets Pip move the camera and read progress
//   window.__animalGuide                -> { open, collapse, replay, step, isDone, resetGuide } (test hook)

import { sfx } from './audioSystem.js';
import { getPlayerProfile, whenPlayerProfileReady, getAvatar, toAvatarId, watchImgFail } from './playerProfile.js';

export const GUIDE_DONE_KEY = 'island_kingdom_guide_done';

const ZONES = {
  social: { emoji: '📱', name: 'Social Media' },
  wellbeing: { emoji: '🌿', name: 'Digital Wellbeing' }
};

// One guide for each avatar in playerProfile.js (AVATARS). The guide is the player's pet buddy:
// the player is "You" (HUD card, with their nickname); the guide has its own pet name.
// Keyed by avatarId; the picture comes from playerProfile.js (app/assets/avatars/avatar_<id>.png).
const GUIDES = {
  fox: { kind: 'fox', pet: 'fox friend' },
  cat: { kind: 'cat', pet: 'kitty friend' },
  dog: { kind: 'dog', pet: 'puppy buddy' },
  rabbit: { kind: 'rabbit', pet: 'bunny friend' },
  panda: { kind: 'panda', pet: 'panda pal' },
  owl: { kind: 'owl', pet: 'owl friend' }
};
const DEFAULT_GUIDE = 'owl'; // Pip
function currentGuide() {
  const id = toAvatarId(getPlayerProfile()?.avatarId) ?? DEFAULT_GUIDE;
  // Name, emoji and picture come from the avatar picker, so both places always match.
  const a = getAvatar(id);
  return { id, emoji: a.emoji, image: a.image, name: a.petName, ...GUIDES[id] };
}

const STEPS = [
  { text: name => `Hi ${name}! 👋 I'm ${currentGuide().name}, your ${currentGuide().pet}! Welcome to The Island Kingdom. Let's become Digital Citizenship heroes together!` },
  { text: () => 'Start with our two main zones: 📱 Social Media and 🌿 Digital Wellbeing! You can also explore the other islands anytime.', jumps: true },
  { text: () => 'Click any glowing landmark on an island to read its quick rule card and collect all 62 rules!' },
  { text: () => 'Look for 8 mini-games at special landmarks and 4 roaming characters walking around the kingdom. Play them to earn all 12 badges! 🏆' }
];

let actions = { goToView: null, badges: null, discoveredCount: null, totalRules: 62 };
let root, bubble, textEl, stepEl, navEl, jumpsEl, avatarBtn;
let mode = 'tip';      // 'tour' | 'tip'
let stepIndex = 0;
let expanded = false;
let lastTip = -1;

const isDone = () => { try { return localStorage.getItem(GUIDE_DONE_KEY) === '1'; } catch { return false; } };
function markDone() { try { localStorage.setItem(GUIDE_DONE_KEY, '1'); } catch { /* private mode */ } }
const nickname = () => getPlayerProfile()?.nickname || 'friend';

export function connectAnimalGuide(next = {}) { actions = { ...actions, ...next }; }

function goTo(view) {
  sfx.click();
  if (typeof actions.goToView === 'function') actions.goToView(view);
  else document.querySelector(`[data-view="${view}"]`)?.click(); // fallback: the camera buttons
  if (mode === 'tip') collapse({ sound: false });
}

// ---------- Tips (after the tour) ----------
function tips() {
  const name = nickname();
  const list = [
    `Hi ${name}! Have you visited 📱 Social Media today? Think before you post!`,
    '🌿 Digital Wellbeing tip: take a screen break every 20 minutes. Look far away!',
    '👀 Watch the paths! Some characters walk around the kingdom. Click them to talk.',
    '✨ Glowing landmarks have rule cards. Click one to learn a new rule!',
    "🛑 If a stranger online asks for your address or photos, say NO and tell an adult.",
    '💬 Be kind online. Your words matter, just like in real life!'
  ];
  const b = actions.badges;
  if (b) {
    const missing = b.BADGES.filter(x => !b.isUnlocked(x.id));
    if (missing.length) {
      const m = missing[Math.floor(Math.random() * missing.length)];
      list.push(`You have ${b.count()} / ${b.total} badges. Try for the ${m.icon} ${m.title}: ${m.tooltip}!`);
    } else list.push(`Wow, ${name}! You have all ${b.total} badges! You are a Digital Citizenship hero! 🏆`);
  }
  if (typeof actions.discoveredCount === 'function') {
    const found = actions.discoveredCount(), total = actions.totalRules || 62;
    list.push(found < total
      ? `You found ${found} / ${total} rules. ${total - found} more to go. You can do it!`
      : `Amazing! You found all ${total} rules! 🎉`);
  }
  return list;
}
function randomTip() {
  const list = tips();
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastTip) i = (i + 1) % list.length;
  lastTip = i;
  return list[i];
}

// ---------- Render ----------
function render() {
  root.classList.toggle('tour', mode === 'tour');
  if (mode === 'tour') {
    const step = STEPS[stepIndex];
    const last = stepIndex === STEPS.length - 1;
    textEl.textContent = step.text(nickname());
    stepEl.textContent = `Step ${stepIndex + 1} / ${STEPS.length}`;
    stepEl.hidden = false;
    jumpsEl.hidden = !step.jumps;
    jumpsEl.innerHTML = step.jumps ? jumpButtons(true) : '';
    navEl.innerHTML = `
      <button type="button" class="pip-skip" data-pip="skip">Skip</button>
      <span class="pip-dots" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i === stepIndex ? 'on' : ''}"></i>`).join('')}</span>
      <button type="button" class="pip-next" data-pip="next">${last ? "Got it! Let's play! 🎉" : 'Next ➔'}</button>`;
  } else {
    textEl.textContent = randomTip();
    stepEl.hidden = true;
    jumpsEl.hidden = false;
    jumpsEl.innerHTML = jumpButtons(false);
    navEl.innerHTML = `
      <button type="button" class="pip-replay" data-pip="replay">🔄 Replay Guide</button>
      <button type="button" class="pip-next pip-next-tip" data-pip="tip">💡 Next tip ➔</button>`;
  }
}
function jumpButtons(long) {
  return Object.entries(ZONES).map(([view, z]) =>
    `<button type="button" class="pip-jump pip-jump-${view}" data-pip="go" data-view-target="${view}">${z.emoji} ${long ? 'Go to ' : ''}${z.name}</button>`).join('');
}

function open({ sound = true } = {}) {
  render();
  expanded = true;
  root.classList.add('expanded');
  bubble.setAttribute('aria-hidden', 'false');
  bubble.removeAttribute('inert');
  avatarBtn.setAttribute('aria-expanded', 'true');
  avatarBtn.setAttribute('aria-label', guideLabel());
  if (sound) sfx.pop();
}
function collapse({ sound = true } = {}) {
  expanded = false;
  root.classList.remove('expanded');
  bubble.setAttribute('aria-hidden', 'true');
  bubble.setAttribute('inert', '');
  avatarBtn.setAttribute('aria-expanded', 'false');
  avatarBtn.setAttribute('aria-label', guideLabel() + '. Click for a tip');
  if (sound) sfx.click();
}
const guideLabel = () => { const g = currentGuide(); return `${g.name}, ${nickname()}'s ${g.kind} guide`; };
// Show the animal the player chose (called on start and whenever the profile changes).
function applyGuideLook() {
  if (!root) return;
  const g = currentGuide();
  const face = root.querySelector('.pip-face');
  const img = face.querySelector('img');
  if (img.dataset.avatarId !== g.id) { img.src = g.image; img.dataset.avatarId = g.id; face.classList.remove('img-failed'); }
  face.dataset.emoji = g.emoji;
  root.querySelector('.pip-name b').textContent = g.name;
  root.querySelector('.pip-owner').textContent = `${nickname()}'s pet`;
  root.setAttribute('aria-label', guideLabel());
  bubble.setAttribute('aria-label', `${g.name} says`);
  root.querySelector('.pip-close').setAttribute('aria-label', `Make ${g.name} small`);
  avatarBtn.setAttribute('aria-label', guideLabel() + (expanded ? '' : '. Click for a tip'));
}
// A new tip right inside the open bubble (button, or clicking the pet again).
function showNextTip() {
  sfx.pop();
  textEl.textContent = randomTip();
  textEl.classList.remove('pip-fresh'); void textEl.offsetWidth; textEl.classList.add('pip-fresh');
}
function startTour() { mode = 'tour'; stepIndex = 0; open(); }
function finishTour() { markDone(); mode = 'tip'; collapse({ sound: false }); }

function onClick(event) {
  const btn = event.target.closest('[data-pip]');
  if (!btn) return;
  const what = btn.dataset.pip;
  if (what === 'avatar') {
    if (expanded && mode === 'tip') { showNextTip(); return; } // new tip each click
    if (expanded) { collapse(); return; }
    open();
  } else if (what === 'close') collapse();
  else if (what === 'next') {
    sfx.click();
    if (stepIndex < STEPS.length - 1) { stepIndex += 1; render(); navEl.querySelector('.pip-next')?.focus({ preventScroll: true }); }
    else { sfx.success(); finishTour(); }
  } else if (what === 'skip') { sfx.click(); finishTour(); }
  else if (what === 'replay') { sfx.click(); mode = 'tour'; stepIndex = 0; render(); navEl.querySelector('.pip-next')?.focus({ preventScroll: true }); }
  else if (what === 'go') goTo(btn.dataset.viewTarget);
  else if (what === 'tip') showNextTip();
}

// On phones the camera panel sits at the bottom, so Pip sits just above it.
function placeAbovePanel() {
  const panel = document.querySelector('.hud-controls');
  const narrow = matchMedia('(max-width: 720px)').matches;
  const lift = narrow && panel ? panel.offsetHeight + 12 : 0;
  root.style.setProperty('--pip-lift', `${lift}px`);
}

let initialized = false;
export function initAnimalGuide() {
  if (initialized) return;
  initialized = true;
  root = document.createElement('aside');
  root.className = 'pip-guide';
  root.setAttribute('aria-label', 'Pip the owl guide');
  root.hidden = true;
  root.innerHTML = `
    <div class="pip-bubble" id="pip-bubble" role="dialog" aria-label="Pip says" aria-hidden="true" inert>
      <button type="button" class="pip-close" data-pip="close" aria-label="Make Pip small">✕</button>
      <p class="pip-name"><b>Pip</b> <span class="pip-owner"></span> <span class="pip-step"></span></p>
      <p class="pip-text" aria-live="polite"></p>
      <div class="pip-jumps"></div>
      <div class="pip-nav"></div>
    </div>
    <button type="button" class="pip-avatar" data-pip="avatar" aria-controls="pip-bubble" aria-expanded="false" aria-label="Pip the owl guide. Click for a tip">
      <span class="pip-face" aria-hidden="true"><img class="pip-img" alt="" draggable="false" decoding="async"></span>
    </button>`;
  document.body.append(root);
  watchImgFail(root);
  bubble = root.querySelector('.pip-bubble');
  textEl = root.querySelector('.pip-text');
  stepEl = root.querySelector('.pip-step');
  navEl = root.querySelector('.pip-nav');
  jumpsEl = root.querySelector('.pip-jumps');
  avatarBtn = root.querySelector('.pip-avatar');

  root.addEventListener('click', onClick);
  // Escape makes Pip small; keep the key away from the game's own Escape handler.
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); collapse(); avatarBtn.focus({ preventScroll: true }); }
  });
  window.addEventListener('playerProfileChanged', () => {
    applyGuideLook();
    if (expanded && mode === 'tour') render();
  });
  applyGuideLook();

  placeAbovePanel();
  addEventListener('resize', placeAbovePanel);
  const panel = document.querySelector('.hud-controls');
  if (panel && 'ResizeObserver' in window) new ResizeObserver(placeAbovePanel).observe(panel);

  // Pip appears once the player has a name (right after the welcome window, or at once on later visits).
  whenPlayerProfileReady().then(() => {
    root.hidden = false;
    applyGuideLook();
    placeAbovePanel();
    mode = isDone() ? 'tip' : 'tour';
    if (mode === 'tour') setTimeout(() => { root.classList.add('hop'); startTour(); }, 450);
  });

  window.__animalGuide = {
    open: () => open(), collapse: () => collapse(), replay: () => startTour(),
    get step() { return mode === 'tour' ? stepIndex + 1 : 0; },
    get expanded() { return expanded; }, get mode() { return mode; },
    isDone, resetGuide: () => { try { localStorage.removeItem(GUIDE_DONE_KEY); } catch { /* ignore */ } }
  };
}
