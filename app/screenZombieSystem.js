import * as THREE from 'three';
import { NPC_RADIUS } from '../shared/navGraph.js';
import { playTrapShock } from './strangerSystem.js';

// "The Screen Zombie" event (4th and last walker): a tired, slouching kid shuffles slowly across
// all 14 islands and the glowing bridges, staring at a bright blue tablet.
// Click him -> he mumbles about too much screen time, and 3 real-life items appear (CEFR A1–A2).
//   Right item: he puts the tablet away, stands up tall and jumps into a Sunny Kid
//               (sun-yellow & sky-blue clothes, sun hat, backpack) with golden sun sparkles,
//               says thank you, then fades away when the chat closes.
//   Wrong item: red flash + box shake + an orange warning. He vanishes as a zombie.
// A new zombie (with the next script) appears at a random place 5 seconds later.
// Runs on its own, next to the Stranger, the Glitchy Gamer and the Rude Witch.

export const ZOMBIE_RESPAWN_MS = 5000;

// Each script: what he mumbles + 3 items (one right). Icon and words are kept apart for the buttons.
export const ZOMBIE_SCRIPTS = Object.freeze([
  { id: 'sleep', topic: 'Sleep & Screens',
    line: 'Ugh... it is midnight, but I cannot stop watching videos! I am so tired...',
    options: [
      { icon: '⏰', text: 'Bedtime Alarm (Turn off screens 1 hr before sleep)', right: true },
      { icon: '☕', text: 'Energy Drink (Stay awake and play all night)' },
      { icon: '📱', text: 'Second Phone (Watch two videos at once)' }
    ],
    thanks: 'Thank you! Turning off screens an hour before bed helps me sleep well!',
    oops: 'Oops! Losing sleep for screens hurts your health and can lead to addiction!' },
  { id: 'likes', topic: 'Chasing Likes',
    line: 'Nobody liked my post! I feel so angry and sad when I am offline...',
    options: [
      { icon: '💬', text: 'Talk to a Trusted Adult & Take a Break', right: true },
      { icon: '🔁', text: 'Keep Refreshing the App Every Second' },
      { icon: '🤫', text: 'Sneak Extra Screen Time in Secret' }
    ],
    thanks: 'I feel so much better! Talking to someone I trust beats chasing online likes!',
    oops: 'Watch out! Getting angry offline and chasing likes are signs of internet addiction!' },
  { id: 'games', topic: 'Game World vs. Real World',
    line: 'Whoa... I am walking on the street, and I keep imagining jumping over cars like in my video game!',
    options: [
      { icon: '🚲', text: 'Go Ride a Bike with Real Friends', right: true },
      { icon: '🎮', text: 'Play 5 More Hours of Racing Games' },
      { icon: '🎧', text: 'Ignore Everyone and Stare at the Screen' }
    ],
    thanks: 'Awesome! The real world is calm and fun—hanging out with real friends is the best!',
    oops: 'Hold on! If games take over your mind, it is time to step back and enjoy the real world!' },
  { id: 'tired', topic: 'Tired Eyes & Brain',
    line: 'My eyes hurt and my brain feels fried from texting, gaming, and browsing all at once...',
    options: [
      { icon: '📖', text: 'Paper Book & Sketchpad (Digital Detox)', right: true },
      { icon: '💻', text: 'Open 10 More Websites at the Same Time' },
      { icon: '📺', text: 'Sit Closer to the Bright Screen' }
    ],
    thanks: 'Yay! A digital detox with a real book and drawing gives my eyes and brain a happy rest!',
    oops: 'No! Doing too much online exhausts your brain. Give yourself a screen-free break!' }
]);

const GOLD = '#f5c542', SUN = '#ffd84a', SKY = '#6cc6f0', SCREEN = '#59c9ff';
const HOODIE = '#4a5668', PANTS = '#3a4352', SKIN = '#e9d2bf';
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

// Head label: built exactly like the Stranger / Gamer / Witch labels (320×80 canvas, 304×64 pill,
// 800 38px Nunito, sprite 1.35 × 0.34). Only the colours and the word change.
const TAG_Y = 2.0; // same height as the Stranger's label (above the dizzy smoke)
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
const zombieTag = () => tagTexture('Zombie', '#2e3848', '#8fa6c4', '#e6eefc');
const sunnyTag = () => tagTexture('Sunny Kid', '#fff8db', GOLD, '#d9740a');
function makeTag() {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: zombieTag(), depthWrite: false }));
  sprite.scale.set(1.35, .34, 1); sprite.position.set(0, TAG_Y, 0); return sprite;
}

// One soft 4-point star texture, shared by all sparkle particles.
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
// A soft round puff for the tired purple smoke.
let puffTexture = null;
function getPuffTexture() {
  if (puffTexture) return puffTexture;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,.95)'); grad.addColorStop(.6, 'rgba(255,255,255,.45)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
  puffTexture = new THREE.CanvasTexture(c); puffTexture.colorSpace = THREE.SRGBColorSpace;
  return puffTexture;
}
// A sun with rays, for the big flash ring when he changes.
let sunTexture = null;
function getSunTexture() {
  if (sunTexture) return sunTexture;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.translate(64, 64);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, 62);
  glow.addColorStop(0, 'rgba(255,240,170,.95)'); glow.addColorStop(.35, 'rgba(255,210,80,.55)'); glow.addColorStop(1, 'rgba(255,190,40,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 62, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,214,74,.9)';
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6);
    g.beginPath(); g.moveTo(-5, -26); g.lineTo(0, -60); g.lineTo(5, -26); g.closePath(); g.fill();
  }
  sunTexture = new THREE.CanvasTexture(c); sunTexture.colorSpace = THREE.SRGBColorSpace;
  return sunTexture;
}

// Golden sun sparkles for the change (or grey-purple smoke for a zombie that leaves).
function createSparkleBurst(position, { colors = [GOLD, SUN, '#ffffff', '#ffb02e', SKY], count = 34, speed = 1.6, life = 1.5, size = .26, rise = 1.1, puff = false } = {}) {
  const group = new THREE.Group(); group.position.copy(position);
  const stars = [];
  for (let i = 0; i < count; i++) {
    const color = colors[i % colors.length];
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff ? getPuffTexture() : getStarTexture(), color, transparent: true, depthWrite: false }));
    const angle = i / count * Math.PI * 2 + Math.random() * .4;
    const up = .3 + Math.random();
    s.position.set(0, .7 + Math.random() * .6, 0);
    s.userData.velocity = new THREE.Vector3(Math.cos(angle) * speed * (.5 + Math.random() * .6), up * rise, Math.sin(angle) * speed * (.5 + Math.random() * .6));
    s.userData.size = size * (.6 + Math.random() * .8);
    s.userData.spin = puff ? 0 : (Math.random() - .5) * 6;
    s.scale.setScalar(s.userData.size);
    group.add(s); stars.push(s);
  }
  return { group, stars, t: 0, life };
}
// A big sun that grows and fades behind him at the moment he changes.
function createSunFlash(position) {
  const group = new THREE.Group(); group.position.copy(position);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: getSunTexture(), transparent: true, depthWrite: false }));
  s.position.y = 1; s.userData = { velocity: new THREE.Vector3(), size: 2.6, spin: 1.2, grow: true };
  s.scale.setScalar(.4); group.add(s);
  return { group, stars: [s], t: 0, life: 1.1 };
}

// Low-poly kid: tired "Screen Zombie" outside, "Sunny Kid" hidden inside. Faces +Z.
function createZombieModel() {
  const root = new THREE.Group(); root.name = 'screen-zombie';
  root.userData = { id: 'screen-zombie', name: 'The Screen Zombie', type: 'zombie', interactive: true, zombie: true, radius: NPC_RADIUS };
  const body = new THREE.Group(); root.add(body);
  const zombieParts = [], sunnyParts = [];
  const zGroup = parent => { const g = new THREE.Group(); parent.add(g); zombieParts.push(g); return g; };
  const sGroup = parent => { const g = new THREE.Group(); parent.add(g); g.scale.setScalar(.01); g.visible = false; sunnyParts.push(g); return g; };

  // --- Legs (shared; the pants turn into sky-blue shorts) ---
  const legs = [], pantsMats = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(side * .11, .5, 0); body.add(leg);
    const pants = part(leg, new THREE.CylinderGeometry(.075, .07, .34, 6), PANTS, [0, -.17, 0]); pantsMats.push(pants.material);
    part(leg, new THREE.CylinderGeometry(.055, .055, .14, 6), SKIN, [0, -.38, 0]);
    part(leg, new THREE.BoxGeometry(.12, .07, .2), '#2b2f38', [0, -.46, .04]).userData.shoe = true;
    legs.push(leg);
  }

  // --- Upper body: bends forward at the hips when he is a zombie ---
  const upper = new THREE.Group(); upper.position.set(0, .55, 0); body.add(upper);
  // Zombie: dark grey-blue hoodie
  const zTorso = zGroup(upper);
  part(zTorso, new THREE.CylinderGeometry(.2, .24, .5, 7), HOODIE, [0, .25, 0]);
  part(zTorso, new THREE.BoxGeometry(.22, .1, .04), '#3c4656', [0, .14, .21]);                 // front pocket
  for (const side of [-1, 1]) part(zTorso, new THREE.CylinderGeometry(.008, .008, .14, 4), '#9aa6b8', [side * .05, .42, .2]); // hoodie strings
  // Sunny Kid: sun-yellow T-shirt with a little sun, plus a sky-blue backpack
  const sTorso = sGroup(upper);
  part(sTorso, new THREE.CylinderGeometry(.19, .23, .5, 7), SUN, [0, .25, 0]);
  glowPart(sTorso, new THREE.CircleGeometry(.07, 10), '#ff9f1c', [0, .3, .215], .35);
  part(sTorso, new THREE.CylinderGeometry(.235, .235, .05, 7), SKY, [0, .02, 0]);              // shirt hem
  const pack = new THREE.Group(); pack.position.set(0, .28, -.24); sTorso.add(pack);
  part(pack, new THREE.BoxGeometry(.3, .34, .14), SKY, [0, 0, 0]);
  part(pack, new THREE.BoxGeometry(.22, .14, .05), '#4aa6d6', [0, -.07, -.08]);
  for (const side of [-1, 1]) part(pack, new THREE.BoxGeometry(.04, .36, .03), '#3b8fbf', [side * .1, .02, .09]);

  // --- Head (shared) ---
  const head = new THREE.Group(); head.position.set(0, .66, 0); upper.add(head);
  part(head, new THREE.IcosahedronGeometry(.22, 1), SKIN, [0, 0, 0]);
  const hair = part(head, new THREE.IcosahedronGeometry(.235, 1), '#3b3430', [0, .05, -.04]); hair.scale.set(1.02, .9, .95);
  for (const side of [-1, 1]) part(head, new THREE.IcosahedronGeometry(.032, 0), '#ffb0a0', [side * .13, -.07, .18]); // cheeks
  // Zombie face: half-closed eyes, dark eye bags, flat mouth, and a hood
  const zFace = zGroup(head);
  for (const side of [-1, 1]) {
    part(zFace, new THREE.BoxGeometry(.06, .018, .02), '#2a2d36', [side * .08, .0, .21]);           // sleepy eyes
    part(zFace, new THREE.BoxGeometry(.06, .02, .015), '#8f86b8', [side * .08, -.035, .205]);       // tired eye bags
  }
  part(zFace, new THREE.BoxGeometry(.07, .014, .02), '#8a5a5a', [0, -.1, .2]);                     // flat mouth
  const hood = part(zFace, new THREE.IcosahedronGeometry(.25, 1), '#56637a', [0, .04, -.1]); hood.scale.set(1.08, 1.02, .85); // hood sits behind the face
  // The blue screen light on his face
  glowPart(zFace, new THREE.CircleGeometry(.12, 10), SCREEN, [0, -.04, .222], .18, { transparent: true, opacity: .25, depthWrite: false });
  // Sunny face: big open eyes, a happy smile and a sun hat
  const sFace = sGroup(head);
  for (const side of [-1, 1]) {
    part(sFace, new THREE.BoxGeometry(.05, .06, .02), '#2a1d1a', [side * .08, .01, .21]);
    part(sFace, new THREE.BoxGeometry(.018, .018, .01), '#ffffff', [side * .08 + .012, .025, .222]);
  }
  part(sFace, new THREE.TorusGeometry(.055, .014, 4, 8, Math.PI), '#d0466f', [0, -.08, .2]).rotation.z = Math.PI;
  const sunHat = new THREE.Group(); sunHat.position.set(0, .16, 0); sFace.add(sunHat);
  part(sunHat, new THREE.CylinderGeometry(.4, .42, .035, 12), '#ffe9a8', [0, 0, 0]);
  part(sunHat, new THREE.CylinderGeometry(.19, .23, .16, 10), '#ffe9a8', [0, .08, 0]);
  glowPart(sunHat, new THREE.CylinderGeometry(.235, .235, .05, 10), SKY, [0, .03, 0], .25);

  // --- Dizzy marks over his head: purple smoke puffs + little spinning stars ---
  const dizzy = zGroup(head); dizzy.position.set(0, .36, 0);
  const puffs = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: getPuffTexture(), color: i % 2 ? '#b49cf0' : '#8f74d6', transparent: true, opacity: .85, depthWrite: false }));
    p.userData.phase = i / 4; p.scale.setScalar(.2); dizzy.add(p); puffs.push(p);
  }
  const dizzyStars = new THREE.Group(); dizzy.add(dizzyStars);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2;
    const st = glowPart(dizzyStars, new THREE.OctahedronGeometry(.035, 0), '#c7a8ff', [Math.cos(a) * .2, .04, Math.sin(a) * .2], .7);
    st.castShadow = false;
  }

  // --- Arms (shared; sleeves turn yellow) ---
  const arms = [], sleeves = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * .25, .45, 0); upper.add(arm);
    const sleeve = part(arm, new THREE.CylinderGeometry(.055, .065, .3, 5), HOODIE, [0, -.13, 0]); sleeves.push(sleeve.material);
    part(arm, new THREE.IcosahedronGeometry(.05, 0), SKIN, [0, -.3, 0]); arms.push(arm);
  }

  // --- The glowing tablet in front of him (put away when he changes) ---
  const tablet = new THREE.Group(); tablet.position.set(0, .2, .3); tablet.rotation.x = -1.05; upper.add(tablet);
  part(tablet, new THREE.BoxGeometry(.34, .24, .025), '#1d222b', [0, 0, 0]);
  const screen = glowPart(tablet, new THREE.PlaneGeometry(.3, .2), SCREEN, [0, 0, .014], 1.1, { roughness: .3 });
  const screenGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: getPuffTexture(), color: SCREEN, transparent: true, opacity: .45, depthWrite: false }));
  screenGlow.position.set(0, 0, .05); screenGlow.scale.setScalar(.6); tablet.add(screenGlow);

  const hit = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.9, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = .95; root.add(hit);
  const tag = makeTag(); root.add(tag);

  const materials = [];
  root.traverse(o => {
    if ((o.isMesh && o !== hit) || o.isSprite) materials.push({
      material: o.material, emissive: o.material.emissive?.clone(), night: Boolean(o.userData.nightEmissive),
      base: o.userData.emissiveIntensity ?? o.material.emissiveIntensity, opacity: o.material.opacity });
  });
  return { root, body, upper, head, legs, arms, tablet, screen, screenGlow, dizzy, dizzyStars, puffs, sunHat, pack,
    zombieParts, sunnyParts, sleeves, pantsMats, tag, materials };
}

const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function createScreenZombieSystem(navGraph, root, { onOpen, onClose, onResult } = {}) {
  const group = new THREE.Group(); group.name = 'screen-zombie-event';
  // Read the live navGraph, so new islands and bridges are walked too.
  const walkIds = () => Object.keys(navGraph.nodes).filter(id => navGraph.nodes[id].kind === 'walk');
  const randomNode = () => { const ids = walkIds(); return ids[Math.floor(Math.random() * ids.length)]; };

  let zombie = null, respawnAt = 0, open = false, typeTimer = 0, spawnCount = 0, night = 0;
  let deck = [], lastScriptId = null;
  const bursts = [];
  const tmpColor = new THREE.Color();

  // Random order with no repeats: all 4 scripts play once before any comes back.
  function nextScript() {
    if (!deck.length) {
      deck = shuffle(ZOMBIE_SCRIPTS);
      if (deck[0].id === lastScriptId && deck.length > 1) deck.push(deck.shift());
    }
    const s = deck.shift(); lastScriptId = s.id; return s;
  }

  root.innerHTML = `
    <div class="zombie-box" role="dialog" aria-labelledby="zombie-name">
      <span class="zombie-name" id="zombie-name"></span>
      <button type="button" class="zombie-close" data-zombie="close" aria-label="Leave the chat">×</button>
      <div class="zombie-content"></div>
    </div>`;
  const box = root.querySelector('.zombie-box');
  const nameEl = root.querySelector('.zombie-name');
  const content = root.querySelector('.zombie-content');
  const setName = isSunny => {
    nameEl.innerHTML = isSunny ? '<span aria-hidden="true">☀️</span> Sunny Kid' : '<span aria-hidden="true">🧟</span> The Screen Zombie';
    box.classList.toggle('sunny', isSunny);
  };

  function typeText(el, text, done) {
    cancelAnimationFrame(typeTimer);
    const start = performance.now();
    const tick = now => {
      const n = Math.min(text.length, Math.floor((now - start) / 1000 * 50));
      el.textContent = text.slice(0, n);
      if (n < text.length) typeTimer = requestAnimationFrame(tick); else done?.();
    };
    el.textContent = ''; typeTimer = requestAnimationFrame(tick);
  }

  function renderChat() {
    const s = zombie.script;
    setName(false);
    // Random order so players read the items, not remember places.
    const order = shuffle(s.options.map((o, i) => i));
    content.innerHTML = `
      <p class="zombie-chip">📱 Too much screen time · ${escapeHTML(s.topic)}</p>
      <p class="zombie-text">“<span class="zombie-line"></span>”</p>
      <p class="zombie-help" hidden>🎁 Give him the item that helps him the most:</p>
      <div class="zombie-options" role="group" aria-label="Pick a real-life item" hidden>
        ${order.map(i => `<button type="button" class="btn zombie-option" data-zombie="pick" data-index="${i}">
          <span class="zombie-item-icon" aria-hidden="true">${s.options[i].icon}</span>
          <span class="zombie-item-text">${escapeHTML(s.options[i].text)}</span></button>`).join('')}
      </div>`;
    typeText(content.querySelector('.zombie-line'), s.line, showOptions);
  }

  // The 3 items show when the line is done (or right away if the player taps an item area early).
  function showOptions() {
    const list = content.querySelector('.zombie-options');
    if (!list || !list.hidden) return;
    content.querySelector('.zombie-help').hidden = false;
    list.hidden = false;
    list.querySelector('.zombie-option')?.focus({ preventScroll: true });
  }

  function pick(index) {
    if (!zombie || zombie.state !== 'talking') return;
    const s = zombie.script, option = s.options[index];
    if (!option) return;
    cancelAnimationFrame(typeTimer);
    content.querySelector('.zombie-line').textContent = s.line;
    content.querySelector('.zombie-help')?.remove();
    const list = content.querySelector('.zombie-options');
    // Keep the chosen item on screen, so the player sees what they gave.
    const given = `<p class="zombie-given ${option.right ? 'good' : 'bad'}"><span aria-hidden="true">${option.icon}</span> You gave: <b>${escapeHTML(option.text)}</b></p>`;
    list.outerHTML = given;
    if (option.right) {
      setName(true);
      const extra = onResult?.({ right: true, script: s }) || '';
      content.insertAdjacentHTML('beforeend', `
        <div class="zombie-result good">
          <strong>☀️ Screen spell gone! Hello, Sunny Kid!</strong>
          <p>${escapeHTML(s.thanks)}</p>
          ${extra}
        </div>
        <p class="zombie-next">A new Screen Zombie will come in 5 seconds.</p>
        <div class="zombie-actions"><button type="button" class="btn btn-primary" data-zombie="close">Have fun outside!</button></div>`);
      transform();
    } else {
      onResult?.({ right: false, script: s });
      content.insertAdjacentHTML('beforeend', `
        <div class="zombie-result oops">
          <strong>⚠️ That item does not help!</strong>
          <p>${escapeHTML(s.oops)}</p>
        </div>
        <p class="zombie-next">No points lost. A new Screen Zombie will come in 5 seconds.</p>
        <div class="zombie-actions"><button type="button" class="btn btn-primary" data-zombie="close">OK</button></div>`);
      playTrapShock(box);
      vanish();
    }
    content.querySelector('[data-zombie="close"]').focus({ preventScroll: true });
  }

  // Right item: stand up tall, jump, tablet away, new clothes, and golden sun sparkles.
  function transform() {
    zombie.state = 'transforming'; zombie.t = 0; zombie.swapped = false;
    addBurst(createSparkleBurst(zombie.root.position, { count: 20, speed: 1.1, life: 1.1 }));
  }
  // Wrong item: the zombie leaves in a puff of tired grey-purple smoke.
  function vanish() {
    if (!zombie || zombie.state === 'vanishing') return;
    zombie.state = 'vanishing'; zombie.t = 0;
    zombie.tag.visible = false;
    for (const m of zombie.materials) { m.material.transparent = true; m.material.depthWrite = false; }
    addBurst(createSparkleBurst(zombie.root.position, { colors: ['#7a62b0', '#5a6478', '#9b7fd1'], count: 16, speed: .8, life: .9, size: .4, rise: .7, puff: true }));
  }
  // After the Sunny Kid says thank you: a slow, happy fade upward.
  function fadeAway() {
    if (!zombie || zombie.state === 'fading' || zombie.state === 'vanishing') return;
    zombie.state = 'fading'; zombie.t = 0;
    zombie.tag.visible = false;
    for (const m of zombie.materials) { m.material.transparent = true; m.material.depthWrite = false; }
    addBurst(createSparkleBurst(zombie.root.position, { count: 16, speed: .5, life: 1.6, rise: 1.4, size: .2 }));
  }
  function addBurst(b) { group.add(b.group); bursts.push(b); }

  function removeZombie() {
    if (!zombie) return;
    group.remove(zombie.root);
    zombie.root.traverse(o => { o.geometry?.dispose(); if (o === zombie.tag) o.material?.map?.dispose(); o.material?.dispose?.(); });
    zombie = null;
    respawnAt = performance.now() + ZOMBIE_RESPAWN_MS;
  }

  function spawn() {
    const current = randomNode();
    if (!current) { respawnAt = performance.now() + 1000; return; } // navGraph not ready yet: try again soon
    const script = nextScript();
    const model = createZombieModel(); // a fresh model always starts with the "Zombie" label
    model.root.position.copy(navGraph.nodes[current].position);
    model.root.rotation.y = Math.random() * Math.PI * 2;
    model.root.scale.setScalar(.01);
    group.add(model.root);
    spawnCount++;
    zombie = { ...model, script, current, path: [], progress: 0, heading: model.root.rotation.y,
      phase: 0, wait: .8, state: 'appearing', t: 0, glow: 0, hovered: false, sparkleT: 0, slouch: 1 };
    respawnAt = 0;
  }

  function plan() {
    const target = randomNode();
    zombie.path = target && navGraph.nodes[zombie.current] ? navGraph.findPath(zombie.current, target).slice(1) : [];
  }

  const turnToward = (heading, dt, rate = 8) => {
    const r = zombie.root.rotation;
    const delta = Math.atan2(Math.sin(heading - r.y), Math.cos(heading - r.y));
    r.y += delta * (1 - Math.exp(-rate * dt));
  };
  const faceCamera = (camera, dt) => {
    const p = zombie.root.position;
    turnToward(Math.atan2(camera.position.x - p.x, camera.position.z - p.z), dt);
  };

  // Pose: slouch 1 = bent over the tablet, 0 = standing tall.
  function applyPose(z, slouch) {
    z.upper.rotation.x = slouch * .45;
    z.head.rotation.x = slouch * .22;
    for (const arm of z.arms) arm.rotation.x = -1.05 * slouch; // both hands hold the tablet
  }

  root.addEventListener('click', event => {
    const el = event.target.closest('[data-zombie]');
    if (!el) return;
    if (el.dataset.zombie === 'pick') pick(Number(el.dataset.index));
    else if (el.dataset.zombie === 'close') api.close();
  });

  spawn();

  const api = {
    group,
    get isOpen() { return open; },
    get current() { return zombie; },
    get spawnCount() { return spawnCount; },
    get respawnIn() { return respawnAt ? Math.max(0, respawnAt - performance.now()) : 0; },
    owns(object) { for (let o = object; o; o = o.parent) if (o.userData?.zombie) return zombie?.state === 'walking' || zombie?.state === 'talking'; return false; },
    isPart(object) { for (let o = object; o; o = o.parent) if (o.userData?.zombie || o.parent === group) return true; return false; },
    setHovered(value) { if (zombie) zombie.hovered = Boolean(value); },
    setNight(value) { night = value; },
    talk() {
      if (!zombie || zombie.state !== 'walking') return false;
      zombie.state = 'talking'; open = true;
      root.classList.add('open'); root.removeAttribute('aria-hidden');
      renderChat();
      onOpen?.(zombie.root.position);
      root.querySelector('.zombie-close')?.focus({ preventScroll: true });
      return true;
    },
    // Test helpers (also handy for teachers): show the items / pick the right or a wrong one.
    showOptions, pick,
    pickRight() { if (zombie) pick(zombie.script.options.findIndex(o => o.right)); },
    pickWrong() { if (zombie) pick(zombie.script.options.findIndex(o => !o.right)); },
    close() {
      if (!open) return;
      open = false; cancelAnimationFrame(typeTimer);
      root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
      if (zombie?.state === 'talking') { zombie.state = 'walking'; zombie.wait = .6; }  // left mid-chat: walk on
      else if (zombie?.state === 'transforming') zombie.leaveAfter = true;               // fade when the jump ends
      else if (zombie?.state === 'sunny') fadeAway();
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
          if (s.userData.grow) s.scale.setScalar(.4 + s.userData.size * Math.sin(Math.min(1, k) * Math.PI / 2));
          else s.scale.setScalar(s.userData.size * (1 + Math.sin(b.t * 14 + s.userData.spin) * .2) * Math.max(.05, 1 - k * .6));
        }
        if (k >= 1) { group.remove(b.group); b.group.traverse(o => o.material?.dispose?.()); bursts.splice(i, 1); }
      }
      if (!zombie) { if (respawnAt && performance.now() >= respawnAt) spawn(); return; }

      const z = zombie, now = performance.now() / 1000;
      z.glow = THREE.MathUtils.damp(z.glow, z.hovered && z.state === 'walking' ? 1 : 0, 12, dt);
      for (const m of z.materials) {
        if (!m.emissive) continue;
        m.material.emissive.copy(m.emissive).lerp(tmpColor.set('#dff3ff'), z.glow * .25);
        // The tablet screen, the dizzy stars and the hat band glow more at night.
        m.material.emissiveIntensity = m.night ? m.base * (1 + night * 1.4) + z.glow * .15 : m.base + z.glow * .15;
      }
      // Tired purple smoke drifting up, and dizzy stars going round (zombie only).
      if (z.slouch > .01) {
        z.dizzyStars.rotation.y += dt * 2.4;
        for (const p of z.puffs) {
          const k = (now * .45 + p.userData.phase) % 1;
          p.position.set(Math.sin(k * 7 + p.userData.phase * 6) * .1, k * .3, Math.cos(k * 5) * .05);
          p.scale.setScalar(.2 + k * .22);
          if (z.state !== 'vanishing' && z.state !== 'fading') p.material.opacity = .85 * Math.sin(k * Math.PI);
        }
        z.screenGlow.material.opacity = z.state === 'vanishing' ? z.screenGlow.material.opacity : .35 + Math.sin(now * 6) * .1;
      }

      if (z.state === 'appearing') {
        z.t += dt;
        const k = Math.min(1, z.t / .5);
        z.root.scale.setScalar(Math.max(.01, k) * (1 + Math.sin(k * Math.PI) * .12));
        applyPose(z, 1);
        if (k >= 1) { z.root.scale.setScalar(1); z.state = 'walking'; }
        return;
      }
      if (z.state === 'vanishing') {
        z.t += dt;
        const k = Math.min(1, z.t / .5);
        z.root.scale.setScalar(Math.max(.01, 1 - k));
        z.root.rotation.y += dt * 6;
        for (const m of z.materials) m.material.opacity = m.opacity * (1 - k);
        if (k >= 1) removeZombie();
        return;
      }
      if (z.state === 'fading') {
        z.t += dt;
        const k = Math.min(1, z.t / 1.2);
        z.body.position.y = .2 + k * .5;
        z.root.rotation.y += dt * 1.5;
        for (const m of z.materials) m.material.opacity = m.opacity * (1 - k);
        if (k >= 1) removeZombie();
        return;
      }
      if (z.state === 'transforming') {
        // 1.3 s: stand up tall and jump; at the top the tablet goes away and the new clothes pop in.
        z.t += dt;
        const k = Math.min(1, z.t / 1.3), calm = reducedMotion();
        z.slouch = 1 - THREE.MathUtils.smoothstep(k, 0, .4);
        applyPose(z, z.slouch);
        z.root.rotation.y += dt * (calm ? 1.5 : 9 * Math.sin(k * Math.PI) + .5);
        z.body.position.y = Math.sin(k * Math.PI) * (calm ? .1 : .6);
        // Arms go up in the air at the top of the jump.
        const cheer = Math.sin(k * Math.PI);
        z.arms[0].rotation.z = -cheer * 2.4; z.arms[1].rotation.z = cheer * 2.4;
        for (const leg of z.legs) leg.rotation.x = -cheer * .5;
        const swap = THREE.MathUtils.smoothstep(k, .35, .65);
        for (const g of z.zombieParts) { g.scale.setScalar(Math.max(.01, 1 - swap)); g.visible = swap < .99; }
        for (const g of z.sunnyParts) { g.scale.setScalar(Math.max(.01, swap)); g.visible = swap > .01; }
        // The tablet shrinks and slides into the backpack.
        const away = THREE.MathUtils.smoothstep(k, .1, .5);
        z.tablet.scale.setScalar(Math.max(.01, 1 - away));
        z.tablet.position.set(0, .2 + away * .1, .3 - away * .55);
        z.tablet.visible = away < .99;
        z.sunHat.rotation.y = (1 - swap) * 6;
        for (const s of z.sleeves) s.color.set(HOODIE).lerp(tmpColor.set(SUN), swap);
        for (const p of z.pantsMats) p.color.set(PANTS).lerp(tmpColor.set(SKY), swap);
        if (!z.swapped && k >= .5) {
          z.swapped = true;
          z.tag.material.map.dispose(); z.tag.material.map = sunnyTag(); z.tag.material.needsUpdate = true;
          addBurst(createSunFlash(z.root.position));
          addBurst(createSparkleBurst(z.root.position, { count: 44, speed: 2.2, life: 1.7, size: .3 }));
        }
        if (k >= 1) {
          z.body.position.y = 0; z.slouch = 0; applyPose(z, 0);
          for (const g of z.zombieParts) g.visible = false;
          for (const g of z.sunnyParts) g.scale.setScalar(1);
          z.tablet.visible = false;
          z.state = 'sunny'; z.t = 0;
          if (z.leaveAfter) fadeAway();
        }
        return;
      }
      if (z.state === 'talking' || z.state === 'sunny') {
        faceCamera(camera, dt);
        z.body.rotation.z = THREE.MathUtils.damp(z.body.rotation.z, 0, 10, dt);
        for (const leg of z.legs) leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, 0, 10, dt);
        if (z.state === 'sunny') {
          // Happy jumps, a big wave and little sun sparkles around him.
          z.t += dt; z.sparkleT += dt;
          z.body.position.y = Math.abs(Math.sin(z.t * 4.5)) * .12;
          z.arms[1].rotation.x = 0;
          z.arms[1].rotation.z = 2.5 + Math.sin(z.t * 7) * .35;
          z.arms[0].rotation.x = 0; z.arms[0].rotation.z = -.25;
          z.sunHat.rotation.y = Math.sin(z.t * 2) * .15;
          if (z.sparkleT > .45) {
            z.sparkleT = 0;
            addBurst(createSparkleBurst(z.root.position, { count: 5, speed: .5, life: 1.2, size: .18, rise: .8 }));
          }
        } else {
          // Still staring at the tablet, a sleepy head sway.
          z.body.position.y = THREE.MathUtils.damp(z.body.position.y, 0, 10, dt);
          applyPose(z, 1);
          z.head.rotation.z = Math.sin(now * 1.6) * .08;
        }
        return;
      }
      // Walking very slowly across the islands, eyes on the screen.
      if (z.wait > 0) {
        z.wait -= dt;
        z.body.position.y = THREE.MathUtils.damp(z.body.position.y, 0, 10, dt);
        applyPose(z, 1);
        for (const leg of z.legs) leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, 0, 8, dt);
        z.head.rotation.z = Math.sin(now * 1.4) * .1;
        return;
      }
      if (!z.path.length) { plan(); if (!z.path.length) { z.wait = 1; return; } }
      let remaining = dt * .6; // the slowest walker (Witch .8, Gamer 1.25)
      while (remaining > 1e-8 && z.path.length) {
        const a = navGraph.nodes[z.current], b = navGraph.nodes[z.path[0]];
        if (!a || !b) { z.path = []; break; } // the map changed: plan a new route next frame
        const length = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z) || 1e-6;
        const step = Math.min(remaining, length - z.progress);
        z.progress += step; remaining -= step;
        const t = z.progress / length;
        z.root.position.set(THREE.MathUtils.lerp(a.position.x, b.position.x, t), 0, THREE.MathUtils.lerp(a.position.z, b.position.z, t));
        z.heading = Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
        if (z.progress >= length - 1e-8) {
          z.current = z.path.shift(); z.progress = 0;
          if (!z.path.length) z.wait = 1.5 + Math.random() * 2.5;
        }
      }
      turnToward(z.heading, dt, 6);
      // A slow, dragging shuffle.
      z.phase += dt * 4;
      applyPose(z, 1);
      z.body.position.y = Math.abs(Math.sin(z.phase)) * .03;
      z.body.rotation.z = Math.sin(z.phase) * .06;
      z.head.rotation.z = Math.sin(z.phase * .5) * .08;
      z.legs[0].rotation.x = Math.sin(z.phase) * .35;
      z.legs[1].rotation.x = Math.sin(z.phase + Math.PI) * .35;
    }
  };
  return api;
}
