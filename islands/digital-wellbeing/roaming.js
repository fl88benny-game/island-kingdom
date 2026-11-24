// Uses the same graph-segment walking behavior as the Digital Rights villagers.
import * as THREE from 'three';
import { WELLBEING_ISLANDS } from './data.js';
import { WELLBEING_NPC_PROFILES,createWellbeingVillager } from './villagers.js';
export function createDigitalWellbeingNPCManager(navGraph) {
 const group=new THREE.Group();group.name='digital-wellbeing-villagers';
 const islandOrder=Object.keys(navGraph.islands);
 const walkNodes=id=>navGraph.islands[id].nodeIds.filter(n=>navGraph.nodes[n].kind==='walk');
 let seed=42024;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 const npcs=WELLBEING_NPC_PROFILES.map((profile,index)=>{
   const model=createWellbeingVillager(profile),nodes=walkNodes(profile.home);
   if(!nodes.length)throw new Error(`No walking space for ${profile.name}.`);
   // Start close to the central plaza so the four hosts can be found on arrival.
   const current=nodes.find(n=>n.endsWith(':0,0'))??nodes[0];
   model.root.position.copy(navGraph.nodes[current].position);group.add(model.root);
   model.root.userData.visitedIslands=[profile.home];model.root.userData.visitedBridges=[];
   return {...model,profile,current,islandIndex:islandOrder.indexOf(profile.home),path:[],progress:0,phase:index,wait:4+index,talking:false,hovered:false};
 });
 function plan(npc) {
   npc.islandIndex=(npc.islandIndex+1)%islandOrder.length;
   const nodes=walkNodes(islandOrder[npc.islandIndex]),target=nodes[Math.floor(random()*nodes.length)];
   const path=navGraph.findPath(npc.current,target);
   if(!path.length)throw new Error(`No route for ${npc.profile.name}.`);
   npc.path=path.slice(1);
 }
 function visit(npc,node){for(const [key,list] of [['islandId','visitedIslands'],['bridgeId','visitedBridges']])if(node[key]&&!npc.root.userData[list].includes(node[key]))npc.root.userData[list].push(node[key]);}
 return {
   group,npcs,
   findByObject(object){for(let o=object;o;o=o.parent)if(o.userData?.npcId)return npcs.find(n=>n.profile.id===o.userData.npcId)??null;return null;},
   setHovered(target){npcs.forEach(n=>{n.hovered=n===target;});},
   startTalking(npc){npc.talking=true;},stopTalking(npc){npc.talking=false;npc.wait=1;},
   dialogueContext(npc,progress){const node=navGraph.nodes[npc.current];const island=node.islandId??npc.profile.home;return {awayLine:island!==npc.profile.home?` Today I am visiting ${WELLBEING_ISLANDS[island]?.name??'another island'}.`:'',progressLine:`You found ${progress.found} of ${progress.total} rules. Keep going!`};},
   update(delta,camera){
     const dt=Math.min(Math.max(delta,0),.08);
     for(const npc of npcs){
       for(const m of npc.materials){m.material.emissive.copy(m.color);m.material.emissiveIntensity=m.base;if(npc.hovered){m.material.emissive.set('#e1b96a');m.material.emissiveIntensity=.12;}}
       if(npc.talking){npc.root.rotation.y=Math.atan2(camera.position.x-npc.root.position.x,camera.position.z-npc.root.position.z);npc.arms[1].rotation.z=2+Math.sin(npc.phase*4)*.15;}
       else if(npc.wait>0)npc.wait-=dt;
       else {
         npc.arms[1].rotation.z=0;if(!npc.path.length)plan(npc);
         let remaining=dt*1.15;
         while(remaining>1e-8&&npc.path.length){
           const a=navGraph.nodes[npc.current],b=navGraph.nodes[npc.path[0]];
           const length=Math.hypot(b.position.x-a.position.x,b.position.z-a.position.z);
           const step=Math.min(remaining,length-npc.progress);npc.progress+=step;remaining-=step;
           npc.root.position.lerpVectors(new THREE.Vector3(a.position.x,0,a.position.z),new THREE.Vector3(b.position.x,0,b.position.z),npc.progress/length);
           const heading=Math.atan2(b.position.x-a.position.x,b.position.z-a.position.z);
           npc.root.rotation.y+=Math.atan2(Math.sin(heading-npc.root.rotation.y),Math.cos(heading-npc.root.rotation.y))*(1-Math.exp(-10*dt));
           if(npc.progress>=length-1e-8){npc.current=npc.path.shift();npc.progress=0;visit(npc,b);if(!npc.path.length)npc.wait=2+random();}
         }
         npc.body.position.y=Math.abs(Math.sin(npc.phase*9))*.04;
         npc.arms.forEach((arm,i)=>{arm.rotation.x=Math.sin(npc.phase*9+i*Math.PI)*.35;});
         npc.legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(npc.phase*9+i*Math.PI)*.3;});
       }
       npc.phase+=dt;npc.tag.quaternion.copy(npc.root.quaternion).invert().multiply(camera.quaternion);
     }
   }
 };
}
