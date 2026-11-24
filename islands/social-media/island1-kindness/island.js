import { THREE, ISLAND_NAMES, tree, flower, cylinder, box } from '../kit.js';
import { createHexBase } from '../../../shared/hexBase.js';
import { createTrustedBench } from './trustedBench.js';
import { createPrivacyBooth } from './privacyBooth.js';
import { createPoliteCafe } from './politeCafe.js';
import { createEmojiPostbox } from './emojiPostbox.js';
export function createKindnessIsland() {
 const g=new THREE.Group();g.name='social-island-1';g.userData={id:g.name,name:ISLAND_NAMES[0],island:ISLAND_NAMES[0]};g.add(createHexBase({color:'#DFC268'}));
 const trustedBench=createTrustedBench();trustedBench.position.set(-3.7,0,-3.1);g.add(trustedBench);
 const privacyBooth=createPrivacyBooth();privacyBooth.position.set(3.7,0,-3.1);g.add(privacyBooth);
 const politeCafe=createPoliteCafe();politeCafe.position.set(-3.7,0,3.1);g.add(politeCafe);
 const emojiPostbox=createEmojiPostbox();emojiPostbox.position.set(3.7,0,3.1);g.add(emojiPostbox);
 const paving=new THREE.Group();paving.userData.walkable=true;g.add(paving);
 for(let i=-6;i<=6;i++){box(paving,[.68,.035,.68],'cream',[i,.018,0]);box(paving,[.68,.035,.68],'cream',[0,.018,i]);}
 cylinder(paving,1.25,1.25,.04,'sand',[0,.02,0],12);
 for(const x of [-2,2]){tree(g,x,-6.9,.5);flower(g,x,6.6);flower(g,x+.4,6.7,'coral');}
 return g;
}
