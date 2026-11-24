import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createBalanceScale() {
 const g=makeLandmark('rights-balance-scale','Be Fair','landmark');

plinth(g,1.5,'sand');cylinder(g,.13,.25,2.2,'gold',[0,1.4,0]);ball(g,.22,'gold',[0,2.65,0]);beam(g,[-1.3,2.5,0],[1.3,2.5,0],.08,'gold');
for(const side of [-1,1]){for(const dx of [-.28,.28])beam(g,[side*1.08,2.48,0],[side*1.08+dx,1.45,0],.018,'gold');cylinder(g,.45,.3,.16,'gold',[side*1.08,1.4,0],8);}
book(g,[-1.08,1.53,0],'blue',.55);heart(g,[1.08,1.6,0],.23);sign(g,'BE FAIR',[0,.6,.55],1.2);

 return g;
}
