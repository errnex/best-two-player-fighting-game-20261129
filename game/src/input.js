// Ember Clash input: keyboard for both fighters plus clickable on-canvas move pads
// so the game also plays with a mouse. Edge detection is per frame.

export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', cross: 'KeyG', kick: 'KeyH', sweep: 'KeyJ', uppercut: 'KeyK', special: 'KeyL',
};

export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', cross: 'Period', kick: 'Slash', sweep: 'KeyM', uppercut: 'KeyN', special: 'KeyB',
};

const MOVE_ORDER = ['jab', 'cross', 'kick', 'sweep', 'uppercut', 'special'];

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();
    this.pressed = new Set();
    this.mouse = { x: -1, y: -1, clicked: false, clickX: 0, clickY: 0 };
    this.padRects = [];
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => { this.down.clear(); this.pressed.clear(); });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
      this.mouse.clicked = true;
    });
  }

  // Read one fighter's held/pressed state from a key map.
  fighterState(keys) {
    const held = (code) => this.down.has(code);
    const hit = (code) => this.pressed.has(code);
    const moves = {};
    for (const m of MOVE_ORDER) moves[m] = hit(keys[m]);
    return {
      left: held(keys.left), right: held(keys.right),
      jump: hit(keys.jump), block: held(keys.block),
      moves,
    };
  }

  // A click inside any registered pad rect fires that fighter's move once.
  consumePadClick() {
    if (!this.mouse.clicked) return null;
    this.mouse.clicked = false;
    for (const pad of this.padRects) {
      if (this.mouse.clickX >= pad.x && this.mouse.clickX <= pad.x + pad.w &&
          this.mouse.clickY >= pad.y && this.mouse.clickY <= pad.y + pad.h) {
        return { player: pad.player, move: pad.move };
      }
    }
    return { player: 0, move: null, x: this.mouse.clickX, y: this.mouse.clickY };
  }

  consumeClickPoint() {
    if (!this.mouse.clicked) return null;
    this.mouse.clicked = false;
    return { x: this.mouse.clickX, y: this.mouse.clickY };
  }

  anyPressed() { return this.pressed.size > 0; }
  keyPressed(code) { return this.pressed.has(code); }

  endFrame() { this.pressed.clear(); }
}
