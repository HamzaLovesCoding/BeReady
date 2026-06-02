"use client";

import { motion } from "framer-motion";

/**
 * Subtle page-entrance animation (fade + 8px rise) applied to a page's content
 * container. Animation-only — no transforms persist that would break `fixed`
 * descendants, so this is reserved for in-flow content pages (not the full-bleed
 * map or SOS screens).
 */
export function PageTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
