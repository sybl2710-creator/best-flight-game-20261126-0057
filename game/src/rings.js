import * as THREE from 'three';
import { CONFIG } from './config.js';

export function buildRings(scene) {
  // 8 scenic rings over the island and bay
  const ringPositions = [
    new THREE.Vector3(0, 60, 600),
    new THREE.Vector3(200, 100, 1100),
    new THREE.Vector3(600, 140, 1400),
    new THREE.Vector3(1000, 160, 900),
    new THREE.Vector3(800, 180, 200),
    new THREE.Vector3(400, 140, -400),
    new THREE.Vector3(-300, 120, -500),
    new THREE.Vector3(-600, 80, 100)
  ];

  const ringsData = [];
  const ringGroup = new THREE.Group();

  const cyanMat = new THREE.MeshBasicMaterial({ color: CONFIG.colors.ringCyan, wireframe: false });
  const goldMat = new THREE.MeshBasicMaterial({ color: CONFIG.colors.ringGold, wireframe: false });

  const torusGeo = new THREE.TorusGeometry(20, 2.0, 16, 32);

  ringPositions.forEach((pos, idx) => {
    const mesh = new THREE.Mesh(torusGeo, idx === 0 ? goldMat : cyanMat);
    mesh.position.copy(pos);
    mesh.rotation.y = idx * 0.4;
    ringGroup.add(mesh);

    ringsData.push({
      mesh,
      pos,
      passed: false
    });
  });

  scene.add(ringGroup);

  return {
    rings: ringsData,
    currentIndex: 0,
    check(planePos) {
      if (this.currentIndex >= ringsData.length) return false;
      const target = ringsData[this.currentIndex];
      const dist = planePos.distanceTo(target.pos);
      if (dist < 28) {
        target.passed = true;
        target.mesh.material = new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.3 });
        this.currentIndex++;
        if (this.currentIndex < ringsData.length) {
          ringsData[this.currentIndex].mesh.material = goldMat;
        }
        return true;
      }
      return false;
    },
    reset() {
      this.currentIndex = 0;
      ringsData.forEach((r, idx) => {
        r.passed = false;
        r.mesh.material = idx === 0 ? goldMat : cyanMat;
      });
    }
  };
}
