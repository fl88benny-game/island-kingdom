import { landmark, box, cylinder, eyes, sign } from '../../../shared/primitives.js';
export function createShadowBully() {
  const g=landmark('shadow-bully','Shadow Bully (Cyberbullies)','Mask & Mist Isle (Cyberbullying & Strangers)','hazard');
  box(g,[1.25,1.35,.85],'dark',[0,1.1,0]); eyes(g,0,1.45,.46,.55);
  for(const x of [-.4,.4])box(g,[.3,.45,.4],'dark',[x,.23,0]);
  for(let i=0;i<5;i++) {const spike=cylinder(g,0,.2,.65,'purple',[(i-2)*.28,1.95,0],4); spike.rotation.z=(2-i)*.3;}
  for(const [x,y] of [[-1.25,2.2],[1.3,1.7]]) {
    const s=sign(g,'STOP',[x,y,0],1.15); s.rotation.z=x*.12;
    const tail=cylinder(g,0,.18,.5,'coral',[x,y-.4,0],3); tail.rotation.z=.5;
  } return g;
}
