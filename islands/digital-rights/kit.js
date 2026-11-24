import * as THREE from 'three';
import { mesh, box, cylinder, ball, beam, torus, tree, landmark } from '../../shared/primitives.js';
import { createHexBase } from '../../shared/hexBase.js';
import { RIGHTS_ISLANDS, RIGHTS_GUIDE } from './data.js';
export * from '../../shared/primitives.js';
export { THREE };

export function makeLandmark(id,aspect,type='landmark') {
 const rule=RIGHTS_GUIDE[id],isle=RIGHTS_ISLANDS[rule.islandId];
 return landmark(id,`${rule.title} (${aspect})`,`${isle.name} (${isle.theme})`,type);
}
export function plinth(p,r=1.45,color='cream') {
 cylinder(p,r,r,.18,'stone',[0,.09,0],8);cylinder(p,r*.91,r*.96,.14,color,[0,.25,0],8);
}
export function heart(p,pos,s=.3,color='coral') {
 const g=new THREE.Group();g.position.set(...pos);p.add(g);box(g,[s,s,.12],color,[0,0,0]).rotation.z=Math.PI/4;
 for(const side of [-1,1])ball(g,s*.49,color,[side*s*.34,s*.34,0]);return g;
}
export function book(p,pos,color='blue',scale=1) {
 const g=new THREE.Group();p.add(g);g.position.set(...pos);g.scale.setScalar(scale);
 box(g,[.66,.12,.8],color,[0,0,0]);box(g,[.58,.15,.7],'cream',[0,.075,0]);box(g,[.05,.17,.78],'gold',[0,.08,0]);return g;
}
export function cottage(p,color='cream',roof='teal') {
 box(p,[2.6,1.75,1.8],color,[0,.875,0]);
 for(const side of [-1,1]){const m=box(p,[1.65,.18,2.15],roof,[side*.65,2.12,0]);m.rotation.z=side*-.48;}
 box(p,[.62,1.2,.13],'wood',[0,.6,.94]);
 for(const x of [-.88,.88]){box(p,[.52,.55,.13],'wood',[x,1.05,.94]);box(p,[.4,.43,.15],'blue',[x,1.05,1]);}
}
export function peace(p,pos,s=.12) {
 const g=new THREE.Group();p.add(g);g.position.set(...pos);torus(g,s,.022,'gold',[0,0,0]);
 beam(g,[0,s,0],[0,-s,0],.012,'gold');for(const side of [-1,1])beam(g,[0,0,0],[side*s*.7,-s*.7,0],.012,'gold');return g;
}
export function makeIsland(id,factories,color) {
 const data=RIGHTS_ISLANDS[id],g=new THREE.Group();g.name=id;
 g.userData={id,name:`${data.name} (${data.theme})`,island:`${data.name} (${data.theme})`};g.add(createHexBase({color}));
 for(const [i,create] of factories.entries()){const item=create();item.position.set(i%2?3.7:-3.7,0,i<2?-3.15:3.15);g.add(item);}
 const paths=new THREE.Group();paths.name='rights-stone-paths';paths.userData.walkable=true;g.add(paths);
 for(let i=-7;i<=7;i++){box(paths,[.72,.025,.6],'cream',[i,.0125,0]);box(paths,[.6,.025,.72],'cream',[0,.0125,i]);}
 cylinder(paths,1.15,1.15,.03,'sand',[0,.015,0],8);
 for(const side of [-1,1]) {
   tree(g,side*2,-6.8,.48);
   const flowers=new THREE.Group();g.add(flowers);
   for(let i=0;i<3;i++){const x=side*2+i*.25;beam(flowers,[x,0,6.7],[x,.26,6.7],.025,'grass');ball(flowers,.11,i%2?'gold':'coral',[x,.32,6.7]);}
 }
 return g;
}
