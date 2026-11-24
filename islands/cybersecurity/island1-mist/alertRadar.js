import { landmark, box, cylinder, ball, sign, beam } from '../../../shared/primitives.js';
export function createAlertRadar() {
  const g=landmark('alert-radar','5-Sign Alert Radar (Stranger Danger Signs)','Mask & Mist Isle (Cyberbullying & Strangers)','defense');
  box(g,[1.9,.6,1.5],'stone',[0,.3,0]); cylinder(g,.16,.23,1.4,'cream',[0,1.3,0]);
  const dish=cylinder(g,.85,.35,.3,'teal',[0,2.1,0]); dish.rotation.x=Math.PI/3;
  beam(g,[0,2,0],[0,2.8,.65],.05,'cream'); ball(g,.13,'gold',[0,2.8,.65]);
  box(g,[2.7,.17,.4],'dark',[0,3,0]);
  ['coral','gold','teal','blue','purple'].forEach((c,i)=>ball(g,.19,c,[(i-2)*.53,3.22,0],{night:true}));
  sign(g,'5 WARNING SIGNS',[0,.9,.8],2.2); return g;
}
