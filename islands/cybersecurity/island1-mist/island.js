import * as THREE from 'three';
import { createHexBase } from '../../../shared/hexBase.js';
import { tree, cylinder } from '../../../shared/primitives.js';
import { createMaskTree } from './maskTree.js';
import { createAlertRadar } from './alertRadar.js';
import { createShadowBully } from './shadowBully.js';
import { createSwampTroll } from './swampTroll.js';
import { createHelpTower } from './helpTower.js';
export function createMistIsland() {
  const g=new THREE.Group();g.name='mist-island';
  g.userData={id:'mist-island',name:'Mask & Mist Isle (Cyberbullying & Strangers)',island:'Mask & Mist Isle (Cyberbullying & Strangers)'};
  g.add(createHexBase({color:'#6FA876'}));
  for(const [factory,x,z] of [[createMaskTree,-4,-2.8],[createAlertRadar,-4.5,3.2],[createShadowBully,3.5,3.3],[createSwampTroll,4,-2.8],[createHelpTower,0,-.5]]) {
    const item=factory();item.position.set(x,0,z);g.add(item);
  }
  for(const [x,z,s] of [[-6,0,.8],[-2,-5,.7],[2,-5,.8],[6,0,.6]])tree(g,x,z,s);
  cylinder(g,1.1,1.1,.04,'sand',[0,.025,3],8);
  return g;
}
