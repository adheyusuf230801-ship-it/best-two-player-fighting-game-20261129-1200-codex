export function createAudio() {
  let context = null, unavailable = false;
  function unlock() {
    if (unavailable) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) { unavailable = true; return; }
      context ||= new Audio();
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch { unavailable = true; }
  }
  function play(event) {
    try {
      if (!context || context.state !== 'running') return;
      const sounds = {
        hit: [145, 44, .14, 'sawtooth', .09], block: [610, 180, .09, 'triangle', .1],
        ko: [185, 32, .65, 'sawtooth', .09], round: [330, 660, .22, 'sine', .1],
        start: [440, 880, .24, 'square', .045], ui: [520, 780, .08, 'sine', .08],
      };
      const [from, to, length, type, volume] = sounds[event] || sounds.ui;
      const now = context.currentTime, oscillator = context.createOscillator(), gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(to, now + length);
      gain.gain.setValueAtTime(.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + .006);
      gain.gain.exponentialRampToValueAtTime(.001, now + length);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(now); oscillator.stop(now + length + .02);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    } catch { /* Audio support is optional, including disconnected output devices. */ }
  }
  return { unlock, play };
}
