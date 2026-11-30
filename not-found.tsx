import Link from "next/link";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <div className="wrap py-24 text-center"><p className="font-[family-name:var(--font-display)] text-8xl text-gold">404</p>
      <h1 className="mt-2 text-4xl">We could not find that page</h1><p className="mt-3 text-slate-600">The link may be wrong or the page may have moved.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/" className="btn btn-green">Go to home page</Link><Link href="/services" className="btn btn-ghost">Our services</Link></div></div>
  );
}
