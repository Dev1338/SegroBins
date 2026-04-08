import * as Tone from 'tone';

let isInitialized = false;

// Simple synthesizers
let chimeSynth;
let beepSynth;
let noiseSynth;

export const initAudio = async () => {
  if (isInitialized) return;
  await Tone.start();
  
  chimeSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 0.05, decay: 0.2, sustain: 0.2, release: 1.5 }
  }).toDestination();
  chimeSynth.volume.value = -10;

  beepSynth = new Tone.Synth({
    oscillator: { type: "square" },
    envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.5 }
  }).toDestination();
  beepSynth.volume.value = -15;

  noiseSynth = new Tone.NoiseSynth({
    noise: { type: "pink" },
    envelope: { attack: 0.1, decay: 0.1, sustain: 0.8, release: 0.4 }
  }).toDestination();
  noiseSynth.volume.value = -20;

  isInitialized = true;
};

export const playChime = () => {
  if (!isInitialized) return;
  chimeSynth.triggerAttackRelease(["C5", "E5", "G5"], "8n");
};

export const playBeep = () => {
  if (!isInitialized) return;
  beepSynth.triggerAttackRelease("C6", "16n");
};

export const playServo = () => {
  if (!isInitialized) return;
  // create a whirring servo sound
  noiseSynth.triggerAttackRelease("4n");
  
  // adding a quick descending pitch to simulate motor stopping
  const motor = new Tone.Oscillator(200, "sawtooth").toDestination().start();
  motor.volume.value = -25;
  motor.frequency.rampTo(50, 0.4);
  setTimeout(() => motor.stop(), 400);
};
