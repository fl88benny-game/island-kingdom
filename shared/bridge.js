import * as THREE from 'three';
import { box, cylinder, ball, beam } from './primitives.js';
import { getFacingEdges, getEdgeMidpoint } from './hexGrid.js';

export const BRIDGE_WIDTH = 1.8;

export function createBridge(hexA, hexB, { style = 'internal', width = BRIDGE_WIDTH } = {}) {
  if (!['internal', 'cross-theme'].includes(style)) throw new RangeError('Unknown bridge style.');
  if (!Number.isFinite(width) || width < 1.2) throw new RangeError('Bridge width must be at least 1.2.');
  const { edgeA, edgeB } = getFacingEdges(hexA, hexB);
  const a = getEdgeMidpoint(hexA.q, hexA.r, edgeA), b = getEdgeMidpoint(hexB.q, hexB.r, edgeB);
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const group = new THREE.Group(); group.name = 'walkable-bridge';
  group.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2);
  group.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
  group.userData = { name: style === 'internal' ? 'Island Footbridge' : 'Together Bridge',
    style, walkable: true, width, endpoints: { a, b }, edgeA, edgeB };

  // Plank tops are exactly y = 0. End caps overlap land by 0.06 to avoid cracks.
  const count = Math.ceil(length / .32), plankLength = (length + .12) / count;
  for (let i = 0; i < count; i++) {
    box(group, [plankLength + .008, .18, width], style === 'internal' ? (i % 2 ? 'wood' : 'sand') : 'stone',
      [-(length + .12) / 2 + plankLength * (i + .5), -.09, 0]);
  }
  for (const side of [-1, 1]) {
    const z = side * (width / 2 + .06);
    beam(group, [-length / 2, .72, z], [length / 2, .72, z], .045, style === 'internal' ? 'wood' : 'teal');
    for (const x of [-length / 2, length / 2]) {
      cylinder(group, .075, .1, .9, 'wood', [x, .45, z]);
      ball(group, .14, style === 'internal' ? 'gold' : 'teal', [x, 1.02, z], { night: true });
    }
    if (style === 'cross-theme') {
      box(group, [length, .055, .07], 'teal', [0, .015, z], { night: true });
    }
  }
  return group;
}
