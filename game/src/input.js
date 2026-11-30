const PREVENT = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Escape']);
const MAP = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', heavy: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'KeyJ', heavy: 'KeyK', special: 'KeyL' }
};

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const clicks = [];
  let pointer = { x: 0, y: 0 };
  window.addEventListener('keydown', event => {
    if (PREVENT.has(event.key) || event.code.startsWith('Arrow')) event.preventDefault();
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointermove', event => { pointer = localPoint(event); });
  canvas.addEventListener('pointerdown', event => {
    pointer = localPoint(event); clicks.push({ ...pointer, button: event.button });
    canvas.setPointerCapture?.(event.pointerId);
  });
  function localPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
  }
  function held(action, player = 'p1') { return keys.has(MAP[player][action]); }
  function justPressed(action, player = 'p1') { return pressed.has(MAP[player][action]); }
  function actions(player = 'p1') {
    return Object.fromEntries(Object.keys(MAP[player]).map(action => [action, { held: held(action, player), pressed: justPressed(action, player) }]));
  }
  function takeClicks() { return clicks.splice(0); }
  function endFrame() { pressed.clear(); }
  return { held, justPressed, actions, takeClicks, endFrame, get pointer() { return pointer; }, get keys() { return keys; } };
}
