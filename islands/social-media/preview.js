import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCyberSafetyArchipelago } from '../cybersecurity/index.js';
import { createWaterRipples } from '../../shared/hexBase.js';
import { disposeObject } from '../../shared/primitives.js';

import { createRoamingNPCs } from './previewNPCs.js';
import { createNavDebug } from '../../shared/navDebug.js';

import { createSocialMediaArchipelago } from './index.js';
import { validateKingdom } from './validate.js';
const status=document.querySelector('#status');
try { init(); } catch(error) {
  status.hidden=false;status.textContent='The 3D preview could not start. Please check WebGL support and your internet connection.';
  console.error(error);
}
function init() {
  const scene=new THREE.Scene();scene.background=new THREE.Color('#deebe9');
  scene.fog=new THREE.Fog('#deebe9',240,580);
  const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,650);
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;document.querySelector('#view').append(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
  controls.minDistance=18;controls.maxDistance=190;controls.maxPolarAngle=Math.PI*.49;
  let currentView='full';
  function setView(mode='full'){
    currentView=mode;
    const target={full:[35,0,7],cyber:[12,0,6],social:[55,0,8]}[mode];
    const panel=document.querySelector('.panel');
    const panelWidth=panel.getBoundingClientRect().width+32;
    const available=Math.max(200,innerWidth-panelWidth);
    const span={full:98,cyber:48,social:64}[mode];
    const distance=Math.max(span*.95,span/(2*Math.tan(camera.fov*Math.PI/360)*(available/innerHeight)));
    camera.setViewOffset(innerWidth,innerHeight,panelWidth/2,0,innerWidth,innerHeight);
    controls.maxDistance=Math.max(220,distance*1.5);
    controls.target.set(...target);camera.position.set(target[0]+distance*.04,distance*.68,target[2]+distance*.76);controls.update();
  }
  function resetView(){setView();}
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  resetView();
  const cyber=createCyberSafetyArchipelago();
  const social=createSocialMediaArchipelago({navGraph:cyber.navGraph});
  const navGraph=cyber.navGraph, group=new THREE.Group();group.add(cyber.group,social.group);scene.add(group);
  const islands={...cyber.islands,...social.islands},interactives=[...cyber.interactives,...social.interactives];
  const validation=validateKingdom({cyber,social});
  document.querySelector('#route-status').textContent=`7 islands connected · ${validation.bridgeCount} bridges · all paths clear`;
  const roaming=createRoamingNPCs(navGraph), paths=createNavDebug(navGraph);
  scene.add(roaming.group,paths);
  const pathToggle=document.querySelector('#show-paths'), npcToggle=document.querySelector('#roaming-npcs');
  // Always start clean, including when the browser restores previous form values.
  pathToggle.checked=false;
  paths.visible=false;
  pathToggle.addEventListener('change',()=>{paths.visible=pathToggle.checked;});
  npcToggle.addEventListener('change',()=>{roaming.setEnabled(npcToggle.checked);updateRoamStatus();});
  roaming.setEnabled(npcToggle.checked);
  const water=createWaterRipples({radius:115,count:35});water.position.x=35;scene.add(water);
  const ambient=new THREE.HemisphereLight('#edf3e8','#73838c',2);scene.add(ambient);
  const sun=new THREE.DirectionalLight('#ffedcc',3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  sun.target.position.set(35,0,8);scene.add(sun.target);
  Object.assign(sun.shadow.camera,{left:-75,right:75,top:65,bottom:-65,near:1,far:240});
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
    sun.position.set(35+Math.cos(angle)*85,elevation*85,40);sun.intensity=Math.max(0,elevation)*3;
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
  function resize(){camera.aspect=innerWidth/innerHeight;setView(currentView);camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));}
  addEventListener('resize',resize);
  function updateRoamStatus(){
    const visited=new Set(roaming.walkers.flatMap(w=>w.root.userData.visitedBridges)).size;
    document.querySelector('#roam-status').textContent=npcToggle.checked ? `4 roaming villagers · ${visited}/9 bridges explored` : 'Roaming villagers are paused';
  }
  window.socialMediaPreview={scene,camera,renderer,controls,cyber,social,navGraph,roaming,paths,validation,setView};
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
