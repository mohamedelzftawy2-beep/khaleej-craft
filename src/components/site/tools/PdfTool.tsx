import { useRef, useState } from "react";
import { FileUp, Play, Settings2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { downloadBlob, stamp } from "@/lib/tool-actions";
import type { Tool } from "@/lib/tools-data";
import { ResultPanel, SidePanel, Spinner, TextSkeleton, fieldClass } from "./ToolShell";

export function PdfTool({ tool }: { tool: Tool }) {
  const [files, setFiles] = useState<File[]>([]);
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const accept = tool.slug === "image-to-pdf" ? "image/*" : "application/pdf";

  const add = (list: FileList | null) => {
    if (!list) return;
    setFiles((p) => [...p, ...Array.from(list)]);
  };

  const parseRange = (total: number) => {
    if (!range.trim()) return Array.from({ length: total }, (_, i) => i);
    const set = new Set<number>();
    for (const part of range.split(",")) {
      const [a, b] = part.split("-").map((v) => parseInt(v.trim(), 10));
      if (Number.isNaN(a)) continue;
      const end = Number.isNaN(b) ? a : b;
      for (let i = a; i <= end; i++) if (i >= 1 && i <= total) set.add(i - 1);
    }
    return [...set].sort((x, y) => x - y);
  };

  const run = async () => {
    if (files.length === 0) {
      toast.error("أضف ملفاً واحداً على الأقل");
      return;
    }
    setBusy(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      if (tool.slug === "image-to-pdf") {
        const pdf = await PDFDocument.create();
        for (const f of files) {
          const bytes = new Uint8Array(await f.arrayBuffer());
          const img = /png$/i.test(f.type) ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
          const page = pdf.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        }
        const out = await pdf.save();
        downloadBlob(new Blob([out as BufferSource], { type: "application/pdf" }), `images-${stamp()}.pdf`);
        setLog(`تم تحويل ${files.length} صورة إلى ملف PDF واحد.`);
      } else if (tool.slug === "merge-pdf") {
        const merged = await PDFDocument.create();
        let pages = 0;
        for (const f of files) {
          const src = await PDFDocument.load(await f.arrayBuffer());
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
          pages += copied.length;
        }
        const out = await merged.save();
        downloadBlob(new Blob([out as BufferSource], { type: "application/pdf" }), `merged-${stamp()}.pdf`);
        setLog(`تم دمج ${files.length} ملفاً بإجمالي ${pages} صفحة.`);
      } else if (tool.slug === "split-pdf") {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const indices = parseRange(src.getPageCount());
        if (!indices.length) throw new Error("نطاق الصفحات غير صالح");
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, indices);
        copied.forEach((p) => out.addPage(p));
        const bytes = await out.save();
        downloadBlob(new Blob([bytes as BufferSource], { type: "application/pdf" }), `split-${stamp()}.pdf`);
        setLog(`تم استخراج ${indices.length} صفحة من أصل ${src.getPageCount()}.`);
      } else {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const out = await src.save({ useObjectStreams: true });
        const before = files[0].size;
        const after = out.byteLength;
        downloadBlob(new Blob([out as BufferSource], { type: "application/pdf" }), `compressed-${stamp()}.pdf`);
        setLog(
          `الحجم قبل: ${(before / 1024).toFixed(1)} كيلوبايت\nالحجم بعد: ${(after / 1024).toFixed(1)} كيلوبايت\nنسبة التوفير: ${Math.max(0, Math.round((1 - after / before) * 100))}%`,
        );
      }
      toast.success("تمت المعالجة بنجاح", { description: "تم تنزيل الملف الناتج." });
    } catch (e) {
      toast.error("تعذّرت المعالجة", { description: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            add(e.dataTransfer.files);
          }}
          className={`tool-dropzone p-10 text-center ${dragging ? "border-primary bg-primary/10" : ""}`}
        >
          <span className="btn-hero mx-auto grid size-14 place-items-center rounded-2xl">
            <FileUp className="size-6" />
          </span>
          <h3 className="mt-4 text-lg font-bold">اسحب الملفات وأفلتها هنا</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">المعالجة تتم بالكامل داخل متصفحك دون رفع الملفات.</p>
          <button type="button" onClick={() => fileRef.current?.click()} className="tool-action mt-5 px-5 py-2.5 text-sm font-bold">
            اختيار الملفات
          </button>
          <input ref={fileRef} type="file" multiple={tool.slug !== "split-pdf" && tool.slug !== "compress-pdf"} accept={accept} hidden onChange={(e) => add(e.target.files)} />

          {files.length > 0 && (
            <ul className="mt-6 space-y-2 text-start">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center justify-between tool-surface-sm px-4 py-2.5 text-sm">
                  <span className="truncate">
                    {f.name} <span className="text-muted-foreground">({(f.size / 1024).toFixed(0)} كب)</span>
                  </span>
                  <button type="button" aria-label="حذف الملف" onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ResultPanel title="حالة المعالجة">
          {busy ? (
            <TextSkeleton lines={4} label="جارٍ معالجة الملفات..." />
          ) : (
            <pre className="tool-reveal tool-surface p-4 text-sm leading-8 whitespace-pre-wrap">
              {log || "ستظهر تفاصيل العملية هنا بعد التنفيذ."}
            </pre>
          )}
          <button type="button" onClick={run} disabled={busy} className="btn-hero mt-5 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60">
            {busy ? <Spinner /> : <Play className="size-4" />} {busy ? "جارٍ المعالجة..." : "تنفيذ وتحميل الناتج"}
          </button>
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="إعدادات الأداة" icon={<Settings2 className="size-4 text-accent" />}>
          {tool.slug === "split-pdf" ? (
            <>
              <label htmlFor="range" className="mb-2 block text-xs text-muted-foreground">
                نطاق الصفحات (مثال: 1-3,5)
              </label>
              <input id="range" dir="ltr" value={range} onChange={(e) => setRange(e.target.value)} placeholder="1-3,5" className={fieldClass} />
              <p className="mt-3 text-xs text-muted-foreground">اتركه فارغاً لاستخراج كل الصفحات.</p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              {tool.slug === "merge-pdf"
                ? "يتم الدمج بترتيب إضافة الملفات."
                : tool.slug === "image-to-pdf"
                  ? "تدعم الأداة صور JPG و PNG، كل صورة في صفحة."
                  : "تعيد الأداة بناء الملف وتحسين بنيته لتقليل الحجم."}
            </p>
          )}
        </SidePanel>
      </aside>
    </div>
  );
}
