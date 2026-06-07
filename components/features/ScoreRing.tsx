"use client";

import { useEffect, useId, useState } from "react";
import { animate, motion } from "framer-motion";
import { useT } from "@/lib/i18n";

type Props = {
  score: number;
  size?: number;
  strokeWidth?: number;
  /** Show the dynamic readiness subtitle below the ring (home hero only). */
  subtitle?: boolean;
};

/** Two-stop gradient + matching glow color per readiness band. */
function colorFor(s: number) {
  if (s >= 70) return { from: "#10b981", to: "#34d399", glow: "16,185,129" }; // emerald
  if (s >= 40) return { from: "#f59e0b", to: "#fbbf24", glow: "245,158,11" }; // amber
  return { from: "#dc2626", to: "#ef4444", glow: "220,38,38" }; // red
}

/** Translation key for the readiness band. */
export function scoreBandKey(s: number) {
  if (s >= 75) return "score.missionReady";
  if (s >= 50) return "score.wellPrepared";
  if (s >= 25) return "score.building";
  return "score.starting";
}

export function ScoreRing({ score, size = 240, strokeWidth = 8, subtitle = false }: Props) {
  const t = useT();
  const gradientId = useId();
  const pct = Math.min(Math.max(Math.round(score), 0), 100);
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const cx = size / 2;
  const { from, to, glow } = colorFor(pct);
  const isLarge = size >= 160;
  const glowBlur = Math.round(size / 6);

  // Count the displayed number up from 0 on mount / when the score changes.
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const controls = animate(0, pct, {
      duration: 0.8,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [pct]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="-rotate-90"
          style={{ filter: `drop-shadow(0 0 ${glowBlur}px rgba(${glow},0.25))` }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={from} />
              <stop offset="100%" stopColor={to} />
            </linearGradient>
          </defs>
          <circle cx={cx} cy={cx} r={r} fill="none" stroke="#27272a" strokeWidth={strokeWidth} />
          <motion.circle
            cx={cx}
            cy={cx}
            r={r}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute flex flex-col items-center leading-none">
          <span className={isLarge ? "text-display-2xl text-zinc-50" : "text-2xl font-extrabold text-zinc-50"}>
            {display}
          </span>
          <span className={isLarge ? "mt-1 text-sm text-zinc-500" : "mt-0.5 text-[10px] text-zinc-500"}>
            /100
          </span>
        </div>
      </div>
      {subtitle && (
        <p className="mt-6 text-center text-base text-zinc-400">{t(scoreBandKey(pct))}</p>
      )}
    </div>
  );
}
