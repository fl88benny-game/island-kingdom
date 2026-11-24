import * as THREE from 'three';
import { NPC_RADIUS } from '../shared/navGraph.js';

// "Mysterious Stranger" event: one cloaked figure wanders the islands. Clicking starts a
// two-step chat that begins with a safe topic and may slowly turn into a trap (CEFR A1–A2).
// Block or finish the chat -> the Stranger vanishes, and a new one appears 5 seconds later.

export const RESPAWN_MS = 5000;
const BLOCK = '🚫 Block Stranger';

export const STRANGER_SCRIPTS = Object.freeze([
  {
    id: 'A', kind: 'trap', topic: 'Free gift for your address',
    step1: {
      text: 'Hi! I love that video game too! Do you play it after school?',
      reply: 'Yes, it is really fun!',
      block: { tone: 'gentle', text: 'Good to be careful! Wait and see if they ask for private info next time.' }
    },
    step2: {
      text: 'You are so cool! I want to send you a free gift. Tell me your home address!',
      reply: 'Sure! Here is my address.',
      replyResult: { tone: 'trap', text: 'Oops! That was a trap! Never give your home address to strangers. Tell an adult you trust!' },
      block: { tone: 'good', text: 'Great job! You spotted the stranger danger sign and blocked them!' }
    }
  },
  {
    id: 'B', kind: 'trap', topic: 'Fake concert tickets',
    step1: {
      text: 'Hey! Do you like pop music? Who is your favorite singer?',
      reply: 'I love pop music!',
      block: { tone: 'gentle', text: 'Good to be careful! Wait and see if they ask for private info next time.' }
    },
    step2: {
      text: 'Awesome! I have free concert tickets! Click this link and type your email password: [free-tix.xyz]',
      reply: 'Cool! I will click the link.',
      replyResult: { tone: 'trap', text: 'Watch out! That is a phishing link! Never click strange links or share passwords.' },
      block: { tone: 'good', text: 'Smart move! You blocked a phishing scam!' }
    }
  },
  {
    id: 'C', kind: 'trap', topic: 'Fake student asks to meet',
    step1: {
      text: 'Hello! I am a student just like you. What is your favorite food?',
      reply: 'I like pizza and noodles!',
      block: { tone: 'gentle', text: 'Good to be careful! Wait and see if they ask for private info next time.' }
    },
    step2: {
      text: 'Yum! Can you send me a photo of yourself and meet me at the park alone?',
      reply: 'Okay, let\'s meet!',
      replyResult: { tone: 'trap', text: 'Danger! Never send photos or meet online strangers. Tell an adult you trust right away!' },
      block: { tone: 'good', text: 'Awesome! You stayed safe and blocked a dangerous stranger!' }
    }
  },
  {
    id: 'D', kind: 'safe', topic: 'Friendly chat about dream jobs',
    step1: {
      text: 'Hi! Nice weather on the island today. What is your dream job?',
      reply: 'I want to be a game maker!',
      block: { tone: 'gentle', text: 'Staying careful is good! This topic was actually safe to share.' }
    },
    step2: {
      text: 'That sounds super cool! Good luck with your dream. Have a nice day!',
      reply: 'Thanks! Have a nice day!',
      replyResult: { tone: 'good', text: 'Nice! Talking about dream jobs is safe when no private info is asked.', wave: true },
      block: { tone: 'gentle', text: 'It is okay to be careful, and this chat was actually safe!' }
    }
  }
]);

const RESULT_TITLES = { good: 'Great choice!', trap: 'That was a trap!', gentle: 'Good thinking!' };

// Warning effect for a real trap: a soft red screen flash + the chat box shakes.
// The flash layer is made once, sits on top of everything and never blocks clicks.
// Removing and re-adding the classes restarts the animations, so it plays every time.
export function playTrapShock(box) {
  let flash = document.getElementById('trap-flash');
  if (!flash) {
    flash = document.createElement('div');
    flash.id = 'trap-flash'; flash.className = 'trap-flash'; flash.setAttribute('aria-hidden', 'true');
    document.body.appendChild(flash);
  }
  flash.classList.remove('flash'); box?.classList.remove('trap-shake');
  void flash.offsetWidth; // reflow so the animations start again
  flash.classList.add('flash'); box?.classList.add('trap-shake');
}
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: .02, flatShading: true, ...extra });

function part(parent, geometry, color, position, extra) {
  const m = new THREE.Mesh(geometry, mat(color, extra));
  m.position.set(...position); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}

function makeTag() {
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 80;
  const g = canvas.getContext('2d');
  g.fillStyle = '#3a3550'; g.strokeStyle = '#9d8fc7'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(8, 8, 304, 64, 32); g.fill(); g.stroke();
  g.fillStyle = '#efeaff'; g.font = '800 38px Nunito, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('Stranger ?', 160, 42);
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  sprite.scale.set(1.35, .34, 1); sprite.position.set(0, 2.0, 0); return sprite;
}

// Cute but mysterious: long dark coat, hood, wide hat and round sunglasses. Faces +Z.
function createStrangerModel() {
  const root = new THREE.Group(); root.name = 'stranger';
  root.userData = { id: 'stranger', name: 'Stranger', type: 'stranger', interactive: true, stranger: true, radius: NPC_RADIUS };
  const body = new THREE.Group(); root.add(body);
  const coat = '#33304a', coatDark = '#26233a', trim = '#6d5fa3';
  part(body, new THREE.CylinderGeometry(.17, .3, .62, 7), coat, [0, .56, 0]);
  part(body, new THREE.CylinderGeometry(.305, .305, .05, 7), trim, [0, .3, 0]);
  for (const side of [-1, 1]) part(body, new THREE.BoxGeometry(.035, .4, .02), coatDark, [side * .05, .6, .2]).rotation.z = side * .15;
  part(body, new THREE.IcosahedronGeometry(.035, 0), '#c9b8ff', [0, .66, .215], { emissive: '#c9b8ff', emissiveIntensity: .4 });
  const head = new THREE.Group(); head.position.set(0, 1.08, 0); body.add(head);
  part(head, new THREE.IcosahedronGeometry(.27, 1), '#e9dccf', [0, 0, 0]);
  const hood = part(head, new THREE.IcosahedronGeometry(.32, 1), coatDark, [0, .02, -.06]); hood.scale.set(1.05, 1, .95);
  part(head, new THREE.CylinderGeometry(.42, .42, .04, 12), '#1f1c2e', [0, .24, 0]);
  part(head, new THREE.CylinderGeometry(.2, .24, .24, 10), '#1f1c2e', [0, .37, 0]);
  part(head, new THREE.CylinderGeometry(.245, .245, .05, 10), trim, [0, .29, 0]);
  for (const side of [-1, 1]) {
    const lens = part(head, new THREE.CylinderGeometry(.075, .075, .03, 10), '#15131f', [side * .1, 0, .255], { roughness: .3 });
    lens.rotation.x = Math.PI / 2;
    part(head, new THREE.IcosahedronGeometry(.018, 0), '#ffffff', [side * .1 + .025, .025, .275], { emissive: '#ffffff', emissiveIntensity: .5 });
  }
  part(head, new THREE.BoxGeometry(.08, .02, .02), '#15131f', [0, 0, .262]);
  part(head, new THREE.BoxGeometry(.08, .018, .02), '#8a6d6d', [0, -.12, .25]);
  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * .22, .8, 0); body.add(arm);
    part(arm, new THREE.CylinderGeometry(.06, .07, .32, 5), coat, [0, -.13, 0]);
    part(arm, new THREE.IcosahedronGeometry(.06, 0), '#1f1c2e', [0, -.31, 0]); arms.push(arm);
    const leg = new THREE.Group(); leg.position.set(side * .1, .28, 0); body.add(leg);
    part(leg, new THREE.BoxGeometry(.11, .16, .12), '#1f1c2e', [0, -.08, 0]);
    part(leg, new THREE.BoxGeometry(.13, .08, .2), '#141220', [0, -.2, .03]); legs.push(leg);
  }
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.8, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = .9; root.add(hit);
  const tag = makeTag(); root.add(tag);
  const materials = [];
  root.traverse(o => { if ((o.isMesh && o !== hit) || o.isSprite) materials.push({ material: o.material, emissive: o.material.emissive?.clone(), intensity: o.material.emissiveIntensity }); });
  return { root, body, arms, legs, materials };
}

function createPuff(position) {
  const group = new THREE.Group(); group.position.copy(position);
  const puffs = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.18 + Math.random() * .12, 0),
      new THREE.MeshStandardMaterial({ color: '#b7b0cc', flatShading: true, transparent: true, opacity: .9, depthWrite: false }));
    const angle = i / 9 * Math.PI * 2;
    m.position.set(Math.cos(angle) * .15, .4 + Math.random() * .6, Math.sin(angle) * .15);
    m.userData.velocity = new THREE.Vector3(Math.cos(angle) * .9, .6 + Math.random() * .5, Math.sin(angle) * .9);
    group.add(m); puffs.push(m);
  }
  return { group, puffs, t: 0 };
}

export function createStrangerSystem(navGraph, root, { onOpen, onClose, onResult } = {}) {
  const group = new THREE.Group(); group.name = 'stranger-event';
  const walkIds = Object.keys(navGraph.nodes).filter(id => navGraph.nodes[id].kind === 'walk');
  const randomNode = () => walkIds[Math.floor(Math.random() * walkIds.length)];

  let stranger = null;          // current walker state
  let puff = null;              // vanish smoke
  let respawnAt = 0;            // performance.now() time for the next Stranger
  let lastScriptId = null;
  let open = false, typeTimer = 0;
  let spawnCount = 0;

  // ---------- Dialogue box ----------
  root.innerHTML = `
    <div class="stranger-box" role="dialog" aria-labelledby="stranger-name">
      <span class="stranger-name" id="stranger-name"><span aria-hidden="true">🕶</span> Stranger</span>
      <button type="button" class="stranger-close" data-stranger="close" aria-label="Leave the chat">×</button>
      <div class="stranger-content"></div>
    </div>`;
  const content = root.querySelector('.stranger-content');

  function typeText(el, text) {
    cancelAnimationFrame(typeTimer);
    const start = performance.now();
    const tick = now => {
      const n = Math.min(text.length, Math.floor((now - start) / 1000 * 50));
      el.textContent = text.slice(0, n);
      if (n < text.length) typeTimer = requestAnimationFrame(tick);
    };
    el.textContent = ''; typeTimer = requestAnimationFrame(tick);
  }

  function renderStep(stepKey) {
    const step = stranger.script[stepKey];
    content.innerHTML = `
      <p class="stranger-step">Step ${stepKey === 'step1' ? 1 : 2} / 2</p>
      <p class="stranger-text"></p>
      <div class="stranger-actions">
        <button type="button" class="btn stranger-reply" data-stranger="reply">${escapeHTML(step.reply)}</button>
        <button type="button" class="btn stranger-block" data-stranger="block">${BLOCK}</button>
      </div>`;
    typeText(content.querySelector('.stranger-text'), step.text);
    stranger.stepKey = stepKey;
  }

  function renderResult(result) {
    cancelAnimationFrame(typeTimer);
    content.innerHTML = `
      <div class="stranger-result ${result.tone}">
        <strong>${RESULT_TITLES[result.tone]}</strong>
        <p>${escapeHTML(result.text)}</p>
      </div>
      <p class="stranger-next">A new stranger will appear in 5 seconds. Stay careful!</p>
      <div class="stranger-actions end"><button type="button" class="btn btn-primary" data-stranger="close">OK</button></div>`;
    content.querySelector('[data-stranger="close"]').focus({ preventScroll: true });
  }

  function choose(action) {
    if (!stranger || stranger.state !== 'talking') return;
    const step = stranger.script[stranger.stepKey];
    if (action === 'reply' && stranger.stepKey === 'step1') { renderStep('step2'); return; }
    const result = action === 'reply' ? step.replyResult : step.block;
    renderResult(result);
    // Only a real trap gets the red flash. Being extra careful keeps the gentle hint.
    if (result.tone === 'trap') playTrapShock(root.querySelector('.stranger-box'));
    onResult?.(result, stranger.script);
    // The event ends: wave goodbye on a happy ending, otherwise vanish right away.
    if (result.wave) { stranger.state = 'waving'; stranger.waveTime = 0; }
    else vanish();
  }

  function vanish() {
    if (!stranger || stranger.state === 'vanishing') return;
    stranger.state = 'vanishing'; stranger.vanishT = 0;
    for (const m of stranger.materials) { m.material.transparent = true; m.material.depthWrite = false; }
    puff = createPuff(stranger.root.position); group.add(puff.group);
  }

  function removeStranger() {
    if (!stranger) return;
    group.remove(stranger.root);
    stranger.root.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); });
    stranger = null;
    respawnAt = performance.now() + RESPAWN_MS;
  }

  function spawn() {
    const choices = STRANGER_SCRIPTS.filter(s => s.id !== lastScriptId);
    const script = choices[Math.floor(Math.random() * choices.length)];
    lastScriptId = script.id;
    const model = createStrangerModel();
    const current = randomNode();
    model.root.position.copy(navGraph.nodes[current].position);
    model.root.rotation.y = Math.random() * Math.PI * 2;
    model.root.scale.setScalar(.01);
    group.add(model.root);
    spawnCount++;
    stranger = { ...model, script, current, path: [], progress: 0, heading: model.root.rotation.y,
      phase: 0, wait: .8, state: 'appearing', appearT: 0, glow: 0, hovered: false, stepKey: 'step1' };
    respawnAt = 0;
  }

  function plan() {
    const target = randomNode();
    stranger.path = navGraph.findPath(stranger.current, target).slice(1);
  }

  const turnToward = (heading, dt, rate = 8) => {
    const r = stranger.root.rotation;
    const delta = Math.atan2(Math.sin(heading - r.y), Math.cos(heading - r.y));
    r.y += delta * (1 - Math.exp(-rate * dt));
  };

  root.addEventListener('click', event => {
    const action = event.target.closest('[data-stranger]')?.dataset.stranger;
    if (action === 'reply' || action === 'block') choose(action);
    else if (action === 'close') api.close();
  });

  spawn();

  const api = {
    group,
    get isOpen() { return open; },
    get current() { return stranger; },
    get spawnCount() { return spawnCount; },
    get respawnIn() { return respawnAt ? Math.max(0, respawnAt - performance.now()) : 0; },
    owns(object) { for (let o = object; o; o = o.parent) if (o.userData?.stranger) return stranger?.state === 'walking' || stranger?.state === 'talking'; return false; },
    isPart(object) { for (let o = object; o; o = o.parent) if (o.userData?.stranger || o.parent === group) return true; return false; },
    setHovered(value) { if (stranger) stranger.hovered = Boolean(value); },
    talk() {
      if (!stranger || stranger.state !== 'walking') return false;
      stranger.state = 'talking'; open = true;
      root.classList.add('open'); root.removeAttribute('aria-hidden');
      renderStep('step1');
      onOpen?.(stranger.root.position);
      root.querySelector('.stranger-reply')?.focus({ preventScroll: true });
      return true;
    },
    close() {
      if (!open) return;
      open = false; cancelAnimationFrame(typeTimer);
      root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
      // Leaving mid-chat: the Stranger simply walks on.
      if (stranger?.state === 'talking') { stranger.state = 'walking'; stranger.wait = .6; }
      onClose?.();
    },
    update(delta, camera) {
      const dt = Math.min(Math.max(delta, 0), .08);
      if (puff) {
        puff.t += dt;
        for (const m of puff.puffs) {
          m.position.addScaledVector(m.userData.velocity, dt);
          m.scale.setScalar(1 + puff.t * 2.2);
          m.material.opacity = Math.max(0, .9 - puff.t * 1.4);
        }
        if (puff.t > .7) {
          group.remove(puff.group);
          puff.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); });
          puff = null;
        }
      }
      if (!stranger) { if (respawnAt && performance.now() >= respawnAt) spawn(); return; }

      const s = stranger;
      s.glow = THREE.MathUtils.damp(s.glow, s.hovered && s.state === 'walking' ? 1 : 0, 12, dt);
      for (const m of s.materials) {
        if (!m.emissive) continue;
        m.material.emissive.copy(m.emissive).lerp(new THREE.Color('#d9ccff'), s.glow * .25);
      }

      if (s.state === 'appearing') {
        s.appearT += dt;
        s.root.scale.setScalar(THREE.MathUtils.clamp(s.appearT / .45, .01, 1) * (1 + Math.sin(Math.min(1, s.appearT / .45) * Math.PI) * .15));
        if (s.appearT >= .45) { s.root.scale.setScalar(1); s.state = 'walking'; }
        return;
      }
      if (s.state === 'vanishing') {
        s.vanishT += dt;
        const k = Math.min(1, s.vanishT / .6);
        s.root.scale.setScalar(Math.max(.01, 1 - k));
        s.root.rotation.y += dt * 12;
        s.root.position.y = k * .6;
        for (const m of s.materials) m.material.opacity = 1 - k;
        if (k >= 1) removeStranger();
        return;
      }
      if (s.state === 'talking' || s.state === 'waving') {
        const p = s.root.position;
        turnToward(Math.atan2(camera.position.x - p.x, camera.position.z - p.z), dt);
        s.legs.forEach(l => { l.rotation.x = THREE.MathUtils.damp(l.rotation.x, 0, 10, dt); });
        s.arms[0].rotation.x = THREE.MathUtils.damp(s.arms[0].rotation.x, 0, 10, dt);
        s.body.position.y = THREE.MathUtils.damp(s.body.position.y, 0, 10, dt);
        if (s.state === 'waving') {
          s.waveTime += dt;
          s.arms[1].rotation.z = Math.min(1, s.waveTime * 4) * (2.3 + Math.sin(s.waveTime * 10) * .35);
          if (s.waveTime > 1.3) vanish();
        } else s.arms[1].rotation.x = THREE.MathUtils.damp(s.arms[1].rotation.x, 0, 10, dt);
        return;
      }
      // Walking around the islands.
      s.arms[1].rotation.z = THREE.MathUtils.damp(s.arms[1].rotation.z, 0, 10, dt);
      if (s.wait > 0) {
        s.wait -= dt;
        s.body.position.y = THREE.MathUtils.damp(s.body.position.y, 0, 10, dt);
        s.legs.forEach(l => { l.rotation.x = THREE.MathUtils.damp(l.rotation.x, 0, 8, dt); });
        s.arms.forEach(a => { a.rotation.x = THREE.MathUtils.damp(a.rotation.x, 0, 8, dt); });
        return;
      }
      if (!s.path.length) { plan(); if (!s.path.length) { s.wait = 1; return; } }
      let remaining = dt * 1.0;
      while (remaining > 1e-8 && s.path.length) {
        const a = navGraph.nodes[s.current], b = navGraph.nodes[s.path[0]];
        const length = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z) || 1e-6;
        const step = Math.min(remaining, length - s.progress);
        s.progress += step; remaining -= step;
        const t = s.progress / length;
        s.root.position.set(THREE.MathUtils.lerp(a.position.x, b.position.x, t), 0, THREE.MathUtils.lerp(a.position.z, b.position.z, t));
        s.heading = Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
        if (s.progress >= length - 1e-8) {
          s.current = s.path.shift(); s.progress = 0;
          if (!s.path.length) s.wait = 1.5 + Math.random() * 2.5;
        }
      }
      turnToward(s.heading, dt, 10);
      // A sneaky, slightly slower tiptoe bounce.
      s.phase += dt * 7;
      s.body.position.y = Math.abs(Math.sin(s.phase)) * .05;
      s.arms.forEach((arm, i) => { arm.rotation.x = Math.sin(s.phase + i * Math.PI) * .25; });
      s.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(s.phase + i * Math.PI) * .35; });
    }
  };
  return api;
}
