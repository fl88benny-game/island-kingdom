import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createAvatarStudio() {
 const g=landmark('social-avatarStudio',"Avatar Studio (Keep Your Real ID Secret)",ISLAND_NAMES[1],'defense');

hut(g,{color:'purple',roof:'teal'});torus(g,.58,.1,'cream',[0,3.1,0],{night:true});box(g,[.85,1.25,.18],'gold',[1.8,.85,.3]);box(g,[.67,1.07,.2],'blue',[1.8,.85,.41]);ball(g,.2,'cream',[1.8,1.05,.58]);cylinder(g,.18,.24,.35,'purple',[1.8,.65,.55]);sign(g,'YOUR AVATAR',[0,1.9,1.07],2);

 return g;
}
