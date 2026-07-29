import { useEffect, type ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { startErrorTracking } from "@/lib/usage-stats";

export function SiteLayout({ children }: { children: ReactNode }) {
  useEffect(() => {
    startErrorTracking();
  }, []);

  return (
    <div dir="rtl" className="relative flex min-h-dvh flex-col overflow-x-hidden">
      <a
        href="#main-content"
        className="btn-hero sr-only rounded-2xl px-5 py-3 text-sm font-bold focus:not-sr-only focus:absolute focus:top-4 focus:right-4 focus:z-[100]"
      >
        تخطَّ إلى المحتوى الرئيسي
      </a>
      <div className="hero-bg pointer-events-none absolute inset-x-0 top-0 h-[720px]" aria-hidden />
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="relative flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
