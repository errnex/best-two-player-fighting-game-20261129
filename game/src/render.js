// Ember Clash render: every pixel is drawn in canvas — the forge arena, the two
// fighters' posed bodies, hit sparks, projectiles and the dense HUD.

import { ARENA, MOVES, STAGE } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
  }

  drawStage(match) {
    const ctx = this.ctx;
    const t = this.time;
    // Dusk sky.
    const sky = ctx.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, STAGE.skyTop);
    sky.addColorStop(0.55, STAGE.skyMid);
    sky.addColorStop(1, STAGE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);
    // Low sun.
    const sun = ctx.createRadialGradient(640, 430, 10, 640, 430, 260);
    sun.addColorStop(0, 'rgba(255,217,160,0.95)');
    sun.addColorStop(0.35, 'rgba(255,150,60,0.55)');
    sun.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(340, 130, 600, 600);
    circle(ctx, 640, 430, 62, STAGE.sun);
    // Distant furnace towers with glowing slits.
    ctx.fillStyle = STAGE.furnace;
    ctx.fillRect(60, 300, 150, 300);
    ctx.fillRect(240, 350, 110, 250);
    ctx.fillRect(930, 340, 120, 260);
    ctx.fillRect(1070, 290, 150, 310);
    ctx.fillRect(0, 420, 1280, 180);
    ctx.fillStyle = STAGE.glow;
    for (const [x, y, w, h] of [[95, 340, 80, 14], [95, 380, 80, 10], [268, 390, 54, 12], [962, 380, 56, 12], [1105, 330, 84, 14], [1105, 375, 84, 10]]) {
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t / 300 + x);
      ctx.fillRect(x, y, w, h);
    }
    ctx.globalAlpha = 1;
    // Smokestacks with drifting smoke.
    ctx.fillStyle = '#241a30';
    ctx.fillRect(150, 210, 26, 100);
    ctx.fillRect(1130, 200, 26, 100);
    for (let i = 0; i < 5; i++) {
      const sy = 200 - ((t / 22 + i * 26) % 130);
      ctx.globalAlpha = 0.16;
      circle(ctx, 163 + Math.sin(t / 900 + i) * 12, sy, 14 + i * 3, '#cbb8d8');
      circle(ctx, 1143 + Math.cos(t / 800 + i) * 12, sy, 14 + i * 3, '#cbb8d8');
    }
    ctx.globalAlpha = 1;
    // Molten river behind the platform.
    const lava = ctx.createLinearGradient(0, 560, 0, 640);
    lava.addColorStop(0, STAGE.lavaHot);
    lava.addColorStop(0.5, STAGE.lava);
    lava.addColorStop(1, '#7d1608');
    ctx.fillStyle = lava;
    ctx.fillRect(0, 560, 1280, 80);
    ctx.fillStyle = 'rgba(255,210,62,0.7)';
    for (let i = 0; i < 14; i++) {
      const lx = ((i * 173 + t / 14) % 1360) - 40;
      ctx.fillRect(lx, 575 + (i % 4) * 9, 46, 3);
    }
    // Stone platform with perspective.
    ctx.fillStyle = STAGE.stoneDark;
    ctx.beginPath();
    ctx.moveTo(30, 600); ctx.lineTo(1250, 600); ctx.lineTo(1200, 700); ctx.lineTo(80, 700);
    ctx.closePath(); ctx.fill();
    const stone = ctx.createLinearGradient(0, 588, 0, 640);
    stone.addColorStop(0, STAGE.stoneLight);
    stone.addColorStop(1, STAGE.stone);
    ctx.fillStyle = stone;
    ctx.beginPath();
    ctx.moveTo(60, 588); ctx.lineTo(1220, 588); ctx.lineTo(1250, 600); ctx.lineTo(30, 600);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(60 + i * 129, 588);
      ctx.lineTo(30 + i * 138, 600);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(60, 588); ctx.lineTo(1220, 588); ctx.stroke();
    // Torches on the platform edges.
    this.torch(120, 588, t);
    this.torch(1160, 588, t + 400);
    // Banners.
    this.banner(210, 470, '#c22a18', 'K', t);
    this.banner(1070, 470, '#1d4fd7', 'V', t + 300);
  }

  torch(x, y, t) {
    const ctx = this.ctx;
    ctx.fillStyle = '#241a30';
    ctx.fillRect(x - 4, y - 46, 8, 46);
    const fl = 12 + Math.sin(t / 90) * 3;
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath();
    ctx.moveTo(x, y - 46 - fl);
    ctx.quadraticCurveTo(x + 9, y - 52, x, y - 44);
    ctx.quadraticCurveTo(x - 9, y - 52, x, y - 46 - fl);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(x, y - 46 - fl * 0.55);
    ctx.quadraticCurveTo(x + 5, y - 50, x, y - 44);
    ctx.quadraticCurveTo(x - 5, y - 50, x, y - 46 - fl * 0.55);
    ctx.fill();
  }

  banner(x, y, color, letter, t) {
    const ctx = this.ctx;
    const sway = Math.sin(t / 700) * 4;
    ctx.fillStyle = '#241a30';
    ctx.fillRect(x - 3, y - 60, 6, 150);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 60);
    ctx.lineTo(x + 34 + sway, y - 52);
    ctx.lineTo(x + 30 + sway, y + 8);
    ctx.lineTo(x + 15 + sway, y - 2);
    ctx.lineTo(x - 3, y + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(letter, x + 14 + sway / 2, y - 18);
  }

  drawFighter(f) {
    const ctx = this.ctx;
    const d = f.def;
    const flash = f.flash > 0;
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.state === 'down' || f.state === 'ko') {
      // Lying flat on the platform.
      ctx.scale(f.facing, 1);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = d.giDark;
      rr(ctx, -70, -26, 140, 26, 12); ctx.fill();
      ctx.fillStyle = d.skin;
      circle(ctx, 78, -18, 13, d.skin);
      ctx.fillStyle = d.hair;
      ctx.fillRect(66, -32, 22, 10);
      ctx.fillStyle = d.belt;
      ctx.fillRect(-14, -26, 12, 26);
      if (f.state === 'ko') {
        ctx.fillStyle = '#ffd23e';
        for (let i = 0; i < 3; i++) {
          const a = this.time / 300 + i * 2.1;
          circle(ctx, 78 + Math.cos(a) * 26, -46 + Math.sin(a) * 8, 3, '#ffd23e');
        }
      }
      ctx.restore();
      return;
    }
    ctx.scale(f.facing, 1);
    const bob = f.state === 'idle' ? Math.sin(this.time / 260 + f.player) * 2 : 0;
    const lean = f.state === 'hurt' ? -0.22 : f.state === 'attack' ? 0.12 : f.state === 'block' ? -0.06 : 0;
    ctx.translate(0, bob);
    ctx.rotate(lean);
    const H = d.height;
    const hipY = -H * 0.52;
    const shoulderY = -H * 0.86;
    const headY = -H * 0.94;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs by state.
    const walkSwing = f.state === 'walk' ? Math.sin(this.time / 90) * 14 : 0;
    const jumpTuck = f.state === 'jump' ? 1 : 0;
    const backLeg = f.state === 'attack' && f.move === 'sweep' ? [-34, 0, -58, 0] : [-12 + walkSwing * 0.4, 0, -16, hipY];
    const frontLeg = f.state === 'attack' && f.move === 'kick'
      ? [8, hipY, 66, hipY - 26]
      : f.state === 'attack' && f.move === 'sweep'
        ? [10, hipY, 62, -6]
        : jumpTuck ? [14, hipY, 26, -18] : [12 - walkSwing * 0.4, 0, 16, hipY];
    limb(ctx, backLeg[0], backLeg[1], backLeg[2], backLeg[3], 13, d.giDark);
    limb(ctx, frontLeg[0], frontLeg[1], frontLeg[2], frontLeg[3], 13, d.gi);
    // Torso: gi jacket with belt.
    ctx.fillStyle = flash ? '#ffffff' : d.gi;
    rr(ctx, -20, shoulderY, 40, hipY - shoulderY + 6, 9); ctx.fill();
    ctx.fillStyle = d.giDark;
    ctx.fillRect(-20, hipY - 12, 40, 7);
    ctx.fillStyle = d.belt;
    ctx.fillRect(-20, hipY - 8, 40, 7);
    ctx.fillStyle = d.accent;
    ctx.fillRect(8, hipY - 8, 6, 16);
    // Head with hair / headband / crest.
    ctx.fillStyle = flash ? '#ffffff' : d.skin;
    circle(ctx, 6, headY, 13, flash ? '#ffffff' : d.skin);
    if (d.id === 'kira') {
      ctx.fillStyle = d.hair;
      ctx.beginPath(); ctx.arc(4, headY - 4, 13, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = d.accent;
      ctx.fillRect(-6, headY - 10, 26, 4);
      ctx.fillRect(-14, headY - 8, 5, 20);
      ctx.fillRect(-20, headY - 4, 5, 18);
      // Katana on the back.
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-14, shoulderY + 4); ctx.lineTo(-30, shoulderY - 34); ctx.stroke();
      ctx.strokeStyle = '#c8c8d8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, shoulderY + 4); ctx.lineTo(-30, shoulderY - 34); ctx.stroke();
    } else {
      ctx.fillStyle = d.hair;
      ctx.beginPath(); ctx.moveTo(-4, headY - 8); ctx.lineTo(2, headY - 30); ctx.lineTo(10, headY - 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = d.glow;
      ctx.fillRect(-8, headY - 8, 28, 3);
    }
    // Eyes.
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(12, headY - 3, 3, 3);
    // Arms by state.
    const arm = (x1, y1, x2, y2, w, color) => limb(ctx, x1, y1, x2, y2, w, color || d.skin);
    if (f.state === 'block') {
      arm(-8, shoulderY + 8, 26, shoulderY + 2, 10);
      arm(-6, shoulderY + 16, 24, shoulderY + 16, 10);
      ctx.fillStyle = d.gi;
      rr(ctx, 20, shoulderY - 2, 12, 26, 5); ctx.fill();
    } else if (f.state === 'attack' && f.move) {
      const m = f.move;
      if (m === 'jab') { arm(-8, shoulderY + 8, 30, shoulderY + 2, 10); arm(-6, shoulderY + 16, 14, shoulderY + 22, 9); }
      else if (m === 'cross') { arm(-8, shoulderY + 8, 44, shoulderY - 2, 11); arm(-6, shoulderY + 16, 10, shoulderY + 24, 9); }
      else if (m === 'kick') { arm(-8, shoulderY + 8, 18, shoulderY + 20, 10); arm(-6, shoulderY + 16, 2, shoulderY + 26, 9); }
      else if (m === 'sweep') { arm(-8, shoulderY + 8, 26, shoulderY + 26, 10); arm(-6, shoulderY + 16, -12, shoulderY + 28, 9); }
      else if (m === 'uppercut') { arm(-8, shoulderY + 8, 26, shoulderY - 34, 11); arm(-6, shoulderY + 16, 8, shoulderY + 22, 9); }
      else if (m === 'special') {
        arm(-8, shoulderY + 8, 40, shoulderY - 6, 11);
        arm(-6, shoulderY + 16, 38, shoulderY + 10, 11);
        ctx.globalAlpha = 0.7;
        circle(ctx, 48, shoulderY + 2, 16 + Math.sin(this.time / 60) * 3, d.specialColor);
        ctx.globalAlpha = 1;
      }
    } else if (f.state === 'win') {
      arm(-8, shoulderY + 8, -2, shoulderY - 34, 10);
      arm(-6, shoulderY + 16, 16, shoulderY + 20, 9);
    } else if (f.state === 'hurt') {
      arm(-8, shoulderY + 8, -16, shoulderY + 4, 10);
      arm(-6, shoulderY + 16, -10, shoulderY + 24, 9);
    } else {
      const guard = Math.sin(this.time / 300 + f.player * 2) * 3;
      arm(-8, shoulderY + 8, 22, shoulderY + 6 + guard, 10);
      arm(-6, shoulderY + 16, 18, shoulderY + 20 - guard, 9);
    }
    // Impact starburst while flashing from a fresh hit: the hit reads at a glance.
    if (flash) {
      const sx = 34, sy = shoulderY + 12;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(this.time / 120);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? 26 : 10;
        ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = d.glow;
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Meter glow under a fighter ready to spend a special.
    if (f.meter >= 50 && f.state !== 'ko') {
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(this.time / 150);
      ctx.strokeStyle = d.specialColor;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 2, 40, 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  drawProjectiles(match) {
    const ctx = this.ctx;
    for (const pr of match.projectiles) {
      const g = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 30);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, pr.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawParticles(match) {
    const ctx = this.ctx;
    for (const p of match.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      circle(ctx, p.x, p.y, p.size, p.color);
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    for (const fl of match.floaters) {
      ctx.globalAlpha = Math.min(1, fl.life / 30);
      ctx.fillStyle = fl.color;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;
  }

  healthBar(ctx, x, y, w, pct, flip, color) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    rr(ctx, x - 4, y - 4, w + 8, 30, 6); ctx.fill();
    ctx.fillStyle = '#3a0d0d';
    ctx.fillRect(x, y, w, 22);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#7dff5a');
    grad.addColorStop(0.6, '#ffd23e');
    grad.addColorStop(1, '#ff4d2e');
    ctx.fillStyle = grad;
    const fw = Math.max(0, w * pct);
    if (flip) ctx.fillRect(x + w - fw, y, fw, 22);
    else ctx.fillRect(x, y, fw, 22);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, 22);
    ctx.restore();
  }

  drawHUD(match, input) {
    const ctx = this.ctx;
    const p1 = match.p1, p2 = match.p2;
    // Health bars + names + round pips.
    this.healthBar(ctx, 40, 26, 470, p1.health / 100, false, p1.def.color);
    this.healthBar(ctx, 770, 26, 470, p2.health / 100, true, p2.def.color);
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 4;
    ctx.strokeText('P1  KIRA', 44, 76);
    ctx.fillText('P1  KIRA', 44, 76);
    ctx.textAlign = 'right';
    ctx.strokeText('VOLT  P2', 1236, 76);
    ctx.fillText('VOLT  P2', 1236, 76);
    // Round pips.
    for (let i = 0; i < 2; i++) {
      circle(ctx, 52 + i * 26, 92, 8, i < p1.roundsWon ? '#ffd23e' : 'rgba(255,255,255,0.25)');
      circle(ctx, 1228 - i * 26, 92, 8, i < p2.roundsWon ? '#ffd23e' : 'rgba(255,255,255,0.25)');
    }
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('EMBER BLADE DANCER', 44, 112);
    ctx.textAlign = 'right';
    ctx.fillText('STORM BRAWLER', 1236, 112);
    // Meter bars.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(40, 120, 470, 10);
    ctx.fillRect(770, 120, 470, 10);
    ctx.fillStyle = p1.def.glow;
    ctx.fillRect(40, 120, 470 * (p1.meter / 100), 10);
    ctx.fillStyle = p2.def.glow;
    ctx.fillRect(770 + 470 * (1 - p2.meter / 100), 120, 470 * (p2.meter / 100), 10);
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(p1.meter >= 50 ? 'SPECIAL READY  (L)' : 'METER', 44, 146);
    ctx.textAlign = 'right';
    ctx.fillText(p2.meter >= 50 ? 'SPECIAL READY  (B)' : 'METER', 1236, 146);
    // Timer + stage label + position strip (minimap).
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    circle(ctx, 640, 52, 36, 'rgba(0,0,0,0.6)');
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(640, 52, 36, 0, Math.PI * 2); ctx.stroke();
    const secs = Math.max(0, Math.ceil(match.timer / 60));
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = secs <= 10 ? '#ff4d2e' : '#ffffff';
    ctx.fillText(String(secs), 640, 63);
    ctx.font = 'bold 12px sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('THE TWIN FORGE', 640, 104);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`ROUND ${match.round} / 3   BEST OF 3`, 640, 120);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(600, 134); ctx.lineTo(680, 134); ctx.stroke();
    circle(ctx, 600 + (p1.x - 70) / 1140 * 80, 134, 4, p1.def.color);
    circle(ctx, 600 + (p2.x - 70) / 1140 * 80, 134, 4, p2.def.color);
    // Combo counters.
    if (p1.combo >= 2) {
      ctx.textAlign = 'left';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillStyle = p1.def.glow;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 5;
      ctx.strokeText(`${p1.combo} HITS`, 44, 210);
      ctx.fillText(`${p1.combo} HITS`, 44, 210);
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('COMBO', 46, 232);
    }
    if (p2.combo >= 2) {
      ctx.textAlign = 'right';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillStyle = p2.def.glow;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 5;
      ctx.strokeText(`${p2.combo} HITS`, 1236, 210);
      ctx.fillText(`${p2.combo} HITS`, 1236, 210);
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('COMBO', 1234, 232);
    }
    this.drawMovePads(match, input);
    // Announcements (the match-end overlay draws its own banner, so skip it there).
    if (match.announce && match.announceT > 0 && match.phase !== 'title' && match.phase !== 'matchEnd') {
      const a = match.phase === 'intro' ? Math.min(1, (90 - match.announceT) / 12) : 1;
      ctx.save();
      ctx.translate(640, 300);
      ctx.scale(1 + (1 - a) * 0.6, 1 + (1 - a) * 0.6);
      ctx.globalAlpha = Math.min(1, match.announceT / 20);
      ctx.font = 'bold 84px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      ctx.lineWidth = 10;
      ctx.strokeText(match.announce, 0, 0);
      const grad = ctx.createLinearGradient(0, -60, 0, 20);
      grad.addColorStop(0, '#ffd23e');
      grad.addColorStop(1, '#ff4d2e');
      ctx.fillStyle = grad;
      ctx.fillText(match.announce, 0, 0);
      ctx.restore();
    }
    if (match.phase === 'matchEnd' && match.winner) {
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Press R or click REMATCH to fight again', 640, 392);
    }
  }

  drawMovePads(match, input) {
    const ctx = this.ctx;
    const labels = [
      ['JAB', 'F', 'jab'], ['CROSS', 'G', 'cross'], ['KICK', 'H', 'kick'],
      ['SWEEP', 'J', 'sweep'], ['UPPER', 'K', 'uppercut'], ['SPECIAL', 'L', 'special'],
    ];
    const labels2 = [
      ['JAB', ',', 'jab'], ['CROSS', '.', 'cross'], ['KICK', '/', 'kick'],
      ['SWEEP', 'M', 'sweep'], ['UPPER', 'N', 'uppercut'], ['SPECIAL', 'B', 'special'],
    ];
    input.padRects = [];
    const drawRow = (list, x0, def, player) => {
      list.forEach(([name, key, move], i) => {
        const x = x0 + i * 62;
        const y = 668;
        const ready = move !== 'special' || (player === 1 ? match.p1.meter >= 50 : match.p2.meter >= 50);
        ctx.fillStyle = ready ? 'rgba(0,0,0,0.62)' : 'rgba(0,0,0,0.35)';
        rr(ctx, x, y, 56, 40, 6); ctx.fill();
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 2;
        rr(ctx, x, y, 56, 40, 6); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(name, x + 28, y + 16);
        ctx.fillStyle = '#ffd23e';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(key, x + 28, y + 32);
        input.padRects.push({ x, y, w: 56, h: 40, player, move });
      });
    };
    drawRow(labels, 40, match.p1.def, 1);
    drawRow(labels2, 868, match.p2.def, 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A/D move   W jump   S block', 640, 678);
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('click a move pad or use keys  ·  C CPU  ·  M music  ·  R rematch', 640, 696);
  }

  drawTitle(match, input) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(10,6,20,0.72)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    const grad = ctx.createLinearGradient(0, 120, 0, 220);
    grad.addColorStop(0, '#ffd23e');
    grad.addColorStop(1, '#ff4d2e');
    ctx.fillStyle = grad;
    ctx.font = 'bold 96px sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 12;
    ctx.strokeText('EMBER CLASH', 640, 200);
    ctx.fillText('EMBER CLASH', 640, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('TWIN FORGE DUEL', 640, 244);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('2 fighters  ·  12 moves  ·  3 rounds  ·  combos  ·  KOs', 640, 282);
    // Fighter cards.
    for (const [f, x] of [[match.p1, 400], [match.p2, 880]]) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      rr(ctx, x - 170, 320, 340, 150, 12); ctx.fill();
      ctx.strokeStyle = f.def.color;
      ctx.lineWidth = 3;
      rr(ctx, x - 170, 320, 340, 150, 12); ctx.stroke();
      ctx.fillStyle = f.def.color;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(f.def.name, x, 362);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(f.def.title, x, 392);
      ctx.fillStyle = '#cbb8d8';
      ctx.font = '15px sans-serif';
      ctx.fillText(f.def.blurb, x, 420);
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(f.player === 1 ? 'P1: A/D/W/S + F G H J K L' : 'P2: ARROWS + , . / M N B', x, 448);
    }
    // Start button.
    ctx.fillStyle = '#ff4d2e';
    rr(ctx, 520, 510, 240, 60, 10); ctx.fill();
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    rr(ctx, 520, 510, 240, 60, 10); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('START FIGHT', 640, 549);
    ctx.fillStyle = '#cbb8d8';
    ctx.font = '15px sans-serif';
    ctx.fillText('Best of 3 rounds · 60 second timer · first to 2 round wins takes the forge', 640, 606);
    ctx.fillText('Press C for a CPU opponent · every sound is synthesized live, no audio files', 640, 630);
    input.startRect = { x: 520, y: 510, w: 240, h: 60 };
  }

  draw(match, input) {
    const ctx = this.ctx;
    this.time += 16;
    ctx.clearRect(0, 0, 1280, 720);
    ctx.save();
    if (match.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
    }
    this.drawStage(match);
    this.drawFighter(match.p1);
    this.drawFighter(match.p2);
    this.drawProjectiles(match);
    this.drawParticles(match);
    ctx.restore();
    if (match.phase === 'title') {
      this.drawHUD(match, input);
      this.drawTitle(match, input);
      return;
    }
    this.drawHUD(match, input);
    if (match.phase === 'matchEnd') {
      ctx.fillStyle = 'rgba(10,6,20,0.55)';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.textAlign = 'center';
      ctx.font = 'bold 72px sans-serif';
      ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      ctx.lineWidth = 10;
      ctx.strokeText(match.announce, 640, 300);
      const grad = ctx.createLinearGradient(0, 240, 0, 320);
      grad.addColorStop(0, '#ffd23e');
      grad.addColorStop(1, '#ff4d2e');
      ctx.fillStyle = grad;
      ctx.fillText(match.announce, 640, 300);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px sans-serif';
      const loser = match.loser;
      ctx.fillText(`${match.winner.def.name} ${match.winner.roundsWon}  —  ${loser ? loser.roundsWon : 0} ${loser ? loser.def.name : ''}`, 640, 356);
      ctx.fillStyle = '#ff4d2e';
      rr(ctx, 520, 420, 240, 60, 10); ctx.fill();
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 3;
      rr(ctx, 520, 420, 240, 60, 10); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('REMATCH', 640, 458);
      input.rematchRect = { x: 520, y: 420, w: 240, h: 60 };
    }
  }
}
