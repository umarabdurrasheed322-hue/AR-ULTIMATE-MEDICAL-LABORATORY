import Image from "next/image";
import { IMAGES, type ImageKey } from "@/lib/images";
/** Optimised local photo (next/image serves responsive WebP/AVIF). */
export default function Photo({ k, fill = false, sizes, priority = false, decorative = false, className }: { k: ImageKey; fill?: boolean; sizes?: string; priority?: boolean; decorative?: boolean; className?: string }) {
  const m = IMAGES[k], alt = decorative ? "" : m.alt;
  return fill ? <Image src={m.src} alt={alt} fill sizes={sizes} priority={priority} className={className} /> : <Image src={m.src} alt={alt} width={m.w} height={m.h} sizes={sizes} priority={priority} className={className} />;
}
