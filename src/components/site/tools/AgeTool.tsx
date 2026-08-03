import { useMemo, useState } from "react";
import { CalendarDays, Settings2 } from "lucide-react";
import type { Tool } from "@/lib/tools-data";
import { ActionBar, ResultPanel, SidePanel, fieldClass } from "./ToolShell";

const todayISO = () => new Date().toISOString().slice(0, 10);

function diffParts(from: Date, to: Date) {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();
  if (days < 0) {
    months -= 1;
    const prev = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    days += prev;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

const AR_WEEKDAY = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export function AgeTool({ tool }: { tool: Tool }) {
  const [birth, setBirth] = useState("2000-01-01");
  const [target, setTarget] = useState(todayISO());

  const data = useMemo(() => {
    const from = new Date(`${birth}T00:00:00`);
    const to = new Date(`${target}T00:00:00`);
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
    const reversed = to < from;
    const [a, b] = reversed ? [to, from] : [from, to];
    const { years, months, days } = diffParts(a, b);
    const totalDays = Math.round((b.getTime() - a.getTime()) / 86400000);
    const nextBirthday = (() => {
      let n = new Date(b.getFullYear(), from.getMonth(), from.getDate());
      if (n < b) n = new Date(b.getFullYear() + 1, from.getMonth(), from.getDate());
      return Math.round((n.getTime() - b.getTime()) / 86400000);
    })();
    return {
      reversed,
      years,
      months,
      days,
      totalDays,
      totalWeeks: Math.floor(totalDays / 7),
      totalHours: totalDays * 24,
      totalMinutes: totalDays * 1440,
      birthWeekday: AR_WEEKDAY[from.getDay()],
      nextBirthday,
    };
  }, [birth, target]);

  const result = data
    ? [
        `العمر: ${data.years} سنة و${data.months} شهر و${data.days} يوم`,
        `إجمالي الأيام: ${data.totalDays.toLocaleString("ar-EG")}`,
        `إجمالي الأسابيع: ${data.totalWeeks.toLocaleString("ar-EG")}`,
        `إجمالي الساعات: ${data.totalHours.toLocaleString("ar-EG")}`,
        `إجمالي الدقائق: ${data.totalMinutes.toLocaleString("ar-EG")}`,
        `يوم الميلاد: ${data.birthWeekday}`,
        `المتبقي لعيد الميلاد القادم: ${data.nextBirthday} يوم`,
      ].join("\n")
    : "";

  const cards = data
    ? [
        { label: "سنوات", value: data.years },
        { label: "أشهر", value: data.months },
        { label: "أيام", value: data.days },
        { label: "أيام إجمالية", value: data.totalDays },
      ]
    : [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <ResultPanel title="النتيجة">
          {data ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {cards.map((c) => (
                  <div key={c.label} className="rounded-2xl bg-[var(--surface-2)]/60 p-4 text-center">
                    <div className="text-2xl font-extrabold">{c.value.toLocaleString("ar-EG")}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{c.label}</div>
                  </div>
                ))}
              </div>
              <ul className="mt-5 space-y-2 text-sm leading-8 text-muted-foreground">
                <li>إجمالي الأسابيع: {data.totalWeeks.toLocaleString("ar-EG")}</li>
                <li>إجمالي الساعات: {data.totalHours.toLocaleString("ar-EG")}</li>
                <li>إجمالي الدقائق: {data.totalMinutes.toLocaleString("ar-EG")}</li>
                <li>يوم الميلاد كان يوم {data.birthWeekday}</li>
                <li>المتبقي لعيد الميلاد القادم: {data.nextBirthday} يوم</li>
              </ul>
              <ActionBar tool={tool} result={result} />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">اختر تاريخاً صحيحاً لعرض النتيجة.</p>
          )}
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="التواريخ" icon={<Settings2 className="size-4 text-accent" aria-hidden />}>
          <label htmlFor="age-birth" className="mb-2 block text-xs text-muted-foreground">
            تاريخ الميلاد / البداية
          </label>
          <input
            id="age-birth"
            type="date"
            dir="ltr"
            value={birth}
            onChange={(e) => setBirth(e.target.value)}
            className={fieldClass}
          />

          <label htmlFor="age-target" className="mt-4 mb-2 block text-xs text-muted-foreground">
            التاريخ المستهدف
          </label>
          <input
            id="age-target"
            type="date"
            dir="ltr"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className={fieldClass}
          />

          <button
            type="button"
            onClick={() => setTarget(todayISO())}
            className="glass-soft mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold"
          >
            <CalendarDays className="size-4" aria-hidden /> اليوم
          </button>

          <p className="mt-6 text-xs leading-6 text-muted-foreground">
            الحساب يتم داخل متصفحك بالكامل بالتقويم الميلادي، دون إرسال أي بيانات.
          </p>
        </SidePanel>
      </aside>
    </div>
  );
}
