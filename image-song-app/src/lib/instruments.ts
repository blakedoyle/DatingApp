import * as Tone from 'tone';
import type { InstrumentName } from './types';

export interface InstrumentInstance {
  triggerAttackRelease(
    notes: string | string[],
    duration: string,
    time: number,
    velocity: number,
  ): void;
  releaseAll(): void;
  dispose(): void;
}

export const INSTRUMENT_LABELS: Record<InstrumentName, string> = {
  synth:  'Crystal',
  am:     'Metallic',
  fm:     'Bell',
  pluck:  'Pluck',
  deep:   'Deep Sine',
};

export function createInstrument(name: InstrumentName): InstrumentInstance {
  const reverb = new Tone.Reverb({ decay: 2.5, wet: 0.3 });
  reverb.toDestination();

  switch (name) {
    case 'synth': {
      const s = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.03, decay: 0.2, sustain: 0.6, release: 1.8 },
      });
      s.connect(reverb);
      return {
        triggerAttackRelease: (...a) => s.triggerAttackRelease(...a),
        releaseAll: () => s.releaseAll(),
        dispose: () => { s.dispose(); reverb.dispose(); },
      };
    }

    case 'am': {
      const s = new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 2.5,
        envelope: { attack: 0.05, decay: 0.3, sustain: 0.4, release: 1.5 },
      });
      s.connect(reverb);
      return {
        triggerAttackRelease: (...a) => s.triggerAttackRelease(...a),
        releaseAll: () => s.releaseAll(),
        dispose: () => { s.dispose(); reverb.dispose(); },
      };
    }

    case 'fm': {
      const delay = new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.2, wet: 0.15 });
      delay.connect(reverb);
      const s = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 3,
        modulationIndex: 6,
        envelope: { attack: 0.02, decay: 0.4, sustain: 0.2, release: 1.2 },
      });
      s.connect(delay);
      return {
        triggerAttackRelease: (...a) => s.triggerAttackRelease(...a),
        releaseAll: () => s.releaseAll(),
        dispose: () => { s.dispose(); delay.dispose(); reverb.dispose(); },
      };
    }

    case 'pluck': {
      const s = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.4 },
      });
      s.connect(reverb);
      return {
        triggerAttackRelease: (...a) => s.triggerAttackRelease(...a),
        releaseAll: () => s.releaseAll(),
        dispose: () => { s.dispose(); reverb.dispose(); },
      };
    }

    case 'deep': {
      const eq = new Tone.EQ3({ low: 8, mid: -2, high: -8 });
      eq.connect(reverb);
      const s = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.1, decay: 0.5, sustain: 0.5, release: 2.5 },
      });
      s.connect(eq);
      return {
        triggerAttackRelease: (...a) => s.triggerAttackRelease(...a),
        releaseAll: () => s.releaseAll(),
        dispose: () => { s.dispose(); eq.dispose(); reverb.dispose(); },
      };
    }
  }
}
