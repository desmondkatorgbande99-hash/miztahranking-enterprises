import { useEffect, useRef } from 'react';

interface HarvestMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  gold: boolean;
}

export function HarvestFieldCanvas() {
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
    const motes: HarvestMote[] = [];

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

      const count = Math.min(58, Math.max(24, Math.floor((width * height) / 16500)));
      while (motes.length < count) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.18 - Math.random() * 0.3,
          r: 1.4 + Math.random() * 2.8,
          phase: Math.random() * Math.PI * 2,
          gold: Math.random() < 0.55,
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
      tick += 0.014;
      ctx.clearRect(0, 0, width, height);

      // Gentle contoured farm-ridge waves near the lower third
      for (let ridge = 0; ridge < 3; ridge++) {
        ctx.beginPath();
        const baseY = height * (0.64 + ridge * 0.11);
        for (let x = 0; x <= width; x += 28) {
          const y =
            baseY +
            Math.sin(x * 0.0045 + tick * (0.8 + ridge * 0.2)) * 18 +
            Math.cos(x * 0.002 - tick * 0.5) * 10;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          ridge === 0
            ? 'rgba(229, 169, 34, 0.16)'
            : 'rgba(87, 217, 109, 0.12)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Warm sunrise halo tracking pointer
      if (pointer.active) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          210,
        );
        glow.addColorStop(0, 'rgba(245, 203, 92, 0.16)');
        glow.addColorStop(0.55, 'rgba(87, 217, 109, 0.06)');
        glow.addColorStop(1, 'rgba(245, 203, 92, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // Sunlit pollen & emerald leaf motes
      for (const m of motes) {
        if (!reducedMotion) {
          m.x += m.vx + Math.sin(tick + m.phase) * 0.16;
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
            if (dist > 10 && dist < 130) {
              m.x += (dx / dist) * 0.35;
              m.y += (dy / dist) * 0.35;
            }
          }
        }

        const alpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(tick * 1.5 + m.phase));
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.2);
        if (m.gold) {
          grad.addColorStop(0, `rgba(245, 203, 92, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, 'rgba(245, 203, 92, 0)');
        } else {
          grad.addColorStop(0, `rgba(87, 217, 109, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, 'rgba(87, 217, 109, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 2.2, 0, Math.PI * 2);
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

  return <canvas ref={canvasRef} className="harvest-canvas" aria-hidden="true" />;
}
