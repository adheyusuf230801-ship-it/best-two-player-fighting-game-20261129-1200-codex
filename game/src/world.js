import { STEP, ARENA, MOVES, ROUND_FRAMES, INTRO_FRAMES, idle } from './config.js';
import { makeFighter, advance, separate, phase } from './fighters.js';

export function createWorld(seed = 1) {
  let randomState = Number(seed) >>> 0 || 1;
  const random = () => {
    randomState ^= randomState << 13;
    randomState ^= randomState >>> 17;
    randomState ^= randomState << 5;
    return (randomState >>> 0) / 4294967296;
  };
  const state = {
    screen: 'title', fighters: [makeFighter(0), makeFighter(1)], wins: [0, 0],
    round: 1, timer: ROUND_FRAMES, remaining: ROUND_FRAMES, winner: null, reason: '',
    paused: false, cpu: false, intro: 0, freeze: 0, endAge: 0, events: [],
    time: 0, tick: 0, clock: 0, particles: [], shake: 0, callout: '', callAge: 0,
  };
  let aiAge = 0, aiCommand = idle();
  function burst(x, y, blocked = false, count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2, speed = 110 + random() * 410;
      state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        age: 0, life: 15 + Math.floor(random() * 15), size: 1 + random() * 3, blocked });
    }
    if (state.particles.length > 160) state.particles.splice(0, state.particles.length - 160);
  }
  function resetRound() {
    Object.assign(state, { screen: 'fight', fighters: [makeFighter(0), makeFighter(1)],
      timer: ROUND_FRAMES, remaining: ROUND_FRAMES, winner: null, reason: '', paused: false,
      intro: INTRO_FRAMES, freeze: 0, endAge: 0, particles: [], shake: 0, callout: '', callAge: 0 });
    aiAge = 0; aiCommand = idle();
    state.events = ['round'];
  }
  function start() {
    state.wins = [0, 0]; state.round = 1;
    resetRound();
  }
  function nextRound() {
    if (state.screen !== 'roundEnd') return;
    state.round++; resetRound();
  }
  function finish(winner, reason) {
    state.winner = winner; state.reason = reason; state.endAge = 0;
    if (winner !== null) state.wins[winner]++;
    state.screen = winner !== null && state.wins[winner] >= 2 ? 'matchEnd' : 'roundEnd';
    state.events.push('ko');
  }
  function cpuCommand() {
    const me = state.fighters[1], foe = state.fighters[0];
    const distance = Math.abs(me.x - foe.x);
    if (aiAge-- <= 0) {
      aiAge = 9 + Math.floor(random() * 13);
      const threat = foe.attack && phase(foe) !== 'recover' && distance < 215;
      const guard = !!threat && random() < .68;
      aiCommand = { axis: distance > 137 ? Math.sign(foe.x - me.x) : distance < 85 ? -Math.sign(foe.x - me.x) : 0,
        block: guard, jump: !guard && random() < .065, light: false, heavy: false };
      if (!guard && distance < 173 && random() < .8) {
        aiCommand[distance > 113 || random() < .34 ? 'heavy' : 'light'] = true;
      }
    }
    const result = { ...aiCommand };
    aiCommand.jump = aiCommand.light = aiCommand.heavy = false;
    return result;
  }
  function step(dt = STEP, commands = []) {
    state.events = [];
    if (state.paused) return;
    // One call is one simulation frame; the browser accumulator supplies fixed steps.
    dt = STEP;
    state.tick++; state.clock++; state.time += dt;
    state.shake *= .8;
    state.callAge = Math.max(0, state.callAge - 1);
    for (const p of state.particles) {
      p.age++; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 590 * dt;
    }
    state.particles = state.particles.filter(p => p.age < p.life);
    if (state.screen === 'title') return;
    if (state.screen !== 'fight') { state.endAge++; return; }
    if (state.intro > 0) {
      if (--state.intro === 30) state.events.push('start');
      return;
    }
    if (state.freeze > 0) { state.freeze--; return; }
    const inputs = [commands[0] || idle(), state.cpu ? cpuCommand() : commands[1] || idle()];
    const [a, b] = state.fighters;
    advance(a, inputs[0], b, dt); advance(b, inputs[1], a, dt);
    separate(a, b);
    // Snapshot contacts before applying stun so two live attacks can trade fairly.
    const contacts = [];
    for (const f of state.fighters) {
      const enemy = state.fighters[1 - f.id];
      if (!f.attack || f.attack.hit || phase(f) !== 'active') continue;
      const move = MOVES[f.attack.kind], dx = enemy.x - f.x;
      if (dx * f.face <= 0 || Math.abs(dx) > move.range || Math.abs(enemy.y - f.y) > 108) continue;
      const blocked = enemy.guard && enemy.grounded && enemy.face * (f.x - enemy.x) > 0;
      contacts.push({ f, enemy, move, blocked, counter: enemy.attack && phase(enemy) === 'wind' });
      f.attack.hit = true;
    }
    for (const { f, enemy, move, blocked, counter } of contacts) {
      enemy.hp = Math.max(0, enemy.hp - (blocked ? move.chip : move.damage));
      enemy.stun = blocked ? 10 : move.stun;
      enemy.vx = f.face * move.push * (blocked ? .4 : 1);
      if (!blocked) { enemy.attack = null; enemy.bufferAge = 0; enemy.buffer = null; enemy.flash = 9; }
      state.freeze = Math.max(state.freeze, blocked ? 3 : move.stop);
      state.shake = Math.max(state.shake, blocked ? 2 : move.damage * .45);
      state.callout = blocked ? 'GUARD / CHIP DAMAGE' : counter ? 'COUNTER STRIKE' : move === MOVES.heavy ? 'HEAVY IMPACT' : 'CLEAN STRIKE';
      state.callAge = 65;
      state.events.push(blocked ? 'block' : 'hit');
      burst(enemy.x - f.face * 13, enemy.y - 91, blocked, blocked ? 12 : 24);
    }
    state.remaining = state.timer = Math.max(0, state.remaining - 1);
    if (a.hp <= 0 || b.hp <= 0) finish(a.hp === b.hp ? null : a.hp > b.hp ? 0 : 1, a.hp === b.hp ? 'DOUBLE KNOCKOUT' : 'KNOCKOUT');
    else if (state.remaining === 0) finish(a.hp === b.hp ? null : a.hp > b.hp ? 0 : 1, a.hp === b.hp ? 'TIME / DRAW' : 'TIME EXPIRED');
  }
  return { state, start, nextRound, step, burst };
}
