import { landmark, cylinder, ball, box, eyes, tree } from '../../../shared/primitives.js';
export function createMaskTree() {
  const g=landmark('mask-tree','Mask Tree (Fake Online Identities)','Mask & Mist Isle (Cyberbullying & Strangers)','hazard');
  tree(g,0,0,1.15);
  box(g,[.6,1.3,.5],'dark',[0,.9,-.55]); ball(g,.42,'dark',[0,1.85,-.55]);
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*2/5, x=Math.sin(a)*.95,z=Math.cos(a)*.85;
    cylinder(g,.025,.025,.6,'wood',[x,2.15,z]);
    ball(g,.37,['cream','coral','blue','gold','purple'][i],[x,1.75,z]); eyes(g,x,1.8,z+.3,.22);
  } return g;
}
