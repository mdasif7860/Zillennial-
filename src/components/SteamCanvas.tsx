import { useEffect, useRef } from 'react';

interface SteamCanvasProps {
  className?: string;
  intensity?: number;
  tint?: 'cream' | 'caramel';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  seed: number;
  alpha: number;
}

export default function SteamCanvas({
  className = '',
  intensity = 1,
  tint = 'cream',
}: SteamCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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

    // Pre-render one soft radial puff sprite once instead of allocating gradients every frame
    const rgb = tint === 'caramel' ? '224, 181, 131' : '246, 239, 228';
    const spriteSize = 128;
    const sprite = document.createElement('canvas');
    sprite.width = spriteSize;
    sprite.height = spriteSize;
    const sCtx = sprite.getContext('2d');
    if (sCtx) {
      const half = spriteSize / 2;
      const g = sCtx.createRadialGradient(half, half, 0, half, half, half);
      g.addColorStop(0, `rgba(${rgb}, 1)`);
      g.addColorStop(0.5, `rgba(${rgb}, 0.42)`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      sCtx.fillStyle = g;
      sCtx.fillRect(0, 0, spriteSize, spriteSize);
    }

    const count = Math.round((isMobile ? 8 : 14) * intensity);
    const makeParticle = (initial = false): Particle => ({
      x: width * (0.4 + (Math.random() - 0.5) * 0.24),
      y: initial ? height * (0.2 + Math.random() * 0.72) : height * 0.92,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(0.38 + Math.random() * 0.45) * intensity,
      radius: 16 + Math.random() * 26,
      life: initial ? Math.random() * 180 : 0,
      maxLife: 160 + Math.random() * 130,
      seed: Math.random() * Math.PI * 2,
      alpha: 0.09 + Math.random() * 0.12,
    });

    const particles: Particle[] = Array.from({ length: count }, () =>
      makeParticle(true)
    );

    let t = 0;

    const tick = () => {
      if (destroyed || !visible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);

      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += 1;
        const progress = p.life / p.maxLife;

        p.x += p.vx + Math.sin(t * 0.9 + p.seed + progress * 4.2) * 0.4;
        p.y += p.vy;

        const r = p.radius * (0.7 + progress * 1.45);
        const fade =
          progress < 0.2
            ? progress / 0.2
            : Math.max(0, 1 - (progress - 0.2) / 0.8);
        const a = p.alpha * fade;

        if (a > 0.004) {
          ctx.globalAlpha = a;
          ctx.drawImage(sprite, p.x - r, p.y - r, r * 2, r * 2);
        }

        if (p.life >= p.maxLife || p.y + r < -20) {
          particles[i] = makeParticle(false);
        }
      }
      ctx.globalAlpha = 1;
    };

    const startLoop = () => {
      if (!rafId && !destroyed && visible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) startLoop();
        else if (rafId) {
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
  }, [intensity, tint]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
    />
  );
}
