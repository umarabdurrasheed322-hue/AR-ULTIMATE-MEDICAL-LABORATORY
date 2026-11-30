import RequestForm from "@/components/RequestForm";
import PageHero from "@/components/PageHero";
import { siteConfig, telLink, waLink, phoneDisplay, waDisplay } from "@/config/site";
import { loadSite, getCatalogue, getPackages } from "@/lib/content";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import { PhoneIcon, WhatsAppIcon } from "@/components/Icons";
export const metadata = meta("Request an appointment", "Send an appointment request to AR Ultimate Medical Laboratory by WhatsApp, or call the laboratory.", "/appointments");
const how = ["Fill in the short form (or just call us).", "WhatsApp opens with your message ready. Press send.", "The laboratory replies to agree a time. Payment is made at the laboratory."];
export default async function Appointments({ searchParams }: { searchParams: Promise<{ test?: string }> }) {
  await loadSite(); const sp = await searchParams; const [cat, pk] = await Promise.all([getCatalogue(), getPackages()]);
  const options = [...pk.map((p) => p.name), ...cat.flatMap((c) => c.tests.map((t) => t.name))];
  return (<>
    <PageHero eyebrow="Appointments" title="Request your appointment." accent="appointment" lead="This sends a request to the laboratory on WhatsApp. It is not a confirmed booking: the laboratory confirms by replying or calling you." image="checkup" />
    <section className="wrap grid gap-10 py-14 lg:grid-cols-[.85fr_1.15fr]">
      <aside className="stack-a h-fit" {...rv()}>
        <h2 className="text-2xl !text-white">How it works</h2>
        <ol className="mt-5 space-y-4">{how.map((t, i) => <li key={t} className="flex items-center gap-4"><span className="num">0{i + 1}</span><span className="text-white/90">{t}</span></li>)}</ol>
        <div className="mt-7 border-t border-gold/40 pt-5 text-white"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-gold">Prefer to talk?</p>
          <a href={telLink()} className="mt-3 flex items-center gap-2 hover:text-mint"><PhoneIcon />{phoneDisplay()}</a><a href={waLink("Hello, I would like to make an enquiry.")} className="mt-2 flex items-center gap-2 hover:text-mint"><WhatsAppIcon />{waDisplay()}</a></div>
      </aside>
      <div {...rv(1)}><RequestForm mode="appointment" whatsapp={siteConfig.whatsapp} options={options} defaultService={(sp.test ?? "").slice(0, 120)} /></div>
    </section>
  </>);
}
