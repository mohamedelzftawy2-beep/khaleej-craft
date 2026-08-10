import { useRef, useState } from "react";
import { FileUp, ImageOff, Play, Settings2, ShieldCheck, FileArchive } from "lucide-react";
import { toast } from "sonner";
import { downloadBlob, stamp } from "@/lib/tool-actions";
import type { Tool } from "@/lib/tools-data";
import { isImageFile, swapExt, zipBlobs, type BatchEntry } from "@/lib/batch-files";
import { BatchDropzone } from "./BatchDropzone";
import { BlockSkeleton, ResultPanel, SidePanel, Spinner, fieldClass } from "./ToolShell";

const BG_OPTIONS = [
  { value: "transparent", label: "خلفية شفافة (PNG)" },
  { value: "#ffffff", label: "خلفية بيضاء" },
  { value: "#000000", label: "خلفية سوداء" },
  { value: "custom", label: "لون مخصص" },
];

export function BgRemoveTool({ tool }: { tool: Tool }) {
  const [mode, setMode] = useState<"single" | "batch">("single");
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState("");
  const [outUrl, setOutUrl] = useState("");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [entries, setEntries] = useState<BatchEntry[]>([]);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [bg, setBg] = useState("transparent");
  const [customColor, setCustomColor] = useState("#1e293b");
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = (f?: File | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("الرجاء اختيار ملف صورة صالح");
      return;
    }
    setFile(f);
    setSrc(URL.createObjectURL(f));
    setOutUrl("");
    setOutBlob(null);
    setProgress("");
  };

  const applyBackground = async (blob: Blob): Promise<Blob> => {
    const color = bg === "custom" ? customColor : bg;
    if (bg === "transparent") return blob;
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    return new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("تعذّر إنشاء الصورة"))), "image/png"),
    );
  };

  const run = async () => {
    if (!file) {
      toast.error("اختر صورة أولاً");
      return;
    }
    setBusy(true);
    setProgress("جارٍ تحميل نموذج الذكاء الاصطناعي داخل متصفحك...");
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const raw = await removeBackground(file, {
        output: { format: "image/png" },
        progress: (key: string, current: number, total: number) => {
          const pct = total ? Math.round((current / total) * 100) : 0;
          setProgress(
            key.includes("fetch")
              ? `تحميل موارد المعالجة: ${pct}%`
              : `معالجة الصورة: ${pct}%`,
          );
        },
      });
      const finalBlob = await applyBackground(raw);
      setOutBlob(finalBlob);
      setOutUrl(URL.createObjectURL(finalBlob));
      setProgress(
        `تمت الإزالة بنجاح — الحجم الناتج: ${(finalBlob.size / 1024).toFixed(1)} كيلوبايت`,
      );
      toast.success("تمت إزالة الخلفية بنجاح");
    } catch (e) {
      toast.error((e as Error).message || "تعذّرت إزالة الخلفية");
      setProgress("");
    } finally {
      setBusy(false);
    }
  };

  const runBatch = async () => {
    if (!entries.length) {
      toast.error("أضف مجلداً أو أرشيف ZIP يحتوي صوراً");
      return;
    }
    setBusy(true);
    setZipBlob(null);
    setProgress("جارٍ تحميل نموذج الذكاء الاصطناعي داخل متصفحك...");
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const results: { path: string; blob: Blob }[] = [];
      let failed = 0;
      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        setProgress(`معالجة الصورة ${i + 1} من ${entries.length}: ${e.file.name}`);
        try {
          const raw = await removeBackground(e.file, { output: { format: "image/png" } });
          results.push({ path: swapExt(e.path, "png"), blob: await applyBackground(raw) });
        } catch {
          failed++;
        }
      }
      if (!results.length) throw new Error("تعذّرت معالجة أي صورة");
      setProgress("جارٍ تجهيز أرشيف ZIP للنتائج...");
      const blob = await zipBlobs(results);
      setZipBlob(blob);
      downloadBlob(blob, `${tool.slug}-${stamp()}.zip`);
      setProgress(
        `اكتملت المعالجة: ${results.length} صورة${failed ? ` — تعذّر ${failed}` : ""} — حجم الأرشيف ${(blob.size / 1024 / 1024).toFixed(2)} ميجابايت`,
      );
      toast.success("تمت معالجة المجلد بالكامل", {
        description: "إن لم يبدأ التنزيل تلقائياً استخدم زر «تنزيل أرشيف النتائج».",
      });
    } catch (e) {
      toast.error((e as Error).message || "تعذّرت المعالجة الجماعية");
      setProgress("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={mode === "single" ? "tool-chip tool-chip-on px-4 py-2 text-xs font-bold" : "tool-chip px-4 py-2 text-xs font-bold"}
          >
            صورة واحدة
          </button>
          <button
            type="button"
            onClick={() => setMode("batch")}
            className={mode === "batch" ? "tool-chip tool-chip-on px-4 py-2 text-xs font-bold" : "tool-chip px-4 py-2 text-xs font-bold"}
          >
            مجلد أو ملف ZIP
          </button>
        </div>

        {mode === "single" ? (
          <div className="tool-panel p-5 sm:p-6">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pick(e.dataTransfer.files?.[0]);
              }}
              className="flex min-h-40 w-full flex-col items-center justify-center gap-3 tool-dropzone p-6 text-center transition-colors duration-300 hover:border-primary/60"
            >
              <FileUp className="size-7 text-accent" aria-hidden />
              <span className="text-sm font-bold">
                {file ? file.name : "اسحب صورة هنا أو اضغط للاختيار"}
              </span>
              <span className="text-xs text-muted-foreground">
                PNG أو JPG أو WEBP — تتم المعالجة داخل متصفحك بالكامل
              </span>
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => pick(e.target.files?.[0])}
            />

            <button
              type="button"
              onClick={run}
              disabled={busy}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-60"
            >
              {busy ? <Spinner /> : <Play className="size-4" aria-hidden />}
              {busy ? "جارٍ المعالجة..." : "إزالة الخلفية"}
            </button>
            {progress && (
              <p aria-live="polite" className="mt-3 text-xs text-muted-foreground">
                {progress}
              </p>
            )}
          </div>
        ) : (
          <>
            <BatchDropzone
              entries={entries}
              onChange={setEntries}
              accept="image/*"
              filter={isImageFile}
              title="اسحب مجلد صور أو ملف ZIP هنا"
              hint="ستتم إزالة الخلفية من كل الصور داخل المجلد أو الأرشيف، والنتائج تُحمّل كأرشيف ZIP."
            />
            <div className="tool-panel p-5 sm:p-6">
              <button
                type="button"
                onClick={runBatch}
                disabled={busy}
                className="btn-hero inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
              >
                {busy ? <Spinner /> : <Play className="size-4" aria-hidden />}
                {busy ? "جارٍ المعالجة..." : `إزالة الخلفية من ${entries.length || ""} صورة وتحميل ZIP`}
              </button>
              {progress && (
                <p aria-live="polite" className="mt-3 text-xs text-muted-foreground">
                  {progress}
                </p>
              )}
              {zipBlob && (
                <button
                  type="button"
                  onClick={() => downloadBlob(zipBlob, `${tool.slug}-${stamp()}.zip`)}
                  className="tool-action mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold"
                >
                  <FileArchive className="size-4" aria-hidden /> تنزيل أرشيف النتائج
                </button>
              )}
            </div>
          </>
        )}

        {mode === "single" && (
          <ResultPanel title="النتيجة">
            <div className="grid gap-4 sm:grid-cols-2">
              <figure className="tool-surface p-3">
                <figcaption className="mb-2 text-xs text-muted-foreground">الصورة الأصلية</figcaption>
                {src ? (
                  <img src={src} alt="الصورة الأصلية قبل إزالة الخلفية" className="max-h-64 w-full rounded-xl object-contain" />
                ) : (
                  <p className="py-10 text-center text-sm text-muted-foreground">لا توجد صورة بعد</p>
                )}
              </figure>
              <figure className="tool-surface p-3">
                <figcaption className="mb-2 text-xs text-muted-foreground">بعد إزالة الخلفية</figcaption>
                {busy ? (
                  <BlockSkeleton className="h-56" label="جارٍ إزالة الخلفية..." />
                ) : outUrl ? (
                  <img
                    src={outUrl}
                    alt="الصورة بعد إزالة الخلفية"
                    className="tool-reveal max-h-64 w-full rounded-xl object-contain"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg,rgba(255,255,255,.12) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.12) 75%),linear-gradient(45deg,rgba(255,255,255,.12) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.12) 75%)",
                      backgroundSize: "16px 16px",
                      backgroundPosition: "0 0, 8px 8px",
                    }}
                  />
                ) : (
                  <p className="py-10 text-center text-sm text-muted-foreground">النتيجة تظهر هنا</p>
                )}
              </figure>
            </div>
            <button
              type="button"
              disabled={!outBlob}
              onClick={() => outBlob && downloadBlob(outBlob, `${tool.slug}-${stamp()}.png`)}
              className="tool-action mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
            >
              تحميل الصورة PNG
            </button>
          </ResultPanel>
        )}
      </section>

      <aside>
        <SidePanel title="الإعدادات" icon={<Settings2 className="size-4 text-accent" />}>
          <label htmlFor="bg-mode" className="mb-2 block text-xs text-muted-foreground">
            خلفية الصورة الناتجة
          </label>
          <select
            id="bg-mode"
            value={bg}
            onChange={(e) => setBg(e.target.value)}
            className={fieldClass}
          >
            {BG_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {bg === "custom" && (
            <input
              type="color"
              aria-label="اختر لون الخلفية"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="mt-3 h-11 w-full cursor-pointer rounded-2xl border border-border bg-transparent"
            />
          )}
          <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden />
            الصور لا تُرفع لأي خادم — المعالجة تتم محلياً، وقد يستغرق التحميل الأول لحظات.
          </p>
          <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <ImageOff className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
            في وضع المجلد/ZIP تتم معالجة الصور واحدة تلو الأخرى وقد يستغرق ذلك وقتاً حسب عددها.
          </p>
        </SidePanel>
      </aside>
    </div>
  );
}
