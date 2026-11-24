import * as THREE from 'three';
import { box,ball,cylinder,beam,torus,mesh,landmark } from '../../shared/primitives.js';
import { heart,book } from '../digital-rights/kit.js';
import { WELLBEING_GUIDE,WELLBEING_ISLANDS } from './data.js';

function build(id,draw) {
 const rule=WELLBEING_GUIDE[id],g=landmark(id,rule.title,WELLBEING_ISLANDS[rule.islandId].name,'landmark');
 draw(g);return g;
}
const ring=(p,r,t,c,pos)=>torus(p,r,t,c,pos);
const disk=(p,r,c,y=.07)=>cylinder(p,r,r,.14,c,[0,y,0],12);
function leaf(p,pos,scale=1,color='grass') {const m=ball(p,.35,color,pos);m.scale.set(1.8*scale,.18*scale,scale);return m;}
function flower(p,pos,scale=1) {
 const g=new THREE.Group();g.position.set(...pos);g.scale.setScalar(scale);p.add(g);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(g,.13,'cream',[Math.cos(a)*.17,.07,Math.sin(a)*.17]);}
 ball(g,.1,'gold',[0,.13,0]);return g;
}
export const createPostureChair=()=>build('wellbeing-posture-chair',g=>{
 disk(g,1.3,'sand');cylinder(g,.12,.18,.8,'stone',[0,.6,0]);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;beam(g,[0,.28,0],[Math.sin(a)*.8,.22,Math.cos(a)*.8],.07,'stone');ball(g,.12,'dark',[Math.sin(a)*.8,.2,Math.cos(a)*.8]);}
 box(g,[1.25,.2,1.05],'teal',[0,1.07,0]);const back=box(g,[1.22,1.05,.22],'teal',[0,1.68,-.48]);back.rotation.x=-.12;
 for(const x of [-.73,.73]){beam(g,[x,.85,0],[x,1.35,0],.06,'stone');box(g,[.18,.12,.7],'cream',[x,1.37,0]);}
 // A separate screen shows a comfortable eye-level position.
 beam(g,[.92,.15,-.6],[.92,1.85,-.6],.07,'wood');box(g,[.7,.55,.12],'dark',[.92,1.85,-.6]);box(g,[.58,.43,.05],'blue',[.92,1.85,-.51]);
});
export const createLookoutTelescope=()=>build('wellbeing-lookout',g=>{
 disk(g,1.25,'sand');for(const [x,z] of [[-.7,.5],[.7,.5],[0,-.65]])beam(g,[x,.17,z],[0,1.5,0],.085,'wood');
 const tube=new THREE.Group();tube.position.set(0,1.65,0);tube.rotation.x=Math.PI/2-.25;g.add(tube);
 cylinder(tube,.3,.23,1.5,'teal',[0,0,0],10);cylinder(tube,.34,.34,.12,'gold',[0,.76,0],10);cylinder(tube,.27,.27,.13,'blue',[0,.84,0],10);
 cylinder(tube,.11,.13,.35,'dark',[0,-.85,0]);
});
export const createActiveBikeRack=()=>build('wellbeing-bike-rack',g=>{
 box(g,[2.7,.12,1.65],'sand',[0,.06,0]);
 for(const x of [-.95,0,.95]){beam(g,[x,.1,-.45],[x,1.15,-.45],.065,'teal');beam(g,[x,1.15,-.45],[x,1.15,.45],.065,'teal');beam(g,[x,1.15,.45],[x,.1,.45],.065,'teal');}
 const bike=new THREE.Group();bike.position.set(0,.05,.6);g.add(bike);
 for(const x of [-.85,.85]){ring(bike,.48,.065,'dark',[x,.52,0]);ring(bike,.38,.025,'cream',[x,.52,0]);for(let i=0;i<6;i++){const a=i*Math.PI/3;beam(bike,[x,.52,0],[x+Math.cos(a)*.4,.52+Math.sin(a)*.4,0],.012,'stone');}}
 for(const [a,b] of [[[-.85,.52,0],[-.35,1.13,0]],[[-.35,1.13,0],[.15,.52,0]],[[.15,.52,0],[-.85,.52,0]],[[-.35,1.13,0],[.6,1.13,0]],[[.6,1.13,0],[.15,.52,0]],[[.6,1.13,0],[.85,.52,0]]])beam(bike,a,b,.045,'coral');
 box(bike,[.4,.1,.2],'dark',[-.35,1.25,0]);beam(bike,[.6,1.1,0],[.6,1.4,0],.04,'gold');beam(bike,[.6,1.4,-.2],[.6,1.4,.2],.04,'gold');
});
export const createMoonHammock=()=>build('wellbeing-moon-hammock',g=>{
 for(const x of [-1.3,1.3]){beam(g,[x,0,0],[x,2.1,0],.14,'wood');ball(g,.17,'gold',[x,2.14,0]);}
 const points=[[-1.3,1.65,0],[-.8,1,0],[0,.75,0],[.8,1,0],[1.3,1.65,0]];
 for(let i=0;i<4;i++){const a=new THREE.Vector3(...points[i]),b=new THREE.Vector3(...points[i+1]);const m=box(g,[a.distanceTo(b)+.06,.1,1.05],i%2?'cream':'purple',a.clone().add(b).multiplyScalar(.5).toArray());m.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);}
 const pillow=ball(g,.3,'cream',[-.75,1.16,0]);pillow.scale.set(1,.4,1.3);
 // Crescent silhouette, built as one flat-shaded extruded mesh.
 const crescent=new THREE.Shape();crescent.absarc(0,0,.55,Math.PI*.3,Math.PI*1.7,false);crescent.quadraticCurveTo(-.05,0,Math.cos(Math.PI*.3)*.55,Math.sin(Math.PI*.3)*.55);
 mesh(g,new THREE.ExtrudeGeometry(crescent,{depth:.12,bevelEnabled:false}),'gold',[0,2.05,-.45],{night:true});
});
export const createAlarmClock=()=>build('wellbeing-alarm-clock',g=>{
 for(const x of [-.55,.55])beam(g,[x,.12,0],[x*.8,.6,0],.12,'wood');
 const dial=cylinder(g,.95,.95,.42,'coral',[0,1.2,0],16);dial.rotation.x=Math.PI/2;
 const face=cylinder(g,.81,.81,.04,'cream',[0,1.2,.24],16);face.rotation.x=Math.PI/2;
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const tick=box(g,[.055,.14,.035],'dark',[Math.sin(a)*.67,1.2+Math.cos(a)*.67,.28]);tick.rotation.z=-a;}
 beam(g,[0,1.2,.31],[0,1.7,.31],.035,'dark');beam(g,[0,1.2,.33],[.4,1.2,.33],.04,'dark');ball(g,.07,'gold',[0,1.2,.36]);
 for(const x of [-.65,.65]){const bell=ball(g,.38,'gold',[x,2.05,0]);bell.scale.y=.6;}beam(g,[-.5,2.15,0],[.5,2.15,0],.05,'wood');
});
export const createHeartPhoneBooth=()=>build('wellbeing-phone-booth',g=>{
 box(g,[1.65,.18,1.5],'stone',[0,.09,0]);box(g,[1.4,2.25,1.2],'red',[0,1.3,0]);
 for(const x of [-.35,.35])for(const y of [1,1.55,2.1])box(g,[.5,.42,.045],'blue',[x,y,.63]);
 box(g,[1.65,.22,1.5],'red',[0,2.55,0]);box(g,[1.2,.32,.08],'cream',[0,2.28,.65]);heart(g,[0,2.78,0],.26);
 box(g,[.08,.26,.07],'gold',[.5,.75,.68]);
 // A receiver on the side gives this landmark a clear phone silhouette.
 for(const y of [1.1,1.65])ball(g,.16,'dark',[.8,y,.1]);beam(g,[.8,1.1,.1],[.8,1.65,.1],.08,'dark');
});
export const createBalanceSeesaw=()=>build('wellbeing-balance-seesaw',g=>{
 cylinder(g,.12,.6,.8,'stone',[0,.4,0],3);const plank=box(g,[2.9,.18,.65],'wood',[0,.9,0]);plank.rotation.z=.12;
 for(const side of [-1,1]){box(g,[.55,.12,.62],side<0?'teal':'coral',[side*1.12,.98+side*.13,0]);beam(g,[side*.9,1,0],[side*.9,1.4,0],.045,'gold');}
 // Paper book and small phone balance screen time with offline time.
 book(g,[-1.1,1.16,0],'blue',.6);box(g,[.3,.06,.5],'dark',[1.12,1.2,0]);box(g,[.24,.025,.38],'blue',[1.12,1.245,0]);
});
export const createTrueSelfMirror=()=>build('wellbeing-true-mirror',g=>{
 box(g,[1.5,.14,.9],'wood',[0,.07,0]);for(const x of [-.65,.65])beam(g,[x,.15,0],[x,2.5,0],.08,'wood');
 box(g,[1.15,2.1,.16],'gold',[0,1.45,0]);box(g,[.95,1.88,.05],'#c0e1e3',[0,1.45,.11],{material:{metalness:.4,roughness:.25}});
 // A smiling reflection rather than a second Kindness Mirror monument.
 ball(g,.24,'cream',[0,1.8,.17]);box(g,[.5,.55,.08],'teal',[0,1.25,.17]);for(const x of [-.08,.08])ball(g,.025,'dark',[x,1.82,.39]);
 heart(g,[.55,2.6,0],.2,'coral');
});
export const createPrismFountain=()=>build('wellbeing-prism-fountain',g=>{
 disk(g,1.35,'stone');cylinder(g,1.18,1.18,.13,'water',[0,.18,0],12);
 const prism=mesh(g,new THREE.ConeGeometry(.55,1.5,6),'cream',[0,1.25,0],{material:{metalness:.15,roughness:.3}});prism.rotation.z=.1;
 const colors=['coral','orange','gold','grass','blue','purple'];
 colors.forEach((color,i)=>{const a=i*Math.PI/3,x=Math.cos(a)*.83,z=Math.sin(a)*.83;beam(g,[0,1.8,0],[x,.35,z],.045,color);ball(g,.08,color,[x,.38,z],{night:true});});
});
export const createLotusPond=()=>build('wellbeing-lotus-pond',g=>{
 disk(g,1.4,'stone');cylinder(g,1.27,1.27,.09,'water',[0,.16,0],14);
 for(const [x,z] of [[-.65,.2],[.65,.35],[.2,-.55]]){leaf(g,[x,.23,z],.85);flower(g,[x,.26,z],.8);}
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(g,.23,'stone',[Math.cos(a)*1.25,.2,Math.sin(a)*1.25]);}
});
export const createPicnicSketch=()=>build('wellbeing-picnic-sketch',g=>{
 box(g,[2.3,.045,1.9],'cream',[-.2,.03,.15]);
 for(const x of [-1.1,-.4,.3])for(const z of [-.55,.15,.85])box(g,[.35,.018,.35],'coral',[x,.065,z]);
 cylinder(g,.32,.28,.5,'wood',[-.85,.31,.4],8);ball(g,.16,'red',[-.75,.68,.35]);
 for(const side of [-1,1])beam(g,[.8+side*.4,0,-.6],[.8,1.85,-.6],.045,'wood');beam(g,[.8,0,-1.15],[.8,1.65,-.6],.045,'wood');
 box(g,[1,.95,.08],'wood',[.8,1.35,-.55]);box(g,[.88,.83,.04],'cream',[.8,1.35,-.49]);
 // Tiny low-poly landscape painted with geometry, not a placeholder image.
 box(g,[.8,.27,.02],'grass',[.8,1.1,-.46]);ball(g,.12,'gold',[1.02,1.57,-.43]);
 beam(g,[.6,1.18,-.42],[.6,1.5,-.42],.025,'wood');ball(g,.13,'teal',[.6,1.52,-.42]);
 book(g,[-.25,.13,.2],'blue',.65);
});
export const createRadioGazebo=()=>build('wellbeing-radio-gazebo',g=>{
 disk(g,1.45,'wood');for(const x of [-1,1])for(const z of [-.8,.8])cylinder(g,.08,.11,2.15,'wood',[x,1.15,z]);
 cylinder(g,0,1.7,.8,'teal',[0,2.6,0],6);box(g,[1.5,.13,.65],'wood',[0,.9,0]);
 box(g,[1,.65,.4],'orange',[0,1.3,0]);const speaker=cylinder(g,.22,.22,.04,'dark',[-.23,1.3,.23],12);speaker.rotation.x=Math.PI/2;
 for(const x of [.17,.36])ball(g,.06,'gold',[x,1.2,.25]);box(g,[.35,.17,.04],'cream',[.25,1.45,.23]);beam(g,[.35,1.65,0],[.65,2.05,0],.023,'stone');
});
export const createTreehouseBookNook=()=>build('wellbeing-treehouse-books',g=>{
 cylinder(g,.28,.42,2.5,'wood',[0,1.25,0]);ball(g,1.05,'grass',[-.55,2.9,-.45]);ball(g,.85,'grass',[.7,3,-.4]);
 box(g,[2.1,.2,1.5],'wood',[0,1.7,.15]);box(g,[1.6,.95,1.1],'cream',[0,2.25,.05]);
 for(const side of [-1,1]){const roof=box(g,[1.18,.13,1.5],'teal',[side*.45,2.95,.05]);roof.rotation.z=side*-.4;}
 box(g,[.55,.7,.05],'wood',[0,2.15,.63]);box(g,[.6,.1,.35],'purple',[0,1.87,.7]);
 for(const x of [-.4,.4])beam(g,[x,.05,1.05],[x,1.8,.78],.045,'wood');
 for(let i=0;i<6;i++)beam(g,[-.4,.16+i*.27,1.03-i*.04],[.4,.16+i*.27,1.03-i*.04],.035,'sand');
 book(g,[.72,1.9,.55],'coral',.5);book(g,[-.7,1.9,.55],'blue',.5);
});
export const createFriendsCampfire=()=>build('wellbeing-friends-campfire',g=>{
 for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(g,.18,'stone',[Math.cos(a)*.55,.16,Math.sin(a)*.55]);}
 for(const side of [-1,1])beam(g,[-.4,.2,side*.25],[.4,.2,-side*.25],.11,'wood');
 mesh(g,new THREE.ConeGeometry(.3,.9,5),'orange',[0,.65,0],{night:true});mesh(g,new THREE.ConeGeometry(.17,.65,5),'gold',[0,.6,.1],{night:true});
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const seat=new THREE.Group();seat.position.set(Math.sin(a)*1.25,0,Math.cos(a)*1.25);seat.rotation.y=a;g.add(seat);beam(seat,[-.5,.35,0],[.5,.35,0],.19,'wood');for(const x of [-.35,.35])box(seat,[.16,.25,.3],'wood',[x,.15,0]);}
});
export const createWorldGlobe=()=>build('wellbeing-world-globe',g=>{
 disk(g,.85,'wood');cylinder(g,.09,.18,.65,'gold',[0,.48,0]);
 const globe=new THREE.Group();globe.position.set(0,1.5,0);globe.rotation.z=-.23;g.add(globe);
 ball(globe,.85,'blue',[0,0,0]);ring(globe,1.02,.05,'gold',[0,0,0]);
 // Raised faceted land masses follow the globe's surface.
 for(const [lat,lon,s] of [[.5,.3,.28],[.05,.15,.24],[-.5,.35,.19],[.55,1.55,.3],[.15,1.8,.23],[-.5,2.2,.2],[.1,-1.4,.24]]){
  const land=ball(globe,s,'grass',[Math.cos(lat)*Math.sin(lon)*.79,Math.sin(lat)*.79,Math.cos(lat)*Math.cos(lon)*.79]);land.scale.y=.75;
 }
 beam(g,[0,.8,0],[0,.52,0],.08,'gold');
});
