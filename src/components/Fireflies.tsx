import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

type Fly = { x: number; y: number; size: number; speed: number; phase: number };

// Slow points of warm light over the night garden. Stops drawing whenever it is off screen.
export function Fireflies({ count = 26, className }: { count?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || reduced) return;

    // One soft glow, drawn once and stamped for every fly
    const glow = document.createElement('canvas');
    glow.width = glow.height = 64;
    const glowCtx = glow.getContext('2d')!;
    const gradient = glowCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgb(255 236 180 / 1)');
    gradient.addColorStop(0.18, 'rgb(255 205 110 / 0.75)');
    gradient.addColorStop(1, 'rgb(230 150 50 / 0)');
    glowCtx.fillStyle = gradient;
    glowCtx.fillRect(0, 0, 64, 64);

    const flies: Fly[] = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: 0.3 + Math.random() * 0.7,
      size: 5 + Math.random() * 13,
      speed: 0.4 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
    }));

    let width = 0;
    let height = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let frame = 0;
    const draw = (time: number) => {
      const t = time / 1000;
      ctx.clearRect(0, 0, width, height);
      for (const { x, y, size, speed, phase } of flies) {
        const px = x * width + Math.sin(t * 0.22 * speed + phase) * 46 + Math.sin(t * 0.61 * speed + phase * 2) * 12;
        const py = y * height + Math.cos(t * 0.19 * speed + phase * 1.7) * 34;
        ctx.globalAlpha = Math.max(0, Math.sin(t * 0.8 * speed + phase)) ** 2 * 0.85;
        ctx.drawImage(glow, px - size / 2, py - size / 2, size, size);
      }
      frame = requestAnimationFrame(draw);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    visibility.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
    };
  }, [count, reduced]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
