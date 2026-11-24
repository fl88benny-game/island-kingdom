import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createDebateBench() {
 const g=makeLandmark('rights-debate-bench','Listen with Care','landmark');

for(const side of [-1,1]){const chair=new THREE.Group();g.add(chair);chair.position.x=side*.95;chair.rotation.y=-side*.35;box(chair,[.85,.15,.8],'wood',[0,.65,0]);box(chair,[.85,.8,.12],'purple',[0,1,-.35]);for(const x of [-.3,.3])for(const z of [-.28,.28])box(chair,[.12,.6,.12],'wood',[x,.3,z]);}
cylinder(g,.46,.46,.12,'cream',[0,.7,.75]);cylinder(g,.08,.14,.7,'wood',[0,.35,.75]);for(const x of [-.18,.18]){cylinder(g,.09,.07,.14,'teal',[x,.84,.75]);torus(g,.06,.02,'teal',[x+.1,.84,.75]);}
for(const x of [-.9,.9]){box(g,[.65,.44,.1],'cream',[x,1.9,0]);ball(g,.045,'teal',[x-.15,1.9,.09]);ball(g,.045,'teal',[x,1.9,.09]);ball(g,.045,'teal',[x+.15,1.9,.09]);}sign(g,'LISTEN TOO',[0,.3,1.1],1.6);

 return g;
}
