import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createTruthBoard() {
 const g=landmark('social-truthBoard',"Truth Magnifier Board (Typos & Cross-Checking)",ISLAND_NAMES[2],'defense');

for(const x of [-1.1,1.1])box(g,[.15,2.5,.18],'wood',[x,1.25,0]);box(g,[2.65,1.8,.2],'wood',[0,1.7,0]);box(g,[2.4,1.55,.12],'cream',[0,1.7,.17]);for(const [x,y,c] of [[-.75,2,'blue'],[.3,2.15,'coral'],[.7,1.35,'gold'],[-.5,1.25,'teal']]){box(g,[.5,.4,.06],c,[x,y,.26]);box(g,[.32,.035,.025],'dark',[x,y,.31]);}beam(g,[-.75,2,.32],[.7,1.35,.32],.018,'coral');beam(g,[.3,2.15,.32],[-.5,1.25,.32],.018,'coral');sign(g,'CHECK TWICE',[0,2.95,0],2.1);

 return g;
}
