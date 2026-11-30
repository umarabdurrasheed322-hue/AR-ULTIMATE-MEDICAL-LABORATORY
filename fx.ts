import type { CSSProperties } from "react";
/** Spread onto an element to reveal it on scroll (handled by /fx.js). i = stagger step. */
export const rv = (i = 0) => ({ "data-reveal": "", style: { "--d": `${i * 90}ms` } as CSSProperties });

/** Image wipe reveal. */
export const rvw = (i = 0) => ({ "data-reveal": "wipe", style: { "--d": `${i * 120}ms` } as CSSProperties });
