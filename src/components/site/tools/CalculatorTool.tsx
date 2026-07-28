import { useState } from "react";
import { Calculator, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { evaluateExpression } from "@/lib/text-tools";
import type { Tool } from "@/lib/tools-data";
import { ActionBar, ResultPanel, SidePanel } from "./ToolShell";

const KEYS = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "(", ")", "sqrt(", "^", "%", "+"];

export function CalculatorTool({ tool }: { tool: Tool }) {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  const compute = () => {
    if (!expr.trim()) {
      toast.error("أدخل عملية حسابية أولاً");
      return;
    }
    try {
      const value = evaluateExpression(expr);
      const line = `${expr} = ${value}`;
      setResult(String(value));
      setHistory((h) => [line, ...h].slice(0, 12));
      toast.success("تم الحساب بنجاح", { description: line });
    } catch (e) {
      toast.error("عملية غير صالحة", { description: (e as Error).message });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="glass rounded-3xl p-6">
          <label htmlFor="expr" className="mb-3 flex items-center gap-2 text-sm font-bold">
            <Calculator className="size-4 text-primary-glow" /> العملية الحسابية
          </label>
          <input
            id="expr"
            dir="ltr"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && compute()}
            placeholder="(12 + 8) * 3 / sqrt(4)"
            className="w-full rounded-2xl border border-border bg-[var(--surface-2)]/50 p-4 text-lg outline-none focus:border-primary focus:ring-2 focus:ring-ring/40"
          />
          <div className="mt-4 grid grid-cols-5 gap-2" dir="ltr">
            {KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setExpr((p) => p + k)}
                className="glass-soft rounded-xl py-3 text-sm font-bold transition-transform duration-200 hover:-translate-y-0.5"
              >
                {k}
              </button>
            ))}
            <button type="button" onClick={() => setExpr("")} className="glass-soft rounded-xl py-3 text-sm font-bold text-destructive">
              C
            </button>
            <button type="button" onClick={() => setExpr((p) => p.slice(0, -1))} className="glass-soft rounded-xl py-3 text-sm font-bold">
              ⌫
            </button>
            <button type="button" onClick={compute} className="btn-hero col-span-3 rounded-xl py-3 text-sm font-bold">
              =
            </button>
          </div>
        </div>

        <ResultPanel>
          <div dir="ltr" className="rounded-2xl bg-[var(--surface-2)]/60 p-5 text-2xl font-extrabold">
            {result || "0"}
          </div>
          <ActionBar tool={tool} result={result} />
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="سجل العمليات" icon={<Settings2 className="size-4 text-accent" />}>
          {history.length === 0 ? (
            <p className="text-xs text-muted-foreground">لا توجد عمليات بعد.</p>
          ) : (
            <ul className="space-y-2" dir="ltr">
              {history.map((h, i) => (
                <li key={`${h}-${i}`} className="rounded-xl bg-[var(--surface-2)]/60 px-3 py-2 text-xs">
                  {h}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-5 text-xs text-muted-foreground">
            تدعم الحاسبة: + - * / ^ % والأقواس والدوال sqrt, sin, cos, tan, log, abs, round.
          </p>
        </SidePanel>
      </aside>
    </div>
  );
}
