import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCyberSafetyArchipelago } from '../islands/cybersecurity/index.js';
import { createWaterRipples } from './hexBase.js';
import { disposeObject } from './primitives.js';

import { createRoamingNPCs } from './testNPC.js';
import { createNavDebug } from './navDebug.js';

const status=document.querySelector('#status');
try { init(); } catch(error) {
  status.hidden=false;status.textContent='The 3D preview could not start. Please check WebGL support and your internet connection.';
  console.error(error);
}
function init() {
  const scene=new THREE.Scene();scene.background=new THREE.Color('#deebe9');
  scene.fog=new THREE.Fog('#deebe9',100,220);
  const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,350);
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;document.querySelector('#view').append(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
  controls.minDistance=18;controls.maxDistance=150;controls.maxPolarAngle=Math.PI*.49;
  function resetView(){camera.position.set(23,37,64);controls.target.set(14,0,7);controls.update();}
  resetView();
  const {group,islands,interactives,navGraph}=createCyberSafetyArchipelago();scene.add(group);
  const roaming=createRoamingNPCs(navGraph), paths=createNavDebug(navGraph);
  scene.add(roaming.group,paths);
  const pathToggle=document.querySelector('#show-paths'), npcToggle=document.querySelector('#roaming-npcs');
  // Always start clean, including when the browser restores previous form values.
  pathToggle.checked=false;
  paths.visible=false;
  pathToggle.addEventListener('change',()=>{paths.visible=pathToggle.checked;});
  npcToggle.addEventListener('change',()=>{roaming.setEnabled(npcToggle.checked);updateRoamStatus();});
  roaming.setEnabled(npcToggle.checked);
  const water=createWaterRipples();scene.add(water);
  const ambient=new THREE.HemisphereLight('#edf3e8','#73838c',2);scene.add(ambient);
  const sun=new THREE.DirectionalLight('#ffedcc',3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-53,right:53,top:53,bottom:-53,near:1,far:180});
  sun.shadow.normalBias=.06;sun.shadow.bias=-.0002;scene.add(sun);
  const nightLights=[];
  for(const island of Object.values(islands)) {
    const light=new THREE.PointLight('#f4c987',0,18,2);light.position.copy(island.position).add(new THREE.Vector3(0,5,0));scene.add(light);nightLights.push(light);
  }
  let selected=null;
  const materials=[];
  group.traverse(o=>{if(o.isMesh)materials.push({mesh:o,material:o.material,emissive:o.material.emissive.clone(),baseIntensity:o.userData.emissiveIntensity??o.material.emissiveIntensity});});
  const timeInput=document.querySelector('#time'),clock=document.querySelector('#clock');
  let night=0;
  function refreshMaterials(){
    for(const state of materials){
      const {mesh,material,emissive,baseIntensity}=state;
      let inside=false;for(let p=mesh;p;p=p.parent)if(p===selected){inside=true;break;}
      material.emissive.copy(emissive);
      material.emissiveIntensity=mesh.userData.nightEmissive?baseIntensity*night:baseIntensity;
      if(inside){material.emissive.set('#e6b85e');material.emissiveIntensity=Math.max(.42,material.emissiveIntensity);}
    }
  }
  function setTime(){
    const hour=Number(timeInput.value),angle=(hour-6)/24*Math.PI*2;
    const elevation=Math.sin(angle),day=THREE.MathUtils.smoothstep(elevation,-.15,.32);
    night=1-day;
    sun.position.set(Math.cos(angle)*65,elevation*65,25);sun.intensity=Math.max(0,elevation)*3;
    sun.color.set(elevation<.35?'#f4be92':'#fff0d6');
    ambient.intensity=.7+day*1.35;ambient.color.set('#a1b4d6').lerp(new THREE.Color('#e5f1e7'),day);
    ambient.groundColor.set('#37435b').lerp(new THREE.Color('#879b98'),day);
    scene.background.set('#23384e').lerp(new THREE.Color('#dcebe8'),day);scene.fog.color.copy(scene.background);
    nightLights.forEach(l=>l.intensity=night*100);refreshMaterials();
    const total=Math.round(hour*60);clock.textContent=`${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
    timeInput.setAttribute('aria-valuetext',clock.textContent);
    document.querySelector('#day-state').textContent=day<.2?'Night lights are on':hour<10?'Soft morning light':hour<17?'Afternoon light':'Warm evening light';
    document.body.classList.toggle('night',day<.4);
  }
  timeInput.addEventListener('input',setTime);setTime();
  const picker=document.querySelector('#landmarks');
  for(const item of interactives){const option=document.createElement('option');option.value=item.userData.id;option.textContent=item.userData.name;picker.append(option);}
  function select(item){
    selected=item;refreshMaterials();document.querySelector('#card').hidden=!item;
    picker.value=item?.userData.id??'';
    if(!item)return;
    document.querySelector('#card-name').textContent=item.userData.name;
    document.querySelector('#card-island').textContent=item.userData.island;
    document.querySelector('#card-type').textContent=item.userData.type[0].toUpperCase()+item.userData.type.slice(1);
  }
  picker.addEventListener('change',()=>select(interactives.find(o=>o.userData.id===picker.value)));
  document.querySelector('#close').addEventListener('click',()=>select(null));
  document.querySelector('#reset').addEventListener('click',()=>{resetView();select(null);});
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;
  renderer.domElement.addEventListener('pointerdown',event=>{down={x:event.clientX,y:event.clientY};});
  renderer.domElement.addEventListener('pointercancel',()=>{down=null;});
  renderer.domElement.addEventListener('pointerup',event=>{
    if(event.button!==0||!down)return;
    const distance=Math.hypot(event.clientX-down.x,event.clientY-down.y);down=null;if(distance>6)return;
    const r=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);
    raycaster.setFromCamera(pointer,camera);
    // Raycast the entire scene so terrain correctly occludes hidden landmarks.
    const hit=raycaster.intersectObjects([group,water],true)[0];
    let object=hit?.object;while(object&&!object.userData.interactive)object=object.parent;
    select(object??null);
  });
  function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));}
  addEventListener('resize',resize);
  function updateRoamStatus(){
    const visited=new Set(roaming.walkers.flatMap(w=>w.root.userData.visitedBridges)).size;
    document.querySelector('#roam-status').textContent=npcToggle.checked ? `2 roaming villagers · ${visited}/3 bridges explored` : 'Roaming villagers are paused';
  }
  const animationClock=new THREE.Clock();
  let statusTimer=0;
  renderer.setAnimationLoop(()=>{
    const dt=animationClock.getDelta(); roaming.update(dt); controls.update(); renderer.render(scene,camera);
    statusTimer+=dt;
    if(statusTimer>.5){
      statusTimer=0;
      updateRoamStatus();
    }
  });
  status.hidden=true;
  addEventListener('pagehide',()=>{renderer.setAnimationLoop(null);removeEventListener('resize',resize);controls.dispose();disposeObject(scene);renderer.dispose();},{once:true});
}
