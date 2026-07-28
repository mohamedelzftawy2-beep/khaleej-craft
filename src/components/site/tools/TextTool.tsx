import { useState } from "react";
import { Play, Settings2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { textToolSpecs } from "@/lib/text-tools";
import type { Tool } from "@/lib/tools-data";
import { ActionBar, ResultPanel, SidePanel, fieldClass } from "./ToolShell";

export function TextTool({ tool }: { tool: Tool }) {
  const spec = textToolSpecs[tool.slug];
  const [input, setInput] = useState("");
  const [opts, setOpts] = useState<Record<string, string | number | boolean>>(() =>
    Object.fromEntries(spec.options.map((o) => [o.key, o.default])),
  );
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const out = await spec.run(input, opts);
      setResult(out);
      toast.success("تم تنفيذ الأداة بنجاح", { description: `${tool.title} — النتيجة جاهزة بالأسفل.` });
    } catch (e) {
      setResult("");
      toast.error("تعذّر التنفيذ", { description: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="glass rounded-3xl p-6">
          <label htmlFor="tool-input" className="mb-3 flex items-center gap-2 text-sm font-bold">
            <Sparkles className="size-4 text-primary-glow" />
            مساحة العمل
          </label>
          <textarea
            id="tool-input"
            dir="auto"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            placeholder={spec.placeholder}
            className="w-full resize-y rounded-2xl border border-border bg-[var(--surface-2)]/50 p-4 text-sm leading-8 outline-none transition-all duration-300 placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
          />
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={run}
              disabled={busy}
              className="btn-hero inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
            >
              <Play className="size-4" />
              {busy ? "جارٍ المعالجة..." : "تنفيذ الأداة"}
            </button>
          </div>
        </div>

        <ResultPanel>
          <pre
            dir="auto"
            className="max-h-96 overflow-auto rounded-2xl bg-[var(--surface-2)]/60 p-4 text-sm leading-8 whitespace-pre-wrap"
          >
            {result || "ستظهر النتيجة هنا بعد تنفيذ الأداة."}
          </pre>
          <ActionBar tool={tool} result={result} ext={spec.outputExt ?? "txt"} />
        </ResultPanel>
      </section>

      <aside className="space-y-6">
        <SidePanel title="إعدادات الأداة" icon={<Settings2 className="size-4 text-accent" />}>
          {spec.options.length === 0 && (
            <p className="text-xs text-muted-foreground">لا تحتاج هذه الأداة إلى إعدادات إضافية.</p>
          )}
          <div className="space-y-4">
            {spec.options.map((o) => (
              <div key={o.key}>
                <label htmlFor={o.key} className="mb-2 block text-xs text-muted-foreground">
                  {o.label}
                </label>
                {o.type === "select" ? (
                  <select
                    id={o.key}
                    value={String(opts[o.key])}
                    onChange={(e) => setOpts((p) => ({ ...p, [o.key]: e.target.value }))}
                    className={fieldClass}
                  >
                    {o.options?.map((op) => (
                      <option key={op.value} value={op.value}>
                        {op.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={o.key}
                    type={o.type === "password" ? "password" : o.type === "number" ? "number" : "text"}
                    value={String(opts[o.key] ?? "")}
                    placeholder={o.placeholder}
                    onChange={(e) => setOpts((p) => ({ ...p, [o.key]: e.target.value }))}
                    className={fieldClass}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3">
            {["معالجة محلية داخل متصفحك", "بدون رفع بياناتك لأي خادم", "استخدام مجاني بلا حدود"].map((t) => (
              <p key={t} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="text-success">✓</span>
                {t}
              </p>
            ))}
          </div>
        </SidePanel>
      </aside>
    </div>
  );
}
