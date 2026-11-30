import Link from "next/link";
import { getFaqs, loadSite } from "@/lib/content";
import { waLink } from "@/config/site";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import PageHero from "@/components/PageHero";
import { WhatsAppIcon } from "@/components/Icons";
export const metadata = meta("Frequently asked questions", "Answers to common questions about AR Ultimate Medical Laboratory.", "/faq");
export default async function FAQ() {
  await loadSite(); const faqs = await getFaqs();
  return (<>
    <PageHero eyebrow="FAQ" title="Questions, answered." accent="answered" />
    <section className="wrap grid gap-10 py-14 lg:grid-cols-[.7fr_1.3fr]">
      <aside className="stack-b h-fit lg:sticky lg:top-28" {...rv()}><h2 className="text-2xl">Still have a question?</h2><p className="mt-2 text-slate-600">Ask the laboratory directly.</p>
        <div className="mt-5 grid gap-3"><a href={waLink("Hello, I have a question.")} className="btn btn-green"><WhatsAppIcon /> WhatsApp us</a><Link href="/contact" className="btn btn-ghost">Contact page</Link></div></aside>
      <div className="faq border-t border-[var(--color-line)]" {...rv(1)}>{faqs.map((f) => <details key={f.question}><summary>{f.question}<span aria-hidden="true">+</span></summary><p className="pb-5 text-slate-600">{f.answer}</p></details>)}</div>
    </section>
  </>);
}
