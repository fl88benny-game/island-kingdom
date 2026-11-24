import * as THREE from 'three';
import { createTestVillager } from '../../shared/testNPC.js';
import { cylinder, ball, box, beam, shield, peace, mesh } from './kit.js';
import { RIGHTS_ISLANDS } from './data.js';

export const RIGHTS_NPC_PROFILES=Object.freeze([
 {id:'jayson',name:'Jayson',home:'rights-filter-island',color:'#80b9ab',shirt:'teal',hair:'wood',lines:ctx=>['Hi! I am Jayson. Welcome to Rights & Filter Isle!'+ctx.awayLine,'You have rights online. Be safe, keep private things safe, and be kind.',`Need help with a blocked site? Ask your teacher or parent. ${ctx.progressLine}`]},
 {id:'duyen',name:'Duyen',home:'rights-speech-island',color:'#b59bc9',shirt:'purple',hair:'dark',lines:ctx=>['Hi! I am Duyen. Welcome to Free Speech Isle!'+ctx.awayLine,'You can share your ideas. Listen to others, too. Different ideas are OK.',`Do not share hate or mean posts. Let us help each other! ${ctx.progressLine}`]},
 {id:'officer-benny',name:'Officer Benny',home:'rights-law-island',color:'#83a9c6',shirt:'blue',hair:'dark',lines:ctx=>['Hello! I am Officer Benny. Welcome to Cyber Law Isle!'+ctx.awayLine,'Rules help keep us safe online. The laws can be different in each country.',`If someone hurts you online, save proof and tell an adult you trust. ${ctx.progressLine}`]},
 {id:'kuan',name:'Kuan',home:'rights-copyright-island',color:'#d5aa6b',shirt:'orange',hair:'wood',lines:ctx=>['Hi! I am Kuan. Welcome to Copyright Isle!'+ctx.awayLine,'I love to make art! Make your own work. Do not say that someone else\'s work is yours.',`Want to use some words or art? Ask your teacher how. Name the creator and source. ${ctx.progressLine}`]}
].map(Object.freeze));

// Same pill name tag as the original villagers (Zoe etc. in app/npcManager.js):
// cream fill, 8px coloured border, 800-weight 40px Nunito, 256x80 canvas -> 1.15x.36 sprite.
// The only difference: long names widen the canvas AND the sprite by the same ratio,
// so the text keeps its pixel size and is never squeezed.
const TAG_FONT='800 40px Nunito, "Segoe UI", sans-serif';
const TAG_BASE_W=256,TAG_H=80,TAG_PAD=36,TAG_SCALE_Y=.36,TAG_UNIT=1.15/TAG_BASE_W;
function drawPillTag(sprite,canvas,text,color) {
 const ctx=canvas.getContext('2d');ctx.font=TAG_FONT;
 const w=Math.max(TAG_BASE_W,Math.ceil((ctx.measureText(text).width||0)+TAG_PAD*2+16));
 canvas.width=w;canvas.height=TAG_H;
 ctx.clearRect(0,0,w,TAG_H);
 ctx.fillStyle='#fffaf0';ctx.strokeStyle=color;ctx.lineWidth=8;
 ctx.beginPath();ctx.roundRect(8,8,w-16,64,32);ctx.fill();ctx.stroke();
 ctx.fillStyle='#5a4636';ctx.font=TAG_FONT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,w/2,42);
 sprite.scale.set(w*TAG_UNIT,TAG_SCALE_Y,1);
 if(sprite.material.map){sprite.material.map.dispose();}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 sprite.material.map=texture;sprite.material.needsUpdate=true;
}
export function makeRightsNameTag(text,color) {
 const canvas=document.createElement('canvas');
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({depthWrite:false}));
 sprite.position.set(0,1.85,0);sprite.name=`name-tag-${text}`;
 drawPillTag(sprite,canvas,text,color);
 // Re-measure once Nunito has loaded so the pill width fits the real font.
 document.fonts?.ready?.then(()=>drawPillTag(sprite,canvas,text,color)).catch(()=>{});
 return sprite;
}

// Face shared with the original villagers (Mina, Sam ... in app/npcManager.js):
// black dot eyes = SphereGeometry(.045, 8, 6), colour #3b302b, x = ±.1, .01 below the
// head centre, sunk .007 into the skin; plus the same soft pink cheeks.
// The test-villager head is a .235 ball centred at y=.99 (Mina's is .29), so the
// depth is recomputed from that surface; size, colour and spacing are identical.
const HEAD_Y=.99,HEAD_R=.235,EYE_X=.1,EYE_Y=HEAD_Y-.01;
const surfaceZ=(x,y)=>Math.sqrt(Math.max(HEAD_R**2-x*x-(y-HEAD_Y)**2,0));
const EYE_Z=surfaceZ(EYE_X,EYE_Y)-.007;
const faceMat={material:{roughness:.8}};
function replaceFace(model) {
 // Remove the large cream eyes added by the shared test villager.
 for(const o of [...model.body.children])if(o.isMesh&&o.geometry.parameters?.radius===.085&&Math.abs(o.position.y-1.01)<1e-6)model.body.remove(o);
 for(const side of [-1,1]) {
   mesh(model.body,new THREE.SphereGeometry(.045,8,6),'#3b302b',[side*EYE_X,EYE_Y,EYE_Z],faceMat);
   const cx=side*.135,cy=HEAD_Y-.075;
   mesh(model.body,new THREE.SphereGeometry(.04,8,6),'#f4a3a3',[cx,cy,surfaceZ(cx,cy)-.012],faceMat).scale.set(1,.6,.5);
 }
}
// Low-poly glasses (front frame only, like Toby's). Each lens is tilted to the head normal through the eye, and sits
// far enough out that every point of the frame clears the skin while its opening
// (.051) stays wider than the dot eye (.045), so the eye is never hidden.
function addGlasses(model,{color='dark',square=false}={}) {
 const g=new THREE.Group();g.name='glasses';model.body.add(g);
 const T=.014,R=square?.082:.065; // square: corner radius .082 so its inner edge (.047) still clears the .045 eye
 const D=Math.sqrt((HEAD_R+T+.006)**2-R*R);
 for(const side of [-1,1]) {
   const n=new THREE.Vector3(side*EYE_X,EYE_Y-HEAD_Y,EYE_Z).normalize();
   const lens=mesh(g,new THREE.TorusGeometry(R,T,4,square?4:10),color,[n.x*D,HEAD_Y+n.y*D,n.z*D],faceMat);
   lens.lookAt(new THREE.Vector3(0,HEAD_Y,0).addScaledVector(n,2));
   if(square)lens.rotateZ(Math.PI/4);
 }
 const bz=surfaceZ(.03,HEAD_Y+.005)+T+.004;
 box(g,[.075,.018,.018],color,[0,HEAD_Y+.005,bz]);
 return g;
}

export function createRightsVillager(profile) {
 const model=createTestVillager({id:`npc-${profile.id}`,shirt:profile.shirt,hair:profile.hair});
 model.root.userData={...model.root.userData,npcId:profile.id,name:profile.name,home:profile.home};
 // Match the original villagers' generous invisible click target. It is a picking
 // helper only; the walking body still uses the shared NPC_RADIUS clearance.
 const hit=cylinder(model.root,.55,.55,1.6,'cream',[0,.8,0],8,{material:{visible:false}});
 hit.userData.hitbox=true;
 // Accessories fit the same body radius as the existing walking graph.
 if(profile.id==='jayson')peace(model.body,[0,.65,.2],.085);
 if(profile.id==='duyen') {
   const arm=model.arms[1];beam(arm,[0,-.22,.06],[0,-.03,.12],.025,'dark');ball(arm,.065,'stone',[0,.02,.14]);
 }
 if(profile.id==='officer-benny') {
   // Cap sits on the hair (hair top ~1.22): its rim wraps down to 1.135, brim stays above the glasses.
   cylinder(model.body,.25,.28,.13,'blue',[0,1.2,0],10);box(model.body,[.33,.035,.17],'blue',[0,1.15,.2]);
   shield(model.body,[-.02,1.21,.27],'gold',.14);shield(model.body,[0,.68,.2],'gold',.2);
 }
 if(profile.id==='kuan') {
   // Beret rests on the hair instead of floating above it.
   const hat=cylinder(model.body,.3,.26,.12,'purple',[.02,1.22,0],10);hat.rotation.z=.12;ball(model.body,.045,'purple',[.01,1.32,0]);
   beam(model.arms[1],[0,-.24,.06],[0,.04,.12],.018,'wood');ball(model.arms[1],.045,'coral',[0,.08,.13]);
 }
 replaceFace(model);
 if(profile.id==='kuan')addGlasses(model,{color:'dark'});
 if(profile.id==='officer-benny')addGlasses(model,{color:'dark',square:true});
 const tag=makeRightsNameTag(profile.name,profile.color);model.root.add(tag);
 model.materials=[];model.body.traverse(o=>{if(o.isMesh)model.materials.push({material:o.material,color:o.material.emissive.clone(),base:o.material.emissiveIntensity});});
 return {...model,tag};
}

// New villagers use the same graph segments. The original app walker stays untouched.
export function createDigitalRightsNPCManager(navGraph) {
 const group=new THREE.Group();group.name='digital-rights-villagers';
 const islandOrder=Object.keys(navGraph.islands);
 const walkNodes=id=>navGraph.islands[id].nodeIds.filter(n=>navGraph.nodes[n].kind==='walk');
 let seed=12024;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 const npcs=RIGHTS_NPC_PROFILES.map((profile,index)=>{
   const model=createRightsVillager(profile),nodes=walkNodes(profile.home);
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
   dialogueContext(npc,progress){const node=navGraph.nodes[npc.current];const island=node.islandId??npc.profile.home;return {awayLine:island!==npc.profile.home?` Today I am visiting ${RIGHTS_ISLANDS[island]?.name??'another island'}.`:'',progressLine:`You found ${progress.found} of ${progress.total} rules. Keep going!`};},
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
