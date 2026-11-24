# Cyber Safety Archipelago

A local, buildless Three.js ES module preview. All scene labels and UI are in English.

## Open the preview

1. Open a terminal in this folder.
2. Run `npm start` (Node.js required; no npm installation needed).
3. Open http://localhost:4173/preview-cybersecurity.html.

The preview pins Three.js and OrbitControls to version 0.170.0 on jsDelivr. Internet access is required. Use a local HTTP server; opening ES modules with `file://` is blocked by browsers. To use a different port in PowerShell: `$env:PORT=4180; npm start`.

## Integration

```js
import { createCyberSafetyArchipelago, createMistIsland, createMaskTree }
  from './islands/cybersecurity/index.js';

const { group, islands, interactives } = createCyberSafetyArchipelago();
scene.add(group);
// islands.mist, islands.pirate, islands.fortress are independent THREE.Group instances.
// Each island factory returns a group at the origin with its top plane at local y = 0.
// Every landmark factory also returns an independent THREE.Group at the origin.
```

The aggregate factory accepts `{ positions: { mist: [x,y,z], pirate: [x,y,z], fortress: [x,y,z] } }`. All three offsets must be provided when overriding positions. Preview placement has gaps and is intentionally separate from future map assembly.

Every major landmark root has `{ id, name, island, type, interactive: true }`. IDs are stable, unique, and in kebab case. Walk from a raycast mesh up its parents to find the interactive root. Decorations and terrain are not interactive. The preview highlights descendants and shows exact metadata; the select menu provides keyboard access to every landmark.

All meshes use MeshStandardMaterial with flatShading and both shadow flags. Emitting meshes have `userData.nightEmissive = true`, `userData.emissiveIntensity` and a matching initial material intensity. The preview scales that value by darkness. Integration code owns lighting and animation; component imports do not add DOM nodes, lights, timers or render loops. Canvas labels are created when factories run in a browser, so a DOM is needed for sign textures.

The shared base exports HEX_RADIUS = 10 and HEX_THICKNESS = 2.5. The hexagonal prism spans y = -2.5 to y = 0, with a tapered rock base below. The water factory takes an optional deterministic seed. Host applications can reuse the palette, primitives, and `disposeObject(root)` utility. Remove a group from its scene before disposing it; texture, material and geometry resources are owned by that group.

Main map stitching, collaboration lines, dialogue, and mini-games are outside this package.
