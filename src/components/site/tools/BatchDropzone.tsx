import { useRef, useState } from "react";
import { FileArchive, FileUp, FolderUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  entriesFromDrop,
  entriesFromFileList,
  fmtSize,
  type BatchEntry,
} from "@/lib/batch-files";

export function BatchDropzone({
  entries,
  onChange,
  accept = "*/*",
  filter,
  title = "اسحب ملفات أو مجلداً أو أرشيف ZIP هنا",
  hint = "يدعم المجلدات بمجلداتها الفرعية وملفات ZIP — كل المعالجة داخل متصفحك.",
}: {
  entries: BatchEntry[];
  onChange: (next: BatchEntry[]) => void;
  accept?: string;
  filter?: (f: File) => boolean;
  title?: string;
  hint?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const dirRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  const merge = (incoming: BatchEntry[]) => {
    const kept = filter ? incoming.filter((e) => filter(e.file)) : incoming;
    if (!kept.length) {
      toast.error("لم يتم العثور على ملفات مناسبة", {
        description: "تأكد من محتوى المجلد أو أرشيف ZIP.",
      });
      return;
    }
    const map = new Map(entries.map((e) => [e.path, e]));
    kept.forEach((e) => map.set(e.path, e));
    onChange(Array.from(map.values()));
    const skipped = incoming.length - kept.length;
    toast.success(`تمت إضافة ${kept.length} ملفاً`, {
      description: skipped ? `تم تجاهل ${skipped} ملفاً غير مدعوم.` : undefined,
    });
  };

  const handle = async (fn: () => Promise<BatchEntry[]>) => {
    setLoading(true);
    try {
      merge(await fn());
    } catch (e) {
      toast.error("تعذّرت قراءة الملفات", { description: (e as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const total = entries.reduce((s, e) => s + e.file.size, 0);

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const dt = e.dataTransfer;
          void handle(() => entriesFromDrop(dt));
        }}
        className="tool-dropzone p-8 text-center sm:p-10"
      >
        <span className="btn-hero mx-auto grid size-14 place-items-center rounded-2xl">
          <FileUp className="size-6" aria-hidden />
        </span>
        <h3 className="mt-4 text-lg font-bold">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="tool-action px-5 py-2.5 text-sm font-bold"
          >
            <FileUp className="size-4" aria-hidden /> اختيار ملفات / ZIP
          </button>
          <button
            type="button"
            onClick={() => dirRef.current?.click()}
            className="tool-action px-5 py-2.5 text-sm font-bold"
          >
            <FolderUp className="size-4" aria-hidden /> اختيار مجلد
          </button>
        </div>
        {loading && <p className="mt-4 text-xs text-muted-foreground">جارٍ قراءة الملفات...</p>}
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          accept={accept === "*/*" ? undefined : `${accept},.zip,application/zip`}
          onChange={(e) => {
            const list = e.target.files;
            void handle(() => entriesFromFileList(list));
            e.target.value = "";
          }}
        />
        <input
          ref={dirRef}
          type="file"
          multiple
          hidden
          // @ts-expect-error خصائص اختيار المجلدات غير معرّفة في TS
          webkitdirectory=""
          directory=""
          onChange={(e) => {
            const list = e.target.files;
            void handle(() => entriesFromFileList(list));
            e.target.value = "";
          }}
        />
      </div>

      {entries.length > 0 && (
        <div className="tool-panel p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <FileArchive className="size-4 text-accent" aria-hidden />
              الملفات الجاهزة ({entries.length}) — {fmtSize(total)}
            </h2>
            <button
              type="button"
              onClick={() => onChange([])}
              className="tool-action px-4 py-2 text-xs font-bold"
            >
              <Trash2 className="size-4" aria-hidden /> مسح الكل
            </button>
          </div>
          <ul className="max-h-56 space-y-2 overflow-auto">
            {entries.map((e) => (
              <li
                key={e.path}
                className="tool-surface-sm flex items-center justify-between gap-3 p-3 text-xs"
              >
                <span className="truncate" dir="ltr">
                  {e.path}
                </span>
                <span className="shrink-0 text-muted-foreground">{fmtSize(e.file.size)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
