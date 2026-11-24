import * as THREE from 'three';
import { axialToWorld, assertHex, getFacingEdges, getEdgeMidpoint, isInsideHex, HEX_APOTHEM } from './hexGrid.js';

export const NPC_RADIUS = .38;
export const NAV_CLEARANCE = .45; // Radius plus turn/body clearance.
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Conservative ground/body-level footprints in island-local coordinates.
// Decorations count too; high signs and the floating base do not block walking.
export function collectIslandObstacles(island, { minY = .08, maxY = 1.6 } = {}) {
  island.updateWorldMatrix(true, true);
  const inverse = island.matrixWorld.clone().invert(), obstacles = [];
  island.children.forEach((child, index) => {
    if (child.name === 'hex-base' || child.userData.walkable) return;
    const bounds = new THREE.Box3();
    child.traverse(mesh => {
      if (!mesh.isMesh) return;
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      const box = mesh.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
      if (box.max.y >= minY && box.min.y <= maxY) bounds.union(box);
    });
    if (!bounds.isEmpty()) obstacles.push({ id: child.userData.id ?? `decoration-${index}`,
      minX: bounds.min.x, maxX: bounds.max.x, minZ: bounds.min.z, maxZ: bounds.max.z });
  });
  return obstacles;
}

// Exact 2D segment vs expanded AABB slab test, including tangency.
export function segmentHitsObstacle(a, b, obstacle, clearance = NAV_CLEARANCE) {
  let low = 0, high = 1;
  for (const [axis, min, max] of [['x', obstacle.minX - clearance, obstacle.maxX + clearance],
    ['z', obstacle.minZ - clearance, obstacle.maxZ + clearance]]) {
    const delta = b[axis] - a[axis];
    if (Math.abs(delta) < 1e-10) {
      if (a[axis] < min || a[axis] > max) return false;
    } else {
      const t1 = (min - a[axis]) / delta, t2 = (max - a[axis]) / delta;
      low = Math.max(low, Math.min(t1, t2)); high = Math.min(high, Math.max(t1, t2));
      if (low > high) return false;
    }
  }
  return true;
}

export function findShortestPath(graph, start, end) {
  if (!graph.nodes[start] || !graph.nodes[end]) return [];
  if (start === end) return [start];
  const adjacency = new Map(Object.keys(graph.nodes).map(id => [id, []]));
  for (const { from, to, cost } of graph.edges) {
    adjacency.get(from).push({ id: to, cost }); adjacency.get(to).push({ id: from, cost });
  }
  const costs = new Map([[start, 0]]), previous = new Map(), open = new Set([start]);
  while (open.size) {
    let current, best = Infinity;
    for (const id of open) { const score = costs.get(id) + distance(graph.nodes[id].position, graph.nodes[end].position);
      if (score < best) { current = id; best = score; } }
    if (current === end) {
      const path = [end]; while (path[0] !== start) path.unshift(previous.get(path[0])); return path;
    }
    open.delete(current);
    for (const neighbor of adjacency.get(current)) {
      const cost = costs.get(current) + neighbor.cost;
      if (cost < (costs.get(neighbor.id) ?? Infinity)) {
        costs.set(neighbor.id, cost); previous.set(neighbor.id, current); open.add(neighbor.id);
      }
    }
  }
  return [];
}

export class NavigationGraph {
  constructor() {
    this.nodes = {}; this.edges = []; this.islands = {}; this.bridges = {};
    this.version = 1;
  }

  addNode(id, position, data = {}) {
    if (this.nodes[id]) throw new Error(`Duplicate navigation node: ${id}`);
    if (![position.x, position.z].every(Number.isFinite) || position.y !== 0) throw new TypeError('Navigation nodes must be finite and on y = 0.');
    this.nodes[id] = { ...data, id, position: { ...position } }; return id;
  }

  addEdge(from, to, kind = 'walk') {
    if (!this.nodes[from] || !this.nodes[to] || from === to) throw new Error('Invalid navigation edge.');
    if (this.edges.some(e => (e.from === from && e.to === to) || (e.from === to && e.to === from))) return;
    this.edges.push({ from, to, cost: distance(this.nodes[from].position, this.nodes[to].position), kind, bidirectional: true });
  }

  registerIsland({ id, q, r, obstacles = [], spacing = 1, clearance = NAV_CLEARANCE }) {
    assertHex({ q, r });
    if (!id || Object.hasOwn(this.islands, id) || Object.values(this.islands).some(i => i.q === q && i.r === r)) throw new Error('Island ID and hex cell must be unique.');
    if (!Number.isFinite(spacing) || spacing <= 0 || spacing > 2 || !Number.isFinite(clearance) || clearance < NPC_RADIUS || clearance >= HEX_APOTHEM) throw new RangeError('Invalid walking spacing or clearance.');
    for (const o of obstacles) if (![o.minX, o.maxX, o.minZ, o.maxZ].every(Number.isFinite) || o.minX > o.maxX || o.minZ > o.maxZ) throw new TypeError('Invalid obstacle footprint.');
    const center = axialToWorld(q, r);
    const worldObstacles = obstacles.map(o => ({ ...o, minX: o.minX + center.x, maxX: o.maxX + center.x,
      minZ: o.minZ + center.z, maxZ: o.maxZ + center.z }));
    const island = { id, q, r, clearance, obstacles: worldObstacles, nodeIds: [], portals: {} };
    const free = (a, b) => !worldObstacles.some(o => segmentHitsObstacle(a, b, o, clearance));
    const candidates = new Map(), links = [];
    const limit = Math.ceil(10 / spacing);
    for (let x = -limit; x <= limit; x++) for (let z = -limit; z <= limit; z++) {
      const position = { x: center.x + x * spacing, y: 0, z: center.z + z * spacing };
      if (isInsideHex(position, island, clearance) && free(position, position)) candidates.set(`${x},${z}`, { position, x, z });
    }
    for (const [key, node] of candidates) for (const [dx, dz] of [[1,0], [0,1], [1,1], [1,-1]]) {
      const next = `${node.x + dx},${node.z + dz}`;
      if (candidates.has(next) && free(node.position, candidates.get(next).position)) links.push([key, next]);
    }
    // Discard isolated pockets: every registered walking node is reachable on its island.
    const adjacency = new Map([...candidates.keys()].map(k => [k, []]));
    links.forEach(([a,b]) => { adjacency.get(a).push(b); adjacency.get(b).push(a); });
    const seen = new Set(); let largest = [];
    for (const key of candidates.keys()) if (!seen.has(key)) {
      const component = [key]; seen.add(key);
      for (let i = 0; i < component.length; i++) for (const n of adjacency.get(component[i])) if (!seen.has(n)) { seen.add(n); component.push(n); }
      if (component.length > largest.length) largest = component;
    }
    if (!largest.length) throw new Error(`No walkable space on ${id}.`);
    const accepted = new Set(largest);
    for (const key of largest) {
      const nodeId = `${id}:walk:${key}`; this.addNode(nodeId, candidates.get(key).position, { islandId: id, kind: 'walk' }); island.nodeIds.push(nodeId);
    }
    for (const [a,b] of links) if (accepted.has(a) && accepted.has(b)) this.addEdge(`${id}:walk:${a}`, `${id}:walk:${b}`);
    this.islands[id] = island; return island;
  }

  connectIslands(idA, idB) {
    const a = this.islands[idA], b = this.islands[idB];
    if (!a || !b) throw new Error('Register both islands before connecting them.');
    const key = [idA, idB].sort().join('--'); if (this.bridges[key]) return this.bridges[key];
    const { edgeA, edgeB } = getFacingEdges(a, b);
    // Validate both approaches before mutating the graph. Blocked gates fail explicitly.
    const entrances = [[a, edgeA], [b, edgeB]].map(([island, edge]) => {
      const position = getEdgeMidpoint(island.q, island.r, edge);
      const neighbors = island.nodeIds.filter(id => this.nodes[id].kind === 'walk')
        .map(id => ({ id, position: this.nodes[id].position }))
        .filter(n => distance(position, n.position) <= 2.5 && this.isSegmentWalkable(island.id, position, n.position))
        .sort((a,b) => distance(position,a.position) - distance(position,b.position)).slice(0, 3);
      if (!neighbors.length) throw new Error(`Blocked bridge approach: ${island.id}, edge ${edge}.`);
      return { island, edge, position, neighbors, id: `${island.id}:entrance:${edge}` };
    });
    const [ea, eb] = entrances;
    const midpoint = { x: (ea.position.x + eb.position.x) / 2, y: 0, z: (ea.position.z + eb.position.z) / 2 };
    const middleId = `bridge:${key}:middle`;
    for (const entry of entrances) {
      this.addNode(entry.id, entry.position, { kind: 'entrance', islandId: entry.island.id, edgeIndex: entry.edge });
      entry.island.nodeIds.push(entry.id); entry.island.portals[entry.edge] = entry.id;
      entry.neighbors.forEach(n => this.addEdge(entry.id, n.id));
    }
    this.addNode(middleId, midpoint, { kind: 'bridge', bridgeId: key });
    this.addEdge(ea.id, middleId, 'bridge'); this.addEdge(middleId, eb.id, 'bridge');
    const bridge = { id: key, islandA: idA, islandB: idB, edgeA, edgeB, entranceA: ea.id, middle: middleId, entranceB: eb.id };
    this.bridges[key] = bridge; return bridge;
  }

  isSegmentWalkable(islandId, a, b) {
    const island = this.islands[islandId];
    if (!island) return false;
    return isInsideHex(a, island) && isInsideHex(b, island) && !island.obstacles.some(o => segmentHitsObstacle(a, b, o, island.clearance));
  }

  findPath(start, end) { return findShortestPath(this, start, end); }
  toJSON() { return { version: this.version, nodes: this.nodes, edges: this.edges, islands: this.islands, bridges: this.bridges }; }
}

export function createNavGraph() { return new NavigationGraph(); }
