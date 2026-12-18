// Keyboard and pointer input in 1024x640 logical coordinates. Events are queued so a click
// between frames is never lost; the main loop drains them once per frame.

import { VIEW } from './config.js';

const GAME_KEYS = new Set([
  'Space', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyG', 'KeyE', 'KeyT',
  'Digit1', 'Digit2', 'Digit3',
]);

export function createInput(canvas) {
  let events = [];
  const pointer = { x: 512, y: 320, inside: false, down: false };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    events.push({ type: 'move', x: p.x, y: p.y });
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;
    pointer.inside = true;
    events.push({ type: 'down', x: p.x, y: p.y, button: event.button });
    event.preventDefault();
  });
  window.addEventListener('pointermove', (event) => {
    if (!pointer.down) return;
    const p = toLogical(event);
    pointer.x = p.x;
    pointer.y = p.y;
    events.push({ type: 'move', x: p.x, y: p.y });
  });
  window.addEventListener('pointerup', (event) => {
    const p = toLogical(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = false;
    events.push({ type: 'up', x: p.x, y: p.y });
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  window.addEventListener('keydown', (event) => {
    if (GAME_KEYS.has(event.code)) {
      event.preventDefault();
      if (!event.repeat) events.push({ type: 'key', code: event.code, key: event.key });
    }
  });

  return {
    pointer,
    takeEvents() {
      const out = events;
      events = [];
      return out;
    },
  };
}
