import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createFilterDome() {
 const g=makeLandmark('rights-filter-dome','Safe Sites','defense');

plinth(g,1.65,'teal');mesh(g,new THREE.SphereGeometry(1.45,10,5,0,Math.PI*2,0,Math.PI/2),'blue',[0,.32,0],{material:{transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide}});
for(let i=0;i<6;i++){const rib=new THREE.Group();g.add(rib);rib.position.y=.32;rib.rotation.y=i*Math.PI/6;const arc=mesh(rib,new THREE.TorusGeometry(1.48,.025,4,12,Math.PI),'cream',[0,0,0]);arc.rotation.y=0;}
for(const y of [.8,1.35]){const ring=torus(g,Math.sqrt(1.48**2-(y-.32)**2),.025,'teal',[0,y,0]);ring.rotation.x=Math.PI/2;}
shield(g,[-.1,1.05,0],'gold',.9);sign(g,'SAFE SITES',[0,.5,1.5],1.75);g.userData.gameSlot='digital-rights-filter';

 return g;
}
