"use client";
import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

interface ShinyTextProps {
  text: string;
  /** Any CSS color, also `var(--…)`: it follows the theme by itself. */
  color: string;
  /** Lightest color of the shine. Keep it readable on the page: 3:1 for large text. */
  shineColor: string;
  /** Duration of one sweep, in seconds. */
  speed?: number;
  /** Number of sweeps. Keep `speed * repeat` under 5 seconds (WCAG 2.2.2). */
  repeat?: number;
  /** Angle of the gradient, in degrees. */
  spread?: number;
  className?: string;
  /** Color of a soft glow behind the letters, to keep them readable on a busy background. */
  halo?: string;
}

/** Text with a light that passes over it a few times and then stays away. */
export default function ShinyText({
  text,
  color,
  shineColor,
  speed = 2,
  repeat = 2,
  spread = 120,
  className = "",
  halo,
}: ShinyTextProps) {
  const isStatic = useReducedMotion();
  const progress = useMotionValue(0);
  const elapsedRef = useRef(0);

  useAnimationFrame((_, delta) => {
    if (isStatic || elapsedRef.current >= speed * repeat) return;
    elapsedRef.current += delta / 1000;
    const finished = elapsedRef.current >= speed * repeat;
    progress.set(finished ? 100 : ((elapsedRef.current % speed) / speed) * 100);
  });

  // 0 -> 150% (shine off to the right), 100 -> -50% (shine off to the left)
  const backgroundPosition = useTransform(progress, (p) => `${150 - p * 2}% center`);

  const gradientStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(${spread}deg, ${color} 0%, ${color} 35%, ${shineColor} 50%, ${color} 65%, ${color} 100%)`,
    backgroundSize: "200% auto",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
  };

  // Two layers: the shiny gradient underneath (decorative, not selectable) and the real
  // text on top in a transparent color. Selecting gives that top text the ::selection
  // color, which every browser honors; WebKit ignores it for gradient-clipped text.
  return (
    <span className={`relative inline-block ${className}`}>
      {halo && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 text-transparent select-none"
          style={{ textShadow: `0 0 0.12em ${halo}, 0 0 0.35em ${halo}, 0 0 0.35em ${halo}` }}
        >
          {text}
        </span>
      )}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none"
        style={{ ...gradientStyle, backgroundPosition }}
      >
        {text}
      </motion.span>
      <span className="relative text-transparent">{text}</span>
    </span>
  );
}
