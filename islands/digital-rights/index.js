import * as THREE from 'three';
import { createRightsFilterIsland } from './island1-rights/island.js';
import { createFreeSpeechIsland } from './island2-speech/island.js';
import { createCyberLawIsland } from './island3-law/island.js';
import { createCopyrightIsland } from './island4-copyright/island.js';
import { axialToWorld } from '../../shared/hexGrid.js';
import { createBridge } from '../../shared/bridge.js';
// Reuse the original gateway factory, including its exact arch and night materials.
import { connectSocialToCyber as createStarlightConnection } from '../social-media/index.js';
import { createNavGraph, collectIslandObstacles } from '../../shared/navGraph.js';
export * from './landmarks.js';
export { createRightsFilterIsland, createFreeSpeechIsland, createCyberLawIsland, createCopyrightIsland };
export { RIGHTS_GUIDE, RIGHTS_ISLANDS, RIGHTS_ARCHIPELAGO, RIGHTS_GAME_HOOKS } from './data.js';

export const RIGHTS_HEXES=Object.freeze(Object.fromEntries([
 // One rigid axial translation (-3, -2) preserves the internal layout.
 // Negative Z is north. Cells above Social Media remain available for theme four.
 ['rights',1,-2],['speech',2,-2],['law',1,-1],['copyright',2,-1]
].map(([id,q,r])=>[id,Object.freeze({q,r})])));
export const RIGHTS_CONNECTIONS=Object.freeze([
 ['rights','speech'],['rights','law'],['speech','law'],['speech','copyright'],['law','copyright']
].map(Object.freeze));

// Match the existing factories: shared graph, world-space coordinates, stable IDs.
export function createDigitalRightsArchipelago({navGraph=createNavGraph(),coordinates=RIGHTS_HEXES,connectCyber=true,connectSocial=connectCyber}={}) {
 const group=new THREE.Group();group.name='digital-rights-archipelago';
 const islands={rights:createRightsFilterIsland(),speech:createFreeSpeechIsland(),law:createCyberLawIsland(),copyright:createCopyrightIsland()};
 for(const [key,island] of Object.entries(islands)) {
   const hex=coordinates[key];if(!hex)throw new Error(`Missing hex coordinates for ${key}.`);
   const p=axialToWorld(hex.q,hex.r);island.position.set(p.x,0,p.z);group.add(island);
   island.userData.hex={...hex};
   navGraph.registerIsland({id:island.userData.id,...hex,obstacles:collectIslandObstacles(island)});
 }
 const bridges=[];
 const addBridge=(a,b,name)=>{
   const connection=navGraph.connectIslands(a,b);
   const bridge=createBridge(navGraph.islands[a],navGraph.islands[b],{style:'internal'});
   bridge.userData.navigationId=connection.id;bridge.userData.name=name;group.add(bridge);bridges.push(bridge);return bridge;
 };
 for(const [a,b] of RIGHTS_CONNECTIONS)addBridge(islands[a].userData.id,islands[b].userData.id,'Fair Path (Island Connection)');
 const interactives=[];group.traverse(o=>{if(o.userData.interactive)interactives.push(o);});
 const result={group,islands,interactives,bridges,navGraph,crossThemeBridge:null};
 result.connectCyberSafety=(sourceId='fortress-island')=>{
   if(result.crossThemeBridge)return result.crossThemeBridge;
   if(!navGraph.islands[sourceId])throw new Error('Register Cyber Safety on the shared graph before connecting Digital Rights.');
   const bridge=createStarlightConnection({navGraph,cyberIslandId:sourceId,socialIslandId:islands.law.userData.id});
   bridge.userData.name='Rights Welcome Bridge (Cyber Safety & Digital Rights)';
   group.add(bridge);bridges.push(bridge);result.crossThemeBridge=bridge;
   return result.crossThemeBridge;
 };
 // Central shortcut: the only adjacent Social Media / Digital Rights pair.
 // Reuse the same factory as all four existing glowing gateways, including navigation.
 result.socialCrossThemeBridge=null;
 result.connectSocialMedia=(sourceId='social-island-1')=>{
   if(result.socialCrossThemeBridge)return result.socialCrossThemeBridge;
   if(!navGraph.islands[sourceId])throw new Error('Register Social Media on the shared graph before connecting Digital Rights.');
   const bridge=createStarlightConnection({navGraph,cyberIslandId:sourceId,socialIslandId:islands.copyright.userData.id});
   bridge.name='central-starlight-bridge';
   bridge.userData.name='Central Starlight Bridge (Social Media & Digital Rights)';
   group.add(bridge);bridges.push(bridge);result.socialCrossThemeBridge=bridge;
   return bridge;
 };
 if(connectCyber && connectSocial && navGraph.islands['fortress-island'])result.connectCyberSafety();
 if(connectSocial && navGraph.islands['social-island-1'])result.connectSocialMedia();
 return result;
}
