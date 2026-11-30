import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
export const meta = (title: string, description: string, path = ""): Metadata => ({
  title, description, alternates: { canonical: path || "/" },
  openGraph: { title: `${title} | ${siteConfig.name}`, description, url: path || "/", siteName: siteConfig.name, locale: "en_NG", type: "website" },
});
