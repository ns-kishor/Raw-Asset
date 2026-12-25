import {
  PenTool,
  Code2,
  Sparkles,
  Clapperboard,
  BookOpen,
  AudioLines,
  Gamepad2,
  Type,
  LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  PenTool,
  Code2,
  Sparkles,
  Clapperboard,
  BookOpen,
  AudioLines,
  Gamepad2,
  Type,
};

export function CategoryIcon({
  name,
  className,
  strokeWidth = 1.6,
}: {
  name?: string | null;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = (name && ICONS[name]) || PenTool;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden />;
}
