import type { Point } from './types';

export function generateMatrixPath(gridSize: number, width: number, height: number): Point[] {
  const cellW = width / gridSize;
  const cellH = height / gridSize;
  const points: Point[] = [];
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      points.push({ x: (col + 0.5) * cellW, y: (row + 0.5) * cellH });
    }
  }
  return points;
}

// Golden angle in radians
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function generateFibonacciPath(numPoints: number, width: number, height: number): Point[] {
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(width, height) / 2 * 0.92;
  return Array.from({ length: numPoints }, (_, i) => {
    const r = Math.sqrt(i / numPoints) * maxR;
    const theta = i * GOLDEN_ANGLE;
    return { x: cx + r * Math.cos(theta), y: cy + r * Math.sin(theta) };
  });
}
