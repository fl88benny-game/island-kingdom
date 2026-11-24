import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createLegalKiosk() {
 const g=makeLandmark('rights-legal-kiosk','Choose Safe Files','defense');

box(g,[2.5,1.2,1.3],'teal',[0,.6,0]);for(const x of [-1.2,1.2])cylinder(g,.06,.07,2.3,'wood',[x,1.15,0]);box(g,[2.9,.2,1.7],'cream',[0,2.25,0]);
for(const x of [-.65,0,.65]){const disc=cylinder(g,.25,.25,.07,'dark',[x,1.35,.2],12);disc.rotation.x=Math.PI/2;ball(g,.055,'gold',[x,1.35,.25]);}
box(g,[1,.65,.12],'dark',[0,1.7,.75]);box(g,[.8,.45,.14],'blue',[0,1.7,.83],{night:true});beam(g,[-.25,1.7,.93],[-.06,1.52,.93],.035,'cream');beam(g,[-.06,1.52,.93],[.3,1.9,.93],.035,'cream');
for(const x of [-.9,.9]){box(g,[.4,.6,.12],'purple',[x,.65,.74]);box(g,[.3,.06,.14],'cream',[x,.85,.82]);}sign(g,'SAFE DOWNLOADS',[0,.3,.75],2.2);

 return g;
}
