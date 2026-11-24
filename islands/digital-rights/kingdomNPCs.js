import * as THREE from 'three';
import { createNPCManager } from '../../app/npcManager.js';
import { createDigitalRightsNPCManager } from './villagers.js';

// Composition preserves the existing seven villagers, their motion and dialogue.
export function createKingdomNPCManager(navGraph) {
 const original=createNPCManager(navGraph),rights=createDigitalRightsNPCManager(navGraph);
 const group=new THREE.Group();group.name='all-kingdom-villagers';group.add(original.group,rights.group);
 const owner=npc=>rights.npcs.includes(npc)?rights:original;
 return {
   group,npcs:[...original.npcs,...rights.npcs],original,rights,
   findByObject:o=>rights.findByObject(o)??original.findByObject(o),
   setHovered:n=>{original.setHovered(n);rights.setHovered(n);},
   startTalking:n=>owner(n).startTalking(n),stopTalking:n=>owner(n).stopTalking(n),
   dialogueContext:(n,p)=>owner(n).dialogueContext(n,p),
   update:(dt,camera)=>{original.update(dt,camera);rights.update(dt,camera);}
 };
}
