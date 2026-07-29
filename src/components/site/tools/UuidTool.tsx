import { useEffect, useState } from "react";
import { Copy, FingerprintPattern as Fingerprint, RefreshCw, Settings2 } from "lucide-react";
import { toast } from "sonner";
import type { Tool } from "@/lib/tools-data";
import { copyResult, shareResult } from "@/lib/tool-actions";
import { ResultPanel, SidePanel, fieldClass } from "./ToolShell";

const HEX = "0123456789abcdef";

function uuidv4() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  let out = "";
  for (let i = 0; i < 16; i++) {
    if (i === 4 || i === 6 || i === 8 || i === 10) out += "-";
    out += HEX[bytes[i] >> 4] + HEX[bytes[i] & 0x0f];
  }
  return out;
}

export function UuidTool({ tool }: { tool: Tool }) {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [result, setResult] = useState("");

  const generate = () => {
    const lines: string[] = [];
    for (let i = 0; i < count; i++) {
      let id = uuidv4();
      if (!hyphens) id = id.replace(/-/g, "");
      if (uppercase) id = id.toUpperCase();
      lines.push(id);
    }
    setResult(lines.join("\n"));
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <ResultPanel title="المعرّفات المولّدة">
          <pre
            dir="ltr"
            className="max-h-80 overflow-auto rounded-2xl bg-[var(--surface-2)]/60 p-4 text-sm leading-9 tracking-wide whitespace-pre-wrap"
          >
            {result || "اضغط توليد لإنشاء معرّفات فريدة."}
          </pre>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={generate}
              className="btn-hero inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold"
            >
              <RefreshCw className="size-4" /> توليد جديد
            </button>
            <button
              type="button"
              onClick={async () => {
                if (await copyResult(result, tool.title)) toast.success("تم نسخ كل المعرّفات");
              }}
              className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              <Copy className="size-4" aria-hidden /> نسخ الكل
            </button>
            <button
              type="button"
              onClick={() => shareResult(tool.title, tool.description, result)}
              className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              مشاركة
            </button>
          </div>
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="إعدادات التوليد" icon={<Settings2 className="size-4 text-accent" />}>
          <label htmlFor="uuid-count" className="mb-2 block text-xs text-muted-foreground">
            عدد المعرّفات
          </label>
          <input
            id="uuid-count"
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
            className={fieldClass}
          />

          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => setUppercase((v) => !v)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-xs font-bold transition-all duration-300 ${
                uppercase ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground"
              }`}
            >
              أحرف كبيرة
              <span className={`size-9 rounded-lg ${uppercase ? "bg-primary" : "bg-muted"}`} />
            </button>
            <button
              type="button"
              onClick={() => setHyphens((v) => !v)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-xs font-bold transition-all duration-300 ${
                hyphens ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground"
              }`}
            >
              إبقاء الواصلات (-)
              <span className={`size-9 rounded-lg ${hyphens ? "bg-primary" : "bg-muted"}`} />
            </button>
          </div>

          <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
            <Fingerprint className="size-3.5 text-success" /> التوليد عشوائي داخل متصفحك وفق معيار UUID v4.
          </p>
        </SidePanel>
      </aside>
    </div>
  );
}
