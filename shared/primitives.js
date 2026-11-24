import * as THREE from 'three';
import { createMaterial, createNightMaterial } from './materials.js';

export function landmark(id, name, island, type) {
  const group = new THREE.Group();
  group.name = id;
  group.userData = { id, name, island, type, interactive: true };
  return group;
}
export function mesh(parent, geometry, color, position = [0,0,0], options = {}) {
  const object = new THREE.Mesh(geometry, options.night ? createNightMaterial(color) : createMaterial(color, options.material));
  object.position.set(...position);
  object.castShadow = object.receiveShadow = true;
  if (options.night) {
    object.userData.nightEmissive = true;
    object.userData.emissiveIntensity = object.material.emissiveIntensity;
  }
  parent.add(object);
  return object;
}
export const box = (p, size, c, pos, opts) => mesh(p, new THREE.BoxGeometry(...size), c, pos, opts);
export const ball = (p, r, c, pos, opts) => mesh(p, new THREE.IcosahedronGeometry(r,0), c, pos, opts);
export const cylinder = (p, rt, rb, h, c, pos, n=8, opts) => mesh(p, new THREE.CylinderGeometry(rt,rb,h,n), c, pos, opts);
export function torus(p,r,t,c,pos,opts) {
  return mesh(p, new THREE.TorusGeometry(r,t,4,12),c,pos,opts);
}
export function beam(p,a,b,width,color) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const object = cylinder(p,width,width,start.distanceTo(end),color,start.clone().add(end).multiplyScalar(.5).toArray());
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());
  return object;
}
export function sign(p,text,pos,width=2,color='dark') {
  const canvas = document.createElement('canvas'); canvas.width=768; canvas.height=192;
  const ctx=canvas.getContext('2d'); ctx.fillStyle='#f7e8c9'; ctx.fillRect(0,0,768,192);
  ctx.fillStyle='#485267'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font='bold 64px sans-serif';
  ctx.fillText(text,384,98,716);
  const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace;
  const board=box(p,[width,.5,.12],color,pos);
  mesh(board,new THREE.PlaneGeometry(width*.94,.44),'white',[0,0,.065],{material:{map:texture}});
  return board;
}
export function eyes(p,x,y,z,gap=.35) {
  ball(p,.085,'cream',[x-gap/2,y,z]); ball(p,.085,'cream',[x+gap/2,y,z]);
}
export function shield(p,pos,color='teal',scale=1) {
  const s=new THREE.Shape(); s.moveTo(-.4,.45); s.lineTo(.4,.45); s.lineTo(.35,-.15); s.lineTo(0,-.5); s.lineTo(-.35,-.15); s.closePath();
  const m=mesh(p,new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false}),color,pos);
  m.scale.setScalar(scale); return m;
}
export function tree(p,x,z,scale=1) {
  const g=new THREE.Group(); p.add(g); g.position.set(x,0,z); g.scale.setScalar(scale);
  cylinder(g,.17,.26,1.7,'wood',[0,.85,0]); ball(g,1,'grass',[0,2,0]); return g;
}
export function disposeObject(root) {
  const geometries=new Set(), materials=new Set(), textures=new Set();
  root.traverse(o=>{if(o.geometry)geometries.add(o.geometry); for(const m of [o.material].flat().filter(Boolean)){materials.add(m); for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});
  textures.forEach(t=>t.dispose()); materials.forEach(m=>m.dispose()); geometries.forEach(g=>g.dispose());
}
