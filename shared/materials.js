import * as THREE from 'three';

export const PALETTE = Object.freeze({
  grass: '#90bca3', sand: '#e4cc9d', stone: '#8496a1', rock: '#778997',
  wood: '#ad825d', cream: '#f7e8c9', white: '#eef4e8', dark: '#485267',
  purple: '#a897bd', mud: '#9b8ca4', teal: '#68b4b1', blue: '#84b8ce',
  coral: '#d78e7c', gold: '#e4bc71', orange: '#d99a72', red: '#cc7e83', water: '#88bdcd'
});

// Each factory call owns its materials. No mutable material is shared across landmarks.
export function createMaterial(color = 'cream', options = {}) {
  return new THREE.MeshStandardMaterial({ color: PALETTE[color] ?? color,
    roughness: 0.85, metalness: 0.02, ...options, flatShading: true });
}

export function createNightMaterial(color = 'gold', intensity = 1.8) {
  return createMaterial(color, { emissive: PALETTE[color] ?? color, emissiveIntensity: intensity });
}
