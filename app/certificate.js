// 🎓 Excellent Digital Citizen Certificate.
// Unlocked by 12/12 badges + 62/62 rules (main.js decides and calls setCertificateUnlocked).
// - A cream-and-gold certificate window with the player's 3D animal "win" picture,
//   nickname, completion date and score.
// - 📥 Download Certificate: drawn with plain HTML5 Canvas (no CDN library, works on
//   offline or filtered school networks) as a 1200×900 PNG: IslandKingdom_Certificate_<Nickname>.png
// - A 🎓 Certificate button in the top-left HUD (next to the player card) once it is unlocked.
// - Changing the avatar updates the picture on the certificate at once.

import { sfx } from './audioSystem.js';
import { getPlayerProfile, getAvatar } from './playerProfile.js';
import { countsOf, TOTAL_BADGES, TOTAL_RULES } from './cloudSync.js';

// Relative to this file, so it works on localhost:4173 and on GitHub Pages alike.
const winImage = id => new URL(`./assets/avatars/celebration/${id}_win.png`, import.meta.url).href;
const DATES_KEY = 'island-kingdom:certificate:v1'; // { "<nickname lower>|_guest": "YYYY-MM-DD" }
const W = 1200, H = 900;

const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const playerKey = () => String(getPlayerProfile()?.nickname ?? '').trim().toLowerCase() || '_guest';
const nicknameOf = () => String(getPlayerProfile()?.nickname ?? '').trim() || 'Island Explorer';
const avatarIdOf = () => getAvatar(getPlayerProfile()?.avatarId).id;
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const readDates = () => { try { const v = JSON.parse(localStorage.getItem(DATES_KEY) ?? '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const ACHIEVEMENT = `For mastering all ${TOTAL_RULES} Digital Citizenship Rules and earning all ${TOTAL_BADGES} Island Badges in The Island Kingdom!`;

// The completion date is kept per player, so it stays the same every time the certificate is opened.
function completionDate() {
  const dates = readDates(), key = playerKey();
  if (!dates[key]) { dates[key] = today(); try { localStorage.setItem(DATES_KEY, JSON.stringify(dates)); } catch { /* ignore */ } }
  return dates[key];
}
const hasCertificateDate = () => Boolean(readDates()[playerKey()]);

let root = null, hudBtn = null, open = false, unlocked = false, lastFocus = null, onCloseOnce = null;

function info() {
  return { nickname: nicknameOf(), avatarId: avatarIdOf(), date: completionDate(), score: countsOf().score };
}

function render() {
  const d = info();
  const img = root.querySelector('.cert-hero img');
  if (img.dataset.avatar !== d.avatarId) { img.dataset.avatar = d.avatarId; img.src = winImage(d.avatarId); img.alt = `${getAvatar(d.avatarId).name} celebrating`; }
  root.querySelector('.cert-name').textContent = d.nickname;
  root.querySelector('.cert-date').textContent = `Date: ${d.date}`;
  root.querySelector('.cert-score').textContent = `Score: ${d.score.toLocaleString('en-US')} pts`;
}

function build() {
  root = document.createElement('div');
  root.id = 'certificate';
  root.className = 'cert-modal';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="cert-backdrop" data-cert="close"></div>
    <section class="cert-window" role="dialog" aria-modal="true" aria-labelledby="cert-title">
      <div class="cert-confetti" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <article class="cert-paper">
        <span class="cert-corner tl" aria-hidden="true"></span><span class="cert-corner tr" aria-hidden="true"></span>
        <span class="cert-corner bl" aria-hidden="true"></span><span class="cert-corner br" aria-hidden="true"></span>
        <span class="cert-shine" aria-hidden="true"></span>
        <h2 id="cert-title" class="cert-title">🎓 EXCELLENT DIGITAL CITIZEN</h2>
        <p class="cert-sub">Certificate of Achievement</p>
        <div class="cert-hero"><img alt="" draggable="false" decoding="async"></div>
        <p class="cert-presented">Presented to</p>
        <p class="cert-name"></p>
        <p class="cert-text">${esc(ACHIEVEMENT)}</p>
        <footer class="cert-foot">
          <span class="cert-date"></span>
          <span class="cert-seal"><b aria-hidden="true">🏝️</b><small>The Island Kingdom<br>Official Seal</small></span>
          <span class="cert-score"></span>
        </footer>
      </article>
      <div class="cert-actions">
        <button type="button" class="btn btn-primary cert-download" data-cert="download">📥 Download Certificate</button>
        <button type="button" class="btn btn-soft" data-cert="close">✕ Close</button>
      </div>
    </section>`;
  document.body.append(root);
  root.addEventListener('click', event => {
    const action = event.target.closest('[data-cert]')?.dataset.cert;
    if (action === 'close') closeCertificate();
    else if (action === 'download') downloadCertificate();
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeCertificate(); }
    else if (event.key === 'Tab') {
      const items = [...root.querySelectorAll('.cert-actions button')];
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    event.stopPropagation(); // keys stay inside the window and do not move the game camera
  });
}

export function openCertificate({ onClose = null } = {}) {
  if (!root) return;
  if (!unlocked) { window.dispatchEvent(new CustomEvent('islandToast', { detail: { text: `🔒 Collect all ${TOTAL_BADGES} badges and ${TOTAL_RULES} rules to unlock your certificate!` } })); return; }
  onCloseOnce = onClose;
  render();
  if (open) return;
  open = true;
  lastFocus = document.activeElement;
  root.classList.remove('replay'); void root.offsetWidth; root.classList.add('open', 'replay');
  root.setAttribute('aria-hidden', 'false');
  hudBtn?.setAttribute('aria-expanded', 'true');
  sfx.fanfare();
  root.querySelector('.cert-download').focus({ preventScroll: true });
}

export function closeCertificate() {
  if (!open) return;
  open = false;
  root.classList.remove('open');
  root.setAttribute('aria-hidden', 'true');
  hudBtn?.setAttribute('aria-expanded', 'false');
  if (lastFocus instanceof HTMLElement && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  const cb = onCloseOnce; onCloseOnce = null; cb?.();
}

// Shows or hides the 🎓 Certificate button. A player who has opened it once keeps it.
export function setCertificateUnlocked(on) {
  unlocked = Boolean(on) || hasCertificateDate();
  if (unlocked) completionDate(); // the first unlock fixes the completion date
  if (hudBtn) hudBtn.hidden = !unlocked;
  if (!unlocked && open) closeCertificate();
  return unlocked;
}
export const isCertificateUnlocked = () => unlocked;

// ---------- 📥 Download: draw the certificate on a 1200×900 canvas ----------
function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null); // still download, just without the picture
    img.src = src;
  });
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function wrapLines(g, text, maxWidth) {
  const words = text.split(' '), lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (g.measureText(test).width > maxWidth && line) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
function fitFont(g, text, weight, size, maxWidth, family) {
  do { g.font = `${weight} ${size}px ${family}`; size -= 2; } while (g.measureText(text).width > maxWidth && size > 20);
}
function corner(g, x, y, sx, sy) {
  g.save(); g.translate(x, y); g.scale(sx, sy);
  g.strokeStyle = '#c99a3c'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 70); g.quadraticCurveTo(0, 0, 70, 0); g.stroke();
  g.beginPath(); g.moveTo(14, 70); g.quadraticCurveTo(14, 14, 70, 14); g.stroke();
  g.fillStyle = '#e8b94f'; g.beginPath(); g.arc(30, 30, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff5d6'; g.beginPath(); g.arc(30, 30, 4, 0, Math.PI * 2); g.fill();
  g.restore();
}

export async function drawCertificate() {
  const d = info();
  const [img] = await Promise.all([loadImage(winImage(d.avatarId)), document.fonts?.ready?.catch?.(() => {})]);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  const FONT = 'Nunito, "Segoe UI", "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Microsoft JhengHei", sans-serif';
  const ink = '#5a4636', gold = '#c99a3c', soft = '#8a7563';

  // Paper + soft glow.
  const bg = g.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 760);
  bg.addColorStop(0, '#fffdf6'); bg.addColorStop(1, '#fbedcc');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // Gold double border.
  g.strokeStyle = '#e0b552'; g.lineWidth = 14; roundRect(g, 24, 24, W - 48, H - 48, 34); g.stroke();
  g.strokeStyle = gold; g.lineWidth = 3; roundRect(g, 48, 48, W - 96, H - 96, 24); g.stroke();
  corner(g, 62, 62, 1, 1); corner(g, W - 62, 62, -1, 1); corner(g, 62, H - 62, 1, -1); corner(g, W - 62, H - 62, -1, -1);
  // Ribbons in the top corners.
  [['#f7b3c4', 120], ['#7fcfb4', W - 120]].forEach(([color, x]) => {
    g.fillStyle = color; g.globalAlpha = .55;
    g.beginPath(); g.arc(x, 128, 10, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  });

  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  // Title + subtitle.
  g.fillStyle = '#9a6a14'; fitFont(g, '🎓 EXCELLENT DIGITAL CITIZEN', 900, 54, W - 260, FONT);
  g.fillText('🎓 EXCELLENT DIGITAL CITIZEN', W / 2, 140);
  g.fillStyle = soft; g.font = `italic 800 28px ${FONT}`;
  g.fillText('Certificate of Achievement', W / 2, 182);
  g.strokeStyle = '#e8c77a'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(W / 2 - 220, 204); g.lineTo(W / 2 + 220, 204); g.stroke();

  // The 3D animal celebration picture, in a gold ring.
  const cx = W / 2, cy = 352, r = 132;
  const halo = g.createRadialGradient(cx, cy, r * .6, cx, cy, r + 40);
  halo.addColorStop(0, 'rgba(255,226,140,.9)'); halo.addColorStop(1, 'rgba(255,226,140,0)');
  g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, r + 40, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff8e4'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  if (img) {
    g.save(); g.beginPath(); g.arc(cx, cy, r - 4, 0, Math.PI * 2); g.clip();
    g.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    g.restore();
  } else {
    g.font = `120px ${FONT}`; g.textBaseline = 'middle'; g.fillText(getAvatar(d.avatarId).emoji, cx, cy); g.textBaseline = 'alphabetic';
  }
  g.strokeStyle = '#e0b552'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();

  // Presented to + nickname.
  g.fillStyle = soft; g.font = `800 26px ${FONT}`;
  g.fillText('Presented to', W / 2, 536);
  g.fillStyle = ink; fitFont(g, d.nickname, 900, 64, W - 320, FONT);
  g.fillText(d.nickname, W / 2, 602);
  g.strokeStyle = '#e8c77a'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(W / 2 - 260, 622); g.lineTo(W / 2 + 260, 622); g.stroke();

  // Achievement text.
  g.fillStyle = ink; g.font = `700 25px ${FONT}`;
  wrapLines(g, ACHIEVEMENT, 760).forEach((line, i) => g.fillText(line, W / 2, 668 + i * 36));

  // Bottom: date, seal, score.
  g.font = `800 24px ${FONT}`; g.fillStyle = ink;
  g.textAlign = 'left'; g.fillText(`Date: ${d.date}`, 120, 780);
  g.textAlign = 'right'; g.fillText(`Score: ${d.score.toLocaleString('en-US')} pts`, W - 120, 780);
  g.textAlign = 'center';
  const sx = W / 2, sy = 768;
  const seal = g.createRadialGradient(sx - 14, sy - 14, 6, sx, sy, 56);
  seal.addColorStop(0, '#fff1b8'); seal.addColorStop(1, '#e0a73c');
  g.fillStyle = seal; g.beginPath();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, rr = i % 2 ? 50 : 56; g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); }
  g.closePath(); g.fill();
  g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.beginPath(); g.arc(sx, sy, 40, 0, Math.PI * 2); g.stroke();
  g.font = `40px ${FONT}`; g.textBaseline = 'middle'; g.fillText('🏝️', sx, sy + 2); g.textBaseline = 'alphabetic';
  g.fillStyle = '#9a6a14'; g.font = `900 15px ${FONT}`;
  g.fillText('The Island Kingdom Official Seal', sx, sy + 74);
  return canvas;
}

export async function downloadCertificate() {
  const btn = root?.querySelector('.cert-download');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Making your picture...'; }
  try {
    const canvas = await drawCertificate();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('No PNG');
    const safe = nicknameOf().replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '') || 'Player';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `IslandKingdom_Certificate_${safe}.png`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    sfx.success();
  } catch (error) {
    console.error(error);
    window.dispatchEvent(new CustomEvent('islandToast', { detail: { text: '😢 Cannot make the picture. Please try again.' } }));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '📥 Download Certificate'; }
  }
}

export function initCertificate({ button = null } = {}) {
  if (root) return;
  build();
  hudBtn = button;
  if (hudBtn) {
    hudBtn.hidden = true;
    hudBtn.addEventListener('click', () => (open ? closeCertificate() : openCertificate()));
  }
  // New avatar or nickname: the certificate follows at once.
  window.addEventListener('playerProfileChanged', () => { if (open) render(); });
  window.__certificate = { open: openCertificate, close: closeCertificate, download: downloadCertificate, draw: drawCertificate, get unlocked() { return unlocked; }, get isOpen() { return open; } };
}
