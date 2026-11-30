"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
/** Re-applies scroll reveals / tilt / catalogue filtering after client-side navigation. The engines are /public/fx.js and /public/catalogue.js. */
export default function FxBoot() {
  const path = usePathname();
  useEffect(() => { const w = window as unknown as { AR_FX?: { init: (r?: Document) => void; update: () => void }; AR_CAT?: { init: (r?: Document) => void } }; w.AR_FX?.init(document); w.AR_FX?.update(); w.AR_CAT?.init(document); }, [path]);
  return null;
}
