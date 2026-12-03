export type GuoyueVoice = 'guzheng' | 'bianzhong' | 'dizi';

export interface GuoyueOption {
  id: GuoyueVoice;
  label: string;
  description: string;
}

export const GUOYUE_OPTIONS: GuoyueOption[] = [
  {
    id: 'guzheng',
    label: '古箏五聲',
    description: '宮商角徵羽撥弦泛音，清雅悠揚',
  },
  {
    id: 'bianzhong',
    label: '編鐘雅韻',
    description: '青銅古鐘溫潤共鳴，餘韻沉穩',
  },
  {
    id: 'dizi',
    label: '竹笛清音',
    description: '空靈竹笛五聲旋律，輕柔提示',
  },
];

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioContextClass();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/** Subtle ceramic lid / woodblock cue when starting a steep */
export function playStartCue(volume = 0.7): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(587.33, now); // D5
  osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.14);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.14 * volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

function pluckGuzhengNote(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  volume: number,
): void {
  // Fundamental triangle + 2nd harmonic sine through decaying low-pass filter
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 5.2, startTime);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.4, startTime + duration);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, startTime);
  masterGain.gain.linearRampToValueAtTime(0.28 * volume, startTime + 0.008);
  masterGain.gain.exponentialRampToValueAtTime(0.06 * volume, startTime + duration * 0.45);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, startTime);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sawtooth';
  osc2.frequency.setValueAtTime(freq * 2, startTime);
  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(0.16, startTime);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + duration + 0.05);
  osc2.stop(startTime + duration + 0.05);
}

function strikeBianzhongNote(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  volume: number,
): void {
  // Bronze chime overtone ratios (fundamental + minor third-ish bell partial + octave)
  const partials = [
    { ratio: 1, amp: 0.24, decay: duration },
    { ratio: 2.0, amp: 0.1, decay: duration * 0.72 },
    { ratio: 2.98, amp: 0.05, decay: duration * 0.45 },
  ];

  partials.forEach(({ ratio, amp, decay }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * ratio, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(amp * volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + decay + 0.05);
  });
}

function blowDiziNote(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  volume: number,
): void {
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const vibrato = ctx.createOscillator();
  const vibratoGain = ctx.createGain();
  const harmonicGain = ctx.createGain();
  const masterGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  harmonic.type = 'triangle';
  harmonic.frequency.setValueAtTime(freq * 2, startTime);
  harmonicGain.gain.setValueAtTime(0.08, startTime);

  vibrato.type = 'sine';
  vibrato.frequency.setValueAtTime(5.2, startTime);
  vibratoGain.gain.setValueAtTime(freq * 0.009, startTime);

  vibrato.connect(vibratoGain);
  vibratoGain.connect(osc.frequency);

  masterGain.gain.setValueAtTime(0.0001, startTime);
  masterGain.gain.linearRampToValueAtTime(0.22 * volume, startTime + 0.09);
  masterGain.gain.setValueAtTime(0.2 * volume, startTime + duration * 0.7);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(masterGain);
  harmonic.connect(harmonicGain);
  harmonicGain.connect(masterGain);
  masterGain.connect(ctx.destination);

  osc.start(startTime);
  harmonic.start(startTime);
  vibrato.start(startTime);
  osc.stop(startTime + duration + 0.05);
  harmonic.stop(startTime + duration + 0.05);
  vibrato.stop(startTime + duration + 0.05);
}

/** Play a complete traditional Chinese pentatonic alert melody */
export function playGuoyueMelody(voice: GuoyueVoice, volume = 0.8): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  const now = ctx.currentTime + 0.03;

  // D major pentatonic: D4(293.66), E4(329.63), F#4(369.99), A4(440), B4(493.88), D5(587.33), E5(659.25), F#5(739.99), A5(880)
  if (voice === 'guzheng') {
    const phrase = [
      { freq: 440.0, offset: 0.0, dur: 1.2 }, // A4
      { freq: 493.88, offset: 0.14, dur: 1.1 }, // B4
      { freq: 587.33, offset: 0.28, dur: 1.3 }, // D5
      { freq: 659.25, offset: 0.44, dur: 1.2 }, // E5
      { freq: 739.99, offset: 0.62, dur: 1.5 }, // F#5
      { freq: 880.0, offset: 0.86, dur: 2.0 }, // A5
      { freq: 587.33, offset: 1.22, dur: 2.4 }, // D5 resolution
    ];
    phrase.forEach((n) => pluckGuzhengNote(ctx, n.freq, now + n.offset, n.dur, volume));
  } else if (voice === 'bianzhong') {
    const phrase = [
      { freq: 329.63, offset: 0.0, dur: 2.1 }, // E4
      { freq: 440.0, offset: 0.45, dur: 2.2 }, // A4
      { freq: 587.33, offset: 0.92, dur: 2.6 }, // D5
      { freq: 440.0, offset: 1.48, dur: 2.4 }, // A4
    ];
    phrase.forEach((n) => strikeBianzhongNote(ctx, n.freq, now + n.offset, n.dur, volume));
  } else {
    const phrase = [
      { freq: 587.33, offset: 0.0, dur: 0.48 }, // D5
      { freq: 659.25, offset: 0.44, dur: 0.42 }, // E5
      { freq: 739.99, offset: 0.84, dur: 0.56 }, // F#5
      { freq: 880.0, offset: 1.38, dur: 0.88 }, // A5
      { freq: 587.33, offset: 2.22, dur: 1.05 }, // D5
    ];
    phrase.forEach((n) => blowDiziNote(ctx, n.freq, now + n.offset, n.dur, volume));
  }
}
