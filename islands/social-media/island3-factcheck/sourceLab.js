import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createSourceLab() {
 const g=landmark('social-sourceLab',"Headline & Source Lab (Check Headlines & Sources)",ISLAND_NAMES[2],'defense');

hut(g,{color:'sand',roof:'coral'});torus(g,.65,.13,'dark',[.1,3.2,0]);mesh(g,new THREE.CircleGeometry(.53,12),'blue',[.1,3.2,.01],{material:{metalness:.3,roughness:.25}});beam(g,[.6,2.75,0],[1.15,2.2,0],.14,'wood');sign(g,'CHECK SOURCE',[0,1.95,1.1],2.3);

 return g;
}
