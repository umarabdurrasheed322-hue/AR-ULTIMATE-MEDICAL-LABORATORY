import type { MetadataRoute } from "next";
import { siteConfig, nav } from "@/config/site";
import { getCatalogue, getServices } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cat = await getCatalogue(), svc = await getServices();
  const paths = [...nav.map((n) => n.href), "/appointments", "/promotion", "/privacy", ...svc.map((s) => `/services/${s.slug}`), ...cat.flatMap((c) => c.tests.map((t) => `/tests/${t.slug}`))];
  return paths.map((p) => ({ url: `${siteConfig.url}${p === "/" ? "" : p}`, lastModified: new Date() }));
}
