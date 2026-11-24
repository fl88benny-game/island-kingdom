import * as THREE from 'three';
import { createHexBase } from '../../../shared/hexBase.js';
import { tree } from '../../../shared/primitives.js';
import { createPrivacyVault } from './privacyVault.js';
import { createCampfirePlaza } from './campfirePlaza.js';
import { createFirewallDefense } from './firewallDefense.js';
import { createMalwareSquad } from './malwareSquad.js';
import { createTypoMailbox } from './typoMailbox.js';
export function createFortressIsland() {
  const g=new THREE.Group();g.name='fortress-island';
  g.userData={id:'fortress-island',name:'Iron Fortress Isle (Privacy & Device Protection)',island:'Iron Fortress Isle (Privacy & Device Protection)'};
  g.add(createHexBase({color:'#B3DEC0'}));
  for(const [factory,x,z] of [[createPrivacyVault,-3.6,-1],[createCampfirePlaza,2,-1],[createFirewallDefense,0,3.5],[createMalwareSquad,-1.4,5.8],[createTypoMailbox,4.8,3.2]]) {
    const item=factory();item.position.set(x,0,z);g.add(item);
  }
  tree(g,-4,-4,.75);tree(g,4,-4,.8);return g;
}
