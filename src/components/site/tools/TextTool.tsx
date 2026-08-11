import { useState } from "react";
import { FileText, FolderUp, Play, Settings2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { textToolSpecs } from "@/lib/text-tools";
import type { Tool } from "@/lib/tools-data";
import { downloadBlob, stamp } from "@/lib/tool-actions";
import { fmtSize, isTextFile, swapExt, zipBlobs, type BatchEntry } from "@/lib/batch-files";
import { BatchDropzone } from "./BatchDropzone";
import { ActionBar, ResultPanel, SidePanel, Spinner, TextSkeleton, fieldClass } from "./ToolShell";

export function TextTool({ tool }: { tool: Tool }) {
  const spec = textToolSpecs[tool.slug];
  const [mode, setMode] = useState<"single" | "batch">("single");
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<BatchEntry[]>([]);
  const [opts, setOpts] = useState<Record<string, string | number | boolean>>(() =>
    Object.fromEntries(spec.options.map((o) => [o.key, o.default])),
  );
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const ext = spec.outputExt ?? "txt";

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

  const runBatch = async () => {
    const list = entries.filter((e) => isTextFile(e.file));
    if (!list.length) {
      toast.error("لا توجد ملفات نصية داخل المجلد أو الأرشيف");
      return;
    }
    setBusy(true);
    setProgress({ done: 0, total: list.length });
    const results: { path: string; blob: Blob }[] = [];
    let failed = 0;
    try {
      for (const [i, e] of list.entries()) {
        try {
          const text = await e.file.text();
          const out = await spec.run(text, opts);
          results.push({
            path: swapExt(e.path, ext),
            blob: new Blob([out], { type: "text/plain;charset=utf-8" }),
          });
        } catch {
          failed++;
        }
        setProgress({ done: i + 1, total: list.length });
      }
      if (!results.length) throw new Error("تعذّرت معالجة أي ملف");
      const archive = await zipBlobs(results);
      downloadBlob(archive, `${tool.slug}-${stamp()}.zip`);
      setResult(
        [
          `تمت معالجة ${results.length} ملفاً${failed ? ` (فشل ${failed})` : ""}`,
          `حجم الأرشيف الناتج: ${fmtSize(archive.size)}`,
          "",
          ...results.slice(0, 20).map((r) => `• ${r.path}`),
          results.length > 20 ? `… و${results.length - 20} ملفاً آخر` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      );
      toast.success("تمت معالجة كل الملفات", { description: "تم تنزيل الأرشيف الناتج." });
    } catch (e) {
      toast.error("تعذّرت المعالجة", { description: (e as Error).message });
    } finally {
      setBusy(false);
      setProgress({ done: 0, total: 0 });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="tool-panel flex flex-wrap gap-2 p-2">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`tool-chip flex-1 justify-center px-4 py-2.5 text-xs font-bold ${mode === "single" ? "border-primary text-primary" : ""}`}
          >
            <FileText className="size-4" aria-hidden /> نص مباشر
          </button>
          <button
            type="button"
            onClick={() => setMode("batch")}
            className={`tool-chip flex-1 justify-center px-4 py-2.5 text-xs font-bold ${mode === "batch" ? "border-primary text-primary" : ""}`}
          >
            <FolderUp className="size-4" aria-hidden /> مجلد أو ملف ZIP
          </button>
        </div>

        {mode === "batch" ? (
          <BatchDropzone
            entries={entries}
            onChange={setEntries}
            filter={isTextFile}
            hint="يتم تشغيل الأداة على كل ملف نصي داخل المجلد أو الأرشيف، والنتائج تعود في أرشيف ZIP واحد."
          />
        ) : (
          <div className="tool-panel p-6">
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
              className="resize-y tool-field p-4 text-sm leading-8"
            />
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={run}
                disabled={busy}
                className="btn-hero inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
              >
                {busy ? <Spinner /> : <Play className="size-4" />}
                {busy ? "جارٍ المعالجة..." : "تنفيذ الأداة"}
              </button>
            </div>
          </div>
        )}

        <ResultPanel>
          {busy ? (
            <TextSkeleton
              lines={6}
              label={progress.total ? `جارٍ المعالجة (${progress.done}/${progress.total})...` : undefined}
            />
          ) : (
            <pre
              dir="auto"
              className="tool-reveal max-h-96 overflow-auto tool-surface p-4 text-sm leading-8 whitespace-pre-wrap"
            >
              {result || "ستظهر النتيجة هنا بعد تنفيذ الأداة."}
            </pre>
          )}
          {mode === "batch" ? (
            <button
              type="button"
              onClick={runBatch}
              disabled={busy}
              className="btn-hero mt-5 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
            >
              {busy ? <Spinner /> : <Play className="size-4" />}
              {busy ? "جارٍ المعالجة..." : "تنفيذ على كل الملفات وتنزيل ZIP"}
            </button>
          ) : (
            <ActionBar tool={tool} result={result} ext={ext} />
          )}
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
            {["معالجة محلية داخل متصفحك", "بدون رفع بياناتك لأي خادم", "دعم المجلدات وملفات ZIP"].map((t) => (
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
