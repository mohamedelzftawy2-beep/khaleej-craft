import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "سياسة الخصوصية — EasyTools" },
      {
        name: "description",
        content: "سياسة الخصوصية في EasyTools: كيف نتعامل مع بياناتك وملفاتك ولماذا لا نحتفظ بها.",
      },
      { property: "og:title", content: "سياسة الخصوصية — EasyTools" },
      { property: "og:description", content: "خصوصيتك أولوية: لا نرفع ملفاتك ولا نبيع بياناتك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

const sections = [
  {
    title: "البيانات التي نجمعها",
    body: "لا نطلب منك إنشاء حساب ولا نجمع بيانات شخصية. قد نستخدم إحصاءات مجهولة الهوية لقياس أداء الموقع وتحسين الأدوات فقط.",
  },
  {
    title: "الملفات والمحتوى",
    body: "تتم معالجة معظم الملفات والنصوص محلياً داخل متصفحك. لا نحتفظ بأي ملف بعد انتهاء العملية، ولا نستخدم محتواك لأي غرض آخر.",
  },
  {
    title: "ملفات تعريف الارتباط",
    body: "نستخدم عدداً محدوداً من ملفات تعريف الارتباط الضرورية لحفظ تفضيلاتك مثل إعدادات الأدوات، ويمكنك حذفها في أي وقت من متصفحك.",
  },
  {
    title: "خدمات الطرف الثالث",
    body: "قد نعتمد على مزودي استضافة وتحليلات يلتزمون بمعايير حماية البيانات. لا نبيع بياناتك أو نشاركها لأغراض تسويقية.",
  },
  {
    title: "حقوقك",
    body: "يحق لك طلب أي معلومة عن بياناتك أو حذفها. تواصل معنا عبر صفحة «اتصل بنا» وسنستجيب خلال 24 ساعة.",
  },
  {
    title: "تحديثات السياسة",
    body: "قد نحدّث هذه السياسة من وقت لآخر، وسننشر أي تغيير جوهري على هذه الصفحة مع تاريخ التحديث.",
  },
];

function PrivacyPage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "سياسة الخصوصية" }]} />
        <h1 className="text-3xl font-extrabold sm:text-4xl">سياسة الخصوصية</h1>
        <p className="mt-3 text-sm text-muted-foreground">آخر تحديث: يناير 2026</p>

        <div className="mt-8 space-y-4">
          {sections.map((s) => (
            <section key={s.title} className="glass rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg font-bold">{s.title}</h2>
              <p className="mt-3 text-sm leading-9 text-muted-foreground">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
