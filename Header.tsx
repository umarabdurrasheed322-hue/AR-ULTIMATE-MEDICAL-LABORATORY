"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { PhoneIcon, WhatsAppIcon, ArrowIcon } from "./Icons";
import { nav } from "@/config/site";
export default function Header({ phoneText, tel, wa }: { phoneText: string; tel: string; wa: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const cur = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <header className="hdr" data-header>
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => <Link key={n.href} href={n.href} className="nav-link" aria-current={cur(n.href) ? "page" : undefined}>{n.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href={tel} className="btn btn-ghost hidden !min-h-11 !px-4 2xl:inline-flex"><PhoneIcon />{phoneText}</a>
          <Link href="/appointments" className="btn btn-green hidden !min-h-11 sm:inline-flex">Book appointment</Link>
          <button type="button" className="burger lg:hidden" aria-label="Menu" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}><i /><i /></button>
        </div>
      </div>
      <i className="bar" aria-hidden="true" />
      <nav id="mobile-nav" aria-label="Mobile" data-open={String(open)} className="lg:hidden">
        <div><ul className="wrap pb-5 pt-1">
          {nav.map((n) => <li key={n.href}><Link href={n.href} onClick={() => setOpen(false)} className="mlink" aria-current={cur(n.href) ? "page" : undefined}>{n.label}<ArrowIcon /></Link></li>)}
          <li className="grid gap-3 pt-5"><Link href="/appointments" onClick={() => setOpen(false)} className="btn btn-green">Request an appointment</Link>
            <a href={wa} className="btn btn-ghost"><WhatsAppIcon /> Chat on WhatsApp</a></li>
        </ul></div>
      </nav>
    </header>
  );
}
