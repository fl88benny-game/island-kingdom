import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createNoHateShield() {
 const g=makeLandmark('rights-no-hate-shield','Everyone Belongs','defense');

plinth(g,1.25,'purple');for(const side of [-1,1]){beam(g,[side*.8,.35,0],[side*.42,1.3,0],.16,'cream');ball(g,.23,'cream',[side*.42,1.3,0]);}
const s=shield(g,[-.15,2.05,0],'teal',2);s.material.emissive.copy(s.material.color);s.material.emissiveIntensity=1.1;s.userData.nightEmissive=true;s.userData.emissiveIntensity=1.1;
heart(g,[-.15,2.05,.32],.33,'cream');torus(g,.35,.05,'coral',[-.15,2.05,.43]);beam(g,[-.4,1.8,.45],[.1,2.3,.45],.045,'coral');sign(g,'NO HATE',[0,.65,.7],1.45);

 return g;
}
