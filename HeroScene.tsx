import type { CSSProperties } from "react";
import Photo from "./Photo";
import ServiceIcon from "./art/ServiceIcon";
/** Hero: real laboratory photography in a frame, with floating photo cards and glass chips on parallax layers (pointer parallax via /fx.js). */
export default function HeroScene() {
  return (
    <div className="scene hero-photo" data-scene>
      <div className="layer" style={{ "--k": 0.25 } as CSSProperties} aria-hidden="true"><i className="hp-ring" /><i className="hp-ring r2" /></div>
      <div className="layer" style={{ "--k": 0.55 } as CSSProperties}>
        <div className="hp-frame"><Photo k="hero-stethoscope" fill priority sizes="(min-width: 1024px) 540px, 92vw" className="hp-img object-cover" /></div>
      </div>
      <div className="layer" style={{ "--k": 1.25 } as CSSProperties} aria-hidden="true">
        <figure className="hp-card hp-c1"><Photo k="blood-sample" fill decorative sizes="150px" className="object-cover" /></figure>
        <figure className="hp-card hp-c2"><Photo k="microscope" fill decorative sizes="150px" className="object-cover" /></figure>
        <span className="chip" style={{ right: "-1%", top: "34%", animationDelay: "-1s" }}><ServiceIcon i={0} />Laboratory tests</span>
        <span className="chip" style={{ left: "0%", top: "7%", animationDelay: "-3s" }}><ServiceIcon i={2} />Check-ups</span>
        <span className="chip" style={{ right: "7%", bottom: "5%", animationDelay: "-5s" }}><ServiceIcon i={1} />Ultrasound</span>
      </div>
    </div>
  );
}
