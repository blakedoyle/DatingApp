import { useEffect, useRef } from 'react';
import type { PixelSample } from '../lib/types';

interface Props {
  image: HTMLImageElement;
  samples: PixelSample[];
  currentIndex: number;
}

const MAX_DISPLAY_W = 700;

export function PathVisualizer({ image, samples, currentIndex }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const ratio = image.naturalHeight / image.naturalWidth;
  const displayW = Math.min(MAX_DISPLAY_W, image.naturalWidth);
  const displayH = Math.round(displayW * ratio);
  const scaleX = displayW / image.naturalWidth;
  const scaleY = displayH / image.naturalHeight;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = displayW * dpr;
    canvas.height = displayH * dpr;
    canvas.style.width = `${displayW}px`;
    canvas.style.height = `${displayH}px`;
    ctx.scale(dpr, dpr);

    // Draw image
    ctx.drawImage(image, 0, 0, displayW, displayH);

    if (samples.length === 0) return;

    // Dim overlay so dots pop
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 0, displayW, displayH);

    // Trail line connecting played points
    if (currentIndex > 0) {
      ctx.beginPath();
      for (let i = 0; i <= currentIndex && i < samples.length; i++) {
        const sx = samples[i].x * scaleX;
        const sy = samples[i].y * scaleY;
        i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = 'rgba(139,92,246,0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // All sample dots
    samples.forEach((s, i) => {
      const sx = s.x * scaleX;
      const sy = s.y * scaleY;
      const isActive = i === currentIndex;
      const isPast = i < currentIndex;

      ctx.beginPath();
      ctx.arc(sx, sy, isActive ? 6 : 3, 0, Math.PI * 2);

      if (isActive) {
        ctx.shadowColor = '#8b5cf6';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.shadowBlur = 0;
        // Pulsing ring
        ctx.beginPath();
        ctx.arc(sx, sy, 11, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(167,139,250,0.75)';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (isPast) {
        ctx.fillStyle = 'rgba(139,92,246,0.7)';
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fill();
      }
    });
  }, [image, samples, currentIndex, displayW, displayH, scaleX, scaleY]);

  return (
    <canvas
      ref={canvasRef}
      className="rounded-xl block mx-auto"
      style={{ maxWidth: '100%' }}
    />
  );
}
