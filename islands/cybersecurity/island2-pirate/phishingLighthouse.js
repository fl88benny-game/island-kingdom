import { landmark, cylinder, box, torus, beam, sign } from '../../../shared/primitives.js';
export function createPhishingLighthouse() {
  const g=landmark('phishing-lighthouse','Phishing Lighthouse (Phishing & Fake Websites)','Pirate Trap Isle (Online Scams & Traps)','hazard');
  cylinder(g,.65,1,3,'cream',[0,1.5,0]);cylinder(g,.77,.83,.55,'coral',[0,1.9,0]);
  cylinder(g,1,1,.2,'dark',[0,3.05,0]);cylinder(g,.65,.65,.75,'gold',[0,3.5,0],8,{night:true});
  cylinder(g,0,1,1,'dark',[0,4.35,0]);
  box(g,[.65,.8,.1],'dark',[0,2.35,.8]);sign(g,'?', [0,2.35,.88],.5);
  beam(g,[0,3.1,0],[2.8,3.6,0],.07,'wood');beam(g,[2.8,3.6,0],[2.8,.1,0],.025,'dark');
  const hook=torus(g,.5,.11,'stone',[2.35,.1,0]);hook.geometry.dispose();
  // Open hook with a rising point, suspended beyond the island edge.
  importHook(hook);
  beam(g,[1.9,.1,0],[1.9,.5,0],.07,'stone');
  box(g,[.95,.6,.13],'cream',[2.4,-.9,0]);beam(g,[1.95,-.62,.08],[2.4,-.95,.08],.025,'coral');beam(g,[2.85,-.62,.08],[2.4,-.95,.08],.025,'coral');
  return g;
}
import * as THREE from 'three';
function importHook(hook){hook.geometry=new THREE.TorusGeometry(.5,.11,4,10,Math.PI*1.5);hook.rotation.z=Math.PI;}
