import assert from 'node:assert/strict';
import { createCyberSafetyArchipelago } from '../cybersecurity/index.js';
import { createSocialMediaArchipelago } from './index.js';
import { validateKingdom } from './validate.js';
import { createRoamingNPCs } from './previewNPCs.js';

// Text rendering alone is stubbed for Node. Geometry and navigation are real Three.js.
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
const cyber=createCyberSafetyArchipelago();
const social=createSocialMediaArchipelago({navGraph:cyber.navGraph});
const result=validateKingdom({cyber,social});
const npcs=createRoamingNPCs(social.navGraph);
assert.equal(npcs.walkers.length,4);
const positions=npcs.walkers.map(w=>w.root.position.clone());
npcs.setEnabled(false);npcs.update(.08);
npcs.walkers.forEach((w,i)=>assert(w.root.position.equals(positions[i])));
npcs.setEnabled(true);
// Simulate 15 minutes in frame-sized steps; every villager must cross both themes.
for(let frame=0;frame<11250;frame++)npcs.update(.08);
for(const walker of npcs.walkers){
 assert.equal(walker.root.userData.visitedIslands.length,7);
 assert(walker.root.userData.visitedBridges.includes(social.crossThemeBridge.userData.navigationId));
}
// Deferred integration also works when social is constructed before cybersecurity.
const first=createSocialMediaArchipelago();
const second=createCyberSafetyArchipelago({navGraph:first.navGraph});
first.connectCyberSafety();assert.equal(first.connectCyberSafety(),first.crossThemeBridge);
validateKingdom({cyber:second,social:first});
console.log(JSON.stringify({...result,npcs:4,visitedIslandsPerNPC:npcs.walkers.map(w=>w.root.userData.visitedIslands.length),deferredIntegration:true},null,2));
