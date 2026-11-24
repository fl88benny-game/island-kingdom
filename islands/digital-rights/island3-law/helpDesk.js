import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createHelpDesk() {
 const g=makeLandmark('rights-help-desk','Ask for Help','defense');

box(g,[2.7,.9,1.1],'cream',[0,.45,0]);box(g,[2.9,.14,1.3],'wood',[0,.97,0]);for(const x of [-1.2,1.2])cylinder(g,.07,.08,2.4,'blue',[x,1.2,-.3]);
for(const side of [-1,1])box(g,[1.5,.18,1.65],side<0?'teal':'blue',[side*.7,2.4,-.2]);
box(g,[.65,.55,.1],'sand',[-.7,1.8,-.2]);cylinder(g,0,.5,.35,'coral',[-.7,2.2,-.2],3).rotation.y=Math.PI;shield(g,[.7,1.85,-.2],'gold',.8);
book(g,[-.7,1.13,.1],'blue',.65);box(g,[.55,.4,.1],'dark',[.6,1.2,.1]);box(g,[.44,.29,.12],'teal',[.6,1.2,.16]);sign(g,'WE CAN HELP',[0,.5,.61],2);

 return g;
}
