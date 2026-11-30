import Link from "next/link";
import { siteConfig as s, waLink, telLink, phoneDisplay, waDisplay } from "@/config/site";
import { rv } from "@/lib/fx";
import { ArrowIcon, WhatsAppIcon } from "./Icons";
export default function CtaPanel({ title = "Book your test appointment today." }: { title?: string }) {
  return (
    <section className="wrap pb-20 pt-4 md:pb-28">
      <div className="cta" {...rv()}>
        <div>
          <p className="eyebrow eyebrow-light">Appointments and enquiries</p>
          <h2 className="mt-3 text-3xl text-white md:text-5xl">{title}</h2>
          <p className="mt-4 max-w-lg text-white/75">Send a request on WhatsApp or call us. We reply to agree a time. A request is not a confirmed booking.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/appointments" className="btn btn-green">Request an appointment <ArrowIcon /></Link>
            <a href={waLink("Hello, I would like to make an enquiry.")} className="btn btn-light"><WhatsAppIcon /> WhatsApp us</a>
          </div>
        </div>
        <div className="cta-nums">
          <a href={telLink()}><span>Call</span>{phoneDisplay()}</a>
          <a href={waLink("Hello, I would like to make an enquiry.")}><span>WhatsApp</span>{waDisplay()}</a>
          <p><span>Visit</span><span className="!mb-0 !font-normal !normal-case !tracking-normal !text-white/90 !text-base !font-sans">{s.addressLines.join(" ")}</span></p>
        </div>
      </div>
    </section>
  );
}
