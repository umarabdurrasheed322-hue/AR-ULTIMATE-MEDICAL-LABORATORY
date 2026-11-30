import RequestForm from "@/components/RequestForm";
import PageHero from "@/components/PageHero";
import { siteConfig as s, waLink, telLink, phoneDisplay, waDisplay, mapsLink, directionsLink } from "@/config/site";
import { loadSite, getCatalogue } from "@/lib/content";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import { PhoneIcon, WhatsAppIcon, PinIcon, MailIcon, ClockIcon, ArrowIcon } from "@/components/Icons";
export const metadata = meta("Contact us", `Contact ${s.name} in ${s.area}, Lagos by telephone, WhatsApp or in person.`, "/contact");
const Row = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => (
  <div className="flex gap-4 border-b border-[var(--color-line)] py-5 last:border-0"><span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-gold-soft text-navy">{icon}</span><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-green">{label}</p><div className="mt-1 text-lg text-navy">{children}</div></div></div>
);
export default async function Contact() {
  await loadSite(); await getCatalogue();
  return (<>
    <PageHero eyebrow="Contact us" title="Talk to us, or visit." accent="visit" lead="Call, message on WhatsApp, or come to the laboratory in Ikeja." image="doctor" />
    <section className="wrap grid gap-10 py-14 lg:grid-cols-2">
      <div {...rv()}>
        <div className="panel px-6">
          <Row icon={<PhoneIcon />} label="Telephone"><a className="font-semibold hover:text-green" href={telLink()}>{phoneDisplay()}</a></Row>
          <Row icon={<WhatsAppIcon />} label="WhatsApp"><a className="font-semibold hover:text-green" href={waLink("Hello, I would like to make an enquiry.")}>{waDisplay()}</a></Row>
          <Row icon={<PinIcon />} label="Address">{s.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</Row>
          {s.email && <Row icon={<MailIcon />} label="Email"><a className="hover:text-green" href={`mailto:${s.email}`}>{s.email}</a></Row>}
          <Row icon={<ClockIcon />} label="Opening hours">{s.hours.length ? s.hours.map((h) => <span key={h.days} className="block">{h.days}: {h.time}</span>) : <span className="text-base text-slate-600">{s.hoursNote}</span>}</Row>
        </div>
        <div className="stack-a mt-6">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-gold">Find us</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-xl">{s.addressLines.join(" ")}</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row"><a href={directionsLink()} target="_blank" rel="noopener noreferrer" className="btn btn-green">Get directions <ArrowIcon /></a><a href={mapsLink()} target="_blank" rel="noopener noreferrer" className="btn btn-line-light">Open in Google Maps</a></div>
        </div>
      </div>
      <div {...rv(1)}><h2 className="mb-4 text-3xl">Send an enquiry</h2><RequestForm mode="contact" whatsapp={s.whatsapp} /></div>
    </section>
  </>);
}
