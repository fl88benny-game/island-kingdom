import * as THREE from 'three';
import { createHexBase } from '../../../shared/hexBase.js';
import { ball } from '../../../shared/primitives.js';
import { createScamPoster } from './scamPoster.js';
import { createPhishingLighthouse } from './phishingLighthouse.js';
import { createGachaTrap } from './gachaTrap.js';
import { createTwinPortals } from './twinPortals.js';
import { createFeeBooths } from './feeBooths.js';
export function createPirateIsland() {
  const g=new THREE.Group();g.name='pirate-island';
  g.userData={id:'pirate-island',name:'Pirate Trap Isle (Online Scams & Traps)',island:'Pirate Trap Isle (Online Scams & Traps)'};
  g.add(createHexBase({color:'#8CC490'}));
  for(const [factory,x,z] of [[createScamPoster,-4,-3],[createPhishingLighthouse,5.7,-1],[createGachaTrap,0,-.5],[createTwinPortals,-3.8,3.2],[createFeeBooths,1.8,3.6]]) {
    const item=factory();item.position.set(x,0,z);g.add(item);
  }
  for(const [x,z] of [[-6,0],[1,-5],[-1,6]])ball(g,.5,'stone',[x,.25,z]);
  return g;
}
