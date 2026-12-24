import type { LucideIcon } from "lucide-react";

type CardProps = {
  title: string;
  value: string | number | undefined;
  icon: LucideIcon;
  description?: string;
};

export function StatCard({ title, value, icon: Icon, description }: CardProps) {
  return (
    <div className="flex h-full flex-col gap-4 rounded-xl bg-card p-4 group-hover/stat:shadow-1">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="text-sm font-medium">{title}</span>
      </div>
      <div>
        <div className="text-4xl leading-11 tabular-nums">{value ?? "–"}</div>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}
