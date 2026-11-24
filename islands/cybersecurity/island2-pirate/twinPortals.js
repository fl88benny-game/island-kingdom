import { landmark, box, cylinder, sign } from '../../../shared/primitives.js';
export function createTwinPortals() {
  const g=landmark('twin-portals','Twin Download Portals (Fake Download Links)','Pirate Trap Isle (Online Scams & Traps)','hazard');
  for(const x of [-1.05,1.05]) {
    box(g,[1.6,.2,1],'stone',[x,.1,0]);
    for(const dx of [-.63,.63])box(g,[.2,2.4,.35],'teal',[x+dx,1.35,0],{night:true});
    box(g,[1.45,.2,.35],'blue',[x,2.55,0],{night:true});
    sign(g,'DOWNLOAD',[x,2.95,0],1.6);
    box(g,[.13,.7,.12],'cream',[x,1.5,0]);
    cylinder(g,0,.3,.4,'cream',[x,1,0],3).rotation.z=Math.PI;
  }
  sign(g,'!',[1.05,.32,.55],.45); return g;
}
