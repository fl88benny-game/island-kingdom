import { landmark, box, cylinder, ball, sign, beam } from '../../../shared/primitives.js';
export function createFeeBooths() {
  const g=landmark('fee-booths','Hidden Fee Booths (Hidden Mobile & In-App Fees)','Pirate Trap Isle (Online Scams & Traps)','hazard');
  cylinder(g,0,1.2,1,'purple',[-1,2.1,0],4).rotation.y=Math.PI/4;
  for(const x of [-1.7,-.3])box(g,[.1,1.6,.1],'wood',[x,.8,.65]);
  box(g,[1.65,.8,1.2],'purple',[-1,.4,0]);ball(g,.3,'teal',[-1,1.1,0],{night:true});
  sign(g,'YOUR FUTURE',[-1,1.65,.76],1.7);
  box(g,[1.25,2.15,1],'teal',[1.2,1.075,0]);sign(g,'FREE',[1.2,1.8,.56],1.1);
  box(g,[.65,.65,.08],'dark',[1.2,1,.55]);box(g,[.7,.25,.1],'dark',[1.2,.35,.55]);
  beam(g,[1.8,.4,0],[2.4,.2,.5],.04,'dark');
  box(g,[.8,.12,.55],'gold',[2.45,.15,.55]);box(g,[.65,.03,.1],'dark',[2.45,.23,.55]);
  return g;
}
