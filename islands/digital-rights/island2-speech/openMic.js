import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createOpenMic() {
 const g=makeLandmark('rights-open-mic','Share Your Ideas','landmark');

cylinder(g,1.55,1.65,.35,'purple',[0,.175,0],10);cylinder(g,1.25,1.25,.08,'cream',[0,.39,0],10);
for(const side of [-1,1]){cylinder(g,.08,.1,2.4,'wood',[side*1.4,1.2,-.6]);box(g,[.35,1.5,.15],'coral',[side*1.25,1.6,-.6]);}
beam(g,[-1.4,2.4,-.6],[1.4,2.4,-.6],.04,'gold');
for(let i=0;i<5;i++)mesh(g,new THREE.ConeGeometry(.16,.35,3),i%2?'gold':'teal',[-1+i*.5,2.15,-.6]).rotation.z=Math.PI;
cylinder(g,.24,.28,.08,'dark',[0,.47,.15]);beam(g,[0,.5,.15],[0,1.5,.15],.035,'dark');const mic=ball(g,.18,'dark',[0,1.65,.15]);mic.scale.y=1.4;torus(g,.15,.025,'gold',[0,1.69,.21]);sign(g,'SPEAK UP',[0,.65,1.34],1.5);

 return g;
}
