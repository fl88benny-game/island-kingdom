import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createPrivacyBooth() {
 const g=landmark('social-privacyBooth',"Privacy Control Booth (Privacy Settings)",ISLAND_NAMES[0],'defense');

cylinder(g,1.15,1.3,1.9,'teal',[0,.95,0],10);cylinder(g,1.35,1.35,.22,'cream',[0,2,0],10);box(g,[1.5,.58,.18],'dark',[0,1,1.12]);box(g,[1.25,.34,.2],'grass',[0,1,1.23]);ball(g,.29,'cream',[.4,1,1.4]);
box(g,[.65,.48,.22],'gold',[0,2.55,0],{night:true});torus(g,.23,.07,'gold',[0,2.9,0],{night:true});sign(g,'PRIVATE',[0,1.73,1.13],1.7);

 return g;
}
