import type { ReactNode } from "react";
import Words from "./Words";
import Photo from "./Photo";
import type { ImageKey } from "@/lib/images";
export default function PageHero({ eyebrow, title, accent, lead, image, children }: { eyebrow: string; title: string; accent?: string; lead?: string; image?: ImageKey; children?: ReactNode }) {
  return (
    <section className="phero">
      <div className="phero-ring" data-parallax=".07" aria-hidden="true" />
      <div className={`wrap relative grid items-center gap-8 py-9 md:py-20 ${image ? "lg:grid-cols-[1fr_24rem]" : ""}`}>
        <div>
          <p className="eyebrow fade-in">{eyebrow}</p>
          <h1 className="mt-4 max-w-3xl text-[2.15rem] leading-[1.04] md:text-6xl"><Words text={title} accent={accent} /></h1>
          {lead && <p className="fade-in mt-5 max-w-2xl text-lg text-slate-600">{lead}</p>}
          {children}
        </div>
        {image && <div className="phero-photo hidden lg:block" data-reveal="wipe"><div className="par" data-parallax=".05"><Photo k={image} fill sizes="384px" className="object-cover" /></div></div>}
      </div>
    </section>
  );
}
