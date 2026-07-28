import { toast } from "sonner";

export async function writeToClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* نجرب الطريقة البديلة */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export async function copyResult(text: string, label: string) {
  if (!text) {
    toast.error("لا توجد نتيجة للنسخ", { description: "نفّذ الأداة أولاً ثم أعد المحاولة." });
    return false;
  }
  const ok = await writeToClipboard(text);
  if (!ok) {
    toast.error("تعذّر النسخ", { description: "المتصفح منع الوصول إلى الحافظة، انسخ النص يدوياً." });
    return false;
  }
  toast.success("تم نسخ النتيجة إلى الحافظة", { description: `${text.length} حرفاً من «${label}».` });
  return true;
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast.success("تم تنزيل الملف بنجاح", { description: fileName });
}

export function downloadText(text: string, fileName: string) {
  if (!text) {
    toast.error("لا توجد نتيجة للتحميل", { description: "نفّذ الأداة أولاً ثم أعد المحاولة." });
    return;
  }
  downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), fileName);
}

export async function shareResult(title: string, description: string, result?: string) {
  const url = typeof window !== "undefined" ? window.location.href : "";
  const text = result ? `${title}:\n${result.slice(0, 500)}` : description;
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      toast.success("تمت المشاركة بنجاح");
      return;
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return;
    }
  }
  const ok = await writeToClipboard(result ? `${text}\n\n${url}` : url);
  toast[ok ? "success" : "error"](ok ? "تم نسخ المحتوى للمشاركة" : "تعذّرت المشاركة", {
    description: ok
      ? result
        ? "النتيجة ورابط الأداة جاهزان للصق."
        : "تم نسخ رابط الأداة."
      : "المشاركة غير مدعومة في هذا المتصفح.",
  });
}

export const stamp = () => new Date().toISOString().slice(0, 10);
