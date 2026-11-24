import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createWatchtower() {
 const g=makeLandmark('rights-watchtower','Keep People Safe','defense');

for(const x of [-.65,.65])for(const z of [-.6,.6])box(g,[.18,2.6,.18],'wood',[x,1.3,z]);for(const z of [-.6,.6]){beam(g,[-.65,.3,z],[.65,2.4,z],.055,'sand');beam(g,[.65,.3,z],[-.65,2.4,z],.055,'sand');}
box(g,[1.8,.18,1.7],'blue',[0,2.5,0]);box(g,[1.5,.8,1.3],'cream',[0,2.95,0]);for(const x of [-.45,.45])box(g,[.4,.35,.09],'teal',[x,3,.7]);cylinder(g,0,1.4,.65,'blue',[0,3.7,0],4).rotation.y=Math.PI/4;
for(const x of [-.16,.16]){cylinder(g,.15,.15,.45,'dark',[x,2.9,1],8).rotation.x=Math.PI/2;ball(g,.12,'gold',[x,2.9,1.24],{night:true});}sign(g,'WATCH & HELP',[0,1.2,.72],1.65);

 return g;
}
