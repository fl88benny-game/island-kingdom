import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createCitizenPlaza() {
 const g=makeLandmark('rights-citizen-plaza','Your Rights','landmark');

plinth(g);box(g,[1.65,2.2,.5],'cream',[0,1.42,0]);box(g,[1.85,.2,.7],'teal',[0,2.6,0]);
for(const x of [-.58,.58]){cylinder(g,.18,.22,.5,'sand',[x,.57,.6]);ball(g,.23,'gold',[x,1,.6]);}
heart(g,[0,1.65,.32],.4,'coral');peace(g,[0,2.28,.32],.2);sign(g,'OUR RIGHTS',[0,1.05,.32],1.4);
for(const side of [-1,1]){const leaf=ball(g,.32,'grass',[side*1.1,.65,0]);leaf.scale.set(.55,1.5,.6);}

 return g;
}
