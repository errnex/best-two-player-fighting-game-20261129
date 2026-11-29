// Ember Clash combat: the match itself. Owns the round clock, the round flow
// (intro, fight, KO, match end), hit resolution, combos, meter, projectiles,
// particles, screen shake and the CPU opponent that plays fighter two.

import { ARENA, MOVES, FIGHTERS } from './config.js';
import { Fighter } from './fighter.js';
import { P1_KEYS, P2_KEYS } from './input.js';

export const PHASES = ['title', 'intro', 'fight', 'roundEnd', 'matchEnd'];

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Match {
  constructor(sound) {
    this.sound = sound;
    this.rng = mulberry(1337);
    this.p1 = new Fighter(FIGHTERS.kira, 1, 420);
    this.p2 = new Fighter(FIGHTERS.volt, 2, 860);
    this.phase = 'title';
    this.phaseT = 0;
    this.round = 1;
    this.timer = ARENA.roundTime * 60;
    this.announce = '';
    this.announceT = 0;
    this.winner = null;
    this.loser = null;
    this.hitstop = 0;
    this.shake = 0;
    this.slowmo = 0;
    this.particles = [];
    this.floaters = [];
    this.projectiles = [];
    this.cpu = false;
    this.cpuT = 0;
    this.log = [];
  }

  startMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.startRound();
  }

  startRound() {
    this.p1.resetRound(420);
    this.p2.resetRound(860);
    this.timer = ARENA.roundTime * 60;
    this.projectiles = [];
    this.phase = 'intro';
    this.phaseT = 0;
    this.announce = `ROUND ${this.round}`;
    this.announceT = 90;
    this.winner = null;
    this.loser = null;
    this.slowmo = 0;
    this.sound.round();
  }

  endRound(winner, loser, how) {
    this.winner = winner;
    this.loser = loser;
    winner.roundsWon++;
    winner.state = 'win';
    winner.stateT = 0;
    winner.move = null;
    this.phase = 'roundEnd';
    this.phaseT = 0;
    this.announce = how === 'time' ? 'TIME UP' : 'K.O.!';
    this.announceT = 110;
    this.shake = 14;
    this.slowmo = 55;
    this.sound.ko();
    this.burst(loser.x, loser.y - 90, loser.def.color, 26, 7);
    this.log.push(`round ${this.round}: ${winner.def.name} wins by ${how}`);
  }

  endMatch() {
    this.phase = 'matchEnd';
    this.phaseT = 0;
    this.announce = `${this.winner.def.name} WINS THE FORGE`;
    this.announceT = 9999;
    this.sound.stopMusic();
  }

  burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const s = (0.4 + this.rng() * 0.6) * (speed || 5);
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2,
        life: 18 + this.rng() * 22, max: 40, size: 2 + this.rng() * 4, color,
      });
    }
  }

  floater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 50 });
  }

  // One hitbox vs one hurtbox: returns 'hit' | 'blocked' | 'ko' | 'knockdown' | null.
  resolveHit(att, def) {
    const hb = att.hitbox();
    if (!hb || att.moveHitDone) return null;
    const hurt = def.hurtbox();
    const overlap = hb.x < hurt.x + hurt.w && hb.x + hb.w > hurt.x &&
      hb.y < hurt.y + hurt.h && hb.y + hb.h > hurt.y;
    if (!overlap) return null;
    const m = MOVES[att.move];
    att.moveHitDone = true;
    const blocked = def.blocking && def.state === 'block' && def.onGround &&
      ((def.facing === 1 && att.x > def.x) || (def.facing === -1 && att.x < def.x));
    const result = def.takeHit(m, att, blocked);
    this.hitstop = m.hitstop;
    this.shake = Math.max(this.shake, m.special ? 9 : 5);
    if (blocked) {
      this.sound.block();
      this.burst(hb.x + (att.facing === 1 ? hb.w : 0), hb.y + hb.h / 2, '#bfe9ff', 8, 3);
      def.meter = Math.min(100, def.meter + 4);
    } else {
      this.sound.hit(m.damage >= 9);
      this.burst(hb.x + (att.facing === 1 ? hb.w : 0), hb.y + hb.h / 2, att.def.glow, 16, 6);
      this.burst(hb.x + (att.facing === 1 ? hb.w : 0), hb.y + hb.h / 2, '#ffffff', 6, 4);
      this.floater(def.x, def.y - def.height - 18, `-${m.damage}`, '#ffffff');
      att.meter = Math.min(100, att.meter + m.meter);
      def.meter = Math.min(100, def.meter + 5);
      if (att.comboT > 0) att.combo++;
      else att.combo = 1;
      att.comboT = 70;
      if (att.combo >= 2) this.floater(att.x, att.y - att.height - 34, `${att.combo} HITS`, att.def.glow);
      if (m.special) this.sound.special();
    }
    if (result === 'ko') this.endRound(att, def, 'ko');
    return result;
  }

  updateProjectiles() {
    for (const owner of [this.p1, this.p2]) {
      if (owner.projectile) {
        this.projectiles.push(owner.projectile);
        owner.projectile = null;
      }
    }
    for (const pr of this.projectiles) {
      pr.x += pr.vx;
      pr.life--;
      if (this.rng() < 0.5) this.particles.push({
        x: pr.x, y: pr.y + (this.rng() - 0.5) * 20, vx: -pr.vx * 0.1, vy: -1,
        life: 14, max: 14, size: 2 + this.rng() * 3, color: pr.color,
      });
    }
    for (const pr of this.projectiles) {
      const foe = pr.vx > 0 ? this.p2 : this.p1;
      const hurt = foe.hurtbox();
      if (pr.x > hurt.x && pr.x < hurt.x + hurt.w && pr.y > hurt.y && pr.y < hurt.y + hurt.h && foe.state !== 'ko') {
        pr.life = 0;
        const blocked = foe.blocking && foe.state === 'block';
        const res = foe.takeHit({ damage: pr.damage, knock: 5, lift: 0, chip: 2 }, { facing: pr.vx > 0 ? 1 : -1 }, blocked);
        this.sound.hit(true);
        this.burst(pr.x, pr.y, pr.color, 14, 5);
        if (res === 'ko') this.endRound(pr.vx > 0 ? this.p1 : this.p2, foe, 'ko');
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0 && p.x > 20 && p.x < 1260);
  }

  // Simple CPU: walks into range, blocks sometimes, picks a move by distance.
  cpuThink(f, foe, dt) {
    this.cpuT += dt;
    if (this.cpuT < 14) return;
    this.cpuT = 0;
    if (!f.canAct) return;
    const dist = Math.abs(foe.x - f.x);
    const r = this.rng();
    if (foe.state === 'attack' && foe.movePhase() === 'startup' && r < 0.45) {
      f.blocking = true; f.state = 'block'; f.stateT = 0;
      return;
    }
    f.blocking = false;
    if (f.state === 'block') { f.state = 'idle'; f.stateT = 0; }
    if (dist > 150) {
      f.state = 'walk';
      f.vx = (foe.x > f.x ? 1 : -1) * f.def.speed;
    } else if (dist > 100 && r < 0.4) {
      f.startMove('kick');
    } else if (dist > 80 && r < 0.55) {
      f.startMove('cross');
    } else if (r < 0.3) {
      f.startMove('jab');
    } else if (r < 0.42 && f.meter >= 50) {
      f.startMove('special');
    } else if (r < 0.55) {
      f.startMove('sweep');
    } else if (r < 0.68) {
      f.startMove('uppercut');
    }
  }

  applyInput(f, st, foe) {
    if (!f.canAct || this.phase !== 'fight') return;
    if (st.jump && f.onGround) {
      f.vy = -ARENA.jumpSpeed;
      f.onGround = false;
      f.state = 'jump';
      f.stateT = 0;
      this.sound.jump();
      return;
    }
    // Block is holding away from the foe.
    const away = f.facing === 1 ? st.left : st.right;
    f.blocking = st.block || away;
    if (f.blocking && f.onGround) {
      if (f.state !== 'block') { f.state = 'block'; f.stateT = 0; }
      f.vx = 0;
      return;
    }
    if (f.state === 'block') { f.state = 'idle'; f.stateT = 0; }
    for (const key of ['jab', 'cross', 'kick', 'sweep', 'uppercut', 'special']) {
      if (st.moves[key]) {
        if (f.startMove(key)) this.sound.swing();
        return;
      }
    }
    if (f.onGround) {
      if (st.left) { f.state = 'walk'; f.vx = -f.def.speed; }
      else if (st.right) { f.state = 'walk'; f.vx = f.def.speed; }
      else { f.state = 'idle'; f.vx = 0; }
    }
  }

  update(input, dt) {
    this.phaseT += dt;
    if (this.announceT > 0) this.announceT -= dt;
    if (this.hitstop > 0) { this.hitstop -= dt; return; }
    if (this.shake > 0) this.shake *= 0.88;
    if (this.slowmo > 0) this.slowmo -= dt;

    // Ambient embers drifting up from the forge.
    if (this.rng() < 0.35) {
      this.particles.push({
        x: 80 + this.rng() * 1120, y: ARENA.groundY + 40 + this.rng() * 40,
        vx: (this.rng() - 0.5) * 0.6, vy: -0.6 - this.rng() * 1.1,
        life: 90 + this.rng() * 60, max: 150, size: 1 + this.rng() * 2.5,
        color: this.rng() < 0.5 ? '#ff8c2e' : '#ffd23e',
      });
    }
    for (const p of this.particles) { p.x += p.vx; p.y += p.vy; p.vy -= 0.01; p.life -= dt; }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const fl of this.floaters) { fl.y -= 0.9; fl.life -= dt; }
    this.floaters = this.floaters.filter((f) => f.life > 0);

    if (this.phase === 'title' || this.phase === 'matchEnd') {
      this.p1.update(dt, this.p2);
      this.p2.update(dt, this.p1);
      return;
    }

    if (this.phase === 'intro') {
      if (this.phaseT > 110) {
        this.phase = 'fight';
        this.phaseT = 0;
        this.announce = 'FIGHT!';
        this.announceT = 45;
        this.sound.startMusic();
      }
      this.p1.update(dt, this.p2);
      this.p2.update(dt, this.p1);
      return;
    }

    if (this.phase === 'roundEnd') {
      this.p1.update(dt, this.p2);
      this.p2.update(dt, this.p1);
      this.updateProjectiles();
      if (this.phaseT > 150) {
        if (this.winner.roundsWon >= ARENA.roundsToWin) this.endMatch();
        else { this.round++; this.startRound(); }
      }
      return;
    }

    // Fight phase.
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0;
      const w = this.p1.health === this.p2.health ? (this.p1.meter >= this.p2.meter ? this.p1 : this.p2)
        : this.p1.health > this.p2.health ? this.p1 : this.p2;
      const l = w === this.p1 ? this.p2 : this.p1;
      this.endRound(w, l, 'time');
      return;
    }

    const s1 = input.fighterState(P1_KEYS);
    this.applyInput(this.p1, s1, this.p2);
    if (this.cpu) this.cpuThink(this.p2, this.p1, dt);
    else {
      const s2 = input.fighterState(P2_KEYS);
      this.applyInput(this.p2, s2, this.p1);
    }
    const pad = input.consumePadClick();
    if (pad && pad.move) {
      const f = pad.player === 1 ? this.p1 : this.p2;
      if (f.canAct && this.phase === 'fight' && f.startMove(pad.move)) this.sound.swing();
    }

    this.p1.update(dt, this.p2);
    this.p2.update(dt, this.p1);
    this.resolveHit(this.p1, this.p2);
    this.resolveHit(this.p2, this.p1);
    this.updateProjectiles();
  }
}
