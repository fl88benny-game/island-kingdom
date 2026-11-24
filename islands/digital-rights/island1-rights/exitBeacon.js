import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createExitBeacon() {
 const g=makeLandmark('rights-exit-beacon','Leave & Get Help','defense');

plinth(g,1.2);for(let i=0;i<5;i++)box(g,[1.05-i*.08,.4,.9-i*.05],i%2?'coral':'cream',[0,.52+i*.4,0]);
box(g,[1.25,.2,1.1],'coral',[0,2.45,0]);box(g,[.8,.65,.7],'gold',[0,2.85,0],{night:true});cylinder(g,0,.8,.4,'coral',[0,3.35,0],4).rotation.y=Math.PI/4;
box(g,[.8,.8,.1],'teal',[0,1.3,.51]);beam(g,[-.28,1.3,.58],[.28,1.3,.58],.045,'cream');beam(g,[.28,1.3,.58],[.04,1.5,.58],.045,'cream');beam(g,[.28,1.3,.58],[.04,1.1,.58],.045,'cream');sign(g,'EXIT',[0,.65,.58],.8);

 return g;
}
