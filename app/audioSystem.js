// Island Kingdom audio: cozy background music (BGM) + soft synthesized sound effects (SFX).
// - BGM: ./chiisanaashiato.mp3 (next to index.html), looped, gentle volume.
//   Browsers block autoplay, so it starts on the player's first tap/click/key press (unless muted).
// - SFX: tiny Web Audio sounds, no extra files: click, discover, success, oops, fanfare.
// - The two switches (Music / Sounds) are saved in localStorage.

const MUSIC_SRC = './chiisanaashiato.mp3';
const MUSIC_VOLUME = 0.3;
const STORAGE_KEY = 'island-kingdom:audio:v1';

const settings = { music: true, sfx: true };
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  if (saved && typeof saved === 'object') {
    if (typeof saved.music === 'boolean') settings.music = saved.music;
    if (typeof saved.sfx === 'boolean') settings.sfx = saved.sfx;
  }
} catch { /* private mode: use defaults */ }
const saveSettings = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* ignore */ } };

// ---------- Web Audio (SFX) ----------
let ctx = null, master = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9;
    // A soft low-pass keeps every sound round and never sharp.
    const soften = ctx.createBiquadFilter(); soften.type = 'lowpass'; soften.frequency.value = 5200;
    master.connect(soften).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

// One soft note: quick attack, smooth decay.
function tone(freq, { at = 0, dur = 0.25, type = 'triangle', vol = 0.1, attack = 0.012, slideTo = null } = {}) {
  const c = audio(); if (!c) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator(), gain = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur * 0.8);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(vol, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}
// A little bell: base tone + a quiet bright overtone.
function bell(freq, at, dur = 0.7, vol = 0.09) {
  tone(freq, { at, dur, type: 'sine', vol, attack: 0.006 });
  tone(freq * 2.01, { at, dur: dur * 0.45, type: 'sine', vol: vol * 0.28, attack: 0.004 });
}

let lastSfxAt = 0, lastFanfareAt = 0;
function play(fn) {
  lastSfxAt = performance.now();
  if (!settings.sfx) return;
  try { fn(); } catch { /* no sound, no problem */ }
}

export const sfx = {
  // Wooden bubble "pop" for buttons, camera moves, windows.
  click: () => play(() => {
    tone(620, { dur: 0.09, type: 'sine', vol: 0.11, attack: 0.004, slideTo: 380 });
    tone(1240, { dur: 0.04, type: 'triangle', vol: 0.025, attack: 0.002 });
  }),
  // Even softer pop (talking to someone, "OK" outcomes).
  pop: () => play(() => tone(520, { dur: 0.12, type: 'sine', vol: 0.09, attack: 0.005, slideTo: 760 })),
  // Ding-dong for opening a rule card. A new rule gets an extra sparkle.
  discover: (isNew = false) => play(() => {
    bell(783.99, 0); bell(659.25, 0.16, 0.8);
    if (isNew) bell(1318.5, 0.34, 0.5, 0.05);
  }),
  // Happy rising chord: right answer, match, desk part fixed, helped a walker.
  success: () => play(() => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { at: i * 0.07, dur: 0.32, vol: 0.085 }));
  }),
  // Gentle low "uh-oh": wrong answer or trap. Low and soft, never a harsh buzz.
  oops: () => play(() => {
    tone(330, { dur: 0.22, type: 'sine', vol: 0.11, slideTo: 300 });
    tone(247, { at: 0.16, dur: 0.32, type: 'sine', vol: 0.1, slideTo: 220 });
  }),
  // Short celebration tune: badge unlocked or a walker transformed.
  fanfare: (delay = 0) => {
    const now = performance.now();
    if (now - lastFanfareAt < 1200) return; // badge + transform at the same moment: play once
    lastFanfareAt = now;
    play(() => {
      const notes = [[523.25, 0], [659.25, 0.11], [783.99, 0.22], [1046.5, 0.36]];
      notes.forEach(([f, at]) => tone(f, { at: delay + at, dur: 0.22, vol: 0.09 }));
      // Final sparkly chord.
      [1046.5, 1318.5, 1567.98].forEach(f => tone(f, { at: delay + 0.36, dur: 0.75, type: 'triangle', vol: 0.06 }));
      bell(2093, delay + 0.5, 0.6, 0.035);
    });
  }
};

// ---------- Background music ----------
const music = new Audio(MUSIC_SRC);
music.loop = true; music.preload = 'auto'; music.volume = 0;
let musicStarted = false, fadeTimer = 0;
function fadeTo(target, ms, then) {
  clearInterval(fadeTimer);
  const from = music.volume, steps = Math.max(1, Math.round(ms / 50)); let i = 0;
  fadeTimer = setInterval(() => {
    i++; music.volume = Math.min(1, Math.max(0, from + (target - from) * (i / steps)));
    if (i >= steps) { clearInterval(fadeTimer); then?.(); }
  }, 50);
}
function startMusic() {
  if (!settings.music || document.hidden) return;
  music.play().then(() => { musicStarted = true; fadeTo(MUSIC_VOLUME, 1500); }).catch(() => { /* wait for a real tap */ });
}
function stopMusic() { fadeTo(0, 400, () => music.pause()); }

// ---------- Toggle buttons ----------
let musicBtn = null, sfxBtn = null;
function renderButtons() {
  if (musicBtn) {
    musicBtn.setAttribute('aria-pressed', String(settings.music));
    musicBtn.innerHTML = `<span aria-hidden="true">${settings.music ? '🎵' : '🔇'}</span> Music ${settings.music ? 'On' : 'Off'}`;
    musicBtn.title = settings.music ? 'Turn the music off' : 'Turn the music on';
  }
  if (sfxBtn) {
    sfxBtn.setAttribute('aria-pressed', String(settings.sfx));
    sfxBtn.innerHTML = `<span aria-hidden="true">${settings.sfx ? '🔊' : '🔈'}</span> Sounds ${settings.sfx ? 'On' : 'Off'}`;
    sfxBtn.title = settings.sfx ? 'Turn the sound effects off' : 'Turn the sound effects on';
  }
}

export function setMusic(on) {
  settings.music = Boolean(on); saveSettings(); renderButtons();
  if (settings.music) startMusic(); else stopMusic();
}
export function setSfx(on) {
  settings.sfx = Boolean(on); saveSettings(); renderButtons();
  if (settings.sfx) sfx.click();
}

export function initAudio({ musicButton, sfxButton } = {}) {
  musicBtn = musicButton ?? null; sfxBtn = sfxButton ?? null;
  renderButtons();
  musicBtn?.addEventListener('click', () => setMusic(!settings.music));
  sfxBtn?.addEventListener('click', () => setSfx(!settings.sfx));

  // First tap/click/key anywhere starts the music (browsers need a real user gesture).
  const unlock = event => {
    if (musicBtn && event.target instanceof Node && musicBtn.contains(event.target)) return; // the Music button handles itself
    audio();
    if (!musicStarted) startMusic();
  };
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) document.addEventListener(type, unlock, { capture: true, passive: true });

  // Every button click gets a "pop", unless the click already made its own sound (right/wrong, ding-dong...).
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target.closest('button, [role="button"], summary') : null;
    if (!target || target === musicBtn || target === sfxBtn || target.disabled) return;
    const clickAt = performance.now();
    setTimeout(() => { if (lastSfxAt < clickAt) sfx.click(); }, 0);
  }, true);

  // Pause the music while the tab is hidden, and bring it back softly.
  document.addEventListener('visibilitychange', () => {
    if (!musicStarted || !settings.music) return;
    if (document.hidden) music.pause(); else startMusic();
  });
}

// Small hook for automated checks.
export const audioState = () => ({ ...settings, musicStarted, musicPaused: music.paused, musicVolume: music.volume, src: music.currentSrc || MUSIC_SRC });

// Start the background music now (call from inside a click/tap handler). Respects the Music switch.
export function playMusic() {
  audio();
  if (!musicStarted) startMusic();
}
