const p = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, focusable: "false" as const };
export const CrescentIcon = () => <svg {...p} fill="currentColor" stroke="none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>;
export const HomeVisitIcon = () => <svg {...p}><path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6" /></svg>;
export const BuildingIcon = () => <svg {...p}><path d="M4 21V5l8-2v18M12 8h8v13M7 9h2M7 13h2M7 17h2M15 12h2M15 16h2M3 21h18" /></svg>;
export const ClockSmallIcon = () => <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
/** Subtle line icon chosen from keywords in the test name (admin can edit names freely). */
export function PromoIcon({ text }: { text: string }) {
  const t = text.toLowerCase();
  const k = /scan/.test(t) ? "scan" : /urine/.test(t) ? "cup" : /electrolyte/.test(t) ? "bolt" : /cholesterol/.test(t) ? "heart" : /diabetes|blood count|sugar/.test(t) ? "drop" : /screening|hepatitis|hiv|venereal|prostate|antigen/.test(t) ? "shield" : "flask";
  return (
    <svg {...p}>
      {k === "scan" && <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16" />}
      {k === "cup" && <path d="M7 3h10v3H7zM8 6h8l-1 15H9zM9.5 12h5" />}
      {k === "bolt" && <path d="M13 2L4 14h7l-1 8 9-12h-7z" />}
      {k === "heart" && <path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" />}
      {k === "drop" && <path d="M12 3c3.5 4.5 6 7.3 6 10.5a6 6 0 0 1-12 0C6 10.3 8.5 7.5 12 3z" />}
      {k === "shield" && <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></>}
      {k === "flask" && <path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 19l-5-10V3M8 15h8" />}
    </svg>
  );
}
