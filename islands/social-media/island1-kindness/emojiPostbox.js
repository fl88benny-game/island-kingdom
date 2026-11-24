import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createEmojiPostbox() {
 const g=landmark('social-emojiPostbox',"Emoji Postbox (Avoid Misunderstandings)",ISLAND_NAMES[0],'landmark');

cylinder(g,.16,.25,.9,'wood',[0,.45,0]);box(g,[1.35,1.35,1.1],'coral',[0,1.5,0]);cylinder(g,.78,.78,.18,'purple',[0,2.22,0],8);box(g,[.9,.13,.1],'dark',[0,1.7,.59]);sign(g,'SAY IT CLEAR',[0,1.17,.59],1.15);
for(const x of [-1.1,1.1]){box(g,[.65,.65,.18],x<0?'gold':'teal',[x,2,0]);ball(g,.045,'dark',[x-.13,2.1,.13]);ball(g,.045,'dark',[x+.13,2.1,.13]);mesh(g,new THREE.TorusGeometry(.16,.025,4,8,Math.PI),'dark',[x,2.02,.14]).rotation.z=Math.PI;}heart(g,[0,2.8,0],.4);

 return g;
}
