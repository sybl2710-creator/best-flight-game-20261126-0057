export const input = {
  pitchUp: false,
  pitchDown: false,
  rollLeft: false,
  rollRight: false,
  yawLeft: false,
  yawRight: false,
  throttleUp: false,
  throttleDown: false,
  throttleMax: false,
  throttleMin: false,
  brake: false,
  pause: false,
  restart: false,
  mute: false,
  start: false,
  viewCockpit: false,
  mousePitch: 0,
  mouseRoll: 0,
  isPointerLocked: false
};

export function initInput(domElement, onStartCallback, onPauseCallback, onRestartCallback, onMuteCallback, onViewCallback) {
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowUp') input.pitchUp = true;
    if (e.code === 'ArrowDown') input.pitchDown = true;
    if (e.code === 'KeyA') input.rollLeft = true;
    if (e.code === 'KeyD') input.rollRight = true;
    if (e.code === 'KeyQ') input.yawLeft = true;
    if (e.code === 'KeyE') input.yawRight = true;
    if (e.code === 'KeyW') input.throttleUp = true;
    if (e.code === 'KeyS') input.throttleDown = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.throttleMax = true;
    if (e.code === 'ControlLeft' || e.code === 'ControlRight') input.throttleMin = true;
    if (e.code === 'KeyP') {
      if (onPauseCallback) onPauseCallback();
    }
    if (e.code === 'KeyR') {
      if (onRestartCallback) onRestartCallback();
    }
    if (e.code === 'KeyM') {
      if (onMuteCallback) onMuteCallback();
    }
    if (e.code === 'KeyC') {
      if (onViewCallback) onViewCallback();
    }
    if (e.code === 'Enter' || e.code === 'Space') {
      if (onStartCallback) onStartCallback();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowUp') input.pitchUp = false;
    if (e.code === 'ArrowDown') input.pitchDown = false;
    if (e.code === 'KeyA') input.rollLeft = false;
    if (e.code === 'KeyD') input.rollRight = false;
    if (e.code === 'KeyQ') input.yawLeft = false;
    if (e.code === 'KeyE') input.yawRight = false;
    if (e.code === 'KeyW') input.throttleUp = false;
    if (e.code === 'KeyS') input.throttleDown = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.throttleMax = false;
    if (e.code === 'ControlLeft' || e.code === 'ControlRight') input.throttleMin = false;
  });

  domElement.addEventListener('click', () => {
    if (onStartCallback) onStartCallback();
  });

  let isMouseDown = false;

  window.addEventListener('mousedown', () => {
    isMouseDown = true;
  });

  window.addEventListener('mouseup', () => {
    isMouseDown = false;
    input.mousePitch = 0;
    input.mouseRoll = 0;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isMouseDown) {
      input.mousePitch = 0;
      input.mouseRoll = 0;
      return;
    }
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    input.mouseRoll = (e.clientX - cx) / cx * 1.5;
    input.mousePitch = (cy - e.clientY) / cy * 1.5;
  });
}
