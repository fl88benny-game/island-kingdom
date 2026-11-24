import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createAvatarTent() {
 const g=landmark('social-avatarTent',"Game Avatar Tent (Stay Safe from Online Predators)",ISLAND_NAMES[3],'defense');

cylinder(g,0,1.7,2.25,'teal',[0,1.125,0],4).rotation.y=Math.PI/4;const door=mesh(g,new THREE.ConeGeometry(.65,1.35,3),'dark',[0,.7,1.12]);door.scale.z=.12;for(const x of [-1.5,1.5]){cylinder(g,.04,.04,2.6,'wood',[x,1.3,.3]);box(g,[.7,.55,.08],'purple',[x,2.2,.3]);box(g,[.4,.18,.1],'cream',[x,2.2,.37]);box(g,[.07,.3,.12],'dark',[x-.1,2.2,.43]);}shield(g,[0,2.8,0],'gold',.7);sign(g,'STAY SAFE',[0,.6,1.25],1.3);

 return g;
}
