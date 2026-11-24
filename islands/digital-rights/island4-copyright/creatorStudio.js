import { THREE, makeLandmark, plinth, book, heart, cottage, peace, mesh, box, ball, cylinder, beam, torus, shield, sign } from '../kit.js';
export function createCreatorStudio() {
 const g=makeLandmark('rights-creator-studio','Make Your Own Work','landmark');

cottage(g,'cream','coral');const canvas=box(g,[.85,1,.12],'cream',[1.75,1,0]);for(const [x,y,c] of [[1.55,.9,'blue'],[1.85,1.2,'coral'],[1.8,.7,'gold']])ball(g,.16,c,[x,y,.12]);
for(const x of [1.4,2.1])beam(g,[x,0,.15],[1.75,1.65,0],.04,'wood');cylinder(g,.16,.2,.38,'teal',[-1.7,.2,.25]);for(let i=0;i<3;i++){beam(g,[-1.8+i*.12,.3,.25],[-1.86+i*.16,1,.25],.025,'wood');ball(g,.07,['coral','blue','gold'][i],[-1.86+i*.16,1,.25]);}sign(g,'MAKE ART',[0,1.7,1],1.6);

 return g;
}
