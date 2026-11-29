import { ARENA, ROSTER, MOVES } from './config.js';
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export function makeFighter(id) {
  return { ...ROSTER[id], id, x: id ? 900 : 380, y: ARENA.floor, vx: 0, vy: 0,
    face: id ? -1 : 1, hp: 100, ghost: 100, grounded: true, guard: false,
    stun: 0, flash: 0, attack: null, stride: 0, buffer: null, bufferAge: 0 };
}
export function phase(f) {
  if (!f.attack) return 'idle';
  const m = MOVES[f.attack.kind], t = f.attack.age;
  return t < m.wind ? 'wind' : t < m.wind + m.live ? 'active' : 'recover';
}
export function advance(f, cmd, enemy, dt) {
  f.flash = Math.max(0, f.flash - 1);
  f.ghost = Math.max(f.hp, f.ghost - .42);
  if (cmd.heavy || cmd.light) { f.buffer = cmd.heavy ? 'heavy' : 'light'; f.bufferAge = 7; }
  else if (f.bufferAge > 0) f.bufferAge--;
  if (f.attack) {
    const m = MOVES[f.attack.kind];
    if (++f.attack.age >= m.wind + m.live + m.recover) f.attack = null;
  }
  if (!f.stun && !f.attack) f.face = enemy.x < f.x ? -1 : 1;
  f.guard = false;
  if (f.stun > 0) { f.stun--; f.vx *= .88; }
  else {
    f.guard = cmd.block && f.grounded && !f.attack;
    f.vx = f.attack ? f.vx * .72 : f.guard ? 0 : cmd.axis * f.speed;
    if (f.guard) { f.buffer = null; f.bufferAge = 0; }
    if (!f.guard && !f.attack) {
      if (cmd.jump && f.grounded) { f.vy = -735; f.grounded = false; }
      if (f.bufferAge > 0) {
        f.attack = { kind: f.buffer, age: 0, hit: false };
        f.bufferAge = 0; f.buffer = null; f.vx = 0;
      }
    }
  }
  f.x = clamp(f.x + f.vx * dt, ARENA.left, ARENA.right);
  f.vy += 1920 * dt; f.y = Math.min(ARENA.floor, f.y + f.vy * dt);
  f.grounded = f.y === ARENA.floor;
  if (f.grounded) f.vy = 0;
  f.stride += Math.abs(f.vx) * dt / 15;
}
export function separate(a, b) {
  if (Math.abs(a.y - b.y) > 120) return;
  const sign = b.x >= a.x ? 1 : -1, penetration = 62 - Math.abs(b.x - a.x);
  if (penetration <= 0) return;
  a.x = clamp(a.x - sign * penetration / 2, ARENA.left, ARENA.right);
  b.x = clamp(b.x + sign * penetration / 2, ARENA.left, ARENA.right);
  const remaining = 62 - Math.abs(b.x - a.x);
  if (remaining > 0) {
    if (a.x === ARENA.left || a.x === ARENA.right) b.x = clamp(b.x + sign * remaining, ARENA.left, ARENA.right);
    else a.x = clamp(a.x - sign * remaining, ARENA.left, ARENA.right);
  }
}
