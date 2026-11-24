import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createPauseGate() {
 const g=landmark('social-pauseGate',"Pause-Before-Post Gate (Think Before Posting)",ISLAND_NAMES[1],'defense');

for(const x of [-1,1]){box(g,[.24,2.5,.35],'purple',[x,1.25,0]);box(g,[.55,.15,.65],'cream',[x,.075,0]);}box(g,[2.5,.5,.5],'cream',[0,2.6,0]);box(g,[.55,1.5,.4],'dark',[1,2.2,.1]);['red','gold','grass'].forEach((c,i)=>ball(g,.18,c,[1,2.7-i*.45,.38],{night:true}));sign(g,'PAUSE & THINK',[-.25,2.6,.3],1.8);for(const x of [-.25,.15])box(g,[.12,.5,.12],'gold',[x,1.65,0]);

 return g;
}
