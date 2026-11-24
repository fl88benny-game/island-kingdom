import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createUnityBridge() {
 const g=landmark('social-unityBridge',"Unity Rainbow Bridge (Online Solidarity & Inclusion)",ISLAND_NAMES[3],'landmark');

cylinder(g,2,2,.08,'cream',[0,.04,0],12);rainbow(g,1.9,.55,-.3);for(const x of [-1.65,1.65])box(g,[.65,.55,.7],'sand',[x,.275,-.3]);person(g,-.85,.4,'teal',Math.PI/2);person(g,.85,.4,'purple',-Math.PI/2);heart(g,[0,1.35,.7],.38);sign(g,'ALL BELONG',[0,2.85,-.3],2.2);

 return g;
}
