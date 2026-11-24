import { landmark, cylinder, box, ball, beam, shield, torus, sign } from '../../../shared/primitives.js';
export function createHelpTower() {
  const g=landmark('help-tower','Trusted Adult Signal Tower (Ask for Help & Block)','Mask & Mist Isle (Cyberbullying & Strangers)','defense');
  cylinder(g,1.15,1.4,.3,'cream',[0,.15,0]);
  for(const x of [-.6,.6])for(const z of [-.6,.6])beam(g,[x,0,z],[x*.4,3.7,z*.4],.09,'wood');
  for(let y=.8;y<3.6;y+=.8) {box(g,[1.3-y*.15,.12,.13],'cream',[0,y,.5-y*.08]);}
  cylinder(g,.65,.8,.2,'coral',[0,3.5,0]); ball(g,.48,'gold',[0,4,0],{night:true});
  const halo=torus(g,.85,.05,'gold',[0,4,0],{night:true});halo.rotation.x=Math.PI/2;
  box(g,[1.4,1.1,.8],'wood',[1.65,.55,0]);
  for(let i=0;i<3;i++)shield(g,[1.65,.32+i*.35,.45],['teal','blue','gold'][i],.37);
  torus(g,.15,.07,'gold',[2.55,.9,0]);box(g,[.3,.14,.16],'cream',[2.38,.9,0]);
  sign(g,'ASK • BLOCK • REPORT',[0,1.6,.7],2.4); return g;
}
