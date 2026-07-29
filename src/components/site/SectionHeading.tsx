import type { ReactNode } from "react";

export function SectionHeading({
  icon,
  title,
  subtitle,
  action,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold sm:text-2xl lg:text-3xl">
          <span className="shrink-0" aria-hidden>
            {icon}
          </span>
          <span className="min-w-0">{title}</span>
        </h2>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
