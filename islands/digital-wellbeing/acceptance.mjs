import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { createCyberSafetyArchipelago } from '../cybersecurity/index.js';
import { createSocialMediaArchipelago } from '../social-media/index.js';
import { createDigitalRightsArchipelago } from '../digital-rights/index.js';
import { RIGHTS_GUIDE } from '../digital-rights/data.js';
import { createDigitalWellbeingArchipelago,WELLBEING_GUIDE } from './index.js';
import { createKingdomNPCManager } from './kingdomNPCs.js';
import { SAFETY_GUIDE,ISLANDS,TOTAL_RULES } from '../../app/safetyData.js';
import { isInsideHex } from '../../shared/hexGrid.js';
const context=new Proxy({measureText:()=>({width:80})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};
const cyber=createCyberSafetyArchipelago(),social=createSocialMediaArchipelago({navGraph:cyber.navGraph}),rights=createDigitalRightsArchipelago({navGraph:cyber.navGraph});
const graph=cyber.navGraph,oldNodes=Object.keys(graph.nodes),oldBridges=Object.keys(graph.bridges);
const wellbeing=createDigitalWellbeingArchipelago({navGraph:graph});
assert.equal(Object.keys(graph.islands).length,14);assert.equal(Object.keys(ISLANDS).length,14);assert.equal(TOTAL_RULES,62);
assert.equal(new Set(Object.values(graph.islands).map(i=>`${i.q},${i.r}`)).size,14);
assert(oldNodes.every(id=>graph.nodes[id]));assert(oldBridges.every(id=>graph.bridges[id]));
const all=[...cyber.interactives,...social.interactives,...rights.interactives,...wellbeing.interactives];
assert.equal(new Set(all.map(o=>o.userData.id)).size,62);assert.equal(wellbeing.interactives.length,15);
const originalRules=JSON.parse(await readFile(new URL('../digital-rights/tests/original-rules.json',import.meta.url),'utf8'));
for(const [id,value] of Object.entries({...originalRules,...RIGHTS_GUIDE}))assert.deepEqual(SAFETY_GUIDE[id],value,`Original rule changed: ${id}`);
assert.equal(wellbeing.bridges.length,5);assert.equal(wellbeing.crossThemeBridges.length,2);assert.equal(Object.keys(graph.bridges).length,20);
assert.deepEqual(wellbeing.connectThemes(),wellbeing.crossThemeBridges);
for(const island of Object.values(wellbeing.islands)){
 assert.equal(island.children.filter(o=>o.userData.interactive).length,5);
 assert(!island.children.some(o=>/path/.test(o.name)));
 for(const o of graph.islands[island.userData.id].obstacles)for(const x of [o.minX,o.maxX])for(const z of [o.minZ,o.maxZ])assert(isInsideHex({x,z},island.userData.hex),'Landmark outside island');
}
for(const o of wellbeing.interactives){assert(SAFETY_GUIDE[o.userData.id]);assert.equal(o.userData.name,WELLBEING_GUIDE[o.userData.id].title);}
const oldTitles=all.slice(0,47).map(o=>o.userData.name.split(' (')[0]);
assert(wellbeing.interactives.every(o=>!oldTitles.includes(o.userData.name)));
for(const physical of [...cyber.bridges,...social.bridges,...rights.bridges,...wellbeing.bridges]){
 const b=graph.bridges[physical.userData.navigationId];assert(b);
 assert.deepEqual(physical.userData.endpoints.a,graph.nodes[b.entranceA].position);
 assert.deepEqual(physical.userData.endpoints.b,graph.nodes[b.entranceB].position);
}
function nightSignature(root){const s=[];root.traverse(o=>{if(o.userData.nightEmissive)s.push([o.geometry.type,o.material.color.getHexString(),o.material.emissive.getHexString(),o.userData.emissiveIntensity]);});return s;}
for(const b of wellbeing.crossThemeBridges){assert.equal(b.userData.style,'cross-theme');assert.deepEqual(nightSignature(b),nightSignature(social.crossThemeBridge));}
const adjacency=new Map(Object.keys(graph.nodes).map(id=>[id,[]]));
for(const edge of graph.edges){adjacency.get(edge.from).push(edge.to);adjacency.get(edge.to).push(edge.from);if(edge.kind!=='bridge'){const a=graph.nodes[edge.from],b=graph.nodes[edge.to];assert(graph.isSegmentWalkable(a.islandId,a.position,b.position));}}
const queue=[oldNodes[0]],seen=new Set(queue);for(let i=0;i<queue.length;i++)for(const n of adjacency.get(queue[i]))if(!seen.has(n)){seen.add(n);queue.push(n);}
assert.equal(seen.size,Object.keys(graph.nodes).length);
let routes=0;for(const a of Object.values(graph.islands))for(const b of Object.values(graph.islands))if(a!==b){assert(graph.findPath(a.nodeIds[0],b.nodeIds[0]).length);routes++;}
// The new northern and eastern connections close a loop between all four themes.
const links=wellbeing.crossThemeBridges.map(b=>graph.bridges[b.userData.navigationId]);
assert.deepEqual(links.map(b=>[b.islandA,b.islandB]),[['rights-speech-island','wellbeing-body-island'],['social-island-2','wellbeing-detox-island']]);
const manager=createKingdomNPCManager(graph),camera=new THREE.PerspectiveCamera();camera.position.set(70,30,60);
assert.equal(manager.npcs.length,14);assert.deepEqual(manager.wellbeing.npcs.map(n=>n.profile.name),['Eli','Luna','Milo']);
for(const n of manager.wellbeing.npcs){
 assert.equal(graph.nodes[n.current].islandId,n.profile.home);assert.equal(manager.findByObject(n.body.children[0]),n);
 assert.deepEqual(n.tag.scale.toArray(),[1.15,.36,1]);
 const eyes=n.body.children.filter(o=>o.geometry?.type==='SphereGeometry'&&o.geometry.parameters.radius===.045);assert.equal(eyes.length,2);
 assert(eyes.every(o=>o.material.color.getHexString()==='3b302b'));
}
const npc=manager.wellbeing.npcs[0],before=npc.root.position.clone();manager.startTalking(npc);manager.update(.08,camera);assert(npc.root.position.equals(before));manager.stopTalking(npc);
// Force every manager to plan a route to all fourteen islands, including original NPCs.
for(let frame=0;frame<35000;frame++)manager.wellbeing.update(.08,camera);
for(const n of manager.wellbeing.npcs){assert.equal(n.root.userData.visitedIslands.length,14);for(const b of wellbeing.crossThemeBridges)assert(n.root.userData.visitedBridges.includes(b.userData.navigationId));}
const baseline=JSON.parse(await readFile(new URL('./baseline.json',import.meta.url),'utf8'));
let protectedCount=0;for(const [file,hash] of Object.entries(baseline)){
 if(['app/main.js','app/safetyData.js'].includes(file))continue;
 assert.equal(createHash('sha256').update(await readFile(new URL('../../'+file,import.meta.url))).digest('hex'),hash,`Changed protected file: ${file}`);protectedCount++;
}
console.log(JSON.stringify({islands:14,rules:62,newLandmarks:15,villagers:14,newVillagers:3,bridges:20,newWoodenBridges:3,newGlowingBridges:2,nodes:seen.size,allIslandRoutes:routes,visitedIslands:manager.wellbeing.npcs.map(n=>n.root.userData.visitedIslands.length),protectedFiles:protectedCount,islandPositions:Object.fromEntries(Object.entries(wellbeing.islands).map(([k,i])=>[k,{hex:i.userData.hex,world:i.position.toArray()}])),bridgePositions:wellbeing.crossThemeBridges.map(b=>({name:b.userData.name,world:b.position.toArray(),endpoints:b.userData.endpoints}))},null,2));
