import { useMemo, useRef, useState } from "react";
import { FileUp, FolderUp, Play, Settings2, Trash2, FileArchive } from "lucide-react";
import { zip, type Zippable } from "fflate";
import { toast } from "sonner";
import { downloadBlob, stamp } from "@/lib/tool-actions";
import { expandArchives } from "@/lib/batch-files";
import type { Tool } from "@/lib/tools-data";
import { BlockSkeleton, ResultPanel, SidePanel, Spinner, fieldClass } from "./ToolShell";

type Entry = { path: string; file: File };

const fmt = (n: number) =>
  n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} ميجابايت` : `${(n / 1024).toFixed(1)} كيلوبايت`;

export function ZipTool({ tool }: { tool: Tool }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [level, setLevel] = useState(6);
  const [name, setName] = useState("archive");
  const [unpack, setUnpack] = useState(false);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState("");
  const [outUrl, setOutUrl] = useState("");
  const [outName, setOutName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const dirRef = useRef<HTMLInputElement>(null);

  const totalSize = useMemo(() => entries.reduce((s, e) => s + e.file.size, 0), [entries]);

  const merge = (next: Entry[]) => {
    if (!next.length) return;
    setEntries((prev) => {
      const map = new Map(prev.map((e) => [e.path, e]));
      next.forEach((e) => map.set(e.path, e));
      return Array.from(map.values());
    });
    setLog("");
    setOutUrl("");
  };

  const prepare = async (next: Entry[]) => merge(unpack ? await expandArchives(next) : next);

  const add = (list: FileList | null) => {
    if (!list?.length) return;
    void prepare(
      Array.from(list).map((f) => ({
        path: ((f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name).replace(/^\/+/, ""),
        file: f,
      })),
    );
  };

  /** قراءة المجلدات المسحوبة بالكامل (بما فيها المجلدات الفرعية) */
  const readEntry = async (entry: any, prefix = ""): Promise<Entry[]> => {
    if (!entry) return [];
    if (entry.isFile) {
      const file: File = await new Promise((res, rej) => entry.file(res, rej));
      return [{ path: `${prefix}${file.name}`, file }];
    }
    if (entry.isDirectory) {
      const reader = entry.createReader();
      const kids: any[] = [];
      for (;;) {
        const batch: any[] = await new Promise((res, rej) => reader.readEntries(res, rej));
        if (!batch.length) break;
        kids.push(...batch);
      }
      const nested = await Promise.all(kids.map((k) => readEntry(k, `${prefix}${entry.name}/`)));
      return nested.flat();
    }
    return [];
  };

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const items = Array.from(e.dataTransfer.items || []);
    const dirEntries = items
      .map((it) => (typeof (it as any).webkitGetAsEntry === "function" ? (it as any).webkitGetAsEntry() : null))
      .filter(Boolean);
    if (dirEntries.length) {
      try {
        const all = (await Promise.all(dirEntries.map((en: any) => readEntry(en)))).flat();
        if (all.length) {
          void prepare(all);
          return;
        }
      } catch {
        /* تجاهل ونعود للطريقة العادية */
      }
    }
    add(e.dataTransfer.files);
  };

  const run = async () => {
    if (!entries.length) {
      toast.error("أضف ملفات أو مجلداً أولاً");
      return;
    }
    setBusy(true);
    setOutUrl("");
    try {
      const lvl = level as 0 | 6 | 9;
      const data: Zippable = {};
      for (const e of entries) {
        data[e.path] = [new Uint8Array(await e.file.arrayBuffer()), { level: lvl }];
      }
      const out: Uint8Array = await new Promise((res, rej) =>
        zip(data, { level: lvl }, (err, d) => (err ? rej(err) : res(d))),
      );
      const blob = new Blob([out as unknown as BlobPart], { type: "application/zip" });
      const fileName = `${(name.trim() || "archive").replace(/[\\/:*?"<>|]/g, "-")}-${stamp()}.zip`;
      setOutUrl(URL.createObjectURL(blob));
      setOutName(fileName);
      downloadBlob(blob, fileName);
      setLog(
        [
          `عدد الملفات: ${entries.length}`,
          `الحجم قبل الضغط: ${fmt(totalSize)}`,
          `حجم الملف المضغوط: ${fmt(blob.size)}`,
          `نسبة التوفير: ${Math.max(0, Math.round((1 - blob.size / (totalSize || 1)) * 100))}%`,
        ].join("\n"),
      );
      toast.success("تم إنشاء ملف ZIP بنجاح", { description: "إن لم يبدأ التنزيل تلقائياً استخدم زر «تنزيل الأرشيف»." });
    } catch (e) {
      toast.error("تعذّر إنشاء الأرشيف", { description: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };


  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="tool-dropzone p-10 text-center"
        >
          <span className="btn-hero mx-auto grid size-14 place-items-center rounded-2xl">
            <FileUp className="size-6" />
          </span>
          <h3 className="mt-4 text-lg font-bold">اسحب الملفات وأفلتها هنا</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">
            كل الضغط يتم داخل متصفحك — لا يتم رفع أي ملف إلى الإنترنت.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => fileRef.current?.click()} className="tool-action px-5 py-2.5 text-sm font-bold">
              <FileUp className="size-4" aria-hidden /> اختيار ملفات
            </button>
            <button type="button" onClick={() => dirRef.current?.click()} className="tool-action px-5 py-2.5 text-sm font-bold">
              <FolderUp className="size-4" aria-hidden /> اختيار مجلد
            </button>
          </div>
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => add(e.target.files)} />
          <input
            ref={dirRef}
            type="file"
            multiple
            hidden
            // @ts-expect-error خصائص اختيار المجلدات غير معرّفة في TS
            webkitdirectory=""
            directory=""
            onChange={(e) => add(e.target.files)}
          />
        </div>

        {entries.length > 0 && (
          <div className="tool-panel p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <FileArchive className="size-4 text-accent" aria-hidden />
                الملفات المختارة ({entries.length}) — {fmt(totalSize)}
              </h2>
              <button type="button" onClick={() => setEntries([])} className="tool-action px-4 py-2 text-xs font-bold">
                <Trash2 className="size-4" aria-hidden /> مسح الكل
              </button>
            </div>
            <ul className="max-h-64 space-y-2 overflow-auto">
              {entries.map((e) => (
                <li key={e.path} className="tool-surface-sm flex items-center justify-between gap-3 p-3 text-xs">
                  <span className="truncate" dir="ltr">{e.path}</span>
                  <span className="shrink-0 text-muted-foreground">{fmt(e.file.size)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ResultPanel title="النتيجة">
          {busy ? (
            <BlockSkeleton className="h-32" label="جارٍ ضغط الملفات..." />
          ) : (
            <pre className="tool-reveal tool-surface p-4 text-sm leading-8 whitespace-pre-wrap">
              {log || "ستظهر تفاصيل الأرشيف هنا بعد الضغط."}
            </pre>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={run}
              disabled={busy}
              className="btn-hero inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
            >
              {busy ? <Spinner /> : <Play className="size-4" aria-hidden />} {busy ? "جارٍ الضغط..." : "إنشاء ملف ZIP وتحميله"}
            </button>
            {outUrl && (
              <a href={outUrl} download={outName} className="tool-action inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold">
                <FileArchive className="size-4" aria-hidden /> تنزيل الأرشيف
              </a>
            )}
          </div>
        </ResultPanel>

      </section>

      <aside>
        <SidePanel title="إعدادات الضغط" icon={<Settings2 className="size-4 text-accent" />}>
          <label htmlFor="zipname" className="mb-2 block text-xs text-muted-foreground">
            اسم الأرشيف
          </label>
          <input id="zipname" value={name} onChange={(e) => setName(e.target.value)} className={`${fieldClass} mb-5 w-full`} dir="ltr" />

          <label htmlFor="lvl" className="mb-2 block text-xs text-muted-foreground">
            مستوى الضغط: {level === 0 ? "بدون ضغط (أسرع)" : level === 9 ? "أقصى ضغط" : "متوازن"}
          </label>
          <select id="lvl" value={level} onChange={(e) => setLevel(Number(e.target.value))} className={`${fieldClass} w-full`}>
            <option value={0}>0 — تخزين فقط (أسرع)</option>
            <option value={6}>6 — متوازن (موصى به)</option>
            <option value={9}>9 — أقصى ضغط</option>
          </select>

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-6">
            <input
              type="checkbox"
              checked={unpack}
              onChange={(e) => setUnpack(e.target.checked)}
              className="mt-0.5 size-4 accent-[var(--color-primary)]"
            />
            <span>
              فك أرشيفات ZIP المضافة وإعادة ضغط محتواها
              <span className="block text-muted-foreground">
                مفيد لإعادة ضغط أرشيف قديم بمستوى ضغط أعلى أو دمج عدة أرشيفات في واحد.
              </span>
            </span>
          </label>

          <p className="mt-5 text-xs leading-7 text-muted-foreground">
            يدعم اختيار مجلد كامل مع الحفاظ على بنية المجلدات داخل الأرشيف. {tool.title} يعمل بالكامل محلياً.
          </p>
        </SidePanel>
      </aside>
    </div>
  );
}
