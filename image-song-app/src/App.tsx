import { useState, useRef, useEffect, useCallback } from 'react';
import * as Tone from 'tone';
import { ImageUploader } from './components/ImageUploader';
import { PathVisualizer } from './components/PathVisualizer';
import { Controls } from './components/Controls';
import { analyzePixels } from './lib/imageAnalyzer';
import { generateMatrixPath, generateFibonacciPath } from './lib/pathGenerator';
import { mapSampleToNote } from './lib/colorMapper';
import { createInstrument } from './lib/instruments';
import type { InstrumentInstance } from './lib/instruments';
import type { SongSettings, PixelSample } from './lib/types';

const DEFAULT_SETTINGS: SongSettings = {
  pathType: 'matrix',
  gridSize: 12,
  key: 'C',
  scale: 'pentatonic',
  instrument: 'synth',
  bpm: 120,
  stepDuration: '8n',
};

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState('');
  const [samples, setSamples] = useState<PixelSample[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [settings, setSettings] = useState<SongSettings>(DEFAULT_SETTINGS);

  const instrumentRef = useRef<InstrumentInstance | null>(null);
  const partRef = useRef<Tone.Part | null>(null);

  // Recompute samples when image or path settings change
  useEffect(() => {
    if (!image) return;
    const offscreen = document.createElement('canvas');
    offscreen.width = image.naturalWidth;
    offscreen.height = image.naturalHeight;
    const ctx = offscreen.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    const imageData = ctx.getImageData(0, 0, image.naturalWidth, image.naturalHeight);
    const numPoints = settings.gridSize * settings.gridSize;
    const points =
      settings.pathType === 'matrix'
        ? generateMatrixPath(settings.gridSize, image.naturalWidth, image.naturalHeight)
        : generateFibonacciPath(numPoints, image.naturalWidth, image.naturalHeight);
    setSamples(analyzePixels(imageData, points));
  }, [image, settings.pathType, settings.gridSize]);

  const stopPlayback = useCallback(() => {
    if (partRef.current) {
      partRef.current.stop();
      partRef.current.dispose();
      partRef.current = null;
    }
    Tone.getTransport().stop();
    Tone.getTransport().cancel(0);
    instrumentRef.current?.releaseAll();
    setIsPlaying(false);
    setCurrentIndex(-1);
  }, []);

  const handlePlay = useCallback(async () => {
    if (samples.length === 0) return;

    stopPlayback();
    await Tone.start();

    // Create fresh instrument
    if (instrumentRef.current) {
      instrumentRef.current.dispose();
    }
    instrumentRef.current = createInstrument(settings.instrument);

    Tone.getTransport().bpm.value = settings.bpm;
    const stepSecs = Tone.Time(settings.stepDuration).toSeconds();
    const draw = Tone.getDraw();

    const events = samples.map((sample, i) => ({
      time: i * stepSecs,
      sampleIndex: i,
      ...mapSampleToNote(sample, settings.key, settings.scale),
    }));

    const part = new Tone.Part<typeof events[0]>((audioTime, event) => {
      instrumentRef.current!.triggerAttackRelease(
        event.notes,
        event.duration,
        audioTime,
        event.velocity,
      );
      draw.schedule(() => setCurrentIndex(event.sampleIndex), audioTime);
    }, events);

    part.start(0);
    partRef.current = part;

    // Schedule automatic stop after last note
    Tone.getTransport().schedule((audioTime) => {
      draw.schedule(() => {
        setIsPlaying(false);
        setCurrentIndex(-1);
      }, audioTime);
    }, samples.length * stepSecs + stepSecs);

    setCurrentIndex(-1);
    setIsPlaying(true);
    Tone.getTransport().start('+0.05');
  }, [samples, settings, stopPlayback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      partRef.current?.dispose();
      instrumentRef.current?.dispose();
      Tone.getTransport().stop();
      Tone.getTransport().cancel(0);
    };
  }, []);

  const handleImageLoad = useCallback((img: HTMLImageElement, name: string) => {
    stopPlayback();
    setImage(img);
    setImageName(name);
  }, [stopPlayback]);

  const handleReset = useCallback(() => {
    stopPlayback();
    setImage(null);
    setImageName('');
    setSamples([]);
  }, [stopPlayback]);

  const handleSettingsChange = useCallback((partial: Partial<SongSettings>) => {
    if (isPlaying) stopPlayback();
    setSettings((s) => ({ ...s, ...partial }));
  }, [isPlaying, stopPlayback]);

  const progress = samples.length > 0 && currentIndex >= 0
    ? (currentIndex + 1) / samples.length
    : 0;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Pixel Sonata
            </span>
          </h1>
          <p className="mt-2 text-zinc-500 text-sm">
            Upload an image — watch it become music
          </p>
        </header>

        {/* Image / Upload area */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 mb-4">
          {!image ? (
            <ImageUploader onImageLoad={handleImageLoad} />
          ) : (
            <div>
              <PathVisualizer
                image={image}
                samples={samples}
                currentIndex={currentIndex}
              />

              {/* Progress bar */}
              <div className="mt-3 h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-500 transition-all duration-200 ease-linear"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-zinc-600">
                  {imageName}
                </span>
                <span className="text-xs text-zinc-600">
                  {currentIndex >= 0 ? `${currentIndex + 1} / ${samples.length}` : `${samples.length} samples`}
                </span>
              </div>

              <button
                onClick={handleReset}
                className="mt-3 text-xs text-zinc-600 hover:text-zinc-300 transition-colors"
              >
                ← Upload a different image
              </button>
            </div>
          )}
        </section>

        {/* Controls */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mb-5">
          <Controls settings={settings} onChange={handleSettingsChange} />
        </section>

        {/* Play / Stop */}
        <div className="flex justify-center">
          {!isPlaying ? (
            <button
              onClick={handlePlay}
              disabled={!image || samples.length === 0}
              className="px-12 py-3.5 bg-violet-600 hover:bg-violet-500 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed rounded-full font-semibold text-sm tracking-wide shadow-lg shadow-violet-900/40 transition-all"
            >
              ▶ &nbsp;Play
            </button>
          ) : (
            <button
              onClick={stopPlayback}
              className="px-12 py-3.5 bg-zinc-700 hover:bg-zinc-600 active:scale-95 rounded-full font-semibold text-sm tracking-wide transition-all"
            >
              ■ &nbsp;Stop
            </button>
          )}
        </div>

        {/* Legend */}
        {image && !isPlaying && currentIndex === -1 && (
          <div className="mt-8 grid grid-cols-2 gap-3 text-xs text-zinc-500">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <p className="text-zinc-400 font-medium mb-1">Hue → Pitch</p>
              <p>Red/orange tones map to low notes; blue/violet to high notes within the chosen scale.</p>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <p className="text-zinc-400 font-medium mb-1">Brightness → Octave</p>
              <p>Dark regions play in lower octaves; bright regions in higher octaves.</p>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <p className="text-zinc-400 font-medium mb-1">Saturation → Velocity</p>
              <p>Vivid, saturated colors play louder and shorter; muted tones play softer and longer.</p>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <p className="text-zinc-400 font-medium mb-1">Complexity → Chords</p>
              <p>Textured or detailed regions trigger chords; smooth flat regions play single notes.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
