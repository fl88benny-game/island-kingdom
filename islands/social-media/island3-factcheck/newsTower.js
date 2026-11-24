import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createNewsTower() {
 const g=landmark('social-newsTower',"24/7 News Tower (Digital News & Info Overload)",ISLAND_NAMES[2],'landmark');

box(g,[1.6,2.1,1.5],'coral',[0,1.05,0]);for(const x of [-.6,.6])beam(g,[x,2,0],[x*.4,4.2,0],.09,'dark');for(const y of [2.3,2.9,3.5])beam(g,[-.55,y,0],[.55,y+.45,0],.045,'sand');ball(g,.3,'gold',[0,4.4,0],{night:true});const dish=mesh(g,new THREE.SphereGeometry(.65,8,4,0,Math.PI*2,0,Math.PI/2),'cream',[.65,3.35,0]);dish.rotation.z=-.8;beam(g,[.65,3.3,0],[1.15,3.9,0],.035,'dark');sign(g,'24 / 7',[0,1.6,.81],1.4);

 return g;
}
