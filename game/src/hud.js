export function updateHUD(state, ringsCount, totalRings) {
  const altEl = document.getElementById('hud-alt');
  const spdEl = document.getElementById('hud-spd');
  const hdgEl = document.getElementById('hud-hdg');
  const thrEl = document.getElementById('hud-throttle-bar');
  const fuelEl = document.getElementById('hud-fuel-bar');
  const scoreEl = document.getElementById('hud-score');
  const ringsEl = document.getElementById('hud-rings');
  const timeEl = document.getElementById('hud-timer');
  const warnEl = document.getElementById('hud-warning');

  if (altEl) altEl.innerText = `${Math.round(state.altitude * 3.28084)} ft (${Math.round(state.altitude)}m)`;
  if (spdEl) spdEl.innerText = `${Math.round(state.speed)} kts`;

  // Heading compass
  if (hdgEl) {
    let deg = Math.round(state.yaw * 180 / Math.PI) % 360;
    if (deg < 0) deg += 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round(deg / 45) % 8;
    hdgEl.innerText = `${deg}° ${dirs[idx]}`;
  }

  if (thrEl) thrEl.style.width = `${Math.round(state.throttle * 100)}%`;
  if (fuelEl) fuelEl.style.width = `${Math.round(state.fuel)}%`;
  if (scoreEl) scoreEl.innerText = state.score;
  if (ringsEl) ringsEl.innerText = `${ringsCount}/${totalRings}`;

  const mins = Math.floor(state.time / 60);
  const secs = Math.floor(state.time % 60);
  if (timeEl) timeEl.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  // Warnings
  if (warnEl) {
    let warningText = '';
    if (state.speed < 28 && !state.onGround && state.altitude > 5) {
      warningText = 'STALL WARNING!';
    } else if (state.fuel < 15) {
      warningText = 'LOW FUEL';
    } else if (state.altitude < 30 && state.vel.y < -3 && !state.onGround) {
      warningText = 'PULL UP';
    }
    warnEl.innerText = warningText;
  }
}
