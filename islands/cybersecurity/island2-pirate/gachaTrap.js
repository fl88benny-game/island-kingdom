import { landmark, box, cylinder, ball, torus, sign } from '../../../shared/primitives.js';
export function createGachaTrap() {
  const g=landmark('gacha-trap','Fake Prize Gacha Machine (Fake Prize Pop-ups)','Pirate Trap Isle (Online Scams & Traps)','hazard');
  box(g,[1.7,1.3,1.3],'purple',[0,.65,0]);
  // An open cage keeps the empty prize chamber readable without glass materials.
  for(const x of [-.75,.75])for(const z of [-.55,.55])box(g,[.1,1.25,.1],'teal',[x,1.85,z],{night:true});
  box(g,[1.7,.18,1.3],'purple',[0,2.5,0]);
  torus(g,.28,.08,'gold',[0,.75,.7]);box(g,[.7,.25,.1],'dark',[0,.25,.7]);
  box(g,[.5,.8,.08],'dark',[-.42,1,.7]);box(g,[.35,.55,.04],'blue',[-.42,1.03,.76]);
  sign(g,'?',[0,1.95,0],.65);sign(g,'FREE PRIZE',[0,2.9,0],1.95);
  cylinder(g,.3,.3,.2,'gold',[.5,.9,.7]).rotation.x=Math.PI/2;
  return g;
}
