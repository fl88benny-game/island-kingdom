import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createOriginalityDesk() {
 const g=makeLandmark('rights-originality-desk','Use Your Own Words','defense');

box(g,[2.3,.16,1.35],'wood',[0,1,0]);for(const x of [-.95,.95])for(const z of [-.5,.5])box(g,[.13,1,.13],'sand',[x,.5,z]);
book(g,[-.5,1.18,.1],'blue',1.1);beam(g,[-.1,1.2,.1],[.6,1.2,.4],.04,'gold');box(g,[.5,.25,.4],'teal',[.75,1.2,-.25]);
beam(g,[.75,1.3,-.25],[.75,2.1,-.25],.045,'dark');cylinder(g,.16,.18,.2,'gold',[.75,2.15,-.25]);ball(g,.4,'gold',[.75,2.6,-.25],{night:true});for(let i=0;i<6;i++){const a=i*Math.PI/3;beam(g,[.75+Math.cos(a)*.58,2.6+Math.sin(a)*.58,-.25],[.75+Math.cos(a)*.76,2.6+Math.sin(a)*.76,-.25],.025,'gold');}sign(g,'MY OWN WORDS',[0,.65,.75],2);

 return g;
}
