import * as THREE from 'three';
import { createMaterial } from './materials.js';

// Instanced geometry keeps the full debug network inexpensive to display.
export function createNavDebug(navGraph) {
  const root = new THREE.Group(); root.name = 'walkable-path-overlay'; root.visible = false;
  const makeMaterial = color => createMaterial(color, { emissive: color, emissiveIntensity: .6, depthWrite: false });
  const nodes = Object.values(navGraph.nodes);
  const dots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.065, 0), makeMaterial('#4b9990'), nodes.length);
  const lines = new THREE.InstancedMesh(new THREE.CylinderGeometry(.018, .018, 1, 4), makeMaterial('#4b9990'), navGraph.edges.length);
  const dummy = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
  nodes.forEach((node, index) => {
    dummy.position.set(node.position.x, .07, node.position.z); dummy.quaternion.identity(); dummy.scale.setScalar(1); dummy.updateMatrix(); dots.setMatrixAt(index, dummy.matrix);
    dots.setColorAt(index, new THREE.Color(node.kind === 'walk' ? '#4b9990' : '#e9b05b'));
  });
  navGraph.edges.forEach((edge, index) => {
    const a = new THREE.Vector3(navGraph.nodes[edge.from].position.x, .055, navGraph.nodes[edge.from].position.z);
    const b = new THREE.Vector3(navGraph.nodes[edge.to].position.x, .055, navGraph.nodes[edge.to].position.z);
    dummy.position.copy(a).add(b).multiplyScalar(.5); dummy.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
    dummy.scale.set(1, a.distanceTo(b), 1); dummy.updateMatrix(); lines.setMatrixAt(index, dummy.matrix);
    lines.setColorAt(index, new THREE.Color(edge.kind === 'bridge' ? '#e9b05b' : '#4b9990'));
  });
  for (const mesh of [dots, lines]) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.computeBoundingSphere(); root.add(mesh);
  }
  return root;
}
