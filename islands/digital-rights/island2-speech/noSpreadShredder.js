import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createNoSpreadShredder() {
 const g=makeLandmark('rights-no-spread-shredder','Stop Mean Posts','defense');

box(g,[1.85,1.55,1.35],'blue',[0,.8,0]);box(g,[2,.18,1.5],'cream',[0,1.65,0]);box(g,[1.35,.06,.35],'dark',[0,1.76,0]);
const paper=box(g,[.8,.9,.04],'cream',[0,2.08,0]);paper.rotation.x=-.12;for(let i=0;i<3;i++)box(g,[.5,.035,.05],'purple',[0,1.85+i*.15,.05]);
for(let i=0;i<7;i++){const strip=box(g,[.08,.65,.045],i%2?'cream':'purple',[-.55+i*.18,.65,.76]);strip.rotation.z=(i%3-1)*.12;}
for(const x of [-.48,.48])ball(g,.07,'dark',[x,1.35,.71]);sign(g,'DO NOT SHARE',[0,.3,.73],1.65);

 return g;
}
