import CatalogueView from "@/components/CatalogueView";
import PageHero from "@/components/PageHero";
import { getCatalogue, loadSite } from "@/lib/content";
import { waLink } from "@/config/site";
import { meta } from "@/lib/seo";
import { WhatsAppIcon } from "@/components/Icons";
export const metadata = meta("Test catalogue", "Search the laboratory test catalogue and prices at AR Ultimate Medical Laboratory, Ikeja, Lagos.", "/tests");
export default async function Tests({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  await loadSite(); const sp = await searchParams; const categories = await getCatalogue();
  return (<>
    <PageHero eyebrow="Test catalogue" title="Find a test." accent="test" lead="Search by name or browse by category. Prices are confirmed by the laboratory; payment is made at the laboratory." image="blood-tubes" />
    <div className="wrap py-8"><CatalogueView categories={categories} initialCat={sp.category ?? ""} initialQ={(sp.q ?? "").slice(0, 80)} />
      <p className="mt-10 flex flex-wrap items-center justify-center gap-3 text-center text-slate-600">Test not listed? <a href={waLink("Hello, I would like to ask about a test that is not listed.")} className="btn btn-green"><WhatsAppIcon /> Ask us on WhatsApp</a></p></div>
  </>);
}
