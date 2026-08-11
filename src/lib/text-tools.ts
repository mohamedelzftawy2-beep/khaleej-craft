export interface ToolOption {
  key: string;
  label: string;
  type: "select" | "number" | "text" | "password" | "switch";
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  placeholder?: string;
  default: string | number | boolean;
}

export interface TextToolSpec {
  placeholder: string;
  options: ToolOption[];
  outputExt?: string;
  run: (input: string, o: Record<string, string | number | boolean>) => string | Promise<string>;
}

const enc = new TextEncoder();

const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveKey(password: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: 120000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function parseCsv(text: string, delimiter: string) {
  const rows: string[][] = [];
  let cell = "";
  let row: string[] = [];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === delimiter) {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (c !== "\r") cell += c;
  }
  row.push(cell);
  rows.push(row);
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

const UNITS: Record<string, { label: string; units: Record<string, { label: string; f: number }> }> = {
  length: {
    label: "الطول",
    units: {
      mm: { label: "مليمتر", f: 0.001 },
      cm: { label: "سنتيمتر", f: 0.01 },
      m: { label: "متر", f: 1 },
      km: { label: "كيلومتر", f: 1000 },
      inch: { label: "بوصة", f: 0.0254 },
      ft: { label: "قدم", f: 0.3048 },
      mile: { label: "ميل", f: 1609.344 },
    },
  },
  weight: {
    label: "الوزن",
    units: {
      mg: { label: "مليغرام", f: 0.000001 },
      g: { label: "غرام", f: 0.001 },
      kg: { label: "كيلوغرام", f: 1 },
      ton: { label: "طن", f: 1000 },
      lb: { label: "رطل", f: 0.45359237 },
      oz: { label: "أونصة", f: 0.028349523 },
    },
  },
  time: {
    label: "الوقت",
    units: {
      s: { label: "ثانية", f: 1 },
      min: { label: "دقيقة", f: 60 },
      h: { label: "ساعة", f: 3600 },
      day: { label: "يوم", f: 86400 },
      week: { label: "أسبوع", f: 604800 },
    },
  },
  data: {
    label: "البيانات",
    units: {
      B: { label: "بايت", f: 1 },
      KB: { label: "كيلوبايت", f: 1024 },
      MB: { label: "ميغابايت", f: 1024 ** 2 },
      GB: { label: "غيغابايت", f: 1024 ** 3 },
      TB: { label: "تيرابايت", f: 1024 ** 4 },
    },
  },
};

export const unitCategories = UNITS;

export function convertUnit(category: string, from: string, to: string, value: number) {
  if (category === "temp") {
    const c = from === "C" ? value : from === "F" ? ((value - 32) * 5) / 9 : value - 273.15;
    return to === "C" ? c : to === "F" ? (c * 9) / 5 + 32 : c + 273.15;
  }
  const cat = UNITS[category];
  return (value * cat.units[from].f) / cat.units[to].f;
}

export function evaluateExpression(expr: string): number {
  const clean = expr
    .replace(/[×xX]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/π/g, "Math.PI")
    .replace(/\b(sqrt|sin|cos|tan|log|abs|round|floor|ceil|pow|min|max)\(/g, "Math.$1(")
    .replace(/\^/g, "**")
    .replace(/%/g, "/100");
  if (!/^[\d\s+\-*/().,eMathPIsqrincoltbgfwx**]*$/.test(clean.replace(/Math\.\w+/g, "Math"))) {
    throw new Error("تحتوي العملية على رموز غير مسموح بها");
  }
  // eslint-disable-next-line no-new-func
  const value = Function(`"use strict";return (${clean});`)();
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("نتيجة غير صالحة");
  return value;
}

export const textToolSpecs: Record<string, TextToolSpec> = {

  "bmi-calculator": {
    placeholder: "الوزن بالكيلوغرام (مثال: 72)",
    options: [
      { key: "height", label: "الطول بالسنتيمتر", type: "number", default: 170, min: 50, max: 260 },
    ],
    run: (input, o) => {
      const weight = Number(input);
      const heightCm = Number(o.height);
      if (!Number.isFinite(weight) || weight <= 0) throw new Error("أدخل وزناً صالحاً بالكيلوغرام");
      if (!Number.isFinite(heightCm) || heightCm <= 0) throw new Error("أدخل طولاً صالحاً بالسنتيمتر");
      const heightM = heightCm / 100;
      const bmi = weight / (heightM * heightM);
      const status = bmi < 18.5 ? "نحافة" : bmi < 25 ? "وزن صحي" : bmi < 30 ? "زيادة وزن" : "سمنة";
      const minHealthy = 18.5 * heightM * heightM;
      const maxHealthy = 24.9 * heightM * heightM;
      return [
        `BMI: ${bmi.toFixed(1)}`,
        `التصنيف: ${status}`,
        `نطاق الوزن الصحي لهذا الطول: ${minHealthy.toFixed(1)} - ${maxHealthy.toFixed(1)} كجم`,
        "ملاحظة: هذا مؤشر عام ولا يغني عن الاستشارة الطبية.",
      ].join("\n");
    },
  },
  "date-difference": {
    placeholder: "تاريخ البداية بصيغة YYYY-MM-DD",
    options: [
      { key: "end", label: "تاريخ النهاية", type: "text", default: new Date().toISOString().slice(0, 10), placeholder: "YYYY-MM-DD" },
    ],
    run: (input, o) => {
      const start = new Date(`${input.trim()}T00:00:00`);
      const end = new Date(`${String(o.end).trim()}T00:00:00`);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) throw new Error("أدخل تاريخين صالحين بصيغة YYYY-MM-DD");
      const diffMs = Math.abs(end.getTime() - start.getTime());
      const days = Math.round(diffMs / 86400000);
      return [
        `عدد الأيام: ${days.toLocaleString("ar-EG")}`,
        `عدد الأسابيع: ${(days / 7).toLocaleString("ar-EG", { maximumFractionDigits: 2 })}`,
        `عدد الأشهر التقريبية: ${(days / 30.4375).toLocaleString("ar-EG", { maximumFractionDigits: 2 })}`,
        `عدد السنوات التقريبية: ${(days / 365.25).toLocaleString("ar-EG", { maximumFractionDigits: 2 })}`,
      ].join("\n");
    },
  },
  "uppercase-converter": {
    placeholder: "اكتب النص لتحويله إلى أحرف كبيرة...",
    options: [],
    run: (input) => {
      if (!input) throw new Error("أدخل نصاً أولاً");
      return input.toUpperCase();
    },
  },
  "percentage-calculator": {
    placeholder: "اكتب الرقم الأساسي (مثال: 250)",
    options: [
      { key: "percent", label: "النسبة %", type: "number", default: 15, min: -100000, max: 100000 },
      { key: "mode", label: "العملية", type: "select", default: "of", options: [
        { value: "of", label: "النسبة من الرقم" },
        { value: "increase", label: "زيادة بنسبة" },
        { value: "decrease", label: "نقصان بنسبة" },
      ] },
    ],
    run: (input, o) => {
      const value = Number(input);
      const percent = Number(o.percent);
      if (!Number.isFinite(value) || !Number.isFinite(percent)) throw new Error("أدخل أرقاماً صالحة");
      const amount = (value * percent) / 100;
      const final = o.mode === "increase" ? value + amount : o.mode === "decrease" ? value - amount : amount;
      return [`القيمة الأصلية: ${value}`, `النسبة: ${percent}%`, `قيمة النسبة: ${amount}`, `النتيجة: ${final}`].join("\n");
    },
  },
  "discount-calculator": {
    placeholder: "السعر الأصلي (مثال: 199.99)",
    options: [
      { key: "discount", label: "الخصم %", type: "number", default: 20, min: 0, max: 100 },
      { key: "tax", label: "الضريبة بعد الخصم %", type: "number", default: 0, min: 0, max: 100 },
    ],
    run: (input, o) => {
      const price = Number(input);
      if (!Number.isFinite(price) || price < 0) throw new Error("أدخل سعراً صالحاً");
      const saved = price * (Number(o.discount) / 100);
      const afterDiscount = price - saved;
      const tax = afterDiscount * (Number(o.tax) / 100);
      return [`السعر بعد الخصم: ${(afterDiscount + tax).toFixed(2)}`, `مقدار التوفير: ${saved.toFixed(2)}`, `الضريبة: ${tax.toFixed(2)}`].join("\n");
    },
  },
  "tip-calculator": {
    placeholder: "قيمة الفاتورة",
    options: [
      { key: "tip", label: "الإكرامية %", type: "number", default: 15, min: 0, max: 100 },
      { key: "people", label: "عدد الأشخاص", type: "number", default: 1, min: 1, max: 100 },
    ],
    run: (input, o) => {
      const bill = Number(input);
      const people = Math.max(1, Number(o.people) || 1);
      if (!Number.isFinite(bill) || bill < 0) throw new Error("أدخل قيمة فاتورة صالحة");
      const tip = bill * (Number(o.tip) / 100);
      const total = bill + tip;
      return [`الإكرامية: ${tip.toFixed(2)}`, `الإجمالي: ${total.toFixed(2)}`, `نصيب كل شخص: ${(total / people).toFixed(2)}`].join("\n");
    },
  },
  "random-number": {
    placeholder: "اتركه فارغاً أو اكتب وصفاً اختيارياً",
    options: [
      { key: "min", label: "أقل رقم", type: "number", default: 1 },
      { key: "max", label: "أكبر رقم", type: "number", default: 100 },
      { key: "count", label: "العدد", type: "number", default: 5, min: 1, max: 100 },
      { key: "unique", label: "بدون تكرار", type: "select", default: "yes", options: [{ value: "yes", label: "نعم" }, { value: "no", label: "لا" }] },
    ],
    run: (_input, o) => {
      const min = Math.ceil(Number(o.min));
      const max = Math.floor(Number(o.max));
      const count = Math.min(100, Math.max(1, Number(o.count) || 1));
      if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) throw new Error("تأكد من مجال الأرقام");
      if (o.unique === "yes" && count > max - min + 1) throw new Error("العدد المطلوب أكبر من المجال الفريد");
      const nums = new Set<number>();
      while (nums.size < count) {
        const n = min + crypto.getRandomValues(new Uint32Array(1))[0] % (max - min + 1);
        if (o.unique === "yes") nums.add(n);
        else nums.add(nums.size * 10 ** 12 + n);
      }
      return Array.from(nums).map((n) => String(o.unique === "yes" ? n : n % 10 ** 12)).join("\n");
    },
  },
  "word-counter": {
    placeholder: "الصق النص لحساب الكلمات والحروف...",
    options: [],
    run: (input) => {
      const trimmed = input.trim();
      const words = trimmed ? trimmed.split(/\s+/).length : 0;
      const chars = input.length;
      const charsNoSpace = input.replace(/\s/g, "").length;
      const lines = trimmed ? trimmed.split(/\n/).length : 0;
      const sentences = trimmed ? (trimmed.match(/[.!؟?]+/g) || []).length || 1 : 0;
      const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(Boolean).length : 0;
      return [
        `عدد الكلمات: ${words}`,
        `عدد الحروف (مع المسافات): ${chars}`,
        `عدد الحروف (بدون مسافات): ${charsNoSpace}`,
        `عدد الأسطر: ${lines}`,
        `عدد الجمل: ${sentences}`,
        `عدد الفقرات: ${paragraphs}`,
        `زمن القراءة التقريبي: ${Math.max(1, Math.round(words / 200))} دقيقة`,
      ].join("\n");
    },
  },
  "text-case": {
    placeholder: "اكتب النص المراد تحويله...",
    options: [
      {
        key: "mode",
        label: "نوع التحويل",
        type: "select",
        default: "upper",
        options: [
          { value: "upper", label: "أحرف كبيرة" },
          { value: "lower", label: "أحرف صغيرة" },
          { value: "title", label: "أول حرف كبير" },
          { value: "sentence", label: "بداية الجملة" },
          { value: "snake", label: "snake_case" },
          { value: "kebab", label: "kebab-case" },
          { value: "camel", label: "camelCase" },
          { value: "reverse", label: "عكس النص" },
        ],
      },
    ],
    run: (input, o) => {
      const mode = String(o.mode);
      const words = input.trim().split(/\s+/).filter(Boolean);
      switch (mode) {
        case "upper":
          return input.toUpperCase();
        case "lower":
          return input.toLowerCase();
        case "title":
          return input.replace(/\S+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
        case "sentence":
          return input
            .toLowerCase()
            .replace(/(^\s*\w|[.!?]\s*\w)/g, (m) => m.toUpperCase());
        case "snake":
          return words.join("_").toLowerCase();
        case "kebab":
          return words.join("-").toLowerCase();
        case "camel":
          return words
            .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
            .join("");
        default:
          return [...input].reverse().join("");
      }
    },
  },
  "text-cleaner": {
    placeholder: "الصق النص المراد تنظيفه...",
    options: [
      {
        key: "diacritics",
        label: "إزالة التشكيل العربي",
        type: "select",
        default: "yes",
        options: [
          { value: "yes", label: "نعم" },
          { value: "no", label: "لا" },
        ],
      },
      {
        key: "punct",
        label: "إزالة علامات الترقيم",
        type: "select",
        default: "no",
        options: [
          { value: "no", label: "لا" },
          { value: "yes", label: "نعم" },
        ],
      },
      {
        key: "emptyLines",
        label: "حذف الأسطر الفارغة",
        type: "select",
        default: "yes",
        options: [
          { value: "yes", label: "نعم" },
          { value: "no", label: "لا" },
        ],
      },
    ],
    run: (input, o) => {
      let out = input;
      if (o.diacritics === "yes") out = out.replace(/[\u064B-\u0652\u0670\u0640]/g, "");
      if (o.punct === "yes") out = out.replace(/[.,;:!؟?"'«»()[\]{}<>/\\|~`^*_+=]/g, "");
      out = out
        .split("\n")
        .map((l) => l.replace(/[ \t]+/g, " ").trim())
        .filter((l) => (o.emptyLines === "yes" ? l !== "" : true))
        .join("\n");
      return out.trim();
    },
  },
  base64: {
    placeholder: "اكتب النص أو الصق كود Base64...",
    options: [
      {
        key: "mode",
        label: "العملية",
        type: "select",
        default: "encode",
        options: [
          { value: "encode", label: "تشفير إلى Base64" },
          { value: "decode", label: "فك تشفير Base64" },
        ],
      },
    ],
    run: (input, o) => {
      if (!input.trim()) throw new Error("أدخل نصاً أولاً");
      if (o.mode === "encode") return btoa(String.fromCharCode(...enc.encode(input)));
      try {
        return new TextDecoder().decode(unb64(input.trim().replace(/\s/g, "")));
      } catch {
        throw new Error("نص Base64 غير صالح، تأكد من صحة المدخلات.");
      }
    },
  },
  "url-encoder": {
    placeholder: "الصق الرابط أو النص...",
    options: [
      {
        key: "mode",
        label: "العملية",
        type: "select",
        default: "encode",
        options: [
          { value: "encode", label: "ترميز الرابط" },
          { value: "decode", label: "فك الترميز" },
        ],
      },
      {
        key: "scope",
        label: "نطاق الترميز",
        type: "select",
        default: "component",
        options: [
          { value: "component", label: "جزء من الرابط" },
          { value: "full", label: "رابط كامل" },
        ],
      },
    ],
    run: (input, o) => {
      const text = input.trim();
      if (!text) throw new Error("أدخل رابطاً أولاً");
      try {
        if (o.mode === "encode")
          return o.scope === "full" ? encodeURI(text) : encodeURIComponent(text);
        return o.scope === "full" ? decodeURI(text) : decodeURIComponent(text);
      } catch {
        throw new Error("تعذّر فك الترميز: الرابط يحتوي على تسلسل غير صالح.");
      }
    },
  },
  "json-formatter": {
    placeholder: '{"name": "EasyTools", "free": true}',
    outputExt: "json",
    options: [
      {
        key: "mode",
        label: "التنسيق",
        type: "select",
        default: "pretty",
        options: [
          { value: "pretty", label: "تنسيق مقروء" },
          { value: "minify", label: "ضغط (سطر واحد)" },
        ],
      },
      {
        key: "indent",
        label: "المسافة البادئة",
        type: "select",
        default: "2",
        options: [
          { value: "2", label: "مسافتان" },
          { value: "4", label: "4 مسافات" },
        ],
      },
      {
        key: "sort",
        label: "ترتيب المفاتيح أبجدياً",
        type: "select",
        default: "no",
        options: [
          { value: "no", label: "لا" },
          { value: "yes", label: "نعم" },
        ],
      },
    ],
    run: (input, o) => {
      if (!input.trim()) throw new Error("أدخل بيانات JSON أولاً");
      let parsed: unknown;
      try {
        parsed = JSON.parse(input);
      } catch (e) {
        throw new Error(`JSON غير صالح: ${(e as Error).message}`);
      }
      const sorter = (_k: string, v: unknown) => {
        if (o.sort === "yes" && v && typeof v === "object" && !Array.isArray(v)) {
          return Object.fromEntries(Object.entries(v as object).sort(([a], [b]) => a.localeCompare(b)));
        }
        return v;
      };
      return JSON.stringify(parsed, sorter, o.mode === "minify" ? 0 : Number(o.indent));
    },
  },
  "csv-to-json": {
    placeholder: "name,age\nسارة,28\nأحمد,34",
    outputExt: "json",
    options: [
      {
        key: "delimiter",
        label: "الفاصل",
        type: "select",
        default: ",",
        options: [
          { value: ",", label: "فاصلة ," },
          { value: ";", label: "فاصلة منقوطة ;" },
          { value: "\t", label: "Tab" },
          { value: "|", label: "شرطة عمودية |" },
        ],
      },
      {
        key: "header",
        label: "الصف الأول عناوين",
        type: "select",
        default: "yes",
        options: [
          { value: "yes", label: "نعم" },
          { value: "no", label: "لا" },
        ],
      },
    ],
    run: (input, o) => {
      if (!input.trim()) throw new Error("الصق بيانات CSV أولاً");
      const rows = parseCsv(input.trim(), String(o.delimiter));
      if (!rows.length) throw new Error("لم يتم العثور على صفوف صالحة");
      if (o.header === "no") return JSON.stringify(rows, null, 2);
      const [head, ...body] = rows;
      const data = body.map((r) =>
        Object.fromEntries(head.map((h, i) => [h.trim() || `col_${i + 1}`, (r[i] ?? "").trim()])),
      );
      return JSON.stringify(data, null, 2);
    },
  },
  "hash-generator": {
    placeholder: "اكتب النص المراد حساب بصمته...",
    options: [
      {
        key: "algo",
        label: "الخوارزمية",
        type: "select",
        default: "SHA-256",
        options: [
          { value: "SHA-256", label: "SHA-256" },
          { value: "SHA-512", label: "SHA-512" },
          { value: "SHA-384", label: "SHA-384" },
          { value: "SHA-1", label: "SHA-1" },
          { value: "ALL", label: "كل الخوارزميات" },
        ],
      },
    ],
    run: async (input, o) => {
      if (!input) throw new Error("أدخل نصاً أولاً");
      const algos = o.algo === "ALL" ? ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] : [String(o.algo)];
      const lines: string[] = [];
      for (const a of algos) {
        lines.push(`${a}:\n${toHex(await crypto.subtle.digest(a, enc.encode(input)))}`);
      }
      return lines.join("\n\n");
    },
  },
  "text-encrypt": {
    placeholder: "اكتب النص السري أو الصق النص المشفّر...",
    options: [
      {
        key: "mode",
        label: "العملية",
        type: "select",
        default: "encrypt",
        options: [
          { value: "encrypt", label: "تشفير" },
          { value: "decrypt", label: "فك التشفير" },
        ],
      },
      { key: "password", label: "كلمة السر", type: "password", default: "", placeholder: "كلمة سر قوية" },
    ],
    run: async (input, o) => {
      const password = String(o.password || "");
      if (!input.trim()) throw new Error("أدخل نصاً أولاً");
      if (password.length < 4) throw new Error("أدخل كلمة سر من 4 أحرف على الأقل");
      if (o.mode === "encrypt") {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveKey(password, salt);
        const ct = new Uint8Array(
          await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(input)),
        );
        const payload = new Uint8Array(salt.length + iv.length + ct.length);
        payload.set(salt);
        payload.set(iv, salt.length);
        payload.set(ct, salt.length + iv.length);
        return b64(payload);
      }
      try {
        const raw = unb64(input.trim().replace(/\s/g, ""));
        const salt = raw.slice(0, 16);
        const iv = raw.slice(16, 28);
        const key = await deriveKey(password, salt);
        const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, raw.slice(28));
        return new TextDecoder().decode(pt);
      } catch {
        throw new Error("تعذّر فك التشفير: كلمة السر خاطئة أو النص غير صالح.");
      }
    },
  },
  "lorem-ipsum": {
    placeholder: "عدد الفقرات المراد توليدها (مثال: 5)",
    options: [
      {
        key: "count",
        label: "عدد الفقرات",
        type: "number",
        default: 3,
        min: 1,
        max: 20,
      },
    ],
    run: (_input, o) => {
      const count = Math.min(20, Math.max(1, Number(o.count) || 3));
      const words = [
        "العربية", "للنصوص", "تجريبية", "مجانية", "بسرعة", "وسهولة", "وأمان", "منصة", "أدوات",
        "تساعدك", "على", "إنجاز", "أعمالك", "اليومية", "بدون", "تسجيل", "بالكامل", "داخل",
        "متصفحك", "معالجة", "فورية", "خصوصية", "أولاً", "واجهة", "عربية", "سهلة", "تصميم",
        "بسيط", "مريح", "أداء", "عالٍ", "مجتمع", "نبني", "المنصة", "ملاحظات", "مستخدمينا",
      ];
      const makeSentence = () => {
        const len = 8 + Math.floor(Math.random() * 10);
        const parts: string[] = [];
        for (let i = 0; i < len; i++) parts.push(words[Math.floor(Math.random() * words.length)]);
        const s = parts.join(" ");
        return s.charAt(0).toUpperCase() + s.slice(1) + ".";
      };
      const makeParagraph = () => {
        const sentences = 3 + Math.floor(Math.random() * 4);
        return Array.from({ length: sentences }, makeSentence).join(" ");
      };
      return Array.from({ length: count }, makeParagraph).join("\n\n");
    },
  },
  "remove-duplicate-lines": {
    placeholder: "الصق الأسطر هنا لإزالة المكرر...",
    options: [
      {
        key: "mode",
        label: "نوع المعالجة",
        type: "select",
        default: "unique",
        options: [
          { value: "unique", label: "إزالة المكرر (إبقاء الأول)" },
          { value: "duplicates", label: "إظهار المكرر فقط" },
          { value: "count", label: "عدّ التكرارات لكل سطر" },
        ],
      },
      {
        key: "case",
        label: "حساسية حالة الأحرف",
        type: "select",
        default: "no",
        options: [
          { value: "no", label: "حساس (مطابقة تامة)" },
          { value: "yes", label: "غير حساس" },
        ],
      },
    ],
    run: (input, o) => {
      if (!input.trim()) throw new Error("أدخل أسطراً أولاً");
      const insensitive = o.case === "yes";
      const lines = input.split("\n");
      const seen = new Map<string, { line: string; count: number }>();
      for (const raw of lines) {
        const key = insensitive ? raw.toLowerCase() : raw;
        const existing = seen.get(key);
        if (existing) existing.count += 1;
        else seen.set(key, { line: raw, count: 1 });
      }
      if (o.mode === "count") {
        return Array.from(seen.values())
          .map((v) => `${v.line} — ${v.count}×`)
          .join("\n");
      }
      if (o.mode === "duplicates") {
        return Array.from(seen.values())
          .filter((v) => v.count > 1)
          .map((v) => v.line)
          .join("\n");
      }
      return Array.from(seen.values()).map((v) => v.line).join("\n");
    },
  },
  "slug-generator": {
    placeholder: "اكتب عنوان المقال هنا لتحويله إلى رابط لطيف...",
    options: [
      {
        key: "separator",
        label: "الفاصل",
        type: "select",
        default: "-",
        options: [
          { value: "-", label: "شرطة (-)" },
          { value: "_", label: "شرطة سفلية (_)" },
        ],
      },
      {
        key: "translit",
        label: "الحروف العربية",
        type: "select",
        default: "keep",
        options: [
          { value: "keep", label: "إبقاؤها كما هي (Unicode)" },
          { value: "latin", label: "تحويلها إلى حروف لاتينية" },
        ],
      },
      {
        key: "case",
        label: "حالة الأحرف",
        type: "select",
        default: "lower",
        options: [
          { value: "lower", label: "أحرف صغيرة" },
          { value: "keep", label: "كما هي" },
        ],
      },
      {
        key: "perLine",
        label: "معالجة كل سطر على حدة",
        type: "select",
        default: "yes",
        options: [
          { value: "yes", label: "نعم" },
          { value: "no", label: "لا (سطر واحد)" },
        ],
      },
    ],
    run: (input, o) => {
      if (!input.trim()) throw new Error("أدخل نصاً أولاً");
      const map: Record<string, string> = {
        ا: "a", أ: "a", إ: "i", آ: "a", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h",
        خ: "kh", د: "d", ذ: "dh", ر: "r", ز: "z", س: "s", ش: "sh", ص: "s", ض: "d",
        ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m",
        ن: "n", ه: "h", و: "w", ي: "y", ى: "a", ة: "h", ء: "", ؤ: "o", ئ: "e",
        "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
        "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
      };
      const sep = String(o.separator || "-");
      const slugify = (line: string) => {
        let s = line.normalize("NFKD").replace(/[\u064B-\u0652\u0670]/g, "");
        if (o.translit === "latin") {
          s = s.replace(/[\u0600-\u06FF]/g, (c) => (c in map ? map[c] : " "));
        }
        s = s.replace(/[^\p{L}\p{N}]+/gu, sep);
        s = s.replace(new RegExp(`\\${sep}{2,}`, "g"), sep);
        s = s.replace(new RegExp(`^\\${sep}+|\\${sep}+$`, "g"), "");
        return o.case === "lower" ? s.toLowerCase() : s;
      };
      if (o.perLine === "no") return slugify(input.replace(/\s+/g, " "));
      return input
        .split("\n")
        .filter((l) => l.trim())
        .map(slugify)
        .join("\n");
    },
  },
  "jwt-decoder": {
    placeholder: "الصق رمز JWT هنا (eyJhbGci...)",
    outputExt: "json",
    options: [],
    run: (input) => {
      const raw = input.trim();
      if (!raw) throw new Error("أدخل رمز JWT أولاً");
      const parts = raw.split(".");
      if (parts.length < 2) throw new Error("صيغة JWT غير صالحة: يجب أن يحتوي على 3 أجزاء مفصولة بنقاط");
      const decodeB64 = (s: string) => {
        const padded = s.replace(/-/g, "+").replace(/_/g, "/");
        const pad = padded.length % 4 === 0 ? padded : padded + "=".repeat(4 - (padded.length % 4));
        try {
          return new TextDecoder().decode(unb64(pad));
        } catch {
          throw new Error("تعذّر فك ترميز جزء من الرمز");
        }
      };
      const header = JSON.parse(decodeB64(parts[0]));
      const payload = JSON.parse(decodeB64(parts[1]));
      const result: Record<string, unknown> = { header, payload };
      if (parts[2]) result.signature = parts[2];
      if (typeof payload.exp === "number") {
        const exp = new Date(payload.exp * 1000);
        result.expiry = exp.toISOString();
        result.expired = Date.now() > payload.exp * 1000;
      }
      if (typeof payload.iat === "number") {
        result.issuedAt = new Date(payload.iat * 1000).toISOString();
      }
      if (typeof payload.nbf === "number") {
        result.notBefore = new Date(payload.nbf * 1000).toISOString();
      }
      return JSON.stringify(result, null, 2);
    },
  },
  "link-checker": {
    placeholder: "https://example.com/page",
    options: [],
    run: (input) => {
      const raw = input.trim();
      if (!raw) throw new Error("أدخل رابطاً أولاً");
      let url: URL;
      try {
        url = new URL(raw.includes("://") ? raw : `https://${raw}`);
      } catch {
        throw new Error("الرابط غير صالح");
      }
      const shorteners = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "cutt.ly", "is.gd"];
      const riskyTlds = [".zip", ".mov", ".tk", ".gq", ".ml", ".cf", ".top", ".xyz"];
      const notes: string[] = [];
      let score = 100;
      if (url.protocol !== "https:") {
        score -= 35;
        notes.push("✗ الاتصال غير مشفّر (HTTP بدلاً من HTTPS)");
      } else notes.push("✓ الاتصال مشفّر عبر HTTPS");
      if (/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname)) {
        score -= 25;
        notes.push("✗ الرابط يستخدم عنوان IP مباشر بدل اسم نطاق");
      }
      if (shorteners.includes(url.hostname.replace(/^www\./, ""))) {
        score -= 20;
        notes.push("⚠ رابط مختصر: الوجهة النهائية غير معروفة");
      }
      if (riskyTlds.some((t) => url.hostname.endsWith(t))) {
        score -= 20;
        notes.push("⚠ امتداد نطاق يُستخدم كثيراً في الروابط المشبوهة");
      }
      if (url.hostname.startsWith("xn--")) {
        score -= 20;
        notes.push("⚠ اسم نطاق مُرمّز (punycode) قد يحاكي موقعاً معروفاً");
      }
      if (url.hostname.split(".").length > 4) {
        score -= 10;
        notes.push("⚠ عدد كبير من النطاقات الفرعية");
      }
      if (raw.length > 120) {
        score -= 10;
        notes.push("⚠ الرابط طويل جداً");
      }
      if (/@/.test(raw.split("?")[0])) {
        score -= 20;
        notes.push("✗ الرابط يحتوي على رمز @ قد يخفي الوجهة الحقيقية");
      }
      if (/(login|verify|account|secure|update|bank|wallet)/i.test(url.href)) {
        score -= 10;
        notes.push("⚠ كلمات شائعة في صفحات التصيّد الاحتيالي");
      }
      score = Math.max(0, Math.min(100, score));
      const verdict = score >= 80 ? "آمن على الأرجح" : score >= 55 ? "توخَّ الحذر" : "مشبوه — لا يُنصح بفتحه";
      return [
        `النطاق: ${url.hostname}`,
        `البروتوكول: ${url.protocol.replace(":", "")}`,
        `المسار: ${url.pathname}${url.search}`,
        `درجة الأمان: ${score}/100`,
        `التقييم: ${verdict}`,
        "",
        "تفاصيل الفحص:",
        ...notes,
        "",
        "ملاحظة: الفحص تحليلي محلي لبنية الرابط ولا يفتح الموقع.",
      ].join("\n");
    },
  },
  "sort-lines": {
    placeholder: "الصق قائمة الأسطر هنا...",
    options: [
      { key: "mode", label: "نوع الترتيب", type: "select", default: "alpha", options: [{ value: "alpha", label: "أبجدي" }, { value: "numeric", label: "رقمي" }] },
      { key: "direction", label: "الاتجاه", type: "select", default: "asc", options: [{ value: "asc", label: "تصاعدي" }, { value: "desc", label: "تنازلي" }] },
      { key: "empty", label: "حذف الأسطر الفارغة", type: "select", default: "yes", options: [{ value: "yes", label: "نعم" }, { value: "no", label: "لا" }] },
    ],
    run: (input, o) => {
      let lines = input.split("\n");
      if (o.empty === "yes") lines = lines.filter((line) => line.trim());
      const sorted = lines.sort((a, b) =>
        o.mode === "numeric" ? Number(a) - Number(b) : a.localeCompare(b, "ar", { sensitivity: "base" }),
      );
      if (o.direction === "desc") sorted.reverse();
      return sorted.join("\n");
    },
  },
  "text-repeater": {
    placeholder: "اكتب النص المراد تكراره...",
    options: [
      { key: "count", label: "عدد مرات التكرار", type: "number", default: 3, min: 1, max: 500 },
      { key: "separator", label: "الفاصل", type: "select", default: "newline", options: [{ value: "newline", label: "سطر جديد" }, { value: "space", label: "مسافة" }, { value: "comma", label: "فاصلة" }] },
    ],
    run: (input, o) => {
      if (!input) throw new Error("أدخل نصاً أولاً");
      const sep = o.separator === "space" ? " " : o.separator === "comma" ? ", " : "\n";
      return Array.from({ length: Math.min(500, Math.max(1, Number(o.count) || 1)) }, () => input).join(sep);
    },
  },
  "json-to-csv": {
    placeholder: "[{\"name\":\"Sara\",\"age\":28},{\"name\":\"Ahmed\",\"age\":34}]",
    outputExt: "csv",
    options: [],
    run: (input) => {
      if (!input.trim()) throw new Error("أدخل JSON أولاً");
      const data = JSON.parse(input);
      const rows = Array.isArray(data) ? data : [data];
      if (!rows.every((row) => row && typeof row === "object" && !Array.isArray(row))) {
        throw new Error("يجب أن يكون JSON كائناً أو مصفوفة كائنات");
      }
      const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row as Record<string, unknown>))));
      const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      return [headers.map(esc).join(","), ...rows.map((row) => headers.map((h) => esc((row as Record<string, unknown>)[h])).join(","))].join("\n");
    },
  },
  "file-size-converter": {
    placeholder: "اكتب الحجم (مثال: 15)",
    options: [
      { key: "from", label: "من", type: "select", default: "MB", options: ["B", "KB", "MB", "GB", "TB"].map((u) => ({ value: u, label: u })) },
      { key: "to", label: "إلى", type: "select", default: "KB", options: ["B", "KB", "MB", "GB", "TB"].map((u) => ({ value: u, label: u })) },
    ],
    run: (input, o) => {
      const units = ["B", "KB", "MB", "GB", "TB"];
      const value = Number(input);
      if (!Number.isFinite(value)) throw new Error("أدخل حجماً صالحاً");
      const bytes = value * 1024 ** units.indexOf(String(o.from));
      return `${value} ${o.from} = ${(bytes / 1024 ** units.indexOf(String(o.to))).toLocaleString("en-US", { maximumFractionDigits: 6 })} ${o.to}`;
    },
  },
  "timestamp-converter": {
    placeholder: "اكتب Unix timestamp أو تاريخ ISO (اتركه فارغاً للوقت الحالي)",
    options: [],
    run: (input) => {
      const raw = input.trim();
      const date = !raw ? new Date() : /^\d+$/.test(raw) ? new Date(Number(raw) * (raw.length <= 10 ? 1000 : 1)) : new Date(raw);
      if (Number.isNaN(date.getTime())) throw new Error("أدخل تاريخاً أو timestamp صالحاً");
      return [`ISO: ${date.toISOString()}`, `Unix seconds: ${Math.floor(date.getTime() / 1000)}`, `Unix milliseconds: ${date.getTime()}`, `Local: ${date.toLocaleString("ar-EG")}`].join("\n");
    },
  },
  "length-converter": {
    placeholder: "القيمة",
    options: [
      { key: "from", label: "من", type: "select", default: "m", options: Object.entries(UNITS.length.units).map(([value, u]) => ({ value, label: u.label })) },
      { key: "to", label: "إلى", type: "select", default: "km", options: Object.entries(UNITS.length.units).map(([value, u]) => ({ value, label: u.label })) },
    ],
    run: (input, o) => {
      const value = Number(input);
      if (!Number.isFinite(value)) throw new Error("أدخل قيمة رقمية صالحة");
      return `${value} ${UNITS.length.units[String(o.from)].label} = ${convertUnit("length", String(o.from), String(o.to), value).toLocaleString("en-US", { maximumFractionDigits: 8 })} ${UNITS.length.units[String(o.to)].label}`;
    },
  },
  "weight-converter": {
    placeholder: "القيمة",
    options: [
      { key: "from", label: "من", type: "select", default: "kg", options: Object.entries(UNITS.weight.units).map(([value, u]) => ({ value, label: u.label })) },
      { key: "to", label: "إلى", type: "select", default: "lb", options: Object.entries(UNITS.weight.units).map(([value, u]) => ({ value, label: u.label })) },
    ],
    run: (input, o) => {
      const value = Number(input);
      if (!Number.isFinite(value)) throw new Error("أدخل قيمة رقمية صالحة");
      return `${value} ${UNITS.weight.units[String(o.from)].label} = ${convertUnit("weight", String(o.from), String(o.to), value).toLocaleString("en-US", { maximumFractionDigits: 8 })} ${UNITS.weight.units[String(o.to)].label}`;
    },
  },
  "temperature-converter": {
    placeholder: "القيمة",
    options: [
      { key: "from", label: "من", type: "select", default: "C", options: [{ value: "C", label: "Celsius" }, { value: "F", label: "Fahrenheit" }, { value: "K", label: "Kelvin" }] },
      { key: "to", label: "إلى", type: "select", default: "F", options: [{ value: "C", label: "Celsius" }, { value: "F", label: "Fahrenheit" }, { value: "K", label: "Kelvin" }] },
    ],
    run: (input, o) => {
      const value = Number(input);
      if (!Number.isFinite(value)) throw new Error("أدخل قيمة رقمية صالحة");
      return `${value}° ${o.from} = ${convertUnit("temp", String(o.from), String(o.to), value).toLocaleString("en-US", { maximumFractionDigits: 4 })}° ${o.to}`;
    },
  },
  "random-picker": {
    placeholder: "أحمد\nسارة\nمحمد\nنورة",
    options: [{ key: "count", label: "عدد الاختيارات", type: "number", default: 1, min: 1, max: 50 }],
    run: (input, o) => {
      const items = input.split("\n").map((x) => x.trim()).filter(Boolean);
      if (!items.length) throw new Error("أدخل عنصراً واحداً على الأقل");
      const count = Math.min(items.length, Math.max(1, Number(o.count) || 1));
      return items.sort(() => crypto.getRandomValues(new Uint32Array(1))[0] - 2 ** 31).slice(0, count).join("\n");
    },
  },
};
