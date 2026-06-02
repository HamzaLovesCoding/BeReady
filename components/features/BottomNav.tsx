"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, CheckSquare, BookOpen, Map, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/",          label: "Home",     Icon: Home },
  { href: "/checklist", label: "Checklist",Icon: CheckSquare },
  { href: "/library",   label: "Library",  Icon: BookOpen },
  { href: "/map",       label: "Map",      Icon: Map },
  { href: "/alerts",    label: "Alerts",   Icon: Bell },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 inset-x-0 z-40 flex h-20 items-stretch border-t border-zinc-800 bg-zinc-950/80 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors duration-200 ease-out touch-target focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-inset",
              isActive ? "text-red-500" : "text-zinc-500 hover:text-zinc-300"
            )}
            aria-current={isActive ? "page" : undefined}
          >
            {isActive && (
              <motion.span
                layoutId="nav-indicator"
                className="absolute top-0 h-0.5 w-8 rounded-full bg-red-500"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                aria-hidden
              />
            )}
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
