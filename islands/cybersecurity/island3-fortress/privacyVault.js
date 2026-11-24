import { landmark, box, cylinder, torus, beam, sign } from '../../../shared/primitives.js';
export function createPrivacyVault() {
  const g=landmark('privacy-vault','Privacy Vault (Private Personal Data)','Iron Fortress Isle (Privacy & Device Protection)','defense');
  box(g,[3,2.7,1.7],'stone',[0,1.35,0]);
  const door=cylinder(g,1.1,1.1,.3,'blue',[0,1.4,1],12);door.rotation.x=Math.PI/2;
  torus(g,1.05,.12,'cream',[0,1.4,1.2]);torus(g,.48,.1,'gold',[0,1.4,1.3]);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;beam(g,[0,1.4,1.35],[Math.cos(a)*.45,1.4+Math.sin(a)*.45,1.35],.045,'cream');}
  for(let i=0;i<12;i++){const a=i*Math.PI/6;box(g,[.06,.12,.06],'dark',[Math.cos(a)*.83,1.4+Math.sin(a)*.83,1.23]).rotation.z=a-Math.PI/2;}
  sign(g,'KEEP IT PRIVATE',[0,3.1,0],2.9);return g;
}
