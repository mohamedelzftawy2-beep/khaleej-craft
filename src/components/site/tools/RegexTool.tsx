import { useMemo, useState } from "react";
import { Regex, Settings2 } from "lucide-react";
import type { Tool } from "@/lib/tools-data";
import { ActionBar, ResultPanel, SidePanel, fieldClass } from "./ToolShell";

const FLAGS: { key: string; label: string }[] = [
  { key: "g", label: "بحث شامل (g)" },
  { key: "i", label: "تجاهل حالة الأحرف (i)" },
  { key: "m", label: "أسطر متعددة (m)" },
  { key: "s", label: "النقطة تشمل السطر الجديد (s)" },
  { key: "u", label: "دعم يونيكود (u)" },
];

interface MatchRow {
  index: number;
  value: string;
  groups: string[];
  named: Record<string, string>;
}

export function RegexTool({ tool }: { tool: Tool }) {
  const [pattern, setPattern] = useState("[\\u0600-\\u06FF]+");
  const [flags, setFlags] = useState<string[]>(["g", "u"]);
  const [text, setText] = useState("مرحباً بك في EasyTools — جرّب التعبير النمطي هنا 2026.");
  const [replacement, setReplacement] = useState("");

  const { error, matches } = useMemo(() => {
    if (!pattern) return { error: "", matches: [] as MatchRow[] };
    try {
      const re = new RegExp(pattern, flags.includes("g") ? flags.join("") : flags.join("") + "g");
      const rows: MatchRow[] = [];
      for (const m of text.matchAll(re)) {
        rows.push({
          index: m.index ?? 0,
          value: m[0],
          groups: m.slice(1).map((g) => g ?? ""),
          named: (m.groups as Record<string, string>) ?? {},
        });
        if (rows.length >= 500) break;
      }
      return { error: "", matches: rows };
    } catch (e) {
      return { error: (e as Error).message, matches: [] as MatchRow[] };
    }
  }, [pattern, flags, text]);

  const replaced = useMemo(() => {
    if (error || !pattern) return "";
    try {
      return text.replace(new RegExp(pattern, flags.join("")), replacement);
    } catch {
      return "";
    }
  }, [text, pattern, flags, replacement, error]);

  const result = matches.map((m) => `${m.index}: ${m.value}`).join("\n");

  const toggleFlag = (key: string) =>
    setFlags((f) => (f.includes(key) ? f.filter((x) => x !== key) : [...f, key]));

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="glass rounded-3xl p-5 sm:p-6">
          <label htmlFor="regex-pattern" className="mb-2 block text-xs text-muted-foreground">
            التعبير النمطي (Regex)
          </label>
          <input
            id="regex-pattern"
            dir="ltr"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="\\d+"
            className={`${fieldClass} font-mono`}
          />
          {error && (
            <p dir="ltr" className="mt-2 text-xs font-bold text-destructive">
              {error}
            </p>
          )}

          <label htmlFor="regex-text" className="mt-5 mb-2 block text-xs text-muted-foreground">
            النص المراد فحصه
          </label>
          <textarea
            id="regex-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            className={`${fieldClass} resize-y leading-8`}
          />
        </div>

        <ResultPanel title={`النتائج (${matches.length} تطابق)`}>
          {matches.length === 0 ? (
            <p className="rounded-2xl bg-[var(--surface-2)]/60 p-4 text-sm text-muted-foreground">
              {error ? "صحّح التعبير النمطي لعرض النتائج." : "لا توجد تطابقات."}
            </p>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-auto">
              {matches.map((m, i) => (
                <li
                  key={i}
                  dir="ltr"
                  className="rounded-2xl bg-[var(--surface-2)]/60 px-4 py-3 font-mono text-sm"
                >
                  <span className="text-muted-foreground">#{i + 1} @ {m.index}</span> — {m.value}
                  {m.groups.length > 0 && (
                    <span className="block text-xs text-muted-foreground">
                      groups: {m.groups.join(" | ")}
                    </span>
                  )}
                  {Object.keys(m.named).length > 0 && (
                    <span className="block text-xs text-muted-foreground">
                      named: {Object.entries(m.named).map(([k, v]) => `${k}=${v}`).join(" | ")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <ActionBar tool={tool} result={result} />
        </ResultPanel>

        <ResultPanel title="نتيجة الاستبدال">
          <input
            dir="ltr"
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            placeholder="النص البديل (يدعم $1 و $<name>)"
            className={`${fieldClass} font-mono`}
          />
          <pre className="mt-3 max-h-52 overflow-auto rounded-2xl bg-[var(--surface-2)]/60 p-4 text-sm leading-8 whitespace-pre-wrap">
            {replaced || "—"}
          </pre>
          <ActionBar tool={tool} result={replaced} />
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="الرايات (Flags)" icon={<Settings2 className="size-4 text-accent" />}>
          <div className="space-y-3">
            {FLAGS.map((f) => {
              const active = flags.includes(f.key);
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => toggleFlag(f.key)}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-xs font-bold transition-all duration-300 ${
                    active ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground"
                  }`}
                >
                  {f.label}
                  <span className={`size-9 rounded-lg ${active ? "bg-primary" : "bg-muted"}`} />
                </button>
              );
            })}
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
            <Regex className="size-3.5 text-success" aria-hidden /> كل الفحص يتم داخل متصفحك بدون رفع أي بيانات.
          </p>
        </SidePanel>
      </aside>
    </div>
  );
}
