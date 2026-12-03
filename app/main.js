import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCyberSafetyArchipelago } from '../islands/cybersecurity/index.js';
import { createSocialMediaArchipelago } from '../islands/social-media/index.js';
import { createDigitalRightsArchipelago } from '../islands/digital-rights/index.js';
import { createDigitalWellbeingArchipelago } from '../islands/digital-wellbeing/index.js';
import { createWaterRipples } from '../shared/hexBase.js';
import { createNavDebug } from '../shared/navDebug.js';
import { disposeObject } from '../shared/primitives.js';
import { SAFETY_GUIDE, ISLANDS, ARCHIPELAGOS, TOTAL_RULES } from './safetyData.js';
import { createKingdomNPCManager } from '../islands/digital-wellbeing/kingdomNPCs.js';
import { createDialogueUI } from './dialogueUI.js';
import { createGuideCard } from './guideCard.js';
import { createMiniGame, QUIZ_LANDMARK_ID } from './miniGame.js';
import { createPrivacyGame, SORTER_LANDMARK_ID } from './privacyGame.js';
import { createFactCheckGame, FACTCHECK_LANDMARK_ID } from './factCheckGame.js';
import { createPostCheckGame, POSTCHECK_LANDMARK_ID } from './postCheckGame.js';
import { createWebFilterGame, FILTER_GAME_SLOT } from './webFilterGame.js';
import { createCopycatGame, COPYCAT_GAME_SLOT } from './copycatGame.js';
import { createPostureFixerGame, POSTURE_LANDMARK_ID, POSTURE_LANDMARK_NAME } from './postureFixerGame.js';
import { createDetoxMatchGame, DETOX_LANDMARK_ID, DETOX_LANDMARK_NAME } from './detoxMatchGame.js';
import { createStrangerSystem } from './strangerSystem.js';
import { createGlitchyGamerSystem } from './glitchyGamerSystem.js';
import { createRudeWitchSystem } from './rudeWitchSystem.js';
import { createScreenZombieSystem } from './screenZombieSystem.js';
import { createBadgeSystem } from './badgeSystem.js';
import { initAudio, sfx, audioState } from './audioSystem.js';
import { initPlayerProfile, getPlayerProfile } from './playerProfile.js';
import { initAnimalGuide, connectAnimalGuide } from './animalGuide.js';
import { initCloudSync, scheduleSync, syncNow, syncPending } from './cloudSync.js';
import { initLeaderboard, showMissionComplete } from './leaderboard.js';
import { initCertificate, openCertificate, setCertificateUnlocked } from './certificate.js';

const $ = sel => document.querySelector(sel);
const status = $('#status');

try { init(); } catch (error) {
  status.hidden = false;
  status.textContent = 'Sorry, the islands cannot load. Please try again.';
  console.error(error);
}

// Music and sound switches work even if the 3D world fails to load.
initAudio({ musicButton: $('#music-toggle'), sfxButton: $('#sfx-toggle') });
// Cloud save: daily check-in + auto sync (2 s debounce). Starts before the profile so it hears 'playerProfileReady'.
initCloudSync();
// Player name card + login window: nickname + 5-digit PIN (works even if the 3D world fails to load).
initPlayerProfile({ mount: $('.hud-title') });
// 🏆 Leaderboard button (top right) and window.
initLeaderboard({ button: $('#leaderboard-button') });
// Pip the owl guide (bottom-left): 4-step welcome tour, then tips and quick island jumps.
initAnimalGuide();

function init() {
  // ---------- Renderer, scene, camera ----------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dcebe8');
  scene.fog = new THREE.Fog('#dcebe8', 250, 650);
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 600);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  $('#view').append(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.minDistance = 7; controls.maxDistance = 500;
  controls.maxPolarAngle = Math.PI * .47;

  // ---------- World ----------
  // Four themes, fourteen islands, one shared navGraph.
  // The social factory adds the glowing Starlight Gateway between (1,0) and (2,0) automatically.
  const cyber = createCyberSafetyArchipelago();
  const social = createSocialMediaArchipelago({ navGraph: cyber.navGraph });
  if (!social.crossThemeBridge) social.connectCyberSafety('mist-island');
  const rights = createDigitalRightsArchipelago({ navGraph: cyber.navGraph });
  const wellbeing = createDigitalWellbeingArchipelago({ navGraph: cyber.navGraph });
  const group = new THREE.Group(); group.name = 'island-kingdom';
  group.add(cyber.group, social.group, rights.group, wellbeing.group);
  scene.add(group);
  const navGraph = cyber.navGraph;
  const islands = { ...cyber.islands, ...social.islands, ...rights.islands, ...wellbeing.islands };
  const interactives = [...cyber.interactives, ...social.interactives, ...rights.interactives, ...wellbeing.interactives];
  const islandCenter = {};
  for (const island of Object.values(islands)) islandCenter[island.userData.id] = island.position.clone();
  const center = new THREE.Vector3();
  Object.values(islandCenter).forEach(p => center.add(p)); center.divideScalar(Object.keys(islandCenter).length);

  const water = createWaterRipples({ radius: 135, count: 45 }); water.position.set(center.x, 0, center.z); scene.add(water);
  const centerOf = ids => { const c = new THREE.Vector3(); ids.forEach(id => c.add(islandCenter[id])); return c.divideScalar(ids.length); };

  // Debug walking grid: kept hidden. Append ?debug=nav to the URL to reveal it for testing.
  const navOverlay = createNavDebug(navGraph);
  navOverlay.visible = new URLSearchParams(location.search).get('debug') === 'nav';
  scene.add(navOverlay);

  const npcManager = createKingdomNPCManager(navGraph);
  scene.add(npcManager.group);

  // ---------- Lighting & time of day ----------
  const ambient = new THREE.HemisphereLight('#edf3e8', '#73838c', 2); scene.add(ambient);
  const sun = new THREE.DirectionalLight('#ffedcc', 3);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -85, right: 85, top: 75, bottom: -75, near: 1, far: 240 });
  sun.shadow.normalBias = .06; sun.shadow.bias = -.0002;
  sun.target.position.copy(center); scene.add(sun, sun.target);
  const nightLights = Object.values(islands).map(island => {
    const light = new THREE.PointLight('#f4c987', 0, 18, 2);
    light.position.copy(island.position).add(new THREE.Vector3(0, 5, 0)); scene.add(light); return light;
  });

  const materials = [];
  group.traverse(o => {
    if (o.isMesh) materials.push({ mesh: o, material: o.material, emissive: o.material.emissive.clone(),
      base: o.userData.emissiveIntensity ?? o.material.emissiveIntensity });
  });
  let night = 0, selected = null, hoveredLandmark = null;
  const isInside = (mesh, root) => { for (let p = mesh; p; p = p.parent) if (p === root) return true; return false; };
  function refreshMaterials() {
    for (const { mesh, material, emissive, base } of materials) {
      material.emissive.copy(emissive);
      material.emissiveIntensity = mesh.userData.nightEmissive ? base * night : base;
      if (selected && isInside(mesh, selected)) {
        material.emissive.set('#f3c66e'); material.emissiveIntensity = Math.max(.16, material.emissiveIntensity);
      } else if (hoveredLandmark && isInside(mesh, hoveredLandmark)) {
        material.emissive.set('#fff1c9'); material.emissiveIntensity = Math.max(.1, material.emissiveIntensity);
      }
    }
  }

  const timeInput = $('#time'), clock = $('#clock');
  function setTime() {
    const hour = Number(timeInput.value), angle = (hour - 6) / 24 * Math.PI * 2;
    const elevation = Math.sin(angle), day = THREE.MathUtils.smoothstep(elevation, -.15, .32);
    night = 1 - day;
    sun.position.set(center.x + Math.cos(angle) * 90, elevation * 90, center.z + 30);
    sun.intensity = Math.max(0, elevation) * 3;
    sun.color.set(elevation < .35 ? '#f4be92' : '#fff0d6');
    ambient.intensity = .7 + day * 1.35;
    ambient.color.set('#a1b4d6').lerp(new THREE.Color('#e5f1e7'), day);
    ambient.groundColor.set('#37435b').lerp(new THREE.Color('#879b98'), day);
    scene.background.set('#23384e').lerp(new THREE.Color('#dcebe8'), day); scene.fog.color.copy(scene.background);
    nightLights.forEach(l => { l.intensity = night * 100; });
    refreshMaterials();
    const total = Math.round(hour * 60) % (24 * 60);
    clock.textContent = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    timeInput.setAttribute('aria-valuetext', clock.textContent);
    $('#day-state').textContent = day < .2 ? 'Night lights are on' : hour < 10 ? 'Good morning!' : hour < 17 ? 'Sunny afternoon' : 'Good evening!';
    timeInput.style.setProperty('--fill', `${hour / 24 * 100}%`);
    document.body.classList.toggle('night', day < .4);
  }
  timeInput.value = '15'; // Always start in the afternoon, even if the browser restored the form.
  timeInput.addEventListener('input', setTime); setTime();

  // ---------- Smooth camera moves ----------
  const VIEWS = {
    full: { target: center.clone(), offset: new THREE.Vector3(4, 96, 120) },
    cyber: { target: centerOf(ARCHIPELAGOS.cyber.islands), offset: new THREE.Vector3(4, 36, 46) },
    social: { target: centerOf(ARCHIPELAGOS.social.islands), offset: new THREE.Vector3(4, 40, 52) },
    rights: { target: centerOf(ARCHIPELAGOS.rights.islands), offset: new THREE.Vector3(4, 40, 52) },
    wellbeing: { target: centerOf(ARCHIPELAGOS.wellbeing.islands), offset: new THREE.Vector3(4, 40, 52) }
  };
  let tween = null;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function flyTo(target, position, duration = 1.3) {
    tween = { fromTarget: controls.target.clone(), fromPos: camera.position.clone(),
      toTarget: target.clone(), toPos: position.clone(), t: 0, duration };
  }
  controls.addEventListener('start', () => { tween = null; });
  function goToView(name) {
    const view = VIEWS[name]; if (!view) return;
    if (view.island) {
      const c = islandCenter[view.island];
      flyTo(c, c.clone().add(new THREE.Vector3(4, 19, 23)));
    } else flyTo(view.target, view.target.clone().add(view.offset.clone().multiplyScalar(viewScale())));
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
  }
  // Tall phone screens need the camera further back to fit the wide kingdom.
  function viewScale() { return THREE.MathUtils.clamp(1.25 / camera.aspect, 1, 2.6); }
  function focusOn(point, distance = 15, lift = 1) {
    const target = point.clone().add(new THREE.Vector3(0, lift, 0));
    const dir = camera.position.clone().sub(controls.target); dir.y = 0;
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
    dir.normalize().multiplyScalar(distance * .78); dir.y = distance * .62;
    flyTo(target, target.clone().add(dir), 1.1);
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  }
  const start = VIEWS.full;
  controls.target.copy(start.target); camera.position.copy(start.target).add(start.offset.clone().multiplyScalar(viewScale())); controls.update();
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => goToView(button.dataset.view)));

  // ---------- Discovery progress ----------
  const STORAGE_KEY = 'cyber-safety-archipelago:discovered:v1';
  const discovered = new Set();
  const loadDiscovered = () => {
    discovered.clear();
    try { JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]').forEach(id => { if (SAFETY_GUIDE[id]) discovered.add(id); }); } catch { /* private mode */ }
  };
  loadDiscovered();
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...discovered])); } catch { /* ignore */ } };

  const ordered = Object.keys(ISLANDS)
    .flatMap(islandId => interactives.filter(o => SAFETY_GUIDE[o.userData.id]?.islandId === islandId));

  // Floating "?" bubbles over undiscovered landmarks.
  const markerTexture = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#f2b84b'; g.lineWidth = 10;
    g.beginPath(); g.arc(64, 58, 46, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(52, 100); g.lineTo(64, 122); g.lineTo(76, 100); g.fillStyle = '#f2b84b'; g.fill();
    g.fillStyle = '#e08a2c'; g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('?', 64, 62);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const markers = new THREE.Group(); markers.name = 'discovery-markers'; scene.add(markers);
  const markerFor = new Map();
  group.updateMatrixWorld(true);
  for (const item of ordered) {
    const box = new THREE.Box3().setFromObject(item);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: markerTexture, depthWrite: false }));
    sprite.scale.setScalar(.85);
    sprite.position.set((box.min.x + box.max.x) / 2, box.max.y + .7, (box.min.z + box.max.z) / 2);
    sprite.userData = { landmarkRef: item, baseY: sprite.position.y, phase: Math.random() * 6 };
    markers.add(sprite); markerFor.set(item.userData.id, sprite);
  }

  const progressFill = $('#progress-fill'), progressCount = $('#progress-count'), progressWrap = $('#progress');
  const rulebook = $('#rulebook-list');
  function renderProgress(pulse = false) {
    const found = discovered.size;
    progressCount.textContent = `${found} / ${TOTAL_RULES}`;
    progressFill.style.width = `${found / TOTAL_RULES * 100}%`;
    progressWrap.setAttribute('aria-valuenow', String(found));
    for (const [id, sprite] of markerFor) sprite.visible = !discovered.has(id);
    for (const [key, arch] of Object.entries(ARCHIPELAGOS)) {
      const inArch = ordered.filter(o => arch.islands.includes(SAFETY_GUIDE[o.userData.id].islandId));
      const got = inArch.filter(o => discovered.has(o.userData.id)).length;
      const chip = document.querySelector(`[data-island-chip="${key}"]`);
      if (chip) { chip.querySelector('b').textContent = `${got}/${inArch.length}`; chip.classList.toggle('complete', got === inArch.length); }
    }
    rulebook.querySelectorAll('[data-landmark]').forEach(btn => {
      const done = discovered.has(btn.dataset.landmark);
      btn.classList.toggle('found', done);
      btn.querySelector('.rule-state').textContent = done ? '✓' : '?';
      btn.querySelector('.rule-name').textContent = done ? SAFETY_GUIDE[btn.dataset.landmark].title : 'Not found yet';
    });
    if (pulse) {
      $('.hud-title').classList.remove('pulse'); void $('.hud-title').offsetWidth; $('.hud-title').classList.add('pulse');
    }
  }
  // Rulebook: a keyboard-friendly list of all landmarks, grouped by island.
  rulebook.innerHTML = Object.entries(ISLANDS).map(([islandId, info]) => `
    <li class="rule-group"><span class="rule-island"><i style="background:${info.color}"></i>${info.name}</span>
      <ul>${ordered.filter(o => SAFETY_GUIDE[o.userData.id].islandId === islandId).map(o => `
        <li><button type="button" class="rule-item" data-landmark="${o.userData.id}">
          <span class="rule-state">?</span><span class="rule-name"></span></button></li>`).join('')}
      </ul></li>`).join('');
  rulebook.addEventListener('click', event => {
    const id = event.target.closest('[data-landmark]')?.dataset.landmark;
    const item = interactives.find(o => o.userData.id === id);
    if (item) { if (innerWidth <= 720) setRulebook(false); openLandmark(item); }
  });
  const rulebookToggle = $('#rulebook-toggle');
  rulebookToggle.addEventListener('click', () => {
    const expanded = rulebookToggle.getAttribute('aria-expanded') === 'true';
    setRulebook(!expanded);
  });
  function setRulebook(open) {
    rulebookToggle.setAttribute('aria-expanded', String(open));
    rulebookToggle.textContent = open ? 'Hide Rulebook' : 'Open Rulebook';
    $('#rulebook').hidden = !open;
  }
  $('#reset-progress').addEventListener('click', () => {
    discovered.clear(); save(); renderProgress(); scheduleSync(); showToast('All clear! Start again and have fun!');
  });
  renderProgress();

  // ---------- Mini-game markers: glowing signs above the quiz mailbox and the Privacy Vault ----------
  // Added here at runtime from each landmark's world position; the island component files stay untouched.
  const gameHalos = [];
  const makeTexture = draw => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const haloTexture = makeTexture(g => {
    const grad = g.createRadialGradient(128, 64, 4, 128, 64, 64);
    grad.addColorStop(0, 'rgba(255,226,140,.95)'); grad.addColorStop(1, 'rgba(255,226,140,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 256, 128);
  });
  // A little padlock drawn with shapes, so it looks the same on every device.
  const drawLock = (g, x, y) => {
    g.strokeStyle = '#7a4a12'; g.lineWidth = 7; g.beginPath(); g.arc(x, y - 6, 12, Math.PI, 0); g.stroke();
    g.fillStyle = '#7a4a12'; g.beginPath(); g.roundRect(x - 18, y - 6, 36, 28, 6); g.fill();
    g.fillStyle = '#ffd772'; g.beginPath(); g.arc(x, y + 6, 4.5, 0, Math.PI * 2); g.fill();
  };
  function addGameMarker(item, label, { phase = 0, lock = false } = {}) {
    if (!item) return;
    const signTexture = makeTexture(g => {
      g.fillStyle = '#e0922c'; g.beginPath(); g.roundRect(14, 18, 228, 84, 42); g.fill();
      g.fillStyle = '#ffd772'; g.beginPath(); g.roundRect(14, 12, 228, 84, 42); g.fill();
      g.strokeStyle = '#fffaf0'; g.lineWidth = 6; g.beginPath(); g.roundRect(20, 18, 216, 72, 36); g.stroke();
      g.fillStyle = '#7a4a12'; g.textAlign = 'center'; g.textBaseline = 'middle';
      // Shrink long labels (e.g. with an emoji) so they always fit inside the sign.
      const room = lock ? 160 : 196;
      let size = 50;
      do { g.font = `900 ${size}px Nunito, "Segoe UI", "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; size -= 2; } while (g.measureText(label).width > room && size > 24);
      if (lock) { drawLock(g, 62, 54); g.fillStyle = '#7a4a12'; g.fillText(label, 150, 56); } else g.fillText(label, 128, 56);
    });
    const box = new THREE.Box3().setFromObject(item);
    const marker = new THREE.Group(); marker.name = `game-marker-${item.userData.id}`;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true }));
    halo.scale.set(3.4, 1.7, 1); halo.userData.phase = phase;
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture, depthWrite: false }));
    sign.scale.set(1.7, .85, 1);
    for (const sprite of [halo, sign]) { sprite.userData.landmarkRef = item; marker.add(sprite); }
    // Sits above the "?" bubble so both stay readable.
    marker.position.set((box.min.x + box.max.x) / 2, box.max.y + 1.9, (box.min.z + box.max.z) / 2);
    marker.userData = { baseY: marker.position.y, phase: 1.3 + phase };
    markers.add(marker); gameHalos.push(halo);
  }
  addGameMarker(interactives.find(o => o.userData.id === QUIZ_LANDMARK_ID), '! Quiz');
  addGameMarker(interactives.find(o => o.userData.id === SORTER_LANDMARK_ID), 'Sort!', { phase: 1.6, lock: true });
  addGameMarker(interactives.find(o => o.userData.id === FACTCHECK_LANDMARK_ID), '🔍 Check!', { phase: .8 });
  addGameMarker(interactives.find(o => o.userData.id === POSTCHECK_LANDMARK_ID), '🚦 Post?', { phase: 2.4 });
  // Digital Rights games: the landmarks are found by the gameSlot their island files reserve,
  // so the signs follow the Web Filter Dome and Citation Library wherever the islands move.
  const bySlot = slot => interactives.find(o => o.userData.gameSlot === slot) ?? null;
  const filterLandmark = bySlot(FILTER_GAME_SLOT), copycatLandmark = bySlot(COPYCAT_GAME_SLOT);
  if (!filterLandmark || !copycatLandmark) console.warn('Digital Rights game landmark not found.', { filterLandmark, copycatLandmark });
  addGameMarker(filterLandmark, '🛡️ Filter!', { phase: 3.1 });
  addGameMarker(copycatLandmark, '©️ Spot!', { phase: .4 });
  // Digital Wellbeing games: read the live Wellbeing interactives (id first, then the landmark name),
  // so the signs sit over the Posture Chair and Friends Campfire wherever the island data puts them.
  const wellbeingLandmark = (id, name) => wellbeing.interactives.find(o => o.userData.id === id)
    ?? wellbeing.interactives.find(o => o.userData.name === name)
    ?? interactives.find(o => o.userData.id === id) ?? null;
  const postureLandmark = wellbeingLandmark(POSTURE_LANDMARK_ID, POSTURE_LANDMARK_NAME);
  const detoxLandmark = wellbeingLandmark(DETOX_LANDMARK_ID, DETOX_LANDMARK_NAME);
  if (!postureLandmark || !detoxLandmark) console.warn('Digital Wellbeing game landmark not found.', { postureLandmark, detoxLandmark });
  addGameMarker(postureLandmark, '🪑 Fix!', { phase: 1.9 });
  addGameMarker(detoxLandmark, '🌿 Detox!', { phase: 2.7 });

  let toastTimer = 0;
  function showToast(text, celebrate = false) {
    const toast = $('#toast'); toast.textContent = text;
    toast.classList.toggle('celebrate', celebrate); toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), celebrate ? 4200 : 2600);
  }

  // ---------- 🎓 Excellent Digital Citizen Certificate (app/certificate.js) ----------
  // Unlocked by 12/12 badges + 62/62 rules; the 🎓 Certificate button sits next to the player card.
  initCertificate({ button: $('#certificate-button') });
  const refreshCertificate = () => setCertificateUnlocked(isMissionComplete());

  // ---------- Digital Citizen Badge Book (12 slots, saved in this browser) ----------
  const badges = createBadgeSystem({
    root: $('#badge-book'), button: $('#badge-button'), toast: showToast,
    onChange: () => { scheduleSync(); checkMissionComplete(); }, // a new badge or badge step goes to the cloud save
    // Badge Book "Get it!": open the certificate (it also needs all 62 rules, else a friendly toast).
    onCertificate: () => { refreshCertificate(); badges.close(); openCertificate(); }
  });
  function openBadgeBook() {
    if (dialogue.isOpen) dialogue.close();
    for (const game of miniGames) if (game.isOpen) game.close();
    if (stranger.isOpen) stranger.close();
    if (gamer.isOpen) gamer.close();
    if (witch.isOpen) witch.close();
    if (zombie.isOpen) zombie.close();
    badges.open();
  }
  $('#badge-button').addEventListener('click', () => (badges.isOpen ? badges.close() : openBadgeBook()));
  // Cloud restore (returning player) or Switch Player: re-read the saved rules and badges and refresh the HUD at once.
  // A restore is not a "mission complete" moment: only real play (reading a rule, winning a badge) can trigger it.
  addEventListener('cloudProgressLoaded', () => {
    restoring = true;
    try { loadDiscovered(); renderProgress(true); badges.reload(); } finally { restoring = false; }
    wasComplete = isMissionComplete();
    refreshCertificate(); // a returning player who already finished gets the 🎓 button back at once
  });
  // Login / Switch Player / new nickname: the certificate belongs to the player who is playing.
  addEventListener('playerProfileReady', () => refreshCertificate());
  addEventListener('playerProfileChanged', () => refreshCertificate());
  setTimeout(refreshCertificate, 0);

  // ---------- 🎉 Mission Complete: 12/12 badges + 62/62 rules ----------
  // The first time both are full: force a cloud sync (no 2 s wait), play a fanfare and open the
  // Leaderboard with a celebration banner. Saved per player in localStorage, so a reload never repeats it.
  const MISSION_KEY = 'island-kingdom:mission-complete:v1';
  const missionPlayer = () => String(getPlayerProfile()?.nickname ?? '').trim().toLowerCase() || '_guest';
  const readMission = () => { try { const v = JSON.parse(localStorage.getItem(MISSION_KEY) ?? '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  const isMissionComplete = () => discovered.size >= TOTAL_RULES && badges.count() >= badges.total;
  let restoring = false, wasComplete = isMissionComplete();
  function checkMissionComplete() {
    if (restoring) return;
    const now = isMissionComplete(), before = wasComplete;
    wasComplete = now;
    refreshCertificate();
    if (!now || before) return;
    const done = readMission(), who = missionPlayer();
    if (done[who]) return;
    done[who] = Date.now();
    try { localStorage.setItem(MISSION_KEY, JSON.stringify(done)); } catch { /* ignore */ }
    // Forced sync right now. If an older save is still on its way, send once more after it,
    // so the sheet surely gets the perfect score before the board loads.
    const saved = (async () => { let ok = await syncNow(); if (syncPending()) ok = await syncNow(); return ok; })();
    window.dispatchEvent(new CustomEvent('missionComplete', { detail: { player: who } }));
    // Wait a moment so the last badge / rule toast and chime can play first.
    setTimeout(() => {
      if (card.isOpen) card.close();
      if (badges.isOpen) badges.close();
      if (dialogue.isOpen) dialogue.close();
      for (const game of miniGames) if (game.isOpen) game.close();
      sfx.fanfare();
      // 🎓 View My Certificate in the banner, or closing this board, opens the certificate.
      showMissionComplete({ waitFor: saved, onCertificate: () => openCertificate() });
    }, 1600);
  }
  addEventListener('islandToast', event => showToast(event.detail?.text ?? '', Boolean(event.detail?.celebrate)));
  // Let Pip the owl guide fly the camera and read the player's progress.
  connectAnimalGuide({ goToView, badges, discoveredCount: () => discovered.size, totalRules: TOTAL_RULES });

  // ---------- Guide card & dialogue ----------
  let talkingNPC = null;
  const dialogue = createDialogueUI($('#dialogue'));
  const card = createGuideCard($('#guide'), {
    onClose: () => { selected = null; refreshMaterials(); },
    // A new rule counts only here: after 5 s of reading + a passing reflection (guideCard.js).
    onRead: id => markRuleRead(id),
    onNext: () => {
      const next = ordered.find(o => !discovered.has(o.userData.id));
      if (next) openLandmark(next);
    },
    onQuiz: () => openQuiz(),
    onSorter: () => openSorter(),
    onNews: () => openNewsGame(),
    onPost: () => openPostGame(),
    onFilter: () => openFilterGame(),
    onCopycat: () => openCopycatGame(),
    onPosture: () => openPostureGame(),
    onDetox: () => openDetoxGame()
  });
  const sorter = createPrivacyGame($('#sorter'), { onBadge: () => badges.unlock('privacy_sorter') });
  const quiz = createMiniGame($('#quiz'), { onBadge: () => badges.unlock('cyber_quiz') });
  const newsGame = createFactCheckGame($('#news-game'), { onBadge: () => badges.unlock('social_factcheck') });
  const postGame = createPostCheckGame($('#post-game'), { onBadge: () => badges.unlock('social_poster') });
  const filterGame = createWebFilterGame($('#filter-game'), { onBadge: () => badges.unlock('rights_filter') });
  const copycatGame = createCopycatGame($('#copycat-game'), { onBadge: () => badges.unlock('rights_copyright') });
  const postureGame = createPostureFixerGame($('#posture-game'), { onBadge: () => badges.unlock('wellbeing_body') });
  const detoxGame = createDetoxMatchGame($('#detox-game'), { onBadge: () => badges.unlock('wellbeing_detox') });
  const miniGames = [quiz, sorter, newsGame, postGame, filterGame, copycatGame, postureGame, detoxGame];
  // Opens one mini-game window and closes everything else that is open.
  function openGame(game) {
    if (dialogue.isOpen) dialogue.close();
    if (card.isOpen) card.close();
    for (const other of miniGames) if (other !== game && other.isOpen) other.close();
    game.open();
  }
  const openQuiz = () => openGame(quiz);
  const openSorter = () => openGame(sorter);
  const openNewsGame = () => openGame(newsGame);
  const openPostGame = () => openGame(postGame);
  const openFilterGame = () => openGame(filterGame);
  const openCopycatGame = () => openGame(copycatGame);
  const openPostureGame = () => openGame(postureGame);
  const openDetoxGame = () => openGame(detoxGame);

  function openLandmark(item) {
    if (dialogue.isOpen) dialogue.close();
    if (stranger.isOpen) stranger.close();
    if (gamer.isOpen) gamer.close();
    if (witch.isOpen) witch.close();
    if (zombie.isOpen) zombie.close();
    const id = item.userData.id, isNew = !discovered.has(id);
    selected = item; refreshMaterials();
    // Not counted yet: the card runs the 5 s reading countdown + reflection, then calls markRuleRead.
    sfx.discover(isNew);
    const remaining = TOTAL_RULES - discovered.size;
    card.show(item, { isNew, remaining, quiz: id === QUIZ_LANDMARK_ID, sorter: id === SORTER_LANDMARK_ID,
      news: id === FACTCHECK_LANDMARK_ID, post: id === POSTCHECK_LANDMARK_ID,
      filter: item === filterLandmark, copycat: item === copycatLandmark,
      posture: item === postureLandmark, detox: item === detoxLandmark });
    const box = new THREE.Box3().setFromObject(item), mid = box.getCenter(new THREE.Vector3());
    focusOn(new THREE.Vector3(mid.x, 0, mid.z), 21, Math.min(1.5, box.max.y * .4));
    if (isNew) showToast('📖 New rule! Read it carefully, then share how you feel.');
  }

  // Called by the rule card once a new rule is really read. Returns the rules still left.
  function markRuleRead(id) {
    if (!discovered.has(id)) {
      discovered.add(id); save(); scheduleSync(); // +10 pts, background cloud sync
      renderProgress(true);
      if (discovered.size >= TOTAL_RULES) showToast(`You found all ${TOTAL_RULES} rules! You are a Cyber Safety Champion!`, true);
      else showToast(`✅ +10 pts! Rule ${discovered.size} / ${TOTAL_RULES}`);
      checkMissionComplete();
    }
    return TOTAL_RULES - discovered.size;
  }

  function talkTo(npc) {
    if (card.isOpen) card.close();
    if (stranger.isOpen) stranger.close();
    if (gamer.isOpen) gamer.close();
    if (witch.isOpen) witch.close();
    if (zombie.isOpen) zombie.close();
    if (talkingNPC && talkingNPC !== npc) npcManager.stopTalking(talkingNPC);
    talkingNPC = npc; npcManager.startTalking(npc);
    focusOn(npc.root.position, 13, .9);
    const ctx = npcManager.dialogueContext(npc, { found: discovered.size, total: TOTAL_RULES });
    dialogue.open({
      name: npc.profile.name, color: npc.profile.color, lines: npc.profile.lines(ctx),
      onClose: () => { npcManager.stopTalking(npc); if (talkingNPC === npc) talkingNPC = null; }
    });
  }

  // ---------- Mysterious Stranger event ----------
  const stranger = createStrangerSystem(navGraph, $('#stranger'), {
    onOpen: position => focusOn(position, 13, .9),
    // A safe ending (trap blocked, or a safe chat finished) counts toward the Stranger Blocker Badge.
    onResult: result => {
      if (result.tone === 'good') { sfx.success(); badges.addProgress('stranger_blocker'); }
      else if (result.tone === 'trap') sfx.oops(); else sfx.pop();
    }
  });
  scene.add(stranger.group);
  function talkToStranger() {
    if (!stranger.current || stranger.current.state !== 'walking') return;
    if (dialogue.isOpen) dialogue.close();
    if (card.isOpen) card.close();
    if (gamer.isOpen) gamer.close();
    if (witch.isOpen) witch.close();
    if (zombie.isOpen) zombie.close();
    stranger.talk();
  }

  // ---------- The Glitchy Gamer event (runs on its own, next to the Stranger) ----------
  const gamer = createGlitchyGamerSystem(navGraph, $('#gamer'), {
    onOpen: position => focusOn(position, 13, .9),
    // A safe choice counts toward the Fair Play Badge (2 needed). Shows the progress in the chat.
    onResult: ({ safe, tone }) => {
      if (tone === 'oops') sfx.oops(); else if (!safe) sfx.pop(); else sfx.success();
      if (!safe) return '';
      const wasUnlocked = badges.isUnlocked('social_gamer');
      const n = badges.addProgress('social_gamer');
      return wasUnlocked ? '' : `<p class="gamer-progress">🎮 Fair Play Badge: <b>${n} / 2</b>${n >= 2 ? ' 🎉 Unlocked!' : ''}</p>`;
    }
  });
  scene.add(gamer.group);
  function talkToGamer() {
    if (!gamer.current || gamer.current.state !== 'walking') return;
    if (dialogue.isOpen) dialogue.close();
    if (card.isOpen) card.close();
    if (stranger.isOpen) stranger.close();
    if (witch.isOpen) witch.close();
    if (zombie.isOpen) zombie.close();
    gamer.talk();
  }

  // ---------- The Rude Witch event (3rd walker: fix mean words -> Kind Princess) ----------
  const witch = createRudeWitchSystem(navGraph, $('#witch'), {
    // Aim a little in front of her so she stays above the taller chat box while she turns into a princess.
    onOpen: position => {
      const toCamera = camera.position.clone().sub(controls.target).setY(0);
      if (toCamera.lengthSq() > 1e-6) toCamera.normalize();
      focusOn(position.clone().addScaledVector(toCamera, 2.6), 14, .9);
    },
    // A right pick counts toward the Kind Speech Badge (2 needed). Shows the progress in the chat.
    onResult: ({ right }) => {
      if (!right) { sfx.oops(); return ''; }
      sfx.success(); sfx.fanfare(.35); // helped her, and she turns into the Kind Princess
      const wasUnlocked = badges.isUnlocked('rights_kind_speech');
      const n = badges.addProgress('rights_kind_speech');
      return wasUnlocked ? '' : `<p class="witch-progress">👑 Kind Speech Badge: <b>${n} / 2</b>${n >= 2 ? ' 🎉 Unlocked!' : ''}</p>`;
    }
  });
  scene.add(witch.group);
  function talkToWitch() {
    if (!witch.current || witch.current.state !== 'walking') return;
    if (dialogue.isOpen) dialogue.close();
    if (card.isOpen) card.close();
    if (stranger.isOpen) stranger.close();
    if (gamer.isOpen) gamer.close();
    if (zombie.isOpen) zombie.close();
    witch.talk();
  }

  // ---------- The Screen Zombie event (4th walker: give a real-life item -> Sunny Kid) ----------
  const zombie = createScreenZombieSystem(navGraph, $('#zombie'), {
    // Aim a little in front of him so he stays above the chat box while he changes.
    onOpen: position => {
      const toCamera = camera.position.clone().sub(controls.target).setY(0);
      if (toCamera.lengthSq() > 1e-6) toCamera.normalize();
      focusOn(position.clone().addScaledVector(toCamera, 2.6), 14, .9);
    },
    // A right item counts toward the Wellbeing Master Badge (slot 12, 2 needed). Shows the progress in the chat.
    onResult: ({ right }) => {
      if (!right) { sfx.oops(); return ''; }
      sfx.success(); sfx.fanfare(.35); // helped him, and he turns into the Sunny Kid
      const wasUnlocked = badges.isUnlocked('wellbeing_master');
      const n = badges.addProgress('wellbeing_master');
      return wasUnlocked ? '' : `<p class="zombie-progress">☀️ Wellbeing Master Badge: <b>${n} / 2</b>${n >= 2 ? ' 🎉 Unlocked!' : ''}</p>`;
    }
  });
  scene.add(zombie.group);
  function talkToZombie() {
    if (!zombie.current || zombie.current.state !== 'walking') return;
    if (dialogue.isOpen) dialogue.close();
    if (card.isOpen) card.close();
    if (stranger.isOpen) stranger.close();
    if (gamer.isOpen) gamer.close();
    if (witch.isOpen) witch.close();
    zombie.talk();
  }

  addEventListener('keydown', event => {
    if (event.key === 'Escape') { if (badges.isOpen) badges.close(); else if (zombie.isOpen) zombie.close(); else if (witch.isOpen) witch.close(); else if (gamer.isOpen) gamer.close(); else if (stranger.isOpen) stranger.close(); else if (filterGame.isOpen) filterGame.close(); else if (copycatGame.isOpen) copycatGame.close(); else if (postureGame.isOpen) postureGame.close(); else if (detoxGame.isOpen) detoxGame.close(); else if (newsGame.isOpen) newsGame.close(); else if (postGame.isOpen) postGame.close(); else if (sorter.isOpen) sorter.close(); else if (quiz.isOpen) quiz.close(); else if (dialogue.isOpen) dialogue.close(); else if (card.isOpen) card.close(); }
  });

  // ---------- Picking: hover & click ----------
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  const pickables = [group, npcManager.group, stranger.group, gamer.group, witch.group, zombie.group, markers, water];
  function pick(clientX, clientY) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.set((clientX - r.left) / r.width * 2 - 1, -(clientY - r.top) / r.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    for (const hit of raycaster.intersectObjects(pickables, true)) {
      if (hit.object.isSprite && !hit.object.visible) continue;
      if (stranger.isPart(hit.object)) { if (stranger.owns(hit.object)) return { stranger: true }; continue; }
      if (gamer.isPart(hit.object)) { if (gamer.owns(hit.object)) return { gamer: true }; continue; }
      if (witch.isPart(hit.object)) { if (witch.owns(hit.object)) return { witch: true }; continue; }
      if (zombie.isPart(hit.object)) { if (zombie.owns(hit.object)) return { zombie: true }; continue; }
      const npc = npcManager.findByObject(hit.object);
      if (npc) return { npc };
      if (hit.object.userData.landmarkRef) return { landmark: hit.object.userData.landmarkRef };
      let o = hit.object; while (o && !o.userData.interactive) o = o.parent;
      return o ? { landmark: o } : null; // First solid hit wins, so terrain occludes hidden objects.
    }
    return null;
  }

  let hoverPoint = null, down = null;
  renderer.domElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hoverPoint = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerleave', () => { hoverPoint = null; applyHover(null); });
  renderer.domElement.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointercancel', () => { down = null; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (e.button !== 0 || !down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if (moved > 6) return;
    const result = pick(e.clientX, e.clientY);
    if (result && !result.landmark) sfx.pop(); // talking to someone (rule cards play their own ding-dong)
    if (result?.stranger) talkToStranger();
    else if (result?.gamer) talkToGamer();
    else if (result?.witch) talkToWitch();
    else if (result?.zombie) talkToZombie();
    else if (result?.npc) talkTo(result.npc);
    else if (result?.landmark) openLandmark(result.landmark);
  });
  function applyHover(result) {
    const npc = result?.npc ?? null, landmark = result?.landmark ?? null;
    npcManager.setHovered(npc);
    stranger.setHovered(Boolean(result?.stranger));
    gamer.setHovered(Boolean(result?.gamer));
    witch.setHovered(Boolean(result?.witch));
    zombie.setHovered(Boolean(result?.zombie));
    if (landmark !== hoveredLandmark) { hoveredLandmark = landmark; refreshMaterials(); }
    renderer.domElement.style.cursor = npc || landmark || result?.stranger || result?.gamer || result?.witch || result?.zombie ? 'pointer' : '';
  }

  // ---------- Resize & loop ----------
  function resize() {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  }
  addEventListener('resize', resize);

  const animationClock = new THREE.Clock();
  let hoverTimer = 0, elapsed = 0;
  renderer.setAnimationLoop(() => {
    const realDt = animationClock.getDelta(), dt = Math.min(realDt, .1); elapsed += dt;
    if (tween) {
      // Camera moves use real time so they finish on schedule even on slow devices.
      tween.t = Math.min(1, tween.t + realDt / tween.duration);
      const k = ease(tween.t);
      controls.target.lerpVectors(tween.fromTarget, tween.toTarget, k);
      camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
      if (tween.t >= 1) tween = null;
    }
    npcManager.update(dt, camera);
    stranger.update(dt, camera);
    gamer.setNight(night); gamer.update(dt, camera);
    witch.setNight(night); witch.update(dt, camera);
    zombie.setNight(night); zombie.update(dt, camera);
    for (const sprite of markers.children) {
      sprite.position.y = sprite.userData.baseY + Math.sin(elapsed * 2.2 + sprite.userData.phase) * .15;
    }
    for (const halo of gameHalos) {
      const pulse = .5 + .5 * Math.sin(elapsed * 3 + halo.userData.phase);
      halo.material.opacity = (.35 + pulse * .45) * (.6 + night * .4);
      halo.scale.set(3.2 + pulse * .5, 1.6 + pulse * .25, 1);
    }
    hoverTimer += dt;
    if (hoverPoint && hoverTimer > .05) { hoverTimer = 0; applyHover(pick(hoverPoint.x, hoverPoint.y)); }
    controls.update();
    renderer.render(scene, camera);
  });

  status.hidden = true;
  document.body.classList.add('ready');
  // Small test hook for automated checks; harmless for players.
  window.__islandApp = { wellbeing, rights, navGraph, islands, camera, controls, npcManager, interactives, navOverlay, openLandmark, talkTo, discovered, pick, quiz, openQuiz, sorter, openSorter, newsGame, openNewsGame, postGame, openPostGame, filterGame, openFilterGame, copycatGame, openCopycatGame, filterLandmark, copycatLandmark, postureGame, openPostureGame, detoxGame, openDetoxGame, postureLandmark, detoxLandmark, stranger, talkToStranger, gamer, talkToGamer, witch, talkToWitch, zombie, talkToZombie, badges, openBadgeBook, sfx, audioState };
  addEventListener('pagehide', () => {
    renderer.setAnimationLoop(null); removeEventListener('resize', resize); controls.dispose();
    disposeObject(scene); renderer.dispose();
  }, { once: true });
}
