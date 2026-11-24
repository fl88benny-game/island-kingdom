import * as THREE from 'three';
import { mesh, cylinder } from './primitives.js';
export const HEX_RADIUS = 10;
export const HEX_THICKNESS = 2.5;
export function createHexBase({ color = 'grass' } = {}) {
  const group = new THREE.Group(); group.name='hex-base';
  // CylinderGeometry vertices start on +Z. The exact top plane is y = 0.
  const ground=cylinder(group,HEX_RADIUS,HEX_RADIUS,HEX_THICKNESS,color,[0,-HEX_THICKNESS/2,0],6);
  // Keep the exact top color; tint only wall/bottom vertices a little darker.
  // One material per mesh preserves the existing day/night material handling.
  const shades=new Float32Array(ground.geometry.attributes.position.count*3).fill(1);
  const indices=ground.geometry.index;
  for(const face of ground.geometry.groups) {
    if(face.materialIndex===1)continue; // Top cap.
    for(let i=face.start;i<face.start+face.count;i++) {
      const vertex=indices.getX(i);
      shades.fill(.82,vertex*3,vertex*3+3);
    }
  }
  ground.geometry.setAttribute('color',new THREE.BufferAttribute(shades,3));
  ground.material.vertexColors=true;
  const rockColor=ground.material.color.clone().multiplyScalar(.68);
  const rock=cylinder(group,HEX_RADIUS*.96,1.6,6.5,rockColor,[0,-HEX_THICKNESS-3.25,0],6);
  rock.rotation.y=0;
  return group;
}
export function createWaterRipples({ radius=65, count=18, seed=73 } = {}) {
  const group=new THREE.Group(); group.name='geometric-water';
  cylinder(group,radius,radius,0.45,'water',[0,-10.5,0],64);
  let state=seed;
  const random=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296;};
  for(let i=0;i<count;i++) {
    const inner=.7+random();
    const ring=mesh(group,new THREE.RingGeometry(inner,inner+.09,6),'blue',[(random()-.5)*radius*1.7,-10.26,(random()-.5)*radius*1.7]);
    ring.rotation.x=-Math.PI/2;
  }
  return group;
}
