import * as THREE from 'three';
export * from '../../shared/primitives.js';
import { mesh, box, cylinder, ball, beam } from '../../shared/primitives.js';
export { THREE };
export const ISLAND_NAMES = ['Kindness Plaza Isle (Digital Etiquette & Settings)','Star Brand Isle (Personal Brand & Posting)','Fact-Check Isle (Online News & Media Literacy)','Arcade & Unity Isle (Gaming, Clubs & Inclusion)'];
export function star(p,pos,s=.4,color='gold',night=true) {
 const shape=new THREE.Shape();
 for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?s*.45:s;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();
 return mesh(p,new THREE.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:false}),color,pos,{night});
}
export function heart(p,pos,s=.3) {
 const g=new THREE.Group();p.add(g);g.position.set(...pos);box(g,[s,s,.13],'coral',[0,0,0]).rotation.z=Math.PI/4;
 for(const x of [-1,1])ball(g,s*.49,'coral',[x*s*.34,s*.34,0]);return g;
}
export function hut(p,{color='cream',roof='coral',width=2.6}={}) {
 box(p,[width,1.8,1.9],color,[0,.9,0]);cylinder(p,0,width*.77,.95,roof,[0,2.23,0],4).rotation.y=Math.PI/4;
 box(p,[.65,1.3,.08],'wood',[0,.65,1]);
 for(const x of [-.86,.86]){box(p,[.5,.6,.09],'dark',[x,1.1,1]);box(p,[.38,.48,.1],'blue',[x,1.1,1.05]);}
}
export function flower(p,x,z,color='gold') {
 cylinder(p,.035,.035,.35,'grass',[x,.175,z],5);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(p,.1,color,[x+Math.cos(a)*.13,.4,z+Math.sin(a)*.13]);}ball(p,.075,'cream',[x,.44,z]);
}
export function person(p,x,z,color='teal',facing=0) {
 const g=new THREE.Group();p.add(g);g.position.set(x,0,z);g.rotation.y=facing;cylinder(g,.2,.3,.65,color,[0,.65,0],6);ball(g,.26,'cream',[0,1.2,0]);
 for(const s of [-1,1]){box(g,[.13,.4,.16],'dark',[s*.14,.2,0]);beam(g,[s*.2,.86,0],[s*.4,.75,.2],.07,color);}return g;
}
export function rainbow(p,radius=1.8,y=.5,z=0) {
 ['coral','orange','gold','grass','teal','blue','purple'].forEach((c,i)=>mesh(p,new THREE.TorusGeometry(radius-i*.1,.065,4,16,Math.PI),c,[0,y,z],{night:true}));
}
