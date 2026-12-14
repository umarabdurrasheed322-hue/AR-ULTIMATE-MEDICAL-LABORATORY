import { siteConfig as s } from "@/config/site";
import { loadSite, getServices } from "@/lib/content";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import PageHero from "@/components/PageHero";
import Gallery from "@/components/Gallery";
export const metadata = meta("About us", `About ${s.name}, a diagnostic laboratory in ${s.area}, Lagos.`, "/about");
const how = ["Browse the test catalogue and its prices online.", "Book by WhatsApp or phone. We confirm your time by replying or calling.", "Visit the laboratory, or ask about our mobile sample collection.", "Pay at the laboratory."];
export default async function About() {
  await loadSite(); const { about } = await loadSite(); const services = await getServices();
  const blocks: [string, string][] = [["Our story", about.story], ["Mission", about.mission], ["Vision", about.vision], ["Values", about.values], ["Our team", about.team]];
  return (<>
    <PageHero eyebrow="About us" title="A laboratory serving Ikeja." accent="laboratory" lead={`${s.name} is a physical diagnostic laboratory in Agidingbi, ${s.area}, Lagos.`} image="scientist-m" />
    <section className="wrap grid gap-8 py-10 md:py-14 lg:grid-cols-[1.15fr_.85fr] lg:gap-14">
      <div className="space-y-7">
        <div {...rv()}><h2 className="text-2xl md:text-3xl">What we do</h2><p className="mt-3 leading-relaxed text-slate-600">We offer laboratory tests, ultrasound services, general medical check-ups, screening packages and specialist referrals. Every test and its price is listed in our online catalogue, so you know what to expect before you visit.</p></div>
        <div {...rv()}><h2 className="text-2xl md:text-3xl">How it works</h2><ol className="mt-3 space-y-2.5">{how.map((t, i) => <li key={t} className="flex items-start gap-3 text-slate-600"><span className="num !h-8 !w-8 !text-xs">{i + 1}</span><span className="pt-1">{t}</span></li>)}</ol></div>
        <div {...rv()}><h2 className="text-2xl md:text-3xl">Mobile team and organisations</h2><p className="mt-3 leading-relaxed text-slate-600">Our mobile team can visit clients to collect samples and deliver their results. Corporate bodies, organisations, schools and offices can contact us to discuss private arrangements.</p></div>
        {blocks.filter(([, t]) => t).map(([h, t]) => <div key={h} className="panel p-5" {...rv()}><h2 className="text-xl md:text-2xl">{h}</h2>{t.split(/\n{2,}/).map((para) => <p key={para} className="mt-3 leading-relaxed text-slate-600">{para}</p>)}</div>)}
      </div>
      <aside className="stack-a h-fit lg:sticky lg:top-28" {...rv(1)}>
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-gold">At a glance</p>
        <dl className="mt-3 divide-y divide-gold/40 text-white">
          <div className="py-3"><dt className="text-sm text-white/60">Location</dt><dd className="mt-1 font-[family-name:var(--font-display)] text-lg">{s.addressLines.join(" ")}</dd></div>
          <div className="py-3"><dt className="text-sm text-white/60">Services</dt><dd className="mt-1 text-white/90">{services.map((v) => v.short || v.name).join(", ")}</dd></div>
        </dl>
      </aside>
    </section>
    <Gallery />
  </>);
}
