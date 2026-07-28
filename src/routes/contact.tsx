import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "اتصل بنا — EasyTools" },
      {
        name: "description",
        content: "تواصل مع فريق EasyTools لأي استفسار أو اقتراح أو الإبلاغ عن مشكلة في الأدوات.",
      },
      { property: "og:title", content: "اتصل بنا — EasyTools" },
      { property: "og:description", content: "نسعد بتواصلك معنا في أي وقت." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const info = [
  { icon: Mail, title: "البريد الإلكتروني", text: "support@easytools.app" },
  { icon: Clock, title: "أوقات الرد", text: "خلال 24 ساعة طوال أيام الأسبوع" },
  { icon: MapPin, title: "الموقع", text: "نعمل عن بُعد من العالم العربي" },
];

const field =
  "w-full rounded-2xl border border-border bg-[var(--surface-2)]/50 px-4 py-3 text-sm outline-none transition-all duration-300 placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40";

function ContactPage() {
  const [sending, setSending] = useState(false);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "اتصل بنا" }]} />
        <h1 className="text-3xl font-extrabold sm:text-4xl">اتصل بنا</h1>
        <p className="mt-3 mb-8 max-w-2xl text-sm leading-8 text-muted-foreground">
          لديك سؤال أو اقتراح؟ يسعدنا سماع رأيك ونرد على كل الرسائل.
        </p>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <form
            className="glass space-y-4 rounded-3xl p-8"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              setSending(true);
              setTimeout(() => {
                setSending(false);
                form.reset();
                toast.success("تم إرسال رسالتك بنجاح، سنتواصل معك قريباً");
              }, 700);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-2 block text-xs font-bold">
                  الاسم
                </label>
                <input id="name" required placeholder="اسمك الكامل" className={field} />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-xs font-bold">
                  البريد الإلكتروني
                </label>
                <input id="email" type="email" required placeholder="name@email.com" className={field} />
              </div>
            </div>
            <div>
              <label htmlFor="subject" className="mb-2 block text-xs font-bold">
                الموضوع
              </label>
              <input id="subject" required placeholder="موضوع الرسالة" className={field} />
            </div>
            <div>
              <label htmlFor="message" className="mb-2 block text-xs font-bold">
                الرسالة
              </label>
              <textarea id="message" required rows={6} placeholder="اكتب رسالتك هنا..." className={field} />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="btn-hero inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold disabled:opacity-60"
            >
              <Send className="size-4" />
              {sending ? "جارٍ الإرسال..." : "إرسال الرسالة"}
            </button>
          </form>

          <div className="space-y-4">
            {info.map((i) => (
              <article key={i.title} className="surface-card rounded-2xl p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-[var(--surface-2)]/80 text-accent">
                  <i.icon className="size-5" />
                </span>
                <h2 className="mt-4 text-sm font-bold">{i.title}</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">{i.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
