import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createPoliteCafe() {
 const g=landmark('social-politeCafe',"Polite Cafe (Respect & Netiquette)",ISLAND_NAMES[0],'landmark');

box(g,[2.7,.95,1.1],'cream',[0,.48,-.4]);for(const x of [-1.25,1.25])cylinder(g,.06,.06,2.5,'wood',[x,1.25,-.4]);
for(let i=0;i<8;i++){const a=box(g,[.35,.12,1.7],i%2?'cream':'coral',[-1.23+i*.35,2.5,-.3]);a.rotation.x=.12;}
for(let i=0;i<7;i++)ball(g,.085,'gold',[-1.15+i*.38,2.22,.58],{night:true});
cylinder(g,.52,.52,.12,'wood',[.55,.8,1.25]);cylinder(g,.08,.12,.8,'dark',[.55,.4,1.25]);cylinder(g,.11,.09,.18,'cream',[.55,.95,1.25]);torus(g,.08,.025,'cream',[.7,.95,1.25]);for(const x of [-.35,1.4])cylinder(g,.24,.2,.43,'teal',[x,.22,1.3]);sign(g,'BE KIND',[0,1.35,.2],1.7);

 return g;
}
