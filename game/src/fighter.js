// Ember Clash fighter: one combatant's body, state machine, physics and hitboxes.
// A fighter is idle, walking, jumping, attacking, blocking, hurt, knocked down or
// celebrating; combat.js decides what the states mean for the match.

import { ARENA, MOVES } from './config.js';

export const FIGHTER_STATES = ['idle', 'walk', 'jump', 'attack', 'block', 'hurt', 'down', 'ko', 'win'];

export class Fighter {
  constructor(def, player, x) {
    this.def = def;
    this.player = player;
    this.x = x;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = player === 1 ? 1 : -1;
    this.state = 'idle';
    this.stateT = 0;
    this.move = null;
    this.moveT = 0;
    this.moveHitDone = false;
    this.health = 100;
    this.meter = 0;
    this.roundsWon = 0;
    this.combo = 0;
    this.comboT = 0;
    this.blocking = false;
    this.onGround = true;
    this.animT = 0;
    this.flash = 0;
    this.projectile = null;
  }

  get width() { return this.def.width; }
  get height() { return this.def.height; }

  resetRound(x) {
    this.x = x;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.player === 1 ? 1 : -1;
    this.state = 'idle';
    this.stateT = 0;
    this.move = null;
    this.health = 100;
    this.meter = 0;
    this.combo = 0;
    this.comboT = 0;
    this.blocking = false;
    this.onGround = true;
    this.projectile = null;
  }

  get busy() { return this.state === 'attack' || this.state === 'hurt' || this.state === 'down' || this.state === 'ko' || this.state === 'win'; }
  get canAct() { return this.state === 'idle' || this.state === 'walk' || this.state === 'jump' || this.state === 'block'; }

  startMove(key) {
    const m = MOVES[key];
    if (!m) return false;
    if (m.special && this.meter < 50) return false;
    if (m.special) this.meter -= 50;
    this.move = key;
    this.moveT = 0;
    this.moveHitDone = false;
    this.state = 'attack';
    this.stateT = 0;
    this.vx = 0;
    return true;
  }

  movePhase() {
    if (!this.move) return 'none';
    const m = MOVES[this.move];
    if (this.moveT < m.startup) return 'startup';
    if (this.moveT < m.startup + m.active) return 'active';
    if (this.moveT < m.startup + m.active + m.recovery) return 'recovery';
    return 'done';
  }

  // Hurtbox in world space: a standing body box, shorter while crouched/blocking.
  hurtbox() {
    const crouch = this.state === 'block' || this.state === 'down';
    const h = crouch ? this.height * 0.72 : this.height;
    return { x: this.x - this.width / 2, y: this.y - h, w: this.width, h };
  }

  // Attack hitbox while a move is in its active frames, or null.
  hitbox() {
    if (this.state !== 'attack' || !this.move) return null;
    if (this.movePhase() !== 'active') return null;
    const m = MOVES[this.move];
    const reach = m.range;
    const low = this.move === 'sweep';
    const high = this.move === 'uppercut';
    const h = high ? 96 : low ? 40 : 52;
    const y = low ? this.y - 44 : high ? this.y - 150 : this.y - 108;
    return {
      x: this.facing === 1 ? this.x + this.width / 2 - 8 : this.x - this.width / 2 + 8 - reach,
      y, w: reach, h,
    };
  }

  takeHit(m, attacker, blocked) {
    if (blocked) {
      this.health = Math.max(0, this.health - m.chip);
      this.vx = attacker.facing * 2.4;
      this.state = 'hurt';
      this.stateT = 0;
      this.flash = 3;
      return 'blocked';
    }
    this.health = Math.max(0, this.health - m.damage);
    this.vx = attacker.facing * m.knock;
    if (m.lift) { this.vy = -m.lift; this.onGround = false; }
    this.flash = 5;
    if (this.health <= 0) {
      this.state = 'ko';
      this.stateT = 0;
      this.vy = -6;
      this.onGround = false;
      return 'ko';
    }
    if (m.knockdown) {
      this.state = 'down';
      this.stateT = 0;
      return 'knockdown';
    }
    this.state = 'hurt';
    this.stateT = 0;
    return 'hit';
  }

  update(dt, foe) {
    this.animT += dt;
    this.stateT += dt;
    if (this.flash > 0) this.flash--;
    if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }

    // Face the opponent whenever free.
    if (this.canAct || this.state === 'idle') this.facing = foe.x >= this.x ? 1 : -1;

    if (this.state === 'attack' && this.move) {
      this.moveT += dt;
      const m = MOVES[this.move];
      if (this.move === 'special' && this.moveT === m.startup && !this.projectile) {
        this.projectile = {
          x: this.x + this.facing * (this.width / 2 + 10),
          y: this.y - 96,
          vx: this.facing * 9,
          life: 70,
          damage: 10,
          color: this.def.specialColor,
        };
      }
      if (this.moveT >= m.startup + m.active + m.recovery) {
        this.move = null;
        this.state = 'idle';
        this.stateT = 0;
      }
    } else if (this.state === 'hurt') {
      if (this.stateT > 12) { this.state = 'idle'; this.stateT = 0; }
    } else if (this.state === 'down') {
      if (this.stateT > 34) { this.state = 'idle'; this.stateT = 0; }
    }

    // Gravity and floor.
    if (!this.onGround || this.vy !== 0) {
      this.vy += ARENA.gravity;
      this.y += this.vy;
      if (this.y >= ARENA.groundY) {
        this.y = ARENA.groundY;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') { this.state = 'idle'; this.stateT = 0; }
      }
    }

    // Friction and walls.
    this.x += this.vx;
    if (this.state !== 'walk') this.vx *= 0.82;
    if (Math.abs(this.vx) < 0.05) this.vx = 0;
    this.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, this.x));

    // Keep fighters from walking through each other.
    const gap = (this.width + foe.width) / 2 - 6;
    const dx = this.x - foe.x;
    if (Math.abs(dx) < gap && Math.abs(this.y - foe.y) < 120 && foe.state !== 'ko') {
      const push = (gap - Math.abs(dx)) / 2;
      const dir = dx >= 0 ? 1 : -1;
      this.x += dir * push;
      foe.x -= dir * push;
      this.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, this.x));
      foe.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, foe.x));
    }
  }
}
