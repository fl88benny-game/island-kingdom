import * as THREE from 'three';
import { NPC_RADIUS } from '../shared/navGraph.js';
import { playTrapShock } from './strangerSystem.js';

// "The Rude Witch" event: a grumpy witch walks slowly across all 11 islands (and the glowing bridges).
// Click her -> she says a mean comment with red, clickable words. Tap the red words,
// then pick 1 of 3 new words (CEFR A1–A2).
//   Right pick: the red words turn green, she spins into a Kind Princess with gold & pink stars,
//               says thank you, then fades away when the chat closes.
//   Wrong pick: red flash + box shake + an orange warning. She vanishes as a witch.
// A new witch (with the next script) appears at a random place 5 seconds later.
// Runs on its own, next to the Stranger and the Glitchy Gamer.

export const WITCH_RESPAWN_MS = 5000;

// Each script: before + [red words] + after. One right option, two wrong ones.
export const WITCH_SCRIPTS = Object.freeze([
  { id: 'insult', topic: 'Free Speech vs. Insults',
    before: 'Your drawing is ', red: 'so ugly and stupid!',
    options: [
      { text: 'different from mine, and I like the colors!', right: true },
      { text: 'the worst art in the whole world!' },
      { text: 'trash! Delete it right now!' }
    ],
    thanks: 'Thank you! Free speech means sharing ideas kindly, not insulting others!',
    oops: "Oops! Free speech does not protect insults. Respect others' feelings!" },
  { id: 'hate', topic: 'Hate Speech',
    before: 'People from that country ', red: 'do not belong here!',
    options: [
      { text: 'have cool cultures we can learn from!', right: true },
      { text: 'should never use the internet!' },
      { text: 'are all bad and weird!' }
    ],
    thanks: 'You broke the spell! Attacking people for their race or country is a hate crime!',
    oops: 'Watch out! Attacking people for their country, race, or religion is hate speech!' },
  { id: 'rumor', topic: 'Defamation',
    before: 'Hey everyone! ', red: 'Leo stole money from the class! Share this!',
    options: [
      { text: "Let's check the truth first and not spread rumors.", right: true },
      { text: 'Tell all your friends Leo is a thief!' },
      { text: 'Post this fake news on every group chat!' }
    ],
    thanks: 'Yay! Spreading false rumors is defamation and breaks the law!',
    oops: "Stop! Spreading false rumors to hurt someone's name is defamation and illegal!" },
  { id: 'forward', topic: 'Report & Delete',
    before: 'Look at this mean post about Mia! ', red: "Let's forward it to everyone!",
    options: [
      { text: "Let's report and delete it right away!", right: true },
      { text: "Let's laugh and tag Mia in the comments!" },
      { text: "Let's copy it and send it to other schools!" }
    ],
    thanks: 'So kind! Good digital citizens report and delete mean messages—never forward them!',
    oops: 'No! Never forward hurtful posts about people you know. Report and delete them!' }
]);

const GOLD = '#f5c542', PINK = '#ff8fc8', PURPLE = '#3d2160', CLOAK = '#2a1838';
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: .02, flatShading: true, ...extra });
const reducedMotion = () => matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function part(parent, geometry, color, position, extra) {
  const m = new THREE.Mesh(geometry, mat(color, extra));
  m.position.set(...position); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
// Glowing parts: brighter at night (the same idea as userData.nightEmissive in the islands).
function glowPart(parent, geometry, color, position, base = .5, extra = {}) {
  const m = part(parent, geometry, color, position, { emissive: color, emissiveIntensity: base, ...extra });
  m.userData.nightEmissive = true; m.userData.emissiveIntensity = base;
  return m;
}

// Head label: built exactly like the Stranger / Gamer labels (320×80 canvas, 304×64 pill, 800 38px Nunito,
// sprite 1.35 × 0.34). Only the colours and the word change.
const TAG_Y = 2.32; // just above the tip of the tall witch hat (tip ≈ 2.1)
function tagTexture(text, fill, stroke, color) {
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 80;
  const g = canvas.getContext('2d');
  g.fillStyle = fill; g.strokeStyle = stroke; g.lineWidth = 6;
  g.beginPath(); g.roundRect(8, 8, 304, 64, 32); g.fill(); g.stroke();
  g.fillStyle = color; g.font = '800 38px Nunito, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 160, 42);
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const witchTag = () => tagTexture('Witch', '#3a2350', '#b98cff', '#f3e6ff');
const princessTag = () => tagTexture('Princess', '#fff2f8', GOLD, '#c2427f');
function makeTag() {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: witchTag(), depthWrite: false }));
  sprite.scale.set(1.35, .34, 1); sprite.position.set(0, TAG_Y, 0); return sprite;
}

// One soft 4-point star texture, shared by all star particles.
let starTexture = null;
function getStarTexture() {
  if (starTexture) return starTexture;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const glow = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  glow.addColorStop(0, 'rgba(255,255,255,1)'); glow.addColorStop(.25, 'rgba(255,255,255,.7)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 6 : 30, a = i / 8 * Math.PI * 2 - Math.PI / 2;
    g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
  }
  g.closePath(); g.fill();
  starTexture = new THREE.CanvasTexture(c); starTexture.colorSpace = THREE.SRGBColorSpace;
  return starTexture;
}

// Gold & pink star burst for the princess change (or purple smoke for a witch that leaves).
function createStarBurst(position, { colors = [GOLD, PINK, '#ffffff', '#ffd27a'], count = 34, speed = 1.6, life = 1.5, size = .26, rise = 1.1 } = {}) {
  const group = new THREE.Group(); group.position.copy(position);
  const stars = [];
  for (let i = 0; i < count; i++) {
    const color = colors[i % colors.length];
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: getStarTexture(), color, transparent: true, depthWrite: false }));
    const angle = i / count * Math.PI * 2 + Math.random() * .4;
    const up = .3 + Math.random();
    s.position.set(0, .7 + Math.random() * .6, 0);
    s.userData.velocity = new THREE.Vector3(Math.cos(angle) * speed * (.5 + Math.random() * .6), up * rise, Math.sin(angle) * speed * (.5 + Math.random() * .6));
    s.userData.size = size * (.6 + Math.random() * .8);
    s.userData.spin = (Math.random() - .5) * 6;
    s.scale.setScalar(s.userData.size);
    group.add(s); stars.push(s);
  }
  return { group, stars, t: 0, life };
}

// Cute low-poly witch with a hidden princess inside. Faces +Z.
function createWitchModel() {
  const root = new THREE.Group(); root.name = 'rude-witch';
  root.userData = { id: 'rude-witch', name: 'The Rude Witch', type: 'witch', interactive: true, witch: true, radius: NPC_RADIUS };
  const body = new THREE.Group(); root.add(body);
  const witch = new THREE.Group(); body.add(witch);       // hat, cloak, frown
  const princess = new THREE.Group(); body.add(princess); // crown, dress, smile
  princess.scale.setScalar(.01); princess.visible = false;

  // --- Witch: dark purple-black cloak ---
  part(witch, new THREE.ConeGeometry(.38, .98, 7), CLOAK, [0, .49, 0]);
  part(witch, new THREE.CylinderGeometry(.385, .385, .05, 7), '#4b2a6b', [0, .05, 0]);
  part(witch, new THREE.TorusGeometry(.15, .05, 5, 8), '#4b2a6b', [0, .9, 0]).rotation.x = Math.PI / 2; // collar
  glowPart(witch, new THREE.OctahedronGeometry(.04, 0), '#a76bff', [0, .78, .14], .6);               // cloak clasp

  // --- Princess: pink & gold dress ---
  part(princess, new THREE.ConeGeometry(.44, .9, 9), '#f7a6cf', [0, .45, 0]);
  glowPart(princess, new THREE.CylinderGeometry(.445, .445, .06, 9), GOLD, [0, .04, 0], .45, { metalness: .4, roughness: .4 });
  glowPart(princess, new THREE.CylinderGeometry(.27, .27, .04, 9), GOLD, [0, .42, 0], .35, { metalness: .4, roughness: .4 });
  part(princess, new THREE.CylinderGeometry(.15, .2, .28, 8), '#ffc9e2', [0, .86, 0]);          // top
  glowPart(princess, new THREE.CylinderGeometry(.205, .205, .04, 8), GOLD, [0, .73, 0], .4, { metalness: .4, roughness: .4 }); // belt
  glowPart(princess, new THREE.OctahedronGeometry(.045, 0), '#ff5fa8', [0, .88, .16], .6);       // heart gem
  for (const side of [-1, 1]) part(princess, new THREE.IcosahedronGeometry(.07, 0), '#ffb3d6', [side * .17, .96, 0]); // puff sleeves

  // --- Head (shared) ---
  const head = new THREE.Group(); head.position.set(0, 1.18, 0); body.add(head);
  part(head, new THREE.IcosahedronGeometry(.24, 1), '#f2dccb', [0, 0, 0]);
  const hair = part(head, new THREE.IcosahedronGeometry(.26, 1), '#4a2b63', [0, .02, -.06]); hair.scale.set(1.05, 1.05, .95);
  const hairBack = part(head, new THREE.BoxGeometry(.4, .34, .12), '#4a2b63', [0, -.18, -.14]);
  for (const side of [-1, 1]) {
    part(head, new THREE.BoxGeometry(.05, .05, .02), '#2a1d3a', [side * .085, .01, .225]);                         // eyes
    part(head, new THREE.IcosahedronGeometry(.035, 0), '#ffb0c0', [side * .14, -.07, .19]);                        // cheeks
  }
  // Grumpy eyebrows + frown (witch) / happy eyelashes + smile (princess).
  for (const side of [-1, 1]) part(witch, new THREE.BoxGeometry(.09, .022, .02), '#2a1d3a', [side * .085, 1.27, .228]).rotation.z = side * .38;
  part(witch, new THREE.TorusGeometry(.045, .012, 4, 8, Math.PI), '#9a3b4f', [0, 1.07, .225]);          // frown (arc up)
  const smile = part(princess, new THREE.TorusGeometry(.05, .013, 4, 8, Math.PI), '#d0466f', [0, 1.1, .225]);
  smile.rotation.z = Math.PI;                                                                            // smile (arc down)
  for (const side of [-1, 1]) part(princess, new THREE.BoxGeometry(.07, .018, .02), '#2a1d3a', [side * .085, 1.245, .228]).rotation.z = side * -.15;

  // --- Witch hat: deep purple, tall and a bit bent ---
  const hat = new THREE.Group(); hat.position.set(0, 1.36, 0); witch.add(hat);
  part(hat, new THREE.CylinderGeometry(.44, .44, .04, 12), PURPLE, [0, 0, 0]);
  const cone = part(hat, new THREE.ConeGeometry(.23, .58, 8), PURPLE, [0, .3, 0]);
  cone.rotation.z = .12;
  const tip = part(hat, new THREE.ConeGeometry(.09, .2, 6), PURPLE, [-.07, .64, 0]); tip.rotation.z = .7;
  glowPart(hat, new THREE.CylinderGeometry(.235, .235, .07, 8), '#7a3fb0', [0, .07, 0], .3);           // band
  glowPart(hat, new THREE.BoxGeometry(.08, .07, .02), '#c6ff6b', [0, .07, .235], .55);                  // buckle

  // --- Golden crown ---
  const crown = new THREE.Group(); crown.position.set(0, 1.4, 0); princess.add(crown);
  glowPart(crown, new THREE.CylinderGeometry(.19, .17, .1, 10, 1, true), GOLD, [0, 0, 0], .7, { metalness: .6, roughness: .3, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    glowPart(crown, new THREE.ConeGeometry(.045, .13, 4), GOLD, [Math.sin(a) * .17, .11, Math.cos(a) * .17], .7, { metalness: .6, roughness: .3 });
    glowPart(crown, new THREE.OctahedronGeometry(.025, 0), i % 2 ? '#ff5fa8' : '#7fd8ff', [Math.sin(a) * .19, .0, Math.cos(a) * .19], .8);
  }

  // --- Arms and a little wand ---
  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * .2, .9, 0); body.add(arm);
    part(arm, new THREE.CylinderGeometry(.055, .075, .32, 5), CLOAK, [0, -.13, 0]).userData.sleeve = true;
    part(arm, new THREE.IcosahedronGeometry(.055, 0), '#f2dccb', [0, -.3, 0]); arms.push(arm);
  }
  const wand = new THREE.Group(); wand.position.set(0, -.32, .06); wand.rotation.x = .9; arms[1].add(wand);
  part(wand, new THREE.CylinderGeometry(.015, .015, .32, 5), '#5a3a26', [0, .14, 0]);
  const wandTip = glowPart(wand, new THREE.OctahedronGeometry(.05, 0), '#a76bff', [0, .32, 0], .8);
  for (const side of [-1, 1]) part(body, new THREE.BoxGeometry(.11, .06, .17), '#1a1024', [side * .1, .03, .07]); // little shoes

  const hit = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 2.1, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 1.05; root.add(hit);
  const tag = makeTag(); root.add(tag);

  const materials = [];
  root.traverse(o => {
    if ((o.isMesh && o !== hit) || o.isSprite) materials.push({
      material: o.material, emissive: o.material.emissive?.clone(), night: Boolean(o.userData.nightEmissive),
      base: o.userData.emissiveIntensity ?? o.material.emissiveIntensity });
  });
  const sleeves = []; root.traverse(o => { if (o.userData.sleeve) sleeves.push(o.material); });
  return { root, body, witch, princess, hat, crown, arms, wand, wandTip, hair, hairBack, tag, sleeves, materials };
}

const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function createRudeWitchSystem(navGraph, root, { onOpen, onClose, onResult } = {}) {
  const group = new THREE.Group(); group.name = 'rude-witch-event';
  const walkIds = Object.keys(navGraph.nodes).filter(id => navGraph.nodes[id].kind === 'walk');
  const randomNode = () => walkIds[Math.floor(Math.random() * walkIds.length)];

  let witch = null, respawnAt = 0, open = false, typeTimer = 0, spawnCount = 0, night = 0;
  let deck = [], lastScriptId = null;
  const bursts = [];

  // Random order with no repeats: all 4 scripts play once before any comes back.
  function nextScript() {
    if (!deck.length) {
      deck = shuffle(WITCH_SCRIPTS);
      if (deck[0].id === lastScriptId && deck.length > 1) deck.push(deck.shift());
    }
    const s = deck.shift(); lastScriptId = s.id; return s;
  }

  root.innerHTML = `
    <div class="witch-box" role="dialog" aria-labelledby="witch-name">
      <span class="witch-name" id="witch-name"></span>
      <button type="button" class="witch-close" data-witch="close" aria-label="Leave the chat">×</button>
      <div class="witch-content"></div>
    </div>`;
  const box = root.querySelector('.witch-box');
  const nameEl = root.querySelector('.witch-name');
  const content = root.querySelector('.witch-content');
  const setName = isPrincess => {
    nameEl.innerHTML = isPrincess ? '<span aria-hidden="true">👑</span> Kind Princess' : '<span aria-hidden="true">🧙‍♀️</span> The Rude Witch';
    box.classList.toggle('princess', isPrincess);
  };

  function typeText(el, text, done) {
    cancelAnimationFrame(typeTimer);
    const start = performance.now();
    const tick = now => {
      const n = Math.min(text.length, Math.floor((now - start) / 1000 * 55));
      el.textContent = text.slice(0, n);
      if (n < text.length) typeTimer = requestAnimationFrame(tick); else done?.();
    };
    el.textContent = ''; typeTimer = requestAnimationFrame(tick);
  }

  function renderChat() {
    const s = witch.script;
    setName(false);
    content.innerHTML = `
      <p class="witch-chip">💬 Mean comment · ${escapeHTML(s.topic)}</p>
      <p class="witch-text"><span class="witch-before"></span><button type="button" class="witch-red" data-witch="red" hidden
        aria-label="Fix these words: ${escapeHTML(s.red)}">${escapeHTML(s.red)}</button></p>
      <p class="witch-help">✨ Tap the <b>red words</b> to fix them!</p>
      <div class="witch-options" role="group" aria-label="Pick kind words" hidden></div>`;
    const red = content.querySelector('.witch-red');
    typeText(content.querySelector('.witch-before'), s.before, () => { red.hidden = false; });
  }

  function showOptions() {
    if (!witch || witch.state !== 'talking') return;
    const s = witch.script;
    const red = content.querySelector('.witch-red');
    const list = content.querySelector('.witch-options');
    if (!list.hidden) return;
    red.classList.add('picked');
    content.querySelector('.witch-help').innerHTML = '🪄 Pick words that share an idea <b>kindly</b> and follow the law:';
    // Random order so players read the words, not remember places.
    const order = shuffle(s.options.map((o, i) => i));
    list.innerHTML = order.map(i => `<button type="button" class="btn witch-option" data-witch="pick" data-index="${i}">“${escapeHTML(s.options[i].text)}”</button>`).join('');
    list.hidden = false;
    list.querySelector('.witch-option')?.focus({ preventScroll: true });
  }

  function pick(index) {
    if (!witch || witch.state !== 'talking') return;
    const s = witch.script, option = s.options[index];
    if (!option) return;
    cancelAnimationFrame(typeTimer);
    content.querySelector('.witch-before').textContent = s.before;
    const red = content.querySelector('.witch-red');
    content.querySelector('.witch-options').remove();
    content.querySelector('.witch-help').remove();
    red.disabled = true;
    if (option.right) {
      // The red words turn into the green, kind sentence.
      red.outerHTML = `<span class="witch-fixed">${escapeHTML(option.text)}</span>`;
      setName(true);
      const extra = onResult?.({ right: true, script: s }) || '';
      content.insertAdjacentHTML('beforeend', `
        <div class="witch-result good">
          <strong>✨ Spell broken!</strong>
          <p>${escapeHTML(s.thanks)}</p>
          ${extra}
        </div>
        <p class="witch-next">A new Rude Witch will come in 5 seconds.</p>
        <div class="witch-actions"><button type="button" class="btn btn-primary" data-witch="close">You're welcome!</button></div>`);
      transform();
    } else {
      red.classList.add('wrong');
      red.insertAdjacentHTML('afterend', ` <span class="witch-wrong-pick">→ “${escapeHTML(option.text)}”</span>`);
      onResult?.({ right: false, script: s });
      content.insertAdjacentHTML('beforeend', `
        <div class="witch-result oops">
          <strong>⚠️ Not kind! The spell is still on.</strong>
          <p>${escapeHTML(s.oops)}</p>
        </div>
        <p class="witch-next">No points lost. A new Rude Witch will come in 5 seconds.</p>
        <div class="witch-actions"><button type="button" class="btn btn-primary" data-witch="close">OK</button></div>`);
      playTrapShock(box);
      vanish();
    }
    content.querySelector('[data-witch="close"]').focus({ preventScroll: true });
  }

  // Right answer: spin + jump, hat -> crown, cloak -> dress, and a star burst.
  function transform() {
    witch.state = 'transforming'; witch.t = 0; witch.swapped = false;
    addBurst(createStarBurst(witch.root.position, { count: 22, speed: 1.1, life: 1.1 }));
  }
  // Wrong answer: the witch leaves in a puff of purple sparkles.
  function vanish() {
    if (!witch || witch.state === 'vanishing') return;
    witch.state = 'vanishing'; witch.t = 0;
    witch.tag.visible = false;
    for (const m of witch.materials) { m.material.transparent = true; m.material.depthWrite = false; }
    addBurst(createStarBurst(witch.root.position, { colors: ['#7a3fb0', '#4b2a6b', '#b98cff'], count: 18, speed: .8, life: .9, size: .34, rise: .7 }));
  }
  // After the princess says thank you: a slow, graceful fade upward.
  function fadeAway() {
    if (!witch || witch.state === 'fading' || witch.state === 'vanishing') return;
    witch.state = 'fading'; witch.t = 0;
    witch.tag.visible = false;
    for (const m of witch.materials) { m.material.transparent = true; m.material.depthWrite = false; }
    addBurst(createStarBurst(witch.root.position, { count: 16, speed: .5, life: 1.6, rise: 1.4, size: .2 }));
  }
  function addBurst(b) { group.add(b.group); bursts.push(b); }

  function removeWitch() {
    if (!witch) return;
    group.remove(witch.root);
    witch.root.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); });
    witch = null;
    respawnAt = performance.now() + WITCH_RESPAWN_MS;
  }

  function spawn() {
    const script = nextScript();
    const model = createWitchModel();
    const current = randomNode();
    model.root.position.copy(navGraph.nodes[current].position);
    model.root.rotation.y = Math.random() * Math.PI * 2;
    model.root.scale.setScalar(.01);
    group.add(model.root);
    spawnCount++;
    witch = { ...model, script, current, path: [], progress: 0, heading: model.root.rotation.y,
      phase: 0, wait: .8, state: 'appearing', t: 0, glow: 0, hovered: false, sparkleT: 0 };
    respawnAt = 0;
  }

  function plan() {
    witch.path = navGraph.findPath(witch.current, randomNode()).slice(1);
  }

  const turnToward = (heading, dt, rate = 8) => {
    const r = witch.root.rotation;
    const delta = Math.atan2(Math.sin(heading - r.y), Math.cos(heading - r.y));
    r.y += delta * (1 - Math.exp(-rate * dt));
  };
  const faceCamera = (camera, dt) => {
    const p = witch.root.position;
    turnToward(Math.atan2(camera.position.x - p.x, camera.position.z - p.z), dt);
  };

  root.addEventListener('click', event => {
    const el = event.target.closest('[data-witch]');
    if (!el) return;
    if (el.dataset.witch === 'red') showOptions();
    else if (el.dataset.witch === 'pick') pick(Number(el.dataset.index));
    else if (el.dataset.witch === 'close') api.close();
  });

  spawn();

  const api = {
    group,
    get isOpen() { return open; },
    get current() { return witch; },
    get spawnCount() { return spawnCount; },
    get respawnIn() { return respawnAt ? Math.max(0, respawnAt - performance.now()) : 0; },
    owns(object) { for (let o = object; o; o = o.parent) if (o.userData?.witch) return witch?.state === 'walking' || witch?.state === 'talking'; return false; },
    isPart(object) { for (let o = object; o; o = o.parent) if (o.userData?.witch || o.parent === group) return true; return false; },
    setHovered(value) { if (witch) witch.hovered = Boolean(value); },
    setNight(value) { night = value; },
    talk() {
      if (!witch || witch.state !== 'walking') return false;
      witch.state = 'talking'; open = true;
      root.classList.add('open'); root.removeAttribute('aria-hidden');
      renderChat();
      onOpen?.(witch.root.position);
      root.querySelector('.witch-close')?.focus({ preventScroll: true });
      return true;
    },
    // Test helpers (also handy for teachers): show the options / pick the right or a wrong one.
    showOptions, pick,
    pickRight() { if (witch) pick(witch.script.options.findIndex(o => o.right)); },
    pickWrong() { if (witch) pick(witch.script.options.findIndex(o => !o.right)); },
    close() {
      if (!open) return;
      open = false; cancelAnimationFrame(typeTimer);
      root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
      if (witch?.state === 'talking') { witch.state = 'walking'; witch.wait = .6; }  // left mid-chat: walk on
      else if (witch?.state === 'transforming') witch.leaveAfter = true;               // fade when the spin ends
      else if (witch?.state === 'princess') fadeAway();
      onClose?.();
    },
    update(delta, camera) {
      const dt = Math.min(Math.max(delta, 0), .08);
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i]; b.t += dt;
        const k = b.t / b.life;
        for (const s of b.stars) {
          s.userData.velocity.multiplyScalar(Math.exp(-1.6 * dt));
          s.position.addScaledVector(s.userData.velocity, dt);
          s.material.rotation += s.userData.spin * dt;
          s.material.opacity = Math.max(0, 1 - k * k);
          s.scale.setScalar(s.userData.size * (1 + Math.sin(b.t * 14 + s.userData.spin) * .2) * Math.max(.05, 1 - k * .6));
        }
        if (k >= 1) { group.remove(b.group); b.group.traverse(o => o.material?.dispose?.()); bursts.splice(i, 1); }
      }
      if (!witch) { if (respawnAt && performance.now() >= respawnAt) spawn(); return; }

      const w = witch;
      w.glow = THREE.MathUtils.damp(w.glow, w.hovered && w.state === 'walking' ? 1 : 0, 12, dt);
      for (const m of w.materials) {
        if (!m.emissive) continue;
        m.material.emissive.copy(m.emissive).lerp(new THREE.Color('#e9d6ff'), w.glow * .25);
        // Crown, gems and the hat buckle glow more at night.
        m.material.emissiveIntensity = m.night ? m.base * (1 + night * 1.4) + w.glow * .15 : m.base + w.glow * .15;
      }

      if (w.state === 'appearing') {
        w.t += dt;
        const k = Math.min(1, w.t / .5);
        w.root.scale.setScalar(Math.max(.01, k) * (1 + Math.sin(k * Math.PI) * .12));
        if (k >= 1) { w.root.scale.setScalar(1); w.state = 'walking'; }
        return;
      }
      if (w.state === 'vanishing') {
        w.t += dt;
        const k = Math.min(1, w.t / .5);
        w.root.scale.setScalar(Math.max(.01, 1 - k));
        w.root.rotation.y += dt * 8;
        for (const m of w.materials) m.material.opacity = 1 - k;
        if (k >= 1) removeWitch();
        return;
      }
      if (w.state === 'fading') {
        w.t += dt;
        const k = Math.min(1, w.t / 1.2);
        w.body.position.y = .2 + k * .5;
        w.root.rotation.y += dt * 1.5;
        for (const m of w.materials) m.material.opacity = 1 - k;
        if (k >= 1) removeWitch();
        return;
      }
      if (w.state === 'transforming') {
        // 1.3 s: spin fast and jump; at the top the hat turns into the crown and the cloak into the dress.
        w.t += dt;
        const k = Math.min(1, w.t / 1.3), calm = reducedMotion();
        w.root.rotation.y += dt * (calm ? 2 : 16 * Math.sin(k * Math.PI) + 1);
        w.body.position.y = Math.sin(k * Math.PI) * (calm ? .1 : .55);
        const swap = THREE.MathUtils.smoothstep(k, .35, .65);
        w.witch.scale.setScalar(Math.max(.01, 1 - swap));
        w.witch.visible = swap < .99;
        w.princess.visible = swap > .01;
        w.princess.scale.setScalar(Math.max(.01, swap));
        w.hat.position.y = 1.36 + swap * .4;                                  // the hat flies up and shrinks...
        w.crown.rotation.y = (1 - swap) * 6;                                   // ...as the crown spins in
        for (const s of w.sleeves) s.color.set(CLOAK).lerp(new THREE.Color('#ffc9e2'), swap);
        w.hair.material.color.set('#4a2b63').lerp(new THREE.Color('#b0703a'), swap);
        w.hairBack.material.color.copy(w.hair.material.color);
        w.wandTip.material.color.set('#a76bff').lerp(new THREE.Color(GOLD), swap);
        w.wandTip.material.emissive.copy(w.wandTip.material.color);
        if (!w.swapped && k >= .5) {
          w.swapped = true;
          w.tag.material.map.dispose(); w.tag.material.map = princessTag(); w.tag.material.needsUpdate = true;
          addBurst(createStarBurst(w.root.position, { count: 40, speed: 2.1, life: 1.6, size: .3 }));
        }
        if (k >= 1) {
          w.body.position.y = 0; w.witch.visible = false; w.princess.scale.setScalar(1);
          w.state = 'princess'; w.t = 0;
          // Remember the new base colours for the hover glow.
          for (const m of w.materials) if (m.emissive && m.material === w.wandTip.material) m.emissive.copy(w.wandTip.material.emissive);
          if (w.leaveAfter) fadeAway();
        }
        return;
      }
      if (w.state === 'talking' || w.state === 'princess') {
        faceCamera(camera, dt);
        w.body.rotation.z = THREE.MathUtils.damp(w.body.rotation.z, 0, 10, dt);
        if (w.state === 'princess') {
          // Happy little hops, a wand wave and soft sparkles around her.
          w.t += dt; w.sparkleT += dt;
          w.body.position.y = Math.abs(Math.sin(w.t * 4)) * .08;
          w.arms[1].rotation.z = .9 + Math.sin(w.t * 5) * .35;
          w.arms[0].rotation.z = -.4;
          w.crown.rotation.y += dt * .8;
          if (w.sparkleT > .45) {
            w.sparkleT = 0;
            addBurst(createStarBurst(w.root.position, { count: 5, speed: .5, life: 1.2, size: .18, rise: .8 }));
          }
        } else {
          // Grumpy: arms crossed-ish, wand tapping.
          w.body.position.y = THREE.MathUtils.damp(w.body.position.y, 0, 10, dt);
          w.arms[1].rotation.z = .5 + Math.sin(performance.now() / 180) * .12;
          w.arms[0].rotation.x = THREE.MathUtils.damp(w.arms[0].rotation.x, -.6, 8, dt);
        }
        return;
      }
      // Walking slowly across the islands.
      w.arms[0].rotation.x = THREE.MathUtils.damp(w.arms[0].rotation.x, 0, 8, dt);
      w.arms[1].rotation.z = THREE.MathUtils.damp(w.arms[1].rotation.z, .25, 8, dt);
      if (w.wait > 0) {
        w.wait -= dt;
        w.body.position.y = THREE.MathUtils.damp(w.body.position.y, 0, 10, dt);
        return;
      }
      if (!w.path.length) { plan(); if (!w.path.length) { w.wait = 1; return; } }
      let remaining = dt * .8; // slower than the Gamer (1.25)
      while (remaining > 1e-8 && w.path.length) {
        const a = navGraph.nodes[w.current], b = navGraph.nodes[w.path[0]];
        const length = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z) || 1e-6;
        const step = Math.min(remaining, length - w.progress);
        w.progress += step; remaining -= step;
        const t = w.progress / length;
        w.root.position.set(THREE.MathUtils.lerp(a.position.x, b.position.x, t), 0, THREE.MathUtils.lerp(a.position.z, b.position.z, t));
        w.heading = Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
        if (w.progress >= length - 1e-8) {
          w.current = w.path.shift(); w.progress = 0;
          if (!w.path.length) w.wait = 1.5 + Math.random() * 2.5;
        }
      }
      turnToward(w.heading, dt, 8);
      // A slow, swaying walk under the long cloak.
      w.phase += dt * 5;
      w.body.position.y = Math.abs(Math.sin(w.phase)) * .04;
      w.body.rotation.z = Math.sin(w.phase) * .05;
      w.arms[0].rotation.x = Math.sin(w.phase) * .25;
      w.arms[1].rotation.x = Math.sin(w.phase + Math.PI) * .25;
    }
  };
  return api;
}
