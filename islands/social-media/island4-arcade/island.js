import { THREE, ISLAND_NAMES, tree, flower, cylinder, box } from '../kit.js';
import { createHexBase } from '../../../shared/hexBase.js';
import { createGameArena } from './gameArena.js';
import { createAvatarTent } from './avatarTent.js';
import { createHobbyClub } from './hobbyClub.js';
import { createUnityBridge } from './unityBridge.js';
export function createArcadeIsland() {
 const g=new THREE.Group();g.name='social-island-4';g.userData={id:g.name,name:ISLAND_NAMES[3],island:ISLAND_NAMES[3]};g.add(createHexBase({color:'#F8ECC2'}));
 const gameArena=createGameArena();gameArena.position.set(-3.7,0,-3.1);g.add(gameArena);
 const avatarTent=createAvatarTent();avatarTent.position.set(3.7,0,-3.1);g.add(avatarTent);
 const hobbyClub=createHobbyClub();hobbyClub.position.set(-3.7,0,3.1);g.add(hobbyClub);
 const unityBridge=createUnityBridge();unityBridge.position.set(3.7,0,3.1);g.add(unityBridge);
 const paving=new THREE.Group();paving.userData.walkable=true;g.add(paving);
 for(let i=-6;i<=6;i++){box(paving,[.68,.035,.68],'cream',[i,.018,0]);box(paving,[.68,.035,.68],'cream',[0,.018,i]);}
 cylinder(paving,1.25,1.25,.04,'sand',[0,.02,0],12);
 for(const x of [-2,2]){tree(g,x,-6.9,.5);flower(g,x,6.6);flower(g,x+.4,6.7,'coral');}
 return g;
}
