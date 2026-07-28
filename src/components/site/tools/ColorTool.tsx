import { useRef, useState } from "react";
import { Palette, Upload } from "lucide-react";
import { toast } from "sonner";
import type { Tool } from "@/lib/tools-data";
import { ActionBar, ResultPanel, SidePanel } from "./ToolShell";

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsl(r: number, g: number, b: number) {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

const shade = (hex: string, amount: number) => {
  const { r, g, b } = hexToRgb(hex);
  const f = (v: number) =>
    Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount))
      .toString(16)
      .padStart(2, "0");
  return `#${f(r)}${f(g)}${f(b)}`;
};

export function ColorTool({ tool }: { tool: Tool }) {
  const [color, setColor] = useState("#7c5cff");
  const fileRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { r, g, b } = hexToRgb(color);
  const { h, s, l } = rgbToHsl(r, g, b);
  const cmyK = 1 - Math.max(r, g, b) / 255;
  const cmy = [(1 - r / 255 - cmyK) / (1 - cmyK || 1), (1 - g / 255 - cmyK) / (1 - cmyK || 1), (1 - b / 255 - cmyK) / (1 - cmyK || 1)].map(
    (v) => Math.round((Number.isFinite(v) ? v : 0) * 100),
  );

  const result = [
    `HEX: ${color.toUpperCase()}`,
    `RGB: rgb(${r}, ${g}, ${b})`,
    `HSL: hsl(${h}, ${s}%, ${l}%)`,
    `CMYK: ${cmy[0]}%, ${cmy[1]}%, ${cmy[2]}%, ${Math.round(cmyK * 100)}%`,
  ].join("\n");

  const palette = [-0.6, -0.3, 0, 0.3, 0.6].map((a) => (a === 0 ? color : shade(color, a)));

  const onFile = (file?: File) => {
    if (!file) return;
    setImage(URL.createObjectURL(file));
    toast.success("تم تحميل الصورة", { description: "اضغط على أي نقطة لاستخراج لونها." });
  };

  const pickFromImage = (e: React.MouseEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    const rect = img.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * img.naturalWidth);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * img.naturalHeight);
    const d = ctx.getImageData(x, y, 1, 1).data;
    const hex = `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    setColor(hex);
    toast.success("تم استخراج اللون", { description: hex.toUpperCase() });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="glass rounded-3xl p-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Palette className="size-4 text-primary-glow" /> اختر اللون
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <input
              aria-label="منتقي اللون"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-24 w-32 cursor-pointer rounded-2xl border border-border bg-transparent"
            />
            <div className="h-24 flex-1 rounded-2xl border border-border" style={{ background: color }} />
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {palette.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setColor(p)}
                className="h-12 rounded-xl border border-border"
                style={{ background: p }}
                aria-label={`اختيار ${p}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="glass-soft mt-5 inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold"
          >
            <Upload className="size-4" /> استخراج لون من صورة
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          {image && (
            <img
              src={image}
              alt="صورة لاستخراج الألوان"
              onClick={pickFromImage}
              className="mt-4 max-h-72 w-full cursor-crosshair rounded-2xl object-contain"
            />
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <ResultPanel title="أكواد اللون">
          <pre dir="ltr" className="rounded-2xl bg-[var(--surface-2)]/60 p-4 text-sm leading-8">
            {result}
          </pre>
          <ActionBar tool={tool} result={result} />
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="تدرجات مقترحة" icon={<Palette className="size-4 text-accent" />}>
          <div className="space-y-2">
            {palette.map((p) => (
              <div key={p} className="flex items-center gap-3 rounded-xl bg-[var(--surface-2)]/60 px-3 py-2">
                <span className="size-6 rounded-lg border border-border" style={{ background: p }} />
                <span dir="ltr" className="text-xs">
                  {p.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </SidePanel>
      </aside>
    </div>
  );
}
