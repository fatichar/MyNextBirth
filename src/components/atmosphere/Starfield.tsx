"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  density?: number;
};

/**
 * Lightweight canvas starfield. Pauses when prefers-reduced-motion is set.
 */
export function Starfield({ className, density = 80 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let w = 0;
    let h = 0;
    const stars: { x: number; y: number; r: number; a: number; s: number }[] = [];

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initStars() {
      stars.length = 0;
      const count = Math.floor((w * h) / (14000 / (density / 80)));
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.4 + 0.2,
          a: Math.random() * 0.7 + 0.15,
          s: Math.random() * 0.15 + 0.02,
        });
      }
    }

    function draw(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      for (const star of stars) {
        const twinkle = reduced
          ? star.a
          : star.a * (0.65 + 0.35 * Math.sin(t * 0.001 * star.s * 40 + star.x));
        ctx.beginPath();
        ctx.fillStyle = `rgba(230, 225, 255, ${twinkle})`;
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    }

    resize();
    initStars();
    draw(0);

    const onResize = () => {
      resize();
      initStars();
      if (reduced) draw(0);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("pointer-events-none absolute inset-0 -z-10", className)}
      aria-hidden="true"
    />
  );
}
