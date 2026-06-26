import type { Point, PixelSample } from './types';

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
    case g: h = ((b - r) / d + 2) / 6; break;
    case b: h = ((r - g) / d + 4) / 6; break;
  }
  return [h * 360, s, l];
}

export function analyzePixels(
  imageData: ImageData,
  points: Point[],
  patchSize = 7,
): PixelSample[] {
  const { data, width, height } = imageData;
  const half = Math.floor(patchSize / 2);

  return points.map(({ x, y }) => {
    const px = Math.round(x);
    const py = Math.round(y);
    let totalR = 0, totalG = 0, totalB = 0;
    const luminances: number[] = [];
    let count = 0;

    for (let dy = -half; dy <= half; dy++) {
      for (let dx = -half; dx <= half; dx++) {
        const nx = Math.max(0, Math.min(width - 1, px + dx));
        const ny = Math.max(0, Math.min(height - 1, py + dy));
        const idx = (ny * width + nx) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        totalR += r; totalG += g; totalB += b;
        luminances.push(0.299 * r + 0.587 * g + 0.114 * b);
        count++;
      }
    }

    const [hue, saturation, lightness] = rgbToHsl(
      totalR / count,
      totalG / count,
      totalB / count,
    );
    const avgLum = luminances.reduce((a, v) => a + v, 0) / luminances.length;
    const variance = luminances.reduce((a, v) => a + (v - avgLum) ** 2, 0) / luminances.length;
    const complexity = Math.min(1, Math.sqrt(variance) / 64);

    return { x, y, hue, saturation, lightness, complexity };
  });
}
