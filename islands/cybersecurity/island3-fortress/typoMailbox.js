import { landmark, box, cylinder, sign, beam } from '../../../shared/primitives.js';
export function createTypoMailbox() {
  const g=landmark('typo-mailbox','Suspicious Attachment Mailbox (Hacked Friend Emails)','Iron Fortress Isle (Privacy & Device Protection)','hazard');
  cylinder(g,.15,.2,1.2,'wood',[0,.6,0]);box(g,[1.5,.9,1],'blue',[0,1.5,0]);
  const roof=cylinder(g,.75,.75,1,'teal',[0,1.9,0],8);roof.rotation.x=Math.PI/2;
  box(g,[1.15,.3,.06],'dark',[0,1.5,.54]);
  const card=box(g,[.85,.85,.1],'cream',[0,1.6,.7]);card.rotation.z=-.2;
  const warning=sign(g,'!',[0,1.65,.78],.6);warning.children[0].material.color.set('#cc7e83');
  beam(g,[.8,1.2,0],[.8,2.5,0],.035,'wood');sign(g,'CHECK FIRST',[.8,2.5,.04],1.7);return g;
}
