import Photo from "./Photo";
import ServiceIcon from "./art/ServiceIcon";
import { IMAGES, type ImageKey } from "@/lib/images";
/** Service imagery: a photograph when one is assigned, otherwise a navy plate with a scanning motif (used for ultrasound until a photo is supplied). */
export default function ServiceVisual({ i, image, className = "", wipe = false }: { i: number; image?: string | null; className?: string; wipe?: boolean }) {
  const has = !!image && image in IMAGES;
  return (
    <div className={`svc-visual ${has ? "has-img" : "plate"} ${className}`} data-tilt {...(wipe ? { "data-reveal": "" } : {})}>
      {has ? <Photo k={image as ImageKey} fill sizes="(min-width: 1024px) 440px, 92vw" className="object-cover object-[40%_28%]" /> : (
        <svg className="sonar" viewBox="0 0 200 140" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          {[34, 58, 82, 106].map((r, k) => <path key={r} style={{ animationDelay: `${k * 0.5}s` }} d={`M${100 - r * 0.53} ${12 + r * 0.85} A ${r} ${r} 0 0 0 ${100 + r * 0.53} ${12 + r * 0.85}`} />)}
          <path d="M100 12L52 100M100 12L148 100" opacity=".5" /></g></svg>)}
      <span className="svc-ico"><ServiceIcon i={i} /></span><b aria-hidden="true">0{i + 1}</b>
    </div>
  );
}
