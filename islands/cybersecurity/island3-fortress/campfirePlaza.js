import { landmark, cylinder, ball, box, beam, sign } from '../../../shared/primitives.js';
export function createCampfirePlaza() {
  const g=landmark('campfire-plaza','Campfire Share Plaza (Safe Info to Share)','Iron Fortress Isle (Privacy & Device Protection)','landmark');
  cylinder(g,2,2,.12,'sand',[0,.06,0],10);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(g,.22,'stone',[Math.cos(a)*.7,.24,Math.sin(a)*.7]);}
  beam(g,[-.55,.22,-.2],[.55,.22,.2],.14,'wood');beam(g,[-.4,.25,.4],[.4,.25,-.4],.14,'wood');
  cylinder(g,0,.43,1.25,'orange',[0,.85,0],5,{night:true});cylinder(g,0,.25,.9,'gold',[.12,.7,.1],5,{night:true});
  for(const x of [-1.6,1.6]){
    box(g,[.55,.15,1.65],'wood',[x,.5,0]);
    for(const z of [-.6,.6])box(g,[.25,.45,.22],'wood',[x,.23,z]);
  }
  for(const [i,t] of ['HOBBIES','PETS','FAVORITE FOOD'].entries()) {
    box(g,[.07,.75,.08],'wood',[(i-1)*1.3,.4,-1.65]);
    const board=sign(g,t,[(i-1)*1.3,1,-1.65],1.2);
    ball(board,.09,['teal','coral','blue'][i],[-.42,.12,.1]);
  }return g;
}
