import { THREE, landmark, box, cylinder, ball, beam, torus, mesh, sign, tree, shield, star, heart, hut, person, rainbow, ISLAND_NAMES } from '../kit.js';
export function createHobbyClub() {
 const g=landmark('social-hobbyClub',"Hobby Club House (Clubs, Spam & Smart Spending)",ISLAND_NAMES[3],'landmark');

hut(g,{color:'wood',roof:'teal',width:2.3});sign(g,'OUR CLUB',[0,1.95,1.08],1.9);box(g,[.9,.32,1.5],'coral',[1.85,.4,.25]);box(g,[.65,.38,.65],'cream',[1.85,.7,.1]);box(g,[.55,.25,.1],'blue',[1.85,.75,.48]);for(const x of [1.35,2.35])for(const z of [-.25,.75])cylinder(g,.22,.22,.16,'dark',[x,.24,z]).rotation.z=Math.PI/2;box(g,[.7,1.3,.7],'purple',[-1.65,.65,.1]);box(g,[.5,.45,.12],'blue',[-1.65,.88,.51],{night:true});star(g,[0,2.9,0],.3);

 return g;
}
