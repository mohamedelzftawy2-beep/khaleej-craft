import { Check, Copy, Download, Share2, Sparkles } from "lucide-react";
import { useState } from "react";
import { copyResult, downloadText, shareResult, stamp } from "@/lib/tool-actions";
import type { Tool } from "@/lib/tools-data";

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
        className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
      >
        <Download className="size-4" /> تحميل
      </button>
      <button
        type="button"
        onClick={async () => {
          if (await copyResult(result, tool.title)) {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }
        }}
        className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
      >
        {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />} نسخ
      </button>
      <button
        type="button"
        onClick={() => shareResult(tool.title, tool.description, result)}
        className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
      >
        <Share2 className="size-4" /> مشاركة
      </button>
    </div>
  );
}

export function ResultPanel({ children, title = "النتيجة" }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="glass rounded-3xl p-6">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
        <Sparkles className="size-4 text-success" />
        {title}
      </h2>
      {children}
    </div>
  );
}

export function SidePanel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="glass rounded-3xl p-6">
      <h2 className="mb-5 flex items-center gap-2 text-sm font-bold">
        {icon}
        {title}
      </h2>
      {children}
    </div>
  );
}

export const fieldClass =
  "w-full rounded-2xl border border-border bg-[var(--surface-2)]/60 px-4 py-2.5 text-sm outline-none transition-all duration-300 focus:border-primary focus:ring-2 focus:ring-ring/40";
