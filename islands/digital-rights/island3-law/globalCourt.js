import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createGlobalCourt() {
 const g=makeLandmark('rights-global-court','Rules & Help','landmark');

plinth(g,1.65);cylinder(g,1.25,1.25,1.7,'sand',[0,1.15,0],10);box(g,[.6,1.2,.12],'wood',[0,.85,1.23]);
for(const angle of [-1,-.5,.5,1]){const x=Math.sin(angle)*1.3,z=Math.cos(angle)*1.3;cylinder(g,.1,.14,1.8,'cream',[x,1.2,z]);cylinder(g,.19,.19,.12,'cream',[x,2.1,z]);}
cylinder(g,1.65,1.65,.22,'blue',[0,2.25,0],10);cylinder(g,0,1.65,.6,'blue',[0,2.65,0],10);ball(g,.4,'teal',[0,3.25,0]);for(const rot of [0,Math.PI/2])torus(g,.42,.025,'gold',[0,3.25,0]).rotation.y=rot;sign(g,'LAW',[0,1.95,1.33],1.1);

 return g;
}
