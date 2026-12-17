import { useEffect, useRef } from 'react';

interface BokehMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  isEmerald: boolean;
}

export function SilkShimmerCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let animId = 0;
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    const motes: BokehMote[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(54, Math.max(22, Math.floor((width * height) / 18000)));
      while (motes.length < count) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.35,
          r: 1.5 + Math.random() * 3.4,
          phase: Math.random() * Math.PI * 2,
          isEmerald: Math.random() < 0.25,
        });
      }
      if (motes.length > count) motes.length = count;
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onMouseLeave = () => {
      pointer.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    canvas.parentElement?.addEventListener('mousemove', onMouseMove);
    canvas.parentElement?.addEventListener('mouseleave', onMouseLeave);

    let tick = 0;
    const render = () => {
      tick += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Subtle flowing silk light ribbons
      for (let ribbon = 0; ribbon < 2; ribbon++) {
        ctx.beginPath();
        const baseY = height * (0.34 + ribbon * 0.32);
        for (let x = 0; x <= width; x += 24) {
          const wave =
            Math.sin(x * 0.004 + tick * (1 + ribbon * 0.35)) * 28 +
            Math.cos(x * 0.009 - tick) * 12;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          ribbon === 0
            ? 'rgba(216, 166, 72, 0.14)'
            : 'rgba(34, 197, 114, 0.09)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Warm champagne cursor halo
      if (pointer.active) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          200,
        );
        glow.addColorStop(0, 'rgba(216, 166, 72, 0.16)');
        glow.addColorStop(0.6, 'rgba(34, 197, 114, 0.05)');
        glow.addColorStop(1, 'rgba(216, 166, 72, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // Rising golden & emerald champagne shimmer motes
      for (const m of motes) {
        if (!reducedMotion) {
          m.x += m.vx + Math.sin(tick + m.phase) * 0.12;
          m.y += m.vy;

          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;

          if (pointer.active) {
            const dx = m.x - pointer.x;
            const dy = m.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 8 && dist < 130) {
              m.x += (dx / dist) * 0.35;
              m.y += (dy / dist) * 0.35;
            }
          }
        }

        const alpha = 0.22 + 0.38 * (0.5 + 0.5 * Math.sin(tick * 1.4 + m.phase));
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.4);
        if (m.isEmerald) {
          grad.addColorStop(0, `rgba(34, 197, 114, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, 'rgba(34, 197, 114, 0)');
        } else {
          grad.addColorStop(0, `rgba(235, 195, 110, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, 'rgba(216, 166, 72, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.parentElement?.removeEventListener('mousemove', onMouseMove);
      canvas.parentElement?.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="silk-canvas" aria-hidden="true" />;
}
