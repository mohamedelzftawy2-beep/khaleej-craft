import {
  FileText,
  Image as ImageIcon,
  Type,
  Code2,
  Repeat,
  ShieldCheck,
  QrCode,
  KeyRound,
  Combine,
  Scissors,
  FileImage,
  FileArchive,
  Hash,
  ArrowLeftRight,
  Calculator,
  Palette,
  Crop,
  Minimize2,
  Braces,
  Binary,
  Link2,
  Fingerprint,
  Eye,
  LockKeyhole,
  Table,
  Clock,
  type LucideIcon,
} from "lucide-react";

export type CategorySlug = "pdf" | "image" | "text" | "developer" | "convert" | "security";

export interface Tool {
  slug: string;
  title: string;
  description: string;
  category: CategorySlug;
  icon: LucideIcon;
  tone: string;
  popular?: boolean;
  needsUpload?: boolean;
}

export interface Category {
  slug: CategorySlug;
  path: string;
  title: string;
  short: string;
  description: string;
  icon: LucideIcon;
  tone: string;
}

export const categories: Category[] = [
  {
    slug: "pdf",
    path: "/pdf-tools",
    title: "أدوات PDF",
    short: "PDF",
    description: "دمج وتقسيم وضغط وتحويل ملفات PDF بسرعة وأمان داخل المتصفح.",
    icon: FileText,
    tone: "text-destructive",
  },
  {
    slug: "image",
    path: "/image-tools",
    title: "أدوات الصور",
    short: "الصور",
    description: "تحرير وضغط وقص وتحويل الصور مع الحفاظ على أعلى جودة ممكنة.",
    icon: ImageIcon,
    tone: "text-accent",
  },
  {
    slug: "text",
    path: "/text-tools",
    title: "أدوات النصوص",
    short: "النصوص",
    description: "معالجة النصوص العربية والإنجليزية وتحويلها وعدّها وتنسيقها.",
    icon: Type,
    tone: "text-warning",
  },
  {
    slug: "developer",
    path: "/developer-tools",
    title: "أدوات المطورين",
    short: "المطورين",
    description: "أدوات يومية للمبرمجين: JSON و Base64 والتشفير والتنسيق.",
    icon: Code2,
    tone: "text-success",
  },
  {
    slug: "convert",
    path: "/convert-tools",
    title: "أدوات التحويل",
    short: "التحويل",
    description: "حوّل بين الصيغ والوحدات والعملات بخطوة واحدة بسيطة.",
    icon: Repeat,
    tone: "text-primary-glow",
  },
  {
    slug: "security",
    path: "/security-tools",
    title: "أدوات الأمان",
    short: "الأمان",
    description: "كلمات مرور قوية وفحص الروابط والتشفير وحماية الخصوصية.",
    icon: ShieldCheck,
    tone: "text-info",
  },
];

export const tools: Tool[] = [
  {
    slug: "qr-generator",
    title: "مولد QR Code",
    description: "أنشئ رمز QR احترافي لأي رابط أو نص بسرعة وسهولة.",
    category: "developer",
    icon: QrCode,
    tone: "text-success",
    popular: true,
  },
  {
    slug: "password-generator",
    title: "مولد كلمات المرور",
    description: "إنشاء كلمات مرور قوية وآمنة يصعب اختراقها.",
    category: "security",
    icon: KeyRound,
    tone: "text-primary-glow",
    popular: true,
  },
  {
    slug: "merge-pdf",
    title: "دمج ملفات PDF",
    description: "ادمج عدة ملفات PDF في ملف واحد مرتب.",
    category: "pdf",
    icon: Combine,
    tone: "text-destructive",
    popular: true,
    needsUpload: true,
  },
  {
    slug: "split-pdf",
    title: "تقسيم PDF",
    description: "قسّم ملف PDF إلى ملفات متعددة حسب الصفحات.",
    category: "pdf",
    icon: Scissors,
    tone: "text-warning",
    popular: true,
    needsUpload: true,
  },
  {
    slug: "image-to-pdf",
    title: "تحويل الصور إلى PDF",
    description: "حوّل مجموعة صور إلى ملف PDF واحد منسق.",
    category: "convert",
    icon: FileImage,
    tone: "text-accent",
    popular: true,
    needsUpload: true,
  },
  {
    slug: "compress-pdf",
    title: "ضغط PDF",
    description: "قلّل حجم ملفات PDF مع الحفاظ على الجودة.",
    category: "pdf",
    icon: FileArchive,
    tone: "text-success",
    popular: true,
    needsUpload: true,
  },
  {
    slug: "word-counter",
    title: "عداد الكلمات",
    description: "احسب عدد الكلمات والحروف والجمل في نصك.",
    category: "text",
    icon: Hash,
    tone: "text-warning",
    popular: true,
  },
  {
    slug: "text-case",
    title: "محول النصوص",
    description: "حوّل النصوص بين الصيغ المختلفة بضغطة واحدة.",
    category: "text",
    icon: ArrowLeftRight,
    tone: "text-info",
    popular: true,
  },
  {
    slug: "calculator",
    title: "حاسبة متقدمة",
    description: "آلة حاسبة بسيطة ومتقدمة للعمليات اليومية.",
    category: "convert",
    icon: Calculator,
    tone: "text-primary-glow",
    popular: true,
  },
  {
    slug: "color-picker",
    title: "منتقي الألوان",
    description: "اختر الألوان واعرف أكوادها بصيغ متعددة.",
    category: "image",
    icon: Palette,
    tone: "text-pink",
    popular: true,
  },
  {
    slug: "image-crop",
    title: "قص الصور",
    description: "قص الصور بأبعاد دقيقة أو نسب جاهزة.",
    category: "image",
    icon: Crop,
    tone: "text-accent",
    needsUpload: true,
  },
  {
    slug: "image-compress",
    title: "ضغط الصور",
    description: "صغّر حجم الصور دون فقدان ملحوظ للجودة.",
    category: "image",
    icon: Minimize2,
    tone: "text-success",
    needsUpload: true,
  },
  {
    slug: "json-formatter",
    title: "منسق JSON",
    description: "تنسيق وفحص صحة بيانات JSON بشكل فوري.",
    category: "developer",
    icon: Braces,
    tone: "text-warning",
  },
  {
    slug: "base64",
    title: "تشفير Base64",
    description: "تحويل النصوص والملفات من وإلى Base64.",
    category: "developer",
    icon: Binary,
    tone: "text-info",
  },
  {
    slug: "url-encoder",
    title: "ترميز الروابط",
    description: "ترميز وفك ترميز الروابط بشكل صحيح.",
    category: "developer",
    icon: Link2,
    tone: "text-accent",
  },
  {
    slug: "hash-generator",
    title: "مولد التجزئة Hash",
    description: "أنشئ بصمات MD5 و SHA للنصوص والملفات.",
    category: "security",
    icon: Fingerprint,
    tone: "text-primary-glow",
  },
  {
    slug: "link-checker",
    title: "فاحص الروابط",
    description: "تحقق من أمان الروابط قبل فتحها.",
    category: "security",
    icon: Eye,
    tone: "text-info",
  },
  {
    slug: "text-encrypt",
    title: "تشفير النصوص",
    description: "شفّر نصوصك برمز سري ولا تشاركها إلا بأمان.",
    category: "security",
    icon: LockKeyhole,
    tone: "text-success",
  },
  {
    slug: "csv-to-json",
    title: "تحويل CSV إلى JSON",
    description: "حوّل جداول البيانات إلى JSON منظم.",
    category: "convert",
    icon: Table,
    tone: "text-warning",
  },
  {
    slug: "unit-converter",
    title: "محول الوحدات",
    description: "حوّل بين وحدات الطول والوزن والحرارة والوقت.",
    category: "convert",
    icon: Clock,
    tone: "text-pink",
  },
  {
    slug: "text-cleaner",
    title: "منظف النصوص",
    description: "إزالة التشكيل والمسافات الزائدة والرموز غير المرغوبة.",
    category: "text",
    icon: Type,
    tone: "text-info",
  },
];

export const getCategory = (slug: CategorySlug) => categories.find((c) => c.slug === slug)!;
export const getTool = (slug: string) => tools.find((t) => t.slug === slug);
export const toolsByCategory = (slug: CategorySlug) => tools.filter((t) => t.category === slug);
export const popularTools = tools.filter((t) => t.popular);
