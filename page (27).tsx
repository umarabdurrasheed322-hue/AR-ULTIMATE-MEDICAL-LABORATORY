import Link from "next/link";
import Campaign from "@/components/Campaign";
import PageHero from "@/components/PageHero";
import { getCampaign, loadSite } from "@/lib/content";
import { meta } from "@/lib/seo";
export const metadata = meta("Current promotion", "Current promotion at AR Ultimate Medical Laboratory, Ikeja, Lagos.", "/promotion");
export default async function Promotion() {
  await loadSite(); const c = await getCampaign();
  if (!c) return <PageHero eyebrow="Promotions" title="No promotion right now." lead="Please check back soon, or browse our screening packages."><Link href="/packages" className="btn btn-green fade-in mt-6">Screening packages</Link></PageHero>;
  return <Campaign />;
}
