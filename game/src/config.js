// Ember Clash config: arena size, tuning, the two fighters and their 12 moves.
// Every number here is original tuning for this game.

export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 588,
  leftWall: 70,
  rightWall: 1210,
  roundTime: 60,
  roundsToWin: 2,
  walkSpeed: 3.4,
  jumpSpeed: 12.5,
  gravity: 0.72,
};

export const MOVES = {
  jab:      { name: 'Jab',        startup: 4,  active: 3, recovery: 6,  range: 78,  damage: 4,  knock: 2.2, lift: 0,  chip: 0, meter: 8,  hitstop: 3, special: false },
  cross:    { name: 'Cross',      startup: 7,  active: 3, recovery: 10, range: 96,  damage: 6,  knock: 3.4, lift: 0,  chip: 1, meter: 10, hitstop: 4, special: false },
  kick:     { name: 'Roundhouse', startup: 11, active: 4, recovery: 14, range: 138, damage: 9,  knock: 5.0, lift: 0,  chip: 1, meter: 12, hitstop: 5, special: false },
  sweep:    { name: 'Sweep',      startup: 9,  active: 4, recovery: 16, range: 116, damage: 7,  knock: 4.2, lift: 0,  chip: 1, meter: 11, hitstop: 4, special: false, knockdown: true },
  uppercut: { name: 'Uppercut',   startup: 10, active: 5, recovery: 18, range: 86,  damage: 11, knock: 4.6, lift: 7,  chip: 1, meter: 14, hitstop: 6, special: false },
  special:  { name: 'Special',    startup: 14, active: 6, recovery: 22, range: 170, damage: 16, knock: 7.0, lift: 3,  chip: 3, meter: -50, hitstop: 8, special: true },
};

export const MOVE_KEYS_P1 = ['jab', 'cross', 'kick', 'sweep', 'uppercut', 'special'];
export const MOVE_KEYS_P2 = ['jab', 'cross', 'kick', 'sweep', 'uppercut', 'special'];

export const FIGHTERS = {
  kira: {
    id: 'kira',
    name: 'KIRA',
    title: 'Ember Blade Dancer',
    color: '#ff4d2e',
    dark: '#a11f0e',
    glow: '#ffb03a',
    accent: '#ffd23e',
    skin: '#e8b08a',
    gi: '#c22a18',
    giDark: '#7d1608',
    belt: '#ffd23e',
    hair: '#2b0f08',
    height: 158,
    width: 52,
    speed: 3.7,
    specialName: 'Ember Slash',
    specialColor: '#ff7a1a',
    blurb: 'Blade-dancer of the burning forge.',
  },
  volt: {
    id: 'volt',
    name: 'VOLT',
    title: 'Storm Brawler',
    color: '#2e9bff',
    dark: '#0e3aa1',
    glow: '#7ad4ff',
    accent: '#bfe9ff',
    skin: '#c98d5f',
    gi: '#1d4fd7',
    giDark: '#0d2a72',
    belt: '#bfe9ff',
    hair: '#e8ecff',
    height: 172,
    width: 62,
    speed: 3.1,
    specialName: 'Storm Rush',
    specialColor: '#4db8ff',
    blurb: 'Brawler who wrestles lightning.',
  },
};

export const STAGE = {
  name: 'THE TWIN FORGE',
  sub: 'Foundry District, dusk',
  skyTop: '#2a1740',
  skyMid: '#7a2b4d',
  skyLow: '#e86a2c',
  sun: '#ffd9a0',
  furnace: '#1c1026',
  glow: '#ff8c2e',
  lava: '#ff5a1a',
  lavaHot: '#ffd23e',
  stone: '#4a4450',
  stoneDark: '#332e38',
  stoneLight: '#6b6472',
};
