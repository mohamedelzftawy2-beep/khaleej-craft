import { useMemo, useState } from "react";
import { KeyRound, Settings2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { Tool } from "@/lib/tools-data";
import { ActionBar, ResultPanel, SidePanel, fieldClass } from "./ToolShell";

const CHECKS = [
  { key: "length", label: "12 حرفاً فأكثر", test: (p: string) => p.length >= 12 },
  { key: "lower", label: "حروف صغيرة (a-z)", test: (p: string) => /[a-z]/.test(p) },
  { key: "upper", label: "حروف كبيرة (A-Z)", test: (p: string) => /[A-Z]/.test(p) },
  { key: "digit", label: "أرقام (0-9)", test: (p: string) => /\d/.test(p) },
  { key: "symbol", label: "رموز (!@#$...)", test: (p: string) => /[^a-zA-Z0-9]/.test(p) },
  { key: "noRepeat", label: "لا تكرار طويل", test: (p: string) => !/(.)\1\1\1/.test(p) },
  { key: "noSequence", label: "لا تسلسل شائع", test: (p: string) => !/(?:abc|123|qwerty|password|111|000)/i.test(p) },
];

const COMMON = [
  "password", "123456", "12345678", "qwerty", "abc123", "111111", "000000",
  "admin", "letmein", "welcome", "iloveyou", "monkey", "dragon", "football",
];

function analyze(pw: string) {
  if (!pw) return null;
  const checks = CHECKS.map((c) => ({ ...c, passed: c.test(pw) }));
  const passedCount = checks.filter((c) => c.passed).length;
  const charset =
    (/[a-z]/.test(pw) ? 26 : 0) +
    (/[A-Z]/.test(pw) ? 26 : 0) +
    (/\d/.test(pw) ? 10 : 0) +
    (/[^a-zA-Z0-9]/.test(pw) ? 32 : 0);
  const entropy = charset > 0 ? Math.round(pw.length * Math.log2(charset)) : 0;
  const isCommon = COMMON.some((c) => pw.toLowerCase().includes(c));
  let score = Math.round((passedCount / CHECKS.length) * 100);
  if (isCommon) score = Math.min(score, 25);
  if (pw.length < 8) score = Math.min(score, 30);
  const verdict =
    score >= 85 ? "ممتازة" : score >= 65 ? "قوية" : score >= 45 ? "متوسطة" : score >= 25 ? "ضعيفة" : "ضعيفة جداً";
  const tone =
    score >= 85 ? "text-success" : score >= 65 ? "text-success" : score >= 45 ? "text-warning" : "text-destructive";
  const crackTime = estimateCrack(charset, pw.length);
  return { checks, score, entropy, verdict, tone, isCommon, crackTime };
}

function estimateCrack(charset: number, length: number) {
  if (charset === 0 || length === 0) return "—";
  const guesses = Math.pow(charset, length);
  const seconds = guesses / 1e10;
  if (seconds < 1) return "فوري";
  if (seconds < 60) return `${Math.round(seconds)} ثانية`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} دقيقة`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} ساعة`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} يوم`;
  const years = seconds / 31536000;
  if (years < 1000) return `${Math.round(years)} سنة`;
  if (years < 1e6) return `${Math.round(years / 1000)} ألف سنة`;
  if (years < 1e9) return `${Math.round(years / 1e6)} مليون سنة`;
  return "قرون لا تُحصى";
}

export function PasswordStrengthTool({ tool }: { tool: Tool }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const result = useMemo(() => analyze(pw), [pw]);
  const report = result
    ? [
        `كلمة المرور: ${"*".repeat(pw.length)}`,
        `درجة القوة: ${result.score}/100`,
        `التقييم: ${result.verdict}`,
        `الإنتروبيا: ${result.entropy} بت`,
        `وقت الاختراق التقريبي: ${result.crackTime}`,
        result.isCommon ? "تحذير: كلمة المرور شائعة جداً" : "غير موجودة في قائمة الكلمات الشائعة",
        "",
        "التحقق:",
        ...result.checks.map((c) => `${c.passed ? "✓" : "✗"} ${c.label}`),
      ].join("\n")
    : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="space-y-6">
        <div className="glass rounded-3xl p-6">
          <label htmlFor="pw-input" className="mb-3 flex items-center gap-2 text-sm font-bold">
            <KeyRound className="size-4 text-primary-glow" /> أدخل كلمة المرور للفحص
          </label>
          <div className="relative">
            <input
              id="pw-input"
              dir="ltr"
              type={show ? "text" : "password"}
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                if (e.target.value.length > 0) toast.success("تم التحليل", { description: "راجع النتيجة بالأسفل." });
              }}
              placeholder="اكتب أو الصق كلمة المرور هنا..."
              className={`${fieldClass} pr-12 ltr:text-left`}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "إخفاء" : "إظهار"}
              className="absolute inset-y-0 left-0 grid w-12 place-items-center text-muted-foreground hover:text-foreground"
            >
              {show ? "إخفاء" : "إظهار"}
            </button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            الفحص يتم بالكامل داخل متصفحك ولا تُرسل كلمة المرور لأي خادم.
          </p>
        </div>

        <ResultPanel title="تقرير القوة">
          {result ? (
            <>
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold">درجة القوة</span>
                  <span className={`font-extrabold ${result.tone}`}>
                    {result.score}/100 — {result.verdict}
                  </span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${result.score}%`,
                      background:
                        result.score >= 65
                          ? "var(--success)"
                          : result.score >= 45
                            ? "var(--warning)"
                            : "var(--destructive)",
                    }}
                  />
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {result.checks.map((c) => (
                  <div
                    key={c.key}
                    className={`flex items-center gap-2 rounded-xl bg-[var(--surface-2)]/60 px-3 py-2 text-xs ${
                      c.passed ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    <span className={c.passed ? "text-success" : "text-destructive"}>
                      {c.passed ? "✓" : "✗"}
                    </span>
                    {c.label}
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-[var(--surface-2)]/60 px-4 py-3 text-sm">
                <span className="text-muted-foreground">وقت الاختراق التقريبي: </span>
                <span className="font-bold">{result.crackTime}</span>
              </div>
              {result.isCommon && (
                <p className="mt-3 rounded-xl bg-destructive/15 px-4 py-3 text-xs font-bold text-destructive">
                  تحذير: كلمة المرور هذه شائعة جداً وتُكتشف فوراً في هجمات القواميس.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">أدخل كلمة مرور لعرض تقرير القوة.</p>
          )}
          <ActionBar tool={tool} result={report} ext="txt" />
        </ResultPanel>
      </section>

      <aside>
        <SidePanel title="نصائح لكلمات مرور قوية" icon={<Settings2 className="size-4 text-accent" />}>
          <ul className="space-y-3 text-xs leading-7 text-muted-foreground">
            <li className="flex items-start gap-2">
              <ShieldCheck className="size-4 shrink-0 text-success" />
              استخدم 12 حرفاً على الأقل، ويفضّل 16 حرفاً أو أكثر.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="size-4 shrink-0 text-success" />
              اخلط بين الأحرف الكبيرة والصغيرة والأرقام والرموز.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="size-4 shrink-0 text-success" />
              تجنّب الكلمات الشائعة وأسماءك أو تواريخ ميلادك.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="size-4 shrink-0 text-success" />
              لا تُعِد استخدام كلمة المرور نفسها في أكثر من موقع.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="size-4 shrink-0 text-success" />
              فعّل المصادقة الثنائية متى أمكن كطبقة حماية إضافية.
            </li>
          </ul>
        </SidePanel>
      </aside>
    </div>
  );
}
