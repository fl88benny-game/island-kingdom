import * as THREE from 'three';
import { createBodyRestIsland } from './island1-body/island.js';
import { createMindRespectIsland } from './island2-mind/island.js';
import { createRealWorldDetoxIsland } from './island3-detox/island.js';
import { axialToWorld } from '../../shared/hexGrid.js';
import { createBridge } from '../../shared/bridge.js';
import { createNavGraph,collectIslandObstacles } from '../../shared/navGraph.js';
import { connectSocialToCyber } from '../social-media/index.js';
export * from './data.js';
export * from './landmarks.js';
export const WELLBEING_HEXES=Object.freeze({body:{q:3,r:-2},mind:{q:4,r:-2},detox:{q:3,r:-1}});
export const WELLBEING_CONNECTIONS=Object.freeze([['body','mind'],['body','detox'],['mind','detox']]);
export function createDigitalWellbeingArchipelago({navGraph=createNavGraph(),connectThemes=true}={}) {
 const group=new THREE.Group();group.name='digital-wellbeing-archipelago';
 const islands={body:createBodyRestIsland(),mind:createMindRespectIsland(),detox:createRealWorldDetoxIsland()};
 for(const [key,island] of Object.entries(islands)) {
  const hex=WELLBEING_HEXES[key],p=axialToWorld(hex.q,hex.r);island.position.set(p.x,0,p.z);island.userData.hex={...hex};group.add(island);
  navGraph.registerIsland({id:island.userData.id,...hex,obstacles:collectIslandObstacles(island)});
 }
 const bridges=[],crossThemeBridges=[];
 for(const [a,b] of WELLBEING_CONNECTIONS){
  const link=navGraph.connectIslands(islands[a].userData.id,islands[b].userData.id);
  const bridge=createBridge(WELLBEING_HEXES[a],WELLBEING_HEXES[b]);bridge.userData.navigationId=link.id;
  group.add(bridge);bridges.push(bridge);
 }
 const connect=()=>{
  if(crossThemeBridges.length)return crossThemeBridges;
  const pairs=[['rights-speech-island','wellbeing-body-island','North Starlight Bridge'],['social-island-2','wellbeing-detox-island','East Starlight Bridge']];
  for(const [a,b] of pairs)if(!navGraph.islands[a]||!navGraph.islands[b])throw new Error('Register all four themes before connecting Wellbeing.');
  for(const [a,b,name] of pairs){
   // Exact original portal, deck, emissive materials and nightEmissive flags.
   const bridge=connectSocialToCyber({navGraph,cyberIslandId:a,socialIslandId:b});bridge.userData.name=name;
   group.add(bridge);bridges.push(bridge);crossThemeBridges.push(bridge);
  }
  return crossThemeBridges;
 };
 if(connectThemes)connect();
 const interactives=[];group.traverse(o=>{if(o.userData.interactive)interactives.push(o);});
 return {group,islands,bridges,crossThemeBridges,interactives,navGraph,connectThemes:connect};
}
