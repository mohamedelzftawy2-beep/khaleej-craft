import { useEffect, type ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { startErrorTracking } from "@/lib/usage-stats";

export function SiteLayout({ children }: { children: ReactNode }) {
  useEffect(() => {
    startErrorTracking();
  }, []);

  return (
    <div dir="rtl" className="relative min-h-screen overflow-x-hidden">
      <div className="hero-bg pointer-events-none absolute inset-x-0 top-0 h-[720px]" aria-hidden />
      <SiteHeader />
      <main className="relative">{children}</main>
      <SiteFooter />
    </div>
  );
}
