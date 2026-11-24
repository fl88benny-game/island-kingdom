import * as THREE from 'three';
import { NPC_RADIUS } from '../shared/navGraph.js';
import { playTrapShock } from './strangerSystem.js';

// "The Glitchy Gamer" event: one online gamer walks across all 7 islands.
// Click -> a game-style chat with 2 buttons (random order, CEFR A1–A2).
// After a choice the gamer glitches into pixel cubes and a new one appears 5 seconds later.
// Runs on its own, next to the Stranger event.

export const GAMER_RESPAWN_MS = 5000;

// good: the safe button. oops: the unsafe one. A safe choice counts toward the Fair Play Badge.
export const GAMER_SCRIPTS = Object.freeze([
  { id: 'A', kind: 'trap', topic: 'Game bullying',
    message: 'Haha! Your house in this game is ugly! I am going to destroy it right now!',
    good: { label: '🚫 Block & play with friends only', text: 'Great job! Block mean players and change settings to play only with people you know.' },
    oops: { label: 'Fight back with angry words', text: 'Do not fight online bullies! Just block them right away.' } },
  { id: 'B', kind: 'trap', topic: 'Spending money in a club',
    message: "Join our secret game club! Buy this cool sword for $20 now! Just type your parents' card number!",
    good: { label: '🛑 Say no & ask a trusted adult first', text: 'Smart! Always ask a trusted adult before joining clubs or buying anything online.' },
    oops: { label: 'Type the card number to buy it', text: "Watch out! Never type payment info or buy things without an adult's permission." } },
  { id: 'C', kind: 'trap', topic: 'Online fight',
    message: 'You lost the match! You are the worst player ever! Come fight me in the chat!',
    good: { label: '🚫 Stay polite & block them', text: 'Awesome! Good digital citizens do not join online fights. Stay polite and block!' },
    oops: { label: 'Yell back in the chat', text: 'Careful! Fighting online only makes things worse. Ignore and block them.' } },
  { id: 'D', kind: 'friendly', topic: 'Friendly teammate',
    message: 'Good game! You play really well. Want to team up for the next round?',
    good: { label: "🎮 Sure, let's play!", text: 'Nice! Playing with polite gamers is fun and safe when no private info is asked.' },
    oops: { label: '🚫 Block them right away', text: 'Staying careful is good, and this gamer was actually being friendly and safe!' } }
]);

const RESULT_TITLES = { good: 'Safe move!', oops: 'Oops! Not the best move.', gentle: 'Good thinking!' };
const NEON = '#ff3fd2', CYAN = '#3ff2ff';
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: .02, flatShading: true, ...extra });

function part(parent, geometry, color, position, extra) {
  const m = new THREE.Mesh(geometry, mat(color, extra));
  m.position.set(...position); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
// Glowing parts: brighter at night (the same idea as userData.nightEmissive in the islands).
function glowPart(parent, geometry, color, position, base = .5) {
  const m = part(parent, geometry, color, position, { emissive: color, emissiveIntensity: base });
  m.userData.nightEmissive = true; m.userData.emissiveIntensity = base;
  return m;
}

function makeTag() {
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 80;
  const g = canvas.getContext('2d');
  g.fillStyle = '#16213f'; g.strokeStyle = NEON; g.lineWidth = 6;
  g.beginPath(); g.roundRect(8, 8, 304, 64, 14); g.fill(); g.stroke();
  g.fillStyle = CYAN; g.font = '900 36px Nunito, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('Gamer ▶', 160, 42);
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  sprite.scale.set(1.3, .32, 1); sprite.position.set(0, 1.95, 0); return sprite;
}

// Cute low-poly gamer: navy hoodie with neon trim, glowing magenta headphones,
// a cyan visor and a little game controller. Faces +Z.
function createGamerModel() {
  const root = new THREE.Group(); root.name = 'glitchy-gamer';
  root.userData = { id: 'glitchy-gamer', name: 'Online Gamer', type: 'gamer', interactive: true, gamer: true, radius: NPC_RADIUS };
  const body = new THREE.Group(); root.add(body);
  const hoodie = '#24306b', hoodieDark = '#1a2350';
  part(body, new THREE.CylinderGeometry(.22, .27, .5, 6), hoodie, [0, .55, 0]);
  glowPart(body, new THREE.CylinderGeometry(.275, .275, .05, 6), CYAN, [0, .32, 0], .35);
  part(body, new THREE.BoxGeometry(.26, .12, .04), hoodieDark, [0, .5, .23]);          // front pocket
  glowPart(body, new THREE.BoxGeometry(.14, .03, .02), NEON, [0, .67, .235], .4);       // neon stripe
  part(body, new THREE.TorusGeometry(.17, .05, 5, 8), hoodieDark, [0, .82, -.02]).rotation.x = Math.PI / 2; // hood ring
  const head = new THREE.Group(); head.position.set(0, 1.07, 0); body.add(head);
  part(head, new THREE.IcosahedronGeometry(.26, 1), '#f2d6bf', [0, 0, 0]);
  const hair = part(head, new THREE.IcosahedronGeometry(.275, 1), '#3a2b4a', [0, .08, -.04]); hair.scale.set(1, .75, 1);
  part(head, new THREE.ConeGeometry(.08, .16, 4), '#3a2b4a', [.08, .3, .02]).rotation.z = -.4;   // spiky hair
  part(head, new THREE.ConeGeometry(.07, .14, 4), '#3a2b4a', [-.06, .3, .05]).rotation.z = .35;
  // Geometric visor goggles.
  const visor = glowPart(head, new THREE.BoxGeometry(.4, .1, .06), CYAN, [0, .02, .23], .55);
  visor.material.transparent = true; visor.material.opacity = .9;
  part(head, new THREE.BoxGeometry(.06, .025, .02), '#c25d6b', [0, -.11, .245]);         // smile
  // Glowing headphones.
  glowPart(head, new THREE.TorusGeometry(.29, .035, 5, 12, Math.PI), NEON, [0, .02, 0], .6);
  for (const side of [-1, 1]) {
    const cup = glowPart(head, new THREE.CylinderGeometry(.09, .09, .08, 8), NEON, [side * .29, 0, 0], .7);
    cup.rotation.z = Math.PI / 2;
    part(head, new THREE.CylinderGeometry(.06, .06, .085, 8), '#2a1d3a', [side * .3, 0, 0]).rotation.z = Math.PI / 2;
  }
  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * .25, .76, 0); body.add(arm);
    part(arm, new THREE.CylinderGeometry(.065, .07, .3, 5), hoodie, [0, -.12, 0]);
    part(arm, new THREE.IcosahedronGeometry(.06, 0), '#f2d6bf', [0, -.29, 0]); arms.push(arm);
    const leg = new THREE.Group(); leg.position.set(side * .1, .3, 0); body.add(leg);
    part(leg, new THREE.BoxGeometry(.12, .18, .12), '#2c2c3a', [0, -.09, 0]);
    part(leg, new THREE.BoxGeometry(.14, .08, .21), '#ffffff', [0, -.21, .03]);
    glowPart(leg, new THREE.BoxGeometry(.145, .02, .1), side < 0 ? CYAN : NEON, [0, -.19, .1], .4); legs.push(leg);
  }
  // Little game controller in the left hand.
  const pad = new THREE.Group(); pad.position.set(0, -.3, .08); arms[0].add(pad);
  part(pad, new THREE.BoxGeometry(.2, .05, .1), '#3a3f5c', [0, 0, 0]);
  glowPart(pad, new THREE.BoxGeometry(.03, .02, .03), NEON, [.05, .035, 0], .6);
  glowPart(pad, new THREE.BoxGeometry(.03, .02, .03), CYAN, [-.05, .035, 0], .6);

  const hit = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.8, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = .9; root.add(hit);
  root.add(makeTag());
  const materials = [];
  root.traverse(o => {
    if ((o.isMesh && o !== hit) || o.isSprite) materials.push({
      material: o.material, emissive: o.material.emissive?.clone(), night: Boolean(o.userData.nightEmissive),
      base: o.userData.emissiveIntensity ?? o.material.emissiveIntensity, opacity: o.material.opacity ?? 1 });
  });
  return { root, body, arms, legs, materials };
}

// Glitch effect: a burst of little neon pixel cubes.
function createPixelBurst(position) {
  const group = new THREE.Group(); group.position.copy(position);
  const cubes = [];
  const colors = [NEON, CYAN, '#24306b', '#ffe066'];
  for (let i = 0; i < 16; i++) {
    const color = colors[i % colors.length];
    const m = new THREE.Mesh(new THREE.BoxGeometry(.14, .14, .14),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .5, flatShading: true, transparent: true, opacity: 1, depthWrite: false }));
    const angle = i / 16 * Math.PI * 2;
    m.position.set(Math.cos(angle) * .1, .3 + (i % 4) * .25, Math.sin(angle) * .1);
    m.userData.velocity = new THREE.Vector3(Math.cos(angle) * (.6 + Math.random() * .7), .4 + Math.random() * 1.1, Math.sin(angle) * (.6 + Math.random() * .7));
    m.userData.spin = new THREE.Vector3(Math.random() * 6, Math.random() * 6, 0);
    group.add(m); cubes.push(m);
  }
  return { group, cubes, t: 0 };
}

const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function createGlitchyGamerSystem(navGraph, root, { onOpen, onClose, onResult } = {}) {
  const group = new THREE.Group(); group.name = 'glitchy-gamer-event';
  const walkIds = Object.keys(navGraph.nodes).filter(id => navGraph.nodes[id].kind === 'walk');
  const randomNode = () => walkIds[Math.floor(Math.random() * walkIds.length)];

  let gamer = null, burst = null, respawnAt = 0, lastScriptId = null;
  let open = false, typeTimer = 0, spawnCount = 0, night = 0;

  root.innerHTML = `
    <div class="gamer-box" role="dialog" aria-labelledby="gamer-name">
      <span class="gamer-name" id="gamer-name"><span aria-hidden="true">🎧</span> Online Gamer</span>
      <button type="button" class="gamer-close" data-gamer="close" aria-label="Leave the chat">×</button>
      <div class="gamer-content"></div>
    </div>`;
  const content = root.querySelector('.gamer-content');

  function typeText(el, text) {
    cancelAnimationFrame(typeTimer);
    const start = performance.now();
    const tick = now => {
      const n = Math.min(text.length, Math.floor((now - start) / 1000 * 55));
      el.textContent = text.slice(0, n);
      if (n < text.length) typeTimer = requestAnimationFrame(tick);
    };
    el.textContent = ''; typeTimer = requestAnimationFrame(tick);
  }

  function renderChat() {
    const s = gamer.script;
    // Random left/right order so players read the buttons, not remember places.
    const buttons = shuffle(['good', 'oops']);
    content.innerHTML = `
      <p class="gamer-chip">🎮 In-game chat</p>
      <p class="gamer-text"></p>
      <div class="gamer-actions">
        ${buttons.map(k => `<button type="button" class="btn gamer-choice" data-gamer="choose" data-pick="${k}">${escapeHTML(s[k].label)}</button>`).join('')}
      </div>`;
    typeText(content.querySelector('.gamer-text'), s.message);
  }

  function renderResult(tone, text, extra = '') {
    cancelAnimationFrame(typeTimer);
    content.innerHTML = `
      <div class="gamer-result ${tone}">
        <strong>${RESULT_TITLES[tone]}</strong>
        <p>${escapeHTML(text)}</p>
        ${extra}
      </div>
      <p class="gamer-next">A new gamer will log in in 5 seconds.</p>
      <div class="gamer-actions end"><button type="button" class="btn btn-primary" data-gamer="close">OK</button></div>`;
    content.querySelector('[data-gamer="close"]').focus({ preventScroll: true });
  }

  function choose(pick) {
    if (!gamer || gamer.state !== 'talking') return;
    const script = gamer.script;
    // Wrong button: a real trap (bully, card number, online fight) is 'oops' with the red flash.
    // Blocking the friendly gamer is only too careful, so it stays a gentle hint.
    const tone = pick === 'good' ? 'good' : script.kind === 'trap' ? 'oops' : 'gentle';
    renderResult(tone, script[pick].text);
    if (tone === 'oops') playTrapShock(root.querySelector('.gamer-box'));
    // onResult may return progress HTML (e.g. "Fair Play Badge: 1 / 2").
    const extra = onResult?.({ tone, safe: tone === 'good', script });
    if (extra) content.querySelector('.gamer-result').insertAdjacentHTML('beforeend', extra);
    if (tone === 'good' && script.kind === 'friendly') { gamer.state = 'cheering'; gamer.cheerT = 0; }
    else glitchOut();
  }

  function glitchOut() {
    if (!gamer || gamer.state === 'glitching') return;
    gamer.state = 'glitching'; gamer.glitchT = 0;
    for (const m of gamer.materials) { m.material.transparent = true; }
  }

  function removeGamer() {
    if (!gamer) return;
    burst = createPixelBurst(gamer.root.position); group.add(burst.group);
    group.remove(gamer.root);
    gamer.root.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); });
    gamer = null;
    respawnAt = performance.now() + GAMER_RESPAWN_MS;
  }

  function spawn() {
    const choices = GAMER_SCRIPTS.filter(s => s.id !== lastScriptId);
    const script = choices[Math.floor(Math.random() * choices.length)];
    lastScriptId = script.id;
    const model = createGamerModel();
    const current = randomNode();
    model.root.position.copy(navGraph.nodes[current].position);
    model.root.rotation.y = Math.random() * Math.PI * 2;
    model.root.scale.setScalar(.01);
    group.add(model.root);
    spawnCount++;
    gamer = { ...model, script, current, path: [], progress: 0, heading: model.root.rotation.y,
      phase: 0, wait: .8, state: 'appearing', appearT: 0, glow: 0, hovered: false };
    respawnAt = 0;
  }

  function plan() {
    const target = randomNode();
    gamer.path = navGraph.findPath(gamer.current, target).slice(1);
  }

  const turnToward = (heading, dt, rate = 8) => {
    const r = gamer.root.rotation;
    const delta = Math.atan2(Math.sin(heading - r.y), Math.cos(heading - r.y));
    r.y += delta * (1 - Math.exp(-rate * dt));
  };

  root.addEventListener('click', event => {
    const el = event.target.closest('[data-gamer]');
    if (!el) return;
    if (el.dataset.gamer === 'choose') choose(el.dataset.pick);
    else if (el.dataset.gamer === 'close') api.close();
  });

  spawn();

  const api = {
    group,
    get isOpen() { return open; },
    get current() { return gamer; },
    get spawnCount() { return spawnCount; },
    get respawnIn() { return respawnAt ? Math.max(0, respawnAt - performance.now()) : 0; },
    owns(object) { for (let o = object; o; o = o.parent) if (o.userData?.gamer) return gamer?.state === 'walking' || gamer?.state === 'talking'; return false; },
    isPart(object) { for (let o = object; o; o = o.parent) if (o.userData?.gamer || o.parent === group) return true; return false; },
    setHovered(value) { if (gamer) gamer.hovered = Boolean(value); },
    setNight(value) { night = value; },
    talk() {
      if (!gamer || gamer.state !== 'walking') return false;
      gamer.state = 'talking'; open = true;
      root.classList.add('open'); root.removeAttribute('aria-hidden');
      renderChat();
      onOpen?.(gamer.root.position);
      root.querySelector('.gamer-choice')?.focus({ preventScroll: true });
      return true;
    },
    close() {
      if (!open) return;
      open = false; cancelAnimationFrame(typeTimer);
      root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
      // Leaving mid-chat: the gamer just walks on.
      if (gamer?.state === 'talking') { gamer.state = 'walking'; gamer.wait = .6; }
      onClose?.();
    },
    update(delta, camera) {
      const dt = Math.min(Math.max(delta, 0), .08);
      if (burst) {
        burst.t += dt;
        for (const c of burst.cubes) {
          c.userData.velocity.y -= 2.2 * dt;
          c.position.addScaledVector(c.userData.velocity, dt);
          c.rotation.x += c.userData.spin.x * dt; c.rotation.y += c.userData.spin.y * dt;
          c.scale.setScalar(Math.max(.01, 1 - burst.t * 1.1));
          c.material.opacity = Math.max(0, 1 - burst.t * 1.3);
        }
        if (burst.t > .8) {
          group.remove(burst.group);
          burst.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); });
          burst = null;
        }
      }
      if (!gamer) { if (respawnAt && performance.now() >= respawnAt) spawn(); return; }

      const g = gamer;
      g.glow = THREE.MathUtils.damp(g.glow, g.hovered && g.state === 'walking' ? 1 : 0, 12, dt);
      for (const m of g.materials) {
        if (!m.emissive) continue;
        m.material.emissive.copy(m.emissive).lerp(new THREE.Color('#ffd6f6'), g.glow * .25);
        // Headphones and neon trim glow more at night.
        m.material.emissiveIntensity = m.night ? m.base * (1 + night * 1.6) : m.base + g.glow * .15;
      }

      if (g.state === 'appearing') {
        g.appearT += dt;
        const k = Math.min(1, g.appearT / .45);
        g.root.scale.setScalar(Math.max(.01, k) * (1 + Math.sin(k * Math.PI) * .15));
        g.root.visible = Math.floor(g.appearT * 20) % 2 === 0 || k >= 1; // log-in flicker
        if (k >= 1) { g.root.visible = true; g.root.scale.setScalar(1); g.state = 'walking'; }
        return;
      }
      if (g.state === 'glitching') {
        // Fast blinking, shaking and shrinking, then it breaks into pixel cubes.
        g.glitchT += dt;
        const k = Math.min(1, g.glitchT / .55);
        g.root.visible = Math.floor(g.glitchT * 24) % 2 === 0;
        g.root.scale.set(Math.max(.01, 1 - k * .7), Math.max(.01, 1 - k), Math.max(.01, 1 - k * .7));
        g.body.position.x = (Math.random() - .5) * .12 * (1 - k);
        if (k >= 1) removeGamer();
        return;
      }
      if (g.state === 'talking' || g.state === 'cheering') {
        const p = g.root.position;
        turnToward(Math.atan2(camera.position.x - p.x, camera.position.z - p.z), dt);
        g.legs.forEach(l => { l.rotation.x = THREE.MathUtils.damp(l.rotation.x, 0, 10, dt); });
        g.arms[0].rotation.x = THREE.MathUtils.damp(g.arms[0].rotation.x, -.5, 10, dt); // holds the controller up
        if (g.state === 'cheering') {
          g.cheerT += dt;
          g.body.position.y = Math.abs(Math.sin(g.cheerT * 9)) * .18;
          g.arms[1].rotation.z = Math.min(1, g.cheerT * 4) * 2.6;
          if (g.cheerT > 1.2) glitchOut();
        } else {
          g.body.position.y = THREE.MathUtils.damp(g.body.position.y, 0, 10, dt);
          g.arms[1].rotation.x = THREE.MathUtils.damp(g.arms[1].rotation.x, 0, 10, dt);
        }
        return;
      }
      // Walking across the islands.
      g.arms[1].rotation.z = THREE.MathUtils.damp(g.arms[1].rotation.z, 0, 10, dt);
      g.arms[0].rotation.x = THREE.MathUtils.damp(g.arms[0].rotation.x, -.5, 8, dt);
      if (g.wait > 0) {
        g.wait -= dt;
        g.body.position.y = THREE.MathUtils.damp(g.body.position.y, 0, 10, dt);
        g.legs.forEach(l => { l.rotation.x = THREE.MathUtils.damp(l.rotation.x, 0, 8, dt); });
        return;
      }
      if (!g.path.length) { plan(); if (!g.path.length) { g.wait = 1; return; } }
      let remaining = dt * 1.25;
      while (remaining > 1e-8 && g.path.length) {
        const a = navGraph.nodes[g.current], b = navGraph.nodes[g.path[0]];
        const length = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z) || 1e-6;
        const step = Math.min(remaining, length - g.progress);
        g.progress += step; remaining -= step;
        const t = g.progress / length;
        g.root.position.set(THREE.MathUtils.lerp(a.position.x, b.position.x, t), 0, THREE.MathUtils.lerp(a.position.z, b.position.z, t));
        g.heading = Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
        if (g.progress >= length - 1e-8) {
          g.current = g.path.shift(); g.progress = 0;
          if (!g.path.length) g.wait = 1.2 + Math.random() * 2;
        }
      }
      turnToward(g.heading, dt, 10);
      // A bouncy, energetic gamer walk.
      g.phase += dt * 9;
      g.body.position.y = Math.abs(Math.sin(g.phase)) * .07;
      g.arms[1].rotation.x = Math.sin(g.phase + Math.PI) * .35;
      g.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(g.phase + i * Math.PI) * .4; });
    }
  };
  return api;
}
