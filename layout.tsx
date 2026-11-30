import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileDock from "@/components/MobileDock";
import FxBoot from "@/components/FxBoot";
import ChromeGate from "@/components/ChromeGate";
import { siteConfig, waLink, telLink, phoneDisplay } from "@/config/site";
import { loadSite } from "@/lib/content";
export const dynamic = "force-dynamic"; // content is edited in /admin and must show immediately
export async function generateMetadata(): Promise<Metadata> {
  await loadSite();
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: `${siteConfig.name} | Ikeja, Lagos`, template: `%s | ${siteConfig.name}` }, description: siteConfig.description,
    robots: siteConfig.placeholderMode ? { index: false, follow: false } : undefined, openGraph: { siteName: siteConfig.name, locale: "en_NG", type: "website" },
  };
}
export const viewport: Viewport = { themeColor: "#0a2248" }; // keep in sync with --color-navy
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await loadSite();
  const top = (<>
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-3">Skip to content</a>
    {siteConfig.placeholderMode && siteConfig.previewNotice && <div role="note" className="bg-gold-soft px-4 py-1.5 text-center text-xs font-medium text-navy">{siteConfig.previewNotice}</div>}
    <Header phoneText={phoneDisplay()} tel={telLink()} wa={waLink("Hello, I would like to make an enquiry.")} />
  </>);
  return (
    <html lang="en-NG">
      <body>
        <ChromeGate top={top} bottom={<><MobileDock /><Footer /></>}>{children}</ChromeGate>
        <Script src="/fx.js" strategy="afterInteractive" /><Script src="/catalogue.js" strategy="afterInteractive" /><FxBoot />
      </body>
    </html>
  );
}
