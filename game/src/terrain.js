import * as THREE from 'three';
import { CONFIG } from './config.js';
import { range } from './random.js';

export function buildTerrain(scene, rng) {
  // Fog and sky color
  scene.background = new THREE.Color(CONFIG.colors.sky);
  scene.fog = new THREE.FogExp2(CONFIG.colors.horizon, 0.00035);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.7);
  hemiLight.position.set(0, 500, 0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfff8e7, 1.2);
  dirLight.position.set(300, 600, 400);
  dirLight.castShadow = true;
  dirLight.shadow.camera.top = 1000;
  dirLight.shadow.camera.bottom = -1000;
  dirLight.shadow.camera.left = -1000;
  dirLight.shadow.camera.right = 1000;
  dirLight.shadow.camera.near = 100;
  dirLight.shadow.camera.far = 2000;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  scene.add(dirLight);

  // Sea
  const seaGeo = new THREE.PlaneGeometry(8000, 8000, 32, 32);
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0x2a7ab8,
    roughness: 0.35,
    metalness: 0.25
  });
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = CONFIG.seaLevel;
  sea.receiveShadow = true;
  scene.add(sea);

  // Island Heightfield
  const size = 3000;
  const segments = 128;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segments, segments);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = [];
  const colorObj = new THREE.Color();

  const cSand = new THREE.Color(CONFIG.colors.sand);
  const cGrass = new THREE.Color(CONFIG.colors.grass);
  const cForest = new THREE.Color(CONFIG.colors.forest);
  const cRock = new THREE.Color(CONFIG.colors.rock);

  // Simple pseudo-perlin / harmonic noise for island
  function noise(x, z) {
    let nx = x * 0.001;
    let nz = z * 0.001;
    let h = Math.sin(nx * 3) * Math.cos(nz * 3) * 120;
    h += Math.sin(nx * 7 + 1.5) * Math.cos(nz * 7 - 1.2) * 50;
    h += Math.sin(nx * 15) * Math.cos(nz * 15) * 15;
    // Island mask: distance from center
    const dist = Math.sqrt(x * x + z * z);
    const maxDist = size * 0.45;
    if (dist > maxDist) {
      const factor = Math.max(0, 1 - (dist - maxDist) / 300);
      h *= factor;
      if (factor <= 0) h = -10; // underwater edge
    } else {
      // Flatten near runway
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

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = noise(x, z);
    pos.setY(i, h);

    // Color based on height and slope
    if (h < 3) {
      colorObj.copy(cSand);
    } else if (h < 60) {
      // Mix grass and forest using hash
      const f = Math.sin(x * 0.02) * Math.cos(z * 0.02);
      if (f > 0.3) {
        colorObj.copy(cForest);
      } else {
        colorObj.copy(cGrass);
      }
    } else {
      colorObj.copy(cRock);
    }
    colors.push(colorObj.r, colorObj.g, colorObj.b);
  }

  terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.1,
    flatShading: true
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  terrain.castShadow = true;
  scene.add(terrain);

  // Runway
  const rwConfig = CONFIG.runway;
  const rwGeo = new THREE.BoxGeometry(rwConfig.width, 0.4, rwConfig.length);
  const rwMat = new THREE.MeshStandardMaterial({ color: CONFIG.colors.runway, roughness: 0.8 });
  const runway = new THREE.Mesh(rwGeo, rwMat);
  runway.position.set(rwConfig.x, rwConfig.y, rwConfig.z);
  runway.receiveShadow = true;
  scene.add(runway);

  // Runway stripes (center line dashes)
  const stripeMat = new THREE.MeshBasicMaterial({ color: CONFIG.colors.runwayWhite });
  for (let sz = -rwConfig.length / 2 + 30; sz < rwConfig.length / 2 - 30; sz += 40) {
    const stripeGeo = new THREE.PlaneGeometry(2, 15);
    stripeGeo.rotateX(-Math.PI / 2);
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.set(rwConfig.x, rwConfig.y + 0.25, rwConfig.z + sz);
    scene.add(stripe);
  }

  // Hangar near runway
  const hangarGeo = new THREE.BoxGeometry(40, 20, 60);
  const hangarMat = new THREE.MeshStandardMaterial({ color: 0xadb5bd, roughness: 0.6 });
  const hangar = new THREE.Mesh(hangarGeo, hangarMat);
  hangar.position.set(rwConfig.x - 60, 10, rwConfig.z);
  hangar.castShadow = true;
  hangar.receiveShadow = true;
  scene.add(hangar);

  // Houses near airfield
  const houseMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.7 });
  for (let i = 0; i < 4; i++) {
    const hGroup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 16), houseMat);
    body.position.y = 4;
    body.castShadow = true;
    hGroup.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(11, 6, 4), roofMat);
    roof.position.y = 11;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    hGroup.add(roof);

    const hx = rwConfig.x + 80 + (i % 2) * 25;
    const hz = rwConfig.z - 100 + Math.floor(i / 2) * 35;
    hGroup.position.set(hx, noise(hx, hz), hz);
    scene.add(hGroup);
  }

  // Scattered Low-poly Trees
  const treeLeafMat = new THREE.MeshStandardMaterial({ color: CONFIG.colors.forest, roughness: 0.8 });
  const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
  
  for (let i = 0; i < 200; i++) {
    const tx = range(rng, -1000, 1000);
    const tz = range(rng, -1000, 1000);
    const ty = noise(tx, tz);
    if (ty > 5 && ty < 120) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.2, 6, 5), treeTrunkMat);
      trunk.position.y = 3;
      trunk.castShadow = true;
      tree.add(trunk);
      const leaves = new THREE.Mesh(new THREE.ConeGeometry(5, 12, 5), treeLeafMat);
      leaves.position.y = 10;
      leaves.castShadow = true;
      tree.add(leaves);
      tree.position.set(tx, ty, tz);
      scene.add(tree);
    }
  }

  // Distant Clouds
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 30; i++) {
    const cloudGroup = new THREE.Group();
    const puffs = Math.floor(range(rng, 4, 8));
    for (let p = 0; p < puffs; p++) {
      const puffGeo = new THREE.SphereGeometry(range(rng, 40, 80), 7, 7);
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      puff.position.set(range(rng, -100, 100), range(rng, -10, 20), range(rng, -100, 100));
      cloudGroup.add(puff);
    }
    cloudGroup.position.set(range(rng, -2500, 2500), range(rng, 400, 800), range(rng, -2500, 2500));
    scene.add(cloudGroup);
  }

  return terrain;
}
