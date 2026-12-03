// Player Profile: welcome / login window (nickname + 5-digit PIN), player name card in the HUD,
// "Switch Player" for shared tablets, and a small API for the guide, cloud save and leaderboard.
//
// Storage: localStorage key "island_kingdom_profile" -> { id, nickname, pin, avatarId, avatarName, createdAt, updatedAt }
//   avatarId is one of: fox, cat, dog, rabbit, panda, owl. Old saves that stored an emoji in "avatar"
//   (🦊 🐱 🐶 🐰 🐼 🦉) are converted to the matching avatarId when they are read.
//   pin is the player's 5-digit PIN for the cloud save (cloudSync.js). Saves from before the cloud save
//   have no PIN: those players see the login window once (name filled in) and keep their progress.
//
// Public API (import from './playerProfile.js'):
//   getPlayerProfile()            -> profile object or null
//   hasPlayerProfile()            -> boolean
//   savePlayerProfile({ nickname, avatarId, pin }) -> saved profile (validates, trims, max 16 chars)
//   getAvatar(idOrEmoji)          -> { id, emoji, name, petName, image } (falls back to the fox)
//   getAvatarImage(idOrEmoji)     -> URL of the 3D clay avatar picture (works on localhost and GitHub Pages)
//   toAvatarId(idOrEmoji)         -> 'fox' | 'cat' | ... | null (accepts new ids and old emoji)
//   avatarImgHTML(idOrEmoji, cls) -> <img> markup for that avatar (for the leaderboard etc.)
//   openProfileEditor()           -> opens the window (login when no player yet, else avatar + Switch Player)
//   switchPlayer()                -> saves to the cloud, clears this device, opens the login window
//   whenPlayerProfileReady()      -> Promise that resolves with the profile (now, or after first setup)
//   clearPlayerProfile()          -> removes the profile (for testing)
//   AVATARS, PROFILE_STORAGE_KEY, NICKNAME_MAX
// Window events:
//   'playerProfileReady'   detail: profile  (once per page load: right after first setup, or on load if already saved;
//                                            detail.firstTime tells which)
//   'playerProfileChanged' detail: profile  (every save, including edits)

import { sfx, playMusic } from './audioSystem.js';
import {
  login, restoreProgress, clearLocalProgress, recordVisitToday, pauseSync, syncNow, toast, PIN_PATTERN
} from './cloudSync.js';

export const PROFILE_STORAGE_KEY = 'island_kingdom_profile';
export const NICKNAME_MAX = 16;
// The 3D clay pictures live in app/assets/avatars/. The URL is resolved from this file's own location,
// so the relative path works on localhost:4173 and on GitHub Pages (/island-kingdom/) alike.
const avatarUrl = id => new URL(`./assets/avatars/avatar_${id}.png`, import.meta.url).href;
export const AVATARS = Object.freeze([
  // petName: the animal's own name (it becomes the player's pet guide in animalGuide.js).
  // emoji: only used to read old saves, and as a text fallback if a picture cannot load.
  { id: 'fox', emoji: '🦊', name: 'Fox', petName: 'Finn' },
  { id: 'cat', emoji: '🐱', name: 'Cat', petName: 'Mimi' },
  { id: 'dog', emoji: '🐶', name: 'Dog', petName: 'Buddy' },
  { id: 'rabbit', emoji: '🐰', name: 'Rabbit', petName: 'Hoppy' },
  { id: 'panda', emoji: '🐼', name: 'Panda', petName: 'Bao' },
  { id: 'owl', emoji: '🦉', name: 'Owl', petName: 'Pip' }
].map(a => Object.freeze({ ...a, image: avatarUrl(a.id) })));

// Accepts a new id ('fox'), an old emoji ('🦊', with or without U+FE0F), or a name ('Bunny').
const ALIASES = { bunny: 'rabbit' };
export function toAvatarId(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim().replace(/️/g, '');
  const key = v.toLowerCase();
  const hit = AVATARS.find(a => a.id === key || a.id === ALIASES[key] || a.emoji === v || a.name.toLowerCase() === key);
  return hit ? hit.id : null;
}
export const getAvatar = value => AVATARS.find(a => a.id === toAvatarId(value)) ?? AVATARS[0];
export const getAvatarImage = value => getAvatar(value).image;
const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export function avatarImgHTML(value, className = 'avatar-img', alt = '') {
  const a = getAvatar(value);
  return `<img class="${esc(className)}" src="${esc(a.image)}" alt="${esc(alt)}" draggable="false" decoding="async">`;
}
// If a picture ever fails to load, its holder shows the emoji instead (CSS: .img-failed::after).
export function watchImgFail(scope) {
  scope.addEventListener('error', event => {
    if (event.target instanceof HTMLImageElement) event.target.parentElement?.classList.add('img-failed');
  }, true);
}
// Count real characters (so emoji / Chinese count as one each), not UTF-16 units.
const chars = text => Array.from(text);
export const cleanNickname = text => chars(String(text ?? '').trim()).slice(0, NICKNAME_MAX).join('').trim();
const cleanPin = value => (typeof value === 'string' && PIN_PATTERN.test(value) ? value : null);
const sameName = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

function makeId() {
  try { if (crypto?.randomUUID) return crypto.randomUUID(); } catch { /* fall through */ }
  return 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function readStored() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return null;
    const nickname = cleanNickname(raw.nickname);
    // New saves have avatarId; old saves had an emoji in "avatar", converted here so nothing breaks.
    const avatarId = toAvatarId(raw.avatarId) ?? toAvatarId(raw.avatar) ?? AVATARS[0].id;
    if (!nickname) return null;
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeId(),
      nickname, pin: cleanPin(raw.pin), avatarId, avatarName: getAvatar(avatarId).name,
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
const loggedIn = () => Boolean(profile?.pin);

function fireReady(firstTime) {
  if (readyFired || !profile) return;
  readyFired = true;
  const detail = { ...profile, firstTime };
  resolveReady(detail);
  window.dispatchEvent(new CustomEvent('playerProfileReady', { detail }));
}

export function savePlayerProfile({ nickname, avatarId, avatar, pin } = {}) {
  const name = cleanNickname(nickname);
  if (!name) throw new Error('Please enter a nickname!');
  const pick = getAvatar(avatarId ?? avatar); // "avatar" (emoji or id) is still accepted from older callers
  const now = new Date().toISOString();
  // Keep the PIN when only the avatar changes; a new name without a PIN has none.
  const keepPin = profile && sameName(profile.nickname, name) ? profile.pin : null;
  profile = {
    id: profile?.id ?? makeId(),
    nickname: name, pin: cleanPin(pin) ?? keepPin ?? null, avatarId: pick.id, avatarName: pick.name,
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
let card = null, modal = null, form = null, input = null, pinInput = null, hint = null, grid = null, closeBtn = null,
  heading = null, sub = null, startBtn = null, switchBtn = null, loginBox = null, currentBox = null, pinToggle = null;
let selected = null; // first-time players start with no avatar picked
let lastFocus = null;
let busy = false;
let mode = 'login'; // 'login' (name + PIN) or 'edit' (avatar + Switch Player)

function renderCard() {
  if (!card) return;
  card.hidden = !profile;
  if (!profile) return;
  const a = getAvatar(profile.avatarId);
  const holder = card.querySelector('.player-avatar');
  const img = holder.querySelector('img');
  if (img.dataset.avatarId !== a.id) { img.src = a.image; img.dataset.avatarId = a.id; holder.classList.remove('img-failed'); }
  holder.dataset.emoji = a.emoji;
  holder.setAttribute('aria-label', `${a.name} ${a.petName}`);
  card.querySelector('.player-name').textContent = profile.nickname;
}

function selectAvatar(value, { sound = false } = {}) {
  selected = toAvatarId(value); // null = nothing picked yet
  grid.classList.toggle('none-picked', !selected);
  grid.querySelectorAll('.avatar-option').forEach((btn, i) => {
    const on = btn.dataset.avatar === selected;
    // A little boing when the player picks a new one.
    if (on && sound && !btn.classList.contains('selected')) { btn.classList.remove('boing'); void btn.offsetWidth; btn.classList.add('boing'); }
    btn.classList.toggle('selected', on);
    btn.setAttribute('aria-checked', String(on));
    btn.tabIndex = on || (!selected && i === 0) ? 0 : -1; // with no pick yet, Tab lands on the first one
  });
  if (sound) sfx.click();
  if (selected && hint.textContent === PICK_AVATAR) showHint('');
}
const PICK_AVATAR = 'Please choose your avatar!';

const isOpen = () => modal?.classList.contains('open');
const START_LABEL = '🚀 Start Exploring!';

function setBusy(on, label) {
  busy = on;
  startBtn.disabled = on;
  switchBtn.disabled = on;
  startBtn.classList.toggle('loading', on);
  startBtn.innerHTML = on ? (label ?? 'Loading...') : (mode === 'edit' ? '💾 Save' : START_LABEL);
  form.setAttribute('aria-busy', String(on));
}

function showHint(text, field) {
  hint.textContent = text;
  [input, pinInput].forEach(el => el.removeAttribute('aria-invalid'));
  if (!text) return;
  if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
  sfx.pop();
}

export function openProfileEditor() {
  if (!modal) return;
  // A player from before the cloud save (no PIN yet) gets the login window with the name filled in.
  mode = loggedIn() ? 'edit' : 'login';
  const editing = mode === 'edit';
  heading.textContent = editing ? '🏝️ Your Island Card' : '🏝️ Welcome to The Island Kingdom!';
  sub.textContent = editing
    ? 'Change your avatar, or switch to another player.'
    : profile ? 'Add a 5-digit PIN to save your progress in the cloud!' : 'Choose your avatar, your nickname and a 5-digit PIN!';
  loginBox.hidden = editing;
  currentBox.hidden = !editing;
  switchBtn.hidden = !editing;
  closeBtn.hidden = !editing;
  if (editing) currentBox.querySelector('b').textContent = profile.nickname;
  input.value = profile?.nickname ?? '';
  pinInput.value = '';
  setPinVisible(false);
  showHint('');
  setBusy(false);
  // No default avatar for a new player: they pick one themselves. Known players keep theirs.
  selectAvatar(profile?.avatarId ?? null);
  lastFocus = document.activeElement;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('profile-open');
  card?.querySelector('.player-edit')?.setAttribute('aria-expanded', 'true');
  const first = editing ? grid.querySelector('.avatar-option.selected') : (input.value ? pinInput : input);
  setTimeout(() => first?.focus({ preventScroll: true }), 60);
}

function closeEditor() {
  if (!modal || !loggedIn() || busy) return; // the window stays until the player is logged in
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('profile-open');
  card?.querySelector('.player-edit')?.setAttribute('aria-expanded', 'false');
  if (lastFocus instanceof HTMLElement && document.contains(lastFocus) && !modal.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

function enterKingdom(firstTime) {
  sfx.success();
  playMusic(); // the Start click is a real user gesture, so the browser lets the music play
  closeEditor();
  fireReady(firstTime);
}

async function submit(event) {
  event.preventDefault();
  if (busy) return;
  if (mode === 'edit') {
    // Avatar change only: save it here and send it to the cloud right away (no 2 s wait).
    const changed = selected !== profile.avatarId;
    savePlayerProfile({ nickname: profile.nickname, avatarId: selected, pin: profile.pin });
    if (changed) syncNow();
    sfx.success();
    closeEditor();
    return;
  }
  const name = cleanNickname(input.value);
  const pin = pinInput.value.trim();
  if (!selected) { showHint(PICK_AVATAR); grid.querySelector('.avatar-option')?.focus(); return; }
  if (!name) { input.value = ''; return showHint('Please enter a nickname!', input); }
  if (!PIN_PATTERN.test(pin)) return showHint('Your PIN must be exactly 5 numbers (like 12345).', pinInput);

  const before = profile;
  const firstTime = !before;
  setBusy(true);
  pauseSync(true);
  const result = await login({ nickname: name, pin, avatar: selected });
  if (result.wrongPin) {
    pauseSync(false);
    setBusy(false);
    pinInput.value = '';
    return showHint('Wrong 5-digit PIN, or this nickname is already taken!', pinInput);
  }
  // This device's progress belonged to another cloud player (who is safe in the cloud): start from that player's own data.
  const otherPlayer = Boolean(before?.pin) && !sameName(before.nickname, name);
  if (result.ok && !result.isNew) {
    // Returning player: copy the cloud progress into this device, then refresh the HUD and Badge Book.
    const avatarId = toAvatarId(result.profile?.avatar) ?? toAvatarId(result.profile?.avatarId) ?? selected;
    const savedName = cleanNickname(result.profile?.nickname); // keep the spelling the player first chose
    const nick = savedName && sameName(savedName, name) ? savedName : name;
    restoreProgress(result.profile?.progress, { replace: otherPlayer });
    savePlayerProfile({ nickname: nick, avatarId, pin });
    toast(`Welcome back, ${nick}! Progress loaded!`, true);
  } else {
    if (otherPlayer) clearLocalProgress();
    savePlayerProfile({ nickname: name, avatarId: selected, pin });
    if (result.offline || !result.ok) toast('📴 Offline mode: your progress is saved on this device for now.');
    else toast(`Welcome, ${name}! Your progress will be saved in the cloud.`);
  }
  recordVisitToday();
  pauseSync(false);
  setBusy(false);
  enterKingdom(firstTime);
  syncNow(); // send the new / merged record now (fails quietly when offline)
}

// Shared tablet: save this player's progress, clear the device, and let the next student log in.
export async function switchPlayer() {
  if (busy) return;
  setBusy(true, 'Saving...');
  switchBtn.innerHTML = '⏳ Saving...';
  // Give the last save up to 6 s; when offline the progress stays in the cloud copy from earlier.
  await Promise.race([syncNow(), new Promise(resolve => setTimeout(resolve, 6000))]);
  pauseSync(true);
  clearLocalProgress();
  clearPlayerProfile();
  pauseSync(false);
  switchBtn.innerHTML = '🔄 Switch Player';
  setBusy(false);
  sfx.click();
  openProfileEditor();
}

function setPinVisible(on) {
  pinInput.type = on ? 'text' : 'password';
  pinToggle.textContent = on ? '🙈' : '👁️';
  pinToggle.setAttribute('aria-pressed', String(on));
  pinToggle.setAttribute('aria-label', on ? 'Hide PIN' : 'Show PIN');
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
      <button type="button" class="player-edit" aria-haspopup="dialog" aria-expanded="false" aria-controls="profile-modal" title="Change avatar or switch player" aria-label="Change avatar or switch player">✏️</button>
    </div>
    <div class="player-guide">
      <span class="player-guide-label">Your Guide</span>
      <span class="player-avatar" role="img"><img class="avatar-img" alt="" draggable="false" decoding="async"></span>
    </div>`;
  card.querySelector('.player-edit').addEventListener('click', openProfileEditor);
  watchImgFail(card);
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
        ${AVATARS.map(a => `<button type="button" class="avatar-option" role="radio" aria-checked="false" data-avatar="${a.id}" aria-label="${a.name} ${a.petName}"><span class="avatar-pic" data-emoji="${a.emoji}" aria-hidden="true">${avatarImgHTML(a.id)}</span><span class="avatar-name">${a.name}</span><span class="avatar-pet">${a.petName}</span></button>`).join('')}
      </div>
      <div class="profile-login">
        <div class="profile-fields">
          <div class="profile-field">
            <label class="profile-label" for="profile-nickname">Nickname</label>
            <input id="profile-nickname" class="profile-input" type="text" maxlength="${NICKNAME_MAX * 2}" autocomplete="off" spellcheck="false" placeholder="Max 16 letters">
          </div>
          <div class="profile-field">
            <label class="profile-label" for="profile-pin">5-Digit PIN</label>
            <div class="pin-wrap">
              <input id="profile-pin" class="profile-input pin-input" type="password" inputmode="numeric" pattern="\\d{5}" maxlength="5" autocomplete="off" placeholder="e.g. 12345">
              <button type="button" class="pin-toggle" aria-pressed="false" aria-label="Show PIN">👁️</button>
            </div>
          </div>
        </div>
        <p class="profile-note">New player? Just pick a name &amp; 5-digit PIN! Returning? Enter the same ones to load your progress!</p>
      </div>
      <p class="profile-current" hidden>Playing as <b></b></p>
      <p class="profile-hint" role="alert" aria-live="assertive"></p>
      <button type="submit" class="profile-start"></button>
      <button type="button" class="profile-switch" hidden>🔄 Switch Player</button>
    </form>`;
  document.body.append(modal);
  form = modal.querySelector('form');
  input = modal.querySelector('#profile-nickname');
  pinInput = modal.querySelector('#profile-pin');
  pinToggle = modal.querySelector('.pin-toggle');
  hint = modal.querySelector('.profile-hint');
  grid = modal.querySelector('.avatar-grid');
  closeBtn = modal.querySelector('.profile-close');
  heading = modal.querySelector('.profile-title');
  sub = modal.querySelector('.profile-sub');
  startBtn = modal.querySelector('.profile-start');
  switchBtn = modal.querySelector('.profile-switch');
  loginBox = modal.querySelector('.profile-login');
  currentBox = modal.querySelector('.profile-current');
  watchImgFail(modal);
  grid.addEventListener('animationend', event => event.target.classList?.remove('boing'));

  form.addEventListener('submit', submit);
  closeBtn.addEventListener('click', closeEditor);
  switchBtn.addEventListener('click', switchPlayer);
  pinToggle.addEventListener('click', () => { setPinVisible(pinInput.type === 'password'); pinInput.focus(); });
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
    const i = AVATARS.findIndex(a => a.id === selected);
    const next = i < 0 ? AVATARS[dir > 0 ? 0 : AVATARS.length - 1].id : AVATARS[(i + dir + AVATARS.length) % AVATARS.length].id;
    selectAvatar(next, { sound: true });
    grid.querySelector(`[data-avatar="${next}"]`)?.focus();
  });
  // Live limit to 16 real characters (emoji / Chinese safe), and clear the hint while typing.
  let composing = false; // do not cut Chinese input in the middle of typing (IME)
  input.addEventListener('input', () => {
    if (input.value && hint.textContent) showHint('');
    const parts = chars(input.value);
    if (parts.length > NICKNAME_MAX && !composing) input.value = parts.slice(0, NICKNAME_MAX).join('');
  });
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => {
    composing = false;
    const parts = chars(input.value);
    if (parts.length > NICKNAME_MAX) input.value = parts.slice(0, NICKNAME_MAX).join('');
  });
  // PIN: numbers only, 5 at most.
  pinInput.addEventListener('input', () => {
    const digits = pinInput.value.replace(/\D/g, '').slice(0, 5);
    if (digits !== pinInput.value) pinInput.value = digits;
    if (hint.textContent) showHint('');
  });
  // Keep keys inside the window: Escape closes (when editing), Tab stays in the window,
  // and nothing reaches the game's own Escape handler.
  modal.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeEditor(); }
    else if (event.key === 'Tab') {
      const items = [...form.querySelectorAll('button, input')].filter(el => el.tabIndex !== -1 && !el.disabled && el.offsetParent !== null);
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
  if (loggedIn()) {
    // Re-save once so a repaired / upgraded record (id, avatarId converted from an old emoji, avatarName) is kept.
    try { localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile)); } catch { /* ignore */ }
    // Let listeners that load later in this tick subscribe first.
    setTimeout(() => fireReady(false), 0);
  } else {
    openProfileEditor(); // first visit, or an older save without a PIN
  }
  window.__playerProfile = { getAvatar, getAvatarImage, toAvatarId, getPlayerProfile, savePlayerProfile, openProfileEditor, switchPlayer, clearPlayerProfile, whenPlayerProfileReady, isOpen };
}
