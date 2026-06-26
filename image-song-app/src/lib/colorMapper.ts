import type { PixelSample, ScaleName, KeyName } from './types';

export const SCALES: Record<ScaleName, number[]> = {
  major:      [0, 2, 4, 5, 7, 9, 11],
  minor:      [0, 2, 3, 5, 7, 8, 10],
  pentatonic: [0, 2, 4, 7, 9],
  dorian:     [0, 2, 3, 5, 7, 9, 10],
  phrygian:   [0, 1, 3, 5, 7, 8, 10],
  chromatic:  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

const KEY_OFFSETS: Record<KeyName, number> = {
  'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4,  'F': 5,
  'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11,
};

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiToName(midi: number): string {
  const clamped = Math.max(24, Math.min(96, midi));
  return `${NOTE_NAMES[clamped % 12]}${Math.floor(clamped / 12) - 1}`;
}

export function mapSampleToNote(
  sample: PixelSample,
  key: KeyName,
  scaleName: ScaleName,
): { notes: string[]; velocity: number; duration: string } {
  const intervals = SCALES[scaleName];
  const keyOffset = KEY_OFFSETS[key];

  // Hue → scale degree, lightness → octave (3–5)
  const degree = Math.floor((sample.hue / 360) * intervals.length) % intervals.length;
  const octave = 3 + Math.round(sample.lightness * 2);
  const rootMidi = (octave + 1) * 12 + keyOffset;
  const noteMidi = rootMidi + intervals[degree];

  // Complexity → chord density
  const notes = [midiToName(noteMidi)];
  if (sample.complexity > 0.35) notes.push(midiToName(noteMidi + 7));  // perfect fifth
  if (sample.complexity > 0.65) notes.push(midiToName(noteMidi + 4));  // major third

  // Saturation → velocity and note length
  const velocity = 0.25 + sample.saturation * 0.75;
  const duration = sample.saturation > 0.5 ? '8n' : '4n';

  return { notes, velocity, duration };
}
