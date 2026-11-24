import { THREE, ISLAND_NAMES, tree, flower, cylinder, box } from '../kit.js';
import { createHexBase } from '../../../shared/hexBase.js';
import { createNewsTower } from './newsTower.js';
import { createSourceLab } from './sourceLab.js';
import { createTruthBoard } from './truthBoard.js';
import { createAdNewsKiosk } from './adNewsKiosk.js';
export function createFactCheckIsland() {
 const g=new THREE.Group();g.name='social-island-3';g.userData={id:g.name,name:ISLAND_NAMES[2],island:ISLAND_NAMES[2]};g.add(createHexBase({color:'#F2E2A4'}));
 const newsTower=createNewsTower();newsTower.position.set(-3.7,0,-3.1);g.add(newsTower);
 const sourceLab=createSourceLab();sourceLab.position.set(3.7,0,-3.1);g.add(sourceLab);
 const truthBoard=createTruthBoard();truthBoard.position.set(-3.7,0,3.1);g.add(truthBoard);
 const adNewsKiosk=createAdNewsKiosk();adNewsKiosk.position.set(3.7,0,3.1);g.add(adNewsKiosk);
 const paving=new THREE.Group();paving.userData.walkable=true;g.add(paving);
 for(let i=-6;i<=6;i++){box(paving,[.68,.035,.68],'cream',[i,.018,0]);box(paving,[.68,.035,.68],'cream',[0,.018,i]);}
 cylinder(paving,1.25,1.25,.04,'sand',[0,.02,0],12);
 for(const x of [-2,2]){tree(g,x,-6.9,.5);flower(g,x,6.6);flower(g,x+.4,6.7,'coral');}
 return g;
}
