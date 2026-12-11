"use client";
/**
 * Confetti cannon. Draws square "pixel" confetti on a canvas that sits on
 * top of the page. It's hidden from screen readers, ignores clicks, never
 * flashes, and is skipped entirely in Calm mode (see GameProvider).
 */
import { forwardRef, useImperativeHandle, useRef } from "react";

const COLORS = ["#7232ae", "#b9a8ff", "#9fd8ff", "#ffb8d2", "#b5ecb0", "#f5b400", "#e5484d"];

const Confetti = forwardRef(function Confetti(_props, ref) {
  const canvasRef = useRef(null);

  useImperativeHandle(ref, () => ({
    /** Fire! `big` is for boss wins. */
    burst(big) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const width = (canvas.width = window.innerWidth);
      const height = (canvas.height = window.innerHeight);
      const pieces = Array.from({ length: big ? 220 : 90 }, () => ({
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.4,
        size: 6 + Math.random() * 6,
        speedX: (Math.random() - 0.5) * 3,
        speedY: 2 + Math.random() * 3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));
      const endTime = performance.now() + (big ? 2600 : 1600);

      function drawFrame(now) {
        ctx.clearRect(0, 0, width, height);
        for (const p of pieces) {
          p.x += p.speedX;
          p.y += p.speedY;
          p.speedY += 0.06; // gravity
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        if (now < endTime) requestAnimationFrame(drawFrame);
        else ctx.clearRect(0, 0, width, height);
      }
      requestAnimationFrame(drawFrame);
    },
  }));

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />;
});

export default Confetti;
