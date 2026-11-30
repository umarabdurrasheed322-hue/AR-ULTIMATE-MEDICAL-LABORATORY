import Photo from "./Photo";
import { rv } from "@/lib/fx";
/** "A closer look" photo mosaic with in-frame parallax and hover zoom. Images are illustrative. */
export default function Gallery() {
  const t = (cls: string, k: Parameters<typeof Photo>[0]["k"], i: number, p: string) => (
    <figure className={cls} data-reveal="wipe" style={{ "--d": `${i * 120}ms` } as React.CSSProperties}><div className="par" data-parallax={p}><Photo k={k} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" /></div></figure>
  );
  return (
    <section className="wrap py-16 md:py-24" aria-labelledby="gal-title">
      <p className="eyebrow" {...rv()}>Inside the laboratory</p>
      <h2 id="gal-title" className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl" {...rv(1)}>A closer look at laboratory work.</h2>
      <div className="gal mt-10">{t("g1", "scientist", 0, ".035")}{t("g2", "microscope", 1, "-.04")}{t("g5", "blood-sample", 2, ".04")}{t("g4", "tube-rack", 3, "-.035")}</div>
      <p className="mt-3 text-xs text-slate-500">Illustrative images.</p>
    </section>
  );
}
