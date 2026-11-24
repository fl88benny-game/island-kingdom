import { THREE, ISLAND_NAMES, tree, flower, cylinder, box } from '../kit.js';
import { createHexBase } from '../../../shared/hexBase.js';
import { createFootprintMuseum } from './footprintMuseum.js';
import { createPauseGate } from './pauseGate.js';
import { createAvatarStudio } from './avatarStudio.js';
import { createKindnessMirror } from './kindnessMirror.js';
export function createBrandIsland() {
 const g=new THREE.Group();g.name='social-island-2';g.userData={id:g.name,name:ISLAND_NAMES[1],island:ISLAND_NAMES[1]};g.add(createHexBase({color:'#EAD384'}));
 const footprintMuseum=createFootprintMuseum();footprintMuseum.position.set(-3.7,0,-3.1);g.add(footprintMuseum);
 const pauseGate=createPauseGate();pauseGate.position.set(3.7,0,-3.1);g.add(pauseGate);
 const avatarStudio=createAvatarStudio();avatarStudio.position.set(-3.7,0,3.1);g.add(avatarStudio);
 const kindnessMirror=createKindnessMirror();kindnessMirror.position.set(3.7,0,3.1);g.add(kindnessMirror);
 const paving=new THREE.Group();paving.userData.walkable=true;g.add(paving);
 for(let i=-6;i<=6;i++){box(paving,[.68,.035,.68],'cream',[i,.018,0]);box(paving,[.68,.035,.68],'cream',[0,.018,i]);}
 cylinder(paving,1.25,1.25,.04,'sand',[0,.02,0],12);
 for(const x of [-2,2]){tree(g,x,-6.9,.5);flower(g,x,6.6);flower(g,x+.4,6.7,'coral');}
 return g;
}
