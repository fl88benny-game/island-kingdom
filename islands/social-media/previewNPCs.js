import * as THREE from 'three';
import { box, ball, cylinder, eyes } from '../../shared/primitives.js';
import { NPC_RADIUS } from '../../shared/navGraph.js';

export function createTestVillager({ id = 'test-villager', shirt = 'teal', hair = 'wood' } = {}) {
  const root = new THREE.Group(); root.name = id;
  root.userData = { id, name: 'Test Villager', type: 'test-npc', radius: NPC_RADIUS, visitedIslands: [], visitedBridges: [] };
  const body = new THREE.Group(); root.add(body);
  cylinder(body, .16, .2, .4, shirt, [0, .57, 0], 6);
  ball(body, .235, 'cream', [0, .99, 0]);
  const cap = ball(body, .25, hair, [0, 1.09, -.025]); cap.scale.y = .6;
  eyes(body, 0, 1.01, .205, .17);
  box(body, [.07, .025, .025], 'coral', [0, .9, .217]);
  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * .21, .73, 0); body.add(arm);
    cylinder(arm, .055, .055, .27, shirt, [0, -.1, 0], 5);
    ball(arm, .06, 'cream', [0, -.26, 0]); arms.push(arm);
    const leg = new THREE.Group(); leg.position.set(side * .1, .4, 0); body.add(leg);
    box(leg, [.12, .26, .13], 'dark', [0, -.15, 0]);
    box(leg, [.14, .12, .21], 'wood', [0, -.34, .03]); legs.push(leg);
  }
  return { root, body, arms, legs };
}

// Position stays on exact graph segments. Only orientation eases at corners.
export function createRoamingNPCs(navGraph) {
  const group = new THREE.Group(); group.name = 'roaming-test-villagers';
  const islandIds = Object.keys(navGraph.islands);
  if (islandIds.length < 2) throw new Error('Roaming needs at least two connected islands.');
  let seed = 38;
  const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
  const walkers = [0, 1, 2, 3].map((index) => {
    const npc = createTestVillager({ id: `test-villager-${index + 1}`, shirt: index ? 'coral' : 'teal', hair: index ? 'dark' : 'wood' });
    const islandIndex = (index * 2) % islandIds.length;
    const ids = navGraph.islands[islandIds[islandIndex]].nodeIds.filter(id => navGraph.nodes[id].kind === 'walk');
    const current = ids[Math.floor(random() * ids.length)];
    npc.root.position.copy(navGraph.nodes[current].position); group.add(npc.root);
    return { ...npc, current, islandIndex, path: [], progress: 0, phase: index * Math.PI, heading: 0, wait: index * .3 };
  });
  const recordVisit = (walker, node) => {
    for (const [value, field] of [[node.islandId, 'visitedIslands'], [node.bridgeId, 'visitedBridges']]) {
      if (value && !walker.root.userData[field].includes(value)) walker.root.userData[field].push(value);
    }
    walker.root.userData.currentNode = node.id;
  };
  walkers.forEach(w => recordVisit(w, navGraph.nodes[w.current]));
  let enabled = true;

  function plan(walker) {
    walker.islandIndex = (walker.islandIndex + 1) % islandIds.length;
    const island = navGraph.islands[islandIds[walker.islandIndex]];
    const candidates = island.nodeIds.filter(id => navGraph.nodes[id].kind === 'walk');
    const target = candidates[Math.floor(random() * candidates.length)];
    walker.path = navGraph.findPath(walker.current, target).slice(1);
    if (!walker.path.length) throw new Error(`No walking route to ${target}.`);
    walker.root.userData.destination = target;
  }

  return {
    group, walkers,
    setEnabled(value) { enabled = Boolean(value); group.visible = enabled; },
    update(delta) {
      if (!enabled) return;
      // Prevent time spent in a background tab from producing a large teleport.
      const dt = Math.min(Math.max(delta, 0), .08);
      for (const walker of walkers) {
        if (walker.wait > 0) { walker.wait -= dt; continue; }
        if (!walker.path.length) plan(walker);
        let remaining = dt * 1.3;
        while (remaining > 1e-8 && walker.path.length) {
          const a = navGraph.nodes[walker.current], b = navGraph.nodes[walker.path[0]];
          const length = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z);
          const step = Math.min(remaining, length - walker.progress);
          walker.progress += step; remaining -= step;
          walker.root.position.set(THREE.MathUtils.lerp(a.position.x, b.position.x, walker.progress / length), 0,
            THREE.MathUtils.lerp(a.position.z, b.position.z, walker.progress / length));
          walker.heading = Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
          if (walker.progress >= length - 1e-8) {
            walker.current = walker.path.shift(); walker.progress = 0; recordVisit(walker, b);
            if (!walker.path.length) walker.wait = .5 + random();
          }
        }
        const angle = Math.atan2(Math.sin(walker.heading - walker.root.rotation.y), Math.cos(walker.heading - walker.root.rotation.y));
        walker.root.rotation.y += angle * (1 - Math.exp(-10 * dt));
        walker.phase += dt * 10;
        walker.body.position.y = Math.abs(Math.sin(walker.phase)) * .045;
        walker.arms.forEach((arm, i) => { arm.rotation.x = Math.sin(walker.phase + i * Math.PI) * .35; });
        walker.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(walker.phase + i * Math.PI) * .25; });
      }
    }
  };
}
