"use client";

import { useEffect, useRef } from "react";

const colors = ["#8effff", "#d0b4ff", "#edffff", "#41eaff"];

export default function Cursor() {
  const trail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = trail.current;
    if (!layer) return;
    const enabled = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const stars = Array.from(layer.children);
    let next = 0;
    let last: { x: number; y: number; time: number } | undefined;

    const reset = () => {
      last = undefined;
      layer.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    };

    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType === "touch") return;
      const { clientX: x, clientY: y, timeStamp: time } = event;
      if (last && (time - last.time < 20 || Math.hypot(x - last.x, y - last.y) < 5)) return;
      last = { x, y, time };

      // Reuse a small pool so long mouse movements never grow the DOM.
      const star = stars[next];
      next = (next + 1) % stars.length;
      const left = x - 4 + (Math.random() - 0.5) * 12;
      const top = y - 4 + (Math.random() - 0.5) * 12;
      const drift = (Math.random() - 0.5) * 16;
      const size = 0.4 + Math.random() * 0.55;
      star.animate(
        [
          { transform: `translate(${left}px, ${top}px) scale(0.1)`, opacity: 0 },
          { transform: `translate(${left}px, ${top}px) scale(${size})`, opacity: 0.95, offset: 0.14 },
          { transform: `translate(${left + drift}px, ${top - 12}px) rotate(55deg) scale(0)`, opacity: 0 },
        ],
        { duration: 420 + Math.random() * 160, easing: "ease-out" },
      );
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", reset);
    enabled.addEventListener("change", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", reset);
      enabled.removeEventListener("change", reset);
      reset();
    };
  }, []);

  return (
    <div ref={trail} aria-hidden className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {Array.from({ length: 30 }, (_, i) => (
        <svg
          key={i}
          className="absolute left-0 top-0 size-2 opacity-0"
          viewBox="0 0 16 16"
          style={{ color: colors[i % colors.length], filter: "drop-shadow(0 0 2px currentColor)" }}
        >
          <path fill="currentColor" d="M8 0Q9 7 16 8Q9 9 8 16Q7 9 0 8Q7 7 8 0Z" />
        </svg>
      ))}
    </div>
  );
}
