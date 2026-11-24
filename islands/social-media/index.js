import * as THREE from 'three';
import { createKindnessIsland } from './island1-kindness/island.js';
import { createBrandIsland } from './island2-brand/island.js';
import { createFactCheckIsland } from './island3-factcheck/island.js';
import { createArcadeIsland } from './island4-arcade/island.js';
import { axialToWorld } from '../../shared/hexGrid.js';
import { createBridge } from '../../shared/bridge.js';
import { createNavGraph, collectIslandObstacles } from '../../shared/navGraph.js';
import { cylinder, beam, star } from './kit.js';
export * from './landmarks.js';
export { createKindnessIsland, createBrandIsland, createFactCheckIsland, createArcadeIsland };

export const SOCIAL_HEXES=Object.freeze(Object.fromEntries([
  ['kindness',2,0],['brand',3,0],['factcheck',2,1],['arcade',3,1]
].map(([key,q,r])=>[key,Object.freeze({q,r})])));
export const SOCIAL_CONNECTIONS=Object.freeze([
  ['kindness','brand'],['kindness','factcheck'],['brand','factcheck'],['brand','arcade'],['factcheck','arcade']
].map(Object.freeze));

// All groups and graph positions share the kingdom's untransformed world frame.
// Share navGraph with the cyber factory; either theme may be constructed first.
export function createSocialMediaArchipelago({coordinates=SOCIAL_HEXES,navGraph=createNavGraph(),connectCyber=true}={}) {
  const group=new THREE.Group();group.name='social-media-archipelago';
  const islands={kindness:createKindnessIsland(),brand:createBrandIsland(),factcheck:createFactCheckIsland(),arcade:createArcadeIsland()};
  for(const [key,island] of Object.entries(islands)) {
    const hex=coordinates[key];if(!hex)throw new Error(`Missing hex coordinates for ${key}.`);
    const p=axialToWorld(hex.q,hex.r);island.position.set(p.x,0,p.z);group.add(island);
    island.userData.hex={...hex};
    navGraph.registerIsland({id:island.userData.id,...hex,obstacles:collectIslandObstacles(island)});
  }
  const bridges=[];
  for(const [a,b] of SOCIAL_CONNECTIONS) {
    const connection=navGraph.connectIslands(islands[a].userData.id,islands[b].userData.id);
    const bridge=createBridge(coordinates[a],coordinates[b],{style:'internal'});
    bridge.userData.name='Friendship Footbridge (Island Connection)';
    bridge.userData.navigationId=connection.id;group.add(bridge);bridges.push(bridge);
  }
  const interactives=[];group.traverse(o=>{if(o.userData.interactive)interactives.push(o);});
  const result={group,islands,bridges,interactives,navGraph,crossThemeBridge:null};
  // Explicit deferred hook supports building social first, then adding cyber.
  result.connectCyberSafety=(cyberIslandId='mist-island')=> {
    if(result.crossThemeBridge)return result.crossThemeBridge;
    const bridge=connectSocialToCyber({navGraph,cyberIslandId,socialIslandId:islands.kindness.userData.id});
    group.add(bridge);bridges.push(bridge);result.crossThemeBridge=bridge;return bridge;
  };
  if(connectCyber && navGraph.islands['mist-island'])result.connectCyberSafety();
  return result;
}

export function connectSocialToCyber({navGraph,cyberIslandId='mist-island',socialIslandId='social-island-1'}) {
  const a=navGraph.islands[cyberIslandId],b=navGraph.islands[socialIslandId];
  if(!a||!b)throw new Error('Register both themes on the same NavigationGraph before connecting.');
  const connection=navGraph.connectIslands(cyberIslandId,socialIslandId);
  const bridge=createBridge(a,b,{style:'cross-theme',width:2.2});
  bridge.name='starlight-cooperation-bridge';bridge.userData.name='Starlight Gateway (Cross-Theme Cooperation)';
  bridge.userData.navigationId=connection.id;
  // Portal plane is across the deck. All supports stay outside the walking lane.
  for(const x of [-.8,.8]) {
    for(const z of [-1.3,1.3]) {
      cylinder(bridge,.085,.13,2.5,'cream',[x,1.25,z]);
      star(bridge,[x,2.65,z],.25,'gold');
    }
    const arc=new THREE.Group();arc.position.set(x,1.95,0);arc.rotation.y=Math.PI/2;bridge.add(arc);
    // Faceted high arch: lowest crossbeam is above the villagers' heads.
    for(let i=0;i<8;i++) {
      const a=Math.PI*i/8,b=Math.PI*(i+1)/8;
      const rail=beam(arc,[Math.cos(a)*1.3,Math.sin(a)*.9,0],[Math.cos(b)*1.3,Math.sin(b)*.9,0],.065,'teal');
      rail.material.emissive.copy(rail.material.color);rail.material.emissiveIntensity=1.6;
      rail.userData.nightEmissive=true;rail.userData.emissiveIntensity=1.6;
    }
  }
  return bridge;
}
