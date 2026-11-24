import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createAdNewsKiosk() {
 const g=landmark('social-adNewsKiosk',"Ad-or-News Kiosk (News vs. Sponsored Ads)",ISLAND_NAMES[2],'hazard');

box(g,[2.5,1.2,1.5],'sand',[0,.6,0]);cylinder(g,0,1.9,.8,'coral',[0,2.1,0],4).rotation.y=Math.PI/4;for(let i=0;i<3;i++){box(g,[1,.24,.18],'blue',[-.6,.4+i*.36,.85]);box(g,[.8,.17,.05],'white',[-.6,.44+i*.36,.96]);}box(g,[1.05,1.3,.2],'purple',[.65,1.1,.86],{night:true});star(g,[.65,1.2,1.02],.36);sign(g,'AD',[.65,.68,1.02],.65);sign(g,'NEWS',[-.6,1.7,.86],1);box(g,[2,1,.16],'purple',[0,1.2,-.82],{night:true});sign(g,'BIG DEAL!',[0,1.25,-.94],1.8).rotation.y=Math.PI;

 return g;
}
