import { siteConfig as s, phoneDisplay } from "@/config/site";
import { loadSite, getServices } from "@/lib/content";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import PageHero from "@/components/PageHero";
import CtaPanel from "@/components/CtaPanel";
export const metadata = meta("About us", `About ${s.name}, a medical laboratory in ${s.area}, Lagos.`, "/about");
export default async function About() {
  const { about } = await loadSite(); const services = await getServices();
  const blocks: [string, string, string][] = [["Our story", about.story, "history"], ["Mission", about.mission, "mission statement"], ["Vision", about.vision, "vision statement"], ["Values", about.values, "values and approach to patient service"], ["Our team", about.team, "verified team details"]];
  return (<>
    <PageHero eyebrow="About us" title="A laboratory serving Ikeja." accent="laboratory" lead={`${s.name} is a physical medical laboratory in ${s.area}, Lagos.`} image="scientist" />
    <section className="wrap grid gap-12 py-16 lg:grid-cols-[.9fr_1.1fr]">
      <div className="stack-a h-fit" data-tilt {...rv()}>
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-gold">At a glance</p>
        <dl className="mt-4 divide-y divide-gold/40 text-white">
          <div className="py-4"><dt className="text-sm text-white/60">Location</dt><dd className="mt-1 font-[family-name:var(--font-display)] text-xl">{s.addressLines.join(" ")}</dd></div>
          <div className="py-4"><dt className="text-sm text-white/60">Services</dt><dd className="mt-1 font-[family-name:var(--font-display)] text-xl">{services.map((v) => v.short || v.name).join(", ")}</dd></div>
          <div className="py-4"><dt className="text-sm text-white/60">Call</dt><dd className="mt-1 font-[family-name:var(--font-display)] text-xl">{phoneDisplay()}</dd></div>
        </dl>
      </div>
      <div className="grid content-start gap-5">
        {blocks.map(([h, text, t], i) => text
          ? <div key={h} className="panel p-6" {...rv(i)}><h2 className="text-2xl">{h}</h2>{text.split(/\n{2,}/).map((para) => <p key={para} className="mt-3 leading-relaxed text-slate-700">{para}</p>)}</div>
          : <div key={h} className="todo" {...rv(i)}><h2 className="text-2xl">{h}</h2><p className="mt-2 text-sm text-slate-600">The laboratory&apos;s {t} will be added here.</p></div>)}
      </div>
    </section>
    <CtaPanel title="Visit us or get in touch." />
  </>);
}
