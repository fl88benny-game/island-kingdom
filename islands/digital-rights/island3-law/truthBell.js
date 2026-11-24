import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createTruthBell() {
 const g=makeLandmark('rights-truth-bell','Tell the Truth','defense');

plinth(g,1.2,'cream');for(const x of [-.9,.9])box(g,[.3,2.8,.45],'stone',[x,1.7,0]);box(g,[2.2,.3,.7],'blue',[0,3.05,0]);
beam(g,[0,3,0],[0,2.6,0],.05,'wood');cylinder(g,.3,.65,.9,'gold',[0,2.1,0],10);torus(g,.65,.06,'gold',[0,1.65,0]).rotation.x=Math.PI/2;ball(g,.12,'dark',[0,1.6,0]);cylinder(g,0,1.5,.55,'blue',[0,3.5,0],4).rotation.y=Math.PI/4;sign(g,'TELL THE TRUTH',[0,.65,.5],2);

 return g;
}
