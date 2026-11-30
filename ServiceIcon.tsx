export default function ServiceIcon({ i, className = "" }: { i: number; className?: string }) {
  const k = i % 4;
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {k === 0 && <path d="M18 6h12M20 6v12L10 38a3 3 0 0 0 2.7 4.3h22.6A3 3 0 0 0 38 38L28 18V6M14 31h20" />}
      {k === 1 && <><path d="M8 38c0-9 7-16 16-16M8 30c0-5 4-9 9-9" /><path d="M27 12l9 9-6 6-9-9z" /><path d="M33 27l7 7" /></>}
      {k === 2 && <><path d="M24 41S7 31 7 19a8.5 8.5 0 0 1 17-2 8.5 8.5 0 0 1 17 2c0 12-17 22-17 22z" /><path d="M12 24h7l3-6 4 11 3-5h7" /></>}
      {k === 3 && <><circle cx="12" cy="14" r="5" /><circle cx="36" cy="35" r="5" /><path d="M17 14h10a6 6 0 0 1 6 6v10M29 27l4 4 4-4" /></>}
    </svg>
  );
}
