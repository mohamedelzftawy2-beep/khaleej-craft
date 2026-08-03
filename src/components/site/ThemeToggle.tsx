import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemeMode } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

const options: { mode: ThemeMode; label: string; icon: typeof Sun }[] = [
  { mode: "light", label: "فاتح", icon: Sun },
  { mode: "dark", label: "داكن", icon: Moon },
  { mode: "auto", label: "مزدوج (تلقائي)", icon: Monitor },
];

export function ThemeToggle() {
  const { mode, setMode } = useTheme();

  return (
    <div
      role="group"
      aria-label="نمط الألوان"
      className="glass-soft flex items-center gap-1 rounded-2xl p-1"
    >
      {options.map((o) => (
        <button
          key={o.mode}
          type="button"
          onClick={() => setMode(o.mode)}
          aria-label={o.label}
          title={o.label}
          aria-pressed={mode === o.mode}
          className={cn(
            "grid size-9 place-items-center rounded-xl text-muted-foreground transition-colors duration-300 hover:text-foreground",
            mode === o.mode && "btn-hero text-primary-foreground",
          )}
        >
          <o.icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );
}
