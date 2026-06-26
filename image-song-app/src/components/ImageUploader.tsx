import { useRef, useCallback } from 'react';

interface Props {
  onImageLoad: (img: HTMLImageElement, name: string) => void;
}

export function ImageUploader({ onImageLoad }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      onImageLoad(img, file.name);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, [onImageLoad]);

  return (
    <div
      onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => inputRef.current?.click()}
      className="flex flex-col items-center justify-center gap-4 py-16 px-8 border-2 border-dashed border-zinc-700 hover:border-violet-500 rounded-xl cursor-pointer transition-colors group"
    >
      <svg
        className="w-10 h-10 text-zinc-600 group-hover:text-violet-500 transition-colors"
        fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 9.75h.008v.008H3V9.75zm0 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div className="text-center">
        <p className="text-zinc-300 text-sm font-medium">
          Drop an image or{' '}
          <span className="text-violet-400 group-hover:text-violet-300">click to browse</span>
        </p>
        <p className="text-zinc-600 text-xs mt-1">JPG, PNG, GIF, WebP</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
    </div>
  );
}
