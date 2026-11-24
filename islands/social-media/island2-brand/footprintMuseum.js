import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createFootprintMuseum() {
 const g=landmark('social-footprintMuseum',"Digital Footprint Museum (Your Personal Brand)",ISLAND_NAMES[1],'landmark');

hut(g,{roof:'purple',width:3});for(const x of [-1.1,1.1])cylinder(g,.14,.18,1.8,'cream',[x,.9,1.15]);star(g,[0,3.4,0],.65);for(let i=0;i<4;i++){const b=ball(g,.17,'gold',[i%2?.2:-.2,.08,1.4+i*.3]);b.scale.set(.65,.25,1.4);}sign(g,'MY STORY',[0,2,1.1],2);

 return g;
}
