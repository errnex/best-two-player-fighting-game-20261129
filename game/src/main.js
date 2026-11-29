// Ember Clash boot: wires input, match, renderer and sound together, runs the
// fixed-step loop, handles the menu buttons, rematch and the CPU toggle.

import { ARENA } from './config.js';
import { Input } from './input.js';
import { Match } from './combat.js';
import { Renderer } from './render.js';
import { SoundEngine } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const input = new Input(canvas);
const sound = new SoundEngine();
const match = new Match(sound);
const renderer = new Renderer(canvas);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let shotStaged = false;
let framesDrawn = 0;

function beginFight() {
  sound.ensure();
  sound.click();
  match.cpu = document.getElementById('cpu-toggle')?.checked ?? match.cpu;
  match.startMatch();
}

function toggleCpu() {
  match.cpu = !match.cpu;
  const el = document.getElementById('cpu-state');
  if (el) el.textContent = match.cpu ? 'CPU: ON (P2)' : 'CPU: OFF (2P)';
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyC' && !e.repeat) toggleCpu();
  if (e.code === 'KeyM' && !e.repeat) {
    sound.musicOn = !sound.musicOn;
    if (!sound.musicOn) sound.stopMusic();
  }
  if (e.code === 'KeyR' && !e.repeat && (match.phase === 'matchEnd' || match.phase === 'roundEnd')) {
    match.startMatch();
  }
  if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat && match.phase === 'title') {
    beginFight();
  }
});

document.getElementById('cpu-toggle')?.addEventListener('change', (e) => {
  match.cpu = e.target.checked;
  const el = document.getElementById('cpu-state');
  if (el) el.textContent = match.cpu ? 'CPU: ON (P2)' : 'CPU: OFF (2P)';
});
document.getElementById('start-btn')?.addEventListener('click', beginFight);
document.getElementById('rematch-btn')?.addEventListener('click', () => match.startMatch());

let last = performance.now();
let acc = 0;
const STEP = 1000 / 60;

function frame(now) {
  const dtMs = Math.min(100, now - last);
  last = now;
  const slow = match.slowmo > 0 ? 0.35 : 1;
  acc += dtMs * slow;
  let steps = 0;
  while (acc >= STEP && steps < 4) {
    if (!shot) match.update(input, 1);
    acc -= STEP;
    steps++;
  }
  if (shot && !shotStaged) {
    stageShot(match, shot);
    shotStaged = true;
  }
  if (shot && shotStaged) {
    // Frozen staged frame: draw once, then signal the screenshot driver.
    renderer.draw(match, input);
    framesDrawn++;
    if (framesDrawn >= 2) window.__shotReady = true;
    requestAnimationFrame(frame);
    return;
  }
  // Menu clicks.
  const click = input.consumeClickPoint();
  if (click) {
    sound.ensure();
    if (match.phase === 'title' && input.startRect &&
        click.x >= input.startRect.x && click.x <= input.startRect.x + input.startRect.w &&
        click.y >= input.startRect.y && click.y <= input.startRect.y + input.startRect.h) {
      beginFight();
    } else if (match.phase === 'matchEnd' && input.rematchRect &&
        click.x >= input.rematchRect.x && click.x <= input.rematchRect.x + input.rematchRect.w &&
        click.y >= input.rematchRect.y && click.y <= input.rematchRect.y + input.rematchRect.h) {
      match.startMatch();
    }
  }
  renderer.draw(match, input);
  input.endFrame();
  requestAnimationFrame(frame);
}

// Expose a tiny debug handle for play-testing from the console.
window.__ember = { match, input, sound };
requestAnimationFrame(frame);
