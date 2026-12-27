import { useEffect, useRef, useState } from 'react';
import { playTick } from '../utils/sound';

type AvatarMode = 'pixel' | 'dither' | 'raw';

interface PixelAvatarProps {
  src: string;
  theme: 'dark' | 'light';
  isLive?: boolean;
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const DARK_RAMP: Array<[number, number, number]> = [
  [14, 14, 13],
  [68, 64, 57],
  [164, 158, 145],
  [236, 232, 223],
];

const LIGHT_RAMP: Array<[number, number, number]> = [
  [24, 23, 20],
  [84, 79, 70],
  [168, 161, 147],
  [242, 238, 229],
];

export function PixelAvatar({ src, theme, isLive = false }: PixelAvatarProps) {
  const [mode, setMode] = useState<AvatarMode>('pixel');
  const [failed, setFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const draw = (img: HTMLImageElement, currentMode: AvatarMode, currentTheme: 'dark' | 'light') => {
    const canvas = canvasRef.current;
    if (!canvas || currentMode === 'raw') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const outSize = 240;
    canvas.width = outSize;
    canvas.height = outSize;

    const grid = currentMode === 'pixel' ? 32 : 48;
    const off = document.createElement('canvas');
    off.width = grid;
    off.height = grid;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    // Cover-crop square centered
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;
    octx.drawImage(img, sx, sy, side, side, 0, 0, grid, grid);

    let data: ImageData;
    try {
      data = octx.getImageData(0, 0, grid, grid);
    } catch {
      setFailed(true);
      return;
    }

    const pxSize = outSize / grid;
    ctx.fillStyle = currentTheme === 'dark' ? '#0c0c0b' : '#f2eee5';
    ctx.fillRect(0, 0, outSize, outSize);

    const ramp = currentTheme === 'dark' ? DARK_RAMP : LIGHT_RAMP;
    const gap = currentMode === 'pixel' ? 1 : 0.4;

    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        const idx = (y * grid + x) * 4;
        const r = data.data[idx];
        const g = data.data[idx + 1];
        const b = data.data[idx + 2];

        if (currentMode === 'pixel') {
          // Slight industrial console color grade (muted saturation + punchy contrast)
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const mix = 0.78;
          const nr = Math.min(255, Math.max(0, ((r * mix + luma * (1 - mix)) - 128) * 1.12 + 128));
          const ng = Math.min(255, Math.max(0, ((g * mix + luma * (1 - mix)) - 128) * 1.12 + 128));
          const nb = Math.min(255, Math.max(0, ((b * mix + luma * (1 - mix)) - 128) * 1.12 + 128));
          // Slight quantization (retro 5-bit console feel)
          const qr = Math.round(nr / 24) * 24;
          const qg = Math.round(ng / 24) * 24;
          const qb = Math.round(nb / 24) * 24;
          ctx.fillStyle = `rgb(${qr}, ${qg}, ${qb})`;
        } else {
          // Ordered Bayer 4x4 monochrome console dither
          const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const contrasted = Math.min(1, Math.max(0, (luma - 0.5) * 1.32 + 0.52));
          const threshold = (BAYER_4X4[y % 4][x % 4] / 16 - 0.5) * 0.36;
          const level = Math.min(
            ramp.length - 1,
            Math.max(0, Math.round((contrasted + threshold) * (ramp.length - 1)))
          );
          const [cr, cg, cb] = ramp[level];
          ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
        }

        ctx.fillRect(
          Math.floor(x * pxSize),
          Math.floor(y * pxSize),
          Math.ceil(pxSize - gap),
          Math.ceil(pxSize - gap)
        );
      }
    }
  };

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      imgRef.current = img;
      setFailed(false);
      draw(img, mode, theme);
    };
    img.onerror = () => {
      if (!active) return;
      setFailed(true);
    };
    img.src = src;
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    if (imgRef.current && mode !== 'raw' && !failed) {
      draw(imgRef.current, mode, theme);
    }
  }, [mode, theme, failed]);

  const cycleMode = () => {
    playTick('switch');
    setMode((m) => (m === 'pixel' ? 'dither' : m === 'dither' ? 'raw' : 'pixel'));
  };

  const label = mode === 'pixel' ? 'PXL·32' : mode === 'dither' ? 'DTH·48' : 'RAW';

  return (
    <button
      type="button"
      onClick={cycleMode}
      title="Click to cycle GitHub avatar mode: Pixel → Console Dither → Original"
      aria-label={`GitHub profile avatar in ${mode} mode. Click to switch display mode.`}
      className="group relative shrink-0 border border-[var(--line-strong)] bg-[var(--bg-elev)] p-1.5 text-left transition-colors hover:border-[var(--accent)] cursor-pointer"
    >
      {/* Registration crosshairs */}
      <span className="crosshair -left-[6px] -top-[6px]" aria-hidden="true" />
      <span className="crosshair -right-[6px] -top-[6px]" aria-hidden="true" />
      <span className="crosshair -left-[6px] -bottom-[6px]" aria-hidden="true" />
      <span className="crosshair -right-[6px] -bottom-[6px]" aria-hidden="true" />

      <div className="console-scanlines relative h-28 w-28 overflow-hidden border border-[var(--line)] bg-[var(--bg)] sm:h-32 sm:w-32 lg:h-[138px] lg:w-[138px]">
        {mode === 'raw' || failed ? (
          <img
            src={src}
            alt="Vighnesh More GitHub profile"
            className="h-full w-full object-cover"
          />
        ) : (
          <canvas
            ref={canvasRef}
            className="h-full w-full"
            style={{ imageRendering: 'pixelated' }}
          />
        )}

        {/* Corner live sync dot */}
        <span
          className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${
            isLive ? 'bg-[var(--ok)] animate-signal' : 'bg-[var(--accent)]'
          }`}
          title={isLive ? 'Live GitHub avatar' : 'Snapshot GitHub avatar'}
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between px-0.5 font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
        <span className="transition-colors group-hover:text-[var(--ink)]">AVATAR</span>
        <span className="text-[var(--accent)]">{label}</span>
      </div>
    </button>
  );
}
