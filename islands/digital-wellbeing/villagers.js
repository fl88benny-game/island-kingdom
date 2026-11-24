import { createRightsVillager } from '../digital-rights/villagers.js';
import { box,ball,cylinder,torus,beam } from '../../shared/primitives.js';
export const WELLBEING_NPC_PROFILES=Object.freeze([
 {id:'eli',name:'Eli',home:'wellbeing-body-island',shirt:'#a5dcc5',hair:'#825b43',color:'#84c9b1',lines:ctx=>[
  'Hi! I am Eli. Let us move and rest!'+ctx.awayLine,'Stand up and stretch. Your eyes need breaks, too.',`Turn off screens before bed. Sleep well! ${ctx.progressLine}`]},
 {id:'luna',name:'Luna',home:'wellbeing-mind-island',shirt:'#f3e4c8',hair:'#795a50',color:'#cfb2d8',lines:ctx=>[
  'Hello! I am Luna. You are welcome here!'+ctx.awayLine,'Be kind to yourself and others. Everyone is different. That is OK!',`Feel sad online? Take a break and talk to an adult you trust. ${ctx.progressLine}`]},
 {id:'milo',name:'Milo',home:'wellbeing-detox-island',shirt:'#c4af7e',hair:'#5d4837',color:'#cdb47c',lines:ctx=>[
  'Hi! I am Milo. Come and enjoy the world with me!'+ctx.awayLine,'I like books, trees, and time with friends.',`Put your screen away for a while. Let us try something new! ${ctx.progressLine}`]}
].map(Object.freeze));
export function createWellbeingVillager(profile) {
 // Existing dot-eye face and Zoe-style pill tag: 800 40px Nunito, 1.15 x .36.
 const model=createRightsVillager(profile),body=model.body;
 if(profile.id==='eli') {
  cylinder(body,.249,.249,.075,'white',[0,1.13,-.02],12).name='white-sport-headband';
  box(body,[.025,.35,.025],'cream',[0,.58,.18]);
  for(const x of [-.1,.1])box(body,[.09,.07,.025],'white',[x,.5,.18]);
  for(const leg of model.legs){leg.children[1].material.color.set('#eef4e8');box(leg,[.15,.025,.22],'teal',[0,-.39,.03]);for(const y of [-.31,-.34])box(leg,[.1,.013,.02],'teal',[0,y,.14]);}
 }
 if(profile.id==='luna') {
  for(const side of [-1,1])for(let i=0;i<3;i++){const wave=ball(body,.095,profile.hair,[side*(.19+i*.008),1.12-i*.085,-.045]);wave.scale.set(1,.85,1);}
  for(const x of [-.09,.09])box(body,[.095,.34,.045],'cream',[x,.58,.16]);
  for(const y of [.48,.57,.66])ball(body,.018,'wood',[.015,y,.2]);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(body,.034,'coral',[-.19+Math.cos(a)*.043,1.17+Math.sin(a)*.043,.16]);}ball(body,.027,'gold',[-.19,1.17,.19]);
 }
 if(profile.id==='milo') {
  cylinder(body,.35,.35,.035,'sand',[0,1.22,0],14).name='round-straw-hat';
  ball(body,.27,'sand',[0,1.24,0]).scale.y=.7;
  torus(body,.254,.022,'wood',[0,1.25,0]).rotation.x=Math.PI/2;
  for(const x of [-.105,.105]){box(body,[.14,.33,.055],'#c4af7e',[x,.59,.16]);box(body,[.1,.09,.025],'sand',[x,.5,.2]);}
  box(body,[.3,.33,.17],'teal',[0,.62,-.22]);box(body,[.24,.12,.04],'wood',[0,.52,-.32]);
  for(const x of [-.13,.13])beam(body,[x,.77,-.18],[x,.5,.13],.022,'wood');
 }
 model.materials=[];body.traverse(o=>{if(o.isMesh)model.materials.push({material:o.material,color:o.material.emissive.clone(),base:o.material.emissiveIntensity});});
 return model;
}
