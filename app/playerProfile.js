// Player Profile: welcome window (first visit), player name card in the HUD, and a small API
// for the next features (animal guide, cross-device leaderboard).
//
// Storage: localStorage key "island_kingdom_profile" -> { id, nickname, avatar, avatarName, createdAt, updatedAt }
//
// Public API (import from './playerProfile.js'):
//   getPlayerProfile()            -> profile object or null
//   hasPlayerProfile()            -> boolean
//   savePlayerProfile({ nickname, avatar }) -> saved profile (validates, trims, max 16 chars)
//   openProfileEditor()           -> opens the welcome window to change name / avatar
//   whenPlayerProfileReady()      -> Promise that resolves with the profile (now, or after first setup)
//   clearPlayerProfile()          -> removes the profile (for testing)
//   AVATARS, PROFILE_STORAGE_KEY, NICKNAME_MAX
// Window events:
//   'playerProfileReady'   detail: profile  (once per page load: right after first setup, or on load if already saved;
//                                            detail.firstTime tells which)
//   'playerProfileChanged' detail: profile  (every save, including edits)

import { sfx, playMusic } from './audioSystem.js';

export const PROFILE_STORAGE_KEY = 'island_kingdom_profile';
export const NICKNAME_MAX = 16;
export const AVATARS = Object.freeze([
  // petName: the animal's own name (it becomes the player's pet guide in animalGuide.js).
  { emoji: '🦊', name: 'Fox', petName: 'Finn' },
  { emoji: '🐱', name: 'Cat', petName: 'Mimi' },
  { emoji: '🐶', name: 'Dog', petName: 'Buddy' },
  { emoji: '🐰', name: 'Bunny', petName: 'Hoppy' },
  { emoji: '🐼', name: 'Panda', petName: 'Bao' },
  { emoji: '🦉', name: 'Owl', petName: 'Pip' }
]);

const avatarByEmoji = emoji => AVATARS.find(a => a.emoji === emoji);
// Count real characters (so emoji / Chinese count as one each), not UTF-16 units.
const chars = text => Array.from(text);
export const cleanNickname = text => chars(String(text ?? '').trim()).slice(0, NICKNAME_MAX).join('').trim();

function makeId() {
  try { if (crypto?.randomUUID) return crypto.randomUUID(); } catch { /* fall through */ }
  return 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function readStored() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return null;
    const nickname = cleanNickname(raw.nickname);
    const avatar = avatarByEmoji(raw.avatar) ? raw.avatar : AVATARS[0].emoji;
    if (!nickname) return null;
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeId(),
      nickname, avatar, avatarName: avatarByEmoji(avatar).name,
      createdAt: raw.createdAt || new Date().toISOString(),
      updatedAt: raw.updatedAt || raw.createdAt || new Date().toISOString()
    };
  } catch { return null; }
}

let profile = readStored();
let readyFired = false;
let resolveReady;
const readyPromise = new Promise(resolve => { resolveReady = resolve; });

export const getPlayerProfile = () => (profile ? { ...profile } : null);
export const hasPlayerProfile = () => Boolean(profile);
export const whenPlayerProfileReady = () => readyPromise;

function fireReady(firstTime) {
  if (readyFired || !profile) return;
  readyFired = true;
  const detail = { ...profile, firstTime };
  resolveReady(detail);
  window.dispatchEvent(new CustomEvent('playerProfileReady', { detail }));
}

export function savePlayerProfile({ nickname, avatar } = {}) {
  const name = cleanNickname(nickname);
  if (!name) throw new Error('Please enter a nickname!');
  const pick = avatarByEmoji(avatar) ?? AVATARS[0];
  const now = new Date().toISOString();
  profile = {
    id: profile?.id ?? makeId(),
    nickname: name, avatar: pick.emoji, avatarName: pick.name,
    createdAt: profile?.createdAt ?? now, updatedAt: now
  };
  try { localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile)); } catch { /* private mode: keep it for this visit */ }
  renderCard();
  window.dispatchEvent(new CustomEvent('playerProfileChanged', { detail: { ...profile } }));
  return { ...profile };
}

export function clearPlayerProfile() {
  profile = null;
  try { localStorage.removeItem(PROFILE_STORAGE_KEY); } catch { /* ignore */ }
  renderCard();
}

// ---------- UI ----------
let card = null, modal = null, form = null, input = null, hint = null, grid = null, closeBtn = null, heading = null, sub = null;
let selected = AVATARS[0].emoji;
let lastFocus = null;

function renderCard() {
  if (!card) return;
  card.hidden = !profile;
  if (!profile) return;
  card.querySelector('.player-avatar').textContent = profile.avatar;
  const pet = AVATARS.find(a => a.emoji === profile.avatar)?.petName;
  card.querySelector('.player-avatar').setAttribute('aria-label', pet ? `${profile.avatarName} ${pet}` : profile.avatarName);
  card.querySelector('.player-name').textContent = profile.nickname;
}

function selectAvatar(emoji, { sound = false } = {}) {
  selected = avatarByEmoji(emoji) ? emoji : AVATARS[0].emoji;
  grid.querySelectorAll('.avatar-option').forEach(btn => {
    const on = btn.dataset.avatar === selected;
    btn.classList.toggle('selected', on);
    btn.setAttribute('aria-checked', String(on));
    btn.tabIndex = on ? 0 : -1;
  });
  if (sound) sfx.click();
}

const isOpen = () => modal?.classList.contains('open');

export function openProfileEditor() {
  if (!modal) return;
  const editing = Boolean(profile);
  heading.textContent = editing ? '🏝️ Your Island Card' : '🏝️ Welcome to The Island Kingdom!';
  sub.textContent = editing ? 'Change your avatar or your name, then save.' : 'Choose your avatar and enter your name to start your adventure!';
  form.querySelector('.profile-start').innerHTML = editing ? '💾 Save' : '🚀 Start Exploring!';
  closeBtn.hidden = !editing;
  input.value = profile?.nickname ?? '';
  hint.textContent = '';
  input.removeAttribute('aria-invalid');
  selectAvatar(profile?.avatar ?? AVATARS[0].emoji);
  lastFocus = document.activeElement;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('profile-open');
  card?.querySelector('.player-edit')?.setAttribute('aria-expanded', 'true');
  setTimeout(() => input.focus({ preventScroll: true }), 60);
}

function closeEditor() {
  if (!modal || !profile) return; // first visit: the window stays until a name is set
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('profile-open');
  card?.querySelector('.player-edit')?.setAttribute('aria-expanded', 'false');
  if (lastFocus instanceof HTMLElement && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

function submit(event) {
  event.preventDefault();
  const name = cleanNickname(input.value);
  if (!name) {
    hint.textContent = 'Please enter a nickname!';
    input.setAttribute('aria-invalid', 'true');
    input.value = '';
    input.focus();
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    sfx.pop();
    return;
  }
  const firstTime = !profile;
  savePlayerProfile({ nickname: name, avatar: selected });
  sfx.success();
  playMusic(); // the Start click is a real user gesture, so the browser lets the music play
  closeEditor();
  fireReady(firstTime);
}

function buildCard(mount) {
  // HUD row: the player pill ("YOU name ✏️") and, on its own to the right, the chosen animal = "Your Guide".
  card = document.createElement('div');
  card.className = 'player-row';
  card.hidden = true;
  card.innerHTML = `
    <div class="player-card">
      <span class="player-you">You</span>
      <span class="player-name"></span>
      <button type="button" class="player-edit" aria-haspopup="dialog" aria-expanded="false" aria-controls="profile-modal" title="Change name or avatar" aria-label="Change name or avatar">✏️</button>
    </div>
    <div class="player-guide">
      <span class="player-guide-label">Your Guide</span>
      <span class="player-avatar" role="img"></span>
    </div>`;
  card.querySelector('.player-edit').addEventListener('click', openProfileEditor);
  const h1 = mount.querySelector('h1');
  if (h1) h1.after(card); else mount.prepend(card);
}

function buildModal() {
  modal = document.createElement('div');
  modal.id = 'profile-modal';
  modal.className = 'profile-modal';
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="profile-backdrop"></div>
    <form class="profile-window" role="dialog" aria-modal="true" aria-labelledby="profile-title" aria-describedby="profile-sub" novalidate>
      <button type="button" class="profile-close" aria-label="Close" hidden>✕</button>
      <h2 id="profile-title" class="profile-title"></h2>
      <p id="profile-sub" class="profile-sub"></p>
      <p class="profile-label" id="avatar-label">Your avatar</p>
      <div class="avatar-grid" role="radiogroup" aria-labelledby="avatar-label">
        ${AVATARS.map(a => `<button type="button" class="avatar-option" role="radio" aria-checked="false" data-avatar="${a.emoji}" aria-label="${a.name} ${a.petName}"><span class="avatar-emoji" aria-hidden="true">${a.emoji}</span><span class="avatar-name">${a.name}</span><span class="avatar-pet">${a.petName}</span></button>`).join('')}
      </div>
      <label class="profile-label" for="profile-nickname">Your nickname</label>
      <input id="profile-nickname" class="profile-input" type="text" maxlength="${NICKNAME_MAX * 2}" autocomplete="nickname" spellcheck="false" placeholder="Enter your nickname...">
      <p class="profile-hint" role="alert" aria-live="assertive"></p>
      <button type="submit" class="profile-start"></button>
    </form>`;
  document.body.append(modal);
  form = modal.querySelector('form');
  input = modal.querySelector('#profile-nickname');
  hint = modal.querySelector('.profile-hint');
  grid = modal.querySelector('.avatar-grid');
  closeBtn = modal.querySelector('.profile-close');
  heading = modal.querySelector('.profile-title');
  sub = modal.querySelector('.profile-sub');

  form.addEventListener('submit', submit);
  closeBtn.addEventListener('click', closeEditor);
  modal.querySelector('.profile-backdrop').addEventListener('click', closeEditor);
  grid.addEventListener('click', event => {
    const btn = event.target.closest('.avatar-option');
    if (btn) selectAvatar(btn.dataset.avatar, { sound: true });
  });
  // Arrow keys move between avatars (radio group behaviour).
  grid.addEventListener('keydown', event => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!dir) return;
    event.preventDefault();
    const i = AVATARS.findIndex(a => a.emoji === selected);
    const next = AVATARS[(i + dir + AVATARS.length) % AVATARS.length].emoji;
    selectAvatar(next, { sound: true });
    grid.querySelector(`[data-avatar="${next}"]`)?.focus();
  });
  // Live limit to 16 real characters (emoji / Chinese safe), and clear the hint while typing.
  let composing = false; // do not cut Chinese input in the middle of typing (IME)
  input.addEventListener('input', () => {
    if (input.value && hint.textContent) { hint.textContent = ''; input.removeAttribute('aria-invalid'); }
    const parts = chars(input.value);
    if (parts.length > NICKNAME_MAX && !composing) input.value = parts.slice(0, NICKNAME_MAX).join('');
  });
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => {
    composing = false;
    const parts = chars(input.value);
    if (parts.length > NICKNAME_MAX) input.value = parts.slice(0, NICKNAME_MAX).join('');
  });
  // Keep keys inside the window: Escape closes (when editing), Tab stays in the window,
  // and nothing reaches the game's own Escape handler.
  modal.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeEditor(); }
    else if (event.key === 'Tab') {
      const items = [...form.querySelectorAll('button:not([hidden]), input')].filter(el => el.tabIndex !== -1);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    event.stopPropagation();
  });
}

let initialized = false;
export function initPlayerProfile({ mount = document.querySelector('.hud-title') } = {}) {
  if (initialized) return;
  initialized = true;
  if (mount) buildCard(mount);
  buildModal();
  renderCard();
  if (profile) {
    // Re-save once so a repaired / upgraded record (id, avatarName) is kept.
    try { localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile)); } catch { /* ignore */ }
    // Let listeners that load later in this tick subscribe first.
    setTimeout(() => fireReady(false), 0);
  } else {
    openProfileEditor();
  }
  window.__playerProfile = { getPlayerProfile, savePlayerProfile, openProfileEditor, clearPlayerProfile, whenPlayerProfileReady, isOpen };
}
