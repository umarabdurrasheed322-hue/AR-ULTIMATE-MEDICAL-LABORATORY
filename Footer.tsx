import Link from "next/link";
import Logo from "./Logo";
import { PhoneIcon, WhatsAppIcon, PinIcon, MailIcon } from "./Icons";
import { siteConfig as s, nav, telLink, waLink, phoneDisplay, waDisplay, directionsLink } from "@/config/site";
import { getServices } from "@/lib/content";
export default async function Footer() {
  const services = await getServices();
  const h = "mb-4 text-xs font-extrabold uppercase tracking-[.18em] text-gold";
  return (
    <footer className="relative bg-navy-deep text-white">
      <div className="h-[3px] bg-gradient-to-r from-gold via-mint to-transparent" aria-hidden="true" />
      <div className="wrap grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/70">A physical medical laboratory in {s.area}, {s.location.split(",")[0]}. Laboratory tests, ultrasound services, general medical check-ups and specialist referrals.</p>
          <div className="mt-4 flex gap-4 text-sm">{Object.entries(s.social).filter(([, u]) => u).map(([k, u]) => <a key={k} href={u} target="_blank" rel="noopener noreferrer" className="capitalize underline">{k}</a>)}</div>
        </div>
        <nav aria-label="Footer"><p className={h}>Explore</p><ul className="space-y-2.5 text-sm text-white/80">{[...nav, { href: "/privacy", label: "Privacy policy" }].map((n) => <li key={n.href}><Link href={n.href} className="transition hover:text-mint">{n.label}</Link></li>)}</ul></nav>
        <div className="hidden md:block"><p className={h}>Services</p><ul className="space-y-2.5 text-sm text-white/80">{services.map((v) => <li key={v.slug}><Link href={`/services/${v.slug}`} className="transition hover:text-mint">{v.name}</Link></li>)}</ul></div>
        <address className="space-y-3 text-sm not-italic text-white/85">
          <p className={h}>Visit and contact</p>
          <p className="flex gap-3"><PinIcon /><span>{s.addressLines.map((l) => <span key={l} className="block">{l}</span>)}<a href={directionsLink()} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-mint underline">Get directions</a></span></p>
          <p className="flex gap-3"><PhoneIcon /><a href={telLink()} className="hover:text-mint">{phoneDisplay()}</a></p>
          <p className="flex gap-3"><WhatsAppIcon /><a href={waLink("Hello, I would like to make an enquiry.")} className="hover:text-mint">{waDisplay()} (WhatsApp)</a></p>
          {s.email && <p className="flex gap-3"><MailIcon /><a href={`mailto:${s.email}`} className="hover:text-mint">{s.email}</a></p>}
        </address>
      </div>
      <p className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/60">© {new Date().getFullYear()} {s.name}. This website does not provide medical advice or results.</p>
    </footer>
  );
}
