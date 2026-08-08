import { useEffect, useMemo, useState } from "react";
import { KeyRound, RefreshCw, Settings2 } from "lucide-react";
import { toast } from "sonner";
import type { Tool } from "@/lib/tools-data";
import { ActionBar, ResultPanel, SidePanel, Spinner, TextSkeleton, fieldClass } from "./ToolShell";

const SETS = {
  lower: "abcdefghijkmnopqrstuvwxyz",
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  digits: "23456789",
  symbols: "!@#$%^&*()-_=+[]{}<>?",
};

export function PasswordTool({ tool }: { tool: Tool }) {
  const [length, setLength] = useState(16);
  const [use, setUse] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [count, setCount] = useState(1);
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  const pool = useMemo(
    () =>
      (Object.keys(SETS) as (keyof typeof SETS)[])
        .filter((k) => use[k])
        .map((k) => SETS[k])
        .join(""),
    [use],
  );

  const generate = () => {
    if (!pool) {
      toast.error("اختر نوع أحرف واحد على الأقل");
      return;
    }
    setBusy(true);
    window.setTimeout(() => {
      const lines: string[] = [];
      for (let n = 0; n < count; n++) {
        const arr = new Uint32Array(length);
        crypto.getRandomValues(arr);
        let out = "";
        for (let i = 0; i < length; i++) out += pool[arr[i] % pool.length];
        lines.push(out);
      }
      setResult(lines.join("\n"));
      setBusy(false);
      toast.success("تم توليد كلمة المرور", { description: `${count} كلمة بطول ${length} حرفاً.` });
    }, 320);
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const entropy = Math.round(length * Math.log2(Math.max(pool.length, 2)));
  const strength = entropy > 110 ? "ممتازة جداً" : entropy > 75 ? "قوية" : entropy > 50 ? "متوسطة" : "ضعيفة";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <ResultPanel title="كلمات المرور المولّدة">
          {busy ? (
            <TextSkeleton lines={Math.min(Math.max(count, 1), 6)} label="جارٍ توليد كلمات المرور..." />
          ) : (
            <pre className="tool-reveal max-h-80 overflow-auto tool-surface p-4 text-base leading-9 tracking-wide whitespace-pre-wrap" dir="ltr">
              {result || "اضغط توليد لإنشاء كلمة مرور."}
            </pre>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>الإنتروبيا: {entropy} بت</span>
            <span>·</span>
            <span>القوة: {strength}</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={generate}
              disabled={busy}
              className="btn-hero inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
            >
              {busy ? <Spinner /> : <RefreshCw className="size-4" />} {busy ? "جارٍ التوليد..." : "توليد جديد"}
            </button>
          </div>
          <ActionBar tool={tool} result={result} />
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="إعدادات التوليد" icon={<Settings2 className="size-4 text-accent" />}>
          <label htmlFor="len" className="text-xs text-muted-foreground">
            طول كلمة المرور: {length}
          </label>
          <input
            id="len"
            type="range"
            min={6}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="mt-2 mb-5 w-full accent-[var(--primary)]"
          />

          <span className="text-xs text-muted-foreground">الأحرف المستخدمة</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(
              [
                ["lower", "حروف صغيرة"],
                ["upper", "حروف كبيرة"],
                ["digits", "أرقام"],
                ["symbols", "رموز"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setUse((p) => ({ ...p, [k]: !p[k] }))}
                className={`tool-chip px-3 py-2.5 text-xs font-bold ${
                  use[k] ? "tool-chip-on" : ""
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <label htmlFor="count" className="mt-5 mb-2 block text-xs text-muted-foreground">
            عدد كلمات المرور
          </label>
          <input
            id="count"
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
            className={fieldClass}
          />

          <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
            <KeyRound className="size-3.5 text-success" /> التوليد يتم عشوائياً داخل متصفحك فقط.
          </p>
        </SidePanel>
      </aside>
    </div>
  );
}
