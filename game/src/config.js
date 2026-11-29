export const STEP = 1 / 60;
export const ARENA = { width: 1280, height: 720, floor: 566, left: 70, right: 1210 };
export const ROUND_FRAMES = 3600;
export const INTRO_FRAMES = 90;
export const ROSTER = [
  { name: 'SABLE', title: 'THE CINDER BLADE', color: '#ef6870', shade: '#8d3548', speed: 282 },
  { name: 'VIREO', title: 'THE JADE SENTINEL', color: '#72dfbb', shade: '#287467', speed: 292 },
];
export const MOVES = {
  light: { wind: 6, live: 4, recover: 14, range: 110, damage: 7, chip: 1, stun: 17, push: 220, stop: 4 },
  heavy: { wind: 24, live: 6, recover: 32, range: 174, damage: 17, chip: 3, stun: 28, push: 540, stop: 8 },
};
export const PALETTE = { cream: '#f2e4c8', gold: '#d9b77b', muted: '#99aaa6', ink: '#101c21' };
export const idle = () => ({ axis: 0, jump: false, block: false, light: false, heavy: false });
