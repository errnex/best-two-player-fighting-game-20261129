// Ember Clash screenshot staging: ?shot=start|fight|clash|ko puts the match in a
// fixed, readable state so each screenshot is a real render of the game's code.
// The game sets window.__shotReady once the staged frame has been drawn.

import { MOVES } from './config.js';

export function stageShot(match, name) {
  const p1 = match.p1;
  const p2 = match.p2;
  if (name === 'start') {
    match.phase = 'title';
    match.phaseT = 0;
    p1.x = 430; p2.x = 850;
    p1.health = 100; p2.health = 100;
    p1.meter = 62; p2.meter = 55;
    match.timer = 60 * 60;
    return;
  }
  if (name === 'fight') {
    match.phase = 'fight';
    match.phaseT = 30;
    match.round = 1;
    match.timer = 47 * 60;
    p1.x = 520; p2.x = 640;
    p1.health = 78; p2.health = 64;
    p1.meter = 58; p2.meter = 34;
    p1.roundsWon = 0; p2.roundsWon = 1;
    p1.combo = 3; p1.comboT = 60;
    p2.state = 'hurt'; p2.stateT = 4; p2.flash = 4;
    p1.startMove('cross');
    p1.moveT = MOVES.cross.startup + 1;
    match.burst(636, p2.y - 120, '#ffb03a', 26, 8);
    match.burst(636, p2.y - 120, '#ffffff', 10, 5);
    match.announce = '';
    match.announceT = 0;
    return;
  }
  if (name === 'clash') {
    match.phase = 'fight';
    match.phaseT = 30;
    match.round = 2;
    match.timer = 33 * 60;
    p1.x = 560; p2.x = 720;
    p1.health = 52; p2.health = 48;
    p1.meter = 100; p2.meter = 100;
    p1.roundsWon = 1; p2.roundsWon = 1;
    p1.startMove('special');
    p1.moveT = MOVES.special.startup + 2;
    p2.startMove('special');
    p2.moveT = MOVES.special.startup + 2;
    p1.projectile = null;
    match.projectiles = [
      { x: 640, y: p1.y - 96, vx: 9, life: 60, damage: 10, color: p1.def.specialColor },
      { x: 640, y: p2.y - 96, vx: -9, life: 60, damage: 10, color: p2.def.specialColor },
    ];
    match.burst(640, p1.y - 100, '#ffffff', 24, 8);
    match.burst(640, p1.y - 100, '#ff7a1a', 16, 6);
    match.announce = '';
    match.announceT = 0;
    return;
  }
  if (name === 'win') {
    match.phase = 'matchEnd';
    match.phaseT = 40;
    match.round = 3;
    match.timer = 8 * 60;
    p1.x = 540; p2.x = 780;
    p1.health = 41; p2.health = 0;
    p1.meter = 40; p2.meter = 10;
    p1.roundsWon = 2; p2.roundsWon = 1;
    p2.state = 'ko'; p2.stateT = 20;
    p1.state = 'win'; p1.stateT = 20;
    match.winner = p1;
    match.loser = p2;
    match.announce = 'KIRA WINS THE FORGE';
    match.announceT = 9999;
    return;
  }
  if (name === 'ko') {
    match.phase = 'roundEnd';
    match.phaseT = 40;
    match.round = 3;
    match.timer = 12 * 60;
    p1.x = 540; p2.x = 760;
    p1.health = 34; p2.health = 0;
    p1.meter = 88; p2.meter = 20;
    p1.roundsWon = 1; p2.roundsWon = 1;
    p1.combo = 5; p1.comboT = 60;
    p2.state = 'ko'; p2.stateT = 20;
    p1.state = 'win'; p1.stateT = 20;
    match.winner = p1;
    match.loser = p2;
    match.announce = 'K.O.!';
    match.announceT = 90;
    match.burst(760, p2.y - 90, '#7ad4ff', 20, 7);
    return;
  }
}
