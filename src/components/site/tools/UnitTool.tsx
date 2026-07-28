import { useMemo, useState } from "react";
import { Repeat, Settings2 } from "lucide-react";
import { convertUnit, unitCategories } from "@/lib/text-tools";
import type { Tool } from "@/lib/tools-data";
import { ActionBar, ResultPanel, SidePanel, fieldClass } from "./ToolShell";

const TEMP = { C: "سيليزيوس", F: "فهرنهايت", K: "كلفن" };

export function UnitTool({ tool }: { tool: Tool }) {
  const [category, setCategory] = useState("length");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("m");
  const [to, setTo] = useState("km");

  const units = useMemo(
    () =>
      category === "temp"
        ? Object.entries(TEMP).map(([v, l]) => ({ value: v, label: l }))
        : Object.entries(unitCategories[category].units).map(([v, u]) => ({ value: v, label: u.label })),
    [category],
  );

  const changeCategory = (c: string) => {
    setCategory(c);
    const list = c === "temp" ? Object.keys(TEMP) : Object.keys(unitCategories[c].units);
    setFrom(list[0]);
    setTo(list[1] ?? list[0]);
  };

  const num = Number(value.replace(/,/g, ""));
  const valid = value.trim() !== "" && Number.isFinite(num);
  const converted = valid ? convertUnit(category, from, to, num) : 0;
  const output = valid
    ? `${num} ${units.find((u) => u.value === from)?.label} = ${Number(converted.toPrecision(10))} ${units.find((u) => u.value === to)?.label}`
    : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="glass rounded-3xl p-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Repeat className="size-4 text-primary-glow" /> التحويل
          </h2>
          <label htmlFor="uv" className="mb-2 block text-xs text-muted-foreground">
            القيمة
          </label>
          <input id="uv" dir="ltr" value={value} onChange={(e) => setValue(e.target.value)} className={fieldClass} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="uf" className="mb-2 block text-xs text-muted-foreground">
                من
              </label>
              <select id="uf" value={from} onChange={(e) => setFrom(e.target.value)} className={fieldClass}>
                {units.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ut" className="mb-2 block text-xs text-muted-foreground">
                إلى
              </label>
              <select id="ut" value={to} onChange={(e) => setTo(e.target.value)} className={fieldClass}>
                {units.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            className="glass-soft mt-4 rounded-2xl px-5 py-2.5 text-sm font-bold"
          >
            عكس الاتجاه
          </button>
        </div>

        <ResultPanel>
          <div className="rounded-2xl bg-[var(--surface-2)]/60 p-5 text-lg font-extrabold">
            {output || "أدخل قيمة رقمية صالحة."}
          </div>
          <ActionBar tool={tool} result={output} />
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="نوع الوحدة" icon={<Settings2 className="size-4 text-accent" />}>
          <div className="grid grid-cols-2 gap-2">
            {[...Object.entries(unitCategories).map(([k, v]) => [k, v.label] as const), ["temp", "الحرارة"] as const].map(
              ([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => changeCategory(k)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-all duration-300 ${
                    category === k ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground"
                  }`}
                >
                  {label}
                </button>
              ),
            )}
          </div>
        </SidePanel>
      </aside>
    </div>
  );
}
