import type { SongSettings, PathType, ScaleName, KeyName, InstrumentName } from '../lib/types';
import { SCALES } from '../lib/colorMapper';
import { INSTRUMENT_LABELS } from '../lib/instruments';

interface Props {
  settings: SongSettings;
  onChange: (partial: Partial<SongSettings>) => void;
}

const KEYS: KeyName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SCALE_NAMES = Object.keys(SCALES) as ScaleName[];
const INSTRUMENTS = Object.keys(INSTRUMENT_LABELS) as InstrumentName[];

const labelClass = 'block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider';
const selectClass =
  'w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500 cursor-pointer';

export function Controls({ settings, onChange }: Props) {
  return (
    <div className="space-y-5">
      {/* Row 1: Path type + grid size + step speed */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Path Type</label>
          <div className="flex rounded-lg overflow-hidden border border-zinc-700">
            {(['matrix', 'fibonacci'] as PathType[]).map((p) => (
              <button
                key={p}
                onClick={() => onChange({ pathType: p })}
                className={`flex-1 py-2 text-sm font-medium transition-colors capitalize
                  ${settings.pathType === p
                    ? 'bg-violet-600 text-white'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  }`}
              >
                {p === 'matrix' ? 'Grid' : 'Spiral'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={labelClass}>Grid Size</label>
          <select
            className={selectClass}
            value={settings.gridSize}
            onChange={(e) => onChange({ gridSize: Number(e.target.value) })}
          >
            {[6, 8, 10, 12, 16, 20].map((n) => (
              <option key={n} value={n}>
                {n}×{n} ({n * n} notes)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Step Speed</label>
          <select
            className={selectClass}
            value={settings.stepDuration}
            onChange={(e) => onChange({ stepDuration: e.target.value as SongSettings['stepDuration'] })}
          >
            <option value="16n">16th — Fast</option>
            <option value="8n">8th — Medium</option>
            <option value="4n">Quarter — Slow</option>
          </select>
        </div>
      </div>

      {/* Row 2: Key + Scale + Instrument */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Key</label>
          <select
            className={selectClass}
            value={settings.key}
            onChange={(e) => onChange({ key: e.target.value as KeyName })}
          >
            {KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>

        <div>
          <label className={labelClass}>Scale</label>
          <select
            className={selectClass}
            value={settings.scale}
            onChange={(e) => onChange({ scale: e.target.value as ScaleName })}
          >
            {SCALE_NAMES.map((s) => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Instrument</label>
          <select
            className={selectClass}
            value={settings.instrument}
            onChange={(e) => onChange({ instrument: e.target.value as InstrumentName })}
          >
            {INSTRUMENTS.map((i) => (
              <option key={i} value={i}>{INSTRUMENT_LABELS[i]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* BPM slider */}
      <div>
        <label className={labelClass}>
          Tempo — <span className="text-zinc-200 normal-case tracking-normal font-semibold">{settings.bpm} BPM</span>
        </label>
        <input
          type="range"
          min={40} max={200} step={1}
          value={settings.bpm}
          onChange={(e) => onChange({ bpm: Number(e.target.value) })}
          className="w-full accent-violet-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-zinc-600 mt-1">
          <span>40</span>
          <span>200</span>
        </div>
      </div>
    </div>
  );
}
