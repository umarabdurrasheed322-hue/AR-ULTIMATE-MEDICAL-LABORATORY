import Photo from "./Photo";
import { rv } from "@/lib/fx";
import type { ImageKey } from "@/lib/images";
/** Compact "inside the laboratory" grid: equal 4:3 tiles, in-frame parallax and hover zoom. Images are illustrative. */
const tiles: [ImageKey, string][] = [["scientist-f", ".03"], ["blood-tubes", "-.03"], ["urine-sample", ".03"], ["centrifuge", "-.03"], ["microscope", ".03"], ["tube-rack", "-.03"]];
export default function Gallery() {
  return (
    <section className="wrap py-14 md:py-20" aria-labelledby="gal-title">
      <p className="eyebrow" {...rv()}>Inside the laboratory</p>
      <h2 id="gal-title" className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl" {...rv(1)}>A closer look at laboratory work.</h2>
      <div className="gal mt-8">{tiles.map(([k, par], i) => (
        <figure key={k} className="gt" data-reveal="wipe" style={{ "--d": `${(i % 3) * 120}ms` } as React.CSSProperties}><div className="par" data-parallax={par}><Photo k={k} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" /></div></figure>))}</div>
      <p className="mt-3 text-xs text-slate-500">Illustrative images.</p>
    </section>
  );
}
