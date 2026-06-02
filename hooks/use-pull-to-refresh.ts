"use client";

import { useEffect, useRef, useState } from "react";

const THRESHOLD = 70; // px the user must pull past to trigger a refresh
const RESISTANCE = 0.5; // dampen the pull so it feels rubber-banded
const MAX_PULL = 110;

type Options = {
  onRefresh: () => void | Promise<void>;
  disabled?: boolean;
};

/**
 * Lightweight touch pull-to-refresh for the document. Engages only when the page is
 * scrolled to the top and the gesture moves downward, so it never hijacks normal
 * scrolling. Returns the live pull distance + whether the threshold is armed so the
 * caller can render an indicator. Degrades to nothing on non-touch devices — pair it
 * with a visible Refresh button for keyboard/desktop users.
 */
export function usePullToRefresh({ onRefresh, disabled = false }: Options) {
  const [pullDistance, setPullDistance] = useState(0);
  const startY = useRef<number | null>(null);
  const distanceRef = useRef(0); // mirrors pullDistance for the touchend handler

  const armed = pullDistance >= THRESHOLD;

  useEffect(() => {
    if (disabled || typeof window === "undefined") return;

    const update = (distance: number) => {
      distanceRef.current = distance;
      setPullDistance(distance);
    };

    const onTouchStart = (e: TouchEvent) => {
      // Only begin tracking when already at the very top of the page.
      startY.current =
        window.scrollY <= 0 && e.touches.length === 1 ? e.touches[0].clientY : null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (startY.current === null) return;
      const delta = e.touches[0].clientY - startY.current;
      if (delta <= 0) {
        update(0);
        return;
      }
      // Suppress native overscroll/refresh while we own the gesture.
      if (e.cancelable) e.preventDefault();
      update(Math.min(MAX_PULL, delta * RESISTANCE));
    };

    const onTouchEnd = () => {
      if (startY.current !== null && distanceRef.current >= THRESHOLD) void onRefresh();
      startY.current = null;
      update(0);
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [disabled, onRefresh]);

  return { pullDistance, armed };
}
