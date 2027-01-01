import { useEffect, useRef, type MutableRefObject } from 'react';

interface StarfieldCanvasProps {
  className?: string;
  progressRef?: MutableRefObject<number>;
  density?: number;
  showHorizon?: boolean;
}

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  speed: number;
  phase: number;
  threshold: number;
  tint: string;
}

export default function StarfieldCanvas({
  className = '',
  progressRef,
  density = 1,
  showHorizon = false,
}: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);

    let width = 0;
    let height = 0;
    let rafId = 0;
    let visible = false;
    let destroyed = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const starCount = Math.round((isMobile ? 65 : 135) * density);
    const palette = [
      '246, 239, 228',
      '224, 181, 131',
      '196, 137, 77',
      '192, 214, 255',
    ];

    // Pre-render one tiny glow sprite per tint once instead of creating gradients every frame
    const glowSprites = palette.map((rgb) => {
      const c = document.createElement('canvas');
      c.width = 48;
      c.height = 48;
      const gCtx = c.getContext('2d');
      if (gCtx) {
        const g = gCtx.createRadialGradient(24, 24, 0, 24, 24, 24);
        g.addColorStop(0, `rgba(${rgb}, 0.9)`);
        g.addColorStop(0.35, `rgba(${rgb}, 0.25)`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        gCtx.fillStyle = g;
        gCtx.fillRect(0, 0, 48, 48);
      }
      return c;
    });

    const stars: (Star & { paletteIdx: number })[] = Array.from(
      { length: starCount },
      (_, i) => {
        const paletteIdx = Math.floor(Math.random() * palette.length);
        return {
          x: Math.random(),
          y: Math.random() * (showHorizon ? 0.84 : 1),
          size:
            Math.random() < 0.14
              ? 1.8 + Math.random() * 1.4
              : 0.7 + Math.random() * 1.0,
          alpha: 0.35 + Math.random() * 0.65,
          speed: 0.6 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          threshold: (i / starCount) * 0.85,
          tint: palette[paletteIdx],
          paletteIdx,
        };
      }
    );

    const draw = (time: number) => {
      const p = progressRef ? progressRef.current : 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const reveal = Math.min(1, Math.max(0, (p - s.threshold * 0.72) / 0.28));
        if (reveal <= 0.01) continue;

        const twinkle = reduced
          ? 0.85
          : 0.55 + 0.45 * Math.sin(time * 0.0012 * s.speed + s.phase);
        const alpha = s.alpha * reveal * twinkle;

        const px = s.x * width;
        const py = s.y * height;

        if (s.size > 1.7) {
          const r = s.size * 3.8;
          ctx.globalAlpha = alpha;
          ctx.drawImage(glowSprites[s.paletteIdx], px - r, py - r, r * 2, r * 2);
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = `rgb(${s.tint})`;
        ctx.fillRect(px - s.size * 0.55, py - s.size * 0.55, s.size * 1.1, s.size * 1.1);
      }
      ctx.globalAlpha = 1;
    };

    if (reduced) {
      draw(0);
      return () => {
        ro.disconnect();
      };
    }

    const loop = (time: number) => {
      if (destroyed || !visible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(loop);
      draw(time);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible && !rafId && !destroyed) {
          rafId = requestAnimationFrame(loop);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    return () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [density, progressRef, showHorizon]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
    />
  );
}
