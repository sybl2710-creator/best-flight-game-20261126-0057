import * as THREE from 'three';
import { CONFIG } from './config.js';

export function buildPlane() {
  const planeGroup = new THREE.Group();

  const orangeMat = new THREE.MeshStandardMaterial({ color: CONFIG.colors.planeOrange, roughness: 0.4 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: CONFIG.colors.planeWhite, roughness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x88ccff, transparent: true, opacity: 0.6, roughness: 0.1, transmission: 0.9 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x212529, roughness: 0.8 });
  const redMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
  const greenMat = new THREE.MeshBasicMaterial({ color: 0x00ff00 });

  // Fuselage
  const fuselageGeo = new THREE.CylinderGeometry(1.2, 1.0, 9, 8);
  fuselageGeo.rotateX(Math.PI / 2);
  const fuselage = new THREE.Mesh(fuselageGeo, orangeMat);
  fuselage.castShadow = true;
  planeGroup.add(fuselage);

  // Nose cone
  const noseGeo = new THREE.ConeGeometry(1.2, 3, 8);
  noseGeo.rotateX(Math.PI / 2);
  const nose = new THREE.Mesh(noseGeo, whiteMat);
  nose.position.z = 5;
  nose.castShadow = true;
  planeGroup.add(nose);

  // Canopy
  const canopyGeo = new THREE.CapsuleGeometry(0.9, 2.5, 4, 8);
  canopyGeo.rotateX(Math.PI / 2);
  const canopy = new THREE.Mesh(canopyGeo, glassMat);
  canopy.position.set(0, 1.0, 0.5);
  planeGroup.add(canopy);

  // Main wings
  const wingGeo = new THREE.BoxGeometry(14, 0.25, 2.8);
  const wing = new THREE.Mesh(wingGeo, whiteMat);
  wing.position.set(0, 0, 0.5);
  wing.castShadow = true;
  planeGroup.add(wing);

  // Wing tips (orange)
  const tipGeo = new THREE.BoxGeometry(1.2, 0.3, 2.9);
  const leftTip = new THREE.Mesh(tipGeo, orangeMat);
  leftTip.position.set(-6.8, 0, 0.5);
  planeGroup.add(leftTip);
  const rightTip = new THREE.Mesh(tipGeo, orangeMat);
  rightTip.position.set(6.8, 0, 0.5);
  planeGroup.add(rightTip);

  // Nav lights
  const lightGeo = new THREE.SphereGeometry(0.2, 8, 8);
  const redLight = new THREE.Mesh(lightGeo, redMat);
  redLight.position.set(-7.2, 0, 0.5);
  planeGroup.add(redLight);
  const greenLight = new THREE.Mesh(lightGeo, greenMat);
  greenLight.position.set(7.2, 0, 0.5);
  planeGroup.add(greenLight);

  // Horizontal stabilizer (tail)
  const stabGeo = new THREE.BoxGeometry(4.5, 0.15, 1.5);
  const stab = new THREE.Mesh(stabGeo, orangeMat);
  stab.position.set(0, 0.8, -4.5);
  stab.castShadow = true;
  planeGroup.add(stab);

  // Vertical fin
  const finGeo = new THREE.BoxGeometry(0.15, 2.2, 2.0);
  const fin = new THREE.Mesh(finGeo, orangeMat);
  fin.position.set(0, 1.6, -4.5);
  fin.castShadow = true;
  planeGroup.add(fin);

  // Propeller assembly
  const propGroup = new THREE.Group();
  propGroup.position.z = 6.6;
  const bladeGeo = new THREE.BoxGeometry(3.2, 0.35, 0.08);
  const blade1 = new THREE.Mesh(bladeGeo, darkMat);
  const blade2 = new THREE.Mesh(bladeGeo, darkMat);
  blade2.rotation.z = Math.PI / 2;
  propGroup.add(blade1);
  propGroup.add(blade2);
  planeGroup.add(propGroup);

  // Landing gear (wheels + struts)
  const strutGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6);
  const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12);
  wheelGeo.rotateZ(Math.PI / 2);

  const leftStrut = new THREE.Mesh(strutGeo, darkMat);
  leftStrut.position.set(-2, -1.2, 1);
  const leftWheel = new THREE.Mesh(wheelGeo, darkMat);
  leftWheel.position.set(-2, -2.1, 1);
  planeGroup.add(leftStrut);
  planeGroup.add(leftWheel);

  const rightStrut = new THREE.Mesh(strutGeo, darkMat);
  rightStrut.position.set(2, -1.2, 1);
  const rightWheel = new THREE.Mesh(wheelGeo, darkMat);
  rightWheel.position.set(2, -2.1, 1);
  planeGroup.add(rightStrut);
  planeGroup.add(rightWheel);

  // Tail wheel
  const tailWheel = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), darkMat);
  tailWheel.position.set(0, -0.8, -4);
  planeGroup.add(tailWheel);

  planeGroup.userData = {
    propGroup,
    wheels: [leftWheel, rightWheel, tailWheel],
    leftStrut,
    rightStrut
  };

  return planeGroup;
}

export function updatePlaneVisuals(plane, state, dt) {
  const prop = plane.userData.propGroup;
  if (prop) {
    prop.rotation.z += (state.throttle * 50 + 10) * dt;
  }
}
