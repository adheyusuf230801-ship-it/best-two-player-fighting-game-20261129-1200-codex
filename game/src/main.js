import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { STEP, idle } from './config.js';

const params = new URLSearchParams(location.search);
const world = createWorld(Number(params.get('seed') || 1));
const s = world.state, canvas = document.getElementById('game');
const renderer = createRenderer(canvas), audio = createAudio();
const status = document.getElementById('status');
let muted = false, previous = null, accumulator = 0;
const input = createInput(() => audio.unlock());
canvas.addEventListener('pointerdown', () => { audio.unlock(); canvas.focus(); });
function announce() {
  const text = s.paused ? 'Paused · P, Escape or Enter to resume' : s.screen === 'title'
    ? `Enter to duel · 1: ${s.cpu ? 'CPU opponent' : 'two local players'} · M: sound ${muted ? 'off' : 'on'}`
    : s.screen === 'fight' ? `Round ${s.round} · ${s.intro > 30 ? 'Ready your blade' : s.intro > 0 ? 'Fight!' : s.cpu ? 'Solo sparring' : 'Local two player'} · Score ${s.wins.join('–')} · P: pause · M: sound ${muted ? 'off' : 'on'}`
    : `${s.winner === null ? 'Draw' : s.fighters[s.winner].name + ' wins'} · ${s.reason} · Enter: ${s.screen === 'matchEnd' ? 'rematch' : 'next round'}`;
  if (status.textContent !== text) status.textContent = text;
}
function controls() {
  if (input.take('KeyM')) { muted = !muted; if (!muted) audio.play('ui'); }
  if (input.take('Digit1') && s.screen === 'title') { s.cpu = !s.cpu; if (!muted) audio.play('ui'); }
  const pausePressed = input.take('KeyP'), escapePressed = input.take('Escape');
  if ((pausePressed || escapePressed) && s.screen === 'fight') {
    s.paused = !s.paused; accumulator = 0; previous = null;
    input.clear();
  }
  if (input.take('Enter')) {
    let newRound = false;
    if (s.paused) s.paused = false;
    else if (s.screen === 'title' || s.screen === 'matchEnd') { world.start(); newRound = true; }
    else if (s.screen === 'roundEnd') { world.nextRound(); newRound = true; }
    accumulator = 0; previous = null;
    input.clear();
    if (newRound) {
      if (!muted) for (const event of s.events) audio.play(event);
      s.events = [];
    }
  }
}
function pause() {
  if (s.screen === 'fight') s.paused = true;
  input.clear(); accumulator = 0; previous = null;
  renderer.draw(s); announce();
}
addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
const shot = params.get('shot');
if (['title', 'fight', 'win'].includes(shot)) {
  stageShot(shot, world); renderer.draw(s); announce(); window.__shotReady = true;
} else {
  renderer.draw(s); announce();
  function frame(timestamp) {
    controls();
    if (previous !== null) accumulator += Math.min((timestamp - previous) / 1000, .1);
    previous = timestamp;
    while (accumulator >= STEP) {
      // Do not carry a countdown key press into the first active exchange.
      if (s.intro === 1) input.clear();
      const accepting = s.screen === 'fight' && !s.paused && s.intro === 0 && s.freeze === 0;
      world.step(STEP, accepting ? [input.player(0), input.player(1)] : [idle(), idle()]);
      if (!muted) for (const event of s.events) audio.play(event);
      accumulator -= STEP;
    }
    renderer.draw(s); announce(); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
