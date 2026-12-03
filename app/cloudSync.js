// Cloud Save: nickname + 5-digit PIN login, auto sync (2 s debounce) and the leaderboard data.
// Backend: Google Apps Script web app (API_URL below).
//
// CORS: every POST uses Content-Type text/plain (a "simple request", no preflight), body = JSON.stringify(...).
//   login -> { action: 'login', nickname, pin, avatar }
//   sync  -> { action: 'sync', nickname, pin, avatar, badges, rules, visitDays,
//              progress: { discoveredRules, unlockedBadges, badgeProgress, visitDates } }
//   GET   -> { status: 'ok', leaderboard: [...] }
//
// The progress lives in the same localStorage keys the game already uses, so a cloud restore is a 1:1 copy:
//   rules  : "cyber-safety-archipelago:discovered:v1" -> ["landmark-id", ...]          (main.js)
//   badges : "island-kingdom:badges:v1" -> { unlocked: { id: time }, progress: { id: n } } (badgeSystem.js)
//   visits : "island_kingdom_visit_dates" -> ["YYYY-MM-DD", ...]                       (this file)
//
// Window events:
//   'cloudProgressLoaded' -> the saved progress was replaced (cloud restore / switch player); main.js re-reads it.
//   'islandToast' detail { text, celebrate } -> main.js shows its toast.

import { BADGES } from './badgeSystem.js';
import { SAFETY_GUIDE, TOTAL_RULES } from './safetyData.js';
import { getPlayerProfile } from './playerProfile.js';

export const API_URL = 'https://script.google.com/macros/s/AKfycbyXLOnsFpASH2TZmVeQ3Wg-O9o-YF40vRQooD2q7Vkj3qbPj5SXVwIYJlfWoRUmgtXqYA/exec';
export const RULES_KEY = 'cyber-safety-archipelago:discovered:v1';
export const BADGES_KEY = 'island-kingdom:badges:v1';
export const VISITS_KEY = 'island_kingdom_visit_dates';
// Badge progress saved before the Badge Book existed (badgeSystem.js reads these too).
const OLD_BADGE_KEYS = ['cyber-safety-archipelago:quiz-badge:v1', 'cyber-safety-archipelago:privacy-badge:v1'];
export const PIN_PATTERN = /^\d{5}$/;
export const TOTAL_BADGES = BADGES.length;
export { TOTAL_RULES };
const SYNC_DELAY = 2000;
const TIMEOUT = 15000;

const BADGE_IDS = new Set(BADGES.map(b => b.id));
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------- Local progress ----------
const readJSON = (key, fallback) => {
  try { const v = JSON.parse(localStorage.getItem(key) ?? 'null'); return v ?? fallback; } catch { return fallback; }
};
const writeJSON = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } };

export function todayString(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Cleans any progress shape (local or from the cloud) into one form.
// unlockedBadges may arrive as a list of ids or as { id: time }; both are accepted.
function normalize(p = {}) {
  if (typeof p === 'string') { try { p = JSON.parse(p); } catch { p = {}; } }
  if (!p || typeof p !== 'object') p = {};
  const rules = [...new Set((Array.isArray(p.discoveredRules) ? p.discoveredRules : []).filter(id => SAFETY_GUIDE[id]))];
  const unlocked = {};
  const ub = p.unlockedBadges;
  if (Array.isArray(ub)) ub.forEach(id => { if (BADGE_IDS.has(id)) unlocked[id] = 1; });
  else if (ub && typeof ub === 'object') {
    const map = ub.unlocked && typeof ub.unlocked === 'object' ? ub.unlocked : ub; // also accept the whole badge state
    for (const [id, v] of Object.entries(map)) if (BADGE_IDS.has(id) && v) unlocked[id] = typeof v === 'number' ? v : 1;
  }
  const progress = {};
  const bp = p.badgeProgress ?? (ub && !Array.isArray(ub) ? ub.progress : null);
  if (bp && typeof bp === 'object') for (const [id, n] of Object.entries(bp)) if (BADGE_IDS.has(id) && Number(n) > 0) progress[id] = Number(n);
  const visitDates = [...new Set((Array.isArray(p.visitDates) ? p.visitDates : []).filter(d => typeof d === 'string' && DATE_RE.test(d)))].sort();
  return { discoveredRules: rules, unlocked, progress, visitDates };
}

export function readLocalProgress() {
  const badgeState = readJSON(BADGES_KEY, {});
  const unlocked = { ...(badgeState?.unlocked || {}) };
  if (readJSON(OLD_BADGE_KEYS[0], null) === 1 && !unlocked.cyber_quiz) unlocked.cyber_quiz = 1;
  if (readJSON(OLD_BADGE_KEYS[1], null) === 1 && !unlocked.privacy_sorter) unlocked.privacy_sorter = 1;
  return normalize({
    discoveredRules: readJSON(RULES_KEY, []),
    unlockedBadges: unlocked, badgeProgress: badgeState?.progress || {},
    visitDates: readJSON(VISITS_KEY, [])
  });
}

function writeLocalProgress(p) {
  writeJSON(RULES_KEY, p.discoveredRules);
  writeJSON(BADGES_KEY, { unlocked: p.unlocked, progress: p.progress });
  writeJSON(VISITS_KEY, p.visitDates);
}

// Union of two progress records: nothing a player earned on either device is lost.
function merge(a, b) {
  const unlocked = { ...b.unlocked };
  for (const [id, t] of Object.entries(a.unlocked)) unlocked[id] = unlocked[id] ? Math.min(unlocked[id], t) : t;
  const progress = { ...b.progress };
  for (const [id, n] of Object.entries(a.progress)) progress[id] = Math.max(progress[id] || 0, n);
  return {
    discoveredRules: [...new Set([...a.discoveredRules, ...b.discoveredRules])],
    unlocked, progress,
    visitDates: [...new Set([...a.visitDates, ...b.visitDates])].sort()
  };
}

export function scoreOf({ badges = 0, rules = 0, visitDays = 0 } = {}) {
  return Number(badges) * 100 + Number(rules) * 10 + Number(visitDays) * 50;
}
export function countsOf(p = readLocalProgress()) {
  const counts = { badges: Object.keys(p.unlocked).length, rules: p.discoveredRules.length, visitDays: p.visitDates.length };
  return { ...counts, score: scoreOf(counts) };
}

const announce = () => window.dispatchEvent(new CustomEvent('cloudProgressLoaded'));
export const toast = (text, celebrate = false) => window.dispatchEvent(new CustomEvent('islandToast', { detail: { text, celebrate } }));

// Cloud restore. replace: true drops the local progress first (it belonged to another player).
export function restoreProgress(cloudProgress, { replace = false } = {}) {
  const cloud = normalize(cloudProgress);
  const merged = replace ? cloud : merge(readLocalProgress(), cloud);
  writeLocalProgress(merged);
  announce();
  return merged;
}

// Shared tablet: wipe this device's progress so the next student starts clean (it is safe in the cloud).
export function clearLocalProgress() {
  try { [RULES_KEY, BADGES_KEY, VISITS_KEY, ...OLD_BADGE_KEYS].forEach(k => localStorage.removeItem(k)); } catch { /* ignore */ }
  announce();
}

// Daily check-in: adds today's local date once. Returns true when it was a new day.
export function recordVisitToday() {
  const dates = normalize({ visitDates: readJSON(VISITS_KEY, []) }).visitDates;
  const today = todayString();
  if (dates.includes(today)) return false;
  dates.push(today); dates.sort();
  writeJSON(VISITS_KEY, dates);
  return true;
}

// ---------- Network ----------
async function request(url, options = {}) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), TIMEOUT) : 0;
  try {
    const res = await fetch(url, { ...options, redirect: 'follow', signal: ctrl?.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    try { return JSON.parse(text); } catch { throw new Error('Bad reply from the server'); }
  } finally { clearTimeout(timer); }
}
const post = body => request(API_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'text/plain;charset=utf-8' },
  body: JSON.stringify(body)
});

// The backend may say WRONG_PIN in status, code, error or message.
export const isWrongPin = reply => /WRONG_PIN/i.test(JSON.stringify(reply ?? ''));

// Returns { ok, isNew, profile, wrongPin, offline, error }. Never throws.
export async function login({ nickname, pin, avatar }) {
  try {
    const reply = await post({ action: 'login', nickname, pin, avatar });
    if (isWrongPin(reply)) return { ok: false, wrongPin: true };
    if (reply?.status !== 'ok') return { ok: false, error: reply?.message || reply?.error || 'Server error' };
    let profile = reply.profile ?? {};
    if (typeof profile === 'string') { try { profile = JSON.parse(profile); } catch { profile = {}; } }
    return { ok: true, isNew: reply.isNew !== false && reply.isNew !== 'false', profile };
  } catch (error) {
    return { ok: false, offline: true, error: String(error?.message || error) };
  }
}

function buildSyncBody() {
  const me = getPlayerProfile();
  if (!me?.pin || !PIN_PATTERN.test(me.pin)) return null;
  const p = readLocalProgress();
  const counts = countsOf(p);
  return {
    action: 'sync', nickname: me.nickname, pin: me.pin, avatar: me.avatarId,
    badges: counts.badges, rules: counts.rules, visitDays: counts.visitDays,
    progress: {
      discoveredRules: p.discoveredRules,
      unlockedBadges: Object.keys(p.unlocked),  // list of the 12 badge ids that are unlocked
      badgeProgress: p.progress,                // half-way steps, e.g. { stranger_blocker: 1 }
      visitDates: p.visitDates
    }
  };
}

let syncTimer = 0, syncing = null, again = false, paused = false;
export const syncState = { lastOk: 0, lastError: '' };

export async function syncNow() {
  clearTimeout(syncTimer); syncTimer = 0;
  if (paused) return false;
  if (syncing) { again = true; return syncing; }
  const body = buildSyncBody();
  if (!body) return false;
  syncing = (async () => {
    try {
      const reply = await post(body);
      if (reply?.status === 'ok') { syncState.lastOk = Date.now(); syncState.lastError = ''; return true; }
      syncState.lastError = isWrongPin(reply) ? 'WRONG_PIN' : String(reply?.message || reply?.error || 'error');
    } catch (error) {
      syncState.lastError = String(error?.message || error); // offline: stay quiet, the next change tries again
    }
    return false;
  })();
  try { return await syncing; } finally {
    syncing = null;
    if (again) { again = false; scheduleSync(); }
  }
}

// Called on every change (new rule, badge, avatar, new day). Waits 2 s so a burst sends one request.
export function scheduleSync() {
  if (paused || !getPlayerProfile()?.pin) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow, SYNC_DELAY);
}
// True while a save is waiting for its 2 s or is on its way.
export const syncPending = () => Boolean(syncTimer || syncing);
// While logging in / switching player, hold back syncs so half-written data is never sent.
export function pauseSync(on) { paused = Boolean(on); if (paused) { clearTimeout(syncTimer); syncTimer = 0; } }

export async function fetchLeaderboard() {
  const reply = await request(API_URL, { method: 'GET' });
  if (reply?.status !== 'ok' || !Array.isArray(reply.leaderboard)) throw new Error(reply?.message || 'No leaderboard');
  return reply.leaderboard;
}

// Background wiring: daily check-in, sync on avatar change, and a last try when the tab is hidden.
let started = false;
export function initCloudSync() {
  if (started) return;
  started = true;
  const checkIn = () => { if (getPlayerProfile() && recordVisitToday()) scheduleSync(); };
  // Every time the game opens with a saved login: add today's check-in and send the latest progress in the background.
  window.addEventListener('playerProfileReady', () => { recordVisitToday(); scheduleSync(); });
  // Tablets often stay open overnight: check the date again when the page comes back.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkIn();
    else if (syncTimer) syncNow(); // flush a waiting save before the tab sleeps
  });
  window.addEventListener('playerProfileChanged', () => scheduleSync());
  window.__cloudSync = { syncNow, scheduleSync, readLocalProgress, countsOf, fetchLeaderboard, syncState };
}
