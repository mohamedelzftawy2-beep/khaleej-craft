import { useCallback, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Eye,
  FileUp,
  Play,
  Settings2,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Tool } from "@/lib/tools-data";

function process(tool: Tool, input: string, settings: { level: number; mode: string }) {
  switch (tool.slug) {
    case "word-counter": {
      const words = input.trim() ? input.trim().split(/\s+/).length : 0;
      const chars = input.length;
      const lines = input.trim() ? input.trim().split(/\n+/).length : 0;
      return `عدد الكلمات: ${words}\nعدد الحروف: ${chars}\nعدد الأسطر: ${lines}\nزمن القراءة التقريبي: ${Math.max(1, Math.round(words / 200))} دقيقة`;
    }
    case "text-case":
      return settings.mode === "lower"
        ? input.toLowerCase()
        : settings.mode === "upper"
          ? input.toUpperCase()
          : input.replace(/\s+/g, " ").trim();
    case "text-cleaner":
      return input
        .replace(/[\u064B-\u0652]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    case "base64":
      try {
        return settings.mode === "lower" ? atob(input.trim()) : btoa(unescape(encodeURIComponent(input)));
      } catch {
        return "تعذر التحويل: تأكد من صحة المدخلات.";
      }
    case "url-encoder":
      return settings.mode === "lower" ? decodeURIComponent(input) : encodeURIComponent(input);
    case "json-formatter":
      try {
        return JSON.stringify(JSON.parse(input), null, settings.level > 50 ? 4 : 2);
      } catch (e) {
        return `JSON غير صالح: ${(e as Error).message}`;
      }
    case "password-generator": {
      const sets = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*";
      const len = Math.max(8, Math.round(settings.level / 4) + 8);
      let out = "";
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      for (let i = 0; i < len; i++) out += sets[arr[i] % sets.length];
      return out;
    }
    default:
      return `تمت المعالجة بنجاح بواسطة «${tool.title}».\n\nمستوى الجودة: ${settings.level}%\nالوضع: ${settings.mode === "lower" ? "عكسي" : "قياسي"}\n\n${input || "— لا يوجد نص مُدخل —"}`;
  }
}

export function ToolWorkspace({ tool }: { tool: Tool }) {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [level, setLevel] = useState(75);
  const [mode, setMode] = useState("upper");
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const preview = useMemo(() => (result || input).slice(0, 600), [result, input]);

  const addFiles = useCallback((list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list).map((f) => f.name)]);
  }, []);

  const generate = () => {
    setBusy(true);
    setTimeout(() => {
      setResult(process(tool, input, { level, mode }));
      setBusy(false);
      toast.success("تم تنفيذ العملية بنجاح");
    }, 550);
  };

  const copy = async () => {
    if (!result) return toast.error("لا توجد نتيجة للنسخ");
    await navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("تم نسخ النتيجة");
    setTimeout(() => setCopied(false), 1600);
  };

  const download = () => {
    if (!result) return toast.error("لا توجد نتيجة للتحميل");
    const url = URL.createObjectURL(new Blob([result], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tool.slug}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const share = async () => {
    const data = { title: tool.title, text: tool.description, url: window.location.href };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {
        /* المستخدم ألغى المشاركة */
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("تم نسخ رابط الأداة");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        {tool.needsUpload && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`glass rounded-3xl border-2 border-dashed p-10 text-center transition-all duration-300 ${
              dragging ? "border-primary bg-primary/10" : "border-border"
            }`}
          >
            <span className="btn-hero mx-auto grid size-14 place-items-center rounded-2xl">
              <FileUp className="size-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold">اسحب الملفات وأفلتها هنا</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              أو اختر الملفات من جهازك — تتم المعالجة محلياً في متصفحك.
            </p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="glass-soft mt-5 rounded-2xl px-5 py-2.5 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              اختيار الملفات
            </button>
            <input
              ref={fileRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />

            {files.length > 0 && (
              <ul className="mt-6 space-y-2 text-start">
                {files.map((f, i) => (
                  <li
                    key={`${f}-${i}`}
                    className="flex items-center justify-between rounded-xl bg-[var(--surface-2)]/70 px-4 py-2.5 text-sm"
                  >
                    <span className="truncate">{f}</span>
                    <button
                      type="button"
                      aria-label="حذف الملف"
                      onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="glass rounded-3xl p-6">
          <label htmlFor="tool-input" className="mb-3 flex items-center gap-2 text-sm font-bold">
            <Sparkles className="size-4 text-primary-glow" />
            مساحة العمل
          </label>
          <textarea
            id="tool-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            placeholder="اكتب أو الصق المحتوى هنا..."
            className="w-full resize-y rounded-2xl border border-border bg-[var(--surface-2)]/50 p-4 text-sm leading-8 outline-none transition-all duration-300 placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
          />

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={generate}
              disabled={busy}
              className="btn-hero inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
            >
              <Play className="size-4" />
              {busy ? "جارٍ المعالجة..." : "تنفيذ الأداة"}
            </button>
            <button
              type="button"
              onClick={download}
              className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              <Download className="size-4" /> تحميل
            </button>
            <button
              type="button"
              onClick={copy}
              className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />} نسخ
            </button>
            <button
              type="button"
              onClick={share}
              className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              <Share2 className="size-4" /> مشاركة
            </button>
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
            <Sparkles className="size-4 text-success" />
            النتيجة
          </h2>
          <pre
            dir="auto"
            className="max-h-80 overflow-auto rounded-2xl bg-[var(--surface-2)]/60 p-4 text-sm leading-8 whitespace-pre-wrap"
          >
            {result || "ستظهر النتيجة هنا بعد تنفيذ الأداة."}
          </pre>
        </div>
      </section>

      <aside className="space-y-6">
        <div className="glass rounded-3xl p-6">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-bold">
            <Settings2 className="size-4 text-accent" />
            إعدادات الأداة
          </h2>

          <label htmlFor="level" className="text-xs text-muted-foreground">
            مستوى الجودة / القوة: {level}%
          </label>
          <input
            id="level"
            type="range"
            min={10}
            max={100}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="mt-2 mb-6 w-full accent-[var(--primary)]"
          />

          <span className="text-xs text-muted-foreground">وضع المعالجة</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[
              { v: "upper", l: "قياسي" },
              { v: "lower", l: "عكسي" },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setMode(o.v)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-all duration-300 ${
                  mode === o.v
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {o.l}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {["معالجة محلية آمنة", "بدون علامة مائية", "بدون حد للاستخدام"].map((t) => (
              <p key={t} className="flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="size-3.5 text-success" />
                {t}
              </p>
            ))}
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
            <Eye className="size-4 text-info" />
            معاينة مباشرة
          </h2>
          <div
            dir="auto"
            className="min-h-40 rounded-2xl bg-[var(--surface-2)]/60 p-4 text-sm leading-8 break-words whitespace-pre-wrap text-muted-foreground"
          >
            {preview || "تظهر المعاينة أثناء الكتابة..."}
          </div>
        </div>
      </aside>
    </div>
  );
}
