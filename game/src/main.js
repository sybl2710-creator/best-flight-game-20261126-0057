import * as THREE from 'three';
import { CONFIG } from './config.js';
import { createRNG } from './random.js';
import { buildTerrain } from './terrain.js';
import { buildPlane, updatePlaneVisuals } from './plane.js';
import { createInitialFlightState, updateFlight } from './flight.js';
import { buildRings } from './rings.js';
import { initAudio, setEngine, playChime, playCrash, playLand, toggleMute } from './audio.js';
import { input, initInput } from './input.js';
import { updateHUD } from './hud.js';
import { parseShotParams, setupShotMode, updateAutopilot } from './shots.js';

try {
  const container = document.getElementById('canvas-container');
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.5, 10000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // Parse shot & seed
  const { shot, seed } = parseShotParams();
  const rng = createRNG(seed);

  // Build World
  buildTerrain(scene, rng);
  const plane = buildPlane();
  scene.add(plane);
  const rings = buildRings(scene);

  const flightState = createInitialFlightState();
  setupShotMode(shot, flightState, input, rings);

  // Terrain height function for collision / surface
  function terrainHeight(x, z) {
    let nx = x * 0.001;
    let nz = z * 0.001;
    let h = Math.sin(nx * 3) * Math.cos(nz * 3) * 120;
    h += Math.sin(nx * 7 + 1.5) * Math.cos(nz * 7 - 1.2) * 50;
    h += Math.sin(nx * 15) * Math.cos(nz * 15) * 15;
    const dist = Math.sqrt(x * x + z * z);
    const maxDist = 3000 * 0.45;
    if (dist > maxDist) {
      const factor = Math.max(0, 1 - (dist - maxDist) / 300);
      h *= factor;
      if (factor <= 0) h = -10;
    } else {
      const dx = Math.max(Math.abs(x) - 40, 0);
      const dz = Math.max(Math.abs(z - CONFIG.runway.z) - 320, 0);
      const d = Math.hypot(dx, dz);
      if (d < 150) {
        const w = 1 - d / 150;
        h = h * (1 - w) + 1.5 * w;
      }
    }
    return h;
  }

  // Prestage step for shot=play
  if (shot === 'play') {
    for (let step = 0; step < 720; step++) {
      const pdt = 1 / 60;
      updateAutopilot(flightState, rings, pdt);
      updateFlight(flightState, input, pdt, terrainHeight);
      if (rings.currentIndex < rings.rings.length) {
        const targetPos = rings.rings[rings.currentIndex].pos;
        if (flightState.pos.distanceTo(targetPos) <= 150) {
          break;
        }
      }
      if (rings.check(flightState.pos)) {
        flightState.score += 250;
      }
    }
  }

  if (shot === 'end') {
    flightState.landed = true;
    rings.currentIndex = rings.rings.length;
    const bannerEl = document.getElementById('mission-banner');
    if (bannerEl) {
      bannerEl.classList.remove('hidden');
    }
  }

  // Game States
  let gameState = shot ? 'FLYING' : 'TITLE'; // TITLE, FLYING, PAUSED, END
  let cockpitView = false;

  const titleOverlay = document.getElementById('title-overlay');
  const pauseOverlay = document.getElementById('pause-overlay');
  const endOverlay = document.getElementById('end-overlay');
  const startBtn = document.getElementById('start-btn');
  const resumeBtn = document.getElementById('resume-btn');
  const restartBtn = document.getElementById('restart-btn');

  function startGame() {
    initAudio();
    gameState = 'FLYING';
    titleOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
  }

  function pauseGame() {
    if (gameState === 'FLYING') {
      gameState = 'PAUSED';
      pauseOverlay.classList.remove('hidden');
    } else if (gameState === 'PAUSED') {
      gameState = 'FLYING';
      pauseOverlay.classList.add('hidden');
    }
  }

  function restartGame() {
    Object.assign(flightState, createInitialFlightState());
    rings.reset();
    gameState = 'FLYING';
    titleOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
  }

  initInput(
    renderer.domElement,
    () => { if (gameState === 'TITLE') startGame(); },
    pauseGame,
    restartGame,
    () => toggleMute(),
    () => { cockpitView = !cockpitView; }
  );

  if (startBtn) startBtn.onclick = startGame;
  if (resumeBtn) resumeBtn.onclick = pauseGame;
  if (restartBtn) restartBtn.onclick = restartGame;

  // In shot mode, start immediately without click
  if (shot) {
    startGame();
  }

  let clock = new THREE.Clock();
  let frameCount = 0;

  function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.1);

    if (gameState === 'FLYING') {
      if (shot === 'play') {
        updateAutopilot(flightState, rings, dt);
      }
      updateFlight(flightState, input, dt, terrainHeight);
      updatePlaneVisuals(plane, flightState, dt);

      // Check rings
      if (rings.check(flightState.pos)) {
        playChime();
        flightState.score += 250;
      }

      setEngine(flightState.throttle, flightState.speed);

      // Check crash / land
      if (flightState.crashed) {
        playCrash();
        gameState = 'END';
        document.getElementById('end-title').innerText = 'CRASHED';
        document.getElementById('end-score-display').innerText = `Final Score: ${flightState.score}`;
        endOverlay.classList.remove('hidden');
      } else if (flightState.landed) {
        playLand();
        gameState = 'END';
        flightState.score += Math.round(flightState.fuel * 10) + 1000;
        document.getElementById('end-title').innerText = 'MISSION COMPLETE';
        document.getElementById('end-score-display').innerText = `Final Score: ${flightState.score}`;
        if (!shot) {
          endOverlay.classList.remove('hidden');
        } else {
          rings.currentIndex = rings.rings.length;
          const bannerEl = document.getElementById('mission-banner');
          if (bannerEl) {
            bannerEl.classList.remove('hidden');
          }
        }
      }
    }

    if (shot === 'end' || (flightState.landed && shot)) {
      const bannerEl = document.getElementById('mission-banner');
      if (bannerEl) {
        bannerEl.classList.remove('hidden');
      }
    }

    // Update plane mesh transform
    plane.position.copy(flightState.pos);
    plane.rotation.set(0, 0, 0, 'YXZ');
    plane.rotation.y = flightState.yaw;
    plane.rotation.x = -flightState.pitch;
    plane.rotation.z = flightState.roll;

    // Camera follow
    if (cockpitView) {
      const camOffset = new THREE.Vector3(0, 1.2, 0.5);
      camOffset.applyQuaternion(plane.quaternion);
      camera.position.copy(plane.position).add(camOffset);
      const lookTarget = new THREE.Vector3(0, 1, 20).applyQuaternion(plane.quaternion).add(plane.position);
      camera.lookAt(lookTarget);
    } else {
      // Chase cam
      const offset = new THREE.Vector3(0, 4, -18);
      offset.applyQuaternion(plane.quaternion);
      camera.position.copy(plane.position).add(offset);
      const lookAtTarget = plane.position.clone().add(new THREE.Vector3(0, 1, 5));
      camera.lookAt(lookAtTarget);
    }

    updateHUD(flightState, rings.currentIndex, rings.rings.length);

    renderer.render(scene, camera);

    // Shot readiness check for screenshot automation
    frameCount++;
    if (shot && frameCount >= 30) {
      window.__shotReady = true;
    }
  }

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

} catch (err) {
  console.error('Game initialization error:', err);
  window.__shotError = err.message || String(err);
}
