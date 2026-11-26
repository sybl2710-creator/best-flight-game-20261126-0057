import * as THREE from 'three';
import { CONFIG } from './config.js';

export function createInitialFlightState() {
  return {
    pos: new THREE.Vector3(0, CONFIG.runway.y + 1.2, CONFIG.runway.z - 200),
    vel: new THREE.Vector3(0, 0, 0),
    pitch: 0, // radians
    roll: 0,  // radians
    yaw: 0,   // radians
    throttle: 0.0,
    speed: 0, // knots / m/s
    altitude: CONFIG.runway.y + 1.2,
    fuel: CONFIG.plane.maxFuel,
    damage: 0,
    onGround: true,
    crashed: false,
    landed: false,
    score: 0,
    time: 0
  };
}

export function updateFlight(state, input, dt, terrainHeightFn) {
  if (state.crashed || state.landed) return;

  state.time += dt;

  // Throttle control (W/S or Shift/Ctrl)
  if (input.throttleUp) state.throttle = Math.min(1.0, state.throttle + 0.5 * dt);
  if (input.throttleDown) state.throttle = Math.max(0.0, state.throttle - 0.5 * dt);
  if (input.throttleMax) state.throttle = 1.0;
  if (input.throttleMin) state.throttle = 0.0;

  // Fuel consumption
  if (state.throttle > 0 && state.fuel > 0) {
    state.fuel = Math.max(0, state.fuel - state.throttle * 0.1 * dt);
  }

  const effectiveThrottle = state.fuel > 0 ? state.throttle : 0;

  // Steering inputs (Pitch, Roll, Yaw)
  let pitchInput = 0;
  let rollInput = 0;
  let yawInput = 0;

  if (input.pitchUp) pitchInput += 1;
  if (input.pitchDown) pitchInput -= 1;
  if (input.rollLeft) rollInput -= 1;
  if (input.rollRight) rollInput += 1;
  if (input.yawLeft) yawInput += 1;
  if (input.yawRight) yawInput -= 1;

  // Mouse / Autopilot input overrides or additions
  if (input.mousePitch !== undefined) pitchInput += input.mousePitch;
  if (input.mouseRoll !== undefined) rollInput += input.mouseRoll;

  // Physics rotation rates
  const handling = 2.2;
  state.pitch += pitchInput * handling * dt;
  state.roll += rollInput * (handling * 1.5) * dt;
  state.yaw += yawInput * handling * 0.8 * dt;

  // Automatic stability / damping in roll and pitch when no input
  if (pitchInput === 0 && state.onGround) {
    state.pitch *= 0.9;
  }
  if (rollInput === 0) {
    state.roll *= 0.92; // tendency to level wings
  }

  // Clamp pitch
  state.pitch = Math.max(-Math.PI * 0.45, Math.min(Math.PI * 0.45, state.pitch));

  // Forward vectoring based on orientation (Yaw, Pitch, Roll)
  const forward = new THREE.Vector3(0, 0, 1);
  const quaternion = new THREE.Quaternion();
  quaternion.setFromEuler(new THREE.Euler(-state.pitch, state.yaw, state.roll, 'YXZ'));
  forward.applyQuaternion(quaternion);

  // Speed & thrust dynamics
  const thrustAccel = effectiveThrottle * 25;
  const currentSpeed = state.vel.length();
  
  // Drag
  const dragForce = currentSpeed * currentSpeed * CONFIG.plane.dragCoeff * 0.001;
  
  // Acceleration along forward vector
  const accel = forward.clone().multiplyScalar(thrustAccel - dragForce);
  
  // Gravity
  const gravity = new THREE.Vector3(0, -9.81, 0);

  // Lift
  const liftMag = Math.min(currentSpeed * currentSpeed * CONFIG.plane.liftCoeff * 0.01, 12);
  const upVector = new THREE.Vector3(0, 1, 0).applyQuaternion(quaternion);
  const liftForce = upVector.clone().multiplyScalar(liftMag);

  // Stall check
  let stallSink = 0;
  if (currentSpeed < CONFIG.plane.stallSpeed && !state.onGround) {
    // Stall: nose drops, lose lift
    state.pitch -= 0.5 * dt;
    stallSink = 8;
  }

  // Total acceleration
  const totalAccel = accel.add(gravity);
  if (stallSink > 0) {
    totalAccel.y -= stallSink;
  }
  if (!state.onGround) {
    totalAccel.add(liftForce);
  }

  state.vel.addScaledVector(totalAccel, dt);

  // Damping
  state.vel.multiplyScalar(0.999);

  // Update position
  state.pos.addScaledVector(state.vel, dt);

  // Altitude & Terrain collision check
  state.altitude = state.pos.y;
  state.speed = Math.round(currentSpeed * 1.94384); // m/s to knots

  const groundH = terrainHeightFn(state.pos.x, state.pos.z);

  // Runway check: x within [-25, 25], z within [200-300, 200+300]
  const onRunwayArea = Math.abs(state.pos.x) < 28 && Math.abs(state.pos.z - CONFIG.runway.z) < CONFIG.runway.length / 2;
  const surfaceHeight = onRunwayArea ? CONFIG.runway.y : Math.max(CONFIG.seaLevel, groundH);

  if (state.pos.y <= surfaceHeight + 1.2) {
    // Touchdown or crash
    const verticalSpeed = state.vel.y;
    const isGentle = verticalSpeed > -6 && Math.abs(state.roll) < 0.3 && Math.abs(state.pitch) < 0.2;

    if (onRunwayArea && isGentle && currentSpeed < 70) {
      state.onGround = true;
      state.pos.y = surfaceHeight + 1.2;
      state.vel.y = 0;
      state.vel.x *= 0.95; // braking on runway
      state.vel.z *= 0.95;

      // Check if stopped on runway -> Landing Success!
      if (currentSpeed < 2 && state.time > 10) {
        state.landed = true;
      }
    } else {
      // Crash! (either too hard, on rough terrain, or water)
      state.crashed = true;
      state.damage = 100;
    }
  } else {
    state.onGround = false;
  }
}
