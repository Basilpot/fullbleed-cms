import type { LucideIcon } from "lucide-react";
import { CookieIcon } from "@/components/hero-art";
import { cn } from "@/lib/utils";

const TONES = [
  { tile: "text-primary", icon: "text-primary-foreground" },
  { tile: "text-tertiary-container", icon: "text-on-tertiary-container" },
  { tile: "text-secondary", icon: "text-secondary-foreground" },
  { tile: "text-primary-container", icon: "text-on-primary-container" },
];

type CardProps = {
  title: string;
  value: string | number | undefined;
  icon: LucideIcon;
  description?: string;
  tone?: number;
};

export function StatCard({ title, value, icon, description, tone = 0 }: CardProps) {
  const { tile, icon: iconColor } = TONES[tone % TONES.length];
  return (
    <div className="flex h-full flex-col justify-between gap-8 rounded-panel bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xl leading-7 font-[475] md:text-2xl">{title}</span>
        <CookieIcon icon={icon} shape={tone} className={tile} iconClassName={iconColor} />
      </div>
      <div>
        <div className="text-6xl leading-none font-[475] tabular-nums md:text-7xl">{value ?? "–"}</div>
        {description && <p className="mt-3 text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}
