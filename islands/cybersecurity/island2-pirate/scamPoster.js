import { landmark, box, ball, sign, beam } from '../../../shared/primitives.js';
export function createScamPoster() {
  const g=landmark('scam-poster','Fake Talent Poster Wall (Money-Making Scams)','Pirate Trap Isle (Online Scams & Traps)','hazard');
  box(g,[3,2.5,.3],'coral',[0,1.6,0]);
  for(const x of [-1.2,1.2])box(g,[.16,1,.2],'wood',[x,.5,0]);
  sign(g,'BE A STAR!',[0,2.3,.2],2.65);sign(g,'PAY TO JOIN',[0,1.55,.2],2.65);
  for(let i=0;i<7;i++)ball(g,.1,'gold',[-1.35+i*.45,2.95,0],{night:true});
  beam(g,[1.2,1.2,-.3],[2,1.2,.4],.14,'dark');ball(g,.24,'dark',[2,1.2,.4]);
  for(let i=0;i<3;i++)beam(g,[2,1.2,.4],[2.1+i*.12,1.55,.45],.06,'dark');
  return g;
}
