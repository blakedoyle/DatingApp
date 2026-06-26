export interface Point {
  x: number;
  y: number;
}

export interface PixelSample extends Point {
  hue: number;        // 0–360
  saturation: number; // 0–1
  lightness: number;  // 0–1
  complexity: number; // 0–1
}

export type PathType = 'matrix' | 'fibonacci';

export type ScaleName = 'major' | 'minor' | 'pentatonic' | 'dorian' | 'phrygian' | 'chromatic';

export type KeyName =
  | 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F'
  | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export type InstrumentName = 'synth' | 'am' | 'fm' | 'pluck' | 'deep';

export interface SongSettings {
  pathType: PathType;
  gridSize: number;
  key: KeyName;
  scale: ScaleName;
  instrument: InstrumentName;
  bpm: number;
  stepDuration: '16n' | '8n' | '4n';
}
