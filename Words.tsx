import { Fragment, type CSSProperties } from "react";
/** Staggered word-by-word headline reveal (pure CSS, works without JavaScript). accent = words to highlight. */
export default function Words({ text, accent = "", light = false }: { text: string; accent?: string; light?: boolean }) {
  const hi = accent.toLowerCase().split(" ");
  return <>{text.split(" ").map((w, i) => (
    <Fragment key={i}><span className="w"><span style={{ "--i": i } as CSSProperties} className={hi.includes(w.toLowerCase().replace(/\W/g, "")) ? (light ? "text-mint" : "text-green") : ""}>{w}</span></span>{" "}</Fragment>
  ))}</>;
}
