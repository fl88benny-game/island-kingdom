import * as THREE from 'three';
import { NPC_RADIUS } from '../shared/navGraph.js';
import { ISLANDS } from './safetyData.js';

// Three islanders who wander the shared navGraph and only talk when clicked.
export const NPC_PROFILES = Object.freeze([
  {
    id: 'mina', name: 'Mina', home: 'mist-island', color: '#7fcfb4',
    look: { shirt: '#86d6b9', trim: '#e9fbf3', hair: '#6b4a3a', accent: '#5cbf9c', pants: '#5e7f86' },
    lines: (ctx) => [
      `Hi! I am Mina. Welcome to Mask & Mist Isle!${ctx.awayLine}`,
      'Be careful with strangers and mean people online. If someone hurts you, tell an adult you trust.',
      `Click on the things on this island to learn how to stay safe! ${ctx.progressLine}`
    ]
  },
  {
    id: 'leo', name: 'Leo', home: 'pirate-island', color: '#f2ad4e',
    look: { shirt: '#f6b552', trim: '#fff3d6', hair: '#a0522d', accent: '#ef8a3c', pants: '#6d5a4e' },
    lines: (ctx) => [
      `Hey there! I am Leo. Watch out for tricks on Pirate Trap Isle!${ctx.awayLine}`,
      'Fake prizes and free-money ads are traps. Never give your phone number or credit card.',
      `Tap the buildings around here to see how to spot a fake! ${ctx.progressLine}`
    ]
  },
  {
    id: 'kai', name: 'Kai', home: 'fortress-island', color: '#78bde8',
    look: { shirt: '#7fc3ee', trim: '#eaf6ff', hair: '#2f3640', accent: '#4f9fd6', pants: '#4f5d75' },
    lines: (ctx) => [
      `Hello! I am Kai. Welcome to Iron Fortress Isle!${ctx.awayLine}`,
      'Keep your private info locked in the vault, and protect your phone from bad software.',
      `Click the vault, campfire, and walls to learn the rules! Check the glowing mailbox to play a fun quiz! ${ctx.progressLine}`
    ]
  },
  // ---------- Social Media Archipelago villagers ----------
  {
    id: 'hana', name: 'Hana', home: 'social-island-1', color: '#e9b949',
    look: { shirt: '#f7d77e', trim: '#fff7dc', hair: '#7a4b2a', accent: '#f6a6a1', pants: '#8b6f4e' },
    lines: (ctx) => [
      `Hi! I am Hana. Welcome to Kindness Plaza Isle!${ctx.awayLine}`,
      'Be kind and polite online. Always check your privacy settings with an adult you trust.',
      `Click the cafe and postbox to learn good online manners! ${ctx.progressLine}`
    ]
  },
  {
    id: 'zoe', name: 'Zoe', home: 'social-island-2', color: '#c08ee0',
    look: { shirt: '#e3b8f0', trim: '#fbeffd', hair: '#3c2f4f', accent: '#ffd36b', pants: '#7a6a9a' },
    lines: (ctx) => [
      `Hello! I am Zoe. Welcome to Star Brand Isle!${ctx.awayLine}`,
      'Everything you post online stays there. Stop and think before you share!',
      `Tap the museum and mirror to build a great personal brand! ${ctx.progressLine}`
    ]
  },
  {
    id: 'toby', name: 'Toby', home: 'social-island-3', color: '#cf6e55',
    look: { shirt: '#d9826a', trim: '#f3e5cf', hair: '#5b3a24', accent: '#3d3530', pants: '#b9a78a' },
    lines: (ctx) => [
      `Hey! I am Toby. Welcome to Fact-Check Isle!${ctx.awayLine}`,
      'Not all online news is true! Always check the author, the website, and other sources.',
      `Click the news tower and lab to spot fake news! ${ctx.progressLine}`
    ]
  },
  {
    id: 'sam', name: 'Sam', home: 'social-island-4', color: '#4ea7e6',
    look: { shirt: '#6fb6e8', trim: '#ffffff', hair: '#2b2b33', accent: '#ff7d7d', pants: '#f4f4f0' },
    lines: (ctx) => [
      `Hi there! I am Sam. Welcome to Arcade & Unity Isle!${ctx.awayLine}`,
      'Online games and clubs are fun, and the internet helps everyone connect!',
      `Tap the arcade and rainbow bridge to play safe and stay kind! ${ctx.progressLine}`
    ]
  }
]);

const SKIN = '#f6d7bd';
const GLOW = new THREE.Color('#fff1c0');
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: .02, flatShading: true, ...extra });

function part(parent, geometry, color, position, extra) {
  const m = new THREE.Mesh(geometry, mat(color, extra));
  m.position.set(...position); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}

function makeNameTag(text, color) {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = color; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(8, 8, 240, 64, 32); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a4636'; ctx.font = '800 40px Nunito, "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 128, 42);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false }));
  sprite.scale.set(1.15, .36, 1); sprite.position.set(0, 1.85, 0);
  return sprite;
}

// A chunky, rounded villager. Faces +Z, root sits at y = 0, fits inside NPC_RADIUS.
function createIslander(profile) {
  const { look } = profile;
  const root = new THREE.Group(); root.name = `npc-${profile.id}`;
  root.userData = { npcId: profile.id, name: profile.name, radius: NPC_RADIUS };
  const body = new THREE.Group(); root.add(body);

  part(body, new THREE.CylinderGeometry(.17, .24, .42, 7), look.shirt, [0, .6, 0]);
  part(body, new THREE.TorusGeometry(.17, .035, 4, 10), look.trim, [0, .8, 0]).rotation.x = Math.PI / 2;
  const head = new THREE.Group(); head.position.set(0, 1.08, 0); body.add(head);
  part(head, new THREE.IcosahedronGeometry(.29, 1), SKIN, [0, 0, 0]);
  const hair = part(head, new THREE.IcosahedronGeometry(.31, 1), look.hair, [0, .07, -.04]); hair.scale.set(1, .78, .95);
  for (const side of [-1, 1]) {
    part(head, new THREE.SphereGeometry(.045, 8, 6), '#3b302b', [side * .1, -.01, .265]);
    part(head, new THREE.SphereGeometry(.05, 8, 6), '#f4a3a3', [side * .17, -.08, .22]).scale.set(1, .6, .5);
  }
  part(head, new THREE.BoxGeometry(.07, .02, .02), '#c46a5f', [0, -.1, .28]);

  // Personal accessory per islander.
  if (profile.id === 'mina') {
    for (const side of [-1, 1]) part(head, new THREE.ConeGeometry(.08, .14, 5), look.accent, [side * .08, .26, .05]).rotation.z = side * Math.PI / 2;
    part(head, new THREE.IcosahedronGeometry(.05, 0), look.trim, [0, .26, .05]);
  } else if (profile.id === 'leo') {
    const cap = part(head, new THREE.CylinderGeometry(.27, .3, .14, 10), look.accent, [0, .2, -.02]);
    cap.rotation.x = -.12;
    part(head, new THREE.BoxGeometry(.34, .03, .2), look.accent, [0, .14, .24]);
  } else if (profile.id === 'hana') {
    // Flower hair clip.
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      part(head, new THREE.IcosahedronGeometry(.045, 0), look.accent, [.17 + Math.cos(a) * .06, .2 + Math.sin(a) * .06, .12]);
    }
    part(head, new THREE.IcosahedronGeometry(.035, 0), '#ffe08a', [.17, .2, .14]);
  } else if (profile.id === 'zoe') {
    // Little glowing star clip and side bun.
    const star = part(head, new THREE.OctahedronGeometry(.08, 0), look.accent, [-.18, .22, .1], { emissive: look.accent, emissiveIntensity: .35 });
    star.scale.set(1, 1, .4);
    part(head, new THREE.IcosahedronGeometry(.11, 0), look.hair, [.24, .2, -.1]);
  } else if (profile.id === 'toby') {
    // Round reading glasses and a newsboy cap.
    for (const side of [-1, 1]) part(head, new THREE.TorusGeometry(.065, .014, 4, 10), look.accent, [side * .1, -.01, .275]);
    part(head, new THREE.CylinderGeometry(.29, .3, .1, 10), '#a8553f', [0, .21, -.02]);
    part(head, new THREE.BoxGeometry(.3, .025, .16), '#a8553f', [0, .17, .24]);
  } else if (profile.id === 'sam') {
    // Gamer headphones with rainbow dots.
    part(head, new THREE.TorusGeometry(.31, .03, 4, 14, Math.PI), look.trim, [0, .02, 0]);
    for (const side of [-1, 1]) part(head, new THREE.CylinderGeometry(.08, .08, .07, 8), look.accent, [side * .3, 0, 0]).rotation.z = Math.PI / 2;
    ['#ff7d7d', '#ffd36b', '#7fd39b', '#6fb6e8'].forEach((c, i) => part(head, new THREE.IcosahedronGeometry(.025, 0), c, [-.15 + i * .1, -.22, .2]));
  } else {
    part(head, new THREE.TorusGeometry(.29, .04, 4, 14), look.accent, [0, .1, 0]).rotation.x = Math.PI / 2 - .2;
    part(head, new THREE.IcosahedronGeometry(.06, 0), '#ffe08a', [0, .14, .28], { emissive: '#ffe08a', emissiveIntensity: .3 });
  }

  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * .22, .76, 0); body.add(arm);
    part(arm, new THREE.CylinderGeometry(.055, .05, .28, 5), look.shirt, [0, -.11, 0]);
    part(arm, new THREE.IcosahedronGeometry(.065, 0), SKIN, [0, -.27, 0]); arms.push(arm);
    const leg = new THREE.Group(); leg.position.set(side * .1, .4, 0); body.add(leg);
    part(leg, new THREE.BoxGeometry(.12, .24, .13), look.pants, [0, -.14, 0]);
    part(leg, new THREE.BoxGeometry(.14, .1, .21), '#fffaf0', [0, -.33, .03]); legs.push(leg);
  }

  // Generous invisible hitbox so small villagers are easy to click or tap.
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.6, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = .8; hit.userData.hitbox = true; root.add(hit);

  const tag = makeNameTag(profile.name, profile.color); root.add(tag);

  const materials = [];
  body.traverse(o => { if (o.isMesh) materials.push({ material: o.material, emissive: o.material.emissive.clone(), intensity: o.material.emissiveIntensity }); });
  return { root, body, arms, legs, tag, materials };
}

export function createNPCManager(navGraph) {
  const group = new THREE.Group(); group.name = 'island-villagers';
  let seed = 2026;
  const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
  // Every registered island (Cyber Safety + Social Media) is open for visits.
  const islandOrder = Object.keys(navGraph.islands);
  const walkNodes = id => navGraph.islands[id].nodeIds.filter(n => navGraph.nodes[n].kind === 'walk');

  const npcs = NPC_PROFILES.map((profile, index) => {
    const model = createIslander(profile);
    const islandIndex = Math.max(0, islandOrder.indexOf(profile.home));
    const ids = walkNodes(islandOrder[islandIndex]);
    const current = ids[Math.floor(random() * ids.length)];
    model.root.position.copy(navGraph.nodes[current].position);
    model.root.rotation.y = random() * Math.PI * 2;
    group.add(model.root);
    return {
      profile, ...model, current, islandIndex, path: [], progress: 0,
      heading: model.root.rotation.y, phase: index * 2, wait: 1 + index * .8,
      // Walk to a spot on the home island first, then wander across bridges.
      stayHome: true, talking: false, hovered: false, glow: 0, wave: 0
    };
  });

  function plan(npc) {
    if (npc.stayHome) npc.stayHome = false;
    else if (random() < .6) npc.islandIndex = (npc.islandIndex + 1 + Math.floor(random() * (islandOrder.length - 1))) % islandOrder.length;
    const candidates = walkNodes(islandOrder[npc.islandIndex]);
    const target = candidates[Math.floor(random() * candidates.length)];
    npc.path = navGraph.findPath(npc.current, target).slice(1);
  }

  function currentIslandId(npc) {
    // Prefer the node being walked toward; bridge nodes report the island they are heading to.
    for (const id of [npc.current, ...npc.path]) {
      const node = navGraph.nodes[id];
      if (node?.islandId) return node.islandId;
    }
    return npc.profile.home;
  }

  function applyGlow(npc) {
    for (const m of npc.materials) {
      // Soft, warm highlight that never washes out the villager's colors.
      m.material.emissive.copy(m.emissive).lerp(GLOW, Math.min(1, npc.glow) * .15);
      m.material.emissiveIntensity = m.intensity;
    }
  }

  const turnToward = (npc, heading, dt, rate = 10) => {
    const delta = Math.atan2(Math.sin(heading - npc.root.rotation.y), Math.cos(heading - npc.root.rotation.y));
    npc.root.rotation.y += delta * (1 - Math.exp(-rate * dt));
  };

  return {
    group, npcs,
    findByObject(object) {
      for (let o = object; o; o = o.parent) if (o.userData?.npcId) return npcs.find(n => n.profile.id === o.userData.npcId) ?? null;
      return null;
    },
    setHovered(target) { for (const npc of npcs) npc.hovered = npc === target; },
    startTalking(npc) { npc.talking = true; npc.wave = 0; },
    stopTalking(npc) { npc.talking = false; npc.wait = .8; },
    dialogueContext(npc, progress) {
      const islandId = currentIslandId(npc);
      const away = islandId !== npc.profile.home;
      const progressLine = progress.found >= progress.total
        ? 'Wow! You found all the rules. You are a Cyber Safety Champion!'
        : `You found ${progress.found} of ${progress.total} rules. Keep going!`;
      const awayLine = away ? ` Today I am visiting ${ISLANDS[islandId]?.name ?? 'a new island'}.` : '';
      return { away, awayLine, progressLine };
    },
    update(delta, camera) {
      const dt = Math.min(Math.max(delta, 0), .08);
      for (const npc of npcs) {
        npc.glow = THREE.MathUtils.damp(npc.glow, npc.hovered ? 1 : npc.talking ? .45 : 0, 12, dt);
        const s = 1 + npc.glow * .08; npc.root.scale.setScalar(s);
        applyGlow(npc);

        if (npc.talking) {
          // Stop and face the camera, give a friendly wave and a gentle idle bob.
          const p = npc.root.position;
          turnToward(npc, Math.atan2(camera.position.x - p.x, camera.position.z - p.z), dt, 8);
          npc.wave += dt;
          npc.phase += dt * 3;
          npc.body.position.y = Math.abs(Math.sin(npc.phase)) * .02;
          npc.legs.forEach(l => { l.rotation.x = THREE.MathUtils.damp(l.rotation.x, 0, 10, dt); });
          npc.arms[0].rotation.x = THREE.MathUtils.damp(npc.arms[0].rotation.x, 0, 10, dt);
          npc.arms[1].rotation.x = THREE.MathUtils.damp(npc.arms[1].rotation.x, 0, 10, dt);
          npc.arms[1].rotation.z = Math.min(1, npc.wave * 4) * (2.3 + Math.sin(npc.wave * 9) * .35);
          continue;
        }
        npc.arms[1].rotation.z = THREE.MathUtils.damp(npc.arms[1].rotation.z, 0, 10, dt);

        if (npc.wait > 0) {
          npc.wait -= dt; npc.phase += dt * 2;
          npc.body.position.y = THREE.MathUtils.damp(npc.body.position.y, 0, 10, dt);
          npc.arms.forEach(a => { a.rotation.x = THREE.MathUtils.damp(a.rotation.x, 0, 8, dt); });
          npc.legs.forEach(l => { l.rotation.x = THREE.MathUtils.damp(l.rotation.x, 0, 8, dt); });
          continue;
        }
        if (!npc.path.length) { plan(npc); if (!npc.path.length) { npc.wait = 1; continue; } }

        let remaining = dt * 1.15;
        while (remaining > 1e-8 && npc.path.length) {
          const a = navGraph.nodes[npc.current], b = navGraph.nodes[npc.path[0]];
          const length = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z) || 1e-6;
          const step = Math.min(remaining, length - npc.progress);
          npc.progress += step; remaining -= step;
          const t = npc.progress / length;
          npc.root.position.set(THREE.MathUtils.lerp(a.position.x, b.position.x, t), 0, THREE.MathUtils.lerp(a.position.z, b.position.z, t));
          npc.heading = Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
          if (npc.progress >= length - 1e-8) {
            npc.current = npc.path.shift(); npc.progress = 0;
            if (!npc.path.length) npc.wait = 1.5 + random() * 2.5;
          }
        }
        turnToward(npc, npc.heading, dt);
        // Bouncy, cheerful walk cycle.
        npc.phase += dt * 9;
        npc.body.position.y = Math.abs(Math.sin(npc.phase)) * .07;
        npc.arms.forEach((arm, i) => { arm.rotation.x = Math.sin(npc.phase + i * Math.PI) * .45; });
        npc.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(npc.phase + i * Math.PI) * .35; });
      }
    }
  };
}
