// 🏆 Island Kingdom Leaderboard: top 50 players from the cloud save (cloudSync.js).
// Opened by the 🏆 Leaderboard button (top right). Shows rank, 3D clay avatar, nickname ("You" highlighted),
// badges / rules / visit days and the score: Badges ×100 + Rules ×10 + Visit Days ×50.

import { sfx } from './audioSystem.js';
import { avatarImgHTML, getAvatar, getPlayerProfile, watchImgFail } from './playerProfile.js';
import { fetchLeaderboard, countsOf, scoreOf, syncNow, syncPending, TOTAL_BADGES, TOTAL_RULES } from './cloudSync.js';

const TOP = 50;
const MEDALS = ['🥇', '🥈', '🥉'];
const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = v => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : 0);
const sameName = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

// Accepts the field names a sheet row may use, and works out the score if it is missing.
function toRow(entry) {
  const badges = num(entry.badges), rules = num(entry.rules), visitDays = num(entry.visitDays ?? entry.days);
  const score = entry.score != null && entry.score !== '' ? num(entry.score) : scoreOf({ badges, rules, visitDays });
  return { nickname: String(entry.nickname ?? entry.name ?? '?'), avatar: entry.avatar ?? entry.avatarId, badges, rules, visitDays, score };
}

let root = null, list = null, statusEl = null, refreshBtn = null, openBtn = null, mineEl = null, bannerEl = null;
let open = false, loading = false, lastFocus = null;
let afterCelebrate = null; // first full clear: opens the certificate when this board closes

function rowHTML(row, rank, me) {
  const a = getAvatar(row.avatar);
  const medal = MEDALS[rank - 1];
  return `<li class="lb-row${me ? ' me' : ''}${medal ? ' top' : ''}">
    <span class="lb-rank" aria-label="Rank ${rank}">${medal ?? rank}</span>
    <span class="lb-avatar" data-emoji="${a.emoji}" aria-hidden="true">${avatarImgHTML(a.id)}</span>
    <span class="lb-name"><b>${esc(row.nickname)}</b>${me ? '<i class="lb-you">You</i>' : ''}</span>
    <span class="lb-stats">
      <span title="Badges">🏆 ${row.badges}/${TOTAL_BADGES}</span>
      <span title="Rules">📖 ${row.rules}/${TOTAL_RULES}</span>
      <span title="Visit days">📅 ${row.visitDays}d</span>
    </span>
    <span class="lb-score">⭐ ${row.score.toLocaleString('en-US')} pts</span>
  </li>`;
}

function renderMine(found) {
  const me = getPlayerProfile();
  if (!me || found) { mineEl.hidden = true; return; }
  const c = countsOf();
  mineEl.hidden = false;
  mineEl.innerHTML = `Not on the board yet? Keep exploring, <b>${esc(me.nickname)}</b>! Your score: <b>⭐ ${c.score.toLocaleString('en-US')} pts</b>`;
}

// waitFor: a save that must reach the sheet first (the Mission Complete forced sync).
async function load(waitFor = null) {
  if (loading && !waitFor) return;
  loading = true;
  refreshBtn.disabled = true;
  refreshBtn.classList.add('spinning');
  statusEl.hidden = false;
  statusEl.className = 'lb-status';
  statusEl.textContent = '⏳ Loading...';
  try {
    // A save may still be waiting (2 s debounce): send it first so your own row is up to date.
    if (waitFor) {
      statusEl.textContent = '☁️ Saving your perfect score...';
      await Promise.race([waitFor, new Promise(r => setTimeout(r, 10000))]);
      statusEl.textContent = '⏳ Loading...';
    } else if (syncPending()) await Promise.race([syncNow(), new Promise(r => setTimeout(r, 5000))]);
    const rows = (await fetchLeaderboard()).map(toRow).sort((a, b) => b.score - a.score).slice(0, TOP);
    const me = getPlayerProfile();
    let found = false;
    list.innerHTML = rows.map((row, i) => {
      const mine = Boolean(me) && sameName(row.nickname, me.nickname);
      found ||= mine;
      return rowHTML(row, i + 1, mine);
    }).join('');
    statusEl.hidden = rows.length > 0;
    statusEl.textContent = rows.length ? '' : 'No players yet. Be the first one!';
    renderMine(found);
    list.querySelector('.lb-row.me')?.scrollIntoView({ block: 'nearest' });
  } catch {
    list.innerHTML = '';
    statusEl.className = 'lb-status error';
    statusEl.textContent = '📴 Cannot load the leaderboard. Check the Internet and tap Refresh.';
    renderMine(false);
  } finally {
    loading = false;
    refreshBtn.disabled = false;
    refreshBtn.classList.remove('spinning');
  }
}

// 🎉 First full clear (12/12 badges + 62/62 rules): called once by main.js.
// Shows the celebration banner on top, opens the board (or refreshes it if it is open)
// and waits for the forced cloud sync, so the player sees their new rank at once.
// onCertificate: called once when the player taps 🎓 View My Certificate or closes this board.
export function showMissionComplete({ waitFor = null, onCertificate = null } = {}) {
  if (!root) return;
  bannerEl.hidden = false;
  afterCelebrate = onCertificate;
  bannerEl.querySelector('.lb-cert-btn').hidden = !onCertificate;
  if (open) load(waitFor);
  else openLeaderboard({ waitFor });
}

export function openLeaderboard({ waitFor = null } = {}) {
  if (open || !root) return;
  open = true;
  lastFocus = document.activeElement;
  root.classList.add('open');
  root.setAttribute('aria-hidden', 'false');
  openBtn?.setAttribute('aria-expanded', 'true');
  sfx.click();
  root.querySelector('.lb-close').focus({ preventScroll: true });
  load(waitFor);
}

export function closeLeaderboard() {
  if (!open) return;
  open = false;
  bannerEl.hidden = true; // the celebration banner is for that one opening only
  root.classList.remove('open');
  root.setAttribute('aria-hidden', 'true');
  openBtn?.setAttribute('aria-expanded', 'false');
  if (lastFocus instanceof HTMLElement && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  // First full clear: closing the board leads straight to the 🎓 certificate.
  const next = afterCelebrate; afterCelebrate = null; next?.();
}

export function initLeaderboard({ button } = {}) {
  if (root) return;
  openBtn = button;
  root = document.createElement('div');
  root.id = 'leaderboard';
  root.className = 'lb-modal';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="lb-backdrop" data-lb="close"></div>
    <section class="lb-window" role="dialog" aria-modal="true" aria-labelledby="lb-title" aria-describedby="lb-sub">
      <header class="lb-head">
        <div>
          <h2 id="lb-title">🏆 Island Kingdom Leaderboard</h2>
          <p id="lb-sub" class="lb-sub">Score = Badges ×100 + Rules ×10 + Visit Days ×50</p>
        </div>
        <div class="lb-actions">
          <button type="button" class="lb-refresh" data-lb="refresh">🔄 Refresh</button>
          <button type="button" class="lb-close" data-lb="close" aria-label="Close the leaderboard">✕</button>
        </div>
      </header>
      <div class="lb-celebrate" role="status" hidden>
        <p class="lb-celebrate-title">🎉 Mission Complete! You mastered all 62 Rules &amp; 12 Badges!</p>
        <button type="button" class="btn btn-primary lb-cert-btn" data-lb="certificate" hidden>🎓 View My Certificate</button>
      </div>
      <p class="lb-status" role="status" aria-live="polite"></p>
      <ol class="lb-list" aria-labelledby="lb-title"></ol>
      <p class="lb-mine" hidden></p>
    </section>`;
  document.body.append(root);
  list = root.querySelector('.lb-list');
  statusEl = root.querySelector('.lb-status');
  refreshBtn = root.querySelector('.lb-refresh');
  mineEl = root.querySelector('.lb-mine');
  bannerEl = root.querySelector('.lb-celebrate');
  watchImgFail(list);
  root.addEventListener('click', event => {
    const action = event.target.closest('[data-lb]')?.dataset.lb;
    if (action === 'close' || action === 'certificate') closeLeaderboard(); // certificate: closing opens it
    else if (action === 'refresh') { sfx.click(); load(); }
  });
  // Escape closes; keys stay inside the window and do not reach the game.
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeLeaderboard(); }
    else if (event.key === 'Tab') {
      const items = [...root.querySelectorAll('.lb-actions button, .lb-cert-btn')].filter(b => !b.disabled && !b.hidden && !b.closest('[hidden]'));
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    event.stopPropagation();
  });
  button?.addEventListener('click', () => (open ? closeLeaderboard() : openLeaderboard()));
  window.__leaderboard = { open: openLeaderboard, celebrate: showMissionComplete, close: closeLeaderboard, refresh: load, get isOpen() { return open; } };
}
