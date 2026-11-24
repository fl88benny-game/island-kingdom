import { landmark, box, cylinder, shield, sign } from '../../../shared/primitives.js';
export function createFirewallDefense() {
  const g=landmark('firewall-defense','Firewall & Antivirus Tower (Device Defense)','Iron Fortress Isle (Privacy & Device Protection)','defense');
  for(let i=0;i<7;i++) {
    const x=(i-3)*.88;
    box(g,[.84,1.1,.5],'orange',[x,.55,0]);box(g,[.42,.4,.55],'coral',[x,1.3,0]);
    cylinder(g,0,.18,.55,'gold',[x,1.7,0],4,{night:true});
  }
  box(g,[1.3,2.8,1.3],'stone',[2.7,1.4,0]);cylinder(g,0,1.1,1.1,'teal',[2.7,3.35,0],4);
  shield(g,[2.7,2,.72],'teal',1.1);sign(g,'UPDATE & PROTECT',[0,.8,.3],2.7);return g;
}
