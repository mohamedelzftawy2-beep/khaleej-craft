import { Check, Copy, Download, Share2, Sparkles } from "lucide-react";
import { useState } from "react";
import { copyResult, downloadText, shareResult, stamp } from "@/lib/tool-actions";
import type { Tool } from "@/lib/tools-data";

const actionClass =
  "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5 sm:flex-none";

export function ActionBar({
  tool,
  result,
  ext = "txt",
  onDownload,
}: {
  tool: Tool;
  result: string;
  ext?: string;
  onDownload?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => (onDownload ? onDownload() : downloadText(result, `${tool.slug}-${stamp()}.${ext}`))}
        className={`tool-action ${actionClass}`}
      >
        <Download className="size-4" aria-hidden /> تحميل
      </button>
      <button
        type="button"
        onClick={async () => {
          if (await copyResult(result, tool.title)) {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }
        }}
        className={`tool-action ${actionClass}`}
      >
        {copied ? (
          <Check className="size-4 text-success" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
        نسخ
      </button>
      <button
        type="button"
        onClick={() => shareResult(tool.title, tool.description, result)}
        className={`tool-action ${actionClass}`}
      >
        <Share2 className="size-4" aria-hidden /> مشاركة
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "تم نسخ النتيجة" : ""}
      </span>
    </div>
  );
}

export function ResultPanel({ children, title = "النتيجة" }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="tool-panel p-5 sm:p-6">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
        <Sparkles className="size-4 text-success" aria-hidden />
        {title}
      </h2>
      {children}
    </div>
  );
}

export function SidePanel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="tool-panel p-5 sm:p-6">
      <h2 className="mb-5 flex items-center gap-2 text-sm font-bold">
        {icon}
        {title}
      </h2>
      {children}
    </div>
  );
}

export const fieldClass =
  "min-h-11 tool-field px-4 py-2.5 text-base sm:text-sm";

/** خطوط هيكلية ناعمة تظهر أثناء المعالجة */
export function TextSkeleton({ lines = 5, label = "جارٍ تجهيز النتيجة..." }: { lines?: number; label?: string }) {
  const widths = ["100%", "92%", "78%", "96%", "64%", "88%", "72%"];
  return (
    <div className="tool-surface space-y-3 p-4" role="status" aria-live="polite" aria-busy="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="tool-skeleton h-3.5" style={{ width: widths[i % widths.length] }} />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function BlockSkeleton({ className = "h-48", label = "جارٍ التحميل..." }: { className?: string; label?: string }) {
  return (
    <div className="tool-surface p-4" role="status" aria-live="polite" aria-busy="true">
      <div className={`tool-skeleton w-full ${className}`} />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block ${className} animate-spin rounded-full border-2 border-current border-t-transparent`}
    />
  );
}
