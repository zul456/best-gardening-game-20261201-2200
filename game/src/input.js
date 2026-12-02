// Keyboard and mouse state for the garden. The game reads `keys` (held),
// `justPressed` (pressed since the last frame) and `mouse` (position,
// held, and clicked-since-last-frame) — the same shape the staged
// screenshots feed in, so live play and the deterministic scenes share code.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    justPressed: new Set(),
    mouse: { x: 0, y: 0, down: false, clicked: false },
  };
  const code = (event) => event.code;

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.keys.add(code(event));
    input.justPressed.add(code(event));
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code(event))) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => input.keys.delete(code(event)));
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.mouse.down = false;
  });

  const place = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };
  canvas.addEventListener('mousemove', (event) => {
    const p = place(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = place(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.down = true;
    input.mouse.clicked = true;
  });
  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });
  return input;
}

/** True when the key was pressed since the last frame. */
export function pressed(input, keyCode) {
  return input.justPressed.has(keyCode);
}

/** Clear the per-frame edges; call once per frame after the game reads them. */
export function endFrame(input) {
  input.justPressed.clear();
  input.mouse.clicked = false;
}
