import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createCitationLibrary() {
 const g=makeLandmark('rights-citation-library','Name the Source','defense');

box(g,[2.5,1.7,1.6],'sand',[0,.85,0]);box(g,[2.7,.18,1.8],'teal',[0,1.8,0]);
for(const x of [-.85,.85]){box(g,[.55,1.25,.12],'wood',[x,.85,.88]);for(let i=0;i<4;i++)box(g,[.09,.5+(i%2)*.15,.18],['coral','blue','gold','purple'][i],[x-.18+i*.12,1,.99]);}
box(g,[.45,1.15,.12],'cream',[0,.6,.86]);book(g,[0,2,0],'blue',1.6);for(const x of [-.25,.25]){box(g,[.14,.32,.13],'gold',[x,2.7,0]);beam(g,[x,2.55,0],[x-.1,2.4,0],.045,'gold');}sign(g,'NAME THE SOURCE',[0,1.65,.96],2.25);g.userData.gameSlot='digital-rights-citation';

 return g;
}
