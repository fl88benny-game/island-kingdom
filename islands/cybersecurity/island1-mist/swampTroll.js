import { landmark, cylinder, box, ball, eyes } from '../../../shared/primitives.js';
export function createSwampTroll() {
  const g=landmark('swamp-troll','Swamp Troll (Internet Trolls)','Mask & Mist Isle (Cyberbullying & Strangers)','hazard');
  cylinder(g,1.65,1.45,.16,'mud',[0,.08,0],9);
  ball(g,.8,'purple',[0,.7,0]); ball(g,.6,'purple',[0,1.45,0]); eyes(g,0,1.55,.52,.5);
  for(const x of [-.65,.65]) {const ear=cylinder(g,0,.25,.6,'purple',[x,1.65,0],3); ear.rotation.z=-x;}
  box(g,[.45,.15,.15],'cream',[0,1.18,.56]);
  for(let i=0;i<7;i++){const a=i*2.4; const m=box(g,[.22,.22,.22],'mud',[Math.cos(a)*1.4,.25+(i%3)*.2,Math.sin(a)*1.2]);m.rotation.set(a,.5,a);}
  return g;
}
