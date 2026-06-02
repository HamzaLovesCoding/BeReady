import {
  Activity,
  Anchor,
  BookOpen,
  Bone,
  Brain,
  CloudRain,
  Compass,
  Droplets,
  Flame,
  FlameKindling,
  GlassWater,
  HeartPulse,
  Megaphone,
  PawPrint,
  Snowflake,
  Syringe,
  Tent,
  Utensils,
  Wind,
  type LucideIcon,
} from "lucide-react";

// Maps the `icon` string in data/library.json to a Lucide component.
// Falls back to BookOpen if an entry references an unknown icon.
const ICONS: Record<string, LucideIcon> = {
  Activity,
  Anchor,
  Bone,
  Brain,
  CloudRain,
  Compass,
  Droplets,
  Flame,
  FlameKindling,
  GlassWater,
  HeartPulse,
  Megaphone,
  PawPrint,
  Snowflake,
  Syringe,
  Tent,
  Utensils,
  Wind,
};

export function LibraryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? BookOpen;
  return <Icon className={className} aria-hidden />;
}
