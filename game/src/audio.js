// Sound made from oscillators and filtered noise, so the game ships no audio files. The context
// wakes on the first click; before that every call is silent.
let context = null;
let muted = false;

export function wakeAudio() {
  if (context === null && typeof window.AudioContext === 'function') context = new window.AudioContext();
  if (context !== null && context.state === 'suspended') context.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, start, length, type, gain, slideTo = null) {
  if (context === null || muted) return;
  const osc = context.createOscillator();
  const amp = context.createGain();
  const at = context.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, at + length);
  amp.gain.setValueAtTime(gain, at);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(amp).connect(context.destination);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function noise(length, gain, cutoff) {
  if (context === null || muted) return;
  const frames = Math.floor(context.sampleRate * length);
  const buffer = context.createBuffer(1, frames, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < frames; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / frames);
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const amp = context.createGain();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  amp.gain.value = gain;
  source.buffer = buffer;
  source.connect(filter).connect(amp).connect(context.destination);
  source.start();
}

export const sounds = {
  till: () => { noise(0.18, 0.5, 700); tone(110, 0, 0.12, 'triangle', 0.25, 70); },
  plant: () => { tone(420, 0, 0.1, 'sine', 0.22, 640); tone(640, 0.08, 0.12, 'sine', 0.18); },
  water: () => noise(0.45, 0.4, 3200),
  refill: () => { noise(0.5, 0.35, 1800); tone(300, 0, 0.4, 'sine', 0.12, 560); },
  harvest: () => { tone(523, 0, 0.12, 'triangle', 0.25); tone(784, 0.09, 0.2, 'triangle', 0.25); },
  sell: () => { tone(988, 0, 0.1, 'square', 0.12); tone(1319, 0.08, 0.28, 'square', 0.12); },
  buy: () => tone(660, 0, 0.12, 'square', 0.1, 440),
  deny: () => tone(150, 0, 0.18, 'sawtooth', 0.12, 100),
  night: () => { tone(392, 0, 0.5, 'sine', 0.2); tone(330, 0.3, 0.5, 'sine', 0.2); tone(262, 0.6, 0.9, 'sine', 0.2); },
  dawn: () => { tone(262, 0, 0.3, 'sine', 0.18); tone(330, 0.15, 0.3, 'sine', 0.18); tone(392, 0.3, 0.3, 'sine', 0.18); tone(523, 0.45, 0.6, 'sine', 0.18); },
  fanfare: () => { for (let index = 0; index < 5; index += 1) tone(392 * 2 ** (index / 4), index * 0.14, 0.4, 'triangle', 0.2); },
};
