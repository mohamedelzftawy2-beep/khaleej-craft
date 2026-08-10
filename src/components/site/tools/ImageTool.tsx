import { useRef, useState } from "react";
import { FileArchive, FileUp, Play, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { downloadBlob, stamp } from "@/lib/tool-actions";
import type { Tool } from "@/lib/tools-data";
import { isImageFile, swapExt, zipBlobs, type BatchEntry } from "@/lib/batch-files";
import { BatchDropzone } from "./BatchDropzone";
import { BlockSkeleton, ResultPanel, SidePanel, Spinner, TextSkeleton, fieldClass } from "./ToolShell";

export function ImageTool({ tool }: { tool: Tool }) {
  const isCrop = tool.slug === "image-crop";
  const [mode, setMode] = useState<"single" | "batch">("single");
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState<string>("");
  const [entries, setEntries] = useState<BatchEntry[]>([]);
  const [zipOut, setZipOut] = useState<Blob | null>(null);
  const [quality, setQuality] = useState(75);
  const [maxWidth, setMaxWidth] = useState(1600);
  const [ratio, setRatio] = useState("1:1");
  const [format, setFormat] = useState("image/jpeg");
  const [log, setLog] = useState("");
  const [outUrl, setOutUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";

  const pick = (f?: File | null) => {
    if (!f) return;
    setFile(f);
    setSrc(URL.createObjectURL(f));
    setOutUrl("");
    setLog("");
  };

  /** معالجة صورة واحدة وإرجاع الناتج */
  const process = async (input: Blob) => {
    const url = URL.createObjectURL(input);
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    if (isCrop) {
      const [rw, rh] = ratio === "free" ? [img.width, img.height] : ratio.split(":").map(Number);
      const target = rw / rh;
      let w = img.width;
      let h = img.width / target;
      if (h > img.height) {
        h = img.height;
        w = img.height * target;
      }
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
      ctx.drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
    } else {
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    const blob: Blob = await new Promise((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("تعذّر إنشاء الصورة"))), format, quality / 100),
    );
    URL.revokeObjectURL(url);
    return { blob, width: canvas.width, height: canvas.height, srcW: img.width, srcH: img.height };
  };

  const run = async () => {
    if (!file) {
      toast.error("اختر صورة أولاً");
      return;
    }
    setBusy(true);
    try {
      const out = await process(file);
      setOutUrl(URL.createObjectURL(out.blob));
      downloadBlob(out.blob, `${tool.slug}-${stamp()}.${ext}`);
      setLog(
        [
          `الأبعاد الأصلية: ${out.srcW}×${out.srcH}`,
          `الأبعاد الناتجة: ${out.width}×${out.height}`,
          `الحجم قبل: ${(file.size / 1024).toFixed(1)} كيلوبايت`,
          `الحجم بعد: ${(out.blob.size / 1024).toFixed(1)} كيلوبايت`,
          `نسبة التوفير: ${Math.max(0, Math.round((1 - out.blob.size / file.size) * 100))}%`,
        ].join("\n"),
      );
      toast.success("تمت معالجة الصورة بنجاح", { description: "تم تنزيل الصورة الناتجة." });
    } catch (e) {
      toast.error("تعذّرت معالجة الصورة", { description: (e as Error).message });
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
    setZipOut(null);
    try {
      const results: { path: string; blob: Blob }[] = [];
      let before = 0;
      let after = 0;
      let failed = 0;
      for (const e of entries) {
        try {
          const out = await process(e.file);
          results.push({ path: swapExt(e.path, ext), blob: out.blob });
          before += e.file.size;
          after += out.blob.size;
        } catch {
          failed++;
        }
      }
      if (!results.length) throw new Error("تعذّرت معالجة أي صورة");
      const blob = await zipBlobs(results);
      setZipOut(blob);
      downloadBlob(blob, `${tool.slug}-${stamp()}.zip`);
      setLog(
        [
          `عدد الصور المعالجة: ${results.length}${failed ? ` (تعذّر ${failed})` : ""}`,
          `الحجم قبل: ${(before / 1024 / 1024).toFixed(2)} ميجابايت`,
          `الحجم بعد: ${(after / 1024 / 1024).toFixed(2)} ميجابايت`,
          `نسبة التوفير: ${Math.max(0, Math.round((1 - after / (before || 1)) * 100))}%`,
          `حجم أرشيف النتائج: ${(blob.size / 1024 / 1024).toFixed(2)} ميجابايت`,
        ].join("\n"),
      );
      toast.success("تمت معالجة كل الصور", { description: "تم تنزيل أرشيف ZIP بالنتائج." });
    } catch (e) {
      toast.error("تعذّرت المعالجة الجماعية", { description: (e as Error).message });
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
            className={`tool-chip px-4 py-2 text-xs font-bold ${mode === "single" ? "tool-chip-on" : ""}`}
          >
            صورة واحدة
          </button>
          <button
            type="button"
            onClick={() => setMode("batch")}
            className={`tool-chip px-4 py-2 text-xs font-bold ${mode === "batch" ? "tool-chip-on" : ""}`}
          >
            مجلد أو ملف ZIP
          </button>
        </div>

        {mode === "single" ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pick(e.dataTransfer.files?.[0]);
            }}
            className="tool-dropzone p-10 text-center"
          >
            <span className="btn-hero mx-auto grid size-14 place-items-center rounded-2xl">
              <FileUp className="size-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold">اسحب الصورة وأفلتها هنا</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">JPG أو PNG أو WebP — المعالجة داخل متصفحك.</p>
            <button type="button" onClick={() => inputRef.current?.click()} className="tool-action mt-5 px-5 py-2.5 text-sm font-bold">
              اختيار صورة
            </button>
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
            {src && <img src={src} alt="الصورة المختارة" className="mx-auto mt-6 max-h-72 rounded-2xl object-contain" />}
          </div>
        ) : (
          <BatchDropzone
            entries={entries}
            onChange={setEntries}
            accept="image/*"
            filter={isImageFile}
            title="اسحب مجلد صور أو ملف ZIP هنا"
            hint="تتم معالجة كل الصور بنفس الإعدادات وتُحمّل النتائج كأرشيف ZIP."
          />
        )}

        <ResultPanel title="النتيجة">
          {busy ? (
            <>
              <BlockSkeleton className="mx-auto mb-4 h-56 max-w-md" label="جارٍ معالجة الصور..." />
              <TextSkeleton lines={3} />
            </>
          ) : (
            <>
              {mode === "single" && outUrl && (
                <img src={outUrl} alt="الصورة الناتجة" className="tool-reveal mx-auto mb-4 max-h-72 rounded-2xl object-contain" />
              )}
              <pre className="tool-reveal tool-surface p-4 text-sm leading-8 whitespace-pre-wrap">
                {log || "ستظهر تفاصيل المعالجة هنا."}
              </pre>
            </>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={mode === "single" ? run : runBatch}
              disabled={busy}
              className="btn-hero inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
            >
              {busy ? <Spinner /> : <Play className="size-4" />}{" "}
              {busy
                ? "جارٍ المعالجة..."
                : mode === "single"
                  ? "تنفيذ وتحميل الصورة"
                  : `معالجة ${entries.length || ""} صورة وتحميل ZIP`}
            </button>
            {mode === "batch" && zipOut && (
              <button
                type="button"
                onClick={() => downloadBlob(zipOut, `${tool.slug}-${stamp()}.zip`)}
                className="tool-action inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold"
              >
                <FileArchive className="size-4" aria-hidden /> تنزيل أرشيف النتائج
              </button>
            )}
          </div>
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="إعدادات الصورة" icon={<Settings2 className="size-4 text-accent" />}>
          {isCrop ? (
            <>
              <label htmlFor="ratio" className="mb-2 block text-xs text-muted-foreground">
                نسبة القص
              </label>
              <select id="ratio" value={ratio} onChange={(e) => setRatio(e.target.value)} className={fieldClass}>
                <option value="1:1">مربع 1:1</option>
                <option value="4:3">4:3</option>
                <option value="16:9">16:9</option>
                <option value="3:4">عمودي 3:4</option>
                <option value="9:16">ستوري 9:16</option>
                <option value="free">بدون قص</option>
              </select>
            </>
          ) : (
            <>
              <label htmlFor="mw" className="mb-2 block text-xs text-muted-foreground">
                أقصى عرض: {maxWidth}px
              </label>
              <input id="mw" type="range" min={200} max={4000} step={100} value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value))} className="mb-5 w-full accent-[var(--primary)]" />
            </>
          )}

          <label htmlFor="q" className="mt-4 mb-2 block text-xs text-muted-foreground">
            الجودة: {quality}%
          </label>
          <input id="q" type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="mb-5 w-full accent-[var(--primary)]" />

          <label htmlFor="fmt" className="mb-2 block text-xs text-muted-foreground">
            صيغة الإخراج
          </label>
          <select id="fmt" value={format} onChange={(e) => setFormat(e.target.value)} className={fieldClass}>
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG</option>
          </select>

          <p className="mt-5 text-xs leading-7 text-muted-foreground">
            وضع «مجلد أو ملف ZIP» يقبل مجلداً كاملاً بمجلداته الفرعية أو أرشيف ZIP، ويعيد النتائج بنفس بنية المجلدات داخل ملف ZIP.
          </p>
        </SidePanel>
      </aside>
    </div>
  );
}
