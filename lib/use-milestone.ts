"use client";
import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import {
  usePreparednessStore,
  readinessScore,
} from "@/stores/preparedness";

const MILESTONES = [25, 50, 75, 100] as const;

export function useMilestoneCelebration() {
  const score = usePreparednessStore(readinessScore);
  const celebratedMilestones = usePreparednessStore((s) => s.celebratedMilestones);
  const markMilestoneCelebrated = usePreparednessStore((s) => s.markMilestoneCelebrated);

  // prevScore is null on the very first render — we skip celebration on hydration
  const prevScore = useRef<number | null>(null);

  useEffect(() => {
    if (prevScore.current === null) {
      prevScore.current = score;
      return;
    }

    const prev = prevScore.current;
    prevScore.current = score;

    for (const milestone of MILESTONES) {
      if (prev < milestone && score >= milestone && !celebratedMilestones.includes(milestone)) {
        confetti({
          particleCount: 160,
          spread: 80,
          origin: { y: 0.55 },
          colors: ["#dc2626", "#f59e0b", "#10b981", "#3b82f6", "#fafafa"],
          disableForReducedMotion: true,
        });

        // Web Vibration API — silent on unsupported platforms
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([100, 50, 100, 50, 200]);
        }

        markMilestoneCelebrated(milestone);
      }
    }
  }, [score, celebratedMilestones, markMilestoneCelebrated]);
}
