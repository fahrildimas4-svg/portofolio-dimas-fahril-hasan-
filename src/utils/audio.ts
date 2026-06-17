/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// A simple Web Audio API synthesizer for retro sound effects.
// It is completely client-side, self-contained, and safe (will not throw on servers or unsupported environments).

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    // Lazy initialize to avoid blocking user interaction or autoplay issues
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export function playTypewriterClick(pitchMultiplier: number = 1.0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(800 * pitchMultiplier, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100 * pitchMultiplier, ctx.currentTime + 0.05);

  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.07);
}

export function playHeavyButtonThud() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(120, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.15);

  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.2);
}

export function playCashRegister() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;

  // Ding high-pitched bell
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(2200, now);
  osc1.frequency.linearRampToValueAtTime(2150, now + 0.3);

  osc2.type = "sine";
  osc2.frequency.setValueAtTime(2500, now);
  osc2.frequency.linearRampToValueAtTime(2450, now + 0.35);

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start();
  osc2.start();
  osc1.stop(now + 0.6);
  osc2.stop(now + 0.6);

  // Quick mechanical slide/click just before the bell
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = "square";
  clickOsc.frequency.setValueAtTime(150, now);
  clickOsc.frequency.linearRampToValueAtTime(300, now + 0.08);

  clickGain.gain.setValueAtTime(0.04, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);

  clickOsc.start();
  clickOsc.stop(now + 0.12);
}

export function playFloppyDiskInsert() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;

  // Clack in (double high-frequency white noise burst + squeak)
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(100, now);
  osc.frequency.linearRampToValueAtTime(800, now + 0.1);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(now + 0.2);

  // Mechanical motor whirr
  setTimeout(() => {
    const motorCtx = getAudioContext();
    if (!motorCtx) return;
    const mNow = motorCtx.currentTime;
    const motorOsc = motorCtx.createOscillator();
    const motorGain = motorCtx.createGain();

    motorOsc.type = "sawtooth";
    motorOsc.frequency.setValueAtTime(80, mNow);
    // Oscillating LFO
    motorOsc.frequency.linearRampToValueAtTime(85, mNow + 0.1);
    motorOsc.frequency.linearRampToValueAtTime(75, mNow + 0.2);
    motorOsc.frequency.linearRampToValueAtTime(80, mNow + 0.3);

    motorGain.gain.setValueAtTime(0.03, mNow);
    motorGain.gain.linearRampToValueAtTime(0.03, mNow + 0.25);
    motorGain.gain.exponentialRampToValueAtTime(0.001, mNow + 0.35);

    motorOsc.connect(motorGain);
    motorGain.connect(motorCtx.destination);

    motorOsc.start();
    motorOsc.stop(mNow + 0.4);
  }, 100);
}

export function playPaperRipper() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  
  // Synthesize white-noise tearing sound
  // Create a buffer of 0.15 seconds of noise
  const bufferSize = ctx.sampleRate * 0.15;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noiseNode = ctx.createBufferSource();
  noiseNode.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(1000, now);
  bandpass.frequency.linearRampToValueAtTime(500, now + 0.15);
  bandpass.Q.setValueAtTime(1.5, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.15, now);
  gain.gain.linearRampToValueAtTime(0.05, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  noiseNode.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(ctx.destination);

  noiseNode.start();
  noiseNode.stop(now + 0.16);
}
