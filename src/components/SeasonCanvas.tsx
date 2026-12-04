import { useEffect, useRef } from 'react';
import { SEASONS } from '../data/seasons';
import { SeasonId } from '../types/quiz';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  angle: number;
  spin: number;
  secondary: boolean;
}

interface SeasonCanvasProps {
  season: SeasonId;
}

export function SeasonCanvas({ season }: SeasonCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cfg = SEASONS[season];
    let animId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = prefersReducedMotion ? 16 : 42;
    const createParticle = (randomY = false): Particle => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const upward = cfg.particleKind === 'ember' || cfg.particleKind === 'bubble' || cfg.particleKind === 'heart';
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : upward ? h + 20 : -20,
        vx: (Math.random() - 0.5) * 0.7,
        vy: upward ? -(0.45 + Math.random() * 0.9) : 0.45 + Math.random() * 1.1,
        size: cfg.particleKind === 'snow' ? 2 + Math.random() * 3.5 : 3.5 + Math.random() * 4.5,
        alpha: 0.25 + Math.random() * 0.6,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.03,
        secondary: Math.random() > 0.7,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => createParticle(true));

    const drawHeart = (p: Particle) => {
      const s = p.size * 0.9;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.sin(p.angle) * 0.25);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.2, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.5, -s * 1.2, s, -s * 0.4, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    };

    const drawPetalOrLeaf = (p: Particle, elongation: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * elongation, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx + Math.sin(p.angle) * 0.25;
          p.y += p.vy;
          p.angle += p.spin;
        }

        const upward = cfg.particleKind === 'ember' || cfg.particleKind === 'bubble' || cfg.particleKind === 'heart';
        if (upward && p.y < -30) {
          particles[i] = createParticle(false);
        } else if (!upward && p.y > h + 30) {
          particles[i] = createParticle(false);
        }
        if (p.x < -30) p.x = w + 25;
        if (p.x > w + 30) p.x = -25;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.secondary ? cfg.secondaryParticleColor : cfg.particleColor;

        if (cfg.particleKind === 'heart') {
          drawHeart(p);
        } else if (cfg.particleKind === 'petal') {
          drawPetalOrLeaf(p, 1.15);
        } else if (cfg.particleKind === 'leaf') {
          drawPetalOrLeaf(p, 1.45);
        } else if (cfg.particleKind === 'bubble') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.1, 0, Math.PI * 2);
          ctx.strokeStyle = p.secondary ? cfg.secondaryParticleColor : cfg.particleColor;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [season]);

  return (
    <>
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-[1]"
        aria-hidden="true"
      />
    </>
  );
}
