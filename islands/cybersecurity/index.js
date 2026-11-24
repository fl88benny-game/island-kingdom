import * as THREE from 'three';
import { createMistIsland } from './island1-mist/island.js';
import { createPirateIsland } from './island2-pirate/island.js';
import { createFortressIsland } from './island3-fortress/island.js';
import { axialToWorld } from '../../shared/hexGrid.js';
import { createBridge } from '../../shared/bridge.js';
import { createNavGraph, collectIslandObstacles } from '../../shared/navGraph.js';
export { createMistIsland, createPirateIsland, createFortressIsland };
export { createMaskTree } from './island1-mist/maskTree.js';
export { createAlertRadar } from './island1-mist/alertRadar.js';
export { createShadowBully } from './island1-mist/shadowBully.js';
export { createSwampTroll } from './island1-mist/swampTroll.js';
export { createHelpTower } from './island1-mist/helpTower.js';
export { createScamPoster } from './island2-pirate/scamPoster.js';
export { createPhishingLighthouse } from './island2-pirate/phishingLighthouse.js';
export { createGachaTrap } from './island2-pirate/gachaTrap.js';
export { createTwinPortals } from './island2-pirate/twinPortals.js';
export { createFeeBooths } from './island2-pirate/feeBooths.js';
export { createPrivacyVault } from './island3-fortress/privacyVault.js';
export { createCampfirePlaza } from './island3-fortress/campfirePlaza.js';
export { createFirewallDefense } from './island3-fortress/firewallDefense.js';
export { createMalwareSquad } from './island3-fortress/malwareSquad.js';
export { createTypoMailbox } from './island3-fortress/typoMailbox.js';

export const CYBER_HEXES = Object.freeze({
  fortress: Object.freeze({ q: 0, r: 0 }),
  mist: Object.freeze({ q: 1, r: 0 }),
  pirate: Object.freeze({ q: 0, r: 1 })
});

// All returned navigation positions use this group's coordinate frame.
// Pass the same graph when adding other themes to the kingdom at unoccupied cells.
export function createCyberSafetyArchipelago({ coordinates = CYBER_HEXES, navGraph = createNavGraph() } = {}) {
  const group=new THREE.Group(); group.name='cyber-safety-archipelago';
  const islands={mist:createMistIsland(),pirate:createPirateIsland(),fortress:createFortressIsland()};
  for(const [key,island] of Object.entries(islands)) {
    const hex = coordinates[key];
    if (!hex) throw new Error(`Missing hex coordinates for ${key}.`);
    const position = axialToWorld(hex.q, hex.r);
    island.position.set(position.x, 0, position.z); group.add(island);
    navGraph.registerIsland({ id: island.userData.id, ...hex, obstacles: collectIslandObstacles(island) });
    island.userData.hex = { ...hex };
  }
  const bridges = [];
  for (const [a,b] of [['fortress','mist'], ['mist','pirate'], ['pirate','fortress']]) {
    const connection = navGraph.connectIslands(islands[a].userData.id, islands[b].userData.id);
    const bridge = createBridge(coordinates[a], coordinates[b], { style: 'internal' });
    bridge.userData.navigationId = connection.id; group.add(bridge); bridges.push(bridge);
  }
  const interactives=[];
  group.traverse(o=>{if(o.userData.interactive)interactives.push(o);});
  return { group, islands, interactives, bridges, navGraph };
}
