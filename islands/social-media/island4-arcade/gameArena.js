import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createGameArena() {
 const g=landmark('social-gameArena',"Game Arena (Block Bullies & Griefers)",ISLAND_NAMES[3],'defense');

for(const x of [-.8,.8]){box(g,[1.2,1.8,1.1],x<0?'teal':'purple',[x,.9,0]);box(g,[.92,.7,.12],'dark',[x,1.25,.61]);box(g,[.74,.5,.13],'blue',[x,1.25,.7],{night:true});box(g,[1.2,.15,.55],'cream',[x,.8,.7]);cylinder(g,.05,.05,.17,'dark',[x,.95,.8]);ball(g,.09,'coral',[x,1.06,.8]);for(const dx of [.22,.4])ball(g,.06,'gold',[x+dx,.91,.8]);}shield(g,[0,2.6,0],'gold',1.3);sign(g,'SAFE PLAY',[0,2.05,.6],2.4);

 return g;
}
