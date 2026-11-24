import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createTrustedBench() {
 const g=landmark('social-trustedBench',"Trusted Adult Bench (Ask Before Joining)",ISLAND_NAMES[0],'defense');

for(const x of [-.85,.85]){box(g,[.15,.7,.85],'dark',[x,.35,0]);box(g,[.15,1.05,.13],'wood',[x,.85,-.35]);}
for(let i=0;i<4;i++)box(g,[2.3,.12,.17],'wood',[0,.72,-.29+i*.2]);for(let i=0;i<3;i++)box(g,[2.3,.15,.12],'sand',[0,1.05+i*.19,-.4]);
tree(g,-1.7,-.3,.65);cylinder(g,.07,.07,1.8,'wood',[1.65,.9,0]);sign(g,'13+',[1.65,1.8,0],.9);sign(g,'ASK FIRST',[0,1.8,-.4],1.8);

 return g;
}
