# Kingdom navigation

## Preview

Run `npm start` from the project root, then visit `http://localhost:4173/preview-cybersecurity.html`.
Enable **Show Walkable Paths** to see all nodes and edges; bridge nodes and connections are gold.
**Toggle Roaming NPCs** controls both visibility and movement. The two villagers choose different destinations on successive islands. The live counter shows how many distinct bridges they have crossed.

The updated preview entry point is `shared/previewNetwork.js`. The original `preview.js` and all island component files remain unchanged.

## Coordinates and bridges

This grid matches the existing pointy-top hex base: its vertices lie at x = 0, z = ±10.
Edge indices are E, SE, SW, W, NW, NE (0 through 5 in the x/z plane).
Center spacing is `sqrt(3) * HEX_RADIUS + HEX_GAP`. HEX_GAP is the water channel measured between facing edges, rather than a radius increase.

`axialToWorld(q, r)` and `getEdgeMidpoint(q, r, edge)` return plain `{x, y: 0, z}` objects.
`getFacingEdges(a, b)` rejects non-neighboring or duplicate cells.
`createBridge(a, b, {style: 'internal' | 'cross-theme', width: 1.8})` returns a Group with a flat y = 0 deck, rails, and tagged night lamps.
Its transform and navigation positions are relative to the same kingdom coordinate frame.

## Graph data

```js
const { group, islands, bridges, navGraph } = createCyberSafetyArchipelago();
scene.add(group);
const routeIds = navGraph.findPath(startNodeId, destinationNodeId);
const points = routeIds.map(id => navGraph.nodes[id].position);
const portableData = JSON.parse(JSON.stringify(navGraph));
```

- `nodes`: object keyed by stable node IDs. Each node has `id`, `position`, `kind` (`walk`, `entrance`, or `bridge`) and an `islandId` or `bridgeId`.
- `edges`: one record per undirected connection: `{from, to, cost, kind, bidirectional: true}`. Cost is horizontal Euclidean distance.
- `islands`: per-island hex coordinates, obstacle rectangles in world coordinates, walking node IDs, and connected `portals` keyed by edge index. Stored obstacle rectangles are unexpanded; collision queries apply clearance.
- `bridges`: entrance A, middle and entrance B IDs plus island IDs and facing edges.
- `findPath(a,b)`: shortest route using A* with an admissible Euclidean heuristic. Returns node IDs, `[a]` for identical known endpoints, or `[]` when unreachable/unknown.
- `findShortestPath(portableData,a,b)` also works with serialized data.

The aggregate returns a fresh graph by default. It accepts `{navGraph, coordinates}` to share a kingdom graph and override all three axial cells. The former free-form `positions` option has been replaced by axial coordinates.

## Add another theme

```js
import { axialToWorld } from './shared/hexGrid.js';
import { createBridge } from './shared/bridge.js';
import { collectIslandObstacles } from './shared/navGraph.js';

const cell = {q: -1, r: 0};
const p = axialToWorld(cell.q, cell.r);
newIsland.position.set(p.x, 0, p.z);
kingdomGroup.add(newIsland);
navGraph.registerIsland({id: 'new-theme-island', ...cell,
  obstacles: collectIslandObstacles(newIsland)});
navGraph.connectIslands('fortress-island', 'new-theme-island');
kingdomGroup.add(createBridge({q: 0, r: 0}, cell, {style: 'cross-theme'}));
```

Use globally unique island IDs and unoccupied integer axial cells. Navigation works in the common kingdom frame; apply group transforms to NPCs/debug overlays with `localToWorld` or parent them to that same frame. Rebuild the graph if the obstacles or tile transforms change. The graph and geometry deliberately have separate factories so hosts control rendering, disposal, and night lighting. Unconnected outer edges remain available; six bridge ports are used and twelve remain open in the three-island layout.

## Obstacle avoidance contract

Island registration builds a one-unit walking lattice, retains its largest connected free area, and tests every segment against conservative building/decoration rectangles. It also keeps walking nodes 0.45 units from the hex boundary. Bridge entrances are explicit boundary nodes. The collector ignores terrain and high decorations and includes meshes intersecting y = 0.08 through 1.6. Whole landmark footprints are conservatively reserved, including the campfire plaza and its benches.

All obstacle rectangles expand by 0.45 units for the preview villagers. Bridge approaches are validated before graph mutation; an obstructed port throws rather than routing through a building. Registration accepts custom local `obstacles`, `spacing` and `clearance` for other themes. Larger NPCs need correspondingly larger clearance and bridges. Different elevations, moving obstacles, and crowd avoidance are outside this y = 0 graph.

Villagers follow exact segment positions and ease their heading only, so corner smoothing cannot cut across a protected footprint. A small visual bob is applied to the body, while root positions remain at y = 0. Their goals cycle through the islands and use randomized reachable walking nodes. Disabling roaming pauses movement and hides both villagers. No main-program NPC, dialogue or mini-game API is installed.

## Verification

Run `node shared/verifyNavigation.mjs` from the project root with Node.js 24+ and internet access. It uses the same pinned Three.js version as the browser, with a temporary module file and no npm installation. Syntax checks and all navigation checks must pass. The animated body is also checked against its declared 0.38-unit radius, inside the 0.45-unit route clearance.

`navigation.test.mjs` uses Node's assert module and a Three.js resolver. It checks all six directions against the actual base geometry, bridge distances, node connectivity, obstacle-free segments, future theme registration, rejected blocked ports, and six simulated minutes of movement. The browser preview additionally exercises the controls, live rendering and night lamps.
