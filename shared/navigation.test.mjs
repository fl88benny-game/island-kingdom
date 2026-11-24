// Run with a Three.js resolver (see NAVIGATION.md). Does not require a renderer.
import assert from 'node:assert/strict';
import { createCyberSafetyArchipelago } from '../islands/cybersecurity/index.js';
import { createBridge } from './bridge.js';
import { createHexBase } from './hexBase.js';
import { axialToWorld, getEdgeMidpoint, getFacingEdges, getNeighbor, HEX_APOTHEM, HEX_GAP, isInsideHex } from './hexGrid.js';
import { createNavGraph, segmentHitsObstacle, NAV_CLEARANCE, NPC_RADIUS } from './navGraph.js';
import * as THREE from 'three';
import { createRoamingNPCs } from './testNPC.js';

globalThis.document ??= { createElement: () => ({ getContext: () => ({ fillRect() {}, fillText() {} }) }) };
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6, `${a} != ${b}`);
for (let edge = 0; edge < 6; edge++) {
  const a = { q: -2, r: 3 }, b = getNeighbor(a.q, a.r, edge);
  const facing = getFacingEdges(a,b);
  assert.equal(facing.edgeA, edge); assert.equal(facing.edgeB, (edge+3)%6);
  const p = getEdgeMidpoint(a.q,a.r,edge), q = getEdgeMidpoint(b.q,b.r,facing.edgeB);
  near(Math.hypot(p.x-q.x,p.z-q.z),HEX_GAP); near(p.y,0);
  const center = axialToWorld(a.q,a.r); near(Math.hypot(p.x-center.x,p.z-center.z),HEX_APOTHEM);
  // Check the midpoint against actual CylinderGeometry top vertices, not a second grid formula.
  const top = createHexBase().children[0].geometry.attributes.position;
  const vertices = [];
  for (let i=0;i<top.count;i++) if (top.getY(i)>1 && Math.hypot(top.getX(i),top.getZ(i))>9) vertices.push({x:top.getX(i),z:top.getZ(i)});
  const closest = vertices.map(v=>Math.hypot(v.x-(p.x-center.x),v.z-(p.z-center.z))).sort((a,b)=>a-b);
  near(closest[0],5);
  for (const style of ['internal','cross-theme']) {
    const bridge = createBridge(a,b,{style}); bridge.updateMatrixWorld(true);
    const e = bridge.userData.endpoints; near(e.a.x,p.x); near(e.b.z,q.z);
    bridge.traverse(o=>{if(o.isMesh){assert.ok(o.castShadow&&o.receiveShadow&&o.material.isMeshStandardMaterial&&o.material.flatShading);}});
    const plank = bridge.children[0]; near(plank.position.y+.09,0);
  }
}
assert.throws(()=>getFacingEdges({q:0,r:0},{q:2,r:0}));
assert.throws(()=>axialToWorld(.5,0)); assert.throws(()=>getEdgeMidpoint(0,0,6));
assert.throws(()=>createBridge({q:0,r:0},{q:1,r:0},{style:'unknown'}));

const {navGraph:g,bridges,interactives} = createCyberSafetyArchipelago();
assert.equal(bridges.length,3); assert.equal(interactives.length,15);
assert.equal(Object.values(g.islands).reduce((n,i)=>n+Object.keys(i.portals).length,0),6);
assert.equal(Object.keys(g.bridges).length,3);
for (const n of Object.values(g.nodes)) {
  near(n.position.y,0);
  if (n.kind==='walk') assert.ok(isInsideHex(n.position,g.islands[n.islandId],NAV_CLEARANCE));
}
for (const e of g.edges) {
  const a=g.nodes[e.from],b=g.nodes[e.to]; assert.ok(e.bidirectional&&e.cost>0);
  if(e.kind==='walk')assert.ok(g.isSegmentWalkable(a.islandId,a.position,b.position),`Blocked segment: ${e.from} -> ${e.to}`);
  else {
    assert.ok(a.kind==='bridge'||b.kind==='bridge');
    near(e.cost,HEX_GAP/2);
  }
}
const adjacency=new Map(Object.keys(g.nodes).map(id=>[id,[]]));
g.edges.forEach(e=>{adjacency.get(e.from).push(e.to);adjacency.get(e.to).push(e.from);});
const reached=new Set(),queue=[Object.keys(g.nodes)[0]];
while(queue.length){const id=queue.pop();if(reached.has(id))continue;reached.add(id);queue.push(...adjacency.get(id));}
assert.equal(reached.size,Object.keys(g.nodes).length,'Every registered node must be reachable.');
const ids=Object.values(g.islands).map(i=>i.nodeIds[0]);
for(const a of ids)for(const b of ids){const p=g.findPath(a,b);assert.equal(p[0],a);assert.equal(p.at(-1),b);}
assert.deepEqual(g.findPath('missing',ids[0]),[]);
assert.ok(JSON.parse(JSON.stringify(g)).nodes);

// A new theme joins the existing graph without rebuilding any existing island.
g.registerIsland({id:'new-theme-island',q:-1,r:0});
const extra=g.connectIslands('fortress-island','new-theme-island');
assert.ok(g.findPath(ids[1],extra.entranceB).length>0);
assert.equal(g.connectIslands('new-theme-island','fortress-island').id,extra.id);
assert.throws(()=>g.registerIsland({id:'duplicate-cell',q:0,r:0}));
const blocked=createNavGraph();
blocked.registerIsland({id:'blocked',q:0,r:0,obstacles:[{minX:7.2,maxX:9,minZ:-1,maxZ:1}]});
blocked.registerIsland({id:'neighbor',q:1,r:0});
const before=[Object.keys(blocked.nodes).length,blocked.edges.length];
assert.throws(()=>blocked.connectIslands('blocked','neighbor'),/Blocked bridge approach/);
assert.deepEqual([Object.keys(blocked.nodes).length,blocked.edges.length],before);
blocked.registerIsland({id:'remote',q:4,r:4});
assert.deepEqual(blocked.findPath(blocked.islands.blocked.nodeIds[0],blocked.islands.remote.nodeIds[0]),[]);

// Six minutes of deterministic movement: test positions along actual animation routes.
const original=createCyberSafetyArchipelago().navGraph, roaming=createRoamingNPCs(original);
let samples=0;
for(let frame=0;frame<21600;frame++) {
  roaming.update(1/60);
  for(const w of roaming.walkers) {
    const a=original.nodes[w.current],b=original.nodes[w.path[0]];
    const p=w.root.position;
    near(p.y,0);
    if (frame % 120 === 0) {
      w.root.updateWorldMatrix(true,true);
      const inverse=w.root.matrixWorld.clone().invert();
      w.root.traverse(mesh=>{
        if(!mesh.isMesh)return;
        const matrix=new THREE.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld);
        const vertices=mesh.geometry.attributes.position;
        for(let i=0;i<vertices.count;i++){
          const vertex=new THREE.Vector3().fromBufferAttribute(vertices,i).applyMatrix4(matrix);
          assert.ok(Math.hypot(vertex.x,vertex.z)<=NPC_RADIUS,'Animated body exceeds navigation radius.');
        }
      });
    }
    if(b){
      const dx=b.position.x-a.position.x,dz=b.position.z-a.position.z;
      near((p.x-a.position.x)*dz-(p.z-a.position.z)*dx,0);
    }
    const island = a.kind==='bridge' ? null : original.islands[a.islandId];
    if(island && (!b||b.kind!=='bridge')) {
      assert.ok(isInsideHex(p,island));
      assert.ok(!island.obstacles.some(o=>segmentHitsObstacle(p,p,o,island.clearance)),'Villager entered a protected footprint.');
    }
    samples++;
  }
}
for(const w of roaming.walkers){assert.equal(w.root.userData.visitedIslands.length,3);assert.equal(w.root.userData.visitedBridges.length,3);}
roaming.setEnabled(false); const frozen=roaming.walkers[0].root.position.clone();roaming.update(1);assert.ok(frozen.equals(roaming.walkers[0].root.position));assert.equal(roaming.group.visible,false);
console.log(JSON.stringify({result:'passed',nodes:Object.keys(original.nodes).length,edges:original.edges.length,bridges:3,simulatedSeconds:360,collisionSamples:samples,villagers:roaming.walkers.map(w=>({islands:w.root.userData.visitedIslands.length,bridges:w.root.userData.visitedBridges.length})),extension:'passed',blockedApproach:'passed'}));
