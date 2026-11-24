import * as THREE from 'three';
import { createKingdomNPCManager as createExistingNPCManager } from '../digital-rights/kingdomNPCs.js';
import { createDigitalWellbeingNPCManager } from './roaming.js';
export function createKingdomNPCManager(navGraph) {
 const existing=createExistingNPCManager(navGraph),wellbeing=createDigitalWellbeingNPCManager(navGraph);
 const group=new THREE.Group();group.name='all-four-theme-villagers';group.add(existing.group,wellbeing.group);
 const owner=n=>wellbeing.npcs.includes(n)?wellbeing:existing;
 return {
  group,npcs:[...existing.npcs,...wellbeing.npcs],original:existing.original,rights:existing.rights,wellbeing,
  findByObject:o=>wellbeing.findByObject(o)??existing.findByObject(o),
  setHovered:n=>{existing.setHovered(n);wellbeing.setHovered(n);},
  startTalking:n=>owner(n).startTalking(n),stopTalking:n=>owner(n).stopTalking(n),
  dialogueContext:(n,p)=>owner(n).dialogueContext(n,p),
  update:(dt,camera)=>{existing.update(dt,camera);wellbeing.update(dt,camera);}
 };
}
