import { HEX_RADIUS } from './hexBase.js';

// Pointy-top orientation matches the existing six-sided CylinderGeometry.
// Edge order (viewed from above): E, SE, SW, W, NW, NE.
export const HEX_GAP = 2.6;
export const HEX_APOTHEM = HEX_RADIUS * Math.sqrt(3) / 2;
export const HEX_SPACING = HEX_APOTHEM * 2 + HEX_GAP;
export const AXIAL_DIRECTIONS = Object.freeze([
  [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]
].map(Object.freeze));

export function assertHex(hex) {
  if (!hex || !Number.isInteger(hex.q) || !Number.isInteger(hex.r)) {
    throw new TypeError('Hex coordinates must contain integer q and r values.');
  }
}

export function axialToWorld(q, r) {
  assertHex({ q, r });
  return { x: HEX_SPACING * (q + r / 2), y: 0, z: HEX_SPACING * Math.sqrt(3) / 2 * r };
}

export function getNeighbor(q, r, edgeIndex) {
  assertHex({ q, r });
  if (!Number.isInteger(edgeIndex) || edgeIndex < 0 || edgeIndex > 5) {
    throw new RangeError('Edge index must be an integer from 0 to 5.');
  }
  const [dq, dr] = AXIAL_DIRECTIONS[edgeIndex];
  return { q: q + dq, r: r + dr };
}

export function getFacingEdges(hexA, hexB) {
  assertHex(hexA); assertHex(hexB);
  const edgeA = AXIAL_DIRECTIONS.findIndex(([q, r]) => hexB.q - hexA.q === q && hexB.r - hexA.r === r);
  if (edgeA < 0) throw new RangeError('A bridge requires two adjacent hexes.');
  return { edgeA, edgeB: (edgeA + 3) % 6 };
}

export function getEdgeMidpoint(q, r, edgeIndex) {
  getNeighbor(q, r, edgeIndex); // Validate all arguments.
  const center = axialToWorld(q, r), angle = edgeIndex * Math.PI / 3;
  return { x: center.x + Math.cos(angle) * HEX_APOTHEM, y: 0,
    z: center.z + Math.sin(angle) * HEX_APOTHEM };
}

export function isInsideHex(point, hex, inset = 0) {
  const center = axialToWorld(hex.q, hex.r);
  return AXIAL_DIRECTIONS.every((_, edge) => {
    const angle = edge * Math.PI / 3;
    return (point.x - center.x) * Math.cos(angle) + (point.z - center.z) * Math.sin(angle) <= HEX_APOTHEM - inset + 1e-8;
  });
}
