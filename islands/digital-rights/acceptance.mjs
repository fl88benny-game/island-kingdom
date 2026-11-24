import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { createCyberSafetyArchipelago } from '../cybersecurity/index.js';
import { createSocialMediaArchipelago } from '../social-media/index.js';
import { createDigitalRightsArchipelago, RIGHTS_GAME_HOOKS } from './index.js';
import { createKingdomNPCManager } from './kingdomNPCs.js';
import { SAFETY_GUIDE, TOTAL_RULES, ISLANDS, ARCHIPELAGOS } from '../../app/safetyData.js';
import { isInsideHex, axialToWorld } from '../../shared/hexGrid.js';

// Only canvas text is stubbed. Geometry, original walkers and pathfinding are real.
const context=new Proxy({measureText:()=>({width:80})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>context})};
const cyber=createCyberSafetyArchipelago();
const social=createSocialMediaArchipelago({navGraph:cyber.navGraph});
const oldNodeIds=Object.keys(cyber.navGraph.nodes),oldEdgeCount=cyber.navGraph.edges.length;
const rights=createDigitalRightsArchipelago({navGraph:cyber.navGraph});
const graph=rights.navGraph;
// Northern placement, shared coordinates, and replacement of the old cross-theme link.
const expectedCells={rights:[1,-2],speech:[2,-2],law:[1,-1],copyright:[2,-1]};
for(const [key,cell] of Object.entries(expectedCells)) {
 const island=rights.islands[key],hex=island.userData.hex;
 assert.deepEqual([hex.q,hex.r],cell);
 const world=axialToWorld(...cell);assert.deepEqual(island.position.toArray(),[world.x,0,world.z]);
 for(const id of graph.islands[island.userData.id].nodeIds)assert(graph.nodes[id].position.z<0);
}
const northLink=graph.bridges[rights.crossThemeBridge.userData.navigationId];
assert.equal(northLink.islandA,'fortress-island');assert.equal(northLink.islandB,'rights-law-island');
assert(!Object.values(graph.bridges).some(b=>[b.islandA,b.islandB].includes('social-island-2')&&[b.islandA,b.islandB].some(id=>id.startsWith('rights-'))));
assert.equal(rights.crossThemeBridge.userData.style,'cross-theme');
// Reserve the adjacent northern Social Media grid for the next theme.
for(const [q,r] of [[3,-2],[4,-2],[3,-1],[4,-1]])assert(!Object.values(graph.islands).some(i=>i.q===q&&i.r===r));
assert.equal(Object.keys(graph.islands).length,11);
assert.equal(new Set(Object.values(graph.islands).map(i=>`${i.q},${i.r}`)).size,11);
assert.equal(Object.keys(ISLANDS).length,11);assert.equal(TOTAL_RULES,47);
assert.equal(cyber.interactives.length+social.interactives.length,31);assert.equal(rights.interactives.length,16);
assert.equal(Object.keys(graph.bridges).length,15);assert.equal(rights.bridges.length,6);
assert.equal(ARCHIPELAGOS.rights.islands.length,4);
assert(oldNodeIds.every(id=>graph.nodes[id]));assert(graph.edges.length>oldEdgeCount);
const all=[...cyber.interactives,...social.interactives,...rights.interactives];
assert.equal(new Set(all.map(o=>o.userData.id)).size,47);
for(const item of all)assert(SAFETY_GUIDE[item.userData.id]);
for(const item of rights.interactives){
 const d=item.userData;assert(d.interactive&&d.id&&d.island&&d.name.includes(' ('));
 const rule=SAFETY_GUIDE[d.id];assert(rule.points.length>=3);assert(rule.remember);
 assert.equal(ISLANDS[rule.islandId].group,'rights');
}
let meshCount=0,nightCount=0;
rights.group.traverse(o=>{if(o.isMesh){meshCount++;assert(o.material.isMeshStandardMaterial&&o.material.flatShading);assert(o.castShadow&&o.receiveShadow);if(o.userData.nightEmissive)nightCount++;}});
assert(nightCount>0);
for(const [slot,id] of Object.entries(RIGHTS_GAME_HOOKS))assert.equal(rights.interactives.find(o=>o.userData.id===id).userData.gameSlot,`digital-rights-${slot}`);

const adjacency=new Map(Object.keys(graph.nodes).map(id=>[id,[]]));
for(const e of graph.edges){
 adjacency.get(e.from).push(e.to);adjacency.get(e.to).push(e.from);
 if(e.kind!=='bridge'){
   const a=graph.nodes[e.from],b=graph.nodes[e.to];assert.equal(a.islandId,b.islandId);
   assert(graph.isSegmentWalkable(a.islandId,a.position,b.position),`Blocked edge: ${e.from}`);
 }
}
const queue=[Object.keys(graph.nodes)[0]],seen=new Set(queue);
for(let i=0;i<queue.length;i++)for(const n of adjacency.get(queue[i]))if(!seen.has(n)){seen.add(n);queue.push(n);}
assert.equal(seen.size,Object.keys(graph.nodes).length);
let routes=0;
for(const a of Object.values(graph.islands))for(const b of Object.values(graph.islands))if(a!==b){assert(graph.findPath(a.nodeIds[0],b.nodeIds[0]).length);routes++;}
for(const physical of [...cyber.bridges,...social.bridges,...rights.bridges]) {
 const link=graph.bridges[physical.userData.navigationId];assert(link);
 for(const [point,id] of [[physical.userData.endpoints.a,link.entranceA],[physical.userData.endpoints.b,link.entranceB]])assert.deepEqual(point,graph.nodes[id].position);
 assert(physical.userData.width>=1.2);
}
for(const island of Object.values(rights.islands)){
 const hex=island.userData.hex;island.updateMatrixWorld(true);
 // Body footprints of every new landmark stay within the hex.
 for(const obstacle of graph.islands[island.userData.id].obstacles)for(const x of [obstacle.minX,obstacle.maxX])for(const z of [obstacle.minZ,obstacle.maxZ])assert(isInsideHex({x,z},hex),'A landmark extends beyond its island.');
}

const manager=createKingdomNPCManager(graph),camera=new THREE.PerspectiveCamera();camera.position.set(70,30,60);
assert.equal(manager.npcs.length,11);assert.equal(manager.original.npcs.length,7);
assert.deepEqual(manager.rights.npcs.map(n=>n.profile.name),['Jayson','Duyen','Officer Benny','Kuan']);
for(const n of manager.rights.npcs){assert.equal(graph.nodes[n.current].islandId,n.profile.home);assert.equal(manager.findByObject(n.body.children[0]),n);assert(n.profile.lines({awayLine:'',progressLine:''}).length>=3);}
const talking=manager.rights.npcs[0],position=talking.root.position.clone();manager.startTalking(talking);
manager.update(.08,camera);assert(talking.root.position.equals(position));manager.stopTalking(talking);
// Frame-sized simulation: new villagers must visit all eleven islands and cross the new link.
for(let frame=0;frame<25000;frame++)manager.rights.update(.08,camera);
for(const n of manager.rights.npcs){assert.equal(n.root.userData.visitedIslands.length,11);assert(n.root.userData.visitedBridges.includes(rights.crossThemeBridge.userData.navigationId));}
// Deferred theme construction and idempotent link creation.
const standalone=createDigitalRightsArchipelago();const cyberLater=createCyberSafetyArchipelago({navGraph:standalone.navGraph});standalone.connectCyberSafety();assert.equal(standalone.connectCyberSafety(),standalone.crossThemeBridge);assert.equal(standalone.connectSocialMedia(),standalone.crossThemeBridge);
const deferred=createDigitalRightsArchipelago({navGraph:createCyberSafetyArchipelago().navGraph,connectCyber:false});assert.equal(deferred.crossThemeBridge,null);deferred.connectCyberSafety();

const protectedFiles=JSON.parse(await readFile(new URL('./tests/protected-files.json',import.meta.url),'utf8'));
for(const [relative,hash] of Object.entries(protectedFiles))assert.equal(createHash('sha256').update(await readFile(new URL('../../'+relative,import.meta.url))).digest('hex'),hash,`Protected file changed: ${relative}`);
const oldRules=JSON.parse(await readFile(new URL('./tests/original-rules.json',import.meta.url),'utf8'));
for(const [id,value] of Object.entries(oldRules))assert.deepEqual(SAFETY_GUIDE[id],value,`Original rule changed: ${id}`);
console.log(JSON.stringify({islands:11,rules:TOTAL_RULES,newLandmarks:16,villagers:manager.npcs.length,newVillagers:4,bridges:15,nodes:seen.size,edges:graph.edges.length,clearIslandRoutes:routes,newMeshes:meshCount,nightMeshes:nightCount,visitedIslandsPerNewVillager:manager.rights.npcs.map(n=>n.root.userData.visitedIslands.length),protectedFiles:Object.keys(protectedFiles).length,originalRulesPreserved:Object.keys(oldRules).length},null,2));
