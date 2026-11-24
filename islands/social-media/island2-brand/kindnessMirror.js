import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createKindnessMirror() {
 const g=landmark('social-kindnessMirror',"Kindness Mirror (Don't Rush to Criticize)",ISLAND_NAMES[1],'defense');

box(g,[2.05,2.8,.2],'gold',[0,1.6,0]);box(g,[1.65,2.4,.13],'blue',[0,1.6,.15],{material:{metalness:.8,roughness:.15}});for(const x of [-.75,.75]){box(g,[.18,.5,.65],'wood',[x,.25,0]);for(const y of [.65,1.6,2.55]){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(g,.14,'cream',[x+Math.cos(a)*.2,y+Math.sin(a)*.2,.25]);}ball(g,.1,'gold',[x,y,.32]);}}sign(g,'BE GENTLE',[0,3.25,0],1.9);

 return g;
}
