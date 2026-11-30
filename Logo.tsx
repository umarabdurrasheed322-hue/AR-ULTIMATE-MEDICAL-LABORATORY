import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
/** Official logo (public/brand/logo.png, extracted from the laboratory's photograph) beside the text wordmark. */
export default function Logo({ light = false }: { light?: boolean }) {
  const { logo, name } = siteConfig;
  return (
    <Link href="/" aria-label={`${name} home`} className={`logo flex items-center gap-3 ${light ? "light" : ""}`}>
      {logo.src && <span className={light ? "logo-badge" : ""}><Image src={logo.src} alt="" width={logo.width} height={logo.height} sizes="56px" priority className="h-12 w-auto" /></span>}
      <span className="block"><span className="logo-a">{logo.wordmark[0]}</span><span className="logo-b">{logo.wordmark[1]}</span><i className="logo-rule" /></span>
    </Link>
  );
}
