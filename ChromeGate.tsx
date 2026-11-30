"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
/** Public header/footer wrap every page except the admin dashboard, which has its own shell. */
export default function ChromeGate({ top, bottom, children }: { top: ReactNode; bottom: ReactNode; children: ReactNode }) {
  if (usePathname().startsWith("/admin")) return <>{children}</>;
  return <>{top}<main id="main">{children}</main>{bottom}</>;
}
