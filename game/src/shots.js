import { MOVES } from './config.js';

export function stageShot(name, world) {
  if (name === 'title') return;
  world.start();
  const s = world.state, [a, b] = s.fighters;
  Object.assign(s, { intro: 0, clock: 173, tick: 173, time: 173 / 60,
    round: 2, wins: [1, 0], timer: 2460, remaining: 2460, events: [] });
  Object.assign(a, { x: 567, hp: 76, ghost: 76, face: 1 });
  Object.assign(b, { x: 725, hp: 54, ghost: 71, face: -1, stun: 25, flash: 7, vx: 540 });
  a.attack = { kind: 'heavy', age: MOVES.heavy.wind + 2, hit: true };
  s.callout = 'HEAVY IMPACT'; s.callAge = 60;
  world.burst(705, 475, false, 30);
  for (const p of s.particles) { p.x += p.vx * .027; p.y += p.vy * .027; }
  if (name === 'win') {
    Object.assign(s, { screen: 'matchEnd', wins: [2, 1], round: 3,
      winner: 0, reason: 'KNOCKOUT', endAge: 120, particles: [], callAge: 0 });
    Object.assign(a, { x: 434, hp: 39, ghost: 39, attack: null });
    Object.assign(b, { x: 856, hp: 0, ghost: 0, stun: 0, flash: 0 });
  }
}
