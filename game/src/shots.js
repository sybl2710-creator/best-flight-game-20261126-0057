export function parseShotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = parseInt(params.get('seed') || '1', 10);
  return { shot, seed };
}

export function setupShotMode(shot, state, input, rings) {
  if (!shot) return;

  if (shot === 'start') {
    // Title screen state
    state.throttle = 0;
    state.onGround = true;
    state.pos.set(0, 2.7, 50); // parked on runway looking forward
    input.start = false;
  } else if (shot === 'play') {
    // Flying autopilot state heading toward ring 2
    state.throttle = 0.8;
    state.onGround = false;
    state.pos.set(0, 50, 200);
    state.vel.set(0, 0, 70);
    state.pitch = 0;
  } else if (shot === 'end') {
    // Landed state on runway
    state.throttle = 0;
    state.onGround = true;
    state.landed = true;
    state.pos.set(0, 2.7, 200);
    state.vel.set(0, 0, 0);
    state.score = 2500;
  }
}

export function updateAutopilot(state, rings, dt) {
  const params = new URLSearchParams(window.location.search);
  if (params.get('shot') !== 'play') return;

  state.throttle = 0.85;
  // Autopilot steers toward current active ring
  if (rings.currentIndex < rings.rings.length) {
    const targetPos = rings.rings[rings.currentIndex].pos;
    const dir = targetPos.clone().sub(state.pos).normalize();
    const targetPitch = Math.max(-0.35, Math.min(0.35, Math.asin(dir.y)));
    state.pitch += (targetPitch - state.pitch) * 2.0 * dt;
    const targetYaw = Math.atan2(dir.x, dir.z);
    const delta = Math.atan2(Math.sin(targetYaw - state.yaw), Math.cos(targetYaw - state.yaw));
    state.yaw += delta * 2.5 * dt;
  }
}
