import { useEffect, useRef, useState } from "react";
import { QrCode, Settings2 } from "lucide-react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { downloadBlob, shareResult, stamp } from "@/lib/tool-actions";
import type { Tool } from "@/lib/tools-data";
import { BlockSkeleton, ResultPanel, SidePanel, fieldClass } from "./ToolShell";

export function QrTool({ tool }: { tool: Tool }) {
  const [text, setText] = useState("https://easytools.app");
  const [size, setSize] = useState(320);
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [dark, setDark] = useState("#0b1020");
  const [light, setLight] = useState("#ffffff");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!text.trim()) {
      setReady(false);
      setRendering(false);
      return;
    }
    setRendering(true);
    const t = window.setTimeout(() => {
      QRCode.toCanvas(canvas, text, {
        width: size,
        margin: 2,
        errorCorrectionLevel: level,
        color: { dark, light },
      })
        .then(() => setReady(true))
        .catch(() => setReady(false))
        .finally(() => setRendering(false));
    }, 250);
    return () => window.clearTimeout(t);
  }, [text, size, level, dark, light]);

  const download = (type: "png" | "svg") => {
    if (!text.trim()) {
      toast.error("أدخل نصاً أو رابطاً أولاً");
      return;
    }
    if (type === "png") {
      canvasRef.current?.toBlob((blob) => {
        if (blob) downloadBlob(blob, `qr-${stamp()}.png`);
      });
      return;
    }
    QRCode.toString(text, { type: "svg", errorCorrectionLevel: level, color: { dark, light } }).then((svg) =>
      downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `qr-${stamp()}.svg`),
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="tool-panel p-6">
          <label htmlFor="qr-text" className="mb-3 flex items-center gap-2 text-sm font-bold">
            <QrCode className="size-4 text-primary-glow" /> المحتوى
          </label>
          <textarea
            id="qr-text"
            dir="auto"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="رابط، نص، رقم هاتف، أو بيانات wifi..."
            className="resize-y tool-field p-4 text-sm leading-8"
          />
        </div>

        <ResultPanel title="رمز QR">
          {rendering && <BlockSkeleton className="mx-auto h-64 max-w-64" label="جارٍ توليد الرمز..." />}
          <div className={`grid place-items-center tool-surface p-6 ${rendering ? "hidden" : "tool-reveal"}`}>
            <canvas ref={canvasRef} className="max-w-full rounded-xl" />
            {!ready && <p className="mt-3 text-xs text-muted-foreground">أدخل محتوى لعرض الرمز.</p>}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => download("png")} className="btn-hero rounded-2xl px-6 py-3 text-sm font-bold">
              تحميل PNG
            </button>
            <button
              type="button"
              onClick={() => download("svg")}
              className="tool-action px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              تحميل SVG
            </button>
            <button
              type="button"
              onClick={() => shareResult(tool.title, tool.description, text)}
              className="tool-action px-5 py-3 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              مشاركة
            </button>
          </div>
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="إعدادات الرمز" icon={<Settings2 className="size-4 text-accent" />}>
          <label htmlFor="qr-size" className="text-xs text-muted-foreground">
            الحجم: {size}px
          </label>
          <input
            id="qr-size"
            type="range"
            min={160}
            max={800}
            step={20}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="mt-2 mb-5 w-full accent-[var(--primary)]"
          />

          <label htmlFor="qr-level" className="mb-2 block text-xs text-muted-foreground">
            مستوى تصحيح الأخطاء
          </label>
          <select
            id="qr-level"
            value={level}
            onChange={(e) => setLevel(e.target.value as "L" | "M" | "Q" | "H")}
            className={fieldClass}
          >
            <option value="L">منخفض (L)</option>
            <option value="M">متوسط (M)</option>
            <option value="Q">عالٍ (Q)</option>
            <option value="H">الأعلى (H)</option>
          </select>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="qr-dark" className="mb-2 block text-xs text-muted-foreground">
                لون الرمز
              </label>
              <input id="qr-dark" type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-transparent" />
            </div>
            <div>
              <label htmlFor="qr-light" className="mb-2 block text-xs text-muted-foreground">
                لون الخلفية
              </label>
              <input id="qr-light" type="color" value={light} onChange={(e) => setLight(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-transparent" />
            </div>
          </div>
        </SidePanel>
      </aside>
    </div>
  );
}
