import * as THREE from 'three';
import { createHexBase } from '../../shared/hexBase.js';
import { tree,ball,beam } from '../../shared/primitives.js';
import { WELLBEING_ISLANDS } from './data.js';
export function makeWellbeingIsland(id,factories) {
 const info=WELLBEING_ISLANDS[id],g=new THREE.Group();g.name=id;
 g.userData={id,name:info.name,island:info.name};g.add(createHexBase({color:{
  'wellbeing-body-island':'#E89B84',
  'wellbeing-mind-island':'#F2B49E',
  'wellbeing-detox-island':'#F8CEBD'
 }[id]}));
 // Keep the open ground surface and open bridge approaches. No quadrant paths.
 const positions=[[-3.6,-3.05],[3.6,-3.05],[-3.7,2.7],[3.7,2.7],[0,5.9]];
 factories.forEach((create,i)=>{const item=create();item.position.set(positions[i][0],0,positions[i][1]);g.add(item);});
 tree(g,0,-6.2,.65);
 for(const x of [-1.3,1.3])for(let i=0;i<3;i++){const z=-5.7+i*.3;beam(g,[x,0,z],[x,.2,z],.02,'grass');ball(g,.09,i%2?'cream':'gold',[x,.24,z]);}
 return g;
}
