import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { loadSite } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function robots(): Promise<MetadataRoute.Robots> {
  await loadSite(); // placeholderMode is controlled in Admin > Website content ("Website is live")
  return { rules: siteConfig.placeholderMode ? { userAgent: "*", disallow: "/" } : { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: `${siteConfig.url}/sitemap.xml` };
}
