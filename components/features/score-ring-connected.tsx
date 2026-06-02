"use client";
import { usePreparednessStore, readinessScore } from "@/stores/preparedness";
import { ScoreRing } from "./ScoreRing";

export function ScoreRingConnected() {
  const score = usePreparednessStore(readinessScore);
  return <ScoreRing score={score} size={240} strokeWidth={8} subtitle />;
}
