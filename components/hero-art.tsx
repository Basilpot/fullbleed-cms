import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// A scalloped circle, one of the Material 3 Expressive shapes, in a 200x200 box.
function cookie(lobes: number, depth: number) {
  const points = Array.from({ length: 120 }, (_, i) => {
    const angle = (i / 120) * Math.PI * 2;
    const radius = 100 * (1 - depth + depth * Math.cos(lobes * angle));
    return `${(100 + radius * Math.cos(angle)).toFixed(1)} ${(100 + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

const COOKIES = [cookie(9, 0.06), cookie(6, 0.09), cookie(4, 0.13), cookie(12, 0.05), cookie(7, 0.08)];

// Flat, bold colours that stay the same in both themes, like the art on m3.material.io.
const SCENES = [
  { back: "#4f5bf0", blob: "#84f3ff", dot: "#f0722b", shape: "#fdf7ff", ink: "#4f378a" },
  { back: "#f29e3f", blob: "#ed702c", dot: "#5b49d9", shape: "#ffe8d6", ink: "#7a2e00" },
  { back: "#363509", blob: "#5b49d9", dot: "#ffb4e2", shape: "#e9f6a0", ink: "#363509" },
  { back: "#ffb4e2", blob: "#d6336c", dot: "#84f3ff", shape: "#fff0f7", ink: "#8b0f45" },
  { back: "#0c5a4a", blob: "#7fe3b8", dot: "#f2c53f", shape: "#eafff5", ink: "#0c5a4a" },
];

export function HeroArt({ icon: Icon, scene = 0, className }: { icon?: LucideIcon; scene?: number; className?: string }) {
  const n = scene % SCENES.length;
  const { back, blob, dot, shape, ink } = SCENES[n];
  return (
    <div aria-hidden="true" className={cn("group/art relative overflow-hidden rounded-panel", className)} style={{ background: back }}>
      <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <g style={{ transform: n % 2 ? "scaleX(-1)" : undefined, transformOrigin: "center" }}>
          <path fill={blob} d="M-40-40H210C250 40 160 90 170 170S60 330-40 300Z" />
          <path fill={blob} d="M250 440C270 330 330 290 410 290S560 350 640 260V440Z" />
          <circle fill={dot} cx="520" cy="70" r="58" className="origin-[520px_70px] transition-transform duration-700 ease-spatial group-hover/art:scale-125" />
          <circle fill={dot} cx="90" cy="360" r="26" />
        </g>
      </svg>
      {Icon && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative aspect-square h-3/5 max-h-72">
            <svg viewBox="0 0 200 200" className="absolute inset-0 size-full transition-transform duration-1000 ease-spatial group-hover/art:rotate-90">
              <path fill={shape} d={COOKIES[n]} />
            </svg>
            <Icon className="absolute inset-1/4 size-1/2" strokeWidth={1.75} style={{ color: ink }} />
          </div>
        </div>
      )}
    </div>
  );
}

// An icon on a scalloped tile, coloured by the caller's `text-*` class.
export function CookieIcon({ icon: Icon, shape = 0, className, iconClassName }: { icon: LucideIcon; shape?: number; className?: string; iconClassName?: string }) {
  return (
    <span className={cn("relative flex size-14 shrink-0 items-center justify-center", className)}>
      <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-0 size-full transition-transform duration-700 ease-spatial group-hover/stat:rotate-45">
        <path fill="currentColor" d={COOKIES[shape % COOKIES.length]} />
      </svg>
      <Icon className={cn("relative size-6", iconClassName)} aria-hidden="true" />
    </span>
  );
}
