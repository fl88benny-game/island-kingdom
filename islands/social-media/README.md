# Social Media Archipelago

Open `http://localhost:4173/preview-social-media.html` while the existing server is running.
To start it, double-click `start-preview.cmd`, or run `npm start` from the project root with Node.js installed. The launcher also supports the bundled Codex Node runtime on this computer. All dependencies are local, so the preview does not require a CDN connection.

The preview has four roaming villagers, three camera views, a 00:00–24:00 time slider, an English landmark picker, direct 3D picking, and a path overlay that always starts hidden. Drag to orbit, scroll to zoom, and right-drag to pan. The route status appears only after mesh and graph validation succeeds.

## Integration

```js
import { createCyberSafetyArchipelago } from '../cybersecurity/index.js';
import { createSocialMediaArchipelago } from './index.js';

const cyber = createCyberSafetyArchipelago();
const social = createSocialMediaArchipelago({ navGraph: cyber.navGraph });
scene.add(cyber.group, social.group);
// Both results refer to the same graph, including the Starlight Gateway.
```

`createSocialMediaArchipelago()` returns `group`, `islands`, `interactives`, `bridges`, `navGraph`, `crossThemeBridge`, and `connectCyberSafety()`. Its default cells are (2,0), (3,0), (2,1), (3,1). It creates five internal bridges and connects to the registered `mist-island` automatically. With an empty graph it creates a standalone four-island theme. If social is built first, pass its graph to the cyber factory and then call `social.connectCyberSafety()`. The hook is idempotent. Use `connectCyber: false` to defer the external connection explicitly. All scene groups must remain in the same untransformed coordinate frame as the shared graph.

Each of the sixteen independent landmark factories is exported from `index.js` and its own file. Roots have unique IDs, English two-part names, island names, types, and `interactive: true`. Materials, primitives, terrain, axial placement, bridges, and navigation reuse the existing shared modules. The cross-theme gateway decorates a shared bridge without changing shared code. Night meshes carry `nightEmissive` and their baseline `emissiveIntensity`. The preview applies the day/night factor without changing those baselines.

## Acceptance checks

Run from the project root:

```sh
node --loader ./islands/social-media/three-loader.mjs ./islands/social-media/acceptance.mjs
```

The Node test uses the real local Three.js geometry and a minimal canvas text stub. It checks 7 islands, 16 new landmarks, 9 kingdom bridges, every walk edge against expanded obstacle footprints, every navigation node's connectivity, all 42 directed island-to-island routes, bridge entrance alignment and width, material/shadow flags, metadata, and 15 simulated minutes of movement for four villagers. Each villager must visit all seven islands and cross the theme gateway. It also checks deferred integration and pause behavior. Browser checks additionally cover real canvas text, WebGL, direct picking, controls, and night lights.

The conservative obstacle bounds include each landmark's full body footprint. Decorative paving is explicitly walkable. The rainbow plaza is a landmark sculpture, not an unregistered navigation bridge.

No existing app, root index, cybersecurity component, or shared module is modified. Three.js 0.170.0 and OrbitControls are vendored in `vendor/`, with their MIT license.
